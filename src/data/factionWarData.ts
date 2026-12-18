import type { GameState, StageDef, TroopTier, TroopUnitId } from '../types/game';
import { TROOP_TIER_META, TROOP_UNIT_IDS, normalizeTroops } from './troopData';

export type FactionWarPhase = 'preparing' | 'active' | 'council' | 'victory' | 'defeat';

export type WarDecisionSlot = 'prep_defense' | 'prep_doctrine' | 'mid_council';

export interface WarDecisionOption {
  id: string;
  slot: WarDecisionSlot;
  title: string;
  subtitle: string;
  impactTag: string;
  drawbackTag: string;
  goldCost?: number;
  effect: {
    bonusTroopPower?: number;
    troopPowerMult?: number;
    wallBonus?: number;
    enemyHpReductionPct?: number;
    enemyAtkReductionPct?: number;
    enemyReductionPct?: number;
    defMult?: number;
    extendPrepSec?: number;
    wave3OpeningDamagePct?: number;
    warlordReductionPct?: number;
  };
}

export interface WarTroopBreakdownRow {
  unitId: TroopUnitId;
  title: string;
  tier: TroopTier;
  weightPerTroop: number;
  reserveCount: number;
  garrisonCount: number;
  totalCount: number;
  power: number;
}

export interface WarTroopBreakdown {
  rows: WarTroopBreakdownRow[];
  totalTroops: number;
  basePower: number;
  bonusPower: number;
  powerMult: number;
  effectivePower: number;
}

/**
 * Tier power weights requested by the player:
 * T1 = 1 power per troop, T2 = 2, T3 = 4 (significant jump per tier!)
 */
export function getWarPowerPerTroop(tier: TroopTier): number {
  if (tier >= 3) return 4;
  if (tier === 2) return 2;
  return 1;
}

/**
 * Computes the player's REAL allied troop power strictly from their actual
 * barracks (armyReserve) + city/town garrisons (townGarrisons) + troop tiers.
 */
export function computeWarTroopBreakdown(
  state: Pick<GameState, 'armyReserve' | 'armyTier2' | 'armyTier3' | 'townGarrisons'>,
  war?: FactionWarState | null
): WarTroopBreakdown {
  const t1Reserve = normalizeTroops(state.armyReserve);
  const t2Reserve = normalizeTroops(state.armyTier2);
  const t3Reserve = normalizeTroops(state.armyTier3);
  const garrisonTotals = normalizeTroops(null);
  Object.values(state.townGarrisons ?? {}).forEach((g) => {
    const norm = normalizeTroops(g);
    for (const id of TROOP_UNIT_IDS) {
      garrisonTotals[id] += norm[id] ?? 0;
    }
  });

  const rows: WarTroopBreakdownRow[] = [];
  let totalTroops = 0;
  let basePower = 0;

  for (const unitId of TROOP_UNIT_IDS) {
    const tiers: Array<{ tier: TroopTier; reserve: number; garrison: number }> = [
      { tier: 1, reserve: t1Reserve[unitId] ?? 0, garrison: garrisonTotals[unitId] ?? 0 },
      { tier: 2, reserve: t2Reserve[unitId] ?? 0, garrison: 0 },
      { tier: 3, reserve: t3Reserve[unitId] ?? 0, garrison: 0 },
    ];
    for (const entry of tiers) {
      const totalCount = entry.reserve + entry.garrison;
      // Show T1 always; show T2/T3 whenever the player actually has them (or T1 if empty)
      if (totalCount === 0 && entry.tier > 1) continue;
      const weight = getWarPowerPerTroop(entry.tier);
      const power = totalCount * weight;
      const meta = TROOP_TIER_META[unitId][entry.tier] ?? TROOP_TIER_META[unitId][1];
      totalTroops += totalCount;
      basePower += power;
      rows.push({
        unitId,
        title: meta.title,
        tier: entry.tier,
        weightPerTroop: weight,
        reserveCount: entry.reserve,
        garrisonCount: entry.garrison,
        totalCount,
        power,
      });
    }
  }

  const dDefense = getWarDecisionOption(war?.decisions.prep_defense);
  const dDoctrine = getWarDecisionOption(war?.decisions.prep_doctrine);
  const dCouncil = getWarDecisionOption(war?.decisions.mid_council);

  const bonusPower =
    (dDefense?.effect.bonusTroopPower ?? 0) +
    (dDoctrine?.effect.bonusTroopPower ?? 0) +
    (dCouncil?.effect.bonusTroopPower ?? 0);

  const powerMult =
    (dDefense?.effect.troopPowerMult ?? 1) *
    (dDoctrine?.effect.troopPowerMult ?? 1) *
    (dCouncil?.effect.troopPowerMult ?? 1);

  const effectivePower = Math.round((basePower + bonusPower) * powerMult);

  return {
    rows,
    totalTroops,
    basePower,
    bonusPower,
    powerMult,
    effectivePower,
  };
}

export interface FactionWarWave {
  wave: number;
  title: string;
  enemyType: string;
  battleSubWaves: number; // Number of playable BattleArena sub-waves!
  initialEnemies: number;
  remainingEnemies: number;
  powerFactor: number;
  isBossWave?: boolean;
  bossName: string;
  cleared: boolean;
}

export interface FactionWarState {
  id: string;
  targetNodeId: string;
  targetName: string;
  targetKind: 'city' | 'capital';
  factionName: string;
  continentId: string;
  phase: FactionWarPhase;
  declaredAt: number;
  prepEndsAt: number;
  currentWave: number; // 1..5
  waves: FactionWarWave[];
  wallIntegrity: number;
  wallMax: number;
  decisions: Partial<Record<WarDecisionSlot, string>>;
  battleLog: string[];
  rewardGold: number;
  rewardOre: number;
  rewardDust: number;
  rewardRep: number;
  rewardReroll: number;
}

export interface FactionWarTargetDef {
  nodeId: string;
  name: string;
  kind: 'city' | 'capital';
  continentId: string;
  factionName: string;
  baseTroops: number;
  prepDurationSec: number;
  rewardGold: number;
  rewardOre: number;
  rewardDust: number;
  rewardRep: number;
  rewardReroll: number;
}

export const FACTION_WAR_TARGETS: FactionWarTargetDef[] = [
  {
    nodeId: 'valenport',
    name: 'Valenport',
    kind: 'capital',
    continentId: 'pelagos',
    factionName: 'Corsair Armada',
    baseTroops: 80,
    prepDurationSec: 240,
    rewardGold: 7500,
    rewardOre: 75,
    rewardDust: 160,
    rewardRep: 200,
    rewardReroll: 5,
  },
  {
    nodeId: 'reef_trade_city',
    name: 'Reef Trade City',
    kind: 'city',
    continentId: 'pelagos',
    factionName: 'Abyssal Tide-Pact',
    baseTroops: 55,
    prepDurationSec: 180,
    rewardGold: 5200,
    rewardOre: 55,
    rewardDust: 115,
    rewardRep: 150,
    rewardReroll: 4,
  },
  {
    nodeId: 'solstice_harbor',
    name: 'Solstice Harbor',
    kind: 'city',
    continentId: 'pelagos',
    factionName: 'Darkness Vanguard',
    baseTroops: 68,
    prepDurationSec: 210,
    rewardGold: 6400,
    rewardOre: 65,
    rewardDust: 135,
    rewardRep: 175,
    rewardReroll: 4,
  },
  {
    nodeId: 'sandstone_crossing',
    name: 'Terravora Outpost',
    kind: 'city',
    continentId: 'terravora',
    factionName: 'Sunforge Raiders',
    baseTroops: 145,
    prepDurationSec: 240,
    rewardGold: 9500,
    rewardOre: 95,
    rewardDust: 200,
    rewardRep: 230,
    rewardReroll: 6,
  },
];

export const WAR_DECISIONS: WarDecisionOption[] = [
  // Slot 1: Fortress Preparation (High-impact BUFF + real offsetting NERF)
  {
    id: 'fortify_gates',
    slot: 'prep_defense',
    title: 'Fortify the Iron Gates',
    subtitle: 'Heavy stoneworks shield the city, but lock your troops inside and prolong the siege.',
    impactTag: '🛡️ +60 Wall · -30% Enemy ATK',
    drawbackTag: '⚠️ Enemy HP +25% · Troops ×0.85',
    goldCost: 600,
    effect: { wallBonus: 60, defMult: 1.4, enemyAtkReductionPct: 30, enemyHpReductionPct: -25, troopPowerMult: 0.85 },
  },
  {
    id: 'rally_reserves',
    slot: 'prep_defense',
    title: 'Draft Citizen Militia',
    subtitle: 'Massive manpower floods your ranks, but untrained recruits weaken your defenses.',
    impactTag: '⚔️ +400 Power · Troops ×1.30',
    drawbackTag: '⚠️ -25 Wall · Enemy ATK +15%',
    goldCost: 450,
    effect: { bonusTroopPower: 400, troopPowerMult: 1.3, wallBonus: -25, enemyAtkReductionPct: -15 },
  },
  {
    id: 'hire_saboteurs',
    slot: 'prep_defense',
    title: 'Burn Enemy War Camps',
    subtitle: 'Saboteurs slaughter enemy camps early, but enrage the survivors into a furious assault.',
    impactTag: '🔥 -30% Horde · -25% Enemy HP',
    drawbackTag: '⚠️ Enemy ATK +25% · -60s Prep',
    goldCost: 800,
    effect: { enemyReductionPct: 30, enemyHpReductionPct: 25, enemyAtkReductionPct: -25, extendPrepSec: -60 },
  },

  // Slot 2: Supply Doctrine
  {
    id: 'scorched_bridge',
    slot: 'prep_doctrine',
    title: 'Scorch the Approach',
    subtitle: 'Buys precious time and starves invaders, but weakens your own outer bridges and supply.',
    impactTag: '⏳ +2m Prep · -25% Enemy',
    drawbackTag: '⚠️ -20 Wall · Troops ×0.90',
    effect: { extendPrepSec: 120, enemyReductionPct: 25, wallBonus: -20, troopPowerMult: 0.9 },
  },
  {
    id: 'garrison_rations',
    slot: 'prep_doctrine',
    title: 'Royal War-Feast & Arms',
    subtitle: 'Supercharges army morale & weapons, leaving less budget for wall masonry and attrition.',
    impactTag: '🍖 Troops ×1.55 · +250 Power',
    drawbackTag: '⚠️ -15 Wall · Enemy HP +20%',
    goldCost: 350,
    effect: { bonusTroopPower: 250, troopPowerMult: 1.55, wallBonus: -15, enemyHpReductionPct: -20 },
  },
  {
    id: 'artillery_barrage',
    slot: 'prep_doctrine',
    title: 'Harbour Cannon Barrage',
    subtitle: 'Shells shatter late-wave hordes, but cannon recoil cracks your own ramparts.',
    impactTag: '💣 -35% W3–5 Army · -25% HP',
    drawbackTag: '⚠️ -25 Wall · Enemy ATK +15%',
    goldCost: 550,
    effect: { wave3OpeningDamagePct: 35, enemyHpReductionPct: 25, wallBonus: -25, enemyAtkReductionPct: -15 },
  },

  // Slot 3: Mid-War Council (between Wave 3 and Wave 4)
  {
    id: 'hold_courtyard',
    slot: 'mid_council',
    title: 'Seal the Inner Keep',
    subtitle: 'Emergency barricades halt enemy momentum, at the cost of trapping your field units.',
    impactTag: '🏰 +60 Wall · -35% Enemy ATK',
    drawbackTag: '⚠️ Troops ×0.80 · Enemy HP +20%',
    effect: { wallBonus: 60, defMult: 1.45, enemyAtkReductionPct: 35, troopPowerMult: 0.8, enemyHpReductionPct: -20 },
  },
  {
    id: 'countercharge',
    slot: 'mid_council',
    title: 'Grand Countercharge',
    subtitle: 'Throw open the gates for a devastating charge, leaving the walls wide open.',
    impactTag: '⚡ +600 Power · Troops ×1.45',
    drawbackTag: '⚠️ -30 Wall · Enemy ATK +25%',
    effect: { bonusTroopPower: 600, troopPowerMult: 1.45, wallBonus: -30, enemyAtkReductionPct: -25 },
  },
  {
    id: 'flank_warlord',
    slot: 'mid_council',
    title: 'Assassinate War-Banners',
    subtitle: 'Cripples the Warlord host directly, though diverting your elite forces exposes the line.',
    impactTag: '🗡️ -40% Boss Host · -30% HP',
    drawbackTag: '⚠️ Troops ×0.85 · Enemy ATK +20%',
    effect: { warlordReductionPct: 40, enemyHpReductionPct: 30, troopPowerMult: 0.85, enemyAtkReductionPct: -20 },
  },
];

export function createFactionWar(
  liberatedNodes: string[],
  heroLevel: number,
  warsWon = 0,
  now = Date.now()
): FactionWarState | null {
  if (liberatedNodes.length < 2) return null;

  const eligibleTargets = FACTION_WAR_TARGETS.filter(
    (t) => t.nodeId === 'valenport' || liberatedNodes.includes(t.nodeId)
  );
  const pool = eligibleTargets.length > 0 ? eligibleTargets : [FACTION_WAR_TARGETS[0]];
  const target = pool[warsWon % pool.length];

  const scale = 1 + warsWon * 0.25 + Math.max(0, heroLevel - 15) * 0.02;
  const waveSpecs = [
    {
      wave: 1,
      title: 'Vanguard Skirmishers',
      enemyType: 'Raiders & Archers',
      subWaves: 4,
      mult: 0.6,
      power: 0.95,
      bossName: `${target.factionName} Scout Captain`,
    },
    {
      wave: 2,
      title: 'Siege Engineers',
      enemyType: 'Battering Rams & Sappers',
      subWaves: 5,
      mult: 0.85,
      power: 1.1,
      bossName: `${target.factionName} Siege Master`,
    },
    {
      wave: 3,
      title: 'Armored Phalanx Legion',
      enemyType: 'Shield-Wall Veterans',
      subWaves: 5,
      mult: 1.1,
      power: 1.25,
      bossName: `${target.factionName} Iron Marshal`,
    },
    {
      wave: 4,
      title: 'War-Banner Cohort',
      enemyType: 'Elite Shock Cavalry',
      subWaves: 6,
      mult: 1.4,
      power: 1.42,
      bossName: `${target.factionName} Banner General`,
    },
    {
      wave: 5,
      title: 'Warlord & Imperial Guard',
      enemyType: 'Supreme Warlord Host',
      subWaves: 6,
      mult: 1.8,
      power: 1.65,
      isBossWave: true,
      bossName: `Supreme Warlord of ${target.factionName}`,
    },
  ];

  const waves: FactionWarWave[] = waveSpecs.map((spec) => {
    const count = Math.round(target.baseTroops * spec.mult * scale);
    return {
      wave: spec.wave,
      title: spec.title,
      enemyType: spec.enemyType,
      battleSubWaves: spec.subWaves,
      initialEnemies: count,
      remainingEnemies: count,
      powerFactor: spec.power,
      isBossWave: spec.isBossWave,
      bossName: spec.bossName,
      cleared: false,
    };
  });

  return {
    id: `war_${target.nodeId}_${now}`,
    targetNodeId: target.nodeId,
    targetName: target.name,
    targetKind: target.kind,
    factionName: target.factionName,
    continentId: target.continentId,
    phase: 'preparing',
    declaredAt: now,
    prepEndsAt: now + target.prepDurationSec * 1000,
    currentWave: 1,
    waves,
    wallIntegrity: 100,
    wallMax: 100,
    decisions: {},
    battleLog: [
      `⚠️ WAR DECLARED! ${target.factionName} marches on ${target.name} (${target.kind.toUpperCase()})! Make your strategic decrees before the timer ends!`,
    ],
    rewardGold: Math.round(target.rewardGold * (1 + warsWon * 0.2)),
    rewardOre: Math.round(target.rewardOre * (1 + warsWon * 0.15)),
    rewardDust: Math.round(target.rewardDust * (1 + warsWon * 0.15)),
    rewardRep: target.rewardRep,
    rewardReroll: target.rewardReroll,
  };
}

export function getWarDecisionOption(id?: string): WarDecisionOption | undefined {
  return id ? WAR_DECISIONS.find((d) => d.id === id) : undefined;
}

/**
 * Builds a REAL playable BattleArena StageDef for the current Faction War wave,
 * featuring longer multi-wave combat and direct buffs/debuffs from War Decisions!
 */
export function buildFactionWarBattleStage(
  war: FactionWarState,
  heroLevel: number,
  playerPower: number,
  effectiveTroopPower: number
): StageDef {
  const wave = war.waves[Math.min(war.waves.length - 1, war.currentWave - 1)];
  const dDef = getWarDecisionOption(war.decisions.prep_defense);
  const dDoc = getWarDecisionOption(war.decisions.prep_doctrine);
  const dCou = getWarDecisionOption(war.decisions.mid_council);

  const hpCutPct = Math.min(
    65,
    (dDef?.effect.enemyHpReductionPct ?? 0) +
      (dDoc?.effect.enemyHpReductionPct ?? 0) +
      (dCou?.effect.enemyHpReductionPct ?? 0)
  );
  const atkCutPct = Math.min(
    65,
    (dDef?.effect.enemyAtkReductionPct ?? 0) +
      (dDoc?.effect.enemyAtkReductionPct ?? 0) +
      (dCou?.effect.enemyAtkReductionPct ?? 0)
  );

  // Honest, brutal war balance: Hero fights the vanguard while Allied Troop Power clashes with the horde!
  // Being outnumbered multiplies enemy HP & ATK sharply so you cannot solo a massive army!
  const outnumberRatio = Math.max(0.65, Math.min(4.5, wave.remainingEnemies / Math.max(40, effectiveTroopPower)));
  const troopMitigation = Math.min(0.3, Math.max(0, (1 - outnumberRatio) * 0.35));
  const outnumberPenalty = Math.max(1, 1 + (outnumberRatio - 1) * 0.95);

  const scaleMult = wave.powerFactor * outnumberPenalty * (1 - troopMitigation);
  const enemyHp = Math.max(
    800,
    Math.round((playerPower * 0.85 + 1200) * scaleMult * (1 - hpCutPct / 100))
  );
  const enemyAtk = Math.max(
    75,
    Math.round((playerPower * 0.068 + 95) * scaleMult * (1 - atkCutPct / 100))
  );

  return {
    id: 900 + war.currentWave,
    code: `WAR W${war.currentWave}`,
    name: `${war.targetName} · ${wave.title}`,
    biome: war.continentId === 'terravora' ? 'ruins' : 'shrine',
    element: wave.isBossWave ? 'Void' : war.continentId === 'terravora' ? 'Fire' : 'Water',
    enemyLevel: Math.max(1, heroLevel + war.currentWave - 1),
    recommendedCp: Math.round(playerPower * (0.85 + war.currentWave * 0.1) * outnumberPenalty),
    enemyName: `${war.factionName} Footman`,
    enemyAltName: `${war.factionName} Marksman`,
    eliteName: `${war.factionName} Vanguard`,
    minibossName: `${war.factionName} Captain`,
    bossName: wave.bossName,
    enemyHp,
    enemyAtk,
    goldReward: Math.round(350 * war.currentWave),
    expReward: Math.round(520 * war.currentWave),
    shardReward: 18 + war.currentWave * 4,
    continentId: war.continentId === 'terravora' ? 'earth' : 'water',
    totalWaves: wave.battleSubWaves,
  } as StageDef;
}

export function resolveWarWaveAfterBattle(
  war: FactionWarState,
  effectiveTroopPower: number,
  heroWon: boolean
): FactionWarState {
  const idx = war.currentWave - 1;
  const wave = war.waves[idx];
  if (!wave || wave.cleared) return war;

  const dDefense = getWarDecisionOption(war.decisions.prep_defense);
  const dDoctrine = getWarDecisionOption(war.decisions.prep_doctrine);
  const dCouncil = getWarDecisionOption(war.decisions.mid_council);
  const defMult = (dDefense?.effect.defMult ?? 1) * (dCouncil?.effect.defMult ?? 1);

  let waveEnemies = wave.remainingEnemies;
  const openingLog: string[] = [];

  if (wave.wave >= 3 && dDoctrine?.effect.wave3OpeningDamagePct) {
    const cut = Math.round(waveEnemies * (dDoctrine.effect.wave3OpeningDamagePct / 100));
    waveEnemies = Math.max(0, waveEnemies - cut);
    openingLog.push(`💣 Harbour cannons obliterate ${cut.toLocaleString()} incoming troops before clash!`);
  }
  if (wave.wave === 5 && dCouncil?.effect.warlordReductionPct) {
    const cut = Math.round(waveEnemies * (dCouncil.effect.warlordReductionPct / 100));
    waveEnemies = Math.max(0, waveEnemies - cut);
    openingLog.push(`🗡️ Flanking strike wipes out ${cut.toLocaleString()} Imperial Guard!`);
  }

  // Wall damage depends directly on REAL tier-weighted troop power vs enemy horde size
  const outnumberRatio = Math.max(0.35, Math.min(4.0, waveEnemies / Math.max(40, effectiveTroopPower)));
  const rawWallDmg = heroWon
    ? Math.max(4, Math.round((16 * outnumberRatio) / defMult))
    : Math.max(25, Math.round((42 * outnumberRatio) / defMult));
  const nextWall = Math.max(0, war.wallIntegrity - rawWallDmg);

  if (!heroWon || nextWall <= 0) {
    return {
      ...war,
      wallIntegrity: nextWall,
      phase: nextWall <= 0 ? 'defeat' : 'active',
      battleLog: [
        ...openingLog,
        nextWall <= 0
          ? `💥 DEFEAT! The walls of ${war.targetName} collapsed during Wave ${wave.wave}!`
          : `⚔️ Repelled! ${war.targetName}'s walls took -${rawWallDmg} damage (${nextWall}/${war.wallMax}). Rally & retry Wave ${wave.wave}!`,
        ...war.battleLog.slice(0, 8),
      ],
    };
  }

  const nextWaves = war.waves.map((w, i) =>
    i === idx ? { ...w, remainingEnemies: 0, cleared: true } : w
  );

  // Mid-War Council after Wave 3
  if (wave.wave === 3 && !war.decisions.mid_council) {
    return {
      ...war,
      waves: nextWaves,
      wallIntegrity: nextWall,
      currentWave: 4,
      phase: 'council',
      battleLog: [
        ...openingLog,
        `🏆 WAVE 3 SHATTERED! ${waveEnemies.toLocaleString()} enemies crushed (Wall -${rawWallDmg} → ${nextWall}/${war.wallMax}). CALL THE WAR COUNCIL!`,
        ...war.battleLog.slice(0, 8),
      ],
    };
  }

  if (wave.wave >= war.waves.length) {
    return {
      ...war,
      waves: nextWaves,
      wallIntegrity: nextWall,
      phase: 'victory',
      battleLog: [
        ...openingLog,
        `👑 TOTAL VICTORY! ${war.factionName} is broken and ${war.targetName} stands unbroken!`,
        ...war.battleLog.slice(0, 8),
      ],
    };
  }

  return {
    ...war,
    waves: nextWaves,
    wallIntegrity: nextWall,
    currentWave: wave.wave + 1,
    phase: 'active',
    battleLog: [
      ...openingLog,
      `⚔️ WAVE ${wave.wave} CLEARED! Defeated ${waveEnemies.toLocaleString()} enemies in battle · Wall took -${rawWallDmg} (${nextWall}/${war.wallMax}).`,
      ...war.battleLog.slice(0, 8),
    ],
  };
}
