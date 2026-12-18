import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUp,
  Check,
  Crown,
  HelpCircle,
  ListOrdered,
  Lock,
  Plus,
  Repeat,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { GameState } from '../types/game';
import { getTodayDayKey, hasTerravoraUnlocked, isPrologueCleared } from '../data/gameData';
import {
  ALL_RELICS,
  MAX_RELIC_LOADOUT_SLOTS,
  RELIC_BY_ID,
  RELIC_CRAFT_DUST_COST,
  RELIC_GACHA_RATES,
  RELIC_PASSIVE_COLLECTION_MULT,
  RELIC_PITY_EPIC,
  RELIC_PITY_MYTHIC,
  RELIC_PITY_RARE,
  RELIC_PULL_GOLD_BY_VAULT,
  RELIC_SETS,
  RELIC_VAULTS,
  RelicContinentId,
  RelicDef,
  RelicRarity,
  computeRelicAndSetBonuses,
  getMaxRelicSlotLevel,
  getRelicSetById,
  getRelicSlotUnlockLabel,
  getRelicSlotUpgradeCost,
  getRelicStatsAtLevel,
  getSetUnlockProgress,
  getUnlockedRelicSlotCount,
  normalizeRelicLoadoutState,
} from '../data/relicData';
import { formatCompact } from '../utils/format';
import { RELIC_RARITY_STYLE, RelicSprite } from './RelicLogo';
import { ResourceSprite } from './ResourceArt';
import { GachaOddsModal } from './GachaOddsModal';

export interface RelicPullResultItem {
  id: string;
  relic: RelicDef;
  isNew: boolean;
  dustGained: number;
}

export interface RelicPullSummary {
  vaultId: 'water' | 'earth';
  items: RelicPullResultItem[];
  totalDustGained: number;
  newCount: number;
  dupeCount: number;
  bestRarity: RelicRarity;
}

interface RelicVaultPanelProps {
  state: GameState;
  onPullRelics: (
    vaultId: 'water' | 'earth',
    count: 1 | 10 | 50,
    options?: { freeDaily?: boolean }
  ) => RelicPullSummary | null;
  onCraftRelicWithDust: (relicId: string) => void;
  onEquipRelicSlot?: (slotIndex: number, relicId: string | null) => void;
  onUpgradeRelicSlot?: (slotIndex: number) => void;
}

const RARITY_RANK: Record<RelicRarity, number> = {
  common: 1,
  uncommon: 2,
  rare: 3,
  epic: 4,
  legendary: 5,
  mythic: 6,
};

function formatStatBadges(stats: Partial<Record<string, number>>): string[] {
  const map: Array<[string, string]> = [
    ['atkPct', 'ATK'],
    ['defPct', 'DEF'],
    ['hpPct', 'HP'],
    ['critRate', 'Crit'],
    ['critDmg', 'Crit DMG'],
    ['skillDmg', 'Skill DMG'],
    ['goldPct', 'Gold'],
    ['expPct', 'EXP'],
    ['defPen', 'Pen'],
    ['dmgRed', 'DMG Red'],
    ['lifesteal', 'Leech'],
    ['lightGain', 'Light'],
  ];
  const out: string[] = [];
  for (const [key, label] of map) {
    const val = stats[key];
    if (typeof val === 'number' && val > 0) {
      out.push(`+${Number(val.toFixed(1))}% ${label}`);
    }
  }
  return out;
}

export const RelicVaultPanel: React.FC<RelicVaultPanelProps> = ({
  state,
  onPullRelics,
  onCraftRelicWithDust,
  onEquipRelicSlot,
  onUpgradeRelicSlot,
}) => {
  const prologueCleared = isPrologueCleared(state);
  const terraUnlocked = hasTerravoraUnlocked(state);
  const todayKey = getTodayDayKey();
  const canFreeDaily = prologueCleared && state.dailyFreeRelicDay !== todayKey;

  const [selectedVault, setSelectedVault] = useState<'water' | 'earth'>(() =>
    state.currentContinentId === 'earth' && terraUnlocked ? 'earth' : 'water'
  );
  const [viewMode, setViewMode] = useState<'sets' | 'grid'>('sets');
  const [rarityFilter, setRarityFilter] = useState<'all' | RelicRarity>('all');
  const [showRates, setShowRates] = useState(false);
  const [showOddsModal, setShowOddsModal] = useState(false);
  const [showAllBonuses, setShowAllBonuses] = useState(false);
  const [pickingSlotIndex, setPickingSlotIndex] = useState<number | null>(null);
  const [inspectedRelic, setInspectedRelic] = useState<RelicDef | null>(null);
  const [pullSummary, setPullSummary] = useState<RelicPullSummary | null>(null);
  const [autoRoll, setAutoRoll] = useState(false);

  const pullRef = useRef(onPullRelics);
  pullRef.current = onPullRelics;

  const isVaultPlayable =
    prologueCleared && (selectedVault === 'water' || (selectedVault === 'earth' && terraUnlocked));

  useEffect(() => {
    if (!autoRoll || !isVaultPlayable) {
      if (autoRoll && !isVaultPlayable) setAutoRoll(false);
      return;
    }
    const timer = window.setInterval(() => {
      const res = pullRef.current(selectedVault, 10);
      if (!res) {
        setAutoRoll(false);
        return;
      }
      setPullSummary(res);
    }, 520);
    return () => window.clearInterval(timer);
  }, [autoRoll, isVaultPlayable, selectedVault]);

  const loadout = useMemo(() => normalizeRelicLoadoutState(state), [state]);
  const unlockedSlots = getUnlockedRelicSlotCount(state);
  const maxSlotLevel = getMaxRelicSlotLevel(state);

  const equippedSlotByRelic = useMemo(() => {
    const map = new Map<string, number>();
    loadout.equippedRelics.forEach((id, idx) => {
      if (id && idx < unlockedSlots) map.set(id, idx);
    });
    return map;
  }, [loadout.equippedRelics, unlockedSlots]);

  const equippedIdsSet = useMemo(() => new Set(equippedSlotByRelic.keys()), [equippedSlotByRelic]);

  const globalBonuses = useMemo(
    () => computeRelicAndSetBonuses(loadout.relics, loadout),
    [loadout]
  );

  const relicDust = state.relicDust ?? 0;
  const fortuneKeys = state.fortuneKeys ?? 0;
  const pityRare = state.relicPityRare ?? 0;
  const pityEpic = state.relicPityEpic ?? 0;
  const pityMythic = state.relicPityMythic ?? 0;

  const vaultCosts = RELIC_PULL_GOLD_BY_VAULT[selectedVault];
  const canPull1 = fortuneKeys >= 1 || state.gold >= vaultCosts.x1;
  const canPull10 = fortuneKeys >= 10 || state.gold >= vaultCosts.x10;
  const canPull50 = state.gold >= vaultCosts.x50;

  const playableVaults = RELIC_VAULTS.filter((v) => v.implemented);
  const futureVaults = RELIC_VAULTS.filter((v) => !v.implemented);

  const vaultRelics = useMemo(
    () =>
      ALL_RELICS.filter((r) => r.continentId === selectedVault).sort(
        (a, b) => RARITY_RANK[b.rarity] - RARITY_RANK[a.rarity]
      ),
    [selectedVault]
  );

  const ownedRelicsSorted = useMemo(
    () =>
      ALL_RELICS.filter((r) => (loadout.relics[r.id] ?? 0) > 0).sort((a, b) => {
        const eqA = equippedSlotByRelic.has(a.id) ? 1 : 0;
        const eqB = equippedSlotByRelic.has(b.id) ? 1 : 0;
        if (eqA !== eqB) return eqA - eqB; // unequipped first when picking for a slot
        return RARITY_RANK[b.rarity] - RARITY_RANK[a.rarity];
      }),
    [loadout.relics, equippedSlotByRelic]
  );

  const vaultSets = useMemo(
    () => RELIC_SETS.filter((s) => s.continentId === selectedVault),
    [selectedVault]
  );

  const vaultUnlockedCount = vaultRelics.filter((r) => (loadout.relics[r.id] ?? 0) > 0).length;

  const filteredGridRelics = useMemo(() => {
    if (rarityFilter === 'all') return vaultRelics;
    return vaultRelics.filter((r) => r.rarity === rarityFilter);
  }, [vaultRelics, rarityFilter]);

  const handlePull = (count: 1 | 10 | 50, freeDaily = false) => {
    if (!isVaultPlayable) return;
    const res = onPullRelics(selectedVault, count, { freeDaily });
    if (res) {
      setPullSummary(res);
    }
  };

  const displayPullCards = useMemo(() => {
    if (!pullSummary) return [];
    const sorted = [...pullSummary.items].sort((a, b) => {
      const rDiff = RARITY_RANK[b.relic.rarity] - RARITY_RANK[a.relic.rarity];
      if (rDiff !== 0) return rDiff;
      if (a.isNew !== b.isNew) return a.isNew ? -1 : 1;
      return 0;
    });
    if (sorted.length <= 12) return sorted.map((it) => ({ ...it, batchCount: 1 }));
    const grouped = new Map<
      string,
      RelicPullResultItem & { batchCount: number; totalDust: number; anyNew: boolean }
    >();
    for (const item of sorted) {
      const prev = grouped.get(item.relic.id);
      if (!prev) {
        grouped.set(item.relic.id, {
          ...item,
          batchCount: 1,
          totalDust: item.dustGained,
          anyNew: item.isNew,
        });
      } else {
        prev.batchCount += 1;
        prev.totalDust += item.dustGained;
        prev.anyNew = prev.anyNew || item.isNew;
      }
    }
    return Array.from(grouped.values()).map((g) => ({
      id: g.id,
      relic: g.relic,
      isNew: g.anyNew,
      dustGained: g.totalDust,
      batchCount: g.batchCount,
    }));
  }, [pullSummary]);

  const activeStatSummaryParts = [
    globalBonuses.atkPct > 0 ? `+${globalBonuses.atkPct}% ATK` : null,
    globalBonuses.defPct > 0 ? `+${globalBonuses.defPct}% DEF` : null,
    globalBonuses.hpPct > 0 ? `+${globalBonuses.hpPct}% HP` : null,
    globalBonuses.critRate > 0 ? `+${globalBonuses.critRate}% Crit` : null,
    globalBonuses.critDmg > 0 ? `+${globalBonuses.critDmg}% Crit DMG` : null,
    globalBonuses.skillDmg > 0 ? `+${globalBonuses.skillDmg}% Skill` : null,
    globalBonuses.goldPct > 0 ? `+${globalBonuses.goldPct}% Gold` : null,
    globalBonuses.expPct > 0 ? `+${globalBonuses.expPct}% EXP` : null,
    globalBonuses.defPen > 0 ? `+${globalBonuses.defPen}% Pen` : null,
    globalBonuses.dmgRed > 0 ? `+${globalBonuses.dmgRed}% Red` : null,
    globalBonuses.lifesteal > 0 ? `+${globalBonuses.lifesteal}% Leech` : null,
    globalBonuses.lightGain > 0 ? `+${globalBonuses.lightGain}% Light` : null,
  ].filter(Boolean) as string[];

  const shownStatParts = showAllBonuses
    ? activeStatSummaryParts
    : activeStatSummaryParts.slice(0, 6);

  const nextResonanceTarget = Math.min(maxSlotLevel, loadout.resonanceLevel + 1);
  const slotsAtNextResonance = Array.from({ length: unlockedSlots }, (_, i) =>
    loadout.relicSlotLevels[i] >= nextResonanceTarget ? 1 : 0
  ).reduce<number>((s, n) => s + n, 0);

  return (
    <div className="flex flex-col gap-3">
      {/* Vault Switcher & Currency Strip */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5 flex-wrap">
          {playableVaults
            .filter((v) => v.continentId === 'water' || terraUnlocked)
            .map((vault) => {
              const cId = vault.continentId as 'water' | 'earth';
              const active = selectedVault === cId;
              const locked = !prologueCleared || (cId === 'earth' && !terraUnlocked);
              return (
                <button
                  key={cId}
                  type="button"
                  onClick={() => {
                    setAutoRoll(false);
                    setSelectedVault(cId);
                    setInspectedRelic(null);
                  }}
                  className={`px-3 py-1.5 rounded-xl border text-[11px] font-extrabold whitespace-nowrap inline-flex items-center gap-1.5 transition ${
                    active
                      ? 'bg-[#B9D86A] border-[#0B0E14] text-[#0B0E14]'
                      : locked
                      ? 'bg-[#121622] border-slate-800 text-slate-400 hover:text-slate-200'
                      : 'bg-[#1B202C] border-slate-700 text-slate-200 hover:border-slate-500'
                  }`}
                >
                  {locked && <Lock className="w-3 h-3 shrink-0" />}
                  <span>{vault.name}</span>
                </button>
              );
            })}
        </div>

        <div className="flex items-center gap-2 text-[11px] font-mono-num font-bold">
          <span className="px-2 py-1 rounded-lg bg-[#0F131E] border border-slate-700 text-amber-300 inline-flex items-center gap-1">
            <ResourceSprite kind="fortuneKeys" size={12} />
            <span>{fortuneKeys} Keys</span>
          </span>
          <span className="px-2 py-1 rounded-lg bg-[#0F131E] border border-slate-700 text-amber-200 inline-flex items-center gap-1">
            <ResourceSprite kind="relicDust" size={14} />
            <span>{formatCompact(relicDust)} Dust</span>
          </span>
        </div>
      </div>

      {/* ZONE 1: ACTIVE RELIC LOADOUT & RESONANCE */}
      <div className="rounded-2xl bg-[#141925] border-2 border-[#0B0E14] p-3 flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <Crown className="w-4 h-4 text-amber-300 shrink-0" />
            <div>
              <div className="text-xs font-extrabold font-pixel text-white flex items-center gap-2 flex-wrap">
                <span>Active Relic Loadout</span>
                <span className="px-1.5 py-0.5 rounded bg-cyan-950/80 border border-cyan-500/50 text-cyan-200 text-[10px] font-mono-num">
                  Resonance Lv.{loadout.resonanceLevel}/{maxSlotLevel}
                </span>
              </div>
              <div className="text-[10px] text-slate-400">
                Slotted relics give <span className="text-emerald-300 font-bold">100%</span> stats +
                active Set bonuses · Unslotted give{' '}
                <span className="text-sky-300 font-bold">
                  {Math.round(RELIC_PASSIVE_COLLECTION_MULT * 100)}%
                </span>{' '}
                at Resonance Lv.{loadout.resonanceLevel}
                {loadout.resonanceLevel < maxSlotLevel && unlockedSlots > 0
                  ? ` (${slotsAtNextResonance}/${unlockedSlots} slots Lv.${nextResonanceTarget})`
                  : ''}
              </div>
            </div>
          </div>

          <div className="text-[10px] font-mono-num font-bold text-slate-300">
            Owned {globalBonuses.unlockedRelics}/{ALL_RELICS.length} · Sets{' '}
            {globalBonuses.activeSetBonuses}
          </div>
        </div>

        {/* 5 Loadout Slots Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {Array.from({ length: MAX_RELIC_LOADOUT_SLOTS }, (_, slotIdx) => {
            const isUnlocked = slotIdx < unlockedSlots;
            const slotLv = loadout.relicSlotLevels[slotIdx] ?? 1;
            const relicId = isUnlocked ? loadout.equippedRelics[slotIdx] : null;
            const equippedRelic = relicId ? RELIC_BY_ID[relicId] : undefined;
            const style = equippedRelic ? RELIC_RARITY_STYLE[equippedRelic.rarity] : null;
            const upgCost = getRelicSlotUpgradeCost(slotLv);
            const atSlotCap = slotLv >= maxSlotLevel;
            const canUpgradeSlot =
              isUnlocked &&
              !atSlotCap &&
              Boolean(upgCost) &&
              relicDust >= (upgCost?.dust ?? Infinity) &&
              state.gold >= (upgCost?.gold ?? Infinity);

            if (!isUnlocked) {
              return (
                <div
                  key={slotIdx}
                  className="rounded-xl bg-[#0D111A]/85 border border-slate-800 p-2 flex flex-col items-center justify-center text-center min-h-[112px] opacity-75"
                >
                  <Lock className="w-4 h-4 text-slate-500 mb-1" />
                  <div className="text-[10px] font-bold text-slate-400">Slot {slotIdx + 1}</div>
                  <div className="text-[9px] text-slate-500 mt-0.5 leading-tight">
                    {getRelicSlotUnlockLabel(slotIdx)}
                  </div>
                </div>
              );
            }

            return (
              <div
                key={slotIdx}
                className={`rounded-xl p-2 border-2 flex flex-col justify-between gap-1.5 min-h-[112px] transition ${
                  equippedRelic && style
                    ? `${style.bgTop} ${style.borderClass}`
                    : 'bg-[#0F141F] border-dashed border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-1 text-[9px] font-mono-num font-extrabold">
                  <span className="text-slate-300">Slot {slotIdx + 1}</span>
                  <span className="px-1 py-0.5 rounded bg-[#0B0E14] text-amber-300 border border-slate-700">
                    Lv.{slotLv}/{maxSlotLevel}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setPickingSlotIndex(slotIdx)}
                  className="flex flex-col items-center justify-center gap-1 py-0.5 rounded-lg hover:bg-white/5 transition text-center flex-1"
                  title={
                    equippedRelic
                      ? `${equippedRelic.name} · Click to swap or unequip`
                      : `Equip a relic into Slot ${slotIdx + 1}`
                  }
                >
                  {equippedRelic ? (
                    <>
                      <RelicSprite relicId={equippedRelic.id} size={32} />
                      <div className="text-[10px] font-extrabold text-white leading-tight line-clamp-1 w-full">
                        {equippedRelic.name}
                      </div>
                      <span className="text-[9px] font-bold text-emerald-300">100% Active</span>
                    </>
                  ) : (
                    <>
                      <div className="w-8 h-8 rounded-lg bg-[#161D2C] border border-slate-700 flex items-center justify-center text-slate-400">
                        <Plus className="w-4 h-4" />
                      </div>
                      <div className="text-[10px] font-bold text-slate-400">Equip Relic</div>
                    </>
                  )}
                </button>

                {onUpgradeRelicSlot && (
                  <button
                    type="button"
                    disabled={!canUpgradeSlot}
                    onClick={() => onUpgradeRelicSlot(slotIdx)}
                    className={`w-full py-1 px-1.5 rounded-lg text-[9px] font-mono-num font-extrabold flex items-center justify-center gap-1 border border-[#0B0E14] transition ${
                      atSlotCap
                        ? 'bg-[#0B0E14]/70 text-emerald-300 border-emerald-500/30'
                        : canUpgradeSlot
                        ? 'bg-emerald-400 hover:brightness-105 text-[#0B0E14]'
                        : 'bg-[#192030] text-slate-500 opacity-75'
                    }`}
                  >
                    {atSlotCap ? (
                      <>
                        <ShieldCheck className="w-3 h-3" />
                        <span>CAP Lv.{maxSlotLevel}</span>
                      </>
                    ) : upgCost ? (
                      <>
                        <ArrowUp className="w-2.5 h-2.5" />
                        <span>
                          {upgCost.dust}D·{formatCompact(upgCost.gold)}G
                        </span>
                      </>
                    ) : null}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Active Combined Bonus Strip */}
        <div className="pt-1 border-t border-slate-800/90 flex items-center justify-between gap-2 flex-wrap">
          {activeStatSummaryParts.length > 0 ? (
            <div className="flex items-center gap-1.5 flex-wrap">
              {shownStatParts.map((part) => (
                <span
                  key={part}
                  className="px-1.5 py-0.5 rounded bg-[#0D111A] border border-slate-700/80 text-[10px] font-mono-num font-bold text-amber-200"
                >
                  {part}
                </span>
              ))}
              {activeStatSummaryParts.length > 6 && (
                <button
                  type="button"
                  onClick={() => setShowAllBonuses((v) => !v)}
                  className="text-[10px] font-bold text-sky-300 hover:underline px-1"
                >
                  {showAllBonuses ? 'Less' : `+${activeStatSummaryParts.length - 6} more`}
                </button>
              )}
            </div>
          ) : (
            <span className="text-[10px] text-slate-400">
              Summon and equip relics below to gain active combat &amp; set bonuses.
            </span>
          )}
        </div>
      </div>

      {/* ZONE 2: COMPACT SUMMON BAR */}
      <div className="rounded-2xl bg-[#151A27] border-2 border-[#0B0E14] p-3 flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="text-xs font-extrabold font-pixel text-amber-200">
            {selectedVault === 'earth' ? 'Terravora Titan Vault' : 'Pelagos Harbor Vault'}
          </div>
          <div className="flex items-center gap-2 flex-wrap text-[10px] font-mono-num text-slate-300">
            <span>
              Pity: Epic {pityEpic}/{RELIC_PITY_EPIC} · Mythic {pityMythic}/{RELIC_PITY_MYTHIC}
            </span>
            <button
              type="button"
              onClick={() => setShowRates((v) => !v)}
              className="inline-flex items-center gap-1 text-slate-300 hover:text-white font-sans font-bold"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>{showRates ? 'Hide Summary' : 'Rates Summary'}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowOddsModal(true)}
              className="px-2 py-1 rounded-lg bg-[#0B0E14]/85 border border-sky-400/50 hover:border-sky-300 text-sky-200 font-sans font-extrabold inline-flex items-center gap-1 transition"
            >
              <ListOrdered className="w-3.5 h-3.5" />
              <span>Odds List</span>
            </button>
          </div>
        </div>

        {showRates && (
          <div className="rounded-xl bg-[#0D111A] border border-slate-800 p-2.5 text-[10px] text-slate-300 flex flex-col gap-1.5">
            <div className="flex flex-wrap gap-1.5 font-mono-num">
              {(Object.entries(RELIC_GACHA_RATES) as Array<[RelicRarity, number]>).map(
                ([rarity, pct]) => (
                  <span
                    key={rarity}
                    className={`px-1.5 py-0.5 rounded bg-[#141A28] border border-slate-700 font-bold ${
                      RELIC_RARITY_STYLE[rarity].textClass
                    }`}
                  >
                    {RELIC_RARITY_STYLE[rarity].label} {pct}%
                  </span>
                )
              )}
            </div>
            <div className="text-slate-400">
              Duplicates automatically melt into Relic Dust used to upgrade Loadout Slots or forge
              missing Relics. Rare pity every {RELIC_PITY_RARE} pulls.
            </div>
          </div>
        )}

        {isVaultPlayable ? (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            <button
              type="button"
              disabled={!canFreeDaily}
              onClick={() => handlePull(1, true)}
              className="pixel-btn py-2 px-2 rounded-xl bg-emerald-400 border-2 border-[#0B0E14] text-[#0B0E14] text-[11px] font-extrabold flex items-center justify-center gap-1 disabled:opacity-40"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{canFreeDaily ? 'Daily Free' : 'Claimed'}</span>
            </button>

            <button
              type="button"
              disabled={!canPull1}
              onClick={() => handlePull(1)}
              className="pixel-btn py-2 px-2 rounded-xl bg-slate-100 border-2 border-[#0B0E14] text-[#0B0E14] text-[11px] font-extrabold flex items-center justify-center gap-1 disabled:opacity-40"
            >
              <span>×1</span>
              <span className="px-1.5 py-0.5 rounded bg-[#0B0E14] text-amber-300 text-[10px] font-mono-num">
                {fortuneKeys >= 1 ? '1 Key' : `${formatCompact(vaultCosts.x1)}G`}
              </span>
            </button>

            <button
              type="button"
              disabled={!canPull10}
              onClick={() => handlePull(10)}
              className="pixel-btn py-2 px-2 rounded-xl bg-amber-400 border-2 border-[#0B0E14] text-[#0B0E14] text-[11px] font-extrabold flex items-center justify-center gap-1 disabled:opacity-40"
            >
              <span>×10</span>
              <span className="px-1.5 py-0.5 rounded bg-[#0B0E14] text-amber-300 text-[10px] font-mono-num">
                {fortuneKeys >= 10 ? '10 Keys' : `${formatCompact(vaultCosts.x10)}G`}
              </span>
            </button>

            <button
              type="button"
              disabled={!canPull50}
              onClick={() => handlePull(50)}
              className="pixel-btn py-2 px-2 rounded-xl bg-rose-500 border-2 border-[#0B0E14] text-white text-[11px] font-extrabold flex items-center justify-center gap-1 disabled:opacity-40"
            >
              <span>×50</span>
              <span className="px-1.5 py-0.5 rounded bg-[#0B0E14] text-amber-200 text-[10px] font-mono-num">
                {formatCompact(vaultCosts.x50)}G
              </span>
            </button>

            <button
              type="button"
              disabled={!canPull10 && !autoRoll}
              onClick={() => setAutoRoll((v) => !v)}
              className={`col-span-2 sm:col-span-1 pixel-btn py-2 px-2 rounded-xl border-2 border-[#0B0E14] text-[11px] font-extrabold flex items-center justify-center gap-1 ${
                autoRoll
                  ? 'bg-rose-600 text-white'
                  : 'bg-[#B9D86A] text-[#0B0E14] disabled:opacity-40'
              }`}
            >
              <Repeat className={`w-3.5 h-3.5 ${autoRoll ? 'animate-spin' : ''}`} />
              <span>{autoRoll ? 'Stop' : 'Auto ×10'}</span>
            </button>
          </div>
        ) : (
          <div className="rounded-xl bg-[#0D111A] border border-slate-800 p-3 flex items-center justify-center gap-2 text-xs text-slate-400">
            <Lock className="w-4 h-4 text-amber-400" />
            <span>
              {!prologueCleared
                ? 'Break the Siege of Valenport to open the Relic Vault.'
                : 'Shatter the eastern storm-wall to summon Terravora Relics.'}
            </span>
          </div>
        )}
      </div>

      {/* ZONE 3: SETS & COLLECTION BROWSER */}
      <div className="rounded-2xl bg-[#181D2B] border-2 border-[#0B0E14] p-3 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setViewMode('sets')}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-extrabold transition ${
                viewMode === 'sets'
                  ? 'bg-amber-400 text-[#0B0E14]'
                  : 'bg-[#0F131E] text-slate-300 border border-slate-700'
              }`}
            >
              Relic Sets ({vaultSets.length})
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-extrabold transition ${
                viewMode === 'grid'
                  ? 'bg-amber-400 text-[#0B0E14]'
                  : 'bg-[#0F131E] text-slate-300 border border-slate-700'
              }`}
            >
              Collection ({vaultUnlockedCount}/{vaultRelics.length})
            </button>
          </div>

          {viewMode === 'grid' && (
            <div className="flex items-center gap-1 overflow-x-auto">
              {(
                ['all', 'mythic', 'legendary', 'epic', 'rare', 'uncommon', 'common'] as const
              ).map((rf) => (
                <button
                  key={rf}
                  type="button"
                  onClick={() => setRarityFilter(rf)}
                  className={`px-2 py-1 rounded-md text-[10px] font-bold whitespace-nowrap ${
                    rarityFilter === rf
                      ? 'bg-sky-500 text-white'
                      : 'bg-[#0E121C] text-slate-400 border border-slate-800'
                  }`}
                >
                  {rf === 'all' ? 'All' : RELIC_RARITY_STYLE[rf].label}
                </button>
              ))}
            </div>
          )}
        </div>

        {viewMode === 'sets' ? (
          <div className="flex flex-col gap-2.5">
            {vaultSets.map((setDef) => {
              const setRelics = ALL_RELICS.filter((r) => r.setId === setDef.id).sort(
                (a, b) => RARITY_RANK[a.rarity] - RARITY_RANK[b.rarity]
              );
              const progress = getSetUnlockProgress(setDef, loadout.relics, equippedIdsSet);
              const activeTier = progress.activeTiers[0] ?? null;

              return (
                <div
                  key={setDef.id}
                  className="rounded-xl bg-[#101420] border border-slate-800 p-2.5 flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div>
                      <div className="text-xs font-extrabold text-amber-200 flex items-center gap-2">
                        <span>{setDef.name}</span>
                        <span className="text-[10px] font-mono-num px-1.5 py-0.5 rounded bg-[#182032] text-slate-200">
                          Equipped {progress.equippedCount}/{progress.members.length}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400">{setDef.theme}</div>
                    </div>

                    <div className="flex items-center gap-1.5 flex-wrap">
                      {setDef.tiers.map((tier) => {
                        const isActive = activeTier?.requiredCount === tier.requiredCount;
                        return (
                          <span
                            key={tier.requiredCount}
                            className={`px-2 py-0.5 rounded border text-[9px] font-mono-num font-bold ${
                              isActive
                                ? 'bg-emerald-950/80 border-emerald-400 text-emerald-200'
                                : 'bg-[#0A0D14] border-slate-800 text-slate-400'
                            }`}
                          >
                            {tier.requiredCount}pc: {tier.label}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-5 gap-1.5">
                    {setRelics.map((rel) => {
                      const owned = (loadout.relics[rel.id] ?? 0) > 0;
                      const slotIdx = equippedSlotByRelic.get(rel.id);
                      const isEquipped = slotIdx !== undefined;
                      const style = RELIC_RARITY_STYLE[rel.rarity];

                      return (
                        <button
                          key={rel.id}
                          type="button"
                          onClick={() => setInspectedRelic(rel)}
                          className={`rounded-lg p-1.5 border flex flex-col items-center gap-1 text-center transition hover:brightness-110 ${
                            isEquipped
                              ? `${style.bgTop} border-emerald-400 ring-1 ring-emerald-400/50`
                              : owned
                              ? `${style.bgTop} ${style.borderClass}`
                              : 'bg-[#090C12] border-slate-800 opacity-60 hover:opacity-95'
                          }`}
                        >
                          <RelicSprite relicId={rel.id} size={26} />
                          <div className="text-[9px] font-bold text-white leading-tight line-clamp-1 w-full">
                            {rel.name}
                          </div>
                          <div
                            className={`text-[8px] font-mono-num font-extrabold ${
                              isEquipped
                                ? 'text-emerald-300'
                                : owned
                                ? 'text-sky-300'
                                : 'text-slate-500'
                            }`}
                          >
                            {isEquipped
                              ? `Slot ${slotIdx + 1}`
                              : owned
                              ? `20% Lv.${loadout.resonanceLevel}`
                              : style.label}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {filteredGridRelics.map((rel) => {
              const owned = (loadout.relics[rel.id] ?? 0) > 0;
              const slotIdx = equippedSlotByRelic.get(rel.id);
              const isEquipped = slotIdx !== undefined;
              const style = RELIC_RARITY_STYLE[rel.rarity];
              return (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => setInspectedRelic(rel)}
                  className={`rounded-xl p-2 border flex items-center gap-2 text-left transition hover:brightness-110 ${
                    isEquipped
                      ? `${style.bgTop} border-emerald-400`
                      : owned
                      ? `${style.bgTop} ${style.borderClass}`
                      : 'bg-[#0D111A] border-slate-800 opacity-65 hover:opacity-100'
                  }`}
                >
                  <RelicSprite relicId={rel.id} size={28} />
                  <div className="min-w-0 flex-1">
                    <div className="text-[10px] font-extrabold text-white truncate">
                      {rel.name}
                    </div>
                    <div className={`text-[9px] font-bold ${style.textClass}`}>
                      {isEquipped
                        ? `Slotted #${slotIdx + 1}`
                        : owned
                        ? `Owned · 20%`
                        : `${style.label} · Locked`}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* SLOT PICKER MODAL */}
      {pickingSlotIndex !== null && (
        <div
          className="fixed inset-0 z-[75] bg-black/75 flex items-center justify-center p-4"
          onClick={() => setPickingSlotIndex(null)}
        >
          <div
            className="w-full max-w-md max-h-[82vh] rounded-2xl bg-[#161B27] border-2 border-[#0B0E14] p-4 flex flex-col gap-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-sm font-extrabold font-pixel text-amber-200">
                  Loadout Slot {pickingSlotIndex + 1} (Lv.{loadout.relicSlotLevels[pickingSlotIndex] ?? 1})
                </div>
                <div className="text-[10px] text-slate-400">
                  Choose any owned relic to activate at 100% power &amp; Set synergy.
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPickingSlotIndex(null)}
                className="w-8 h-8 rounded-lg bg-[#0B0E14] text-slate-300 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {loadout.equippedRelics[pickingSlotIndex] && onEquipRelicSlot && (
              <button
                type="button"
                onClick={() => {
                  onEquipRelicSlot(pickingSlotIndex, null);
                  setPickingSlotIndex(null);
                }}
                className="w-full py-2 px-3 rounded-xl bg-rose-950/60 hover:bg-rose-900/70 border border-rose-500/50 text-rose-200 text-xs font-extrabold"
              >
                Unequip Current Relic
              </button>
            )}

            <div className="overflow-y-auto flex-1 flex flex-col gap-1.5 pr-1">
              {ownedRelicsSorted.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400">
                  No relics owned yet. Summon relics above or unlock via Fortune Chests!
                </div>
              ) : (
                ownedRelicsSorted.map((rel) => {
                  const style = RELIC_RARITY_STYLE[rel.rarity];
                  const curSlotIdx = equippedSlotByRelic.get(rel.id);
                  const isInThisSlot = curSlotIdx === pickingSlotIndex;
                  const slotLv = loadout.relicSlotLevels[pickingSlotIndex] ?? 1;
                  const statsAtSlot = formatStatBadges(getRelicStatsAtLevel(rel, slotLv));
                  const setDef = getRelicSetById(rel.setId);

                  return (
                    <button
                      key={rel.id}
                      type="button"
                      onClick={() => {
                        onEquipRelicSlot?.(pickingSlotIndex, rel.id);
                        setPickingSlotIndex(null);
                      }}
                      className={`w-full rounded-xl p-2 border flex items-center justify-between gap-2 text-left transition ${
                        isInThisSlot
                          ? 'bg-emerald-950/50 border-emerald-400'
                          : 'bg-[#101521] border-slate-700 hover:border-amber-400'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <RelicSprite relicId={rel.id} size={32} />
                        <div className="min-w-0">
                          <div className="text-xs font-extrabold text-white truncate flex items-center gap-1.5">
                            <span>{rel.name}</span>
                            <span className={`text-[9px] ${style.textClass}`}>{style.label}</span>
                          </div>
                          <div className="text-[10px] text-slate-300 truncate">
                            {statsAtSlot.join(' · ')}
                          </div>
                          {setDef && (
                            <div className="text-[9px] text-slate-400 truncate">
                              Set: {setDef.name}
                            </div>
                          )}
                        </div>
                      </div>

                      <span className="px-2 py-1 rounded-lg bg-[#0B0E14] text-[10px] font-bold shrink-0 text-amber-200">
                        {isInThisSlot
                          ? 'Slotted'
                          : curSlotIdx !== undefined
                          ? `Swap #${curSlotIdx + 1}`
                          : 'Equip'}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* RELIC INSPECTOR MODAL */}
      {inspectedRelic && (() => {
        const owned = (loadout.relics[inspectedRelic.id] ?? 0) > 0;
        const eqSlotIdx = equippedSlotByRelic.get(inspectedRelic.id);
        const isEquipped = eqSlotIdx !== undefined;
        const activeSlotLv = isEquipped ? loadout.relicSlotLevels[eqSlotIdx] ?? 1 : 1;
        const style = RELIC_RARITY_STYLE[inspectedRelic.rarity];
        const craftCost = RELIC_CRAFT_DUST_COST[inspectedRelic.rarity];
        const setDef = getRelicSetById(inspectedRelic.setId);

        const activePreviewBadges = formatStatBadges(
          getRelicStatsAtLevel(inspectedRelic, isEquipped ? activeSlotLv : 1)
        );
        const passiveRaw = getRelicStatsAtLevel(inspectedRelic, loadout.resonanceLevel);
        const passiveScaled: Record<string, number> = {};
        Object.entries(passiveRaw).forEach(([k, v]) => {
          if (typeof v === 'number' && v > 0) {
            passiveScaled[k] = Number((v * RELIC_PASSIVE_COLLECTION_MULT).toFixed(2));
          }
        });
        const passivePreviewBadges = formatStatBadges(passiveScaled);

        return (
          <div
            className="fixed inset-0 z-[76] bg-black/75 flex items-center justify-center p-4"
            onClick={() => setInspectedRelic(null)}
          >
            <div
              className={`w-full max-w-md rounded-2xl bg-[#141925] border-2 ${style.borderClass} p-4 flex flex-col gap-3 shadow-2xl`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <RelicSprite relicId={inspectedRelic.id} size={42} />
                  <div className="min-w-0">
                    <div className="text-sm font-extrabold text-white truncate">
                      {inspectedRelic.name}
                    </div>
                    <div className="text-[11px] font-bold flex items-center gap-2">
                      <span className={style.textClass}>{style.label}</span>
                      {setDef && <span className="text-slate-400">· {setDef.name}</span>}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setInspectedRelic(null)}
                  className="w-8 h-8 rounded-lg bg-[#0B0E14] text-slate-300 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-2 text-xs">
                <div className="rounded-xl bg-[#0D111A] border border-emerald-500/35 p-2.5">
                  <div className="text-[10px] font-extrabold text-emerald-300 mb-1">
                    When Equipped in Active Slot (100% ·{' '}
                    {isEquipped ? `Currently Slot ${eqSlotIdx + 1} Lv.${activeSlotLv}` : 'Lv.1 base'})
                  </div>
                  <div className="flex flex-wrap gap-1.5 font-mono-num">
                    {activePreviewBadges.map((b) => (
                      <span
                        key={b}
                        className="px-1.5 py-0.5 rounded bg-[#141B29] text-emerald-200 text-[10px] font-bold"
                      >
                        {b}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl bg-[#0D111A] border border-sky-500/35 p-2.5">
                  <div className="text-[10px] font-extrabold text-sky-300 mb-1">
                    Collection Passive (20% · Resonance Lv.{loadout.resonanceLevel})
                  </div>
                  <div className="flex flex-wrap gap-1.5 font-mono-num">
                    {passivePreviewBadges.map((b) => (
                      <span
                        key={b}
                        className="px-1.5 py-0.5 rounded bg-[#141B29] text-sky-200 text-[10px] font-bold"
                      >
                        {b}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {owned ? (
                <div className="flex flex-col gap-2">
                  {onEquipRelicSlot && unlockedSlots > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {Array.from({ length: unlockedSlots }, (_, sIdx) => {
                        const alreadyHere = eqSlotIdx === sIdx;
                        return (
                          <button
                            key={sIdx}
                            type="button"
                            onClick={() => {
                              onEquipRelicSlot(sIdx, alreadyHere ? null : inspectedRelic.id);
                              setInspectedRelic(null);
                            }}
                            className={`flex-1 min-w-[76px] py-2 px-2 rounded-xl border border-[#0B0E14] text-[11px] font-extrabold inline-flex items-center justify-center gap-1 ${
                              alreadyHere
                                ? 'bg-rose-500 text-white'
                                : 'bg-[#B9D86A] text-[#0B0E14] hover:brightness-105'
                            }`}
                          >
                            {alreadyHere ? (
                              <span>Unequip #{sIdx + 1}</span>
                            ) : (
                              <>
                                <Check className="w-3 h-3" />
                                <span>
                                  Slot {sIdx + 1} (Lv.{loadout.relicSlotLevels[sIdx]})
                                </span>
                              </>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  disabled={!isVaultPlayable || relicDust < craftCost}
                  onClick={() => {
                    onCraftRelicWithDust(inspectedRelic.id);
                    setInspectedRelic(null);
                  }}
                  className="pixel-btn w-full py-2.5 px-3 rounded-xl bg-amber-400 border-2 border-[#0B0E14] text-[#0B0E14] text-xs font-extrabold disabled:opacity-40 inline-flex items-center justify-center gap-1.5"
                >
                  <ResourceSprite kind="relicDust" size={14} interactive={false} />
                  <span>Forge Unlock ({craftCost} Dust)</span>
                </button>
              )}
            </div>
          </div>
        );
      })()}

      {/* SUMMON RESULTS OVERLAY */}
      {pullSummary && (
        <div
          className="fixed inset-0 z-[77] bg-black/75 flex items-center justify-center p-4"
          onClick={() => setPullSummary(null)}
        >
          <div
            className="w-full max-w-lg max-h-[82vh] rounded-2xl bg-[#131824] border-2 border-amber-400/70 p-4 flex flex-col gap-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-sm font-extrabold font-pixel text-amber-300">
                  Vault Summon ({pullSummary.items.length})
                </div>
                <div className="text-[11px] font-mono-num text-slate-300 flex items-center gap-1.5">
                  <span>{pullSummary.newCount > 0 ? `${pullSummary.newCount} New Unlocked` : 'No New'} ·</span>
                  {pullSummary.totalDustGained > 0 ? (
                    <span className="inline-flex items-center gap-1 text-amber-200 font-bold">
                      <ResourceSprite kind="relicDust" size={12} interactive={false} />
                      <span>+{pullSummary.totalDustGained} Relic Dust</span>
                    </span>
                  ) : (
                    <span>{pullSummary.dupeCount} Dupes</span>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPullSummary(null)}
                className="px-2.5 py-1 rounded-lg bg-[#0B0E14] text-slate-200 text-xs font-bold"
              >
                Close
              </button>
            </div>

            <div className="overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-2 pr-1">
              {displayPullCards.map((card) => {
                const style = RELIC_RARITY_STYLE[card.relic.rarity];
                return (
                  <div
                    key={card.id}
                    className={`rounded-xl p-2 border flex items-center gap-2 ${style.bgTop} ${style.borderClass}`}
                  >
                    <RelicSprite relicId={card.relic.id} size={28} />
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] font-extrabold text-white truncate">
                        {card.relic.name}
                      </div>
                      <div className="text-[9px] font-mono-num flex items-center gap-1">
                        {card.isNew ? (
                          <span className="text-emerald-300 font-extrabold">NEW</span>
                        ) : (
                          <span className="text-amber-200 font-bold inline-flex items-center gap-0.5">
                            <ResourceSprite kind="relicDust" size={10} interactive={false} />
                            <span>+{card.dustGained}</span>
                          </span>
                        )}
                        {card.batchCount > 1 && (
                          <span className="text-slate-300">×{card.batchCount}</span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <GachaOddsModal
        open={showOddsModal}
        onClose={() => setShowOddsModal(false)}
        state={state}
        initialBanner="relics"
        initialRelicVault={selectedVault}
      />
    </div>
  );
};
