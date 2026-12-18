import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowUp,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Gem,
  Hammer,
  Lock,
  Sparkles,
  Swords,
  Unlock,
  X,
} from 'lucide-react';
import {
  Act2AscensionId,
  ComputedStats,
  EquipSlot,
  FamiliarSkillNodeId,
  GameState,
  GearItem,
  GearSubstatId,
  HeroClassId,
  HeroGender,
  PowerBreakdownCategory,
} from '../types/game';
import {
  ACT2_ASCENSIONS,
  ACT3_ASCENSIONS,
  HERO_CLASSES,
  LEGENDARY_PLUS_RARITIES,
  MYTHIC_PLUS_RARITIES,
  OUTFITS,
  OVERFLOW_ACT2_EXCHANGE_OPTIONS,
  OVERFLOW_ACT2_EXP_STEP,
  OVERFLOW_EXCHANGE_OPTIONS,
  OVERFLOW_EXP_STEP,
  PELAGOS_PROMO_MATERIALS,
  RANK_TIERS,
  RARITY_CONFIG,
  SKILLS,
  SKILL_MAX_STARS,
  SUBSTAT_CAPS,
  SUBSTAT_LOCKED_REROLL_GOLD_COST,
  SUBSTAT_LOCK_TOKEN_COST,
  SUBSTAT_REROLL_GOLD_COST,
  SUBSTAT_REROLL_TOKEN_COST,
  canAffordGearUpgrade,
  canEquipGear,
  getAct2BranchesForClass,
  getActiveAscensionDef,
  getDefaultSkillsForClass,
  getEffectiveHeroClassLabel,
  getGearStats,
  getMaxHeroLevel,
  getMaxRankIndex,
  getMaxSkillLevel,
  getMaxSkillRarity,
  getMaxSlotLevel,
  getNextSkillRarity,
  getRankPromotionCost,
  getSkillAscendShardCost,
  getSkillCooldownSec,
  getSkillStarShardCost,
  getSkillScaling,
  getSlotUpgradeCost,
  getSkillUpgradeEssenceCost,
  getSkillUpgradeGoldCost,
  getSubstatThemeProfile,
  hasTerravoraUnlocked,
  isPrologueCleared,
} from '../data/gameData';
import { CLASS_SYNERGY_PROFILES } from '../data/coopData';
import { formatCompact } from '../utils/format';
import { GearIcon, HeroSprite } from './GameArt';
import { ClassLogo } from './ClassLogo';
import { FamiliarTreePanel } from './FamiliarTreePanel';
import { SwordStaffCrestIcon } from './PowerBadge';
import { SkillEmblem } from './SkillEmblem';
import { OreLogo, RESOURCE_META, ResourceKind, ResourceLogo, ResourceSprite } from './ResourceArt';
import { RelicPullSummary, RelicVaultPanel } from './RelicVaultPanel';
import { WeaponGemsPanel, type GemEnhanceResult, type GemEnhanceTarget } from './Phase2LoadoutAndGems';
import {
  formatGemRoman,
  getGemDef,
  getWeaponGemSocketCount,
  normalizeWeaponGemId,
  parseGemToken,
} from '../data/phase2Systems';
import { isGemsSystemUnlocked } from '../data/actProgressionData';

interface ModalWrapperProps {
  title: string;
  onClose: () => void;
  wide?: boolean;
  children: React.ReactNode;
}

const ModalWrapper: React.FC<ModalWrapperProps> = ({ title, onClose, wide = false, children }) => (
  <div
    className="fixed inset-0 z-50 bg-black/75 flex items-end sm:items-center justify-center p-0 sm:p-4"
    onClick={onClose}
  >
    <div
      onClick={(e) => e.stopPropagation()}
      className={`w-full ${
        wide ? 'sm:max-w-2xl' : 'sm:max-w-lg'
      } bg-[#1B202C] rounded-t-3xl sm:rounded-2xl border-2 border-[#0B0E14] shadow-2xl max-h-[90dvh] flex flex-col overflow-hidden text-white`}
    >
      <div className="flex items-center justify-between px-4 sm:px-5 py-3 bg-[#10141C] border-b border-slate-800 shrink-0">
        <h3 className="text-sm font-extrabold font-pixel text-white truncate">{title}</h3>
        <button
          type="button"
          onClick={onClose}
          className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0"
          aria-label="Close modal"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="p-3.5 sm:p-4 pb-[calc(16px+env(safe-area-inset-bottom))] sm:pb-4 overflow-y-auto flex-1">
        {children}
      </div>
    </div>
  </div>
);

export const EquipmentModal: React.FC<{
  slot: EquipSlot;
  state: GameState;
  initialSubTab?: 'gear' | 'gems';
  onClose: () => void;
  onEnhance: (slot: EquipSlot) => void;
  onQuickUpgradeGear?: () => void;
  onUnequip: (slot: EquipSlot) => void;
  onEquip: (item: GearItem) => void;
  onAutoEquip: () => void;
  onSell: (uid: string) => void;
  onSalvage: (uid: string) => void;
  onRerollSubstats?: (slot: EquipSlot, lockedSubstatId?: GearSubstatId) => void;
  onSocketWeaponGem?: (socketIndex: number, gemToken: string | null) => void;
  onEnhanceWeaponGem?: (target: GemEnhanceTarget) => GemEnhanceResult;
  onOpenCodex?: () => void;
}> = ({
  slot,
  state,
  initialSubTab = 'gear',
  onClose,
  onEnhance,
  onQuickUpgradeGear,
  onUnequip,
  onEquip,
  onAutoEquip,
  onSell,
  onSalvage,
  onRerollSubstats,
  onSocketWeaponGem,
  onEnhanceWeaponGem,
  onOpenCodex,
}) => {
  const [lockedSubstatId, setLockedSubstatId] = useState<GearSubstatId | null>(null);
  const [subTab, setSubTab] = useState<'gear' | 'gems'>(
    slot === 'weapon' ? initialSubTab : 'gear'
  );
  const item = state.equipped[slot];
  const compatible = state.inventory.filter((g) => g.slot === slot);
  const slotTitle = slot.charAt(0).toUpperCase() + slot.slice(1);
  const maxSlotLv = getMaxSlotLevel(state);
  const slotLv = Math.min(maxSlotLv, state.slotLevels?.[slot] ?? 1);
  const isSlotMax = slotLv >= maxSlotLv;
  const upgradeCost = getSlotUpgradeCost(slotLv);
  const canUpgrade = !isSlotMax && canAffordGearUpgrade(upgradeCost, state.materials, state.gold);

  const gemsUnlocked = isGemsSystemUnlocked(state);
  const weaponSocketCap =
    slot === 'weapon' && item ? getWeaponGemSocketCount(item.rarity) : 0;
  const filledGemCount =
    slot === 'weapon' && item
      ? (item.gems ?? [])
          .slice(0, weaponSocketCap)
          .filter((id) => Boolean(normalizeWeaponGemId(id))).length
      : 0;

  return (
    <ModalWrapper title={slotTitle} onClose={onClose}>
      {slot === 'weapon' && onSocketWeaponGem && (
        <div className="grid grid-cols-2 gap-1.5 mb-3 p-1 rounded-xl bg-[#10141C] border border-slate-700/80">
          <button
            type="button"
            onClick={() => setSubTab('gear')}
            className={`py-1.5 px-2.5 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 transition ${
              subTab === 'gear'
                ? 'bg-[#252D3F] text-white border border-slate-500'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Hammer className="w-3.5 h-3.5" />
            <span>Gear & Forge</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('gems')}
            className={`py-1.5 px-2.5 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 transition ${
              subTab === 'gems'
                ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/70'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {gemsUnlocked ? <Gem className="w-3.5 h-3.5 text-cyan-300" /> : <Lock className="w-3.5 h-3.5 text-amber-300" />}
            <span>
              Weapon Gems
              {gemsUnlocked && weaponSocketCap > 0 ? ` (${filledGemCount}/${weaponSocketCap})` : ''}
            </span>
          </button>
        </div>
      )}

      {slot === 'weapon' && subTab === 'gems' && onSocketWeaponGem ? (
        <WeaponGemsPanel
          state={state}
          weapon={item}
          onSocketWeaponGem={onSocketWeaponGem}
          onEnhanceWeaponGem={onEnhanceWeaponGem}
        />
      ) : (
        <>
      {/* Current Ore Stocks */}
      <div className="grid grid-cols-3 gap-1.5 mb-3 text-[11px] font-mono-num">
        <div className="p-2 rounded-xl bg-[#131722] border border-amber-700/50 flex items-center gap-2 text-amber-200">
          <OreLogo tier="ore" size={28} />
          <div className="leading-tight">
            <div className="text-[10px] text-slate-400">Ore</div>
            <div className="font-extrabold text-white">{state.materials.ore}</div>
          </div>
        </div>
        <div className="p-2 rounded-xl bg-[#131722] border border-sky-700/60 flex items-center gap-2 text-sky-300">
          <OreLogo tier="refinedOre" size={28} />
          <div className="leading-tight">
            <div className="text-[10px] text-slate-400">Refined</div>
            <div className="font-extrabold">{state.materials.refinedOre}</div>
          </div>
        </div>
        <div className="p-2 rounded-xl bg-[#131722] border border-purple-700/50 flex items-center gap-2 text-purple-300">
          <OreLogo tier="astralOre" size={28} />
          <div className="leading-tight">
            <div className="text-[10px] text-slate-400">Astral</div>
            <div className="font-extrabold">{state.materials.astralOre}</div>
          </div>
        </div>
      </div>

      {item ? (
        (() => {
          const rar = RARITY_CONFIG[item.rarity];
          const itemStats = getGearStats(item, slotLv);
          const statRows = [
            itemStats.atk > 0 ? { label: 'ATK', val: itemStats.atk } : null,
            itemStats.def > 0 ? { label: 'DEF', val: itemStats.def } : null,
            itemStats.hp > 0 ? { label: 'HP', val: itemStats.hp } : null,
            itemStats.spd > 0 ? { label: 'SPD', val: itemStats.spd } : null,
          ].filter((r): r is { label: string; val: number } => Boolean(r));

          return (
            <div className="rounded-2xl bg-[#131722] border border-slate-700 p-4">
              <div className="flex items-center gap-3.5">
                <div
                  className={`relative w-16 h-16 rounded-2xl border-[3px] bg-[#0B0E14] flex items-center justify-center shrink-0 ${rar.ring}`}
                >
                  <GearIcon slot={slot} variant={item.styleVariant} tier={item.tier ?? 0} name={item.name} size={44} />
                  <span className="absolute -bottom-1.5 -right-1.5 px-1.5 py-0.5 rounded bg-[#0B0E14] text-amber-200 text-[10px] font-bold font-mono-num leading-none border border-slate-600">
                    +{slotLv}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold flex-wrap">
                    <span className={rar.text}>{rar.label}</span>
                    <span className="text-slate-400 font-mono-num">· T{item.tier ?? 0}</span>
                    {typeof item.gearLevel === 'number' && (
                      <span className="px-1.5 py-0.5 rounded bg-cyan-950/80 border border-cyan-500/40 text-cyan-200 text-[10px] font-bold font-mono-num">
                        Lv.{item.gearLevel}
                        {item.levelLocked
                          ? item.gearLevel === 60
                            ? ' LOCKED'
                            : ' MAX'
                          : ''}
                      </span>
                    )}
                    {item.classVariant !== 'neutral' && (
                      <span className="text-slate-400">
                        · {item.classVariant === 'swordsman' ? 'Sword' : 'Staff'}
                      </span>
                    )}
                  </div>
                  <div className="text-sm font-extrabold text-white truncate">
                    {item.name}
                  </div>
                  {isSlotMax ? (
                    <div className="text-[10px] font-bold text-amber-300 mt-0.5">
                      Slot Max (+{maxSlotLv}) · Resonance Mastered
                    </div>
                  ) : upgradeCost.isMilestone5 ? (
                    <div className="text-[10px] font-bold text-sky-300 mt-0.5">
                      +{slotLv + 1} Milestone · Requires Refined Ore
                    </div>
                  ) : null}
                </div>
              </div>

              <div
                className={`grid gap-2 mt-3.5 p-2.5 rounded-xl bg-[#1D2332] border border-slate-700/80 text-center font-mono-num ${
                  statRows.length <= 2 ? 'grid-cols-2' : 'grid-cols-4'
                }`}
              >
                {statRows.map((row) => (
                  <div key={row.label}>
                    <div className="text-[10px] font-bold text-slate-400">{row.label}</div>
                    <div className="text-xs font-extrabold text-white">
                      +{formatCompact(row.val)}
                    </div>
                  </div>
                ))}
              </div>

              {item.substats && item.substats.length > 0 && (() => {
                const isMythicPlus = MYTHIC_PLUS_RARITIES.includes(item.rarity);
                const activeLockId =
                  isMythicPlus &&
                  lockedSubstatId &&
                  item.substats.some((s) => s.id === lockedSubstatId)
                    ? lockedSubstatId
                    : undefined;
                const themeProfile = getSubstatThemeProfile(
                  item.rarity,
                  item.setId,
                  item.classVariant
                );
                const rerollGold = activeLockId
                  ? SUBSTAT_LOCKED_REROLL_GOLD_COST
                  : SUBSTAT_REROLL_GOLD_COST;
                const crystalsOwned = state.rerollTokens ?? 0;
                const locksOwned = state.lockTokens ?? 0;
                const canAffordReroll =
                  crystalsOwned >= SUBSTAT_REROLL_TOKEN_COST &&
                  state.gold >= rerollGold &&
                  (!activeLockId || locksOwned >= SUBSTAT_LOCK_TOKEN_COST);

                return (
                  <div className="mt-2.5 p-2.5 rounded-xl bg-[#161B27] border border-slate-700/80 flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-[10px] font-extrabold uppercase tracking-wide text-slate-400">
                        Substats ({item.substats.length}){isMythicPlus ? ' · Tap to Lock 1' : ''}
                      </span>
                      <div className="flex items-center gap-2 text-[10px] font-mono-num">
                        <span className="inline-flex items-center gap-1 text-cyan-300 font-bold">
                          <ResourceSprite kind="rerollCrystal" size={13} />
                          <span>{crystalsOwned}</span>
                        </span>
                        {isMythicPlus && (
                          <span className="inline-flex items-center gap-1 text-fuchsia-300 font-bold">
                            <ResourceSprite kind="lockstone" size={13} />
                            <span>{locksOwned}</span>
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {item.substats.map((sub, idx) => {
                        const isLocked = activeLockId === sub.id;
                        if (!isMythicPlus) {
                          return (
                            <span
                              key={sub.id}
                              className="px-2 py-0.5 rounded bg-orange-950/60 border border-orange-500/40 text-orange-300 text-[10px] font-bold font-mono-num"
                            >
                              {sub.label} +{sub.value}%
                            </span>
                          );
                        }
                        return (
                          <button
                            key={sub.id}
                            type="button"
                            onClick={() =>
                              setLockedSubstatId((prev) => (prev === sub.id ? null : sub.id))
                            }
                            title={
                              isLocked
                                ? 'Locked — click to unlock'
                                : 'Click to lock this substat during reroll'
                            }
                            className={`px-2 py-1 rounded-lg border text-[10px] font-bold font-mono-num inline-flex items-center gap-1 transition ${
                              isLocked
                                ? 'bg-fuchsia-950/85 border-fuchsia-400 text-fuchsia-100 shadow-[0_0_10px_rgba(217,70,239,0.28)]'
                                : idx === 0 && themeProfile
                                ? 'bg-amber-950/55 border-amber-500/45 text-amber-200 hover:border-fuchsia-400/70'
                                : 'bg-orange-950/55 border-orange-500/40 text-orange-200 hover:border-fuchsia-400/70'
                            }`}
                          >
                            {isLocked ? (
                              <Lock className="w-2.5 h-2.5 text-fuchsia-300 shrink-0" />
                            ) : (
                              <Unlock className="w-2.5 h-2.5 text-slate-400 shrink-0" />
                            )}
                            <span>
                              {sub.label} +{sub.value}%
                            </span>
                            {isLocked && (
                              <span className="text-[8px] uppercase font-extrabold text-fuchsia-300 ml-0.5">
                                LOCK
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {themeProfile && (
                      <div className="text-[10px] text-amber-200/85 leading-snug">
                        <span className="font-bold text-amber-300">{themeProfile.title}:</span>{' '}
                        {themeProfile.summary}
                      </div>
                    )}

                    {LEGENDARY_PLUS_RARITIES.includes(item.rarity) && onRerollSubstats && (
                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        {activeLockId ? (
                          <button
                            type="button"
                            onClick={() => setLockedSubstatId(null)}
                            className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-bold"
                          >
                            Clear Lock
                          </button>
                        ) : (
                          <span className="text-[10px] text-slate-400">
                            {isMythicPlus
                              ? 'Preserves 2–3 line count on reroll'
                              : 'Rerolls substat'}
                          </span>
                        )}
                        <button
                          type="button"
                          disabled={!canAffordReroll}
                          onClick={() => onRerollSubstats(slot, activeLockId)}
                          title={
                            activeLockId
                              ? `Locked Reroll: 1 Crystal + 1 Lockstone + ${rerollGold}G`
                              : `Reroll: 1 Crystal + ${rerollGold}G`
                          }
                          className={`pixel-btn px-2.5 py-1.5 rounded-lg text-[10px] font-extrabold font-mono-num whitespace-nowrap inline-flex items-center gap-1 disabled:bg-slate-800 disabled:text-slate-500 ${
                            activeLockId
                              ? 'bg-fuchsia-500 hover:bg-fuchsia-400 text-[#0B0E14]'
                              : 'bg-cyan-500/90 hover:bg-cyan-400 text-[#0B0E14]'
                          }`}
                        >
                          {activeLockId ? (
                            <>
                              <Lock className="w-3 h-3" />
                              <span>
                                Locked Reroll ({SUBSTAT_REROLL_TOKEN_COST} Cryst ·{' '}
                                {SUBSTAT_LOCK_TOKEN_COST} Lock · {rerollGold}G)
                              </span>
                            </>
                          ) : (
                            <span>
                              Reroll ({SUBSTAT_REROLL_TOKEN_COST} Cryst · {rerollGold}G)
                            </span>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })()}

              {slot === 'weapon' && onSocketWeaponGem && (
                <div className="mt-2.5 p-2.5 rounded-xl bg-[#161B27] border border-cyan-500/35 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase text-cyan-300">
                      <Gem className="w-3 h-3 shrink-0" />
                      <span>
                        Weapon Gems {weaponSocketCap > 0 ? `(${filledGemCount}/${weaponSocketCap})` : '(0 Sockets)'}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 flex-wrap mt-1">
                      {!gemsUnlocked ? (
                        <span className="text-[10px] text-slate-400">
                          Unlocks at Act II Endgame (Sunforge Core · Post-Act II)
                        </span>
                      ) : weaponSocketCap === 0 ? (
                        <span className="text-[10px] text-slate-400">
                          Requires Legendary+ weapon (Leg/Myth: 1 · Anc/Div: 2 · Immortal: 3)
                        </span>
                      ) : (
                        Array.from({ length: weaponSocketCap }).map((_, idx) => {
                          const parsed = parseGemToken(item.gems?.[idx]);
                          const gem = parsed ? getGemDef(parsed.id) : null;
                          const roman = parsed && parsed.level > 0 ? formatGemRoman(parsed.level) : '';
                          return (
                            <span
                              key={idx}
                              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#0E131D] border border-slate-700 text-[9px] font-bold"
                              style={gem ? { borderColor: `${gem.color}88`, color: gem.color } : undefined}
                            >
                              <span
                                className="w-2 h-2 rounded-full"
                                style={{ backgroundColor: gem ? gem.color : '#475569' }}
                              />
                              <span>
                                {gem
                                  ? `${gem.colorName}${roman ? ` +${roman}` : ''} ${gem.short}`
                                  : 'Empty'}
                              </span>
                            </span>
                          );
                        })
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSubTab('gems')}
                    className="px-2.5 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/70 text-cyan-200 text-[10px] font-extrabold shrink-0"
                  >
                    Manage
                  </button>
                </div>
              )}

              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  disabled={!canUpgrade}
                  onClick={() => onEnhance(slot)}
                  className="pixel-btn flex-1 py-2.5 px-2 rounded-xl bg-[#B9D86A] border-2 border-[#0B0E14] text-[#0B0E14] text-xs font-extrabold flex items-center justify-center gap-1.5 disabled:opacity-40"
                >
                  <ArrowUp className="w-4 h-4 shrink-0" />
                  {isSlotMax ? (
                    <span className="font-mono-num">MAX +{maxSlotLv}</span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 font-mono-num">
                      <span>+{slotLv + 1}</span>
                      <span className="inline-flex items-center gap-0.5">
                        <ResourceSprite kind="gold" size={14} />
                        <span>{upgradeCost.gold}</span>
                      </span>
                      <span className="inline-flex items-center gap-0.5">
                        <ResourceSprite kind="ore" size={14} />
                        <span>{upgradeCost.ore}</span>
                      </span>
                      {upgradeCost.refinedOre > 0 && (
                        <span className="inline-flex items-center gap-0.5">
                          <ResourceSprite kind="refinedOre" size={14} />
                          <span>{upgradeCost.refinedOre}</span>
                        </span>
                      )}
                      {upgradeCost.astralOre > 0 && (
                        <span className="inline-flex items-center gap-0.5">
                          <ResourceSprite kind="astralOre" size={14} />
                          <span>{upgradeCost.astralOre}</span>
                        </span>
                      )}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => onUnequip(slot)}
                  className="pixel-btn px-3 py-2.5 rounded-xl bg-[#252B3B] border-2 border-[#0B0E14] text-slate-200 text-xs font-extrabold whitespace-nowrap hover:border-slate-500"
                >
                  Unequip
                </button>
                <button
                  type="button"
                  onClick={onAutoEquip}
                  className="pixel-btn px-3 py-2.5 rounded-xl bg-sky-500 border-2 border-[#0B0E14] text-white text-xs font-extrabold whitespace-nowrap"
                >
                  Auto
                </button>
              </div>
              {onQuickUpgradeGear && (
                <button
                  type="button"
                  onClick={onQuickUpgradeGear}
                  className="pixel-btn mt-2 w-full py-2 px-3 rounded-xl bg-[#1D2436] hover:bg-[#242D42] border border-sky-500/60 text-sky-200 text-[11px] font-extrabold flex items-center justify-center gap-1.5"
                >
                  <ArrowUp className="w-3.5 h-3.5 text-sky-400" />
                  <span>Quick Upgrade All Gear (Equalize Lowest First)</span>
                </button>
              )}
            </div>
          );
        })()
      ) : (
        <div className="rounded-2xl bg-[#131722] border-2 border-dashed border-slate-700 p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="relative w-12 h-12 rounded-xl border-2 border-dashed border-slate-600 bg-[#0B0E14] flex items-center justify-center shrink-0">
                <span className="text-[10px] font-bold text-slate-500 font-mono-num uppercase">
                  {slot.slice(0, 3)}
                </span>
                <span className="absolute -bottom-1.5 -right-1.5 px-1.5 py-0.5 rounded bg-[#0B0E14] text-amber-200 text-[10px] font-bold font-mono-num leading-none border border-slate-600">
                  +{slotLv}
                </span>
              </div>
              <div>
                <div className="text-xs font-extrabold font-pixel text-slate-300">Empty</div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Equip a {slot} from your bag or loot gear in combat.
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onAutoEquip}
              className="pixel-btn px-3.5 py-2 rounded-xl bg-sky-500 border-2 border-[#0B0E14] text-white text-xs font-extrabold shrink-0"
            >
              Auto-Equip
            </button>
          </div>
          <button
            type="button"
            disabled={!canUpgrade}
            onClick={() => onEnhance(slot)}
            className="pixel-btn w-full py-2 px-3 rounded-xl bg-[#B9D86A] border-2 border-[#0B0E14] text-[#0B0E14] text-xs font-extrabold flex items-center justify-center gap-1.5 disabled:opacity-40"
          >
            <ArrowUp className="w-4 h-4 shrink-0" />
            {isSlotMax ? (
              <span className="font-mono-num">MAX +{maxSlotLv}</span>
            ) : (
              <span className="inline-flex items-center gap-1.5 font-mono-num">
                <span>+{slotLv + 1}</span>
                <span className="inline-flex items-center gap-0.5">
                  <ResourceSprite kind="gold" size={14} />
                  <span>{upgradeCost.gold}</span>
                </span>
                <span className="inline-flex items-center gap-0.5">
                  <ResourceSprite kind="ore" size={14} />
                  <span>{upgradeCost.ore}</span>
                </span>
                {upgradeCost.refinedOre > 0 && (
                  <span className="inline-flex items-center gap-0.5">
                    <ResourceSprite kind="refinedOre" size={14} />
                    <span>{upgradeCost.refinedOre}</span>
                  </span>
                )}
                {upgradeCost.astralOre > 0 && (
                  <span className="inline-flex items-center gap-0.5">
                    <ResourceSprite kind="astralOre" size={14} />
                    <span>{upgradeCost.astralOre}</span>
                  </span>
                )}
              </span>
            )}
          </button>
          {onQuickUpgradeGear && (
            <button
              type="button"
              onClick={onQuickUpgradeGear}
              className="pixel-btn w-full py-2 px-3 rounded-xl bg-[#1D2436] hover:bg-[#242D42] border border-sky-500/60 text-sky-200 text-[11px] font-extrabold flex items-center justify-center gap-1.5"
            >
              <ArrowUp className="w-3.5 h-3.5 text-sky-400" />
              <span>Quick Upgrade All Gear (Equalize Lowest First)</span>
            </button>
          )}
        </div>
      )}

      <div className="mt-4">
        <div className="flex items-center justify-between gap-2 mb-2">
          <h4 className="text-xs font-extrabold text-slate-400">
            Bag · {slotTitle} ({compatible.length})
          </h4>
          {onOpenCodex && (
            <button
              type="button"
              onClick={onOpenCodex}
              className="px-2.5 py-1 rounded-lg bg-[#131722] border border-slate-700 hover:border-[#B9D86A] text-[#B9D86A] text-[10px] font-extrabold font-pixel inline-flex items-center gap-1"
            >
              <BookOpen className="w-3 h-3" />
              <span>Codex</span>
            </button>
          )}
        </div>
        {compatible.length === 0 ? (
          <div className="text-xs text-slate-400 bg-[#131722] rounded-xl p-4 border border-slate-800 text-center">
            No {slot} spares in bag.
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {compatible.map((g) => {
              const gRar = RARITY_CONFIG[g.rarity];
              const gStat = getGearStats(g, slotLv);
              const canEquip = canEquipGear(g, state.heroClass);
              const statParts = [
                gStat.atk > 0 ? `ATK +${gStat.atk}` : null,
                gStat.def > 0 ? `DEF +${gStat.def}` : null,
                gStat.hp > 0 ? `HP +${gStat.hp}` : null,
                gStat.spd > 0 ? `SPD +${gStat.spd}` : null,
              ].filter(Boolean);

              return (
                <div
                  key={g.uid}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#131722] border border-slate-700"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl border-2 bg-[#0B0E14] flex items-center justify-center shrink-0 ${gRar.ring}`}
                    >
                      <GearIcon slot={g.slot} variant={g.styleVariant} tier={g.tier ?? 0} name={g.name} size={28} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-white truncate">
                          {g.name}
                        </span>
                        {typeof g.gearLevel === 'number' && (
                          <span className="px-1 py-0.5 rounded bg-cyan-950/75 border border-cyan-500/40 text-cyan-200 text-[9px] font-bold font-mono-num shrink-0">
                            Lv.{g.gearLevel}
                            {g.levelLocked ? (g.gearLevel === 60 ? ' LOCK' : ' MAX') : ''}
                          </span>
                        )}
                        {!canEquip && (
                          <span className="px-1.5 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-500/40 text-[9px] font-bold shrink-0">
                            {g.classVariant === 'swordsman' ? 'Sword Only' : 'Staff Only'}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] font-mono-num text-slate-400">
                        <span className={`font-bold ${gRar.text}`}>{gRar.label}</span>
                        {' · '}
                        {statParts.join(' · ')}
                      </div>
                      {g.substats && g.substats.length > 0 && (
                        <div className="mt-1 flex flex-wrap gap-1">
                          {g.substats.map((sub) => (
                            <span
                              key={sub.id}
                              className="px-1.5 py-0.5 rounded bg-orange-950/50 border border-orange-500/35 text-orange-200 text-[9px] font-bold font-mono-num"
                            >
                              {sub.label} +{sub.value}%
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onSell(g.uid)}
                      className="px-2 py-1 rounded-lg bg-[#252B3B] text-amber-300 text-[11px] font-bold hover:bg-amber-900/60 flex items-center gap-1"
                      title={`Sell for ${gRar.sellGold}G`}
                    >
                      <ResourceSprite kind="gold" size={13} />
                      <span>{gRar.sellGold}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onSalvage(g.uid)}
                      className="px-2 py-1 rounded-lg bg-[#252B3B] text-slate-300 text-[11px] font-bold hover:bg-rose-900 hover:text-white"
                      title={`Salvage for ${gRar.salvageOre} Ore${
                        gRar.salvageRefinedOre ? ` + ${gRar.salvageRefinedOre} Refined` : ''
                      } + ${gRar.salvageShards}✦`}
                    >
                      <Hammer className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      disabled={!canEquip}
                      onClick={() => onEquip(g)}
                      className="px-2.5 py-1 rounded-lg bg-[#B9D86A] text-[#0B0E14] text-[11px] font-extrabold disabled:opacity-30"
                    >
                      Equip
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
        </>
      )}
    </ModalWrapper>
  );
};

const TraitDiamond: React.FC<{
  pcts: { atk: number; def: number; hp: number; spd: number };
  color: string;
}> = ({ pcts, color }) => {
  const max = 20;
  const cx = 42;
  const cy = 42;
  const rMax = 24;
  const topY = cy - (Math.min(max, pcts.atk) / max) * rMax;
  const rightX = cx + (Math.min(max, pcts.spd) / max) * rMax;
  const botY = cy + (Math.min(max, pcts.hp) / max) * rMax;
  const leftX = cx - (Math.min(max, pcts.def) / max) * rMax;

  return (
    <svg width="84" height="84" viewBox="0 0 84 84" shapeRendering="crispEdges" className="pixelated shrink-0">
      <polygon
        points={`${cx},${cy - rMax} ${cx + rMax},${cy} ${cx},${cy + rMax} ${cx - rMax},${cy}`}
        fill="#0E131D"
        stroke="#334155"
        strokeWidth="2"
      />
      <line x1={cx} y1={cy - rMax} x2={cx} y2={cy + rMax} stroke="#334155" strokeWidth="1" />
      <line x1={cx - rMax} y1={cy} x2={cx + rMax} y2={cy} stroke="#334155" strokeWidth="1" />
      <polygon
        points={`${cx},${Math.round(topY)} ${Math.round(rightX)},${cy} ${cx},${Math.round(botY)} ${Math.round(leftX)},${cy}`}
        fill={color}
        fillOpacity="0.45"
        stroke={color}
        strokeWidth="2"
      />
      <text x={cx} y="10" textAnchor="middle" fill="#CBD5E1" fontSize="7" fontWeight="700" fontFamily="monospace">
        ATK {pcts.atk}%
      </text>
      <text x={cx} y="79" textAnchor="middle" fill="#CBD5E1" fontSize="7" fontWeight="700" fontFamily="monospace">
        HP {pcts.hp}%
      </text>
      <text x="2" y="44" textAnchor="start" fill="#CBD5E1" fontSize="7" fontWeight="700" fontFamily="monospace">
        DEF {pcts.def}%
      </text>
      <text x="82" y="44" textAnchor="end" fill="#CBD5E1" fontSize="7" fontWeight="700" fontFamily="monospace">
        SPD {pcts.spd}%
      </text>
    </svg>
  );
};

export const StarterClassModal: React.FC<{
  onSelectClass: (cls: HeroClassId, gender: HeroGender) => void;
}> = ({ onSelectClass }) => {
  const [selected, setSelected] = useState<HeroClassId>('swordsman');
  const [gender, setGender] = useState<HeroGender>('boy');
  const chosenCls = HERO_CLASSES[selected];

  return (
    <div className="fixed inset-0 z-[90] bg-black/85 flex items-center justify-center p-3 sm:p-5">
      <div className="w-full sm:max-w-3xl bg-[#1B202C] rounded-2xl border-2 border-[#B9D86A]/70 shadow-2xl max-h-[92vh] flex flex-col overflow-hidden text-white">
        <div className="px-5 py-4 bg-[#10141C] border-b border-slate-800 flex items-center justify-between gap-3">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
              Sword X Staff · New Journey
            </div>
            <h2 className="text-base sm:text-lg font-extrabold font-pixel text-white mt-0.5">
              Choose Your Calling
            </h2>
          </div>
          <SwordStaffCrestIcon size={34} />
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto flex-1 flex flex-col gap-3.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl bg-[#10141C] border border-slate-800 px-3.5 py-2.5">
            <div className="min-w-0">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Hero Appearance
              </div>
              <p className="text-xs text-slate-300 leading-snug mt-0.5">
                Pick Boy or Girl and choose your calling before stepping into Valenhaven.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2 shrink-0">
              {(['boy', 'girl'] as HeroGender[]).map((g) => {
                const isGenderActive = gender === g;
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGender(g)}
                    className={`px-2.5 py-1.5 rounded-lg border-2 flex items-center gap-2 transition ${
                      isGenderActive
                        ? g === 'girl'
                          ? 'bg-[#251E35] border-pink-400 text-white shadow'
                          : 'bg-[#1C273B] border-sky-400 text-white shadow'
                        : 'bg-[#151924] border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    <div className="w-8 h-8 rounded bg-[#0B0E14] border border-slate-700 overflow-hidden flex items-center justify-center shrink-0">
                      <HeroSprite
                        heroClass={selected}
                        gender={g}
                        ascendedClass={null}
                        outfitId="blossom_noble"
                        size={32}
                      />
                    </div>
                    <span className="text-[11px] font-extrabold font-pixel">
                      {g === 'boy' ? 'Boy' : 'Girl'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {(['swordsman', 'mage'] as HeroClassId[]).map((clsId) => {
              const cls = HERO_CLASSES[clsId];
              const active = selected === clsId;
              const branches = getAct2BranchesForClass(clsId);
              const starterDesc =
                clsId === 'swordsman'
                  ? 'Frontline steel & parry mastery. Balanced defense, stagger breaks, and relentless blade combos.'
                  : 'Arcane staff & elemental bursts. High spell scaling, frost/burn control, and radiant restoration.';

              return (
                <button
                  key={clsId}
                  type="button"
                  onClick={() => setSelected(clsId)}
                  className={`text-left p-3.5 rounded-xl border-2 transition flex flex-col gap-3 ${
                    active
                      ? 'bg-[#252B3B] border-[#B9D86A] shadow-lg'
                      : 'bg-[#131722] border-slate-700 hover:border-slate-500'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-16 h-16 rounded-lg bg-[#0E131D] border border-slate-700 flex items-center justify-center shrink-0 overflow-hidden">
                      <HeroSprite
                        heroClass={clsId}
                        gender={gender}
                        ascendedClass={null}
                        outfitId="blossom_noble"
                        size={60}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <ClassLogo classId={clsId} size={20} />
                        <span className="text-sm font-extrabold font-pixel" style={{ color: cls.accentColor }}>
                          {clsId === 'swordsman' ? 'Swordsman' : 'Mage'}
                        </span>
                      </div>
                      <div className="text-[11px] font-bold text-slate-300 mt-0.5">
                        Weapon: {cls.weaponType} · {clsId === 'swordsman' ? 'Warrior' : 'Arcanist'}
                      </div>
                      {active && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-[#B9D86A] mt-1">
                          <Check className="w-3 h-3" /> Selected
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2.5">
                    <p className="text-[11px] text-slate-300 leading-snug flex-1">{starterDesc}</p>
                    <TraitDiamond pcts={cls.traitPcts} color={cls.accentColor} />
                  </div>

                  <div className="pt-2.5 border-t border-slate-800 flex flex-col gap-2 font-pixel">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-300">
                        Class Ascension
                      </span>
                      <span className="text-[8px] font-bold uppercase text-slate-400">
                        Ascension Path
                      </span>
                    </div>
                    <div className="flex flex-col gap-2">
                      {branches.map((b) => {
                        const act3 = ACT3_ASCENSIONS[b.act3NextId];
                        return (
                          <div
                            key={b.id}
                            className="rounded-lg bg-[#0B0E14] border border-slate-800 px-2.5 py-2 flex flex-col gap-1.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className="text-[8px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#141925] border"
                                style={{ borderColor: `${b.accentColor}55`, color: b.accentColor }}
                              >
                                Type: {b.role}
                              </span>
                              <span className="text-[8px] text-slate-400 font-bold">
                                Ascension Path
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <div
                                className="px-2 py-1.5 rounded bg-[#131824] border flex items-center gap-1.5 min-w-[92px]"
                                style={{ borderColor: `${b.accentColor}80` }}
                              >
                                <ClassLogo classId={b.id} size={16} framed={false} />
                                <span
                                  className="text-[10px] font-extrabold leading-tight"
                                  style={{ color: b.accentColor }}
                                >
                                  {b.name}
                                </span>
                              </div>

                              <div
                                className="flex-1 flex items-center min-w-[28px]"
                                aria-hidden="true"
                              >
                                <span
                                  className="w-1.5 h-1.5 rounded-full shrink-0"
                                  style={{ backgroundColor: b.accentColor }}
                                />
                                <div
                                  className="h-[2px] flex-1"
                                  style={{
                                    background: `linear-gradient(90deg, ${b.accentColor}, ${act3.accentColor})`,
                                  }}
                                />
                                <svg
                                  width="8"
                                  height="10"
                                  viewBox="0 0 8 10"
                                  className="shrink-0 -ml-0.5"
                                >
                                  <path
                                    d="M0 1 L7 5 L0 9 Z"
                                    fill={act3.accentColor}
                                  />
                                </svg>
                              </div>

                              <div
                                className="px-2 py-1.5 rounded bg-[#131824] border flex items-center gap-1.5 min-w-[96px]"
                                style={{ borderColor: `${act3.accentColor}80` }}
                              >
                                <ClassLogo classId={act3.id} size={16} framed={false} />
                                <span
                                  className="text-[10px] font-extrabold leading-tight"
                                  style={{ color: act3.accentColor }}
                                >
                                  {act3.name}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="rounded-xl bg-[#10141C] border border-slate-800 px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="text-[11px] text-slate-300">
              Your chosen path is{' '}
              <span className="font-extrabold text-amber-300">bound to your hero</span>. Your
              journey traveling across{' '}
              <span className="font-extrabold text-sky-300">Astralis</span> begins here.
            </div>
            <button
              type="button"
              onClick={() => onSelectClass(selected, gender)}
              className="pixel-btn px-4 py-2.5 rounded-xl bg-[#B9D86A] hover:brightness-105 border-2 border-[#0B0E14] text-[#0B0E14] text-xs font-extrabold font-pixel shrink-0"
            >
              Begin as {chosenCls.name} ({gender === 'girl' ? 'Girl' : 'Boy'})
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const ClassModal: React.FC<{
  state: GameState;
  onClose: () => void;
  onSwitchClass: (cls: HeroClassId) => void;
  onSelectAscension?: (ascId: Act2AscensionId | null) => void;
}> = ({ state, onClose, onSwitchClass, onSelectAscension }) => {
  const prologueDone = isPrologueCleared(state);
  const act2Unlocked = hasTerravoraUnlocked(state);
  const branches = getAct2BranchesForClass(state.heroClass);
  const activeAsc = getActiveAscensionDef(state.heroClass, state.ascendedClass);
  const mainClassLocked = state.starterClassChosen !== false;

  return (
    <ModalWrapper title="Hero Class & Ascension" onClose={onClose}>
      <div className="flex flex-col gap-3">
        {(Object.keys(HERO_CLASSES) as HeroClassId[]).map((clsId) => {
          const cls = HERO_CLASSES[clsId];
          const active = state.heroClass === clsId;
          const lockedOut = mainClassLocked && !active;

          return (
            <button
              key={clsId}
              type="button"
              disabled={lockedOut}
              onClick={() => {
                if (!lockedOut) onSwitchClass(clsId);
              }}
              className={`text-left p-3.5 rounded-xl border-2 transition flex items-center gap-3 ${
                active
                  ? 'bg-[#252B3B] border-[#B9D86A]'
                  : lockedOut
                  ? 'bg-[#10141C] border-slate-800 opacity-60 cursor-not-allowed'
                  : 'bg-[#131722] border-slate-700 hover:border-slate-500'
              }`}
            >
              <div className="w-16 h-16 rounded-lg bg-[#1A223A] border border-slate-700 flex items-center justify-center shrink-0 overflow-hidden">
                <HeroSprite
                  heroClass={clsId}
                  gender={state.heroGender}
                  ascendedClass={active ? state.ascendedClass : null}
                  outfitId={state.outfitId}
                  size={62}
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <ClassLogo classId={active && activeAsc ? activeAsc.id : clsId} size={20} />
                  <span className="text-sm font-extrabold font-pixel" style={{ color: active && activeAsc ? activeAsc.accentColor : cls.accentColor }}>
                    {active && activeAsc ? `${cls.name} · ${activeAsc.name}` : cls.name}
                  </span>
                  {active && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#B9D86A]">
                      <Check className="w-3.5 h-3.5" /> Active Calling
                    </span>
                  )}
                  {lockedOut && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-400 bg-slate-800/80 px-1.5 py-0.5 rounded">
                      <Lock className="w-3 h-3" /> Bound to {HERO_CLASSES[state.heroClass].name}
                    </span>
                  )}
                </div>
                <div className="text-xs font-semibold text-slate-300 mt-1">
                  Weapon: {cls.weaponType} · Badges ×{state.classBadges[clsId] ?? 0}
                </div>
              </div>
              <TraitDiamond pcts={cls.traitPcts} color={cls.accentColor} />
            </button>
          );
        })}

        {/* Class Ascension (Hidden during Prologue) */}
        {prologueDone && (
        <div className="mt-1 pt-3 border-t border-slate-800">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-extrabold font-pixel text-amber-300">
              {HERO_CLASSES[state.heroClass].name} · Class Ascension
            </span>
            {act2Unlocked ? (
              <span className="text-[10px] font-bold text-emerald-300">
                Ascension Unlocked
              </span>
            ) : (
              <span className="text-[10px] font-bold text-slate-400 inline-flex items-center gap-1">
                <Lock className="w-3 h-3" />
                <span>Sealed Beyond the Eastern Storm</span>
              </span>
            )}
          </div>

          {!act2Unlocked ? (
            <div className="rounded-xl bg-[#10141C] border border-slate-800 p-3 text-xs text-slate-400 flex items-center gap-2">
              <Lock className="w-4 h-4 text-slate-500 shrink-0" />
              <span>Higher specializations await once the sea blockade beyond Pelagos falls.</span>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {branches.map((branch) => {
                const selected = state.ascendedClass === branch.id;
                const lockedByChoice = Boolean(state.ascendedClass && !selected);
                const disabled = Boolean(state.ascendedClass);
                const branchSkills = SKILLS.filter((s) => s.ascensionId === branch.id);
                const act3 = ACT3_ASCENSIONS[branch.act3NextId];
                return (
                  <button
                    key={branch.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      if (!disabled) onSelectAscension?.(branch.id);
                    }}
                    className={`text-left p-3 rounded-xl border-2 transition flex items-center gap-3 ${
                      selected
                        ? 'bg-[#212A3A] border-amber-400'
                        : lockedByChoice
                        ? 'bg-[#0F131C] border-slate-800/80 opacity-55 cursor-not-allowed'
                        : 'bg-[#131722] border-slate-700 hover:border-slate-500'
                    }`}
                  >
                    <div className="w-14 h-14 rounded-lg bg-[#0E131D] border border-slate-700 flex items-center justify-center shrink-0 overflow-hidden">
                      <HeroSprite
                        heroClass={branch.baseClass}
                        gender={state.heroGender}
                        ascendedClass={branch.id}
                        outfitId={state.outfitId}
                        size={54}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap font-pixel">
                        <ClassLogo classId={branch.id} size={18} />
                        <span
                          className="text-xs font-extrabold"
                          style={{ color: lockedByChoice ? '#94A3B8' : branch.accentColor }}
                        >
                          {branch.name}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[9px] font-bold text-slate-400">
                          <span
                            className="inline-block w-4 h-[2px]"
                            style={{
                              background: `linear-gradient(90deg, ${branch.accentColor}, ${act3.accentColor})`,
                            }}
                          />
                          <ClassLogo classId={act3.id} size={13} framed={false} />
                          <span style={{ color: lockedByChoice ? '#64748B' : act3.accentColor }}>
                            {act3.name}
                          </span>
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-[#0B0E14] border border-slate-700 text-[9px] font-bold text-slate-200">
                          {branch.role}
                        </span>
                        {selected && (
                          <span className="inline-flex items-center gap-0.5 text-[9px] font-extrabold text-amber-300">
                            <Check className="w-3 h-3" /> Chosen · Permanent
                          </span>
                        )}
                        {lockedByChoice && (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-slate-800/90 text-[9px] font-extrabold text-slate-400">
                            <Lock className="w-2.5 h-2.5" /> Locked
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-300 mt-1 leading-snug">
                        {branch.summary}
                      </p>
                      <div className="mt-1.5 text-[10px] text-slate-400 leading-snug space-y-0.5">
                        <div>
                          <span className="text-emerald-300 font-bold">Co-op Role:</span>{' '}
                          {CLASS_SYNERGY_PROFILES[branch.id].teamJob}
                        </div>
                        <div>
                          <span className="text-amber-300 font-bold">Best With:</span>{' '}
                          {CLASS_SYNERGY_PROFILES[branch.id].bestWith.join(', ')}
                        </div>
                      </div>
                      {branchSkills.length > 0 && (
                        <div className="mt-1 flex flex-wrap gap-1">
                          {branchSkills.map((sk) => (
                            <span
                              key={sk.id}
                              className="px-1.5 py-0.5 rounded bg-[#0B0E14] border text-[9px] font-bold"
                              style={{ borderColor: `${sk.color}66`, color: sk.color }}
                            >
                              {sk.name}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <TraitDiamond pcts={branch.traitPcts} color={branch.accentColor} />
                  </button>
                );
              })}
            </div>
          )}
        </div>
        )}
      </div>
    </ModalWrapper>
  );
};

export const SkillModal: React.FC<{
  state: GameState;
  onClose: () => void;
  onUpgradeSkill: (skillId: string) => void;
  onQuickUpgradeSkills?: () => void;
  onAutoEquipSkills?: () => void;
  onAscendSkill: (skillId: string) => void;
  onUnlockSkillWithShards: (skillId: string) => void;
  onToggleEquipSkill: (skillId: string) => void;
  onEquipUltimate?: (skillId: string) => void;
  onSavePreset?: (slotIndex: number) => void;
  onLoadPreset?: (slotIndex: number) => void;
}> = ({
  state,
  onClose,
  onUpgradeSkill,
  onQuickUpgradeSkills,
  onAutoEquipSkills,
  onAscendSkill,
  onUnlockSkillWithShards,
  onToggleEquipSkill,
  onEquipUltimate,
  onSavePreset,
  onLoadPreset,
}) => {
  const [showOtherClassSkills, setShowOtherClassSkills] = useState(false);
  const cls = HERO_CLASSES[state.heroClass];
  const act2Unlocked = hasTerravoraUnlocked(state);
  const classDisplayName = getEffectiveHeroClassLabel(
    state.heroClass,
    act2Unlocked ? state.ascendedClass : null
  );
  const classSkills = SKILLS.filter(
    (s) =>
      s.classType === state.heroClass &&
      (!s.ascensionId || (act2Unlocked && s.ascensionId === state.ascendedClass)) &&
      (!s.requiresAct2 || act2Unlocked)
  );
  const otherClassSkills = showOtherClassSkills
    ? SKILLS.filter(
        (s) =>
          s.origin === 'Light' &&
          (!s.requiresAct2 || act2Unlocked) &&
          !classSkills.some((cs) => cs.id === s.id)
      )
    : [];
  const lightSkills = classSkills.filter((s) => s.origin === 'Light' && !s.isUltimate);
  const ultSkills = classSkills.filter((s) => s.origin === 'Light' && s.isUltimate);
  const activeUltSkill =
    ultSkills.find((u) => u.id === state.equippedUltimate) ?? ultSkills[0];

  const fallback = getDefaultSkillsForClass(state.heroClass);
  const activeElemIds = state.equippedSkills.filter((id) =>
    lightSkills.some((s) => s.id === id)
  );
  const displaySlots = activeElemIds.length > 0 ? activeElemIds : fallback.equippedSkills;

  const renderSkillCard = (sk: (typeof SKILLS)[number], isOtherClass: boolean) => {
    const unlocked = state.unlockedSkills.includes(sk.id);
    const equipped = !isOtherClass && (sk.isUltimate
      ? state.equippedUltimate === sk.id
      : displaySlots.includes(sk.id));
    const maxSkillLv = getMaxSkillLevel(state);
    const maxSkillRarity = getMaxSkillRarity(state);
    const lv = Math.min(maxSkillLv, state.skillLevels[sk.id] ?? 1);
    const isSkillMaxLv = lv >= maxSkillLv;
    const rarity = state.skillRarities?.[sk.id] ?? (sk.requiresAct2 ? 'rare' : 'common');
    const stars = state.skillStars?.[sk.id] ?? 0;
    const rarCfg = RARITY_CONFIG[rarity];
    const nextRarity = getNextSkillRarity(rarity, maxSkillRarity);
    const starCost = getSkillStarShardCost(rarity);
    const ascendCost = getSkillAscendShardCost(rarity);
    const isMaxAscended = stars >= SKILL_MAX_STARS && !nextRarity;

    const scaled = getSkillScaling(sk, lv, rarity, stars);
    const shards = state.skillShards[sk.id] ?? 0;
    const unlockShards = sk.unlockCostShards || 5;
    const essenceCost = getSkillUpgradeEssenceCost(lv);
    const goldCost = getSkillUpgradeGoldCost(lv);
    const canAscendClick =
      stars < SKILL_MAX_STARS
        ? shards >= starCost
        : Boolean(nextRarity) && shards >= ascendCost;

    return (
      <div
        key={sk.id}
        className={`rounded-xl border p-2.5 flex flex-col gap-2 ${
          isOtherClass
            ? 'bg-[#10141E] border-slate-800/90'
            : 'bg-[#131722] border-slate-700'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <SkillEmblem
              skill={sk}
              size={44}
              level={lv}
              rarity={rarity}
              stars={stars}
              unlocked={unlocked}
              equipped={equipped}
            />
            <div className="min-w-0">
              <div className="text-xs font-extrabold text-white flex items-center gap-1.5 flex-wrap">
                <span className="truncate">{sk.name}</span>
                {isOtherClass && (
                  <span
                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#0B0E14] border text-[9px] font-bold"
                    style={{
                      borderColor: `${HERO_CLASSES[sk.classType].accentColor}66`,
                      color: HERO_CLASSES[sk.classType].accentColor,
                    }}
                  >
                    <ClassLogo classId={sk.classType} size={11} framed={false} />
                    <span>{HERO_CLASSES[sk.classType].name}</span>
                  </span>
                )}
                {sk.isUltimate && (
                  <span className="px-1 py-0.5 rounded bg-yellow-500/20 border border-yellow-400/60 text-[9px] font-extrabold text-yellow-300">
                    {sk.ultimateRole === 'neutral' ? 'NEUTRAL ULT' : 'ULT'}
                  </span>
                )}
                {sk.requiresAct2 && (
                  <span className="px-1 py-0.5 rounded bg-amber-500/15 border border-amber-400/40 text-[9px] font-bold text-amber-200">
                    Act II
                  </span>
                )}
                {sk.ascensionId && (
                  <span
                    className="inline-flex items-center gap-1 px-1 py-0.5 rounded bg-[#0B0E14] border text-[9px] font-bold"
                    style={{
                      borderColor: ACT2_ASCENSIONS[sk.ascensionId].accentColor,
                      color: ACT2_ASCENSIONS[sk.ascensionId].accentColor,
                    }}
                  >
                    <ClassLogo classId={sk.ascensionId} size={11} framed={false} />
                    <span>{ACT2_ASCENSIONS[sk.ascensionId].name}</span>
                  </span>
                )}
                {unlocked && (
                  <>
                    <span className={`text-[10px] font-extrabold ${rarCfg.text}`}>
                      {rarCfg.label}
                    </span>
                    <span className="text-[10px] text-yellow-300 font-mono-num">
                      {'★'.repeat(stars)}
                      {'☆'.repeat(SKILL_MAX_STARS - stars)}
                    </span>
                    <span className="text-amber-300 font-mono-num">Lv.{lv}</span>
                  </>
                )}
              </div>
              <div className="text-[11px] font-mono-num text-slate-400 flex items-center gap-1.5 flex-wrap">
                <span>
                  {sk.element}
                  {scaled.atkPercent > 0 || scaled.flatAtk > 0
                    ? ` · ${scaled.flatAtk}+${scaled.atkPercent}%`
                    : ' · Support'}{' '}
                  · {getSkillCooldownSec(sk)}s
                </span>
                {scaled.shieldPercent ? (
                  <span className="text-cyan-300">· +{scaled.shieldPercent}% Shield</span>
                ) : null}
                {scaled.healPercent ? (
                  <span className="text-emerald-300">· +{scaled.healPercent}% HP</span>
                ) : null}
                {sk.cleanseCount ? (
                  <span className="text-teal-300">· Cleanse {sk.cleanseCount}</span>
                ) : null}
                {sk.lightGain ? (
                  <span className="text-yellow-300">· +{sk.lightGain} Light</span>
                ) : null}
                {sk.bonusCdrSec ? (
                  <span className="text-indigo-300">· -{sk.bonusCdrSec}s CD</span>
                ) : null}
                {sk.bonusFromDefPct ? (
                  <span className="text-amber-300">· +{sk.bonusFromDefPct}% DEF DMG</span>
                ) : null}
                {sk.bonusVsStaggeredPct ? (
                  <span className="text-rose-300">· +{sk.bonusVsStaggeredPct}% Staggered</span>
                ) : null}
                {sk.applySelfBuff ? (
                  <span className="text-amber-200">· Buff: {sk.applySelfBuff.name}</span>
                ) : null}
                {sk.applyDebuff ? (
                  <span className="text-orange-300">· Debuff: {sk.applyDebuff.name}</span>
                ) : null}
                {unlocked ? (
                  <span className="text-sky-300 font-bold">· Shards {shards}</span>
                ) : (
                  <span className="text-slate-400">· Pray to Unlock</span>
                )}
              </div>
            </div>
          </div>

          {!isOtherClass ? (
            unlocked && (!sk.isUltimate || Boolean(onEquipUltimate)) && (
              <button
                type="button"
                onClick={() =>
                  sk.isUltimate ? onEquipUltimate?.(sk.id) : onToggleEquipSkill(sk.id)
                }
                className={`min-h-[34px] px-2.5 py-1.5 rounded-lg text-[10px] font-bold shrink-0 ${
                  equipped
                    ? 'bg-amber-400 text-[#0B0E14]'
                    : 'bg-[#252B3B] text-slate-300 hover:bg-slate-700'
                }`}
              >
                {equipped ? 'On' : 'Equip'}
              </button>
            )
          ) : (
            <span className="px-2 py-1 rounded-lg bg-[#1A202E] border border-slate-700 text-[9px] font-bold text-slate-400 shrink-0">
              {sk.ascensionId && sk.classType === state.heroClass ? 'Locked Branch' : 'Other Class'}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 flex-wrap justify-end">
          {unlocked ? (
            <>
              {isSkillMaxLv ? (
                <span className="px-2.5 py-1.5 rounded-lg bg-slate-800 text-emerald-300 text-[10px] font-extrabold font-mono-num">
                  MAX Lv.{maxSkillLv}
                </span>
              ) : (
                <button
                  type="button"
                  disabled={state.skillEssence < essenceCost || state.gold < goldCost}
                  onClick={() => onUpgradeSkill(sk.id)}
                  className="min-h-[34px] px-2.5 py-1.5 rounded-lg bg-emerald-400 text-[#0B0E14] text-[11px] font-extrabold font-mono-num inline-flex items-center gap-1.5 disabled:opacity-35 whitespace-nowrap"
                >
                  <span>Lv+1</span>
                  <span className="inline-flex items-center gap-0.5">
                    <ResourceSprite kind="skillEssence" size={13} />
                    <span>{essenceCost}</span>
                  </span>
                  <span className="inline-flex items-center gap-0.5">
                    <ResourceSprite kind="gold" size={13} />
                    <span>{goldCost}</span>
                  </span>
                </button>
              )}

              {isMaxAscended ? (
                <span className="px-2.5 py-1.5 rounded-lg bg-slate-800 text-amber-300 text-[10px] font-extrabold font-mono-num">
                  MAX · {rarCfg.label} ★{SKILL_MAX_STARS}
                </span>
              ) : (
                <button
                  type="button"
                  disabled={!canAscendClick}
                  onClick={() => onAscendSkill(sk.id)}
                  className={`min-h-[34px] px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold font-mono-num inline-flex items-center gap-1 disabled:opacity-35 whitespace-nowrap ${
                    stars >= SKILL_MAX_STARS
                      ? 'bg-amber-400 text-[#0B0E14]'
                      : 'bg-sky-500 text-white'
                  }`}
                >
                  {stars >= SKILL_MAX_STARS && nextRarity ? (
                    <span>
                      Ascend → {RARITY_CONFIG[nextRarity].label} ({ascendCost})
                    </span>
                  ) : (
                    <span>★+1 ({starCost} Shards)</span>
                  )}
                </button>
              )}
            </>
          ) : shards >= unlockShards ? (
            <button
              type="button"
              onClick={() => onUnlockSkillWithShards(sk.id)}
              className="min-h-[34px] px-2.5 py-1.5 rounded-lg bg-sky-500 text-white text-[11px] font-extrabold font-mono-num inline-flex items-center gap-1 whitespace-nowrap"
            >
              <span>Unlock ({unlockShards})</span>
            </button>
          ) : (
            <span className="px-2.5 py-1.5 rounded-lg bg-slate-800 text-slate-400 text-[11px] font-bold">
              Locked
            </span>
          )}
        </div>
      </div>
    );
  };

  return (
    <ModalWrapper title={`${classDisplayName} · Skills`} onClose={onClose}>
      <div className="flex items-center justify-between gap-2 flex-wrap px-3 py-2 rounded-lg bg-[#131722] border-2 border-slate-700 mb-3 text-xs">
        <span className="font-bold font-pixel text-slate-200">
          {classDisplayName} · {cls.weaponType}
        </span>
        <div className="flex items-center gap-3 font-mono-num font-extrabold">
          <span className="inline-flex items-center gap-1 text-amber-300">
            <ResourceSprite kind="gold" size={15} />
            <span>{formatCompact(state.gold)}</span>
          </span>
          <span className="inline-flex items-center gap-1 text-emerald-300">
            <ResourceSprite kind="skillEssence" size={15} />
            <span>{formatCompact(state.skillEssence)}</span>
          </span>
        </div>
      </div>

      {/* Loadout Presets (Class + Skills + Gear) */}
      {(onSavePreset || onLoadPreset) && (
        <div className="rounded-xl bg-[#131722] border border-slate-700 p-2.5 mb-3">
          <div className="text-[10px] font-bold text-slate-400 mb-1.5">
            Loadout Presets (Class · Skills · Gear)
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {[0, 1, 2].map((idx) => {
              const preset = state.loadoutPresets?.[idx] ?? null;
              return (
                <div
                  key={idx}
                  className="p-2 rounded-lg bg-[#1A202E] border border-slate-700 flex flex-col gap-1"
                >
                  <div className="text-[10px] font-extrabold text-white truncate">
                    {preset
                      ? `${idx + 1}: ${HERO_CLASSES[preset.heroClass].name}`
                      : `Slot ${idx + 1} Empty`}
                  </div>
                  <div className="flex items-center gap-1">
                    {onSavePreset && (
                      <button
                        type="button"
                        onClick={() => onSavePreset(idx)}
                        className="flex-1 min-h-[28px] py-1 rounded bg-slate-700 hover:bg-slate-600 text-slate-100 text-[9px] font-bold"
                      >
                        Save
                      </button>
                    )}
                    {onLoadPreset && (
                      <button
                        type="button"
                        disabled={!preset}
                        onClick={() => onLoadPreset(idx)}
                        className="flex-1 min-h-[28px] py-1 rounded bg-[#B9D86A] hover:brightness-105 disabled:bg-slate-800 disabled:text-slate-500 text-[#0B0E14] text-[9px] font-extrabold"
                      >
                        Load
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Active Loadout: 3 Skills + 1 Class Ultimate */}
      <div className="rounded-xl bg-[#131722] border border-slate-700 p-3 mb-3">
        <div className="text-[11px] font-bold text-slate-400 mb-2">
          Active Loadout (3 Skills + 1 Ultimate)
        </div>
        <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
          {[0, 1, 2].map((idx) => {
            const sk = SKILLS.find((s) => s.id === displaySlots[idx]);
            return (
              <div
                key={idx}
                className="flex flex-col items-center justify-center p-1.5 sm:p-2 rounded-xl bg-[#1B202C] border border-slate-700 min-h-[74px]"
              >
                {sk ? (
                  <>
                    <SkillEmblem
                      skill={sk}
                      size={40}
                      level={state.skillLevels[sk.id] ?? 1}
                      rarity={state.skillRarities?.[sk.id] ?? 'common'}
                      stars={state.skillStars?.[sk.id] ?? 0}
                      equipped
                    />
                    <span className="text-[9px] sm:text-[10px] font-bold text-white mt-1 truncate max-w-full">
                      {sk.name}
                    </span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4 text-slate-500 mb-1" />
                    <span className="text-[10px] text-slate-500">Pray</span>
                  </>
                )}
              </div>
            );
          })}

          {activeUltSkill && (
            <div className="flex flex-col items-center justify-center p-1.5 sm:p-2 rounded-xl bg-[#272013] border border-yellow-500/70 min-h-[74px]">
              <SkillEmblem
                skill={activeUltSkill}
                size={40}
                level={state.skillLevels[activeUltSkill.id] ?? 1}
                rarity={state.skillRarities?.[activeUltSkill.id] ?? 'common'}
                stars={state.skillStars?.[activeUltSkill.id] ?? 0}
                equipped
              />
              <span className="text-[9px] sm:text-[10px] font-bold text-yellow-200 mt-1 truncate max-w-full">
                {activeUltSkill.name}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Class Skills & Filter */}
      <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
        <div className="text-xs font-extrabold font-pixel text-amber-200">
          Class Skills &amp; Ultimates
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => setShowOtherClassSkills((v) => !v)}
            className={`min-h-[30px] px-2.5 py-1 rounded-lg border text-[10px] font-extrabold inline-flex items-center gap-1.5 transition ${
              showOtherClassSkills
                ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                : 'bg-[#131722] border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            <span
              className={`w-3 h-3 rounded-xs border flex items-center justify-center ${
                showOtherClassSkills ? 'bg-sky-400 border-sky-300 text-[#0B0E14]' : 'border-slate-500'
              }`}
            >
              {showOtherClassSkills && <Check className="w-2.5 h-2.5 stroke-[3]" />}
            </span>
            <span>Other Classes</span>
          </button>
          {onAutoEquipSkills && (
            <button
              type="button"
              onClick={onAutoEquipSkills}
              title="Auto-equip the highest-power unlocked skills for your active class"
              className="pixel-btn min-h-[30px] px-2.5 py-1 rounded-lg bg-[#B9D86A] border border-[#0B0E14] text-[#0B0E14] text-[11px] font-extrabold inline-flex items-center gap-1 whitespace-nowrap"
            >
              <Sparkles className="w-3 h-3" />
              <span>Equip Best</span>
            </button>
          )}
          {onQuickUpgradeSkills && (
            <button
              type="button"
              onClick={onQuickUpgradeSkills}
              title="Automatically spend Essence & Gold upgrading lowest-level skills equally"
              className="pixel-btn min-h-[30px] px-2.5 py-1 rounded-lg bg-emerald-400 border border-[#0B0E14] text-[#0B0E14] text-[11px] font-extrabold inline-flex items-center gap-1 whitespace-nowrap"
            >
              <ArrowUp className="w-3 h-3 stroke-[3]" />
              <span>Quick Upgrade</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2 mb-4">
        {[...lightSkills, ...ultSkills].map((sk) => renderSkillCard(sk, false))}
      </div>

      {showOtherClassSkills && otherClassSkills.length > 0 && (
        <div className="mt-2 pt-3 border-t border-slate-800">
          <div className="text-[11px] font-extrabold font-pixel text-sky-300 mb-2">
            Other Class &amp; Branch Skills ({otherClassSkills.length})
          </div>
          <div className="grid grid-cols-1 gap-2 mb-2">
            {otherClassSkills.map((sk) => renderSkillCard(sk, true))}
          </div>
        </div>
      )}
    </ModalWrapper>
  );
};

export const FamiliarModal: React.FC<{
  state: GameState;
  onClose: () => void;
  onSelectFamiliar: (id: string) => void;
  onHatchFamiliar?: (id: string) => void;
  onTrainFamiliar: (id: string) => void;
  onQuickTrainFamiliar?: (id: string) => void;
  onUpgradeFamiliarSkill?: (familiarId: string, nodeId: FamiliarSkillNodeId) => void;
}> = ({
  state,
  onClose,
  onSelectFamiliar,
  onHatchFamiliar,
  onTrainFamiliar,
  onQuickTrainFamiliar,
  onUpgradeFamiliarSkill,
}) => (
  <ModalWrapper title="Familiars & Skill Trees" onClose={onClose} wide>
    <FamiliarTreePanel
      state={state}
      onSelectFamiliar={onSelectFamiliar}
      onHatchFamiliar={onHatchFamiliar}
      onTrainFamiliar={onTrainFamiliar}
      onQuickTrainFamiliar={onQuickTrainFamiliar}
      onUpgradeFamiliarSkill={onUpgradeFamiliarSkill}
    />
  </ModalWrapper>
);

export const OutfitModal: React.FC<{
  state: GameState;
  onClose: () => void;
  onSelectOutfit: (id: string) => void;
  onSelectGender?: (gender: HeroGender) => void;
}> = ({ state, onClose, onSelectOutfit, onSelectGender }) => (
  <ModalWrapper title="Wardrobe" onClose={onClose}>
    <div className="flex flex-col gap-3">
      {onSelectGender && (
        <div className="flex items-center justify-between gap-2 rounded-xl bg-[#10141C] border border-slate-800 px-3 py-2">
          <span className="text-[10px] font-extrabold font-pixel uppercase text-slate-300">
            Appearance
          </span>
          <div className="flex gap-1.5">
            {(['boy', 'girl'] as HeroGender[]).map((g) => {
              const isCur = (state.heroGender ?? 'boy') === g;
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() => onSelectGender(g)}
                  className={`px-3 py-1 rounded-lg border text-[10px] font-extrabold font-pixel transition ${
                    isCur
                      ? g === 'girl'
                        ? 'bg-[#251E35] border-pink-400 text-white'
                        : 'bg-[#1C273B] border-sky-400 text-white'
                      : 'bg-[#151924] border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  {g === 'boy' ? 'Boy' : 'Girl'}
                </button>
              );
            })}
          </div>
        </div>
      )}
      <div className="grid grid-cols-2 gap-3">
        {OUTFITS.map((o) => {
          const active = state.outfitId === o.id;
          return (
            <button
              key={o.id}
              type="button"
              onClick={() => onSelectOutfit(o.id)}
              className={`p-3 rounded-2xl border-2 flex flex-col items-center transition ${
                active
                  ? 'bg-[#252B3B] border-[#B9D86A]'
                  : 'bg-[#131722] border-slate-700 hover:border-slate-500'
              }`}
            >
              <HeroSprite
                heroClass={state.heroClass}
                gender={state.heroGender}
                ascendedClass={state.ascendedClass}
                outfitId={o.id}
                size={92}
              />
              <div className="mt-1 text-xs font-extrabold font-pixel text-white">{o.name}</div>
            </button>
          );
        })}
      </div>
    </div>
  </ModalWrapper>
);

export const StatsModal: React.FC<{
  stats: ComputedStats;
  state: GameState;
  onClose: () => void;
}> = ({ stats, state, onClose }) => {
  const [resourceCardView, setResourceCardView] = useState<'main' | 'pelagos' | 'terravora'>('main');
  const [showVaultedAct1Loot, setShowVaultedAct1Loot] = useState(false);
  const prologueCleared = isPrologueCleared(state);
  const terraUnlocked = hasTerravoraUnlocked(state);
  const act3Unlocked = Boolean(state.reclaimedContinents?.includes('earth'));

  const matTotals: Record<Exclude<ResourceKind, 'prayerSeals'>, number> = {
    gold: state.gold,
    wood: state.materials.wood ?? 0,
    stone: state.materials.stone ?? 0,
    ore: state.materials.ore,
    refinedOre: state.materials.refinedOre,
    astralOre: state.materials.astralOre,
    skillEssence: state.skillEssence,
    starShards: state.starShards,
    spiritDew: state.materials.spiritDew ?? 0,
    soulFruit: state.materials.soulFruit ?? 0,
    fortuneKeys: state.fortuneKeys ?? 0,
    relicDust: state.relicDust ?? 0,
    rerollCrystal: state.rerollTokens ?? 0,
    lockstone: state.lockTokens ?? 0,
    specialPrayerSeals: state.specialPrayerSeals ?? 0,
    energy: state.energy,
    seaGlass: state.materials.seaGlass ?? 0,
    coralAmber: state.materials.coralAmber ?? 0,
    abyssalPearl: state.materials.abyssalPearl ?? 0,
    emberRoot: state.materials.emberRoot ?? 0,
    tideKelp: state.materials.tideKelp ?? 0,
    iceDew: state.materials.iceDew ?? 0,
    ochreShard: state.materials.ochreShard ?? 0,
    ironrootAmber: state.materials.ironrootAmber ?? 0,
    slagQuartz: state.materials.slagQuartz ?? 0,
    basaltCore: state.materials.basaltCore ?? 0,
    sunforgeRelic: state.materials.sunforgeRelic ?? 0,
    abyssalPrism: state.materials.abyssalPrism ?? 0,
  };

  const pelagosLootKinds: ResourceKind[] = [
    'seaGlass',
    'coralAmber',
    'abyssalPearl',
    'emberRoot',
    'tideKelp',
    'iceDew',
  ];
  const terravoraLootKinds: ResourceKind[] = [
    'ochreShard',
    'ironrootAmber',
    'slagQuartz',
    'basaltCore',
    'sunforgeRelic',
  ];

  if (resourceCardView !== 'main') {
    const isTerra = resourceCardView === 'terravora';
    const items = isTerra ? terravoraLootKinds : pelagosLootKinds;
    return (
      <ModalWrapper
        title={isTerra ? 'Terravora Loot' : 'Pelagos Loot'}
        onClose={onClose}
      >
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => setResourceCardView('main')}
            className="px-3 py-1.5 rounded-xl bg-[#131722] hover:bg-[#1C2333] border border-slate-700 text-xs font-bold text-slate-200 inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Stats &amp; Main Resources</span>
          </button>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {items.map((kind) => {
              const meta = RESOURCE_META[kind];
              const count = matTotals[kind as Exclude<ResourceKind, 'prayerSeals'>];
              return (
                <div
                  key={kind}
                  className="flex items-center justify-between gap-2.5 p-2.5 rounded-xl bg-[#131722] border border-slate-800"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ResourceLogo kind={kind} size={36} />
                    <span className="text-xs font-extrabold text-white truncate">
                      {meta.label}
                    </span>
                  </div>
                  <span className={`text-xs font-extrabold font-mono-num shrink-0 ${meta.accentClass}`}>
                    {count.toLocaleString()}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </ModalWrapper>
    );
  }

  return (
  <ModalWrapper title="Hero Stats & Resources" onClose={onClose}>
    <div className="rounded-2xl bg-[#131722] border border-slate-700 p-4 flex flex-col gap-2 text-sm font-mono-num">
      <div className="flex justify-between py-1.5 border-b border-slate-800">
        <span className="text-slate-400 font-sans font-semibold inline-flex items-center gap-1.5">
          <SwordStaffCrestIcon size={13} />
          <span>Power</span>
        </span>
        <span className="font-extrabold text-amber-300">{stats.combatPower.toLocaleString()}</span>
      </div>
      <div className="flex justify-between py-1.5 border-b border-slate-800">
        <span className="text-slate-400 font-sans font-semibold">ATK / DEF</span>
        <span className="font-bold text-white">
          {stats.atk.toLocaleString()} / {stats.def.toLocaleString()}
        </span>
      </div>
      <div className="flex justify-between py-1.5 border-b border-slate-800">
        <span className="text-slate-400 font-sans font-semibold">HP / SPD</span>
        <span className="font-bold text-white">
          {stats.maxHp.toLocaleString()} / {stats.spd.toLocaleString()}
        </span>
      </div>
      <div className="flex justify-between py-1.5 border-b border-slate-800">
        <span className="text-slate-400 font-sans font-semibold">Crit Rate / DMG</span>
        <span className="font-bold text-amber-300">
          {stats.critRate}% <span className="text-slate-500 text-[11px]">(cap {SUBSTAT_CAPS.critRate}%)</span> / {stats.critDmg}%
        </span>
      </div>
      {stats.lightGainBonus > 0 && (
        <div className="flex justify-between py-1.5 border-b border-slate-800">
          <span className="text-slate-400 font-sans font-semibold">Light Charge Bonus</span>
          <span className="font-bold text-yellow-300">+{stats.lightGainBonus}%</span>
        </div>
      )}

      {/* Combat & Mythic Bonuses */}
      <div className="mt-1 pt-2 border-t border-slate-700/80">
        <div className="text-[11px] font-extrabold font-pixel text-fuchsia-300 mb-2">
          {terraUnlocked ? 'Combat & Mythic Bonuses' : 'Bonus Combat Stats'}
        </div>
        <div className="grid grid-cols-2 gap-1.5 text-xs">
          <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[#0E131D] border border-slate-800">
            <span className="text-slate-400 font-sans">ATK %</span>
            <span className="font-bold text-rose-300">+{stats.atkPctBonus}%</span>
          </div>
          <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[#0E131D] border border-slate-800">
            <span className="text-slate-400 font-sans">HP %</span>
            <span className="font-bold text-emerald-300">+{stats.hpPctBonus}%</span>
          </div>
          <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[#0E131D] border border-slate-800">
            <span className="text-slate-400 font-sans">DEF %</span>
            <span className="font-bold text-sky-300">+{stats.defPctBonus}%</span>
          </div>
          <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[#0E131D] border border-slate-800">
            <span className="text-slate-400 font-sans">DEF Pen</span>
            <span className="font-bold text-amber-300">
              {stats.defPen}%<span className="text-slate-500 text-[10px]">/{SUBSTAT_CAPS.defPen}%</span>
            </span>
          </div>
          <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[#0E131D] border border-slate-800">
            <span className="text-slate-400 font-sans">Skill DMG</span>
            <span className="font-bold text-cyan-300">+{stats.skillDmgBonus}%</span>
          </div>
          <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[#0E131D] border border-slate-800">
            <span className="text-slate-400 font-sans">DMG Red</span>
            <span className="font-bold text-indigo-300">
              {stats.dmgRed}%<span className="text-slate-500 text-[10px]">/{SUBSTAT_CAPS.dmgRed}%</span>
            </span>
          </div>
          <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[#0E131D] border border-slate-800">
            <span className="text-slate-400 font-sans">Lifesteal</span>
            <span className="font-bold text-rose-400">
              {stats.lifesteal}%<span className="text-slate-500 text-[10px]">/{SUBSTAT_CAPS.lifesteal}%</span>
            </span>
          </div>
          <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[#0E131D] border border-slate-800">
            <span className="text-slate-400 font-sans">Status Res</span>
            <span className="font-bold text-teal-300">
              {stats.statusResist}%<span className="text-slate-500 text-[10px]">/{SUBSTAT_CAPS.statusResist}%</span>
            </span>
          </div>
          <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[#0E131D] border border-slate-800">
            <span className="text-slate-400 font-sans">Skill CDR</span>
            <span className="font-bold text-amber-300">
              -{stats.skillCdrPct ?? 0}%<span className="text-slate-500 text-[10px]">/35%</span>
            </span>
          </div>
          <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[#0E131D] border border-slate-800">
            <span className="text-slate-400 font-sans">Boss DMG</span>
            <span className="font-bold text-sky-300">+{stats.bossDmgBonus ?? 0}%</span>
          </div>
        </div>
      </div>

      {/* Army Warband Hero Bonuses */}
      {stats.armyBonuses && (
        <div className="mt-1 pt-2 border-t border-slate-700/80">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[11px] font-extrabold font-pixel text-amber-300">
              Army Warband Bonuses
            </span>
            <span className="text-[10px] font-bold text-slate-300">
              {stats.armyBonuses.activeSoldiers}/{stats.armyBonuses.commandCap} Command Cap · +{stats.armyBonuses.armyPower.toLocaleString()} PWR
            </span>
          </div>
          <div className="grid grid-cols-2 gap-1.5 text-xs">
            <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[#0E131D] border border-slate-800">
              <span className="text-slate-400 font-sans">Warband ATK / HP</span>
              <span className="font-bold text-amber-200">
                +{stats.armyBonuses.atk} / +{stats.armyBonuses.hp}
              </span>
            </div>
            <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[#0E131D] border border-slate-800">
              <span className="text-slate-400 font-sans">Warband DEF</span>
              <span className="font-bold text-sky-300">+{stats.armyBonuses.def}</span>
            </div>
            <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[#0E131D] border border-slate-800">
              <span className="text-slate-400 font-sans">Crit / Skill DMG</span>
              <span className="font-bold text-cyan-300">
                +{stats.armyBonuses.critRate}% / +{stats.armyBonuses.skillDmgBonus}%
              </span>
            </div>
            <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[#0E131D] border border-slate-800">
              <span className="text-slate-400 font-sans">
                {act3Unlocked ? 'T1 · T2 · T3' : terraUnlocked ? 'T1 · T2' : 'T1 Troops'}
              </span>
              <span className="font-bold text-emerald-300">
                {act3Unlocked
                  ? `${stats.armyBonuses.tierCounts.t1} · ${stats.armyBonuses.tierCounts.t2} · ${stats.armyBonuses.tierCounts.t3}`
                  : terraUnlocked
                  ? `${stats.armyBonuses.tierCounts.t1} · ${stats.armyBonuses.tierCounts.t2}`
                  : stats.armyBonuses.tierCounts.t1}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Relic & Set Bonuses */}
      {stats.relicBonuses && stats.relicBonuses.unlockedRelics > 0 && (
        <div className="mt-1 pt-2 border-t border-slate-700/80">
          <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
            <span className="text-[11px] font-extrabold font-pixel text-rose-300">
              Relics &amp; Resonance
            </span>
            <span className="text-[10px] font-bold font-mono-num text-slate-300">
              {stats.relicBonuses.equippedCount}/{stats.relicBonuses.unlockedSlots} Slotted (100%) ·{' '}
              {stats.relicBonuses.passiveCount} Passive (20% · Res Lv.{stats.relicBonuses.resonanceLevel}) ·{' '}
              {stats.relicBonuses.activeSetBonuses} Sets
            </span>
          </div>
          <div className="grid grid-cols-2 gap-1.5 text-xs">
            <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[#0E131D] border border-slate-800">
              <span className="text-slate-400 font-sans">ATK / DEF / HP</span>
              <span className="font-bold text-emerald-300">
                +{stats.relicBonuses.atkPct}% / +{stats.relicBonuses.defPct}% / +{stats.relicBonuses.hpPct}%
              </span>
            </div>
            <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[#0E131D] border border-slate-800">
              <span className="text-slate-400 font-sans">Crit / Skill DMG</span>
              <span className="font-bold text-amber-300">
                +{stats.relicBonuses.critRate}% / +{stats.relicBonuses.skillDmg}%
              </span>
            </div>
            {(stats.relicBonuses.goldPct > 0 || stats.relicBonuses.expPct > 0) && (
              <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[#0E131D] border border-slate-800">
                <span className="text-slate-400 font-sans">Gold / EXP</span>
                <span className="font-bold text-amber-200">
                  +{stats.relicBonuses.goldPct}% / +{stats.relicBonuses.expPct}%
                </span>
              </div>
            )}
            {(stats.relicBonuses.defPen > 0 || stats.relicBonuses.dmgRed > 0) && (
              <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[#0E131D] border border-slate-800">
                <span className="text-slate-400 font-sans">Pen / DMG Red</span>
                <span className="font-bold text-sky-300">
                  +{stats.relicBonuses.defPen}% / +{stats.relicBonuses.dmgRed}%
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Resources Only */}
      <div className="mt-1 pt-2 border-t border-slate-700/80">
        <div className="text-[11px] font-extrabold font-pixel text-amber-200 mb-2">
          Main Resources
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
          {(
            [
              'gold',
              'wood',
              'stone',
              'ore',
              'refinedOre',
              'astralOre',
              'skillEssence',
              'starShards',
              'spiritDew',
              'soulFruit',
              ...(prologueCleared ? (['fortuneKeys'] as ResourceKind[]) : []),
              'rerollCrystal',
              ...(terraUnlocked ? (['lockstone'] as ResourceKind[]) : []),
            ] as ResourceKind[]
          ).map((kind) => {
            const meta = RESOURCE_META[kind];
            const val = matTotals[kind as Exclude<ResourceKind, 'prayerSeals'>];
            return (
              <div
                key={kind}
                className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[#0E131D] border border-slate-800"
              >
                <span className="inline-flex items-center gap-1.5 text-slate-300 font-sans font-semibold min-w-0">
                  <ResourceSprite kind={kind} size={15} />
                  <span className="truncate">{meta.label}</span>
                </span>
                <span className={`font-bold shrink-0 ${meta.accentClass}`}>
                  {val.toLocaleString()}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Regional Spoils Cards (Hidden during Prologue) */}
      {isPrologueCleared(state) && (
      <div className="mt-1 pt-2 border-t border-slate-700/80 space-y-2">
        <div className="text-[11px] font-extrabold font-pixel text-slate-300">
          Regional Spoils
        </div>
        <div className="grid grid-cols-1 gap-2 font-sans">
          {terraUnlocked ? (
            <button
              type="button"
              onClick={() => setResourceCardView('terravora')}
              className="group rounded-xl bg-[#1A130D] hover:bg-[#251A11] border border-amber-500/45 hover:border-amber-400 p-2.5 flex items-center justify-between gap-2 text-left transition"
            >
              <div className="flex items-center gap-2 min-w-0">
                <ResourceSprite kind="sunforgeRelic" size={20} interactive={false} />
                <div className="min-w-0">
                  <div className="text-xs font-extrabold font-pixel text-amber-200 truncate">
                    Terravora
                  </div>
                  <div className="text-[10px] text-slate-400">View regional loot</div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-amber-300 shrink-0 group-hover:translate-x-0.5 transition-transform" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setResourceCardView('pelagos')}
              className="group rounded-xl bg-[#0E1624] hover:bg-[#142136] border border-sky-500/45 hover:border-sky-400 p-2.5 flex items-center justify-between gap-2 text-left transition"
            >
              <div className="flex items-center gap-2 min-w-0">
                <ResourceSprite kind="abyssalPearl" size={20} interactive={false} />
                <div className="min-w-0">
                  <div className="text-xs font-extrabold font-pixel text-sky-200 truncate">
                    Pelagos
                  </div>
                  <div className="text-[10px] text-slate-400">View regional loot</div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-sky-300 shrink-0 group-hover:translate-x-0.5 transition-transform" />
            </button>
          )}
        </div>

        {terraUnlocked && (
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setShowVaultedAct1Loot((v) => !v)}
              className="w-full px-2.5 py-1.5 rounded-lg bg-[#0D1119] hover:bg-[#131926] border border-slate-800 text-[10px] font-bold text-slate-400 hover:text-slate-200 flex items-center justify-between font-sans"
            >
              <span>Vaulted · Pelagos Loot</span>
              {showVaultedAct1Loot ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
            {showVaultedAct1Loot && (
              <button
                type="button"
                onClick={() => setResourceCardView('pelagos')}
                className="mt-1.5 w-full group rounded-xl bg-[#0E1624] hover:bg-[#142136] border border-sky-500/35 hover:border-sky-400 p-2.5 flex items-center justify-between gap-2 text-left transition font-sans"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <ResourceSprite kind="abyssalPearl" size={18} interactive={false} />
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold font-pixel text-sky-200 truncate">
                      Pelagos
                    </div>
                    <div className="text-[10px] text-slate-400">View vaulted Pelagos drops</div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-sky-300 shrink-0 group-hover:translate-x-0.5 transition-transform" />
              </button>
            )}
          </div>
        )}
      </div>
      )}

      {state.activeCauldronBuff && state.activeCauldronBuff.battlesRemaining > 0 && (
        <div className="flex justify-between py-1.5 border-b border-slate-800">
          <span className="text-slate-400 font-sans font-semibold">Cauldron Buff</span>
          <span className="font-bold text-amber-300">
            {state.activeCauldronBuff.name} ({state.activeCauldronBuff.battlesRemaining})
          </span>
        </div>
      )}
      <div className="flex justify-between py-1.5 border-b border-slate-800">
        <span className="text-slate-400 font-sans font-semibold">Prayers</span>
        <span className="font-bold text-sky-300">{state.statsTracker.prayers}</span>
      </div>
      <div className="flex justify-between py-1.5">
        <span className="text-slate-400 font-sans font-semibold">Kills</span>
        <span className="font-bold text-white">{state.statsTracker.kills.toLocaleString()}</span>
      </div>
    </div>
  </ModalWrapper>
  );
};

interface SaveSlotMeta {
  heroName: string;
  level: number;
  stage: number;
  savedAt: number;
}

function readSlotMeta(slot: number): SaveSlotMeta | null {
  try {
    const raw = localStorage.getItem(`sword_x_staff_slot_${slot}`);
    if (!raw) return null;
    const p = JSON.parse(raw) as Partial<GameState>;
    return {
      heroName: p.heroName ?? 'Hero',
      level: p.level ?? 1,
      stage: p.currentStage ?? 1,
      savedAt: p.lastSavedAt ?? Date.now(),
    };
  } catch {
    return null;
  }
}

export const ProfileModal: React.FC<{
  state: GameState;
  onClose: () => void;
  onRename: (name: string) => void;
  onResetSave: () => void;
  onManualSave: () => void;
  onSaveSlot: (slot: number) => void;
  onLoadSlot: (slot: number) => void;
  onImportSave: (rawJson: string) => boolean;
}> = ({
  state,
  onClose,
  onRename,
  onResetSave,
  onManualSave,
  onSaveSlot,
  onLoadSlot,
  onImportSave,
}) => {
  const [nameInput, setNameInput] = useState(state.heroName);
  const [confirmReset, setConfirmReset] = useState(false);
  const [importText, setImportText] = useState('');
  const [saveNote, setSaveNote] = useState<string | null>(null);
  const [slotTick, setSlotTick] = useState(0);

  const slotMetas = [1, 2, 3].map((slot) => ({
    slot,
    meta: readSlotMeta(slot),
  }));
  void slotTick;

  const notify = (msg: string) => {
    setSaveNote(msg);
    window.setTimeout(() => setSaveNote((cur) => (cur === msg ? null : cur)), 2500);
  };

  const handleExportJson = () => {
    const payload = JSON.stringify({ ...state, lastSavedAt: Date.now() }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sword-x-staff-${state.heroName.toLowerCase().replace(/[^a-z0-9]/g, '_') || 'save'}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Exported save .json file');
  };

  const handleCopyCode = async () => {
    try {
      const payload = JSON.stringify({ ...state, lastSavedAt: Date.now() });
      await navigator.clipboard.writeText(payload);
      notify('Copied save data to clipboard');
    } catch {
      notify('Clipboard unavailable — use Export .json');
    }
  };

  return (
    <ModalWrapper title="Profile & Save Manager" onClose={onClose}>
      <div className="rounded-2xl bg-[#131722] border border-slate-700 p-3.5 flex flex-col gap-3.5 max-h-[75vh] overflow-y-auto">
        {saveNote && (
          <div className="px-3 py-1.5 rounded-lg bg-emerald-950/80 border border-emerald-500/60 text-xs font-bold text-emerald-300">
            {saveNote}
          </div>
        )}

        <div>
          <label className="block text-xs font-bold text-slate-300 mb-1.5">Hero Name</label>
          <div className="flex gap-2">
            <input
              type="text"
              maxLength={16}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="flex-1 px-3 py-2 rounded-xl bg-[#1B202C] border border-slate-600 text-sm font-bold text-white focus:outline-none focus:ring-2 focus:ring-sky-400"
            />
            <button
              type="button"
              onClick={() => {
                if (nameInput.trim()) onRename(nameInput.trim());
                notify('Name updated');
              }}
              className="px-4 py-2 rounded-xl bg-[#B9D86A] text-[#0B0E14] text-xs font-extrabold"
            >
              Rename
            </button>
          </div>
        </div>

        {/* Instant Save + Backup Controls */}
        <div className="pt-3 border-t border-slate-800 space-y-2.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <div className="text-xs font-extrabold font-pixel text-amber-200">
                Quick Save &amp; Backup
              </div>
              <div className="text-[10px] font-mono-num text-slate-400">
                Last saved:{' '}
                {state.lastSavedAt
                  ? new Date(state.lastSavedAt).toLocaleTimeString()
                  : 'Auto-saved'}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                onManualSave();
                notify('Progress saved locally');
              }}
              className="pixel-btn px-3.5 py-2 rounded-xl bg-[#B9D86A] border border-[#0B0E14] text-[#0B0E14] text-xs font-extrabold"
            >
              Save Now
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleExportJson}
              className="px-3 py-2 rounded-xl bg-[#1D2538] hover:bg-[#26314A] border border-slate-700 text-xs font-bold text-sky-300"
            >
              Export .json
            </button>
            <button
              type="button"
              onClick={handleCopyCode}
              className="px-3 py-2 rounded-xl bg-[#1D2538] hover:bg-[#26314A] border border-slate-700 text-xs font-bold text-amber-300"
            >
              Copy Save Code
            </button>
          </div>
        </div>

        {/* Manual Save Slots (Never Lose Progress Across Updates) */}
        <div className="pt-3 border-t border-slate-800 space-y-2">
          <div className="text-xs font-extrabold font-pixel text-slate-200">
            Save Slots
          </div>
          {slotMetas.map(({ slot, meta }) => (
            <div
              key={slot}
              className="p-2.5 rounded-xl bg-[#181E2B] border border-slate-800 flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <div className="text-xs font-bold text-white truncate">
                  Slot {slot}: {meta ? `${meta.heroName} · Lv.${meta.level} (St.${meta.stage})` : 'Empty'}
                </div>
                {meta && (
                  <div className="text-[10px] font-mono-num text-slate-400">
                    {new Date(meta.savedAt).toLocaleString()}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    onSaveSlot(slot);
                    setSlotTick((t) => t + 1);
                    notify(`Saved to Slot ${slot}`);
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-white text-[11px] font-extrabold"
                >
                  Save
                </button>
                <button
                  type="button"
                  disabled={!meta}
                  onClick={() => {
                    onLoadSlot(slot);
                    notify(`Loaded Slot ${slot}`);
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-[#252D40] hover:bg-slate-600 disabled:opacity-30 text-white text-[11px] font-bold"
                >
                  Load
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Restore from .json or Save Code */}
        <div className="pt-3 border-t border-slate-800 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-300">Restore Backup</span>
            <label className="px-2.5 py-1 rounded-lg bg-[#1D2538] hover:bg-[#26314A] border border-slate-700 text-[11px] font-bold text-emerald-300 cursor-pointer">
              Upload .json
              <input
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => {
                    const text = typeof reader.result === 'string' ? reader.result : '';
                    if (onImportSave(text)) {
                      notify('Save restored from file');
                    } else {
                      notify('Invalid save file');
                    }
                  };
                  reader.readAsText(file);
                }}
              />
            </label>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder="Paste Save JSON or Game Code (e.g. POST-ACT2)..."
              className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#1B202C] border border-slate-700 text-xs text-white focus:outline-none"
            />
            <button
              type="button"
              disabled={!importText.trim()}
              onClick={() => {
                if (onImportSave(importText)) {
                  setImportText('');
                  notify('Account restored!');
                } else {
                  notify('Invalid Game Code or JSON save');
                }
              }}
              className="px-3 py-1.5 rounded-lg bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-[#0B0E14] text-xs font-extrabold"
            >
              Restore
            </button>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
          <span className="text-xs text-slate-400">Auto-saves on every action</span>
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="text-xs font-bold text-rose-400 hover:underline"
            >
              Reset Save
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                onResetSave();
                onClose();
              }}
              className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold"
            >
              Confirm Reset
            </button>
          )}
        </div>
      </div>
    </ModalWrapper>
  );
};

export const RankModal: React.FC<{
  state: GameState;
  onClose: () => void;
  onPromoteRank: () => void;
  onConvertOverflowExp?: (kind: 'gold' | 'essence' | 'reroll') => void;
  onClaimAct1OverflowExp?: () => void;
}> = ({ state, onClose, onPromoteRank, onConvertOverflowExp, onClaimAct1OverflowExp }) => {
  const [showVaultedAct1Mats, setShowVaultedAct1Mats] = useState(false);
  const maxRankIdx = getMaxRankIndex(state);
  const maxHeroLv = getMaxHeroLevel(state);
  const terraUnlocked = hasTerravoraUnlocked(state);
  const rankIdx = Math.min(state.rankIndex, maxRankIdx);
  const currentRank = RANK_TIERS[rankIdx];
  const isMaxRank = rankIdx >= maxRankIdx;
  const nextRank = !isMaxRank ? RANK_TIERS[rankIdx + 1] : null;
  const promoCost = !isMaxRank ? getRankPromotionCost(rankIdx, maxRankIdx) : null;

  const matInfo = promoCost ? PELAGOS_PROMO_MATERIALS[promoCost.materialKey] : null;
  const haveMat = promoCost ? state.materials[promoCost.materialKey] ?? 0 : 0;
  const haveGold = state.gold;
  const atLevelCap = state.level >= currentRank.cap;
  const canAfford =
    Boolean(promoCost) &&
    atLevelCap &&
    haveGold >= (promoCost?.gold ?? 0) &&
    haveMat >= (promoCost?.materialCount ?? 0);
  const bankedOverflow = state.overflowExp ?? 0;
  const exchangeOptions = terraUnlocked ? OVERFLOW_ACT2_EXCHANGE_OPTIONS : OVERFLOW_EXCHANGE_OPTIONS;
  const exchangeStep = terraUnlocked ? OVERFLOW_ACT2_EXP_STEP : OVERFLOW_EXP_STEP;
  const canClaimCarryover =
    terraUnlocked && bankedOverflow > 0 && state.level < 35 && currentRank.cap > state.level;

  return (
    <ModalWrapper title={terraUnlocked ? 'Terravora Rank Promotion' : 'Pelagos Rank Promotion'} onClose={onClose}>
      <div className="space-y-3">
        <div className="rounded-2xl bg-[#131722] border border-slate-700 p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold text-lg border border-black/40 shrink-0"
              style={{ backgroundColor: currentRank.badgeColor }}
            >
              ⚔
            </div>
            <div>
              <div className="text-[11px] font-bold text-slate-400">Current Rank</div>
              <div className="text-sm font-extrabold font-pixel text-white">
                {currentRank.name}
              </div>
              <div className="text-[11px] font-mono-num text-amber-300 mt-0.5">
                Lv.{state.level} / {currentRank.cap} Cap · ×{currentRank.bonusMult.toFixed(2)} Stats
              </div>
            </div>
          </div>
          {nextRank && (
            <div className="text-right">
              <div className="text-[10px] font-bold text-slate-400">Next Rank</div>
              <div className="text-xs font-extrabold font-pixel text-violet-300">
                {nextRank.name}
              </div>
              <div className="text-[11px] font-mono-num text-emerald-300">
                Cap Lv.{nextRank.cap} · ×{nextRank.bonusMult.toFixed(2)}
              </div>
            </div>
          )}
        </div>

        {/* Promotion Materials Stock */}
        <div className="rounded-xl bg-[#131722] border border-slate-800 p-3 space-y-2.5">
          <div className="text-[11px] font-extrabold font-pixel text-slate-300">
            Awakening Materials (Cap Lv.{maxHeroLv})
          </div>
          {terraUnlocked && (
            <div className="space-y-1.5">
              <div className="text-[10px] font-extrabold font-pixel text-amber-300 uppercase tracking-wide">
                Terravora
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {(['ochreShard', 'ironrootAmber', 'slagQuartz', 'basaltCore', 'sunforgeRelic'] as const).map((key) => {
                  const info = PELAGOS_PROMO_MATERIALS[key];
                  const count = state.materials[key] ?? 0;
                  return (
                    <div
                      key={key}
                      className="p-1.5 rounded-xl bg-[#0F131D] border border-amber-500/25 flex flex-col items-center text-center gap-0.5"
                    >
                      <ResourceSprite kind={key} size={22} />
                      <div className={`text-[9px] font-extrabold ${info.colorClass} leading-tight`}>
                        {info.name}
                      </div>
                      <div className="text-[11px] font-extrabold font-mono-num text-white">{count}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          {(!terraUnlocked || showVaultedAct1Mats) && (
            <div className="space-y-1.5">
              {terraUnlocked && (
                <div className="text-[10px] font-extrabold font-pixel text-sky-300 uppercase tracking-wide">
                  Pelagos Materials
                </div>
              )}
              <div className="grid grid-cols-3 gap-2">
                {(['seaGlass', 'coralAmber', 'abyssalPearl'] as const).map((key) => {
                  const info = PELAGOS_PROMO_MATERIALS[key];
                  const count = state.materials[key] ?? 0;
                  return (
                    <div
                      key={key}
                      className="p-2 rounded-xl bg-[#0F131D] border border-slate-800 flex flex-col items-center text-center gap-1"
                    >
                      <ResourceSprite kind={key} size={24} />
                      <div className={`text-[10px] font-extrabold ${info.colorClass} leading-tight`}>
                        {info.name}
                      </div>
                      <div className="text-[9px] text-slate-400">{info.tierRange}</div>
                      <div className="text-xs font-extrabold font-mono-num text-white">{count}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          {terraUnlocked && (
            <button
              type="button"
              onClick={() => setShowVaultedAct1Mats((v) => !v)}
              className="w-full px-2.5 py-1.5 rounded-lg bg-[#0D1119] hover:bg-[#141B29] border border-slate-800 text-[10px] font-bold text-slate-400 hover:text-slate-200 flex items-center justify-between"
            >
              <span>Vaulted · Pelagos Promotion Materials (3)</span>
              {showVaultedAct1Mats ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>

        {/* Pelagos Overflow Head-Start Claim (capped at Lv.35) */}
        {terraUnlocked && bankedOverflow > 0 && state.level < 35 && onClaimAct1OverflowExp && (
          <div className="rounded-2xl bg-emerald-950/30 border border-emerald-500/40 p-3 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[11px] font-extrabold font-pixel text-emerald-300">
                Pelagos Overflow Head-Start
              </div>
              <div className="text-[10px] text-slate-300">
                Banked: <span className="font-mono-num font-bold text-white">{formatCompact(bankedOverflow)}</span> EXP · Convert up to Lv.35 (remainder stays banked).
              </div>
            </div>
            <button
              type="button"
              disabled={!canClaimCarryover}
              onClick={onClaimAct1OverflowExp}
              className="pixel-btn shrink-0 px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-400 border border-[#0B0E14] text-[#0B0E14] text-[10px] font-extrabold"
            >
              {currentRank.cap <= state.level ? 'Promote First' : 'Claim to Lv.35'}
            </button>
          </div>
        )}

        {isMaxRank || !promoCost || !nextRank || !matInfo ? (
          <div className="rounded-2xl bg-violet-950/35 border border-violet-500/50 p-4 space-y-3">
            <div className="text-center">
              <div className="text-sm font-extrabold font-pixel text-violet-200">
                {maxHeroLv <= 15 ? 'Prologue Rank Cap (Lv.15)' : `Max Rank (Lv.${maxHeroLv})`}
              </div>
              <div className="text-xs font-mono-num text-violet-300 mt-1">
                {maxHeroLv <= 15
                  ? 'Break the Siege of Valenport for Adept I–III (Lv.15–30)'
                  : `Banked Overflow EXP: ${formatCompact(bankedOverflow)}`}
              </div>
            </div>
            {state.level >= maxHeroLv && onConvertOverflowExp && (
              <div className="space-y-1.5 pt-2 border-t border-violet-500/30">
                <div className="text-[10px] font-bold text-slate-300 text-center">
                  Exchange {formatCompact(exchangeStep)} Overflow EXP
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {exchangeOptions.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={bankedOverflow < opt.expCost}
                      onClick={() => onConvertOverflowExp(opt.id)}
                      className="pixel-btn py-2 px-2 rounded-xl bg-violet-500 hover:bg-violet-400 disabled:bg-slate-800 disabled:text-slate-500 border border-[#0B0E14] text-white text-[10px] font-extrabold"
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-2xl bg-[#131722] border border-slate-700 p-3.5 space-y-3">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-slate-300">Required to Promote</span>
              <span className="text-violet-300 font-mono-num">
                {atLevelCap ? 'Level Cap Ready!' : `Reach Lv.${currentRank.cap} first`}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs font-mono-num">
              <div className="p-2.5 rounded-xl bg-[#0F131D] border border-slate-800 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-amber-300 font-bold">
                  <ResourceSprite kind="gold" size={16} />
                  <span>Gold</span>
                </span>
                <span className={haveGold >= promoCost.gold ? 'text-emerald-300 font-extrabold' : 'text-rose-400 font-extrabold'}>
                  {formatCompact(haveGold)}/{formatCompact(promoCost.gold)}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-[#0F131D] border border-slate-800 flex items-center justify-between">
                <span className={`inline-flex items-center gap-1.5 font-bold ${matInfo.colorClass}`}>
                  <ResourceSprite kind={promoCost.materialKey} size={16} />
                  <span className="truncate">{matInfo.name}</span>
                </span>
                <span className={haveMat >= promoCost.materialCount ? 'text-emerald-300 font-extrabold' : 'text-rose-400 font-extrabold'}>
                  {haveMat}/{promoCost.materialCount}
                </span>
              </div>
            </div>

            <div className="text-[11px] text-slate-400">
              Farm {matInfo.name}: <span className="text-slate-200">{matInfo.sourceHint}</span>
            </div>

            <button
              type="button"
              disabled={!canAfford}
              onClick={onPromoteRank}
              className="pixel-btn w-full py-2.5 px-3 rounded-xl bg-violet-500 hover:bg-violet-400 disabled:bg-slate-800 disabled:text-slate-500 border-2 border-[#0B0E14] text-white text-xs font-extrabold flex items-center justify-center gap-2"
            >
              <ArrowUp className="w-4 h-4" />
              <span>
                {!atLevelCap
                  ? `Reach Lv.${currentRank.cap} to Promote`
                  : `Promote to ${nextRank.name}`}
              </span>
            </button>
          </div>
        )}
      </div>
    </ModalWrapper>
  );
};

export const PowerBreakdownModal: React.FC<{
  stats: ComputedStats;
  state: GameState;
  onClose: () => void;
  onOpenFullStats: () => void;
  onJumpSource?: (categoryId: PowerBreakdownCategory['id']) => void;
}> = ({ stats, state, onClose, onOpenFullStats, onJumpSource }) => {
  const categories = stats.powerBreakdown ?? [];
  const terraUnlocked = hasTerravoraUnlocked(state);
  const prologueDone = isPrologueCleared(state);
  const actTargetLabel = terraUnlocked
    ? 'Terravora Target: 350K Boss · 500K Cap'
    : prologueDone
    ? 'Pelagos Target: 36K Coastal Finale · 48K Cap'
    : 'Valenport Target: 2.8K Boss · 3.5K Cap';

  const actionLabelFor: Partial<Record<PowerBreakdownCategory['id'], string>> = {
    base: 'Rank',
    gear: 'Armory',
    skills: 'Skills',
    familiar: 'Familiar',
    blessings: 'Sanctuary',
    army: 'Garrison',
    relics: 'Relics',
  };

  return (
    <ModalWrapper title="Hero Power Breakdown" onClose={onClose} wide>
      <div className="flex flex-col gap-3">
        {/* Summary Banner */}
        <div className="rounded-xl bg-[#0F141F] border border-amber-400/40 p-3 flex flex-col gap-2">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Total Combat Power
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                <SwordStaffCrestIcon size={18} />
                <span className="text-xl font-extrabold font-mono-num text-amber-300">
                  {stats.combatPower.toLocaleString()}
                </span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] font-bold text-sky-300">{actTargetLabel}</div>
              <div className="text-[11px] font-mono-num text-slate-300 mt-0.5">
                ATK {formatCompact(stats.atk)} · DEF {formatCompact(stats.def)} · HP{' '}
                {formatCompact(stats.maxHp)} · SPD {stats.spd}
              </div>
            </div>
          </div>
        </div>

        {/* Category Breakdown Rows */}
        <div className="flex flex-col gap-1.5">
          {categories.map((cat) => {
            const actionLabel = actionLabelFor[cat.id];
            return (
              <div
                key={cat.id}
                className="rounded-xl bg-[#111723] border border-slate-800 px-3 py-2 flex flex-col gap-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-white truncate">
                      {cat.label}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate">{cat.summary}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="text-right font-mono-num">
                      <div className="text-xs font-extrabold text-amber-300">
                        +{formatCompact(cat.cp)}
                      </div>
                      <div className="text-[10px] font-bold text-slate-400">{cat.sharePct}%</div>
                    </div>
                    {onJumpSource && actionLabel && (
                      <button
                        type="button"
                        onClick={() => onJumpSource(cat.id)}
                        className="px-2 py-1 rounded-lg bg-[#1A2233] hover:bg-[#232E45] border border-slate-700 text-[10px] font-bold text-slate-200 whitespace-nowrap transition"
                      >
                        {actionLabel}
                      </button>
                    )}
                  </div>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#090C12] overflow-hidden">
                  <div
                    className={`h-full ${cat.accentColor} transition-all duration-200`}
                    style={{ width: `${Math.max(cat.cp > 0 ? 3 : 0, Math.min(100, cat.sharePct))}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="pt-1 flex items-center justify-between gap-2">
          <span className="text-[10px] text-slate-400">
            Progressive attribution across all active stat layers.
          </span>
          <button
            type="button"
            onClick={onOpenFullStats}
            className="pixel-btn px-3 py-1.5 rounded-xl bg-sky-500/90 hover:bg-sky-400 border border-[#0B0E14] text-white text-[11px] font-extrabold whitespace-nowrap"
          >
            Full Attributes &amp; Loot →
          </button>
        </div>
      </div>
    </ModalWrapper>
  );
};

export const RelicsModal: React.FC<{
  state: GameState;
  onClose: () => void;
  onPullRelics: (
    vaultId: 'water' | 'earth',
    count: 1 | 10 | 50,
    options?: { freeDaily?: boolean }
  ) => RelicPullSummary | null;
  onCraftRelicWithDust: (relicId: string) => void;
  onEquipRelicSlot?: (slotIndex: number, relicId: string | null) => void;
  onUpgradeRelicSlot?: (slotIndex: number) => void;
}> = ({
  state,
  onClose,
  onPullRelics,
  onCraftRelicWithDust,
  onEquipRelicSlot,
  onUpgradeRelicSlot,
}) => (
  <ModalWrapper title="Continent Relic Vault" onClose={onClose} wide>
    <RelicVaultPanel
      state={state}
      onPullRelics={onPullRelics}
      onCraftRelicWithDust={onCraftRelicWithDust}
      onEquipRelicSlot={onEquipRelicSlot}
      onUpgradeRelicSlot={onUpgradeRelicSlot}
    />
  </ModalWrapper>
);
