import React from 'react';
import { Crosshair, Shield, ShieldAlert, Sparkles, Swords, X } from 'lucide-react';
import {
  CombatEffect,
  EnemyArchetype,
  EnemyKitProfile,
  EnemyTier,
  SkillElement,
  StageDef,
} from '../types/game';
import { COMBAT_TURN_SEC, ENEMY_TIER_CONFIG } from '../data/gameData';
import { resolveEnemyFaction } from '../data/codexData';
import { MERCENARIES } from '../data/mercenaryData';
import { formatCompact } from '../utils/format';
import { CombatEffectLogo, EnemySkillLogo, UniqueMechanicLogo } from './EnemyLogos';
import { FACTION_META, FactionLogo } from './FactionLogo';
import { MonsterSprite } from './GameArt';
import { MercenarySprite } from './MercenaryLogo';

export interface InspectableBattleEnemy {
  uid: string;
  name: string;
  tier: EnemyTier;
  archetype: EnemyArchetype;
  element: SkillElement | 'Chaos';
  level: number;
  maxHp: number;
  hp: number;
  atk: number;
  def: number;
  maxArmor: number;
  armor: number;
  shieldElement?: SkillElement | 'Chaos';
  maxShield: number;
  shield: number;
  shieldReductionPct: number;
  effects: CombatEffect[];
  kit: EnemyKitProfile;
  isBossUnit: boolean;
}

interface EnemyInspectorModalProps {
  enemy: InspectableBattleEnemy;
  biome: StageDef['biome'];
  isFocused: boolean;
  onFocusTarget: () => void;
  onClose: () => void;
}

const ELEMENT_COLORS: Record<string, string> = {
  Blight: '#84CC16',
  Shadow: '#818CF8',
  Ash: '#F97316',
  Void: '#A855F7',
  Water: '#38BDF8',
  Chaos: '#E879F9',
  Fire: '#F97316',
  Earth: '#84CC16',
  Air: '#38BDF8',
  Light: '#FDE047',
};

export const EnemyInspectorModal: React.FC<EnemyInspectorModalProps> = ({
  enemy,
  biome,
  isFocused,
  onFocusTarget,
  onClose,
}) => {
  const tierCfg = ENEMY_TIER_CONFIG[enemy.tier];
  const elColor = ELEMENT_COLORS[enemy.element] ?? '#94A3B8';
  const hpPct = Math.max(0, Math.min(100, (enemy.hp / Math.max(1, enemy.maxHp)) * 100));
  const normEnemyName = enemy.name.trim().toLowerCase();
  const matchedMerc = MERCENARIES.find(
    (m) =>
      `${m.name}, ${m.title}`.toLowerCase() === normEnemyName ||
      m.name.toLowerCase() === normEnemyName
  );
  const factionId = matchedMerc
    ? 'mercenaries'
    : resolveEnemyFaction(enemy.name, enemy.element, enemy.archetype);
  const factionMeta = FACTION_META[factionId];

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm max-h-[88vh] overflow-y-auto rounded-2xl bg-[#161B26] border-2 border-rose-400/70 p-4 shadow-2xl space-y-3 text-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header (Unified with HeroInspectorModal) */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-12 h-12 rounded-xl bg-[#252C3D] border border-slate-600 flex items-center justify-center overflow-hidden shrink-0">
              {matchedMerc ? (
                <MercenarySprite merc={matchedMerc} discovered={true} size={46} />
              ) : (
                <MonsterSprite
                  biome={biome}
                  isBoss={enemy.isBossUnit || enemy.tier !== 'regular'}
                  tier={enemy.tier}
                  archetype={enemy.archetype}
                  element={enemy.element}
                  size={46}
                />
              )}
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-pixel font-bold text-white truncate">
                {enemy.name}
              </h3>
              <div className="text-[10px] font-bold text-sky-300 truncate">
                Lv.{enemy.level} · {tierCfg.label} · {enemy.kit.archetypeLabel}
              </div>
              <div className="text-[10px] font-mono-num text-amber-300">
                HP {formatCompact(enemy.hp)} / {formatCompact(enemy.maxHp)} ·{' '}
                <span style={{ color: elColor }}>{enemy.element}</span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg bg-[#0F131B] border border-slate-700 text-slate-400 hover:text-white shrink-0"
            aria-label="Close enemy inspector"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* HP Bar */}
        <div className="h-2.5 rounded bg-[#0B0E14] border border-slate-700 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-rose-500 to-amber-400 transition-all duration-200"
            style={{ width: `${hpPct}%` }}
          />
        </div>

        {/* Live Combat Stats (Exact Match to Hero Modal Font & Cards) */}
        <div className="grid grid-cols-3 gap-1.5 text-center font-mono-num">
          <div className="p-1.5 rounded-lg bg-[#0F131B] border border-slate-700">
            <div className="text-[9px] text-slate-400 font-pixel">ATK</div>
            <div className="text-xs font-extrabold text-white">{formatCompact(enemy.atk)}</div>
          </div>
          <div className="p-1.5 rounded-lg bg-[#0F131B] border border-slate-700">
            <div className="text-[9px] text-slate-400 font-pixel">DEF</div>
            <div className="text-xs font-extrabold text-white">{formatCompact(enemy.def)}</div>
          </div>
          <div className="p-1.5 rounded-lg bg-[#0F131B] border border-slate-700">
            <div className="text-[9px] text-slate-400 font-pixel">ELEM</div>
            <div className="text-xs font-extrabold" style={{ color: elColor }}>
              {enemy.element}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-1.5 text-center text-[10px] font-mono-num">
          <div className="px-2 py-1 rounded bg-[#0F131B] border border-slate-700/80 text-slate-300 truncate inline-flex items-center justify-center gap-1">
            <FactionLogo
              factionId={factionId}
              sealId={matchedMerc?.sealId}
              size={11}
              framed={false}
            />
            <span className="font-bold text-slate-200 truncate">{factionMeta.name}</span>
          </div>
          <div className="px-2 py-1 rounded bg-[#0F131B] border border-slate-700/80 text-slate-300">
            ARM{' '}
            <span className="text-sky-300 font-bold">
              {enemy.maxArmor > 0 ? `${formatCompact(enemy.armor)}` : '0'}
            </span>
          </div>
          <div className="px-2 py-1 rounded bg-[#0F131B] border border-slate-700/80 text-slate-300">
            SHD{' '}
            <span className="text-cyan-300 font-bold">
              {enemy.maxShield > 0 ? `${formatCompact(enemy.shield)}` : '0'}
            </span>
          </div>
        </div>

        {/* Armor & Shield Notes if Active */}
        {(enemy.maxArmor > 0 || (enemy.maxShield > 0 && enemy.shieldElement)) && (
          <div className="space-y-1 text-[10px]">
            {enemy.maxArmor > 0 && (
              <div className="px-2.5 py-1.5 rounded-lg bg-[#0F131B] border border-slate-700/80 flex items-center justify-between gap-2 text-slate-300">
                <span className="inline-flex items-center gap-1 font-bold text-slate-200">
                  <Shield className="w-3 h-3 text-slate-300" /> Steel Armor (-45% DMG)
                </span>
                <span className="font-mono-num text-amber-200">
                  {formatCompact(enemy.armor)} / {formatCompact(enemy.maxArmor)}
                </span>
              </div>
            )}
            {enemy.maxShield > 0 && enemy.shieldElement && (
              <div className="px-2.5 py-1.5 rounded-lg bg-[#0F131B] border border-sky-500/40 flex items-center justify-between gap-2 text-slate-300">
                <span className="inline-flex items-center gap-1 font-bold text-cyan-200">
                  <ShieldAlert className="w-3 h-3 text-cyan-300" /> {enemy.shieldElement} Shield (-{enemy.shieldReductionPct}%)
                </span>
                <span className="font-mono-num text-cyan-300">
                  {formatCompact(enemy.shield)} / {formatCompact(enemy.maxShield)}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Active Effects */}
        <div className="space-y-1">
          <div className="text-[10px] font-pixel font-bold text-slate-300 uppercase flex items-center gap-1">
            <Shield className="w-3 h-3 text-rose-300" /> Active Effects
          </div>
          {enemy.effects.length === 0 ? (
            <div className="text-[10px] text-slate-500">No active buffs or debuffs.</div>
          ) : (
            <div className="flex flex-wrap gap-1">
              {enemy.effects.map((ef) => (
                <span
                  key={ef.id}
                  title={ef.desc}
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#0B0E14] border text-[9px] font-bold"
                  style={{ borderColor: ef.color, color: ef.color }}
                >
                  <CombatEffectLogo effectId={ef.id} color={ef.color} size={11} framed={false} />
                  {ef.name} {ef.remainingSec !== undefined ? `${ef.remainingSec.toFixed(1)}s` : `${ef.turns}T`}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Unique Boss Mechanic */}
        {enemy.kit.uniqueMechanic && (
          <div
            className="rounded-lg bg-[#0F131B] border p-2 flex items-start gap-2"
            style={{ borderColor: `${enemy.kit.uniqueMechanic.color}88` }}
          >
            <UniqueMechanicLogo
              mechanicId={enemy.kit.uniqueMechanic.id}
              color={enemy.kit.uniqueMechanic.color}
              size={28}
            />
            <div className="min-w-0 flex-1">
              <div
                className="text-[10px] font-pixel font-bold flex items-center gap-1"
                style={{ color: enemy.kit.uniqueMechanic.color }}
              >
                <Sparkles className="w-3 h-3 shrink-0" />
                <span>{enemy.kit.uniqueMechanic.name}</span>
              </div>
              <p className="text-[10px] text-slate-300 mt-0.5 leading-snug">
                {enemy.kit.uniqueMechanic.description}
              </p>
            </div>
          </div>
        )}

        {/* Skills */}
        <div className="space-y-1.5">
          <div className="text-[10px] font-pixel font-bold text-slate-300 uppercase flex items-center gap-1">
            <Swords className="w-3 h-3 text-amber-300" /> Skills ({enemy.kit.skills.length})
          </div>
          <div className="space-y-1.5">
            {enemy.kit.skills.map((sk) => {
              const skColor = ELEMENT_COLORS[sk.element] ?? '#F43F5E';
              return (
                <div
                  key={sk.id}
                  className="rounded-lg bg-[#0F131B] border border-slate-700 p-2 flex items-start gap-2"
                >
                  <EnemySkillLogo skill={sk} size={30} />
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold truncate" style={{ color: skColor }}>
                        {sk.name}
                      </span>
                      <span className="text-[10px] font-mono-num font-bold text-amber-300 shrink-0">
                        {Math.round(sk.atkMult * 100)}% ATK
                        {sk.hits && sk.hits > 1 ? ` · ${sk.hits} Hits` : ''}
                      </span>
                    </div>
                    {sk.description && (
                      <div className="text-[10px] text-slate-400 leading-snug">
                        {sk.description}
                      </div>
                    )}
                    {(sk.selfBuff || sk.applyDebuff) && (
                      <div className="flex items-center gap-2 pt-0.5 text-[9px] font-mono-num flex-wrap">
                        {sk.selfBuff && (
                          <span className="inline-flex items-center gap-1" style={{ color: sk.selfBuff.color }}>
                            <CombatEffectLogo
                              effectId={sk.selfBuff.id}
                              color={sk.selfBuff.color}
                              size={11}
                              framed={false}
                            />
                            Buff: {sk.selfBuff.name} ({Number((sk.selfBuff.turns * COMBAT_TURN_SEC).toFixed(1))}s)
                          </span>
                        )}
                        {sk.applyDebuff && (
                          <span className="inline-flex items-center gap-1" style={{ color: sk.applyDebuff.color }}>
                            <CombatEffectLogo
                              effectId={sk.applyDebuff.id}
                              color={sk.applyDebuff.color}
                              size={11}
                              framed={false}
                            />
                            Debuff: {sk.applyDebuff.name} ({Number((sk.applyDebuff.turns * COMBAT_TURN_SEC).toFixed(1))}s)
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer Summary + Target Toggle */}
        <div className="border-t border-slate-700/80 pt-2 flex items-center justify-between gap-2">
          <span className="text-[10px] text-slate-400 truncate">
            {enemy.kit.description}
          </span>
          {!isFocused && (
            <button
              type="button"
              onClick={() => {
                onFocusTarget();
                onClose();
              }}
              className="pixel-btn shrink-0 px-2.5 py-1 rounded-lg bg-[#252C3D] hover:bg-[#313B52] border border-amber-400/70 text-amber-200 text-[10px] font-pixel font-bold inline-flex items-center gap-1"
            >
              <Crosshair className="w-3 h-3" />
              <span>Target</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
