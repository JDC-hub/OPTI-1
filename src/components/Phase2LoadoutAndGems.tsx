import React, { useState } from 'react';
import { ArrowUpCircle, Gem, Lock, Save, Sparkles, Layers, X } from 'lucide-react';
import type { EquipSlot, GameState, GearItem, MaterialBag } from '../types/game';
import {
  EARTH_BORN_GEMS,
  REROLL_PITY_MAX,
  canAffordGem,
  computeActiveMythicSets,
  computeGemTotals,
  formatGemEffectLabel,
  formatGemRoman,
  formatGemToken,
  getDefaultLoadoutPresetName,
  getGemDef,
  getGemEnhanceInfo,
  getWeaponGemSocketCount,
  isMythicPlus,
  normalizeWeaponGemId,
  parseGemToken,
  type EarthGemId,
} from '../data/phase2Systems';
import { isGemsSystemUnlocked } from '../data/actProgressionData';
import { ResourceSprite } from './ResourceArt';

interface LoadoutPresetStripProps {
  state: GameState;
  onSavePreset: (slotIndex: number) => void;
  onLoadPreset: (slotIndex: number) => void;
}

export const LoadoutPresetStrip: React.FC<LoadoutPresetStripProps> = ({
  state,
  onSavePreset,
  onLoadPreset,
}) => {
  const presets = state.loadoutPresets ?? [null, null, null];
  return (
    <div className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg bg-[#10141C]/90 border border-slate-700/80">
      <Layers className="w-3.5 h-3.5 text-amber-300 shrink-0" />
      <span className="text-[10px] font-pixel font-bold text-slate-300 uppercase shrink-0 hidden sm:inline">
        Loadouts
      </span>
      <div className="flex items-center gap-1 flex-1 min-w-0">
        {[0, 1, 2].map((idx) => {
          const p = presets[idx];
          const label = p?.name || getDefaultLoadoutPresetName(idx);
          return (
            <div key={idx} className="flex items-center gap-0.5 flex-1 min-w-0">
              <button
                type="button"
                onClick={() => onLoadPreset(idx)}
                disabled={!p}
                title={p ? `Load ${label}` : `Save a loadout to slot ${idx + 1} first`}
                className={`flex-1 truncate px-1.5 py-1 rounded text-[10px] font-bold border transition ${
                  p
                    ? 'bg-[#1D2433] border-amber-500/50 text-amber-200 hover:bg-amber-500/20'
                    : 'bg-[#141822] border-slate-700 text-slate-500 cursor-not-allowed'
                }`}
              >
                {idx + 1}. {label}
              </button>
              <button
                type="button"
                onClick={() => onSavePreset(idx)}
                title={`Save current Skills, Relics, Familiar & Formation to ${label}`}
                className="p-1 rounded bg-[#1B2130] border border-slate-600 text-slate-300 hover:text-amber-300 hover:border-amber-400"
              >
                <Save className="w-3 h-3" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export type GemEnhanceTarget =
  | { kind: 'socket'; socketIndex: number }
  | { kind: 'bag'; token: string };

export interface GemEnhanceResult {
  ok: boolean;
  success: boolean;
  message: string;
  resultingToken?: string;
}

interface WeaponGemsPanelProps {
  state: GameState;
  weapon: GearItem | null;
  onSocketWeaponGem: (socketIndex: number, gemToken: string | null) => void;
  onEnhanceWeaponGem?: (target: GemEnhanceTarget) => GemEnhanceResult;
}

export const WeaponGemsPanel: React.FC<WeaponGemsPanelProps> = ({
  state,
  weapon,
  onSocketWeaponGem,
  onEnhanceWeaponGem,
}) => {
  const unlocked = isGemsSystemUnlocked(state);
  const maxSockets = weapon ? getWeaponGemSocketCount(weapon.rarity) : 0;
  const [selectedSocket, setSelectedSocket] = useState<number>(0);
  const [bagTargetToken, setBagTargetToken] = useState<string | null>(null);
  const [enhanceFeedback, setEnhanceFeedback] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  const safeSocketIdx = maxSockets > 0 ? Math.min(selectedSocket, maxSockets - 1) : 0;
  const activeGems = weapon?.gems ?? [];
  const gemBag = state.gemBag ?? {};
  const prismStock = state.materials.abyssalPrism ?? 0;
  const totals = computeGemTotals(state.equipped);

  // Build normalized bag entries preserving enhancement tiers (e.g. crimson_fury, crimson_fury@2)
  const bagVariantsByGem = EARTH_BORN_GEMS.reduce<
    Record<EarthGemId, Array<{ token: string; level: number; count: number }>>
  >(
    (acc, g) => {
      acc[g.id] = [];
      return acc;
    },
    {
      crimson_fury: [],
      amber_tempo: [],
      emerald_vital: [],
      cobalt_pierce: [],
      violet_ward: [],
    }
  );
  Object.entries(gemBag).forEach(([rawToken, rawCount]) => {
    const count = Math.floor(Number(rawCount ?? 0));
    if (count <= 0) return;
    const parsed = parseGemToken(rawToken);
    if (!parsed) return;
    const existing = bagVariantsByGem[parsed.id].find((v) => v.token === parsed.token);
    if (existing) {
      existing.count += count;
    } else {
      bagVariantsByGem[parsed.id].push({ token: parsed.token, level: parsed.level, count });
    }
  });
  Object.values(bagVariantsByGem).forEach((list) => list.sort((a, b) => b.level - a.level));

  const selectedSocketParsed =
    maxSockets > 0 ? parseGemToken(activeGems[safeSocketIdx]) : null;
  const validBagTarget =
    bagTargetToken && (gemBag[bagTargetToken] ?? 0) > 0 ? parseGemToken(bagTargetToken) : null;

  const enhanceFocus:
    | { target: GemEnhanceTarget; id: EarthGemId; level: number }
    | null = validBagTarget
    ? {
        target: { kind: 'bag', token: validBagTarget.token },
        id: validBagTarget.id,
        level: validBagTarget.level,
      }
    : selectedSocketParsed
    ? {
        target: { kind: 'socket', socketIndex: safeSocketIdx },
        id: selectedSocketParsed.id,
        level: selectedSocketParsed.level,
      }
    : null;

  const activeTotalBadges: string[] = [];
  if (totals.critRate > 0) activeTotalBadges.push(`+${totals.critRate}% Crit`);
  if (totals.critDmg > 0) activeTotalBadges.push(`+${totals.critDmg}% Crit DMG`);
  if (totals.cdrPct > 0) activeTotalBadges.push(`-${totals.cdrPct}% Skill CD`);
  if (totals.skillDmg > 0) activeTotalBadges.push(`+${totals.skillDmg}% Skill DMG`);
  if (totals.lifesteal > 0) activeTotalBadges.push(`+${totals.lifesteal}% Lifesteal`);
  if (totals.hpPct > 0) activeTotalBadges.push(`+${totals.hpPct}% Max HP`);
  if (totals.defPen > 0) activeTotalBadges.push(`+${totals.defPen}% DEF Pen`);
  if (totals.bossDmgPct > 0) activeTotalBadges.push(`+${totals.bossDmgPct}% Boss DMG`);
  if (totals.dmgRed > 0) activeTotalBadges.push(`+${totals.dmgRed}% DMG Red`);
  if (totals.statusResist > 0) activeTotalBadges.push(`+${totals.statusResist}% Status Res`);

  const handleRunEnhance = (target: GemEnhanceTarget) => {
    if (!onEnhanceWeaponGem) return;
    const res = onEnhanceWeaponGem(target);
    if (!res.ok) {
      setEnhanceFeedback({ success: false, message: res.message });
      return;
    }
    setEnhanceFeedback({ success: res.success, message: res.message });
    if (target.kind === 'bag' && res.resultingToken) {
      setBagTargetToken(res.resultingToken);
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="p-2.5 rounded-xl bg-[#131722] border border-slate-700/80 space-y-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 text-[11px] font-pixel font-bold text-cyan-300 uppercase">
            <Gem className="w-3.5 h-3.5" />
            <span>Weapon Gem Sockets</span>
          </div>
          <div className="flex items-center gap-2">
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#1D0B28] border border-fuchsia-500/50 text-[10px] font-mono-num font-extrabold text-fuchsia-200"
              title="Obtained exclusively from the Erratic Abyssal Maw (Post-Act II)"
            >
              <ResourceSprite kind="abyssalPrism" size={13} interactive={false} />
              <span>{prismStock} Prisms</span>
            </span>
            <span className="text-[10px] font-mono-num text-slate-400">
              Leg/Myth: 1 · Anc/Div: 2 · Immortal: 3
            </span>
          </div>
        </div>

        {!unlocked ? (
          <div className="p-3 rounded-lg bg-[#0D111A] border border-amber-500/35 flex items-start gap-2.5 text-xs text-slate-300">
            <Lock className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-amber-200">Post-Act II Weapon Gems Locked</div>
              <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                Gems unlock at Act II Endgame (<b>Sunforge Core · Ch.4 / Post-Act II</b>) and remain
                available from Act III onwards. Gems are socketed exclusively in your <b>Weapon</b>.
              </p>
            </div>
          </div>
        ) : !weapon ? (
          <div className="p-3 rounded-lg bg-[#0D111A] border border-slate-700 text-xs text-slate-400">
            Equip a weapon first to manage Weapon Gem sockets.
          </div>
        ) : maxSockets === 0 ? (
          <div className="p-3 rounded-lg bg-[#0D111A] border border-slate-700 text-xs text-slate-300">
            <div className="font-bold text-slate-200">No Gem Sockets on this Weapon</div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Weapons below Legendary have 0 sockets. Equip a <b>Legendary/Mythic</b> (1),{' '}
              <b>Ancient/Divine</b> (2), or <b>Immortal</b> (3) weapon to socket Gems.
            </p>
          </div>
        ) : (
          <>
            {/* Weapon Socket Slots (1..3) */}
            <div className="grid grid-cols-3 gap-1.5">
              {[0, 1, 2].map((idx) => {
                const isSlotAvailable = idx < maxSockets;
                const unlockHint = idx === 1 ? 'Ancient+' : idx === 2 ? 'Immortal' : 'Legendary+';
                const parsed = isSlotAvailable ? parseGemToken(activeGems[idx]) : null;
                const gemDef = parsed ? getGemDef(parsed.id) : null;
                const roman = parsed && parsed.level > 0 ? formatGemRoman(parsed.level) : '';
                const isSelected = isSlotAvailable && !validBagTarget && safeSocketIdx === idx;

                if (!isSlotAvailable) {
                  return (
                    <div
                      key={idx}
                      className="p-2 rounded-lg bg-[#0B0E14] border border-slate-800/80 opacity-55 flex flex-col items-center justify-center text-center min-h-[62px]"
                    >
                      <Lock className="w-3 h-3 text-slate-500 mb-0.5" />
                      <span className="text-[9px] font-bold text-slate-500">Socket {idx + 1}</span>
                      <span className="text-[8px] text-slate-600">{unlockHint}</span>
                    </div>
                  );
                }

                return (
                  <div
                    key={idx}
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      setBagTargetToken(null);
                      setSelectedSocket(idx);
                      setEnhanceFeedback(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setBagTargetToken(null);
                        setSelectedSocket(idx);
                        setEnhanceFeedback(null);
                      }
                    }}
                    className={`relative p-2 rounded-lg border-2 cursor-pointer transition min-h-[62px] flex flex-col items-center justify-center text-center ${
                      isSelected
                        ? 'bg-[#1D2538] border-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.22)]'
                        : 'bg-[#111622] border-slate-700 hover:border-slate-500'
                    }`}
                  >
                    {gemDef && parsed ? (
                      <>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSocketWeaponGem(idx, null);
                          }}
                          title="Unsocket gem back to Gem Bag"
                          className="absolute top-1 right-1 w-4 h-4 rounded bg-[#0B0E14]/90 border border-slate-600 text-slate-300 hover:text-rose-300 hover:border-rose-400 flex items-center justify-center"
                        >
                          <X className="w-2.5 h-2.5" />
                        </button>
                        <span
                          className="w-4 h-4 rounded-full border border-white/50 shadow-sm mb-1"
                          style={{ backgroundColor: gemDef.color }}
                        />
                        <span className="text-[9px] font-extrabold leading-tight" style={{ color: gemDef.color }}>
                          {gemDef.colorName}
                          {roman ? ` +${roman}` : ''}
                        </span>
                        <span className="text-[8px] text-slate-300 leading-tight truncate max-w-full">
                          {gemDef.short}
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="w-4 h-4 rounded-full border border-dashed border-slate-500 mb-1" />
                        <span className="text-[9px] font-bold text-slate-300">Socket {idx + 1}</span>
                        <span className="text-[8px] text-slate-500">
                          {isSelected ? 'Pick Gem ↓' : 'Empty'}
                        </span>
                      </>
                    )}
                  </div>
                );
              })}
            </div>

            {activeTotalBadges.length > 0 && (
              <div className="px-2.5 py-1.5 rounded-lg bg-[#0B0F18] border border-cyan-500/30 flex flex-wrap items-center gap-1.5">
                <span className="text-[9px] font-bold text-cyan-300 uppercase">Active:</span>
                {activeTotalBadges.map((badge) => (
                  <span
                    key={badge}
                    className="px-1.5 py-0.5 rounded bg-cyan-950/60 border border-cyan-500/30 text-[9px] font-bold font-mono-num text-cyan-200"
                  >
                    {badge}
                  </span>
                ))}
              </div>
            )}

            {/* Gem Enhancement Panel */}
            {onEnhanceWeaponGem && enhanceFocus && (() => {
              const focusDef = getGemDef(enhanceFocus.id);
              if (!focusDef) return null;
              const info = getGemEnhanceInfo(enhanceFocus.level);
              const nextStep = info.nextStep;
              const canAffordPrism = nextStep ? prismStock >= nextStep.costPrisms : false;
              const dropRoman =
                enhanceFocus.level > 1
                  ? `+${formatGemRoman(enhanceFocus.level - 1)}`
                  : '+0';

              return (
                <div className="p-2.5 rounded-xl bg-[#10091B] border border-fuchsia-500/45 space-y-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-white/60 shrink-0"
                        style={{ backgroundColor: focusDef.color }}
                      />
                      <span className="text-[11px] font-extrabold text-white truncate">
                        Enhance · {focusDef.name}
                        {info.currentRoman ? ` +${info.currentRoman}` : ' +0'}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-[#1B122C] border border-slate-700 text-[9px] font-bold text-slate-300">
                        {enhanceFocus.target.kind === 'socket'
                          ? `Socket ${enhanceFocus.target.socketIndex + 1}`
                          : 'Gem Bag'}
                      </span>
                    </div>
                    {validBagTarget && (
                      <button
                        type="button"
                        onClick={() => {
                          setBagTargetToken(null);
                          setEnhanceFeedback(null);
                        }}
                        className="text-[9px] font-bold text-slate-400 hover:text-white"
                      >
                        Back to Socket
                      </button>
                    )}
                  </div>

                  <div className="text-[10px] font-mono-num text-cyan-200">
                    Current: {formatGemEffectLabel(focusDef, enhanceFocus.level)}
                  </div>

                  {info.canEnhance && nextStep ? (
                    <>
                      <div className="text-[10px] font-mono-num text-emerald-300">
                        Next (+{nextStep.roman}): {formatGemEffectLabel(focusDef, nextStep.targetLevel)}
                      </div>

                      <div className="flex items-center justify-between gap-2 flex-wrap pt-1 border-t border-fuchsia-500/20">
                        <div className="flex items-center gap-2 flex-wrap text-[10px] font-mono-num">
                          <span className="px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-400/50 text-amber-200 font-bold">
                            {nextStep.successChancePct}% Success
                          </span>
                          <span className="text-rose-300 font-bold">
                            {enhanceFocus.level > 0
                              ? `Fail: Drops to ${dropRoman}`
                              : 'Fail: Stays +0'}
                          </span>
                        </div>
                        <button
                          type="button"
                          disabled={!canAffordPrism}
                          onClick={() => handleRunEnhance(enhanceFocus.target)}
                          className={`px-3 py-1.5 rounded-lg text-[10px] font-extrabold border inline-flex items-center gap-1.5 transition whitespace-nowrap ${
                            canAffordPrism
                              ? 'bg-gradient-to-r from-fuchsia-600 to-rose-600 hover:from-fuchsia-500 hover:to-rose-500 border-[#0B0E14] text-white shadow'
                              : 'bg-[#171222] border-slate-700 text-slate-500 cursor-not-allowed'
                          }`}
                        >
                          <ArrowUpCircle className="w-3.5 h-3.5" />
                          <span>
                            Enhance → +{nextStep.roman} ({nextStep.costPrisms} Prisms)
                          </span>
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="pt-1 border-t border-fuchsia-500/20 flex items-center justify-between text-[10px]">
                      <span className="font-extrabold text-amber-300">
                        Peak Resonance (+{info.currentRoman})
                      </span>
                      <span className="text-slate-400">Maximum Resonance Reached</span>
                    </div>
                  )}

                  {enhanceFeedback && (
                    <div
                      className={`px-2 py-1 rounded text-[10px] font-bold border ${
                        enhanceFeedback.success
                          ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-200'
                          : 'bg-rose-950/70 border-rose-500/50 text-rose-200'
                      }`}
                    >
                      {enhanceFeedback.message}
                    </div>
                  )}
                </div>
              );
            })()}

            {/* 5-Color Gem Picker for Selected Socket */}
            <div className="space-y-1.5 pt-0.5">
              <div className="flex items-center justify-between text-[10px]">
                <span className="font-bold text-slate-300">
                  5 Gem Colors · Socketing into{' '}
                  <span className="text-cyan-300">Socket {safeSocketIdx + 1}</span>
                </span>
                <span className="text-slate-400">Drops from Abyssal Maw (Post-Act II)</span>
              </div>

              <div className="grid grid-cols-1 gap-1.5">
                {EARTH_BORN_GEMS.map((gem) => {
                  const variants = bagVariantsByGem[gem.id] ?? [];
                  const totalInBag = variants.reduce((s, v) => s + v.count, 0);
                  const topVariant = variants[0];
                  const craftable = totalInBag === 0 && canAffordGem(state.materials, gem);
                  const ownedMat = Number(state.materials[gem.materialKey]) || 0;
                  const activeSocketToken = selectedSocketParsed?.token ?? null;
                  const activeSocketBase = selectedSocketParsed?.id ?? null;

                  return (
                    <div
                      key={gem.id}
                      className="p-2 rounded-lg border flex flex-col gap-1.5"
                      style={{
                        backgroundColor: gem.bgTint,
                        borderColor: activeSocketBase === gem.id ? gem.color : `${gem.color}55`,
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-4 h-4 rounded-full border border-white/60 shrink-0 shadow"
                            style={{ backgroundColor: gem.color }}
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-[11px] font-extrabold text-white truncate">
                                {gem.name}
                              </span>
                              <span
                                className="px-1.5 py-0 rounded text-[8px] font-bold uppercase border"
                                style={{
                                  color: gem.color,
                                  borderColor: `${gem.color}66`,
                                  backgroundColor: '#0B0E14',
                                }}
                              >
                                {gem.focusLabel}
                              </span>
                            </div>
                            <div className="text-[10px] font-mono-num text-slate-200 mt-0.5">
                              {gem.effectLabel}
                            </div>
                          </div>
                        </div>

                        {variants.length === 0 && (
                          <div className="flex flex-col items-end gap-0.5 shrink-0">
                            {craftable ? (
                              <button
                                type="button"
                                onClick={() => onSocketWeaponGem(safeSocketIdx, formatGemToken(gem.id, 0))}
                                className="px-2.5 py-1 rounded-lg text-[10px] font-extrabold border bg-[#0B0E14] border-slate-400 text-white hover:border-amber-300 whitespace-nowrap"
                              >
                                Craft ({gem.cost})
                              </button>
                            ) : (
                              <span className="text-[9px] font-bold text-slate-400">Bag 0</span>
                            )}
                            <span
                              className={`text-[9px] font-mono-num ${
                                ownedMat >= gem.cost ? 'text-slate-300' : 'text-slate-400'
                              }`}
                            >
                              {ownedMat}/{gem.cost} {gem.materialLabel}
                            </span>
                          </div>
                        )}
                      </div>

                      {variants.length > 0 && (
                        <div className="flex items-center gap-1.5 flex-wrap pt-1 border-t border-white/10">
                          {variants.map((v) => {
                            const roman = v.level > 0 ? `+${formatGemRoman(v.level)}` : '+0';
                            const isSlottedHere = activeSocketToken === v.token;
                            const isBeingEnhanced = validBagTarget?.token === v.token;
                            return (
                              <div
                                key={v.token}
                                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-[#0B0E14]/90 border border-slate-700"
                              >
                                <span className="text-[9px] font-mono-num font-bold text-white">
                                  {roman} ×{v.count}
                                </span>
                                <button
                                  type="button"
                                  disabled={isSlottedHere}
                                  onClick={() => {
                                    setBagTargetToken(null);
                                    onSocketWeaponGem(safeSocketIdx, v.token);
                                  }}
                                  className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold border ${
                                    isSlottedHere
                                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200 cursor-default'
                                      : 'bg-[#172033] border-cyan-500/60 text-cyan-200 hover:bg-cyan-500/20'
                                  }`}
                                >
                                  {isSlottedHere ? 'Slotted' : 'Socket'}
                                </button>
                                {onEnhanceWeaponGem && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setBagTargetToken(v.token);
                                      setEnhanceFeedback(null);
                                    }}
                                    className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold border ${
                                      isBeingEnhanced
                                        ? 'bg-fuchsia-500/30 border-fuchsia-300 text-white'
                                        : 'bg-[#1D1128] border-fuchsia-500/50 text-fuchsia-200 hover:border-fuchsia-300'
                                    }`}
                                  >
                                    Enh
                                  </button>
                                )}
                              </div>
                            );
                          })}
                          {topVariant && totalInBag > 0 && variants.length === 1 && (
                            <span className="text-[9px] font-mono-num text-slate-300 ml-auto">
                              {formatGemEffectLabel(gem, topVariant.level)}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

interface MythicSetsAndGemsPanelProps {
  state?: GameState;
  equipped: Record<EquipSlot, GearItem | null>;
  materials: MaterialBag;
  onSocketGem?: (slot: EquipSlot, gemId: string) => void;
  onOpenWeaponGems?: () => void;
}

export const MythicSetsAndGemsPanel: React.FC<MythicSetsAndGemsPanelProps> = ({
  state,
  equipped,
  onOpenWeaponGems,
}) => {
  const activeSets = computeActiveMythicSets(equipped);
  const mythicSlots = (Object.entries(equipped) as Array<[EquipSlot, GearItem | null]>).filter(
    ([, item]) => item && isMythicPlus(item.rarity)
  );
  const weapon = equipped.weapon;
  const weaponSockets = weapon ? getWeaponGemSocketCount(weapon.rarity) : 0;
  const gemsUnlocked = state ? isGemsSystemUnlocked(state) : false;
  const slottedDefs = (weapon?.gems ?? [])
    .slice(0, weaponSockets)
    .map((id) => getGemDef(id))
    .filter((d): d is NonNullable<typeof d> => Boolean(d));

  return (
    <div className="space-y-2">
      {/* Active Mythic+ Set Bonuses */}
      {mythicSlots.length === 0 ? (
        <div className="p-2.5 rounded-lg bg-[#121620] border border-slate-700/70 text-[11px] text-slate-400">
          Mythic+ set bonuses (2pc / 4pc) unlock once you equip Mythic rarity gear or higher.
        </div>
      ) : (
        <>
          {activeSets.length > 0 && (
            <div className="p-2 rounded-lg bg-[#121620] border border-amber-500/40 space-y-1">
              <div className="flex items-center gap-1.5 text-[10px] font-pixel font-bold text-amber-300 uppercase">
                <Sparkles className="w-3 h-3" />
                <span>Active Mythic+ Sets</span>
              </div>
              {activeSets.map((s) => (
                <div key={s.set.id} className="text-[10px] flex flex-col gap-0.5">
                  <div className="font-bold" style={{ color: s.set.accent }}>
                    {s.set.name} ({s.count}/4)
                  </div>
                  <div className={s.has2pc ? 'text-emerald-300' : 'text-slate-500'}>
                    2pc: {s.set.twoPcLabel}
                  </div>
                  <div className={s.has4pc ? 'text-amber-300' : 'text-slate-500'}>
                    4pc: {s.set.fourPcLabel}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Mythic+ Substat Reroll Pity Tracker */}
          <div className="p-2 rounded-lg bg-[#121620] border border-slate-700/80 space-y-1">
            <div className="text-[10px] font-pixel font-bold text-amber-300 uppercase">
              Mythic+ Reroll Pity
            </div>
            {mythicSlots.map(([slot, item]) => {
              if (!item) return null;
              const pity = item.rerollPityCount ?? 0;
              return (
                <div
                  key={slot}
                  className="flex items-center justify-between text-[10px] px-1.5 py-1 rounded bg-[#1A202D] border border-slate-700/70"
                >
                  <span className="font-bold text-white uppercase truncate">
                    {slot} · {item.name}
                  </span>
                  <span
                    className="font-mono-num text-amber-300 shrink-0 ml-2"
                    title="Guaranteed top-tier substat roll at 6/6"
                  >
                    Pity {pity}/{REROLL_PITY_MAX}
                  </span>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Weapon-Only Post-Act II Gem Summary (Managed in Gear -> Weapon) */}
      <div className="p-2 rounded-lg bg-[#121620] border border-cyan-500/35 space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-[10px] font-pixel font-bold text-cyan-300 uppercase">
            <Gem className="w-3 h-3" />
            <span>Weapon Gems (Post-Act II)</span>
          </div>
          {onOpenWeaponGems && (
            <button
              type="button"
              onClick={onOpenWeaponGems}
              className="px-2 py-0.5 rounded bg-cyan-500/20 border border-cyan-400/60 text-cyan-200 text-[9px] font-bold hover:bg-cyan-500/30"
            >
              Open in Gear
            </button>
          )}
        </div>
        {!gemsUnlocked ? (
          <div className="text-[10px] text-slate-400">
            Unlocks in Act II Endgame (Sunforge Core · Ch.4 / Post-Act II). Socketed in Weapon slot only.
          </div>
        ) : weaponSockets === 0 ? (
          <div className="text-[10px] text-slate-400">
            Equip a Legendary+ Weapon in the Gear tab to unlock 1–3 Gem sockets.
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2 text-[10px]">
            <div className="flex items-center gap-1.5 flex-wrap">
              {Array.from({ length: weaponSockets }).map((_, idx) => {
                const parsed = parseGemToken(weapon?.gems?.[idx]);
                const gem = parsed ? getGemDef(parsed.id) : null;
                const roman = parsed && parsed.level > 0 ? formatGemRoman(parsed.level) : '';
                return (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#1A202D] border border-slate-700 text-[9px] font-bold"
                    style={gem ? { borderColor: `${gem.color}88`, color: gem.color } : undefined}
                  >
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: gem ? gem.color : '#475569' }}
                    />
                    <span>{gem ? `${gem.colorName}${roman ? ` +${roman}` : ''}` : 'Empty'}</span>
                  </span>
                );
              })}
            </div>
            <span className="font-mono-num text-slate-400 shrink-0">
              {slottedDefs.length}/{weaponSockets}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
