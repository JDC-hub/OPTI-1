import React, { useEffect, useRef, useState } from 'react';
import {
  Anvil,
  ArrowUp,
  Backpack,
  Coins,
  Compass,
  Egg,
  Flame,
  Hammer,
  Home,
  LayoutGrid,
  Lock,
  PackageOpen,
  Shield,
  Sparkles,
  Swords,
  Trash2,
  X,
} from 'lucide-react';
import {
  CauldronBuffId,
  ComputedStats,
  EquipSlot,
  FamiliarSkillNodeId,
  GameState,
  GearItem,
  HeroClassId,
  NavTab,
  SpecialPrayerTargetClass,
  TroopTier,
  TroopUnitId,
} from '../types/game';
import {
  CAULDRON_BREWS,
  MAX_HUB_UPGRADE_LEVEL,
  RARITY_CONFIG,
  STAGES,
  canEquipGear,
  getGearStats,
  getWagonIncomeSummary,
  hasTerravoraUnlocked,
  isPrologueCleared,
} from '../data/gameData';
import { formatCompact } from '../utils/format';
import { GearIcon } from './GameArt';
import { PowerBadge, getLevelReadinessClass } from './PowerBadge';
import { OreLogo, RESOURCE_META, ResourceLogo, ResourceSprite } from './ResourceArt';
import {
  FamiliarEggResult,
  FortuneChestResult,
  PrayerRewardItem,
  SanctuaryTab,
  SanctuaryView,
} from './SanctuaryView';
import { RelicPullSummary } from './RelicVaultPanel';
import { BarracksModal } from './BarracksModal';
import {
  HOMESTEAD_STATIONS,
  HomesteadStationId,
  PIXEL_HEIGHT,
  PIXEL_WIDTH,
  createHomesteadBackdrop,
  renderHomesteadFrame,
} from '../pixel/pixelHomestead';
import { sound } from '../utils/sound';

type StationId = Exclude<HomesteadStationId, 'dummy'>;

interface IdleExtras {
  ore?: number;
  essence?: number;
  shards?: number;
}

interface FloatingHit {
  id: number;
  val: number;
  crit: boolean;
  offsetX: number;
}

interface SettlementViewProps {
  state: GameState;
  stats: ComputedStats;
  onCollectIdle: (gold: number, exp: number, extras?: IdleExtras) => void;
  onRestCampfire: () => void;
  onPray: (count: 1 | 10) => PrayerRewardItem[] | null;
  onSetPrayerFocus?: (cls: HeroClassId) => void;
  onExchangeSeal: () => void;
  onSpecialPray?: (count: 1 | 10) => PrayerRewardItem[] | null;
  onSetSpecialPrayerTarget?: (target: SpecialPrayerTargetClass) => void;
  onExchangeSpecialSeal?: () => void;
  onUnlockSkillWithShards: (skillId: string) => void;
  onUpgradeSkill: (skillId: string) => void;
  onQuickUpgradeSkills?: (cls: HeroClassId) => void;
  onAscendSkill: (skillId: string) => void;
  onSmeltRefinedOre: () => void;
  onBuyOre: () => void;
  onQuickUpgradeGear?: () => void;
  onEquipItem: (item: GearItem) => void;
  onSellItem: (uid: string) => void;
  onSalvageItem: (uid: string) => void;
  onAutoEquip: () => void;
  onSellAllLower: () => { count: number; gold: number };
  onSalvageAllLower: () => {
    count: number;
    ore: number;
    refinedOre: number;
    shards: number;
  };
  onNavigate: (tab: NavTab) => void;
  onUpgradeSettlement?: (settlementId: string) => void;
  onTrainTroops: (unitId: TroopUnitId, count: number) => void;
  onQuickTrainTroops?: (unitId: TroopUnitId, count: number) => void;
  onQuickFinishTraining?: () => void;
  onQuickTrainSquad?: (perUnitCount: number) => void;
  onDistributeTroop: (townId: string, unitId: TroopUnitId, delta: number) => void;
  onBulkDistribute: (mode: 'auto_fill' | 'split' | 'recall_all') => void;
  onDefendOrRecaptureTown: (townId: string) => void;
  onAssaultCapturedTown?: (townId: string) => void;
  onOpenWorldTown?: (townId: string) => void;
  onOpenFamiliar?: () => void;
  onOpenAct1Guide?: () => void;
  onFreeDailyPrayer?: () => PrayerRewardItem[] | null;
  onAutoEquipSkills?: () => void;
  onSelectFamiliar?: (id: string) => void;
  onHatchFamiliar?: (id: string) => void;
  onTrainFamiliar?: (id: string) => void;
  onQuickTrainFamiliar?: (id: string) => void;
  onUpgradeFamiliarSkill?: (familiarId: string, nodeId: FamiliarSkillNodeId) => void;
  onPullFamiliarEgg?: (count: 1 | 10) => FamiliarEggResult[] | null;
  onPetFamiliar?: () => void;
  onOpenFortuneChest?: (count: 1 | 10) => FortuneChestResult[] | null;
  onPullRelics?: (
    vaultId: 'water' | 'earth',
    count: 1 | 10 | 50,
    options?: { freeDaily?: boolean }
  ) => RelicPullSummary | null;
  onCraftRelicWithDust?: (relicId: string) => void;
  onEquipRelicSlot?: (slotIndex: number, relicId: string | null) => void;
  onUpgradeRelicSlot?: (slotIndex: number) => void;
  onOpenPowerBreakdown?: () => void;
  onBrewCauldron?: (brewId: CauldronBuffId) => void;
  onToggleAutoGarrison?: () => void;
  onPromoteTroop?: (unitId: TroopUnitId, fromTier: 1 | 2, count: number) => void;
  onStartDispatch?: (defId: string, unitId: TroopUnitId, tier: TroopTier, count: number) => void;
  onClaimDispatch?: (dispatchId: string) => void;
  onAssignPatrol?: (regionId: string, unitId: TroopUnitId, delta: number) => void;
  onClaimPatrol?: (regionId: string) => void;
  onRecallPatrol?: (regionId: string) => void;
}

export const SettlementView: React.FC<SettlementViewProps> = ({
  state,
  stats,
  onCollectIdle,
  onRestCampfire,
  onUpgradeSettlement,
  onPray,
  onSetPrayerFocus,
  onExchangeSeal,
  onSpecialPray,
  onSetSpecialPrayerTarget,
  onExchangeSpecialSeal,
  onUnlockSkillWithShards,
  onUpgradeSkill,
  onQuickUpgradeSkills,
  onAscendSkill,
  onSmeltRefinedOre,
  onBuyOre,
  onQuickUpgradeGear,
  onEquipItem,
  onSellItem,
  onSalvageItem,
  onAutoEquip,
  onSellAllLower,
  onSalvageAllLower,
  onNavigate,
  onTrainTroops,
  onQuickTrainTroops,
  onQuickFinishTraining,
  onQuickTrainSquad,
  onDistributeTroop,
  onBulkDistribute,
  onDefendOrRecaptureTown,
  onOpenWorldTown,
  onOpenFamiliar,
  onOpenAct1Guide,
  onFreeDailyPrayer,
  onAutoEquipSkills,
  onSelectFamiliar,
  onHatchFamiliar,
  onTrainFamiliar,
  onQuickTrainFamiliar,
  onUpgradeFamiliarSkill,
  onPullFamiliarEgg,
  onPetFamiliar,
  onOpenFortuneChest,
  onPullRelics,
  onCraftRelicWithDust,
  onEquipRelicSlot,
  onUpgradeRelicSlot,
  onOpenPowerBreakdown,
  onBrewCauldron,
  onToggleAutoGarrison,
  onPromoteTroop,
  onStartDispatch,
  onClaimDispatch,
  onAssignPatrol,
  onClaimPatrol,
  onRecallPatrol,
}) => {
  const [activeStation, setActiveStation] = useState<StationId | null>(null);
  const [sanctuaryTab, setSanctuaryTab] = useState<SanctuaryTab>('prayer');
  const [hoveredStation, setHoveredStation] = useState<HomesteadStationId | null>(null);
  const [stationsOpen, setStationsOpen] = useState(false);
  const [showVaultedAct1Brews, setShowVaultedAct1Brews] = useState(false);
  const [bagMsg, setBagMsg] = useState<string | null>(null);
  const [lockHint, setLockHint] = useState<string | null>(null);
  const [now, setNow] = useState(Date.now());
  const [dummyHits, setDummyHits] = useState<FloatingHit[]>([]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hitIdRef = useRef(1);
  const hoveredRef = useRef<HomesteadStationId | null>(null);
  const dummyHitTimerRef = useRef(0);

  const activeStationRef = useRef<StationId | null>(activeStation);
  activeStationRef.current = activeStation;

  const statsRef = useRef(stats);
  statsRef.current = stats;

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 2000);
    return () => clearInterval(id);
  }, []);

  // Supply Wagon per-minute accumulation including small conquered hub tributes (max 8h)
  const wagon = getWagonIncomeSummary(state, now);
  const goldPerMin = wagon.totalGoldPerMin;
  const expPerMin = wagon.totalExpPerMin;
  const idleGold = wagon.pendingGold;
  const idleExp = wagon.pendingExp;
  const idleOre = wagon.pendingOre;
  const idleEssence = wagon.pendingEssence;
  const idleShards = wagon.pendingShards;

  const currentStageDef =
    STAGES.find((s) => s.id === state.currentStage) ?? STAGES[0];

  const hasCartReady =
    idleGold >= 2 || idleExp >= 2 || idleOre > 0 || idleEssence > 0 || idleShards > 0;
  const needsRest = state.energy < 300;
  const terraUnlocked = hasTerravoraUnlocked(state);
  const hasSealsReady = state.prayerSeals > 0 || (terraUnlocked && (state.specialPrayerSeals ?? 0) > 0);
  const activeThreatsCount = Object.keys(state.townThreats ?? {}).length;
  const activeTrainDone = (state.trainingQueue ?? []).some(
    (b) => b.completesAt <= now
  );
  const reserveTotal = Object.values(state.armyReserve ?? {}).reduce(
    (sum, n) => sum + (Number(n) || 0),
    0
  );
  const readyDispatchCount = (state.troopDispatches ?? []).filter(
    (d) => d.completesAt <= now
  ).length;
  const smeltReady = (state.materials?.ore ?? 0) >= 8;
  const brewWinsLeft = state.activeCauldronBuff?.battlesRemaining ?? 0;
  const brewReady =
    brewWinsLeft <= 0 &&
    (terraUnlocked
      ? (state.materials?.ochreShard ?? 0) >= 3 ||
        (state.materials?.ironrootAmber ?? 0) >= 3 ||
        (state.materials?.slagQuartz ?? 0) >= 3 ||
        (state.materials?.basaltCore ?? 0) >= 2
      : (state.materials?.emberRoot ?? 0) >= 2 ||
        (state.materials?.tideKelp ?? 0) >= 2 ||
        (state.materials?.iceDew ?? 0) >= 2);
  const prologueCleared = isPrologueCleared(state);
  const prologueRef = useRef(prologueCleared);
  prologueRef.current = prologueCleared;

  const groveReady =
    prologueCleared &&
    state.familiarUnlocked &&
    ((state.materials?.spiritDew ?? 0) >= 3 || (state.materials?.soulFruit ?? 0) >= 1);
  const stationAlertCount =
    (hasSealsReady ? 1 : 0) +
    (groveReady ? 1 : 0) +
    (prologueCleared && (activeThreatsCount > 0 || activeTrainDone || readyDispatchCount > 0) ? 1 : 0) +
    (smeltReady ? 1 : 0) +
    (prologueCleared && brewReady ? 1 : 0);

  const triggerDummyStrike = () => {
    sound.playHit();
    dummyHitTimerRef.current = 0.32;
    const s = statsRef.current;
    const isCrit = Math.random() * 100 < s.critRate;
    const rawDmg = s.atk * (0.94 + Math.random() * 0.14);
    const dmg = Math.max(1, Math.round(isCrit ? rawDmg * (s.critDmg / 100) : rawDmg));
    const hid = hitIdRef.current++;
    const offsetX = Math.round((Math.random() - 0.5) * 28);
    setDummyHits((prev) => [...prev.slice(-4), { id: hid, val: dmg, crit: isCrit, offsetX }]);
    window.setTimeout(() => {
      setDummyHits((prev) => prev.filter((h) => h.id !== hid));
    }, 850);
  };

  const openStation = (id: HomesteadStationId) => {
    sound.playClick();
    if (id === 'dummy') {
      triggerDummyStrike();
      return;
    }
    if (!prologueRef.current && (id === 'familiar' || id === 'barracks' || id === 'cauldron' || id === 'gate')) {
      setLockHint('Break the Siege of Valenport to access this station.');
      window.setTimeout(() => setLockHint(null), 2800);
      return;
    }
    setStationsOpen(false);
    if (id === 'sanctuary') {
      setSanctuaryTab('prayer');
    }
    setActiveStation(id);
  };

  // Crisp 480x280 2D Pixel Homestead Canvas Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const backdrop = createHomesteadBackdrop();
    let raf = 0;
    let lastTs = performance.now();
    let elapsed = 0;

    const toVirtualCoords = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const vx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * PIXEL_WIDTH;
      const vy = ((e.clientY - rect.top) / Math.max(1, rect.height)) * PIXEL_HEIGHT;
      return { vx, vy };
    };

    const hitTestStation = (vx: number, vy: number): HomesteadStationId | null => {
      for (let i = HOMESTEAD_STATIONS.length - 1; i >= 0; i--) {
        const st = HOMESTEAD_STATIONS[i];
        const [hx, hy, hw, hh] = st.hitBox;
        if (vx >= hx && vx <= hx + hw && vy >= hy && vy <= hy + hh) {
          return st.id;
        }
      }
      return null;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (activeStationRef.current) return;
      const { vx, vy } = toVirtualCoords(e);
      const next = hitTestStation(vx, vy);
      if (next !== hoveredRef.current) {
        hoveredRef.current = next;
        setHoveredStation(next);
        canvas.style.cursor = next ? 'pointer' : 'default';
      }
    };

    const onPointerLeave = () => {
      if (hoveredRef.current !== null) {
        hoveredRef.current = null;
        setHoveredStation(null);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (activeStationRef.current) return;
      const { vx, vy } = toVirtualCoords(e);
      const hitStation = hitTestStation(vx, vy);
      if (hitStation) {
        openStation(hitStation);
      }
    };

    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerleave', onPointerLeave);
    canvas.addEventListener('pointerup', onPointerUp);

    const tick = (nowTs: number) => {
      const dt = Math.min(0.05, (nowTs - lastTs) / 1000);
      lastTs = nowTs;
      elapsed += dt;

      if (dummyHitTimerRef.current > 0) {
        dummyHitTimerRef.current = Math.max(0, dummyHitTimerRef.current - dt);
      }

      renderHomesteadFrame(
        ctx,
        backdrop,
        elapsed,
        hoveredRef.current,
        dummyHitTimerRef.current
      );

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  const handleBulkSell = () => {
    const res = onSellAllLower();
    setBagMsg(
      res.count === 0
        ? 'No spare gear to sell.'
        : `Sold ${res.count} spares · +${formatCompact(res.gold)}G`
    );
    setTimeout(() => setBagMsg(null), 3000);
  };

  const handleBulkSalvage = () => {
    const res = onSalvageAllLower();
    setBagMsg(
      res.count === 0
        ? 'No spare gear to salvage.'
        : `Salvaged ${res.count} · +${res.ore} Ore${
            res.refinedOre > 0 ? ` · +${res.refinedOre} Refined` : ''
          } · +${res.shards}✦`
    );
    setTimeout(() => setBagMsg(null), 3000);
  };

  if (activeStation === 'sanctuary') {
    return (
      <SanctuaryView
        state={state}
        initialTab={sanctuaryTab}
        onBackToSettlement={() => setActiveStation(null)}
        onCollectIdle={onCollectIdle}
        onRestCampfire={onRestCampfire}
        onPray={onPray}
        onFreeDailyPrayer={onFreeDailyPrayer}
        onSpecialPray={onSpecialPray}
        onSetSpecialPrayerTarget={onSetSpecialPrayerTarget}
        onSetPrayerFocus={onSetPrayerFocus}
        onExchangeSeal={onExchangeSeal}
        onExchangeSpecialSeal={onExchangeSpecialSeal}
        onUnlockSkillWithShards={onUnlockSkillWithShards}
        onUpgradeSkill={onUpgradeSkill}
        onQuickUpgradeSkills={onQuickUpgradeSkills}
        onAutoEquipSkills={onAutoEquipSkills}
        onAscendSkill={onAscendSkill}
        onSmeltRefinedOre={onSmeltRefinedOre}
        onBuyOre={onBuyOre}
        onSelectFamiliar={onSelectFamiliar}
        onHatchFamiliar={onHatchFamiliar}
        onTrainFamiliar={onTrainFamiliar}
        onQuickTrainFamiliar={onQuickTrainFamiliar}
        onUpgradeFamiliarSkill={onUpgradeFamiliarSkill}
        onPullFamiliarEgg={onPullFamiliarEgg}
        onPetFamiliar={onPetFamiliar}
        onOpenFortuneChest={onOpenFortuneChest}
        onPullRelics={onPullRelics}
        onCraftRelicWithDust={onCraftRelicWithDust}
        onEquipRelicSlot={onEquipRelicSlot}
        onUpgradeRelicSlot={onUpgradeRelicSlot}
      />
    );
  }

  const focusedStationId = hoveredStation;
  const focusedStation = focusedStationId
    ? HOMESTEAD_STATIONS.find((s) => s.id === focusedStationId) ?? null
    : null;

  // Only show floating markers over stations that actually have actionable notifications
  const actionAlerts: Partial<Record<HomesteadStationId, { text: string; tone: string }>> = {};
  if (hasSealsReady) {
    const totalSeals = state.prayerSeals + (terraUnlocked ? state.specialPrayerSeals ?? 0 : 0);
    actionAlerts.sanctuary = {
      text: `${totalSeals} Seal${totalSeals > 1 ? 's' : ''} Ready!`,
      tone: 'border-amber-300 text-amber-200 bg-[#10141C]',
    };
  }
  if (needsRest) {
    actionAlerts.lodge = {
      text: 'Rest · Ready!',
      tone: 'border-sky-400 text-sky-200 bg-[#10141C]',
    };
  }
  if (hasCartReady) {
    actionAlerts.cart = {
      text: `+${formatCompact(idleGold)}G · Ready!`,
      tone: 'border-[#B9D86A] text-[#B9D86A] bg-[#10141C]',
    };
  }
  if (
    prologueCleared &&
    state.familiarUnlocked &&
    ((state.materials.spiritDew ?? 0) >= 3 || (state.materials.soulFruit ?? 0) >= 1)
  ) {
    actionAlerts.familiar = {
      text: 'Grove Ready!',
      tone: 'border-emerald-400 text-emerald-200 bg-[#10141C]',
    };
  }
  const activeThreatCount = prologueCleared ? Object.keys(state.townThreats ?? {}).length : 0;
  const activeQueueCount = prologueCleared ? state.trainingQueue?.length ?? 0 : 0;
  if (activeThreatCount > 0) {
    actionAlerts.barracks = {
      text: `${activeThreatCount} Alert${activeThreatCount > 1 ? 's' : ''}!`,
      tone: 'border-rose-500 text-rose-200 bg-[#1A0D14]',
    };
  } else if (activeQueueCount > 0) {
    actionAlerts.barracks = {
      text: `Training (${activeQueueCount})`,
      tone: 'border-amber-400 text-amber-200 bg-[#10141C]',
    };
  }

  return (
    <div className="relative my-auto w-full max-w-[min(980px,calc((100dvh-132px)*12/7))] lg:max-w-[min(980px,calc((100dvh-108px)*12/7))] max-h-full mx-auto aspect-[12/7] min-h-[180px] rounded-2xl border-2 border-[#0B0E14] pixel-panel overflow-hidden select-none bg-[#0B1222] shadow-2xl">
      {/* Crisp 480x280 2D Pixel Homestead Canvas */}
      <canvas
        ref={canvasRef}
        width={PIXEL_WIDTH}
        height={PIXEL_HEIGHT}
        className="w-full h-full block pixelated touch-none"
      />

      {/* Minimal Top-Left Homestead Title, Hero Power & Stage Tracker */}
      <div className="absolute top-3 left-3 z-20 flex flex-col gap-1.5 pointer-events-none">
        <div className="px-3 py-1.5 rounded-xl bg-[#0B101B]/90 border border-slate-700/90 shadow-lg flex items-center justify-between gap-2.5 pointer-events-auto">
          <div className="min-w-0">
            <div className="text-xs font-extrabold font-pixel text-amber-200 truncate">
              Crossroads Homestead
            </div>
            <div className="text-[10px] text-slate-400 truncate">
              Personal Sanctuary · Click building
            </div>
          </div>
          <PowerBadge
            power={stats.combatPower}
            label="Hero Power"
            iconSize={13}
            onClick={onOpenPowerBreakdown}
            className="shrink-0 text-[11px]"
          />
        </div>

        <button
          type="button"
          onClick={() => onNavigate('portal')}
          className="pointer-events-auto max-w-[240px] px-3 py-1.5 rounded-xl bg-[#0B101B]/90 hover:bg-[#141C2E] border border-slate-700/90 hover:border-[#B9D86A] text-left shadow-lg transition group"
        >
          <div className="flex items-center gap-1.5 text-[10px] font-bold font-mono-num">
            <span
              className={`px-1 py-0.5 rounded border text-[9px] font-extrabold leading-none ${getLevelReadinessClass(
                state.level,
                currentStageDef.enemyLevel ?? 1
              )}`}
            >
              Lv.{currentStageDef.enemyLevel ?? 1}
            </span>
            <PowerBadge
              power={currentStageDef.recommendedCp}
              heroPower={stats.combatPower}
              iconSize={12}
              label="Recommended Power"
            />
            <span className="text-slate-500">·</span>
            <span className="text-slate-300">Rec</span>
          </div>
          <div className="flex items-center justify-between gap-2 mt-0.5">
            <span className="text-[11px] font-extrabold text-white truncate">
              {currentStageDef.code} · {currentStageDef.name}
            </span>
            <span className="text-xs font-bold text-[#B9D86A] group-hover:translate-x-0.5 transition-transform">
              &gt;
            </span>
          </div>
        </button>
      </div>

      {/* Top-Right Act I Guide Chip & Armory Vault Bag */}
      <div className="absolute top-3 right-3 z-20 flex items-center gap-2">
        {prologueCleared && onOpenAct1Guide && (
          <button
            type="button"
            onClick={onOpenAct1Guide}
            className="px-2.5 h-10 rounded-xl bg-[#0B101B]/95 hover:bg-[#161F33] border-2 border-sky-400/80 text-sky-200 text-[11px] font-extrabold font-pixel inline-flex items-center gap-1.5 shadow-lg transition whitespace-nowrap"
            title="View Pelagos Field Guide"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>Pelagos Guide</span>
          </button>
        )}
        <button
          type="button"
          onClick={() => setActiveStation('chest')}
          className="relative w-10 h-10 rounded-xl bg-[#0B101B]/95 hover:bg-[#161F33] border-2 border-[#B9D86A] flex items-center justify-center shadow-lg transition"
          title="Open Armory Vault Inventory"
        >
          <Backpack className="w-5 h-5 text-[#B9D86A]" />
          {state.inventory.length > 0 && (
            <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 border-2 border-[#0B0E14] text-[10px] font-extrabold font-mono-num text-white flex items-center justify-center">
              {state.inventory.length}
            </span>
          )}
        </button>
      </div>

      {lockHint && (
        <div className="absolute top-16 right-3 z-30 max-w-xs px-3 py-1.5 rounded-xl bg-amber-950/95 border border-amber-400/75 text-amber-100 text-[11px] font-bold shadow-xl flex items-center gap-1.5">
          <Lock className="w-3.5 h-3.5 text-amber-300 shrink-0" />
          <span>{lockHint}</span>
        </div>
      )}

      {/* Diegetic Action Alerts & Hover Labels (Exact Non-Overlapping Anchors) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-10">
        {HOMESTEAD_STATIONS.map((st) => {
          const alert = actionAlerts[st.id];
          const isFocused = focusedStationId === st.id;
          if (!alert && !isFocused) return null;
          const xAdjust =
            st.id === 'sanctuary'
              ? 18
              : st.id === 'barracks'
              ? -8
              : st.id === 'cart'
              ? 10
              : 0;
          const yAdjust = st.id === 'sanctuary' ? 42 : 0;
          const leftPct = Math.min(92, Math.max(8, ((st.x + xAdjust) / PIXEL_WIDTH) * 100));
          const topPct = Math.min(88, Math.max(12, ((st.badgeY + yAdjust) / PIXEL_HEIGHT) * 100));
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => openStation(st.id)}
              style={{
                left: `${leftPct}%`,
                top: `${topPct}%`,
              }}
              className={`pointer-events-auto absolute -translate-x-1/2 -translate-y-full px-2 py-0.5 rounded-lg border text-[9px] sm:text-[10px] font-extrabold shadow-lg whitespace-nowrap transition ${
                alert
                  ? alert.tone
                  : 'bg-[#0B101B]/95 border-slate-600 text-white'
              }`}
            >
              {isFocused ? st.label : alert?.text}
            </button>
          );
        })}

        {/* Floating Damage Popups above Training Dummy */}
        {dummyHits.map((hit) => (
          <span
            key={hit.id}
            style={{
              left: `calc(${(386 / PIXEL_WIDTH) * 100}% + ${hit.offsetX}px)`,
              top: `${(174 / PIXEL_HEIGHT) * 100}%`,
            }}
            className={`absolute -translate-x-1/2 -translate-y-full px-1.5 py-0.5 rounded font-mono-num text-xs font-extrabold pointer-events-none drop-shadow animate-damage-pop ${
              hit.crit
                ? 'bg-amber-400 text-[#0B0E14] text-sm'
                : 'text-white bg-[#0B0E14]/85'
            }`}
          >
            {hit.crit ? `CRIT ${hit.val}!` : hit.val}
          </span>
        ))}
      </div>

      {/* Contextual Hover / Proximity Prompt Bar */}
      {focusedStation && (
        <div className="absolute bottom-[74px] left-1/2 -translate-x-1/2 z-20 pointer-events-none">
          <div className="px-3.5 py-1.5 rounded-xl bg-[#0B101B]/95 border border-slate-700 shadow-xl text-center whitespace-nowrap">
            <span className="text-xs font-extrabold text-white">{focusedStation.label}</span>
            <span className="mx-1.5 text-slate-500">·</span>
            <span className="text-[11px] text-slate-300">{focusedStation.subtitle}</span>
          </div>
        </div>
      )}

      {/* Mobile-First Zero-Drag Bottom Action Bar (1-Tap Wagon + Manor + Stations Grid) */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 w-[min(94%,420px)] pointer-events-none">
        <div className="pointer-events-auto grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl bg-[#0B101B]/95 border-2 border-[#0B0E14] shadow-2xl">
          <button
            type="button"
            onClick={() => openStation('cart')}
            className={`relative min-h-[44px] px-2 py-1.5 rounded-xl border text-left flex items-center gap-1.5 transition ${
              hasCartReady
                ? 'bg-[#1D2B1B] border-[#B9D86A]/70 text-[#E4F9A6] hover:brightness-110'
                : 'bg-[#141C2B] border-slate-700/80 text-slate-200 hover:bg-[#1C273B]'
            }`}
          >
            <Coins className="w-4 h-4 text-[#B9D86A] shrink-0" />
            <div className="min-w-0 leading-tight">
              <div className="text-[11px] font-extrabold font-pixel truncate">Wagon</div>
              <div className="text-[9px] font-mono-num text-[#B9D86A] truncate">
                {hasCartReady ? `+${formatCompact(idleGold)}G` : `+${formatCompact(goldPerMin)}G/m`}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => openStation('lodge')}
            className={`relative min-h-[44px] px-2 py-1.5 rounded-xl border text-left flex items-center gap-1.5 transition ${
              needsRest
                ? 'bg-[#281E12] border-amber-400/70 text-amber-100 hover:brightness-110'
                : 'bg-[#141C2B] border-slate-700/80 text-slate-200 hover:bg-[#1C273B]'
            }`}
          >
            <Home className="w-4 h-4 text-amber-300 shrink-0" />
            <div className="min-w-0 leading-tight">
              <div className="text-[11px] font-extrabold font-pixel truncate">Manor</div>
              <div className="text-[9px] font-mono-num text-amber-200/90 truncate">
                {needsRest ? `Rest ${state.energy}/300` : '300/300 Full'}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setStationsOpen((v) => !v);
            }}
            className={`relative min-h-[44px] px-2 py-1.5 rounded-xl border text-left flex items-center gap-1.5 transition ${
              stationsOpen
                ? 'bg-[#22304A] border-sky-400 text-white'
                : 'bg-[#141C2B] border-slate-700/80 text-white hover:bg-[#1C273B]'
            }`}
          >
            <LayoutGrid className="w-4 h-4 text-sky-300 shrink-0" />
            <div className="min-w-0 leading-tight">
              <div className="text-[11px] font-extrabold font-pixel truncate">Stations</div>
              <div className="text-[9px] font-mono-num text-sky-200/90 truncate">
                {stationAlertCount > 0 ? `${stationAlertCount} Ready` : '9 Buildings'}
              </div>
            </div>
            {stationAlertCount > 0 && (
              <span className="absolute -top-1.5 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-amber-400 border-2 border-[#0B0E14] text-[10px] font-extrabold font-mono-num text-[#0B0E14] flex items-center justify-center">
                {stationAlertCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* 3x3 Town Stations Grid Sheet (Zero Horizontal Scrolling on Mobile) */}
      {stationsOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/65 flex items-end sm:items-center justify-center p-3 pb-4"
          onClick={() => setStationsOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-[#111725] border-2 border-[#0B0E14] pixel-panel p-3.5 text-white shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <LayoutGrid className="w-4 h-4 text-sky-300" />
                <div>
                  <div className="text-xs font-extrabold font-pixel text-white">
                    Crossroads Stations
                  </div>
                  <div className="text-[10px] text-slate-400">
                    Tap any building in town or launch directly below
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setStationsOpen(false)}
                aria-label="Close Stations"
                className="w-8 h-8 rounded-lg bg-[#1A2336] hover:bg-slate-700 flex items-center justify-center text-slate-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => openStation('sanctuary')}
                className={`relative min-h-[60px] p-2 rounded-xl border text-left flex flex-col justify-between transition ${
                  hasSealsReady
                    ? 'bg-[#1F1A12] border-amber-400/60 hover:bg-[#2B2316]'
                    : 'bg-[#171F30] border-slate-800 hover:bg-[#1F2940]'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
                  <span className="text-[9px] font-mono-num font-extrabold text-amber-200">
                    {hasSealsReady ? `${state.prayerSeals} Seals` : `${state.starShards}✦`}
                  </span>
                </div>
                <div className="text-[11px] font-extrabold text-amber-100 leading-tight mt-1">
                  Sanctuary
                </div>
              </button>

              <button
                type="button"
                onClick={() => openStation('familiar')}
                className={`relative min-h-[60px] p-2 rounded-xl border text-left flex flex-col justify-between transition ${
                  !prologueCleared
                    ? 'bg-[#10141F] border-slate-800/80 opacity-60'
                    : groveReady
                    ? 'bg-[#10241D] border-emerald-400/60 hover:bg-[#163127]'
                    : 'bg-[#171F30] border-slate-800 hover:bg-[#1F2940]'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  {prologueCleared ? (
                    <Egg className="w-4 h-4 text-emerald-300 shrink-0" />
                  ) : (
                    <Lock className="w-4 h-4 text-slate-500 shrink-0" />
                  )}
                  <span className="text-[9px] font-mono-num font-extrabold text-emerald-200">
                    {!prologueCleared
                      ? 'Siege'
                      : groveReady
                      ? 'Ready!'
                      : `${Object.values(state.ownedFamiliars ?? {}).filter((lv) => lv > 0).length} Bond`}
                  </span>
                </div>
                <div className="text-[11px] font-extrabold text-emerald-100 leading-tight mt-1">
                  Grove
                </div>
              </button>

              <button
                type="button"
                onClick={() => openStation('barracks')}
                className={`relative min-h-[60px] p-2 rounded-xl border text-left flex flex-col justify-between transition ${
                  !prologueCleared
                    ? 'bg-[#10141F] border-slate-800/80 opacity-60'
                    : activeThreatsCount > 0 || activeTrainDone || readyDispatchCount > 0
                    ? 'bg-[#28151B] border-rose-400/70 hover:bg-[#351B23]'
                    : 'bg-[#171F30] border-slate-800 hover:bg-[#1F2940]'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  {prologueCleared ? (
                    <Shield className="w-4 h-4 text-orange-400 shrink-0" />
                  ) : (
                    <Lock className="w-4 h-4 text-slate-500 shrink-0" />
                  )}
                  <span className="text-[9px] font-mono-num font-extrabold text-orange-200">
                    {!prologueCleared
                      ? 'Siege'
                      : activeThreatsCount > 0
                      ? `${activeThreatsCount} Alerts`
                      : readyDispatchCount > 0
                      ? `${readyDispatchCount} Claim`
                      : activeTrainDone
                      ? 'Ready!'
                      : `${reserveTotal} Troops`}
                  </span>
                </div>
                <div className="text-[11px] font-extrabold text-orange-100 leading-tight mt-1">
                  Barracks
                </div>
              </button>

              <button
                type="button"
                onClick={() => openStation('lodge')}
                className={`relative min-h-[60px] p-2 rounded-xl border text-left flex flex-col justify-between transition ${
                  needsRest
                    ? 'bg-[#251C11] border-amber-400/60 hover:bg-[#302416]'
                    : 'bg-[#171F30] border-slate-800 hover:bg-[#1F2940]'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <Home className="w-4 h-4 text-amber-300 shrink-0" />
                  <span className="text-[9px] font-mono-num font-extrabold text-amber-200">
                    {state.energy}/300
                  </span>
                </div>
                <div className="text-[11px] font-extrabold text-amber-100 leading-tight mt-1">
                  Manor
                </div>
              </button>

              <button
                type="button"
                onClick={() => openStation('chest')}
                className="relative min-h-[60px] p-2 rounded-xl border bg-[#171F30] border-slate-800 hover:bg-[#1F2940] text-left flex flex-col justify-between transition"
              >
                <div className="flex items-center justify-between gap-1">
                  <PackageOpen className="w-4 h-4 text-amber-300 shrink-0" />
                  <span className="text-[9px] font-mono-num font-extrabold text-amber-200">
                    {state.inventory.length} Gear
                  </span>
                </div>
                <div className="text-[11px] font-extrabold text-amber-100 leading-tight mt-1">
                  Vault
                </div>
              </button>

              <button
                type="button"
                onClick={() => openStation('cart')}
                className={`relative min-h-[60px] p-2 rounded-xl border text-left flex flex-col justify-between transition ${
                  hasCartReady
                    ? 'bg-[#182616] border-[#B9D86A]/65 hover:bg-[#21331D]'
                    : 'bg-[#171F30] border-slate-800 hover:bg-[#1F2940]'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <Coins className="w-4 h-4 text-[#B9D86A] shrink-0" />
                  <span className="text-[9px] font-mono-num font-extrabold text-[#B9D86A]">
                    {hasCartReady ? `+${formatCompact(idleGold)}G` : `+${formatCompact(goldPerMin)}/m`}
                  </span>
                </div>
                <div className="text-[11px] font-extrabold text-[#E4F9A6] leading-tight mt-1">
                  Wagon
                </div>
              </button>

              <button
                type="button"
                onClick={() => openStation('smithy')}
                className={`relative min-h-[60px] p-2 rounded-xl border text-left flex flex-col justify-between transition ${
                  smeltReady
                    ? 'bg-[#112130] border-sky-400/60 hover:bg-[#162C40]'
                    : 'bg-[#171F30] border-slate-800 hover:bg-[#1F2940]'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <Anvil className="w-4 h-4 text-sky-300 shrink-0" />
                  <span className="text-[9px] font-mono-num font-extrabold text-sky-200">
                    {smeltReady ? 'Smelt!' : `${state.materials?.ore ?? 0} Ore`}
                  </span>
                </div>
                <div className="text-[11px] font-extrabold text-sky-100 leading-tight mt-1">
                  Smithy
                </div>
              </button>

              <button
                type="button"
                onClick={() => openStation('cauldron')}
                className={`relative min-h-[60px] p-2 rounded-xl border text-left flex flex-col justify-between transition ${
                  !prologueCleared
                    ? 'bg-[#10141F] border-slate-800/80 opacity-60'
                    : brewReady || brewWinsLeft > 0
                    ? 'bg-[#261812] border-orange-400/60 hover:bg-[#332018]'
                    : 'bg-[#171F30] border-slate-800 hover:bg-[#1F2940]'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  {prologueCleared ? (
                    <Flame className="w-4 h-4 text-orange-400 shrink-0" />
                  ) : (
                    <Lock className="w-4 h-4 text-slate-500 shrink-0" />
                  )}
                  <span className="text-[9px] font-mono-num font-extrabold text-orange-200">
                    {!prologueCleared
                      ? 'Siege'
                      : brewWinsLeft > 0
                      ? `${brewWinsLeft} Wins`
                      : brewReady
                      ? 'Brew!'
                      : 'Idle'}
                  </span>
                </div>
                <div className="text-[11px] font-extrabold text-orange-100 leading-tight mt-1">
                  Cauldron
                </div>
              </button>

              <button
                type="button"
                onClick={() => openStation('gate')}
                className={`relative min-h-[60px] p-2 rounded-xl border text-left flex flex-col justify-between transition ${
                  !prologueCleared
                    ? 'bg-[#10141F] border-slate-800/80 opacity-60'
                    : 'bg-[#171F30] border-slate-800 hover:bg-[#1F2940]'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  {prologueCleared ? (
                    <Compass className="w-4 h-4 text-cyan-300 shrink-0" />
                  ) : (
                    <Lock className="w-4 h-4 text-slate-500 shrink-0" />
                  )}
                  <span className="text-[9px] font-mono-num font-extrabold text-cyan-200">
                    {prologueCleared ? 'Map · Fight' : 'Siege'}
                  </span>
                </div>
                <div className="text-[11px] font-extrabold text-cyan-100 leading-tight mt-1">
                  Waystone
                </div>
              </button>
            </div>

            {prologueCleared && (
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setStationsOpen(false);
                    onNavigate('harbour');
                  }}
                  className="min-h-[42px] px-3 py-2 rounded-xl bg-[#142033] hover:bg-[#1B2C47] border border-sky-500/45 text-sky-200 text-xs font-extrabold flex items-center justify-center gap-1.5 transition"
                >
                  <Coins className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                  <span>Valenport Harbour</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStationsOpen(false);
                    onNavigate('reputation');
                  }}
                  className="min-h-[42px] px-3 py-2 rounded-xl bg-[#241E12] hover:bg-[#312817] border border-amber-500/45 text-amber-200 text-xs font-extrabold flex items-center justify-center gap-1.5 transition"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span>Reputation</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= BARRACKS & GARRISON DIRECTORY MODAL ================= */}
      {activeStation === 'barracks' && (
        <BarracksModal
          state={state}
          initialTab="train"
          showTrainTab
          onClose={() => setActiveStation(null)}
          onTrainTroops={onTrainTroops}
          onQuickTrainTroops={onQuickTrainTroops}
          onQuickFinishTraining={onQuickFinishTraining}
          onQuickTrainSquad={onQuickTrainSquad}
          onDistributeTroop={onDistributeTroop}
          onBulkDistribute={onBulkDistribute}
          onToggleAutoGarrison={onToggleAutoGarrison}
          onPromoteTroop={onPromoteTroop}
          onStartDispatch={onStartDispatch}
          onClaimDispatch={onClaimDispatch}
          onAssignPatrol={onAssignPatrol}
          onClaimPatrol={onClaimPatrol}
          onRecallPatrol={onRecallPatrol}
          onInspectTown={
            onOpenWorldTown
              ? (townId) => {
                  setActiveStation(null);
                  onOpenWorldTown(townId);
                }
              : undefined
          }
          onDefendOrRecaptureTown={onDefendOrRecaptureTown}
        />
      )}

      {/* ================= STATION INTERACTION MODALS ================= */}
      {activeStation && activeStation !== 'barracks' && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#1B202C] border-2 border-[#0B0E14] pixel-panel text-white p-4 shadow-2xl">
            {/* ARMORY VAULT CHEST = INVENTORY MODAL */}
            {activeStation === 'chest' && (
              <>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <PackageOpen className="w-5 h-5 text-amber-300" />
                    <h3 className="text-sm font-extrabold font-pixel text-white">
                      Armory Vault · Inventory ({state.inventory.length})
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveStation(null)}
                    className="p-1 rounded-lg bg-[#131722] text-slate-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap mb-3">
                  <button
                    type="button"
                    onClick={onAutoEquip}
                    className="pixel-btn px-2.5 py-1.5 rounded-lg bg-[#B9D86A] border border-[#0B0E14] text-[#0B0E14] text-xs font-extrabold"
                  >
                    Auto-Equip
                  </button>
                  <button
                    type="button"
                    onClick={handleBulkSell}
                    className="pixel-btn flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#252B3B] border border-slate-600 hover:border-amber-400 text-xs font-bold text-amber-300"
                  >
                    <Coins className="w-3.5 h-3.5" />
                    <span>Sell Spares</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleBulkSalvage}
                    className="pixel-btn flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#252B3B] border border-slate-600 hover:border-rose-400 text-xs font-bold text-slate-100"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                    <span>Salvage</span>
                  </button>
                </div>

                {bagMsg && (
                  <div className="mb-3 px-3 py-2 rounded-lg bg-emerald-950/70 border border-emerald-500/50 text-xs font-semibold text-emerald-300">
                    {bagMsg}
                  </div>
                )}

                {state.inventory.length === 0 ? (
                  <div className="py-6 text-center text-xs text-slate-400 flex flex-col items-center gap-1.5">
                    <Swords className="w-5 h-5 text-slate-500" />
                    <span>Armory Vault is empty. Defeat enemies or explore realms for gear!</span>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-2 max-h-72 overflow-y-auto pr-1">
                    {state.inventory.map((item) => {
                      const rar = RARITY_CONFIG[item.rarity];
                      const equippedSlot = state.equipped[item.slot as EquipSlot];
                      const slotLv = state.slotLevels?.[item.slot as EquipSlot] ?? 1;
                      const canEquip = canEquipGear(item, state.heroClass);
                      const gs = getGearStats(item, slotLv);
                      const statParts = [
                        gs.atk > 0 ? `ATK +${gs.atk}` : null,
                        gs.def > 0 ? `DEF +${gs.def}` : null,
                        gs.hp > 0 ? `HP +${gs.hp}` : null,
                        gs.spd > 0 ? `SPD +${gs.spd}` : null,
                      ].filter(Boolean);

                      return (
                        <div
                          key={item.uid}
                          className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#141822] border border-slate-700"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div
                              className={`w-10 h-10 rounded-xl border-2 bg-[#0B0E14] flex items-center justify-center shrink-0 ${rar.ring}`}
                            >
                              <GearIcon slot={item.slot} variant={item.styleVariant} tier={item.tier ?? 0} name={item.name} size={28} />
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs font-bold text-white truncate">
                                  {item.name}
                                </span>
                                {typeof item.gearLevel === 'number' && (
                                  <span className="px-1 py-0.5 rounded bg-cyan-950/75 border border-cyan-500/40 text-cyan-200 text-[9px] font-bold font-mono-num shrink-0">
                                    Lv.{item.gearLevel}
                                    {item.levelLocked ? (item.gearLevel === 60 ? ' LOCK' : ' MAX') : ''}
                                  </span>
                                )}
                                {!canEquip && (
                                  <span className="px-1.5 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-500/40 text-[9px] font-bold shrink-0">
                                    {item.classVariant === 'swordsman' ? 'Sword Only' : 'Staff Only'}
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] text-slate-400 font-mono-num">
                                <span className={`font-bold ${rar.text}`}>{rar.label}</span> · T{item.tier ?? 0}{' '}
                                {equippedSlot
                                  ? `· Replaces ${equippedSlot.name}`
                                  : '· Slot Empty'}
                              </div>
                              <div className="text-[10px] text-slate-300 font-mono-num">
                                {statParts.join(' · ')}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => onSellItem(item.uid)}
                              className="px-2 py-1.5 rounded-lg bg-[#252B3B] hover:bg-amber-900/60 text-amber-300 text-[11px] font-bold"
                            >
                              {rar.sellGold}G
                            </button>
                            <button
                              type="button"
                              onClick={() => onSalvageItem(item.uid)}
                              className="px-2 py-1.5 rounded-lg bg-[#252B3B] hover:bg-rose-900/60 text-slate-200 text-[11px] font-bold"
                            >
                              <Hammer className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={!canEquip}
                              onClick={() => onEquipItem(item)}
                              className="px-2.5 py-1.5 rounded-lg bg-[#B9D86A] text-[#0B0E14] text-xs font-extrabold hover:brightness-105 disabled:opacity-30"
                            >
                              Equip
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}

            {/* SUPPLY WAGON MODAL */}
            {activeStation === 'cart' && (
              <>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Coins className="w-5 h-5 text-[#B9D86A]" />
                    <h3 className="text-sm font-extrabold font-pixel text-white">
                      Merchant Supply Wagon
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveStation(null)}
                    className="p-1 rounded-lg bg-[#131722] text-slate-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-2.5 rounded-xl bg-[#131722] border border-slate-700 text-[11px] font-mono-num text-slate-300 mb-3 space-y-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span>
                      Total:{' '}
                      <span className="text-amber-300 font-bold">+{goldPerMin}G/min</span> ·{' '}
                      <span className="text-[#B9D86A] font-bold">+{expPerMin} EXP/min</span>
                    </span>
                    <span className="text-slate-500">·</span>
                    <span className="text-slate-400">
                      Base +{wagon.baseGoldPerMin}G · Territory +{wagon.territoryGoldPerMin}G
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400">
                    Accumulates Ore, Essence &amp; Shards (8h cap).
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3 font-mono-num">
                  <div className="p-2.5 rounded-xl bg-[#131722] border border-amber-500/30 flex items-center gap-2">
                    <ResourceSprite kind="gold" size={22} />
                    <div>
                      <div className="text-[10px] text-slate-400">Gold</div>
                      <div className="text-xs font-extrabold text-amber-300">
                        +{formatCompact(idleGold)}
                      </div>
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#131722] border border-[#B9D86A]/30 flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-[#B9D86A] shrink-0" />
                    <div>
                      <div className="text-[10px] text-slate-400">Hero EXP</div>
                      <div className="text-xs font-extrabold text-[#B9D86A]">
                        +{formatCompact(idleExp)}
                      </div>
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#131722] border border-amber-700/40 flex items-center gap-2">
                    <ResourceSprite kind="ore" size={22} />
                    <div>
                      <div className="text-[10px] text-slate-400">Ore</div>
                      <div className="text-xs font-extrabold text-amber-200">+{idleOre}</div>
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#131722] border border-emerald-500/30 flex items-center gap-2">
                    <ResourceSprite kind="skillEssence" size={22} />
                    <div>
                      <div className="text-[10px] text-slate-400">Essence</div>
                      <div className="text-xs font-extrabold text-emerald-300">+{idleEssence}</div>
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#131722] border border-orange-500/30 flex items-center gap-2 col-span-2 sm:col-span-2">
                    <ResourceSprite kind="starShards" size={22} />
                    <div>
                      <div className="text-[10px] text-slate-400">Star Shards</div>
                      <div className="text-xs font-extrabold text-orange-300">+{idleShards}</div>
                    </div>
                  </div>
                </div>

                {/* Conquered Hub Wagon Tribute & Upgrades */}
                <div className="mb-3 rounded-xl bg-[#131722] border border-slate-700/90 p-2.5">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[11px] font-extrabold font-pixel text-amber-200">
                      Conquered Hubs ({wagon.conqueredHubs.length})
                    </span>
                    <div className="flex items-center gap-2 text-[10px] font-mono-num text-slate-300">
                      <span className="inline-flex items-center gap-1 text-amber-400 font-bold">
                        <ResourceSprite kind="wood" size={12} />
                        {state.materials.wood ?? 0}
                      </span>
                      <span className="inline-flex items-center gap-1 text-slate-300 font-bold">
                        <ResourceSprite kind="stone" size={12} />
                        {state.materials.stone ?? 0}
                      </span>
                    </div>
                  </div>

                  {wagon.conqueredHubs.length === 0 ? (
                    <div className="text-[11px] text-slate-400 py-1.5">
                      Clear Settlements, Cities, or Valenport Prologue on the World Map to receive passive hub tribute.
                    </div>
                  ) : (
                    <div className="max-h-44 overflow-y-auto flex flex-col gap-1.5 pr-0.5">
                      {wagon.conqueredHubs.map((hub) => {
                        const canPay =
                          hub.nextCost !== null &&
                          state.gold >= hub.nextCost.gold &&
                          (state.materials.wood ?? 0) >= hub.nextCost.wood &&
                          (state.materials.stone ?? 0) >= hub.nextCost.stone;
                        return (
                          <div
                            key={hub.id}
                            className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-[#1A202E] border border-slate-700/80"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="text-[11px] font-extrabold text-white truncate">
                                  {hub.name}
                                </span>
                                <span className="px-1.5 py-0.5 rounded bg-slate-800 text-[9px] font-bold uppercase text-sky-300">
                                  {hub.tier}
                                </span>
                                <span className="text-[10px] font-extrabold font-mono-num text-amber-300">
                                  Lv.{hub.level}
                                </span>
                              </div>
                              <div className="text-[10px] font-mono-num text-slate-400">
                                {hub.isCaptured ? (
                                  <span className="text-rose-400 font-bold">
                                    Captured (0G/m · Recapture on World Map)
                                  </span>
                                ) : (
                                  <>
                                    +{hub.goldPerMin}G/m · +{hub.expPerMin} EXP/m
                                  </>
                                )}
                              </div>
                            </div>

                            {hub.nextCost && onUpgradeSettlement ? (
                              <button
                                type="button"
                                disabled={!canPay}
                                onClick={() => onUpgradeSettlement(hub.id)}
                                className="shrink-0 px-2 py-1 rounded-lg bg-[#B9D86A] text-[#0B0E14] text-[10px] font-extrabold font-mono-num inline-flex items-center gap-1.5 disabled:opacity-40"
                              >
                                <ArrowUp className="w-3 h-3" />
                                <span>{hub.nextCost.gold}G</span>
                                <span className="inline-flex items-center gap-0.5">
                                  <ResourceSprite kind="wood" size={11} />
                                  {hub.nextCost.wood}
                                </span>
                                <span className="inline-flex items-center gap-0.5">
                                  <ResourceSprite kind="stone" size={11} />
                                  {hub.nextCost.stone}
                                </span>
                              </button>
                            ) : (
                              <span className="px-2 py-1 rounded-lg bg-slate-800 text-amber-300 text-[10px] font-extrabold font-mono-num shrink-0">
                                MAX Lv.{MAX_HUB_UPGRADE_LEVEL}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  disabled={!hasCartReady}
                  onClick={() => {
                    onCollectIdle(idleGold, idleExp, {
                      ore: idleOre,
                      essence: idleEssence,
                      shards: idleShards,
                    });
                    setActiveStation(null);
                  }}
                  className="pixel-btn w-full py-2.5 rounded-xl bg-[#B9D86A] border-2 border-[#0B0E14] text-[#0B0E14] text-xs font-extrabold disabled:opacity-40"
                >
                  {hasCartReady ? 'Collect Wagon Supplies' : 'Gathering Supplies...'}
                </button>
              </>
            )}

            {/* VANGUARD MANOR MODAL */}
            {activeStation === 'lodge' && (
              <>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Home className="w-5 h-5 text-amber-300" />
                    <h3 className="text-sm font-extrabold font-pixel text-white">
                      Vanguard Manor
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveStation(null)}
                    className="p-1 rounded-lg bg-[#131722] text-slate-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2 mb-3 font-mono-num">
                  <div className="p-3 rounded-xl bg-[#131722] border border-slate-700">
                    <div className="text-[10px] text-slate-400">Hero Level &amp; Power</div>
                    <div className="text-sm font-extrabold text-white flex items-center gap-2 flex-wrap">
                      <span>Lv.{state.level}</span>
                      <PowerBadge
                        power={stats.combatPower}
                        iconSize={13}
                        label="Hero Power"
                        onClick={() => {
                          setActiveStation(null);
                          onOpenPowerBreakdown?.();
                        }}
                      />
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#131722] border border-slate-700">
                    <div className="text-[10px] text-slate-400">Current Energy</div>
                    <div className="text-sm font-extrabold text-sky-300">
                      {state.energy} / 300
                    </div>
                    <div className="text-[9px] text-slate-400 mt-0.5 leading-tight">
                      1⚡ story reclear · extra sweeps · instant gather
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={!needsRest}
                  onClick={() => {
                    onRestCampfire();
                    setActiveStation(null);
                  }}
                  className="pixel-btn w-full py-2.5 rounded-xl bg-sky-500 border-2 border-[#0B0E14] text-white text-xs font-extrabold disabled:opacity-40"
                >
                  {needsRest ? 'Rest & Restore Energy (300/300)' : 'Energy Already Full'}
                </button>
              </>
            )}

            {/* CAULDRON HEARTH MODAL */}
            {activeStation === 'cauldron' && (
              <>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Flame className="w-5 h-5 text-amber-400" />
                    <div>
                      <h3 className="text-sm font-extrabold font-pixel text-white">
                        Potion Cauldron
                      </h3>
                      <p className="text-[10px] text-slate-400">
                        Brew modest regional tonics · Tap any logo for source
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveStation(null)}
                    className="p-1 rounded-lg bg-[#131722] text-slate-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {state.activeCauldronBuff && state.activeCauldronBuff.battlesRemaining > 0 && (
                  <div className="mb-3 p-2.5 rounded-xl bg-amber-950/40 border border-amber-500/50 flex items-center justify-between text-xs">
                    <span className="font-bold text-amber-200">
                      Active: {state.activeCauldronBuff.name}
                    </span>
                    <span className="font-mono-num text-amber-300 font-extrabold">
                      {state.activeCauldronBuff.battlesRemaining} wins left
                    </span>
                  </div>
                )}

                <div className="flex flex-col gap-2.5 max-h-[58vh] overflow-y-auto pr-0.5">
                  {CAULDRON_BREWS.filter((brew) =>
                    terraUnlocked ? brew.act === 2 || showVaultedAct1Brews : brew.act === 1
                  ).map((brew) => {
                    const ingStates = brew.ingredients.map((ing) => {
                      const owned =
                        ing.kind === 'gold'
                          ? state.gold
                          : state.materials[ing.kind] ?? 0;
                      const missing = Math.max(0, ing.amount - owned);
                      return {
                        ...ing,
                        owned,
                        missing,
                        met: missing === 0,
                        meta: RESOURCE_META[ing.kind],
                      };
                    });
                    const canPay = ingStates.every((i) => i.met);

                    return (
                      <div
                        key={brew.id}
                        className="p-3 rounded-xl bg-[#131722] border border-slate-700 flex flex-col gap-2"
                      >
                        <div className="flex items-start justify-between gap-2.5">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span
                                className="text-xs font-extrabold font-pixel"
                                style={{ color: brew.color }}
                              >
                                {brew.name}
                              </span>
                              <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-[9px] font-bold text-slate-300">
                                {brew.continentTag}
                              </span>
                              {terraUnlocked && brew.act === 1 && (
                                <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-sky-500/40 text-[9px] font-bold text-sky-300">
                                  Pelagos Brew
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-200 mt-0.5">{brew.desc}</div>
                          </div>
                          <button
                            type="button"
                            disabled={!canPay || !onBrewCauldron}
                            onClick={() => onBrewCauldron?.(brew.id)}
                            className="pixel-btn shrink-0 px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 border border-[#0B0E14] text-[#0B0E14] text-xs font-extrabold disabled:opacity-40"
                          >
                            Brew
                          </button>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          {ingStates.map((ing) => (
                            <div
                              key={ing.kind}
                              className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg border text-[10px] font-mono-num ${
                                ing.met
                                  ? 'bg-emerald-950/35 border-emerald-500/45 text-emerald-200'
                                  : 'bg-[#0B0E14] border-rose-500/40 text-slate-200'
                              }`}
                            >
                              <ResourceLogo kind={ing.kind} size={24} />
                              <div className="leading-tight">
                                <div className="font-extrabold">
                                  {ing.owned}/{ing.amount} {ing.meta.shortLabel}
                                </div>
                                <div
                                  className={`text-[9px] font-bold ${
                                    ing.met ? 'text-emerald-300' : 'text-rose-300'
                                  }`}
                                >
                                  {ing.met ? 'Ready' : `Need ${ing.missing} more`}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}

                  {terraUnlocked && (
                    <button
                      type="button"
                      onClick={() => setShowVaultedAct1Brews((v) => !v)}
                      className="px-3 py-1.5 rounded-lg bg-[#0D1119] hover:bg-[#131926] border border-slate-800 text-[10px] font-bold text-slate-400 hover:text-slate-200 flex items-center justify-between"
                    >
                      <span>
                        {showVaultedAct1Brews ? 'Hide Pelagos Brews' : 'Show Pelagos Brews (4)'}
                      </span>
                      <span>{showVaultedAct1Brews ? '−' : '+'}</span>
                    </button>
                  )}
                </div>
              </>
            )}

            {/* MEDIEVAL SPIRIT NESTING GROVE MODAL (NO GACHA MACHINE!) */}
            {activeStation === 'familiar' && (
              <>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Egg className="w-5 h-5 text-emerald-300" />
                    <h3 className="text-sm font-extrabold font-pixel text-emerald-200">
                      Spirit Nesting Grove
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveStation(null)}
                    className="p-1 rounded-lg bg-[#131722] text-slate-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="p-4 rounded-xl bg-[#131722] border border-emerald-500/30 text-center flex flex-col items-center gap-2.5">
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-9 rounded-full bg-gradient-to-b from-sky-200 to-sky-500 border-2 border-[#0B0E14] shadow-md inline-block" />
                    <span className="w-8 h-10 rounded-full bg-gradient-to-b from-amber-100 to-amber-400 border-2 border-[#0B0E14] shadow-md inline-block -mt-1.5" />
                    <span className="w-7 h-9 rounded-full bg-gradient-to-b from-pink-200 to-rose-400 border-2 border-[#0B0E14] shadow-md inline-block" />
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {state.familiarUnlocked ? (
                      <>
                        Your Spirit Nesting Grove is awakened! Hatch companions, feed{' '}
                        <span className="text-cyan-300 font-bold">Spirit Dew</span>, and awaken{' '}
                        <span className="text-white font-bold">Familiar Skill Trees</span>.
                      </>
                    ) : (
                      <>
                        Three dormant Spirit Eggs rest within the mossy hearth-nest.{' '}
                        <span className="text-white font-bold">Break the Siege of Valenport</span> to hatch your
                        first Spirit Familiar!
                      </>
                    )}
                  </p>
                  {state.familiarUnlocked && onOpenFamiliar ? (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveStation(null);
                        onOpenFamiliar();
                      }}
                      className="pixel-btn mt-1 px-4 py-2 rounded-xl bg-emerald-400 border-2 border-[#0B0E14] text-[#0B0E14] text-xs font-extrabold"
                    >
                      Open Nesting Grove
                    </button>
                  ) : (
                    <span className="text-[11px] font-bold text-emerald-300">
                      {state.familiarUnlocked ? 'Hatched & Active' : 'Unlocks at Prologue V Clear'}
                    </span>
                  )}
                </div>
              </>
            )}

            {/* SMITHY & ORE REFINERY MODAL */}
            {activeStation === 'smithy' && (
              <>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Anvil className="w-5 h-5 text-sky-300" />
                    <h3 className="text-sm font-extrabold font-pixel text-white">
                      Crossroads Smithy
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveStation(null)}
                    className="p-1 rounded-lg bg-[#131722] text-slate-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2 mb-3 text-[11px] font-mono-num">
                  <div className="p-2.5 rounded-xl bg-[#131722] border border-amber-700/50 flex flex-col items-center text-center gap-1">
                    <OreLogo tier="ore" size={40} />
                    <div className="text-amber-200 font-bold">Ore</div>
                    <div className="text-xs font-extrabold text-white">{state.materials.ore}</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#131722] border border-sky-700/60 flex flex-col items-center text-center gap-1">
                    <OreLogo tier="refinedOre" size={40} />
                    <div className="text-sky-300 font-bold">Refined Ore</div>
                    <div className="text-xs font-extrabold text-white">
                      {state.materials.refinedOre}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#131722] border border-purple-700/60 flex flex-col items-center text-center gap-1">
                    <OreLogo tier="astralOre" size={40} />
                    <div className="text-purple-300 font-bold">Astral Ore</div>
                    <div className="text-xs font-extrabold text-white">
                      {state.materials.astralOre}
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  {onQuickUpgradeGear && (
                    <button
                      type="button"
                      onClick={onQuickUpgradeGear}
                      className="pixel-btn py-2.5 px-3 rounded-xl bg-[#B9D86A] border-2 border-[#0B0E14] text-[#0B0E14] text-xs font-extrabold flex items-center justify-center gap-1.5"
                    >
                      <ArrowUp className="w-4 h-4 stroke-[3]" />
                      <span>Quick Upgrade All Gear (Equalize Lowest First)</span>
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={state.materials.ore < 8 || state.gold < 90}
                    onClick={onSmeltRefinedOre}
                    className="pixel-btn py-2.5 px-3 rounded-xl bg-sky-500 border-2 border-[#0B0E14] text-white text-xs font-extrabold font-mono-num flex items-center justify-center gap-2 disabled:opacity-40"
                  >
                    <span className="inline-flex items-center gap-1">
                      <ResourceSprite kind="refinedOre" size={16} />
                      <span>+1</span>
                    </span>
                    <span className="opacity-70">←</span>
                    <span className="inline-flex items-center gap-1">
                      <ResourceSprite kind="ore" size={14} />
                      <span>8</span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <ResourceSprite kind="gold" size={14} />
                      <span>90</span>
                    </span>
                  </button>
                  <button
                    type="button"
                    disabled={state.gold < 120}
                    onClick={onBuyOre}
                    className="pixel-btn py-2.5 px-3 rounded-xl bg-amber-400 border-2 border-[#0B0E14] text-[#0B0E14] text-xs font-extrabold font-mono-num flex items-center justify-center gap-2 disabled:opacity-40"
                  >
                    <span className="inline-flex items-center gap-1">
                      <ResourceSprite kind="ore" size={16} />
                      <span>+2</span>
                    </span>
                    <span className="opacity-60">·</span>
                    <span className="inline-flex items-center gap-1">
                      <ResourceSprite kind="gold" size={14} />
                      <span>120</span>
                    </span>
                  </button>
                </div>
              </>
            )}

            {/* WORLD WAYSTONE MODAL */}
            {activeStation === 'gate' && (
              <>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Compass className="w-5 h-5 text-sky-300" />
                    <h3 className="text-sm font-extrabold font-pixel text-white">
                      World Waystone
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveStation(null)}
                    className="p-1 rounded-lg bg-[#131722] text-slate-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveStation(null);
                      onNavigate('map');
                    }}
                    className="pixel-btn min-h-[42px] py-2.5 px-3 rounded-xl bg-sky-500 border-2 border-[#0B0E14] text-white text-xs font-extrabold flex items-center justify-center gap-1.5"
                  >
                    <Compass className="w-4 h-4" />
                    <span>World Map</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveStation(null);
                      onNavigate('portal');
                    }}
                    className="pixel-btn min-h-[42px] py-2.5 px-3 rounded-xl bg-[#B9D86A] border-2 border-[#0B0E14] text-[#0B0E14] text-xs font-extrabold flex items-center justify-center gap-1.5"
                  >
                    <Swords className="w-4 h-4" />
                    <span>Battle Stage</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveStation(null);
                      onNavigate('harbour');
                    }}
                    className="pixel-btn min-h-[42px] py-2.5 px-3 rounded-xl bg-[#192842] border-2 border-sky-400/60 text-sky-200 text-xs font-extrabold flex items-center justify-center gap-1.5"
                  >
                    <Coins className="w-4 h-4 text-sky-300" />
                    <span>Harbour</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveStation(null);
                      onNavigate('reputation');
                    }}
                    className="pixel-btn min-h-[42px] py-2.5 px-3 rounded-xl bg-[#272013] border-2 border-amber-400/60 text-amber-200 text-xs font-extrabold flex items-center justify-center gap-1.5"
                  >
                    <Sparkles className="w-4 h-4 text-amber-300" />
                    <span>Reputation</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
