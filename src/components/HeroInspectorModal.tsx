import React from 'react';
import { Shield, Sparkles, Swords, X } from 'lucide-react';
import type { CombatEffect, ComputedStats, GameState } from '../types/game';
import { formatCompact } from '../utils/format';
import { getEffectiveHeroClassLabel, FAMILIARS } from '../data/gameData';
import { getAscensionCombatPerk } from '../data/actProgressionData';
import { computeActiveMythicSets } from '../data/phase2Systems';
import { computeFormationBonuses } from '../data/phase3Systems';
import { HeroSprite } from './GameArt';
import { CombatEffectLogo } from './EnemyLogos';

interface HeroInspectorModalProps {
  state: GameState;
  stats: ComputedStats;
  heroHp: number;
  lightCharge: number;
  effects: CombatEffect[];
  onClose: () => void;
}

export const HeroInspectorModal: React.FC<HeroInspectorModalProps> = ({
  state,
  stats,
  heroHp,
  lightCharge,
  effects,
  onClose,
}) => {
  const hpPct = Math.max(0, Math.min(100, (heroHp / Math.max(1, stats.maxHp)) * 100));
  const ascPerk = getAscensionCombatPerk(state.ascendedClass);
  const activeSets = computeActiveMythicSets(state.equipped);
  const form = computeFormationBonuses(state.troopFormation);
  const activeFamiliar = state.activeFamiliarId
    ? FAMILIARS.find((f) => f.id === state.activeFamiliarId) ?? null
    : null;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-2xl bg-[#161B26] border-2 border-amber-400/70 p-4 shadow-2xl space-y-3 text-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-12 h-12 rounded-xl bg-[#252C3D] border border-slate-600 flex items-center justify-center overflow-hidden shrink-0">
              <HeroSprite
                heroClass={state.heroClass}
                gender={state.heroGender}
                ascendedClass={state.ascendedClass}
                outfitId={state.outfitId}
                equipped={state.equipped}
                size={48}
              />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-pixel font-bold text-white truncate">
                {state.heroName}
              </h3>
              <div className="text-[10px] font-bold text-sky-300">
                Lv.{state.level} · {getEffectiveHeroClassLabel(state.heroClass, state.ascendedClass)}
              </div>
              <div className="text-[10px] font-mono-num text-amber-300">
                HP {formatCompact(heroHp)} / {formatCompact(stats.maxHp)} · Light {lightCharge}%
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg bg-[#0F131B] border border-slate-700 text-slate-400 hover:text-white"
            aria-label="Close hero inspector"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* HP Bar */}
        <div className="h-2.5 rounded bg-[#0B0E14] border border-slate-700 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 to-lime-400 transition-all duration-200"
            style={{ width: `${hpPct}%` }}
          />
        </div>

        {/* Live Combat Stats */}
        <div className="grid grid-cols-4 gap-1.5 text-center font-mono-num">
          <div className="p-1.5 rounded-lg bg-[#0F131B] border border-slate-700">
            <div className="text-[9px] text-slate-400 font-pixel">ATK</div>
            <div className="text-xs font-extrabold">{formatCompact(stats.atk)}</div>
          </div>
          <div className="p-1.5 rounded-lg bg-[#0F131B] border border-slate-700">
            <div className="text-[9px] text-slate-400 font-pixel">DEF</div>
            <div className="text-xs font-extrabold">{formatCompact(stats.def)}</div>
          </div>
          <div className="p-1.5 rounded-lg bg-[#0F131B] border border-slate-700">
            <div className="text-[9px] text-slate-400 font-pixel">CRIT</div>
            <div className="text-xs font-extrabold text-amber-300">{stats.critRate}%</div>
          </div>
          <div className="p-1.5 rounded-lg bg-[#0F131B] border border-slate-700">
            <div className="text-[9px] text-slate-400 font-pixel">CDMG</div>
            <div className="text-xs font-extrabold text-amber-200">{stats.critDmg}%</div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-1.5 text-center text-[10px] font-mono-num">
          <div className="px-2 py-1 rounded bg-[#0F131B] border border-slate-700/80 text-slate-300">
            PEN <span className="text-cyan-300 font-bold">{stats.defPen}%</span>
          </div>
          <div className="px-2 py-1 rounded bg-[#0F131B] border border-slate-700/80 text-slate-300">
            DR <span className="text-sky-300 font-bold">{stats.dmgRed}%</span>
          </div>
          <div className="px-2 py-1 rounded bg-[#0F131B] border border-slate-700/80 text-slate-300">
            LCH <span className="text-emerald-300 font-bold">{stats.lifesteal}%</span>
          </div>
        </div>

        {/* Active Buffs / Debuffs */}
        <div className="space-y-1">
          <div className="text-[10px] font-pixel font-bold text-slate-300 uppercase flex items-center gap-1">
            <Shield className="w-3 h-3 text-sky-300" /> Active Effects
          </div>
          {effects.length === 0 ? (
            <div className="text-[10px] text-slate-500">No active buffs or debuffs.</div>
          ) : (
            <div className="flex flex-wrap gap-1">
              {effects.map((ef) => (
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

        {/* Ascension / Familiar / Sets / Formation Summary */}
        <div className="space-y-1.5 text-[10px] border-t border-slate-700/80 pt-2">
          {ascPerk && (
            <div className="flex items-center gap-1.5 text-slate-200">
              <Sparkles className="w-3.5 h-3.5 shrink-0" style={{ color: ascPerk.color }} />
              <span>
                <b style={{ color: ascPerk.color }}>{ascPerk.name} ({ascPerk.perkTitle}):</b> {ascPerk.perkDesc}
              </span>
            </div>
          )}
          {activeFamiliar && (
            <div className="flex items-center gap-1.5 text-slate-200">
              <Swords className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
              <span>
                Familiar: <b>{activeFamiliar.name}</b> (Lv.{state.ownedFamiliars[activeFamiliar.id] ?? 1})
              </span>
            </div>
          )}
          {activeSets.length > 0 && (
            <div className="text-amber-300">
              Sets: {activeSets.map((s) => `${s.set.name} (${s.count}/4)`).join(' · ')}
            </div>
          )}
          <div className="text-slate-400">
            Formation: +{form.dmgRed}% DR · +{form.bossDmgPct}% Boss DMG · +{form.skillDmgBonus}% Skill DMG
          </div>
        </div>
      </div>
    </div>
  );
};
