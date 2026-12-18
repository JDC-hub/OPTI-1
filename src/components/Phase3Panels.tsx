import React from 'react';
import { Shield, Sparkles, Star } from 'lucide-react';
import type { GameState, TroopFormation, TroopUnitId } from '../types/game';
import {
  DEFAULT_TROOP_FORMATION,
  FAMILIAR_EVOLUTION_STAGES,
  FORMATION_SLOTS,
  computeFamiliarBondPassives,
  getFamiliarEvolutionStage,
} from '../data/phase3Systems';
import { FamiliarSkillPixelIcon } from './FamiliarSkillPixelIcon';

const UNIT_OPTIONS: Array<{ id: TroopUnitId; label: string }> = [
  { id: 'swordsman', label: 'Vanguard' },
  { id: 'cavalry', label: 'Lancer' },
  { id: 'ranger', label: 'Siege Archer' },
  { id: 'mage', label: 'Arcanist' },
  { id: 'assassin', label: 'Shadow' },
];

export const TroopFormationSelector: React.FC<{
  formation?: TroopFormation;
  onChange: (next: TroopFormation) => void;
}> = ({ formation, onChange }) => {
  const active = formation ?? DEFAULT_TROOP_FORMATION;
  return (
    <div className="p-2.5 rounded-lg bg-[#121620] border border-slate-700/80 space-y-2">
      <div className="flex items-center gap-1.5 text-[10px] font-pixel font-bold text-amber-300 uppercase">
        <Shield className="w-3 h-3" />
        <span>Formation & Counter Roles</span>
      </div>
      <div className="grid grid-cols-3 gap-1.5">
        {FORMATION_SLOTS.map((slot) => (
          <div
            key={slot.slot}
            className="p-1.5 rounded bg-[#1A202E] border border-slate-700/70 space-y-1"
          >
            <div className="text-[9px] font-bold truncate" style={{ color: slot.color }}>
              {slot.title}
            </div>
            <div className="text-[8px] text-slate-400 truncate">{slot.roleLabel}</div>
            <select
              value={active[slot.slot] ?? ''}
              onChange={(e) =>
                onChange({
                  ...active,
                  [slot.slot]: (e.target.value || null) as TroopUnitId | null,
                })
              }
              className="w-full px-1 py-0.5 rounded bg-[#0F131B] border border-slate-600 text-[9px] text-white"
            >
              {UNIT_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
            <div className="text-[8px] font-mono-num text-emerald-300">{slot.bonusLabel}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const FamiliarEvolutionAndBondCard: React.FC<{
  state: GameState;
  activeName?: string;
  activeElement?: string;
  activeLevel: number;
}> = ({ state, activeName = 'Companion', activeElement = 'Astral', activeLevel }) => {
  const stage = getFamiliarEvolutionStage(activeLevel);
  const bond = computeFamiliarBondPassives(state.ownedFamiliars);

  return (
    <div className="p-2.5 rounded-lg bg-[#121620] border border-slate-700/80 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <FamiliarSkillPixelIcon element={activeElement} size={28} />
          <div className="min-w-0">
            <div className="text-[11px] font-bold text-white truncate">
              {activeName} · Lv.{activeLevel}
            </div>
            <div className="text-[9px] font-pixel font-bold" style={{ color: stage.badgeColor }}>
              Stage {stage.stage}: {stage.label}
            </div>
          </div>
        </div>
        <div className="text-right shrink-0">
          <div className="text-[9px] font-pixel text-amber-300 flex items-center gap-0.5 justify-end">
            <Sparkles className="w-2.5 h-2.5" /> {bond.tierLabel}
          </div>
          <div className="text-[8px] font-mono-num text-emerald-300">
            +{bond.atkPct}% ATK · +{bond.hpPct}% HP · +{bond.defPct}% DEF
          </div>
        </div>
      </div>

      {/* Exact Evolution Milestones */}
      <div className="grid grid-cols-4 gap-1">
        {FAMILIAR_EVOLUTION_STAGES.map((m) => {
          const unlocked = activeLevel >= m.minLevel;
          return (
            <div
              key={m.stage}
              className={`px-1 py-1 rounded text-center border text-[8px] ${
                unlocked
                  ? 'bg-[#1D2433] border-amber-400/50 text-white'
                  : 'bg-[#0F131B] border-slate-800 text-slate-500'
              }`}
            >
              <div className="font-mono-num font-bold" style={{ color: unlocked ? m.badgeColor : undefined }}>
                Lv.{m.minLevel}
              </div>
              <div className="truncate">{m.label.split(' ')[0]}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const RelicWishlistBar: React.FC<{
  epicOptions: Array<{ id: string; name: string }>;
  legendaryOptions: Array<{ id: string; name: string }>;
  wishlist?: { epic: string | null; legendary: string | null };
  onChange: (next: { epic: string | null; legendary: string | null }) => void;
}> = ({ epicOptions, legendaryOptions, wishlist, onChange }) => {
  const current = wishlist ?? { epic: null, legendary: null };
  return (
    <div className="p-2 rounded-lg bg-[#121620] border border-amber-500/40 space-y-1.5">
      <div className="flex items-center gap-1.5 text-[10px] font-pixel font-bold text-amber-300 uppercase">
        <Star className="w-3 h-3" />
        <span>Vault Wishlist (2x Weight)</span>
      </div>
      <div className="grid grid-cols-2 gap-1.5">
        <label className="text-[9px] text-purple-300 space-y-0.5">
          <span className="font-bold block">Epic Focus</span>
          <select
            value={current.epic ?? ''}
            onChange={(e) => onChange({ ...current, epic: e.target.value || null })}
            className="w-full px-1.5 py-1 rounded bg-[#0F131B] border border-purple-500/40 text-[10px] text-white"
          >
            <option value="">None (Default)</option>
            {epicOptions.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-[9px] text-amber-300 space-y-0.5">
          <span className="font-bold block">Legendary Focus</span>
          <select
            value={current.legendary ?? ''}
            onChange={(e) => onChange({ ...current, legendary: e.target.value || null })}
            className="w-full px-1.5 py-1 rounded bg-[#0F131B] border border-amber-500/40 text-[10px] text-white"
          >
            <option value="">None (Default)</option>
            {legendaryOptions.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
};
