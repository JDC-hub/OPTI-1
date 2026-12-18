import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { WebSocket, WebSocketServer } from 'ws';
import {
  COOP_BOSS_MAP,
  COOP_GUARD_COOLDOWN_SEC,
  COOP_GUARD_DURATION_SEC,
  COOP_REVIVE_COOLDOWN_SEC,
  COOP_SHIELD_DURATION_SEC,
  COOP_SHIELD_LOCK_RATIO,
  COOP_SKILL_MAP,
  COOP_TAUNT_COOLDOWN_SEC,
  computeActiveTeamSynergies,
  getCoopShieldCapPct,
  getCoopSkillMult,
  getScaledBossAtk,
  getScaledBossHp,
} from './src/data/coopData.ts';
import type {
  ClientToServerMessage,
  CoopActiveEffect,
  CoopAscensionId,
  CoopBossDef,
  CoopBossId,
  CoopBossTelegraph,
  CoopChatMessage,
  CoopCombatEvent,
  CoopHeroClass,
  CoopHeroLoadoutPayload,
  CoopPlayerSnapshot,
  CoopPublicRoomSummary,
  CoopRoleId,
  CoopRoomSnapshot,
  CoopSkillSpec,
  ServerToClientMessage,
  TeamSynergyBonus,
} from './src/data/coopData.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';
const MAX_PLAYERS = 4;
const TICK_MS = 200;
const TICK_SEC = TICK_MS / 1000;
const ROOM_IDLE_TTL_MS = 20 * 60 * 1000;
const DISCONNECT_GRACE_MS = 60 * 1000;

interface ServerSkillSlot {
  spec: CoopSkillSpec;
  level: number;
  rarity: string;
  stars: number;
  cdSec: number;
}

interface ServerPlayer {
  id: string;
  displayName: string;
  heroClass: CoopHeroClass;
  heroGender: 'boy' | 'girl';
  ascendedClass: CoopAscensionId | null;
  role: CoopRoleId;
  outfitId: string;
  level: number;
  combatPower: number;
  ready: boolean;
  connected: boolean;
  disconnectedAt: number | null;
  ws: WebSocket | null;
  baseMaxHp: number;
  maxHp: number;
  hp: number;
  atk: number;
  def: number;
  spd: number;
  critRate: number;
  critDmg: number;
  defPen: number;
  skillDmgBonus: number;
  dmgRed: number;
  lightGainBonus: number;
  shield: number;
  shieldCap: number;
  shieldSec: number;
  lightGauge: number;
  threat: number;
  guardSec: number;
  guardCdSec: number;
  interceptSec: number;
  tauntCdSec: number;
  reviveCdSec: number;
  autoAttackAccum: number;
  slots: ServerSkillSlot[];
  effects: CoopActiveEffect[];
  stats: {
    damageDealt: number;
    healingDone: number;
    damageBlocked: number;
    synergiesTriggered: number;
  };
  lastChatAt: number;
  lastCastAt: number;
}

interface ServerBoss {
  def: CoopBossDef;
  hp: number;
  maxHp: number;
  atk: number;
  baseDef: number;
  stagger: number;
  maxStagger: number;
  staggeredSec: number;
  tauntTargetId: string | null;
  tauntSec: number;
  enraged: boolean;
  enrageRemainingSec: number;
  nextActionInSec: number;
  actionCycle: number;
  telegraph: CoopBossTelegraph | null;
  effects: CoopActiveEffect[];
}

interface ServerRoom {
  code: string;
  hostId: string;
  isPublic: boolean;
  status: 'lobby' | 'active' | 'victory' | 'defeat';
  bossId: CoopBossId;
  elapsedSec: number;
  dotAccum: number;
  clearId: string | null;
  players: Map<string, ServerPlayer>;
  boss: ServerBoss | null;
  activeSynergies: TeamSynergyBonus[];
  recentEvents: CoopCombatEvent[];
  chat: CoopChatMessage[];
  lastActivityAt: number;
  dirty: boolean;
}

interface SocketMeta {
  ws: WebSocket;
  playerId: string | null;
  roomCode: string | null;
  alive: boolean;
}

const rooms = new Map<string, ServerRoom>();
const sockets = new Set<SocketMeta>();

function clamp(n: number, min: number, max: number): number {
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, n));
}

function sanitizeText(raw: unknown, maxLen: number, fallback = ''): string {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw.replace(/[\u0000-\u001F\u007F]/g, '').replace(/\s+/g, ' ').trim();
  return cleaned.slice(0, maxLen) || fallback;
}

function generateRoomCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (let attempt = 0; attempt < 20; attempt++) {
    let code = '';
    const bytes = crypto.randomBytes(6);
    for (let i = 0; i < 6; i++) {
      code += alphabet[bytes[i] % alphabet.length];
    }
    if (!rooms.has(code)) return code;
  }
  return crypto.randomBytes(3).toString('hex').toUpperCase();
}

function send(ws: WebSocket | null, msg: ServerToClientMessage): void {
  if (!ws || ws.readyState !== WebSocket.OPEN) return;
  try {
    ws.send(JSON.stringify(msg));
  } catch {
    // Socket closed mid-send
  }
}

function getElementMult(skillEl: string, targetEl: string): number {
  if (skillEl === 'Light') {
    if (targetEl === 'Chaos') return 1.3;
    return targetEl === 'Void' || targetEl === 'Shadow' || targetEl === 'Blight' || targetEl === 'Ash'
      ? 1.25
      : 1.1;
  }
  if (skillEl === 'Earth' && targetEl === 'Water') return 1.25;
  if (skillEl === 'Earth' && targetEl === 'Void') return 1.2;
  if (skillEl === 'Water' && (targetEl === 'Fire' || targetEl === 'Ash')) return 1.25;
  if (skillEl === 'Fire' && (targetEl === 'Air' || targetEl === 'Blight')) return 1.25;
  if (skillEl === 'Air' && (targetEl === 'Earth' || targetEl === 'Shadow')) return 1.25;
  if (skillEl === 'Fire' && targetEl === 'Water') return 0.9;
  return 1.0;
}

function getAttackIntervalSec(spd: number): number {
  const safeSpd = Math.max(20, spd);
  return Math.max(0.85, Math.min(1.85, 1.85 - (Math.log10(safeSpd) - 1.3) * 0.52));
}

function resolveBossId(raw: unknown): CoopBossId {
  if (raw === 'pelagos_valkor' || raw === 'terravora_bramok' || raw === 'terravora_abyssal') {
    return raw;
  }
  return 'terravora_bramok';
}

function resolveRole(heroClass: CoopHeroClass, asc: CoopAscensionId | null): CoopRoleId {
  if (asc === 'knight' || asc === 'assassin' || asc === 'cleric' || asc === 'sorcerer') return asc;
  return heroClass;
}

function buildServerPlayer(payload: CoopHeroLoadoutPayload, ws: WebSocket, existingId?: string): ServerPlayer {
  const heroClass: CoopHeroClass = payload.heroClass === 'mage' ? 'mage' : 'swordsman';
  const heroGender: 'boy' | 'girl' = payload.heroGender === 'girl' ? 'girl' : 'boy';
  const rawAsc = payload.ascendedClass;
  const ascendedClass: CoopAscensionId | null =
    heroClass === 'swordsman' && (rawAsc === 'knight' || rawAsc === 'assassin')
      ? rawAsc
      : heroClass === 'mage' && (rawAsc === 'cleric' || rawAsc === 'sorcerer')
      ? rawAsc
      : null;
  const role = resolveRole(heroClass, ascendedClass);

  const clientId =
    existingId ??
    (typeof payload.clientId === 'string' && /^[a-zA-Z0-9_\-]{4,64}$/.test(payload.clientId)
      ? payload.clientId
      : `p_${crypto.randomBytes(6).toString('hex')}`);

  const level = Math.round(clamp(Number(payload.level ?? 1), 1, 100));
  const combatPower = Math.round(clamp(Number(payload.combatPower ?? 200), 100, 5000000));
  const st = payload.stats ?? ({} as CoopHeroLoadoutPayload['stats']);

  const baseMaxHp = Math.round(clamp(Number(st.maxHp ?? 400), 120, 650000));
  const atk = Math.round(clamp(Number(st.atk ?? 40), 20, 90000));
  const def = Math.round(clamp(Number(st.def ?? 25), 10, 110000));
  const spd = Math.round(clamp(Number(st.spd ?? 40), 20, 600));
  const critRate = clamp(Number(st.critRate ?? 10), 0, 85);
  const critDmg = clamp(Number(st.critDmg ?? 150), 150, 360);
  const defPen = clamp(Number(st.defPen ?? 0), 0, 60);
  const skillDmgBonus = clamp(Number(st.skillDmgBonus ?? 0), 0, 90);
  const dmgRed = role === 'sorcerer' ? 0 : clamp(Number(st.dmgRed ?? 0), 0, 35);
  const lightGainBonus = clamp(Number(st.lightGainBonus ?? 0), 0, 80);

  const defaultNormals =
    heroClass === 'mage'
      ? ['mg_fire_orb', 'mg_earth_spire', 'mg_air_vortex']
      : ['sw_fire_edge', 'sw_water_surge', 'sw_earth_cleave'];
  const defaultUlt = heroClass === 'mage' ? 'mg_light_ult' : 'sw_light_ult';

  const rawSkills = Array.isArray(payload.skills) ? payload.skills.slice(0, 3) : [];
  const slots: ServerSkillSlot[] = [];
  for (let i = 0; i < 3; i++) {
    const entry = rawSkills[i];
    const spec =
      entry && typeof entry.id === 'string' && COOP_SKILL_MAP[entry.id] && !COOP_SKILL_MAP[entry.id].isUltimate
        ? COOP_SKILL_MAP[entry.id]
        : COOP_SKILL_MAP[defaultNormals[i]];
    slots.push({
      spec,
      level: Math.round(clamp(Number(entry?.level ?? 1), 1, 60)),
      rarity: sanitizeText(entry?.rarity, 16, 'common').toLowerCase(),
      stars: Math.round(clamp(Number(entry?.stars ?? 0), 0, 5)),
      cdSec: 0,
    });
  }
  const rawUlt = payload.ultimate;
  const ultSpec =
    rawUlt && typeof rawUlt.id === 'string' && COOP_SKILL_MAP[rawUlt.id] && COOP_SKILL_MAP[rawUlt.id].isUltimate
      ? COOP_SKILL_MAP[rawUlt.id]
      : COOP_SKILL_MAP[defaultUlt];
  slots.push({
    spec: ultSpec,
    level: Math.round(clamp(Number(rawUlt?.level ?? 1), 1, 60)),
    rarity: sanitizeText(rawUlt?.rarity, 16, 'common').toLowerCase(),
    stars: Math.round(clamp(Number(rawUlt?.stars ?? 0), 0, 5)),
    cdSec: 0,
  });

  const shieldCap = Math.round(baseMaxHp * getCoopShieldCapPct(role));
  return {
    id: clientId,
    displayName: sanitizeText(payload.displayName, 24, 'Adventurer'),
    heroClass,
    heroGender,
    ascendedClass,
    role,
    outfitId: sanitizeText(payload.outfitId, 40, 'default'),
    level,
    combatPower,
    ready: false,
    connected: true,
    disconnectedAt: null,
    ws,
    baseMaxHp,
    maxHp: baseMaxHp,
    hp: baseMaxHp,
    atk,
    def,
    spd,
    critRate,
    critDmg,
    defPen,
    skillDmgBonus,
    dmgRed,
    lightGainBonus,
    shield: 0,
    shieldCap,
    shieldSec: 0,
    lightGauge: 25,
    threat: role === 'knight' ? 500 : role === 'swordsman' ? 200 : 0,
    guardSec: 0,
    guardCdSec: 0,
    interceptSec: 0,
    tauntCdSec: 0,
    reviveCdSec: 0,
    autoAttackAccum: 0,
    slots,
    effects: [],
    stats: { damageDealt: 0, healingDone: 0, damageBlocked: 0, synergiesTriggered: 0 },
    lastChatAt: 0,
    lastCastAt: 0,
  };
}

function getSynergyTotals(room: ServerRoom) {
  let healReceivedPct = 0;
  let tauntBonusSec = 0;
  let debuffedDmgPct = 0;
  let interceptPct = 0;
  let healLightBonus = 0;
  let allHpPct = 0;
  let allDmgPct = 0;
  let allLightGainPct = 0;
  let allStaggerPct = 0;
  for (const b of room.activeSynergies) {
    healReceivedPct += b.healReceivedPct ?? 0;
    tauntBonusSec += b.tauntBonusSec ?? 0;
    debuffedDmgPct += b.debuffedDmgPct ?? 0;
    interceptPct = Math.max(interceptPct, b.interceptPct ?? 0);
    healLightBonus += b.healLightBonus ?? 0;
    allHpPct += b.allHpPct ?? 0;
    allDmgPct += b.allDmgPct ?? 0;
    allLightGainPct += b.allLightGainPct ?? 0;
    allStaggerPct += b.allStaggerPct ?? 0;
  }
  return {
    healReceivedPct,
    tauntBonusSec,
    debuffedDmgPct,
    interceptPct,
    healLightBonus,
    allHpPct,
    allDmgPct,
    allLightGainPct,
    allStaggerPct,
  };
}

function pushEvent(
  room: ServerRoom,
  text: string,
  kind: CoopCombatEvent['kind'],
  color: string
): void {
  room.recentEvents.push({
    id: `ev_${crypto.randomBytes(4).toString('hex')}`,
    text,
    kind,
    color,
    ts: Date.now(),
  });
  if (room.recentEvents.length > 24) {
    room.recentEvents.splice(0, room.recentEvents.length - 24);
  }
}

function upsertEffect(list: CoopActiveEffect[], next: CoopActiveEffect): void {
  const idx = list.findIndex((e) => e.id === next.id);
  if (idx >= 0) {
    list[idx] = {
      ...next,
      value: Math.max(list[idx].value, next.value),
      remainingSec: Math.max(list[idx].remainingSec, next.remainingSec),
    };
  } else {
    list.push(next);
  }
}

function recomputeRoomSynergies(room: ServerRoom): void {
  const roles = Array.from(room.players.values()).map((p) => p.role);
  room.activeSynergies = computeActiveTeamSynergies(roles);
}

function serializeRoom(room: ServerRoom): CoopRoomSnapshot {
  const players: CoopPlayerSnapshot[] = Array.from(room.players.values()).map((p) => ({
    id: p.id,
    displayName: p.displayName,
    heroClass: p.heroClass,
    heroGender: p.heroGender,
    ascendedClass: p.ascendedClass,
    role: p.role,
    outfitId: p.outfitId,
    level: p.level,
    combatPower: p.combatPower,
    ready: p.ready,
    isHost: p.id === room.hostId,
    connected: p.connected,
    alive: p.hp > 0,
    hp: Math.max(0, Math.round(p.hp)),
    maxHp: p.maxHp,
    shield: Math.max(0, Math.round(p.shield)),
    shieldCap: p.shieldCap,
    shieldSec: Number(p.shieldSec.toFixed(1)),
    lightGauge: Math.round(clamp(p.lightGauge, 0, 100)),
    threat: Math.round(p.threat),
    guardSec: Number(p.guardSec.toFixed(1)),
    guardCdSec: Number(p.guardCdSec.toFixed(1)),
    interceptSec: Number(p.interceptSec.toFixed(1)),
    tauntCdSec: Number(p.tauntCdSec.toFixed(1)),
    reviveCdSec: Number(p.reviveCdSec.toFixed(1)),
    skillIds: p.slots.map((sl) => sl.spec.id),
    skillCds: p.slots.map((sl) => Number(sl.cdSec.toFixed(1))),
    effects: p.effects.map((e) => ({ ...e, remainingSec: Number(e.remainingSec.toFixed(1)) })),
    stats: {
      damageDealt: Math.round(p.stats.damageDealt),
      healingDone: Math.round(p.stats.healingDone),
      damageBlocked: Math.round(p.stats.damageBlocked),
      synergiesTriggered: p.stats.synergiesTriggered,
    },
  }));

  const boss = room.boss
    ? {
        id: room.boss.def.id,
        name: room.boss.def.name,
        title: room.boss.def.title,
        element: room.boss.def.element,
        archetype: room.boss.def.archetype,
        level: room.boss.def.level,
        hp: Math.max(0, Math.round(room.boss.hp)),
        maxHp: room.boss.maxHp,
        stagger: Math.round(clamp(room.boss.stagger, 0, room.boss.maxStagger)),
        maxStagger: room.boss.maxStagger,
        staggeredSec: Number(room.boss.staggeredSec.toFixed(1)),
        tauntTargetId: room.boss.tauntTargetId,
        tauntTargetName: room.boss.tauntTargetId
          ? room.players.get(room.boss.tauntTargetId)?.displayName ?? null
          : null,
        tauntSec: Number(room.boss.tauntSec.toFixed(1)),
        enraged: room.boss.enraged,
        enrageRemainingSec: Math.max(0, Math.round(room.boss.enrageRemainingSec)),
        telegraph: room.boss.telegraph
          ? {
              ...room.boss.telegraph,
              remainingSec: Number(Math.max(0, room.boss.telegraph.remainingSec).toFixed(1)),
            }
          : null,
        effects: room.boss.effects.map((e) => ({
          ...e,
          remainingSec: Number(e.remainingSec.toFixed(1)),
        })),
      }
    : null;

  return {
    code: room.code,
    hostId: room.hostId,
    isPublic: room.isPublic,
    status: room.status,
    bossId: room.bossId,
    elapsedSec: Number(room.elapsedSec.toFixed(1)),
    clearId: room.clearId,
    players,
    boss,
    activeSynergies: room.activeSynergies,
    recentEvents: room.recentEvents.slice(-18),
    chat: room.chat.slice(-40),
  };
}

function broadcastRoom(room: ServerRoom): void {
  const snap = serializeRoom(room);
  for (const p of room.players.values()) {
    send(p.ws, { type: 'room:state', room: snap });
  }
  room.dirty = false;
}

function getPublicRoomList(): CoopPublicRoomSummary[] {
  const list: CoopPublicRoomSummary[] = [];
  for (const room of rooms.values()) {
    if (!room.isPublic || room.players.size === 0) continue;
    if (room.status !== 'lobby') continue;
    if (room.players.size >= MAX_PLAYERS) continue;
    const host = room.players.get(room.hostId);
    list.push({
      code: room.code,
      hostName: host?.displayName ?? 'Host',
      bossId: room.bossId,
      playerCount: room.players.size,
      maxPlayers: MAX_PLAYERS,
      status: room.status,
      roles: Array.from(room.players.values()).map((p) => p.role),
    });
  }
  return list.slice(0, 20);
}

function broadcastPublicRoomList(): void {
  const list = getPublicRoomList();
  for (const meta of sockets) {
    if (!meta.roomCode) {
      send(meta.ws, { type: 'room:list:update', rooms: list });
    }
  }
}

function getAlivePlayers(room: ServerRoom): ServerPlayer[] {
  return Array.from(room.players.values()).filter((p) => p.hp > 0);
}

function selectBossTarget(room: ServerRoom): ServerPlayer | null {
  const alive = getAlivePlayers(room);
  if (alive.length === 0) return null;
  if (room.boss?.tauntTargetId && room.boss.tauntSec > 0) {
    const taunter = room.players.get(room.boss.tauntTargetId);
    if (taunter && taunter.hp > 0) return taunter;
  }
  alive.sort((a, b) => b.threat - a.threat);
  return alive[0];
}

function addLight(player: ServerPlayer, amount: number, synLightPct: number): void {
  if (player.hp <= 0) return;
  const mult = 1 + (player.lightGainBonus + synLightPct) / 100;
  player.lightGauge = clamp(player.lightGauge + amount * mult, 0, 100);
}

function applyDamageToPlayer(
  room: ServerRoom,
  target: ServerPlayer,
  rawIncoming: number,
  allowIntercept: boolean
): number {
  if (target.hp <= 0) return 0;
  const syn = getSynergyTotals(room);
  let incoming = rawIncoming;

  // Knight Vanguard Intercept redirects 35% of ally AoE damage to an alive intercepting Knight
  if (allowIntercept && target.role !== 'knight') {
    const knight = getAlivePlayers(room).find(
      (p) => p.role === 'knight' && p.id !== target.id && (p.interceptSec > 0 || syn.interceptPct > 0)
    );
    if (knight) {
      const share = Math.max(knight.interceptSec > 0 ? 0.35 : 0, syn.interceptPct / 100);
      if (share > 0) {
        const redirected = incoming * share;
        incoming -= redirected;
        applyDamageToPlayer(room, knight, redirected * 0.72, false);
        knight.stats.synergiesTriggered += 1;
      }
    }
  }

  const aegis = target.effects.find((e) => e.id === 'aegis');
  const aegisMult = aegis ? 1 - Math.min(30, aegis.value) / 100 : 1;
  const guardMult = target.guardSec > 0 ? 0.5 : 1;
  const drMult = (1 - (target.role === 'sorcerer' ? 0 : Math.min(35, target.dmgRed)) / 100) * aegisMult;
  const armorBreak = target.effects.find((e) => e.id === 'armor_break');
  const effDef = target.def * (armorBreak ? 1 - Math.min(30, armorBreak.value) / 100 : 1);
  const mit = Math.max(0.22, incoming / (incoming + effDef * 0.78));
  let dmg = Math.max(4, incoming * mit * guardMult * drMult * (0.94 + Math.random() * 0.12));

  if (target.shield > 0) {
    const absorbed = Math.min(target.shield, dmg);
    target.shield -= absorbed;
    target.stats.damageBlocked += absorbed;
    dmg -= absorbed;
    if (target.shield <= 0.5) {
      target.shield = 0;
      target.shieldSec = 0;
    }
  }
  if (guardMult < 1 || drMult < 0.99) {
    target.stats.damageBlocked += Math.max(0, incoming * mit - dmg);
  }

  const hpLoss = Math.round(dmg);
  target.hp = Math.max(0, target.hp - hpLoss);
  addLight(target, 6, syn.allLightGainPct);

  if (target.hp === 0) {
    target.shield = 0;
    target.shieldSec = 0;
    target.effects = [];
    target.threat = 0;
    pushEvent(room, `${target.displayName} fell in battle!`, 'boss', '#FB7185');
  }
  return hpLoss;
}

function dealHitToBoss(
  room: ServerRoom,
  attacker: ServerPlayer,
  perMult: number,
  perFlat: number,
  perDefPct: number,
  isSkill: boolean,
  element: string,
  bonusVsStaggeredPct = 0
): number {
  const boss = room.boss;
  if (!boss || boss.hp <= 0) return 0;
  const syn = getSynergyTotals(room);

  const frenzy = attacker.effects.find((e) => e.id === 'frenzy');
  const weaken = attacker.effects.find((e) => e.id === 'weaken');
  const atkMult =
    (frenzy && attacker.role !== 'sorcerer' ? 1 + frenzy.value / 100 : 1) *
    (weaken ? 1 - Math.min(25, weaken.value) / 100 : 1);
  const skillMult = isSkill ? 1 + attacker.skillDmgBonus / 100 : 1;
  const defBonus = perDefPct > 0 ? (attacker.def * perDefPct) / 100 : 0;
  const baseRaw = (perFlat + defBonus + attacker.atk * atkMult * perMult) * skillMult;

  const hasArmorBreak = boss.effects.find((e) => e.id === 'armor_break');
  const hasChained = boss.effects.find((e) => e.id === 'chained');
  const hasMarked = boss.effects.find((e) => e.id === 'marked');
  const debuffDefMult =
    (hasChained ? 0.84 : 1) *
    (hasArmorBreak ? 1 - Math.min(35, hasArmorBreak.value) / 100 : 1);
  const effDef = Math.max(0, boss.baseDef * debuffDefMult * (1 - attacker.defPen / 100));
  const defMit = Math.max(0.12, baseRaw / (baseRaw + effDef * 1.65));

  const isCrit = Math.random() * 100 < attacker.critRate;
  const critMult = isCrit ? attacker.critDmg / 100 : 1;
  const elMult = getElementMult(element, boss.def.element);
  const markMult = hasMarked ? 1 + Math.min(30, hasMarked.value) / 100 : 1;
  const stagMult =
    boss.staggeredSec > 0 ? 1.35 * (1 + bonusVsStaggeredPct / 100) : 1;
  const shadowFlameMult =
    syn.debuffedDmgPct > 0 && (hasMarked || hasArmorBreak)
      ? 1 + syn.debuffedDmgPct / 100
      : 1;
  const quartetMult = 1 + syn.allDmgPct / 100;

  const dmg = Math.max(
    4,
    Math.round(
      baseRaw *
        defMit *
        critMult *
        elMult *
        markMult *
        stagMult *
        shadowFlameMult *
        quartetMult *
        (0.95 + Math.random() * 0.1)
    )
  );
  boss.hp = Math.max(0, boss.hp - dmg);
  attacker.stats.damageDealt += dmg;
  return dmg;
}

function addBossStagger(room: ServerRoom, attacker: ServerPlayer, amount: number): void {
  const boss = room.boss;
  if (!boss || boss.hp <= 0 || boss.staggeredSec > 0 || amount <= 0) return;
  const syn = getSynergyTotals(room);
  const roleMult = attacker.role === 'assassin' ? 1.25 : 1.0;
  boss.stagger += amount * roleMult * (1 + syn.allStaggerPct / 100);
  if (boss.stagger >= boss.maxStagger) {
    boss.stagger = 0;
    boss.staggeredSec = attacker.role === 'assassin' ? 5.5 : 4.5;
    boss.telegraph = null;
    boss.nextActionInSec = Math.max(boss.nextActionInSec, 2.0);
    attacker.stats.synergiesTriggered += 1;
    pushEvent(
      room,
      `${attacker.displayName} STAGGERED ${boss.def.name}! (+35% party DMG for ${boss.staggeredSec.toFixed(1)}s)`,
      'synergy',
      '#FACC15'
    );
  }
}

function checkCombatEnd(room: ServerRoom): void {
  if (room.status !== 'active' || !room.boss) return;
  if (room.boss.hp <= 0) {
    room.status = 'victory';
    room.clearId = `clr_${crypto.randomBytes(6).toString('hex')}`;
    room.boss.telegraph = null;
    pushEvent(
      room,
      `VICTORY! ${room.boss.def.name} defeated in ${room.elapsedSec.toFixed(1)}s!`,
      'system',
      '#B9D86A'
    );
    broadcastRoom(room);
    return;
  }
  if (getAlivePlayers(room).length === 0) {
    room.status = 'defeat';
    room.boss.telegraph = null;
    pushEvent(room, `Party wiped at ${room.elapsedSec.toFixed(1)}s.`, 'boss', '#EF4444');
    broadcastRoom(room);
  }
}

function startRaid(room: ServerRoom): void {
  if (room.status === 'active' || room.players.size === 0) return;
  const def = COOP_BOSS_MAP[room.bossId];
  if (!def) return;
  recomputeRoomSynergies(room);
  const syn = getSynergyTotals(room);

  for (const p of room.players.values()) {
    p.maxHp = Math.round(p.baseMaxHp * (1 + syn.allHpPct / 100));
    p.hp = p.maxHp;
    p.shield = 0;
    p.shieldCap = Math.round(p.maxHp * getCoopShieldCapPct(p.role));
    p.shieldSec = 0;
    p.lightGauge = 30;
    p.threat = p.role === 'knight' ? 600 : p.role === 'swordsman' ? 200 : 0;
    p.guardSec = 0;
    p.guardCdSec = 0;
    p.interceptSec = 0;
    p.tauntCdSec = 0;
    p.reviveCdSec = 0;
    p.autoAttackAccum = 0;
    p.effects = [];
    p.stats = { damageDealt: 0, healingDone: 0, damageBlocked: 0, synergiesTriggered: 0 };
    for (const sl of p.slots) sl.cdSec = 0;
  }

  const maxHp = getScaledBossHp(def, room.players.size);
  room.boss = {
    def,
    hp: maxHp,
    maxHp,
    atk: getScaledBossAtk(def, room.players.size),
    baseDef: def.baseDef,
    stagger: 0,
    maxStagger: 100,
    staggeredSec: 0,
    tauntTargetId: null,
    tauntSec: 0,
    enraged: false,
    enrageRemainingSec: def.enrageSec,
    nextActionInSec: 1.8,
    actionCycle: 0,
    telegraph: null,
    effects: [],
  };
  room.status = 'active';
  room.elapsedSec = 0;
  room.dotAccum = 0;
  room.clearId = null;
  room.recentEvents = [];
  pushEvent(
    room,
    `Raid started vs ${def.name} (${room.players.size} player${room.players.size > 1 ? 's' : ''})!`,
    'system',
    '#B9D86A'
  );
  if (room.activeSynergies.length > 0) {
    pushEvent(
      room,
      `Synergies active: ${room.activeSynergies.map((b) => b.name).join(', ')}`,
      'synergy',
      '#34D399'
    );
  }
  broadcastRoom(room);
  broadcastPublicRoomList();
}

function handleSkillCast(room: ServerRoom, player: ServerPlayer, skillIndex: number): void {
  if (room.status !== 'active' || !room.boss || player.hp <= 0) return;
  const now = Date.now();
  if (now - player.lastCastAt < 180) return;
  player.lastCastAt = now;

  const slot = player.slots[skillIndex];
  if (!slot) return;
  const spec = slot.spec;
  if (slot.cdSec > 0.05) return;
  if (spec.isUltimate && player.lightGauge < 100) return;

  // Shield cap lock on pure-shield skills
  const isPureShield = spec.hits === 0 && (spec.shieldPercent ?? 0) > 0 && (spec.healPercent ?? 0) === 0;
  if (isPureShield && (player.shieldCap <= 0 || player.shield >= Math.round(player.shieldCap * COOP_SHIELD_LOCK_RATIO))) {
    return;
  }

  const syn = getSynergyTotals(room);
  const mult = getCoopSkillMult(slot.level, slot.rarity, slot.stars);
  const healMult = 1 + (mult - 1) * 0.27;
  const shieldMult = 1 + (mult - 1) * 0.18;

  slot.cdSec = spec.cooldownSec;
  if (spec.isUltimate) {
    player.lightGauge = 0;
  } else {
    addLight(player, 14 + (spec.lightGain ?? 0), syn.allLightGainPct);
  }

  // Offensive damage
  let totalDmg = 0;
  if (spec.hits > 0 && (spec.atkPercent > 0 || spec.flatAtk > 0)) {
    const perMult = ((spec.atkPercent * mult) / 100) / spec.hits;
    const perFlat = (spec.flatAtk * mult) / spec.hits;
    const perDefPct = (spec.bonusFromDefPct ?? 0) / spec.hits;
    for (let h = 0; h < spec.hits; h++) {
      totalDmg += dealHitToBoss(
        room,
        player,
        perMult,
        perFlat,
        perDefPct,
        true,
        spec.element,
        spec.bonusVsStaggeredPct ?? 0
      );
    }

    // Resonance Detonation: Sorcerer / Mage hits boss carrying ally debuff
    if (
      (player.role === 'sorcerer' || player.role === 'mage') &&
      room.boss.effects.some((e) =>
        e.id === 'chained' || e.id === 'marked' || e.id === 'armor_break' || e.id === 'poison'
      )
    ) {
      const bonus = Math.round(totalDmg * 0.22);
      room.boss.hp = Math.max(0, room.boss.hp - bonus);
      player.stats.damageDealt += bonus;
      player.stats.synergiesTriggered += 1;
      totalDmg += bonus;
      for (const ally of getAlivePlayers(room)) {
        addLight(ally, 6, syn.allLightGainPct);
      }
      pushEvent(
        room,
        `Resonance Detonation! ${player.displayName} +${bonus.toLocaleString()} DMG & +6% squad Light`,
        'synergy',
        '#A78BFA'
      );
    }

    player.threat += totalDmg * (spec.threatMult ?? 1.0);
    addBossStagger(room, player, spec.stagger);
  } else {
    player.threat += 400 * (spec.threatMult ?? 1.0);
  }

  // Boss debuff
  if (spec.debuff && Math.random() <= spec.debuff.chance && room.boss.hp > 0) {
    const labelMap: Record<string, string> = {
      armor_break: 'Armor Break',
      marked: 'Marked',
      chained: 'Chained',
      weaken: 'Weaken',
      burn: 'Burn',
      poison: 'Poison',
      frozen: 'Frostbite',
    };
    upsertEffect(room.boss.effects, {
      id: spec.debuff.id,
      label: labelMap[spec.debuff.id] ?? spec.debuff.id,
      value: spec.debuff.value,
      remainingSec: spec.debuff.durationSec,
      kind: 'debuff',
      color: '#FB923C',
    });
  }

  // Shield (non-stacking, capped; Knight exclusive at Act II)
  if ((spec.shieldPercent ?? 0) > 0 && player.shieldCap > 0) {
    const gain = Math.min(
      player.shieldCap,
      Math.round(player.maxHp * ((spec.shieldPercent! * shieldMult) / 100))
    );
    player.shield = Math.max(player.shield, gain);
    player.shieldSec = COOP_SHIELD_DURATION_SEC;
    pushEvent(room, `${player.displayName} raised ${gain.toLocaleString()} Shield`, 'shield', '#F59E0B');
  }

  // Taunt & Intercept (Knight / Swordsman)
  if ((spec.tauntSec ?? 0) > 0 && room.boss.hp > 0) {
    const dur = spec.tauntSec! + (player.role === 'knight' ? syn.tauntBonusSec : 0);
    room.boss.tauntTargetId = player.id;
    room.boss.tauntSec = Math.max(room.boss.tauntSec, dur);
    player.threat += 1400;
  }
  if ((spec.interceptSec ?? 0) > 0) {
    const dur = spec.interceptSec! + (player.role === 'knight' ? syn.tauntBonusSec : 0);
    player.interceptSec = Math.max(player.interceptSec, dur);
  }

  // Healing (party-wide for Cleric)
  if ((spec.healPercent ?? 0) > 0) {
    const targets = spec.partyHeal ? getAlivePlayers(room) : [player];
    let sumHeal = 0;
    for (const ally of targets) {
      const pct = (spec.healPercent! * healMult * (1 + syn.healReceivedPct / 100)) / 100;
      const amt = Math.round(ally.maxHp * pct);
      const before = ally.hp;
      ally.hp = Math.min(ally.maxHp, ally.hp + amt);
      const actual = ally.hp - before;
      sumHeal += actual > 0 ? actual : amt;
      if (player.role === 'cleric' && syn.healLightBonus > 0) {
        addLight(ally, syn.healLightBonus, syn.allLightGainPct);
      }
    }
    player.stats.healingDone += sumHeal;
    pushEvent(
      room,
      `${player.displayName} healed ${spec.partyHeal ? 'party' : 'self'} (+${sumHeal.toLocaleString()})`,
      'heal',
      '#34D399'
    );
  }

  // Cleanse
  if ((spec.cleanseCount ?? 0) > 0) {
    const targets = spec.partyCleanse ? getAlivePlayers(room) : [player];
    for (const ally of targets) {
      let rem = spec.cleanseCount!;
      ally.effects = ally.effects.filter((e) => {
        if (e.kind === 'debuff' && rem > 0) {
          rem -= 1;
          return false;
        }
        return true;
      });
    }
  }

  // Party Regen / Party Light Gain
  if (spec.partyRegen) {
    for (const ally of getAlivePlayers(room)) {
      upsertEffect(ally.effects, {
        id: 'regen',
        label: 'Regen',
        value: 3.5,
        remainingSec: 6.5,
        kind: 'buff',
        color: '#34D399',
      });
    }
  }
  if ((spec.partyLightGain ?? 0) > 0) {
    for (const ally of getAlivePlayers(room)) {
      addLight(ally, spec.partyLightGain!, syn.allLightGainPct);
    }
  }

  // Self buff (Sorcerer blocked from self-buffs!)
  if (spec.selfBuff && player.role !== 'sorcerer' && !spec.partyRegen) {
    upsertEffect(player.effects, {
      id: spec.selfBuff.id,
      label: spec.selfBuff.id.charAt(0).toUpperCase() + spec.selfBuff.id.slice(1),
      value: spec.selfBuff.value,
      remainingSec: spec.selfBuff.durationSec,
      kind: 'buff',
      color: '#38BDF8',
    });
  }

  // Revive on Cleric ult
  if (spec.reviveAlly) {
    const downed = Array.from(room.players.values()).find((p) => p.hp <= 0);
    if (downed) {
      downed.hp = Math.round(downed.maxHp * 0.45);
      downed.guardSec = 2.5;
      downed.effects = [];
      player.stats.synergiesTriggered += 1;
      pushEvent(
        room,
        `${player.displayName} REVIVED ${downed.displayName} with ${spec.name}!`,
        'synergy',
        '#34D399'
      );
    }
  }

  // CDR (skips self, ults, other CDR skills; min 55% remaining)
  if ((spec.bonusCdrSec ?? 0) > 0) {
    player.slots.forEach((other, idx) => {
      if (idx === skillIndex || other.spec.isUltimate || (other.spec.bonusCdrSec ?? 0) > 0) return;
      if (other.cdSec <= 0) return;
      const floor = other.spec.cooldownSec * 0.55;
      other.cdSec = Math.max(floor, other.cdSec - spec.bonusCdrSec!);
    });
  }

  if (totalDmg > 0) {
    pushEvent(
      room,
      `${player.displayName} cast ${spec.name} for ${totalDmg.toLocaleString()}`,
      spec.isUltimate ? 'synergy' : 'damage',
      spec.isUltimate ? '#FACC15' : '#E2E8F0'
    );
  }

  room.lastActivityAt = now;
  room.dirty = true;
  checkCombatEnd(room);
}

function tickRoom(room: ServerRoom, now: number): boolean {
  if (room.players.size === 0 && now - room.lastActivityAt > 30_000) return false;
  if (now - room.lastActivityAt > ROOM_IDLE_TTL_MS) return false;

  // Expire long-disconnected players during active combat
  for (const [pid, p] of room.players.entries()) {
    if (!p.connected && p.disconnectedAt && now - p.disconnectedAt > DISCONNECT_GRACE_MS) {
      room.players.delete(pid);
      if (room.hostId === pid) {
        const next = room.players.keys().next().value;
        room.hostId = next ?? '';
      }
      recomputeRoomSynergies(room);
      room.dirty = true;
    }
  }
  if (room.players.size === 0) return false;

  if (room.status !== 'active' || !room.boss) return true;

  const boss = room.boss;
  const syn = getSynergyTotals(room);
  room.elapsedSec += TICK_SEC;
  room.dotAccum += TICK_SEC;
  room.dirty = true;

  if (!boss.enraged) {
    boss.enrageRemainingSec -= TICK_SEC;
    if (boss.enrageRemainingSec <= 0) {
      boss.enraged = true;
      boss.enrageRemainingSec = 0;
      boss.atk = Math.round(boss.atk * 1.8);
      pushEvent(room, `${boss.def.name} ENRAGED! (+80% ATK)`, 'boss', '#EF4444');
    }
  }

  if (boss.staggeredSec > 0) boss.staggeredSec = Math.max(0, boss.staggeredSec - TICK_SEC);
  if (boss.tauntSec > 0) {
    boss.tauntSec = Math.max(0, boss.tauntSec - TICK_SEC);
    if (boss.tauntSec <= 0) boss.tauntTargetId = null;
  }
  boss.effects = boss.effects
    .map((e) => ({ ...e, remainingSec: e.remainingSec - TICK_SEC }))
    .filter((e) => e.remainingSec > 0);

  // Tick players
  for (const p of room.players.values()) {
    if (p.guardSec > 0) p.guardSec = Math.max(0, p.guardSec - TICK_SEC);
    if (p.guardCdSec > 0) p.guardCdSec = Math.max(0, p.guardCdSec - TICK_SEC);
    if (p.interceptSec > 0) p.interceptSec = Math.max(0, p.interceptSec - TICK_SEC);
    if (p.tauntCdSec > 0) p.tauntCdSec = Math.max(0, p.tauntCdSec - TICK_SEC);
    if (p.reviveCdSec > 0) p.reviveCdSec = Math.max(0, p.reviveCdSec - TICK_SEC);
    if (p.shield > 0) {
      p.shieldSec = Math.max(0, p.shieldSec - TICK_SEC);
      if (p.shieldSec <= 0) p.shield = 0;
    }
    for (const sl of p.slots) {
      if (sl.cdSec > 0) sl.cdSec = Math.max(0, sl.cdSec - TICK_SEC);
    }
    p.effects = p.effects
      .map((e) => ({ ...e, remainingSec: e.remainingSec - TICK_SEC }))
      .filter((e) => e.remainingSec > 0);

    // Auto-attack
    if (p.hp > 0 && p.connected && boss.hp > 0) {
      p.autoAttackAccum += TICK_SEC;
      const interval = getAttackIntervalSec(p.spd);
      if (p.autoAttackAccum >= interval) {
        p.autoAttackAccum -= interval;
        const dmg = dealHitToBoss(room, p, 0.55, 0, 0, false, 'Light');
        p.threat += dmg * (p.role === 'knight' ? 1.8 : 0.9);
        addLight(p, 8, syn.allLightGainPct);
        addBossStagger(room, p, 2.5);
      }
    }
  }

  // Periodic DoT / Regen every 2.0s
  if (room.dotAccum >= 2.0) {
    room.dotAccum -= 2.0;
    for (const eff of boss.effects) {
      if ((eff.id === 'burn' || eff.id === 'poison') && boss.hp > 0) {
        const dot = Math.round(boss.maxHp * Math.min(0.012, eff.value / 700));
        boss.hp = Math.max(0, boss.hp - dot);
      }
    }
    for (const p of getAlivePlayers(room)) {
      const regen = p.effects.find((e) => e.id === 'regen');
      if (regen) {
        const heal = Math.round(p.maxHp * (regen.value / 100) * (1 + syn.healReceivedPct / 100));
        p.hp = Math.min(p.maxHp, p.hp + heal);
      }
      const burn = p.effects.find((e) => e.id === 'burn' && e.kind === 'debuff');
      if (burn) {
        p.hp = Math.max(1, p.hp - Math.round(p.maxHp * 0.045));
      }
    }
  }

  // Boss AI
  if (boss.hp > 0 && boss.staggeredSec <= 0) {
    if (boss.telegraph) {
      boss.telegraph.remainingSec -= TICK_SEC;
      if (boss.telegraph.remainingSec <= 0) {
        const tele = boss.telegraph;
        boss.telegraph = null;
        boss.nextActionInSec = boss.def.attackIntervalSec;
        const bossWeaken = boss.effects.find((e) => e.id === 'weaken');
        const bossChained = boss.effects.find((e) => e.id === 'chained');
        const bossFrozen = boss.effects.find((e) => e.id === 'frozen');
        const atkPenalty =
          (bossWeaken ? 1 - Math.min(25, bossWeaken.value) / 100 : 1) *
          (bossChained ? 0.85 : 1) *
          (bossFrozen ? 0.85 : 1);
        const effBossAtk = boss.atk * atkPenalty;

        if (tele.kind === 'strike' || tele.kind === 'tank_buster') {
          const target = selectBossTarget(room);
          if (target) {
            const mult = tele.kind === 'tank_buster' ? 1.55 : 1.0;
            const dealt = applyDamageToPlayer(room, target, effBossAtk * mult, false);
            pushEvent(
              room,
              `${boss.def.name} hit ${target.displayName} with ${tele.label} (-${dealt.toLocaleString()})`,
              'boss',
              tele.kind === 'tank_buster' ? '#EF4444' : '#F97316'
            );
          }
        } else if (tele.kind === 'seismic_slam') {
          let total = 0;
          for (const ally of getAlivePlayers(room)) {
            total += applyDamageToPlayer(room, ally, effBossAtk * 0.78, true);
          }
          pushEvent(
            room,
            `${boss.def.name} unleashed Seismic Slam across the party (-${total.toLocaleString()} total)`,
            'boss',
            '#EF4444'
          );
        } else if (tele.kind === 'corruption') {
          for (const ally of getAlivePlayers(room)) {
            applyDamageToPlayer(room, ally, effBossAtk * 0.45, true);
            if (ally.hp > 0) {
              upsertEffect(ally.effects, {
                id: 'burn',
                label: 'Corruption',
                value: 4.5,
                remainingSec: 8,
                kind: 'debuff',
                color: '#F43F5E',
              });
            }
          }
          pushEvent(
            room,
            `${boss.def.name} inflicted Corruption on the party!`,
            'status',
            '#F43F5E'
          );
        }
      }
    } else {
      boss.nextActionInSec -= TICK_SEC;
      if (boss.nextActionInSec <= 0) {
        const pattern: CoopBossTelegraph['kind'][] = [
          'strike',
          'tank_buster',
          'strike',
          'seismic_slam',
          'corruption',
        ];
        const kind = pattern[boss.actionCycle % pattern.length];
        boss.actionCycle += 1;
        const target = selectBossTarget(room);
        const totalSec =
          kind === 'seismic_slam'
            ? 2.8
            : kind === 'tank_buster'
            ? 2.5
            : kind === 'corruption'
            ? 2.2
            : 1.5;
        const label =
          kind === 'seismic_slam'
            ? 'Seismic Slam (AoE)'
            : kind === 'tank_buster'
            ? 'Tank Buster'
            : kind === 'corruption'
            ? 'Rift Corruption (AoE)'
            : 'Heavy Strike';
        boss.telegraph = {
          kind,
          label,
          targetPlayerId: kind === 'strike' || kind === 'tank_buster' ? target?.id ?? null : null,
          targetName: kind === 'strike' || kind === 'tank_buster' ? target?.displayName ?? null : 'ALL',
          remainingSec: totalSec,
          totalSec,
        };
      }
    }
  }

  checkCombatEnd(room);
  return true;
}

function leaveRoom(meta: SocketMeta, permanent: boolean): void {
  if (!meta.roomCode || !meta.playerId) return;
  const room = rooms.get(meta.roomCode);
  const pid = meta.playerId;
  meta.roomCode = null;
  if (!room) return;
  const player = room.players.get(pid);
  if (!player) return;

  if (!permanent && room.status === 'active') {
    player.connected = false;
    player.disconnectedAt = Date.now();
    player.ws = null;
    broadcastRoom(room);
    return;
  }

  room.players.delete(pid);
  pushEvent(room, `${player.displayName} left the party.`, 'system', '#94A3B8');
  if (room.players.size === 0) {
    rooms.delete(room.code);
  } else {
    if (room.hostId === pid) {
      const next = room.players.keys().next().value;
      if (next) room.hostId = next;
    }
    recomputeRoomSynergies(room);
    broadcastRoom(room);
  }
  broadcastPublicRoomList();
}

function handleMessage(meta: SocketMeta, raw: string): void {
  let msg: ClientToServerMessage;
  try {
    msg = JSON.parse(raw) as ClientToServerMessage;
  } catch {
    return;
  }
  if (!msg || typeof msg.type !== 'string') return;

  if (msg.type === 'room:list') {
    send(meta.ws, { type: 'room:list:update', rooms: getPublicRoomList() });
    return;
  }

  if (msg.type === 'room:create') {
    leaveRoom(meta, true);
    const code = generateRoomCode();
    const player = buildServerPlayer(msg.player, meta.ws);
    player.ready = true;
    const room: ServerRoom = {
      code,
      hostId: player.id,
      isPublic: Boolean(msg.isPublic),
      status: 'lobby',
      bossId: resolveBossId(msg.bossId),
      elapsedSec: 0,
      dotAccum: 0,
      clearId: null,
      players: new Map([[player.id, player]]),
      boss: null,
      activeSynergies: [],
      recentEvents: [],
      chat: [],
      lastActivityAt: Date.now(),
      dirty: false,
    };
    recomputeRoomSynergies(room);
    rooms.set(code, room);
    meta.playerId = player.id;
    meta.roomCode = code;
    broadcastRoom(room);
    broadcastPublicRoomList();
    return;
  }

  if (msg.type === 'room:join') {
    const code = sanitizeText(msg.roomCode, 8).toUpperCase();
    const room = rooms.get(code);
    if (!room) {
      send(meta.ws, { type: 'room:error', message: `Room ${code} was not found.` });
      return;
    }
    const requestedId =
      typeof msg.player?.clientId === 'string' && /^[a-zA-Z0-9_\-]{4,64}$/.test(msg.player.clientId)
        ? msg.player.clientId
        : null;
    const existing = requestedId ? room.players.get(requestedId) : undefined;
    if (existing) {
      // Idempotent rejoin / reconnect
      existing.ws = meta.ws;
      existing.connected = true;
      existing.disconnectedAt = null;
      meta.playerId = existing.id;
      meta.roomCode = room.code;
      room.lastActivityAt = Date.now();
      broadcastRoom(room);
      return;
    }
    if (room.status !== 'lobby') {
      send(meta.ws, { type: 'room:error', message: 'That raid is already in progress.' });
      return;
    }
    if (room.players.size >= MAX_PLAYERS) {
      send(meta.ws, { type: 'room:error', message: 'That party is full (4/4).' });
      return;
    }
    leaveRoom(meta, true);
    const player = buildServerPlayer(msg.player, meta.ws);
    room.players.set(player.id, player);
    room.lastActivityAt = Date.now();
    meta.playerId = player.id;
    meta.roomCode = room.code;
    recomputeRoomSynergies(room);
    pushEvent(room, `${player.displayName} joined as ${player.role}.`, 'system', '#38BDF8');
    broadcastRoom(room);
    broadcastPublicRoomList();
    return;
  }

  if (!meta.roomCode || !meta.playerId) return;
  const room = rooms.get(meta.roomCode);
  if (!room) return;
  const player = room.players.get(meta.playerId);
  if (!player) return;

  if (msg.type === 'room:leave') {
    leaveRoom(meta, true);
    send(meta.ws, { type: 'room:left' });
    send(meta.ws, { type: 'room:list:update', rooms: getPublicRoomList() });
    return;
  }

  if (msg.type === 'room:ready' && room.status === 'lobby') {
    player.ready = Boolean(msg.ready);
    room.lastActivityAt = Date.now();
    broadcastRoom(room);
    return;
  }

  if (msg.type === 'room:setBoss' && room.status === 'lobby' && room.hostId === player.id) {
    room.bossId = resolveBossId(msg.bossId);
    room.lastActivityAt = Date.now();
    broadcastRoom(room);
    broadcastPublicRoomList();
    return;
  }

  if (msg.type === 'room:start' && room.hostId === player.id && room.status !== 'active') {
    const othersReady = Array.from(room.players.values()).every(
      (p) => p.id === room.hostId || p.ready
    );
    if (!othersReady) {
      send(meta.ws, { type: 'room:error', message: 'Wait for all party members to ready up.' });
      return;
    }
    startRaid(room);
    return;
  }

  if (msg.type === 'room:returnLobby' && room.hostId === player.id && room.status !== 'active') {
    room.status = 'lobby';
    room.boss = null;
    room.clearId = null;
    room.elapsedSec = 0;
    for (const p of room.players.values()) {
      p.hp = p.maxHp;
      p.shield = 0;
      p.effects = [];
      p.ready = p.id === room.hostId;
    }
    room.lastActivityAt = Date.now();
    broadcastRoom(room);
    broadcastPublicRoomList();
    return;
  }

  if (msg.type === 'room:chat') {
    const now = Date.now();
    if (now - player.lastChatAt < 500) return;
    const text = sanitizeText(msg.text, 180);
    if (!text) return;
    player.lastChatAt = now;
    const chatMsg: CoopChatMessage = {
      id: `cm_${crypto.randomBytes(4).toString('hex')}`,
      senderId: player.id,
      senderName: player.displayName,
      role: player.role,
      text,
      ts: now,
    };
    room.chat.push(chatMsg);
    if (room.chat.length > 40) room.chat.splice(0, room.chat.length - 40);
    room.lastActivityAt = now;
    for (const ally of room.players.values()) {
      send(ally.ws, { type: 'room:chat:append', message: chatMsg });
    }
    return;
  }

  if (msg.type === 'combat:cast') {
    const idx = Number(msg.skillIndex);
    if (idx === 0 || idx === 1 || idx === 2 || idx === 3) {
      handleSkillCast(room, player, idx);
      if (room.dirty) broadcastRoom(room);
    }
    return;
  }

  if (msg.type === 'combat:guard' && room.status === 'active' && player.hp > 0 && player.guardCdSec <= 0) {
    player.guardSec = COOP_GUARD_DURATION_SEC;
    player.guardCdSec = COOP_GUARD_COOLDOWN_SEC;
    if (player.role === 'knight') player.threat += 350;
    pushEvent(room, `${player.displayName} braced (-50% DMG for ${COOP_GUARD_DURATION_SEC}s)`, 'shield', '#38BDF8');
    broadcastRoom(room);
    return;
  }

  if (
    msg.type === 'combat:taunt' &&
    room.status === 'active' &&
    room.boss &&
    player.hp > 0 &&
    (player.role === 'knight' || player.role === 'swordsman') &&
    player.tauntCdSec <= 0
  ) {
    const syn = getSynergyTotals(room);
    const dur = 5.0 + (player.role === 'knight' ? syn.tauntBonusSec : 0);
    room.boss.tauntTargetId = player.id;
    room.boss.tauntSec = dur;
    player.interceptSec = Math.max(player.interceptSec, dur);
    player.tauntCdSec = COOP_TAUNT_COOLDOWN_SEC;
    player.threat += 2400;
    pushEvent(
      room,
      `${player.displayName} TAUNTED ${room.boss.def.name} (${dur.toFixed(1)}s) & raised Intercept!`,
      'synergy',
      '#F59E0B'
    );
    broadcastRoom(room);
    return;
  }

  if (
    msg.type === 'combat:revive' &&
    room.status === 'active' &&
    player.hp > 0 &&
    player.role === 'cleric' &&
    player.reviveCdSec <= 0
  ) {
    const target = room.players.get(String(msg.targetPlayerId ?? ''));
    if (!target || target.hp > 0) return;
    target.hp = Math.round(target.maxHp * 0.4);
    target.guardSec = 2.5;
    target.effects = [];
    player.reviveCdSec = COOP_REVIVE_COOLDOWN_SEC;
    player.stats.synergiesTriggered += 1;
    pushEvent(room, `${player.displayName} revived ${target.displayName}!`, 'synergy', '#34D399');
    broadcastRoom(room);
  }
}

async function bootstrap(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, rooms: rooms.size });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get(/.*/, (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  const httpServer = http.createServer(app);
  const wss = new WebSocketServer({
    server: httpServer,
    path: '/ws',
    maxPayload: 16 * 1024,
  });

  wss.on('connection', (ws) => {
    const meta: SocketMeta = { ws, playerId: null, roomCode: null, alive: true };
    sockets.add(meta);

    ws.on('pong', () => {
      meta.alive = true;
    });

    ws.on('message', (data) => {
      handleMessage(meta, typeof data === 'string' ? data : data.toString('utf8'));
    });

    ws.on('close', () => {
      sockets.delete(meta);
      leaveRoom(meta, false);
    });

    send(ws, { type: 'room:list:update', rooms: getPublicRoomList() });
  });

  // Authoritative 5 Hz combat tick
  setInterval(() => {
    const now = Date.now();
    for (const [code, room] of rooms.entries()) {
      const keep = tickRoom(room, now);
      if (!keep) {
        rooms.delete(code);
        broadcastPublicRoomList();
      } else if (room.dirty) {
        broadcastRoom(room);
      }
    }
  }, TICK_MS);

  // Heartbeat keep-alive
  setInterval(() => {
    for (const meta of sockets) {
      if (!meta.alive) {
        meta.ws.terminate();
        continue;
      }
      meta.alive = false;
      meta.ws.ping();
    }
  }, 30_000);

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Sword X Staff server listening on http://0.0.0.0:${PORT} (${IS_PROD ? 'prod' : 'dev'})`);
  });
}

void bootstrap();
