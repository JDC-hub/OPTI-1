import React, { useEffect, useState } from 'react';
import {
  ArrowUpCircle,
  ChevronDown,
  ChevronRight,
  Clock,
  Compass,
  Crown,
  Eye,
  Home,
  Navigation,
  Shield,
  Sparkles,
  Swords,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { GameState, TroopTier, TroopUnitId } from '../types/game';
import { MAX_HUB_UPGRADE_LEVEL, hasTerravoraUnlocked } from '../data/gameData';
import {
  DISPATCH_MISSIONS,
  PATROL_REGIONS,
  RAID_FACTIONS,
  TROOP_TIER_META,
  TROOP_UNITS,
  TROOP_UNIT_IDS,
  computeArmyHeroBonuses,
  createEmptyTroops,
  getAllConqueredHubs,
  getCampDisplayName,
  getCombinedReserveCount,
  getCombinedReservePower,
  getPatrolAmbushMitigationPct,
  getPromoteTroopCost,
  getRecaptureRequiredTroops,
  getSourceCampForTown,
  getTotalPatrolSoldiers,
  getTotalTroopCount,
  getTownDefenseTotal,
  getTownGarrisonCap,
  getTownGarrisonPerks,
  getTownWallPower,
  getTrainBatchCost,
  isPatrolRegionUnlocked,
  isTroopTierUnlocked,
  normalizeTroops,
} from '../data/troopData';
import { formatCompact } from '../utils/format';
import { ResourceSprite } from './ResourceArt';
import { FactionThreatLogo, UnitLogo } from './TroopArt';

export type BarracksTab = 'train' | 'dispatches' | 'patrols' | 'directory';

interface BarracksModalProps {
  state: GameState;
  initialTab?: BarracksTab;
  showTrainTab?: boolean;
  onClose: () => void;
  onTrainTroops: (unitId: TroopUnitId, count: number) => void;
  onQuickTrainTroops?: (unitId: TroopUnitId, count: number) => void;
  onQuickFinishTraining?: () => void;
  onQuickTrainSquad?: (perUnitCount: number) => void;
  onDistributeTroop: (townId: string, unitId: TroopUnitId, delta: number) => void;
  onBulkDistribute: (mode: 'auto_fill' | 'split' | 'recall_all') => void;
  onInspectTown?: (townId: string) => void;
  onDefendOrRecaptureTown: (townId: string) => void;
  onAssaultCapturedTown?: (townId: string) => void;
  onToggleAutoGarrison?: () => void;
  onPromoteTroop?: (unitId: TroopUnitId, fromTier: 1 | 2, count: number) => void;
  onStartDispatch?: (defId: string, unitId: TroopUnitId, tier: TroopTier, count: number) => void;
  onClaimDispatch?: (dispatchId: string) => void;
  onAssignPatrol?: (regionId: string, unitId: TroopUnitId, delta: number) => void;
  onClaimPatrol?: (regionId: string) => void;
  onRecallPatrol?: (regionId: string) => void;
}

function formatDurationClock(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (hrs > 0) return `${hrs}h ${String(mins).padStart(2, '0')}m`;
  if (mins > 0) return `${mins}m ${String(secs).padStart(2, '0')}s`;
  return `${secs}s`;
}

export const BarracksModal: React.FC<BarracksModalProps> = ({
  state,
  initialTab = 'train',
  showTrainTab = true,
  onClose,
  onTrainTroops,
  onQuickTrainTroops,
  onQuickFinishTraining,
  onQuickTrainSquad,
  onDistributeTroop,
  onBulkDistribute,
  onInspectTown,
  onDefendOrRecaptureTown,
  onToggleAutoGarrison,
  onPromoteTroop,
  onStartDispatch,
  onClaimDispatch,
  onAssignPatrol,
  onClaimPatrol,
  onRecallPatrol,
}) => {
  const [tab, setTab] = useState<BarracksTab>(showTrainTab ? initialTab : 'directory');
  const [selectedUnit, setSelectedUnit] = useState<TroopUnitId>('swordsman');
  const [dispatchTier, setDispatchTier] = useState<TroopTier>(1);
  const [batchSize, setBatchSize] = useState<number>(5);
  const [expandedTownId, setExpandedTownId] = useState<string | null>(null);
  const [hubActFilter, setHubActFilter] = useState<'all' | 'water' | 'earth'>(() =>
    hasTerravoraUnlocked(state) &&
    state.liberatedNodes.some((id) => id === 'red_canyon_depot' || id === 'quarry_landing' || id === 'ironroot_bastion')
      ? 'earth'
      : 'all'
  );
  const [showVaultedPelagosPatrols, setShowVaultedPelagosPatrols] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 500);
    return () => clearInterval(id);
  }, []);

  const terraUnlocked = hasTerravoraUnlocked(state);
  const tier2Unlocked = isTroopTierUnlocked(2, state);
  const tier3Unlocked = isTroopTierUnlocked(3, state);
  const effectiveDispatchTier: TroopTier = isTroopTierUnlocked(dispatchTier, state) ? dispatchTier : 1;

  const reserve = normalizeTroops(state.armyReserve);
  const reserveT2 = tier2Unlocked ? normalizeTroops(state.armyTier2) : createEmptyTroops();
  const reserveT3 = tier3Unlocked ? normalizeTroops(state.armyTier3) : createEmptyTroops();
  const crests = normalizeTroops(state.classCrests);
  const reserveCount =
    getTotalTroopCount(reserve) +
    (tier2Unlocked ? getTotalTroopCount(reserveT2) : 0) +
    (tier3Unlocked ? getTotalTroopCount(reserveT3) : 0);
  const reserveT1Count = getTotalTroopCount(reserve);
  const reservePower =
    getCombinedReservePower({
      armyReserve: reserve,
      armyTier2: reserveT2,
      armyTier3: reserveT3,
    });
  const armyBonuses = computeArmyHeroBonuses(state);
  const queue = state.trainingQueue ?? [];
  const dispatches = state.troopDispatches ?? [];
  const readyDispatches = dispatches.filter((d) => nowMs >= d.completesAt).length;
  const pendingPatrolRegions = Object.values(state.mapPatrols ?? {}).filter(
    (entry) =>
      entry &&
      (entry.pendingGold > 0 ||
        entry.pendingOre > 0 ||
        entry.pendingShards > 0 ||
        entry.pendingCrests > 0)
  ).length;
  const patrolSoldiers = getTotalPatrolSoldiers(state);
  const ambushMitigationPct = getPatrolAmbushMitigationPct(state);

  const wood = state.materials.wood ?? 0;
  const stone = state.materials.stone ?? 0;
  const refinedOre = state.materials.refinedOre ?? 0;
  const astralOre = state.materials.astralOre ?? 0;
  const activeDef = TROOP_UNITS[selectedUnit];
  const batchCost = getTrainBatchCost(selectedUnit, batchSize);
  const canAffordBatch =
    state.gold >= batchCost.gold &&
    wood >= batchCost.wood &&
    stone >= batchCost.stone;

  const conqueredHubs = getAllConqueredHubs(state);
  const capturedHubs = conqueredHubs.filter(
    (h) => state.townThreats?.[h.id]?.status === 'captured'
  );
  const squad1Cost = TROOP_UNIT_IDS.reduce(
    (acc, uid) => {
      const c = getTrainBatchCost(uid, 1);
      return {
        gold: acc.gold + c.gold,
        wood: acc.wood + c.wood,
        stone: acc.stone + c.stone,
      };
    },
    { gold: 0, wood: 0, stone: 0 }
  );
  const canAffordSquad1 =
    state.gold >= squad1Cost.gold &&
    wood >= squad1Cost.wood &&
    stone >= squad1Cost.stone;
  const canAffordSquad5 =
    state.gold >= squad1Cost.gold * 5 &&
    wood >= squad1Cost.wood * 5 &&
    stone >= squad1Cost.stone * 5;

  const promoT2Cost1 = getPromoteTroopCost(1, 1);
  const promoT3Cost1 = getPromoteTroopCost(2, 1);
  const canPromoT2 = (qty: number) => {
    const c = getPromoteTroopCost(1, qty);
    return (
      reserve[selectedUnit] >= qty &&
      crests[selectedUnit] >= c.crests &&
      state.gold >= c.gold &&
      refinedOre >= c.refinedOre
    );
  };
  const canPromoT3 = (qty: number) => {
    const c = getPromoteTroopCost(2, qty);
    return (
      reserveT2[selectedUnit] >= qty &&
      crests[selectedUnit] >= c.crests &&
      state.gold >= c.gold &&
      astralOre >= c.astralOre
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-2.5 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[92vh] overflow-hidden rounded-2xl bg-[#141A26] border-2 border-[#0B0E14] pixel-panel text-white shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 px-4 py-3 bg-[#0F141E] border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <Shield className="w-4 h-4 text-amber-300 shrink-0" />
            <h3 className="text-xs sm:text-sm font-extrabold font-pixel truncate">
              {showTrainTab ? 'Crossroads Barracks · Warband Command' : 'Garrison Directory'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Barracks"
            className="w-8 h-8 rounded-lg bg-[#1E2638] hover:bg-slate-700 flex items-center justify-center text-slate-300 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        {showTrainTab && (
          <div className="px-3.5 pt-2.5 pb-2 bg-[#101520] border-b border-slate-800 flex items-center justify-between gap-2 flex-wrap shrink-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => setTab('train')}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold font-pixel transition ${
                  tab === 'train'
                    ? 'bg-amber-400 text-[#0B0E14]'
                    : 'bg-[#1B2233] text-slate-300 hover:text-white'
                }`}
              >
                Train &amp; Tiers
              </button>
              <button
                type="button"
                onClick={() => setTab('dispatches')}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold font-pixel transition flex items-center gap-1 ${
                  tab === 'dispatches'
                    ? 'bg-sky-400 text-[#0B0E14]'
                    : 'bg-[#1B2233] text-slate-300 hover:text-white'
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                <span>
                  Dispatches
                  {dispatches.length > 0
                    ? ` (${readyDispatches > 0 ? `${readyDispatches} Ready` : dispatches.length})`
                    : ''}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setTab('patrols')}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold font-pixel transition flex items-center gap-1 ${
                  tab === 'patrols'
                    ? 'bg-emerald-400 text-[#0B0E14]'
                    : 'bg-[#1B2233] text-slate-300 hover:text-white'
                }`}
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>Patrols{patrolSoldiers > 0 ? ` (${patrolSoldiers})` : ''}</span>
              </button>
              <button
                type="button"
                onClick={() => setTab('directory')}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold font-pixel transition flex items-center gap-1 ${
                  tab === 'directory'
                    ? 'bg-[#B9D86A] text-[#0B0E14]'
                    : 'bg-[#1B2233] text-slate-300 hover:text-white'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Garrison ({conqueredHubs.length})</span>
              </button>
            </div>

            <div className="flex items-center gap-2 text-[11px] font-mono-num">
              <span className="inline-flex items-center gap-1 text-amber-300 font-bold">
                <ResourceSprite kind="gold" size={13} />
                {formatCompact(state.gold)}
              </span>
              <span className="inline-flex items-center gap-1 text-amber-400 font-bold">
                <ResourceSprite kind="wood" size={13} />
                {wood}
              </span>
              <span className="inline-flex items-center gap-1 text-slate-300 font-bold">
                <ResourceSprite kind="stone" size={13} />
                {stone}
              </span>
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
          {/* Reserve + Hero Warband Stat Bonus Banner */}
          <div className="rounded-xl bg-[#0F141E] border border-slate-800 p-2.5 space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-[11px] font-extrabold font-pixel text-slate-200">
                Warband Reserve ({reserveCount} · {armyBonuses.activeSoldiers}/{armyBonuses.commandCap} Cap)
              </span>
              <span className="text-[11px] font-mono-num font-bold text-[#B9D86A]">
                {reservePower.toLocaleString()} Reserve PWR · +{armyBonuses.armyPower.toLocaleString()} Hero PWR
              </span>
            </div>

            <div className="grid grid-cols-5 gap-1.5">
              {TROOP_UNIT_IDS.map((uid) => {
                const totalCls = reserve[uid] + reserveT2[uid] + reserveT3[uid];
                const isSelected = selectedUnit === uid && (tab === 'train' || tab === 'dispatches' || tab === 'patrols');
                return (
                  <button
                    key={uid}
                    type="button"
                    onClick={() => setSelectedUnit(uid)}
                    className={`flex flex-col items-center p-1.5 rounded-xl border transition ${
                      isSelected
                        ? 'bg-[#1E283D] border-amber-400'
                        : 'bg-[#151B28] border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    <UnitLogo unitId={uid} size={32} count={totalCls} />
                    <span className="mt-1 text-[9px] font-bold text-slate-200 truncate max-w-full">
                      {TROOP_UNITS[uid].shortLabel}
                    </span>
                    {tier2Unlocked && (
                      <>
                        <span className="text-[8px] font-mono-num text-slate-400 truncate max-w-full">
                          {tier3Unlocked
                            ? `${reserve[uid]}/${reserveT2[uid]}/${reserveT3[uid]}`
                            : `${reserve[uid]}/${reserveT2[uid]}`}
                        </span>
                        <span className="text-[8px] font-mono-num text-amber-300/90">
                          {crests[uid]} Crest
                        </span>
                      </>
                    )}
                  </button>
                );
              })}
            </div>

            {armyBonuses.activeSoldiers > 0 && (
              <div className="pt-1.5 border-t border-slate-800/80 flex items-center justify-between gap-2 flex-wrap text-[10px] font-mono-num text-slate-300">
                <span className="text-amber-300 font-bold">
                  Hero Passive: +{armyBonuses.atk} ATK · +{armyBonuses.hp} HP · +{armyBonuses.def} DEF
                </span>
                <span className="text-sky-300">
                  +{armyBonuses.critRate}% Crit · +{armyBonuses.skillDmgBonus}% Skill · +{armyBonuses.defPen}% Pen · +{armyBonuses.dmgRed}% Red
                </span>
              </div>
            )}
          </div>

          {tab === 'train' && showTrainTab && (
            <>
              {/* Active Training Controls */}
              <div className="rounded-xl bg-[#101521] border border-slate-700/80 p-3 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <UnitLogo unitId={selectedUnit} size={46} />
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-extrabold font-pixel text-white">
                        T1 {activeDef.name}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {activeDef.role} ·{' '}
                        <span className="text-[#B9D86A] font-mono-num font-bold">
                          {activeDef.power} PWR
                        </span>{' '}
                        · {activeDef.trainSec}s/unit
                      </div>
                    </div>
                  </div>
                </div>

                {/* Batch Selector */}
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1.5">
                    {[1, 5, 10, 25].map((qty) => (
                      <button
                        key={qty}
                        type="button"
                        onClick={() => setBatchSize(qty)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-extrabold font-mono-num border transition ${
                          batchSize === qty
                            ? 'bg-sky-400 text-[#0B0E14] border-[#0B0E14]'
                            : 'bg-[#1B2233] text-slate-300 border-slate-700 hover:text-white'
                        }`}
                      >
                        ×{qty}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-2.5 text-xs font-mono-num font-bold">
                    <span className={state.gold >= batchCost.gold ? 'text-amber-300' : 'text-rose-400'}>
                      {batchCost.gold}G
                    </span>
                    <span
                      className={`inline-flex items-center gap-0.5 ${
                        wood >= batchCost.wood ? 'text-amber-400' : 'text-rose-400'
                      }`}
                    >
                      <ResourceSprite kind="wood" size={12} />
                      {batchCost.wood}
                    </span>
                    <span
                      className={`inline-flex items-center gap-0.5 ${
                        stone >= batchCost.stone ? 'text-slate-200' : 'text-rose-400'
                      }`}
                    >
                      <ResourceSprite kind="stone" size={12} />
                      {batchCost.stone}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {onQuickTrainTroops && (
                    <button
                      type="button"
                      disabled={!canAffordBatch}
                      onClick={() => onQuickTrainTroops(selectedUnit, batchSize)}
                      className="pixel-btn w-full py-2.5 px-3 rounded-xl border-2 border-[#0B0E14] bg-amber-400 hover:bg-amber-300 disabled:bg-slate-800 disabled:text-slate-400 text-[#0B0E14] text-xs font-extrabold flex items-center justify-center gap-1.5"
                    >
                      <Zap className="w-4 h-4" />
                      <span>Quick Train ×{batchSize} (Instant)</span>
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={!canAffordBatch || queue.length >= 4}
                    onClick={() => onTrainTroops(selectedUnit, batchSize)}
                    className={`pixel-btn w-full py-2.5 px-3 rounded-xl border-2 border-[#0B0E14] bg-[#B9D86A] hover:brightness-105 disabled:bg-slate-800 disabled:text-slate-400 text-[#0B0E14] text-xs font-extrabold flex items-center justify-center gap-1.5 ${
                      onQuickTrainTroops ? '' : 'sm:col-span-2'
                    }`}
                  >
                    <Swords className="w-4 h-4" />
                    <span>
                      {queue.length >= 4
                        ? 'Queue Full (Max 4)'
                        : `Queue ×${batchSize} (${Math.round(batchCost.durationMs / 1000)}s)`}
                    </span>
                  </button>
                </div>

                {onQuickTrainSquad && (
                  <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-[10px] font-bold text-slate-400">
                      Quick Squad (All 5 Classes):
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={!canAffordSquad1}
                        onClick={() => onQuickTrainSquad(1)}
                        title={`Cost: ${squad1Cost.gold}G · ${squad1Cost.wood} Wood · ${squad1Cost.stone} Stone`}
                        className="px-2.5 py-1 rounded-lg bg-[#1C2436] hover:bg-[#27334C] border border-amber-500/50 disabled:opacity-40 text-amber-200 text-[10px] font-extrabold font-mono-num flex items-center gap-1"
                      >
                        <Zap className="w-3 h-3 text-amber-300" />
                        <span>+1 Each ({squad1Cost.gold}G)</span>
                      </button>
                      <button
                        type="button"
                        disabled={!canAffordSquad5}
                        onClick={() => onQuickTrainSquad(5)}
                        title={`Cost: ${squad1Cost.gold * 5}G · ${squad1Cost.wood * 5} Wood · ${squad1Cost.stone * 5} Stone`}
                        className="px-2.5 py-1 rounded-lg bg-[#1C2436] hover:bg-[#27334C] border border-sky-500/50 disabled:opacity-40 text-sky-200 text-[10px] font-extrabold font-mono-num flex items-center gap-1"
                      >
                        <Zap className="w-3 h-3 text-sky-300" />
                        <span>+5 Each ({squad1Cost.gold * 5}G)</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Tier 2 (Act II) & Tier 3 (Act III) Class Promotions */}
              {tier2Unlocked && onPromoteTroop && (
                <div className="rounded-xl bg-[#101521] border border-fuchsia-500/40 p-3 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-1.5">
                      <ArrowUpCircle className="w-4 h-4 text-fuchsia-300" />
                      <span className="text-xs font-extrabold font-pixel text-fuchsia-200">
                        Promote {activeDef.name} (Earn Crests via Mercenaries &amp; Dispatches)
                      </span>
                    </div>
                    <span className="text-[10px] font-mono-num font-bold text-amber-300">
                      {crests[selectedUnit]} {activeDef.shortLabel} Crests · {refinedOre} Refined
                      {tier3Unlocked ? ` · ${astralOre} Astral` : ''}
                    </span>
                  </div>

                  <div className={`grid grid-cols-1 ${tier3Unlocked ? 'sm:grid-cols-2' : ''} gap-2`}>
                    {/* T1 -> T2 (Act II) */}
                    <div className="p-2.5 rounded-xl bg-[#141B2B] border border-slate-800 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold text-sky-300">
                          T2 · {TROOP_TIER_META[selectedUnit][2].title}
                        </span>
                        <span className="text-[10px] font-mono-num text-slate-300">
                          Owned: {reserveT2[selectedUnit]}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {TROOP_TIER_META[selectedUnit][2].statSummary} ({TROOP_TIER_META[selectedUnit][2].power} PWR)
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-1">
                        <span className="text-[9px] font-mono-num text-amber-200">
                          {promoT2Cost1.gold}G · {promoT2Cost1.refinedOre} Ref · {promoT2Cost1.crests} Crest
                        </span>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            disabled={!canPromoT2(1)}
                            onClick={() => onPromoteTroop(selectedUnit, 1, 1)}
                            className="px-2 py-1 rounded bg-sky-400 hover:bg-sky-300 disabled:bg-slate-800 disabled:text-slate-500 text-[#0B0E14] text-[10px] font-extrabold"
                          >
                            +1
                          </button>
                          <button
                            type="button"
                            disabled={!canPromoT2(5)}
                            onClick={() => onPromoteTroop(selectedUnit, 1, 5)}
                            className="px-2 py-1 rounded bg-sky-500 hover:bg-sky-400 disabled:bg-slate-800 disabled:text-slate-500 text-[#0B0E14] text-[10px] font-extrabold"
                          >
                            +5
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* T2 -> T3 (Act III) */}
                    {tier3Unlocked && (
                      <div className="p-2.5 rounded-xl bg-[#141B2B] border border-slate-800 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-extrabold text-fuchsia-300">
                            T3 · {TROOP_TIER_META[selectedUnit][3].title}
                          </span>
                          <span className="text-[10px] font-mono-num text-slate-300">
                            Owned: {reserveT3[selectedUnit]}
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {TROOP_TIER_META[selectedUnit][3].statSummary} ({TROOP_TIER_META[selectedUnit][3].power} PWR)
                        </div>
                        <div className="flex items-center justify-between gap-2 pt-1">
                          <span className="text-[9px] font-mono-num text-amber-200">
                            {promoT3Cost1.gold}G · {promoT3Cost1.astralOre} Ast · {promoT3Cost1.crests} Crest
                          </span>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              disabled={!canPromoT3(1)}
                              onClick={() => onPromoteTroop(selectedUnit, 2, 1)}
                              className="px-2 py-1 rounded bg-fuchsia-400 hover:bg-fuchsia-300 disabled:bg-slate-800 disabled:text-slate-500 text-[#0B0E14] text-[10px] font-extrabold"
                            >
                              +1
                            </button>
                            <button
                              type="button"
                              disabled={!canPromoT3(5)}
                              onClick={() => onPromoteTroop(selectedUnit, 2, 5)}
                              className="px-2 py-1 rounded bg-fuchsia-500 hover:bg-fuchsia-400 disabled:bg-slate-800 disabled:text-slate-500 text-white text-[10px] font-extrabold"
                            >
                              +5
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Captured Locations Quick Attack & Train Prep */}
              {capturedHubs.length > 0 && (
                <div className="rounded-xl bg-[#1D1017] border border-rose-500/70 p-2.5 space-y-2">
                  <div className="text-[11px] font-extrabold font-pixel text-rose-300 flex items-center gap-1.5">
                    <Swords className="w-3.5 h-3.5" />
                    <span>Captured Locations ({capturedHubs.length})</span>
                  </div>
                  <div className="space-y-1.5">
                    {capturedHubs.map((hub) => {
                      const th = state.townThreats?.[hub.id];
                      const lv = Math.max(
                        1,
                        Math.min(MAX_HUB_UPGRADE_LEVEL, state.settlementLevels?.[hub.id] ?? 1)
                      );
                      const req =
                        th?.requiredTroops ??
                        getRecaptureRequiredTroops(hub.tier, lv, hub.id, th?.factionId);
                      const deficit = Math.max(0, req - reserveT1Count);
                      const deficitCost = deficit > 0 ? getTrainBatchCost(selectedUnit, deficit) : null;
                      const canQuickDeficit =
                        Boolean(onQuickTrainTroops && deficitCost) &&
                        state.gold >= (deficitCost?.gold ?? 0) &&
                        wood >= (deficitCost?.wood ?? 0) &&
                        stone >= (deficitCost?.stone ?? 0);
                      return (
                        <div
                          key={hub.id}
                          className="p-2 rounded-lg bg-[#120B12] border border-rose-900/70 flex items-center justify-between gap-2 flex-wrap"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-extrabold text-white truncate">
                              {hub.name}
                            </div>
                            <div className="text-[10px] font-mono-num text-slate-300">
                              T1 Reserve: {reserveT1Count}/{req} Troops
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {deficit > 0 && onQuickTrainTroops && (
                              <button
                                type="button"
                                disabled={!canQuickDeficit}
                                onClick={() => onQuickTrainTroops(selectedUnit, deficit)}
                                className="px-2 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:bg-slate-800 disabled:text-slate-500 text-[#0B0E14] text-[10px] font-extrabold flex items-center gap-1"
                              >
                                <Zap className="w-3 h-3" />
                                <span>+{deficit} {activeDef.shortLabel}</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                onDefendOrRecaptureTown(hub.id);
                                onClose();
                              }}
                              className="px-2.5 py-1 rounded-lg bg-rose-500 hover:bg-rose-400 text-white text-[10px] font-extrabold flex items-center gap-1"
                            >
                              <Swords className="w-3 h-3" />
                              <span>Attack</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Active Training Queue */}
              <div className="rounded-xl bg-[#0F141E] border border-slate-800 p-3 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-bold text-slate-300">
                  <span className="flex items-center gap-1.5 font-pixel text-sky-300">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Training Queue ({queue.length}/4)</span>
                  </span>
                  {queue.length > 0 && onQuickFinishTraining ? (
                    <button
                      type="button"
                      onClick={onQuickFinishTraining}
                      className="px-2 py-0.5 rounded-md bg-amber-400 hover:bg-amber-300 text-[#0B0E14] text-[10px] font-extrabold flex items-center gap-1"
                    >
                      <Zap className="w-3 h-3" />
                      <span>Quick Finish</span>
                    </button>
                  ) : (
                    <span className="text-[10px] text-slate-400">
                      Main Settlement Only
                    </span>
                  )}
                </div>

                {queue.length === 0 ? (
                  <div className="text-[11px] text-slate-500 py-2 text-center">
                    No active training batches. Use Quick Train above for instant troops.
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {queue.map((batch) => {
                      const def = TROOP_UNITS[batch.unitId];
                      const totalMs = Math.max(1000, batch.completesAt - batch.startedAt);
                      const remMs = Math.max(0, batch.completesAt - nowMs);
                      const pct = Math.min(100, Math.round(((totalMs - remMs) / totalMs) * 100));
                      return (
                        <div
                          key={batch.id}
                          className="p-2 rounded-lg bg-[#151C2B] border border-slate-800 flex items-center gap-2.5"
                        >
                          <UnitLogo unitId={batch.unitId} size={30} count={batch.count} />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between text-[11px] font-bold">
                              <span>T1 {def.name}</span>
                              <span className="font-mono-num text-amber-300">
                                {Math.ceil(remMs / 1000)}s
                              </span>
                            </div>
                            <div className="h-1.5 mt-1 rounded-full bg-[#0B0E14] overflow-hidden">
                              <div
                                className="h-full bg-sky-400 transition-all duration-300"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}

          {tab === 'dispatches' && showTrainTab && (
            <div className="space-y-3">
              {/* Active Expeditions */}
              <div className="rounded-xl bg-[#101521] border border-slate-700/80 p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold font-pixel text-sky-300">
                    Active Expeditions ({dispatches.length}/3)
                  </span>
                  <span className="text-[10px] text-slate-400">
                    Soldiers return safely when spoils are claimed
                  </span>
                </div>
                {dispatches.length === 0 ? (
                  <div className="py-3 text-center text-[11px] text-slate-500">
                    No active dispatches. Select a Troop Class &amp; Tier below to launch one.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {dispatches.map((d) => {
                      const remMs = Math.max(0, d.completesAt - nowMs);
                      const done = remMs <= 0;
                      const totalMs = Math.max(1000, d.completesAt - d.startedAt);
                      const pct = done
                        ? 100
                        : Math.min(100, Math.round(((totalMs - remMs) / totalMs) * 100));
                      return (
                        <div
                          key={d.id}
                          className={`p-2.5 rounded-xl border flex items-center justify-between gap-2.5 ${
                            done
                              ? 'bg-[#13261A] border-[#B9D86A]/70'
                              : 'bg-[#151C2B] border-slate-800'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            <UnitLogo unitId={d.unitId} size={32} count={d.count} />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2 text-xs font-bold">
                                <span className="truncate">{d.title}</span>
                                <span
                                  className={`font-mono-num text-[11px] shrink-0 ${
                                    done ? 'text-[#B9D86A]' : 'text-amber-300'
                                  }`}
                                >
                                  {done ? 'Returned!' : formatDurationClock(remMs)}
                                </span>
                              </div>
                              <div className="text-[10px] text-slate-400">
                                {d.count}× T{d.tier} {TROOP_TIER_META[d.unitId][d.tier].title}
                              </div>
                              <div className="h-1.5 mt-1 rounded-full bg-[#0B0E14] overflow-hidden">
                                <div
                                  className={`h-full transition-all duration-300 ${
                                    done ? 'bg-[#B9D86A]' : 'bg-sky-400'
                                  }`}
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            </div>
                          </div>
                          {onClaimDispatch && (
                            <button
                              type="button"
                              disabled={!done}
                              onClick={() => onClaimDispatch(d.id)}
                              title={done && readyDispatches > 1 ? `Claim all ${readyDispatches} returned expeditions` : undefined}
                              className="pixel-btn px-3 py-1.5 rounded-lg border border-[#0B0E14] bg-[#B9D86A] disabled:bg-slate-800 disabled:text-slate-500 text-[#0B0E14] text-[10px] font-extrabold shrink-0"
                            >
                              {done
                                ? readyDispatches > 1
                                  ? `Claim All (${readyDispatches})`
                                  : 'Claim Spoils'
                                : 'En Route'}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Dispatch Squad Selector + Mission Board */}
              <div className="rounded-xl bg-[#101521] border border-slate-800 p-3 space-y-2.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-[11px] font-bold text-slate-200">
                    Dispatching:{' '}
                    <span className="text-amber-300">
                      {TROOP_TIER_META[selectedUnit][effectiveDispatchTier].title}
                      {tier2Unlocked ? ` (T${effectiveDispatchTier})` : ''}
                    </span>
                  </span>
                  {tier2Unlocked && (
                    <div className="flex items-center gap-1">
                      {([1, 2, 3] as TroopTier[])
                        .filter((t) => isTroopTierUnlocked(t, state))
                        .map((t) => {
                          const cnt =
                            t === 3 ? reserveT3[selectedUnit] : t === 2 ? reserveT2[selectedUnit] : reserve[selectedUnit];
                          return (
                            <button
                              key={t}
                              type="button"
                              onClick={() => setDispatchTier(t)}
                              className={`px-2 py-1 rounded-lg text-[10px] font-extrabold font-mono-num border ${
                                effectiveDispatchTier === t
                                  ? 'bg-amber-400 text-[#0B0E14] border-[#0B0E14]'
                                  : 'bg-[#171F30] text-slate-300 border-slate-700'
                              }`}
                            >
                              T{t} ({cnt})
                            </button>
                          );
                        })}
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  {DISPATCH_MISSIONS.filter(
                    (m) => !m.requiredAct || m.requiredAct === 1 || (m.requiredAct === 2 && terraUnlocked)
                  ).map((m) => {
                    const tierPool =
                      effectiveDispatchTier === 3
                        ? reserveT3[selectedUnit]
                        : effectiveDispatchTier === 2
                        ? reserveT2[selectedUnit]
                        : reserve[selectedUnit];
                    const preferred = m.preferredClasses.includes(selectedUnit);
                    const canSendMin =
                      dispatches.length < 3 && tierPool >= m.minSoldiers;
                    return (
                      <div
                        key={m.id}
                        className="p-2.5 rounded-xl bg-[#151C2B] border border-slate-800 flex items-center justify-between gap-2.5 flex-wrap"
                      >
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs font-extrabold text-white">
                              {m.title}
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-[#0B0E14] text-[9px] font-mono-num text-amber-300">
                              {Math.round(m.durationSec / 60)}m · {m.minSoldiers}+ Troops
                            </span>
                            {preferred && (
                              <span className="px-1.5 py-0.5 rounded bg-emerald-950/80 border border-emerald-500/40 text-[9px] font-bold text-emerald-300">
                                +25% Class Bonus
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-slate-400">{m.subtitle}</div>
                          <div className="text-[10px] font-semibold text-sky-300">
                            Spoils: {terraUnlocked ? m.rewardsSummary : m.rewardsSummary.replace(/ · Crest Chance|Class Crests · | · Crests/g, '')} · Preferred:{' '}
                            {m.preferredClasses.map((u) => TROOP_UNITS[u].name).join(' / ')}
                          </div>
                        </div>

                        {onStartDispatch && (
                          <button
                            type="button"
                            disabled={!canSendMin}
                            onClick={() => onStartDispatch(m.id, selectedUnit, effectiveDispatchTier, m.minSoldiers)}
                            className="pixel-btn px-3 py-1.5 rounded-lg border border-[#0B0E14] bg-sky-400 hover:bg-sky-300 disabled:bg-slate-800 disabled:text-slate-500 text-[#0B0E14] text-[10px] font-extrabold shrink-0"
                          >
                            {`Send ${m.minSoldiers}${tier2Unlocked ? ` T${effectiveDispatchTier}` : ''}`}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === 'patrols' && showTrainTab && (
            <div className="space-y-3">
              <div className="rounded-xl bg-[#101521] border border-emerald-500/40 p-3 flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <div className="text-xs font-extrabold font-pixel text-emerald-300">
                    World Map Security Patrols ({patrolSoldiers} Active)
                  </div>
                  <div className="text-[10px] text-slate-300">
                    Patrols slow hunting Mercenaries, passively reveal hidden ? targets, and gather Gold, Ore &amp; Crests.
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-[#0B0E14] border border-emerald-500/40 text-xs font-mono-num font-extrabold text-emerald-300">
                  -{ambushMitigationPct}% Hunter Speed
                </span>
              </div>

              <div className="space-y-2">
                {PATROL_REGIONS.filter((region) =>
                  terraUnlocked
                    ? region.continentId === 'earth' || showVaultedPelagosPatrols
                    : region.continentId === 'water'
                )
                  .sort((a, b) => (a.continentId === b.continentId ? 0 : a.continentId === 'earth' ? -1 : 1))
                  .map((region) => {
                  const unlocked = isPatrolRegionUnlocked(region.id, state);
                  const entry = state.mapPatrols?.[region.id];
                  const units = normalizeTroops(entry?.units);
                  const count = getTotalTroopCount(units);
                  const pendingGold = entry?.pendingGold ?? 0;
                  const pendingOre = entry?.pendingOre ?? 0;
                  const pendingShards = entry?.pendingShards ?? 0;
                  const pendingCrests = entry?.pendingCrests ?? 0;
                  const hasPending =
                    pendingGold > 0 || pendingOre > 0 || pendingShards > 0 || pendingCrests > 0;
                  const canAdd = unlocked && reserve[selectedUnit] > 0 && count < region.maxSoldiers;
                  const canSub = unlocked && units[selectedUnit] > 0;

                  return (
                    <div
                      key={region.id}
                      className={`rounded-xl border p-2.5 space-y-2 ${
                        unlocked
                          ? 'bg-[#101521] border-slate-800'
                          : 'bg-[#0E1119] border-slate-800/60 opacity-75'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs font-extrabold text-white">
                              {region.name}
                            </span>
                            <span
                              className={`px-1.5 py-0.5 rounded text-[9px] font-bold border ${
                                region.continentId === 'earth'
                                  ? 'bg-amber-950/70 border-amber-500/40 text-amber-200'
                                  : 'bg-sky-950/70 border-sky-500/40 text-sky-200'
                              }`}
                            >
                              {region.continentId === 'earth' ? 'Terravora' : 'Pelagos'}
                            </span>
                            <span className="text-[10px] font-mono-num text-emerald-300 font-bold">
                              {count}/{region.maxSoldiers} Troops
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {unlocked
                              ? `Recommended: ${TROOP_UNITS[region.recommendedUnit].name} (+25% Spoils) · ~${region.goldPerMinBase}G/m base`
                              : `Locked · ${region.unlockRequirementLabel}`}
                          </div>
                        </div>

                        {unlocked && onAssignPatrol && (
                          <div className="flex items-center gap-1 shrink-0">
                            <span className="text-[10px] text-slate-400 mr-1">
                              {TROOP_UNITS[selectedUnit].shortLabel}: {units[selectedUnit]}
                            </span>
                            <button
                              type="button"
                              disabled={!canSub}
                              onClick={() => onAssignPatrol(region.id, selectedUnit, -1)}
                              className="w-7 h-7 rounded bg-[#232B3E] hover:bg-slate-600 disabled:opacity-30 text-[10px] font-extrabold"
                            >
                              -1
                            </button>
                            <button
                              type="button"
                              disabled={!canAdd}
                              onClick={() => onAssignPatrol(region.id, selectedUnit, 1)}
                              className="w-7 h-7 rounded bg-[#B9D86A] disabled:bg-slate-800 disabled:text-slate-500 text-[#0B0E14] text-[10px] font-extrabold"
                            >
                              +1
                            </button>
                            <button
                              type="button"
                              disabled={!canAdd}
                              onClick={() => onAssignPatrol(region.id, selectedUnit, 4)}
                              className="w-7 h-7 rounded bg-sky-400 disabled:bg-slate-800 disabled:text-slate-500 text-[#0B0E14] text-[10px] font-extrabold"
                            >
                              +4
                            </button>
                          </div>
                        )}
                      </div>

                      {(count > 0 || hasPending) && (
                        <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2 flex-wrap">
                          <div className="flex items-center gap-2.5 text-[10px] font-mono-num text-amber-200">
                            <span>Spoils: +{pendingGold}G</span>
                            {pendingOre > 0 && <span>+{pendingOre} Ore</span>}
                            {pendingShards > 0 && <span>+{pendingShards}✦</span>}
                            {pendingCrests > 0 && (
                              <span className="text-fuchsia-300">
                                +{pendingCrests} {TROOP_UNITS[region.recommendedUnit].shortLabel} Crest
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5">
                            {hasPending && onClaimPatrol && (
                              <button
                                type="button"
                                onClick={() => onClaimPatrol(region.id)}
                                title={pendingPatrolRegions > 1 ? `Collect spoils from all ${pendingPatrolRegions} patrols` : undefined}
                                className="px-2.5 py-1 rounded-lg bg-[#B9D86A] text-[#0B0E14] text-[10px] font-extrabold flex items-center gap-1"
                              >
                                <Sparkles className="w-3 h-3" />
                                <span>{pendingPatrolRegions > 1 ? `Collect All (${pendingPatrolRegions})` : 'Collect'}</span>
                              </button>
                            )}
                            {count > 0 && onRecallPatrol && (
                              <button
                                type="button"
                                onClick={() => onRecallPatrol(region.id)}
                                className="px-2.5 py-1 rounded-lg bg-[#232B3E] hover:bg-slate-600 text-slate-200 text-[10px] font-bold"
                              >
                                Recall All
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
                {terraUnlocked && (
                  <button
                    type="button"
                    onClick={() => setShowVaultedPelagosPatrols((v) => !v)}
                    className="w-full px-3 py-1.5 rounded-lg bg-[#0D1119] hover:bg-[#131926] border border-slate-800 text-[10px] font-bold text-slate-400 hover:text-slate-200 flex items-center justify-between"
                  >
                    <span>
                      {showVaultedPelagosPatrols
                        ? 'Hide Vaulted Pelagos Patrols'
                        : 'Show Vaulted · Pelagos Patrols'}
                    </span>
                    <span>{showVaultedPelagosPatrols ? '−' : '+'}</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {tab === 'directory' && (
            <>
              {/* Unified Bulk Distribution Controls */}
              <div className="rounded-xl bg-[#101521] border border-slate-700/80 p-2.5 flex items-center justify-between gap-2 flex-wrap">
                <span className="text-[11px] font-bold text-slate-300">
                  Manage All Towns ({conqueredHubs.length})
                </span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    disabled={reserveT1Count === 0 || conqueredHubs.length === 0}
                    onClick={() => onBulkDistribute('auto_fill')}
                    title="Priority-fill towns under threat and frontier cities first"
                    className="pixel-btn px-2.5 py-1.5 rounded-lg bg-[#B9D86A] disabled:bg-slate-800 disabled:text-slate-500 text-[#0B0E14] text-[11px] font-extrabold"
                  >
                    Reinforce All
                  </button>
                  <button
                    type="button"
                    disabled={conqueredHubs.length === 0}
                    onClick={() => onBulkDistribute('split')}
                    className="pixel-btn px-2.5 py-1.5 rounded-lg bg-sky-400 disabled:bg-slate-800 disabled:text-slate-500 text-[#0B0E14] text-[11px] font-extrabold"
                  >
                    Split Evenly
                  </button>
                  <button
                    type="button"
                    disabled={conqueredHubs.length === 0}
                    onClick={() => onBulkDistribute('recall_all')}
                    className="pixel-btn px-2.5 py-1.5 rounded-lg bg-[#232B3E] hover:bg-slate-600 disabled:opacity-40 text-white text-[11px] font-bold"
                  >
                    Recall All
                  </button>
                  {onToggleAutoGarrison && (
                    <button
                      type="button"
                      onClick={onToggleAutoGarrison}
                      className={`pixel-btn px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold border ${
                        state.autoGarrisonTopUp
                          ? 'bg-emerald-400 border-[#0B0E14] text-[#0B0E14]'
                          : 'bg-[#182032] border-slate-600 text-slate-300 hover:text-white'
                      }`}
                    >
                      Auto Top-Up: {state.autoGarrisonTopUp ? 'ON' : 'OFF'}
                    </button>
                  )}
                </div>
              </div>

              {/* Per-Town List */}
              {conqueredHubs.length === 0 ? (
                <div className="py-6 text-center text-xs text-slate-400">
                  {terraUnlocked
                    ? 'Conquer Valenport, Pelagos, or Terravora towns on the World Map to station garrisons.'
                    : 'Conquer Valenport or Pelagos towns on the World Map to station garrisons.'}
                </div>
              ) : (
                <div className="space-y-2">
                  {conqueredHubs.some((h) => h.continentId === 'earth') && (
                    <div className="flex items-center gap-1.5">
                      {(
                        [
                          { id: 'all', label: `All (${conqueredHubs.length})` },
                          {
                            id: 'water',
                            label: `Pelagos (${conqueredHubs.filter((h) => h.continentId === 'water').length})`,
                          },
                          {
                            id: 'earth',
                            label: `Terravora (${conqueredHubs.filter((h) => h.continentId === 'earth').length})`,
                          },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setHubActFilter(opt.id)}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold border transition-colors ${
                            hubActFilter === opt.id
                              ? opt.id === 'earth'
                                ? 'bg-amber-950/75 border-amber-400 text-amber-200'
                                : opt.id === 'water'
                                ? 'bg-sky-950/75 border-sky-400 text-sky-200'
                                : 'bg-[#222B3B] border-[#B9D86A] text-[#B9D86A]'
                              : 'bg-[#0B0E14] border-slate-800 text-slate-400 hover:text-white'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  )}
                  {conqueredHubs
                    .filter((h) => hubActFilter === 'all' || h.continentId === hubActFilter)
                    .map((hub) => {
                      const lv = Math.max(
                        1,
                        Math.min(MAX_HUB_UPGRADE_LEVEL, state.settlementLevels?.[hub.id] ?? 1)
                      );
                      const gar = normalizeTroops(
                        state.townGarrisons?.[hub.id] ?? createEmptyTroops()
                      );
                      const garCount = getTotalTroopCount(gar);
                      const cap = getTownGarrisonCap(hub.tier, lv);
                      const defPower = getTownDefenseTotal(hub.tier, lv, gar);
                      const wallPow = getTownWallPower(hub.tier, lv);
                      const perks = getTownGarrisonPerks(gar);
                      const threat = state.townThreats?.[hub.id];
                      const faction = threat ? RAID_FACTIONS[threat.factionId] : null;
                      const isExpanded = expandedTownId === hub.id;

                      return (
                        <div
                          key={hub.id}
                          className={`rounded-xl border p-2.5 transition ${
                            threat?.status === 'captured'
                              ? 'bg-[#1D1017] border-rose-500/70'
                              : threat?.status === 'raid'
                              ? 'bg-[#1E1512] border-amber-500/70'
                              : 'bg-[#101521] border-slate-800'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedTownId(isExpanded ? null : hub.id)
                              }
                              className="flex items-center gap-2 min-w-0 text-left flex-1"
                            >
                              {isExpanded ? (
                                <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                              ) : (
                                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                              )}
                              {hub.tier === 'capital' ? (
                                <Crown className="w-4 h-4 text-[#FEF08A] shrink-0" />
                              ) : hub.tier === 'city' ? (
                                <Shield className="w-4 h-4 text-sky-300 shrink-0" />
                              ) : (
                                <Home className="w-4 h-4 text-emerald-300 shrink-0" />
                              )}
                              <div className="min-w-0">
                                <div className="text-xs font-extrabold text-white truncate flex items-center gap-1.5">
                                  <span>{hub.name}</span>
                                  <span className="text-[10px] font-mono-num text-amber-300">
                                    Lv.{lv}
                                  </span>
                                  <span
                                    className={`px-1.5 py-0.2 rounded border text-[9px] font-bold ${
                                      hub.continentId === 'earth'
                                        ? 'bg-amber-950/70 border-amber-500/40 text-amber-200'
                                        : 'bg-sky-950/70 border-sky-500/40 text-sky-200'
                                    }`}
                                  >
                                    {hub.continentId === 'earth' ? 'Terravora' : 'Pelagos'}
                                  </span>
                                </div>
                                <div className="text-[10px] font-mono-num text-slate-400">
                                  {garCount}/{cap} Troops · {defPower} DEF (Wall {wallPow})
                                  {garCount > 0 && (
                                    <span className="text-emerald-300 ml-1.5">
                                      +{perks.goldBonusPct}%G · +{perks.expBonusPct}%E
                                    </span>
                                  )}
                                </div>
                              </div>
                            </button>

                            <div className="flex items-center gap-1.5 shrink-0">
                              {threat && faction && (
                                <div className="flex items-center gap-1">
                                  <FactionThreatLogo factionId={faction.id} size={24} />
                                  <span
                                    className="text-[9px] font-extrabold font-pixel px-1.5 py-0.5 rounded bg-[#0B0E14]"
                                    style={{ color: faction.accentHex }}
                                  >
                                    {threat.status === 'captured' ? 'CAPTURED' : 'RAID'}
                                  </span>
                                </div>
                              )}

                              <div className="hidden sm:flex items-center gap-1">
                                {TROOP_UNIT_IDS.filter((u) => gar[u] > 0).map((uid) => (
                                  <UnitLogo key={uid} unitId={uid} size={24} count={gar[uid]} />
                                ))}
                              </div>

                              {onInspectTown && (
                                <button
                                  type="button"
                                  onClick={() => onInspectTown(hub.id)}
                                  className="p-1.5 rounded-lg bg-[#1C2436] hover:bg-slate-700 text-sky-300"
                                  title="View Town & Wall"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>

                          {threat && faction && (() => {
                            const isCaptured = threat.status === 'captured';
                            const reqTroops =
                              threat.requiredTroops ??
                              getRecaptureRequiredTroops(hub.tier, lv, hub.id, threat.factionId);
                            const hasTroops = isCaptured
                              ? reserveT1Count >= reqTroops
                              : garCount >= reqTroops;
                            const campName = getCampDisplayName(
                              threat.sourceCampId ?? getSourceCampForTown(hub.id)
                            );
                            return (
                              <div className="mt-2 pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2 flex-wrap">
                                <span className="text-[10px] text-slate-300">
                                  {faction.name} ({threat.power} PWR · From {campName})
                                  {isCaptured
                                    ? ` · Needs ${reqTroops} T1 Reserve (${reserveT1Count}/${reqTroops})`
                                    : ` · Defend Needs ${reqTroops} Troops (${garCount}/${reqTroops})`}
                                </span>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onDefendOrRecaptureTown(hub.id);
                                      onClose();
                                    }}
                                    className="px-2.5 py-1 rounded-lg bg-rose-500 hover:bg-rose-400 text-white text-[10px] font-extrabold flex items-center gap-1"
                                  >
                                    <Swords className="w-3 h-3" />
                                    <span>
                                      {isCaptured
                                        ? hasTroops
                                          ? `Recapture (${reqTroops} Troops)`
                                          : `Attack (${reserveT1Count}/${reqTroops})`
                                        : 'Defend'}
                                    </span>
                                  </button>
                                </div>
                              </div>
                            );
                          })()}

                          {isExpanded && (
                            <div className="mt-2.5 pt-2.5 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                              {TROOP_UNIT_IDS.map((uid) => {
                                const def = TROOP_UNITS[uid];
                                const stationed = gar[uid] ?? 0;
                                const avail = reserve[uid] ?? 0;
                                const canAdd =
                                  threat?.status !== 'captured' &&
                                  avail > 0 &&
                                  garCount < cap;
                                return (
                                  <div
                                    key={uid}
                                    className="flex items-center justify-between gap-2 p-1.5 rounded-lg bg-[#151C2B] border border-slate-800"
                                  >
                                    <div className="flex items-center gap-2 min-w-0">
                                      <UnitLogo unitId={uid} size={28} count={stationed} />
                                      <span className="text-[11px] font-bold truncate">
                                        {def.name}
                                      </span>
                                    </div>
                                    <div className="flex items-center gap-1 shrink-0">
                                      <button
                                        type="button"
                                        disabled={stationed <= 0}
                                        onClick={() => onDistributeTroop(hub.id, uid, -1)}
                                        className="w-6 h-6 rounded bg-[#232B3E] hover:bg-slate-600 disabled:opacity-30 text-[10px] font-extrabold"
                                      >
                                        -1
                                      </button>
                                      <button
                                        type="button"
                                        disabled={!canAdd}
                                        onClick={() => onDistributeTroop(hub.id, uid, 1)}
                                        className="w-6 h-6 rounded bg-[#B9D86A] disabled:bg-slate-800 disabled:text-slate-500 text-[#0B0E14] text-[10px] font-extrabold"
                                      >
                                        +1
                                      </button>
                                      <button
                                        type="button"
                                        disabled={!canAdd}
                                        onClick={() => onDistributeTroop(hub.id, uid, 5)}
                                        className="w-6 h-6 rounded bg-sky-400 disabled:bg-slate-800 disabled:text-slate-500 text-[#0B0E14] text-[10px] font-extrabold"
                                      >
                                        +5
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
