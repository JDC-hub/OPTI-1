import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  Coins,
  Crown,
  Hammer,
  Home,
  Lock,
  PawPrint,
  Shield,
  Skull,
  Swords,
  Users,
  X,
} from 'lucide-react';
import {
  ContinentDef,
  GameState,
  SettlementDef,
  TroopUnitId,
} from '../types/game';
import {
  MAX_HUB_UPGRADE_LEVEL,
  getHubUpgradeCost,
  getHubWagonRates,
  getTownStoryGate,
  isHubConquered,
  isUpgradeableHubTier,
} from '../data/gameData';
import {
  RAID_FACTIONS,
  TROOP_UNITS,
  TROOP_UNIT_IDS,
  createEmptyTroops,
  getCampDisplayName,
  getRecaptureRequiredTroops,
  getSourceCampForTown,
  getTotalTroopCount,
  getTownDefenseTotal,
  getTownGarrisonCap,
  getTownGarrisonPerks,
  getTownWallPower,
  getTroopPower,
  normalizeTroops,
} from '../data/troopData';
import {
  TOWN_PIXEL_HEIGHT,
  TOWN_PIXEL_WIDTH,
  renderTownViewFrame,
} from '../pixel/pixelTownView';
import { ResourceSprite } from './ResourceArt';
import { FactionThreatLogo, UnitLogo } from './TroopArt';

interface TownViewerModalProps {
  settlement: SettlementDef;
  continent: ContinentDef;
  state: GameState;
  onClose: () => void;
  onUpgradeSettlement: (settlementId: string) => void;
  onDistributeTroop: (townId: string, unitId: TroopUnitId, delta: number) => void;
  onOpenGarrisonDirectory: () => void;
  onUseHubMarket?: (settlement: SettlementDef) => void;
  onDefendPrologue?: () => void;
  onLiberateNode?: (settlement: SettlementDef) => void;
  onGoToStory?: (stageId: number) => void;
  onDefendOrRecaptureTown: (townId: string) => void;
  onAssaultCapturedTown?: (townId: string) => void;
}

export const TownViewerModal: React.FC<TownViewerModalProps> = ({
  settlement,
  state,
  onClose,
  onUpgradeSettlement,
  onDistributeTroop,
  onOpenGarrisonDirectory,
  onUseHubMarket,
  onGoToStory,
  onDefendOrRecaptureTown,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const hubTier =
    settlement.tier === 'capital' ||
    settlement.tier === 'city' ||
    settlement.tier === 'settlement'
      ? settlement.tier
      : null;
  const isUpgradeable = hubTier !== null;
  const isConquered = isHubConquered(settlement.id, settlement.tier, state);
  const threat = state.townThreats?.[settlement.id];
  const isCaptured = threat?.status === 'captured';
  const isUnderRaid = threat?.status === 'raid';
  const isOccupied = !isConquered || isCaptured;

  const hubLv = Math.max(
    1,
    Math.min(MAX_HUB_UPGRADE_LEVEL, state.settlementLevels?.[settlement.id] ?? 1)
  );
  const rates = hubTier ? getHubWagonRates(hubTier, hubLv) : null;
  const upgradeCost =
    hubTier && hubLv < MAX_HUB_UPGRADE_LEVEL
      ? getHubUpgradeCost(hubTier, hubLv)
      : null;
  const wood = state.materials.wood ?? 0;
  const stone = state.materials.stone ?? 0;
  const canUpgrade =
    Boolean(isConquered) &&
    !isCaptured &&
    upgradeCost !== null &&
    state.gold >= upgradeCost.gold &&
    wood >= upgradeCost.wood &&
    stone >= upgradeCost.stone;

  const reserve = normalizeTroops(state.armyReserve);
  const garrison = normalizeTroops(
    state.townGarrisons?.[settlement.id] ?? createEmptyTroops()
  );
  const garrisonCount = getTotalTroopCount(garrison);
  const garrisonCap = getTownGarrisonCap(settlement.tier, hubLv);
  const wallPower = getTownWallPower(settlement.tier, hubLv);
  const totalDefense = getTownDefenseTotal(settlement.tier, hubLv, garrison);
  const garrisonPerks = getTownGarrisonPerks(garrison);
  const reserveCount = getTotalTroopCount(reserve);
  const reqTroops = threat
    ? threat.requiredTroops ??
      getRecaptureRequiredTroops(settlement.tier, hubLv, settlement.id, threat.factionId)
    : 0;
  const hasEnoughTroops = isCaptured ? reserveCount >= reqTroops : garrisonCount >= reqTroops;
  const sourceCampName = threat
    ? getCampDisplayName(threat.sourceCampId ?? getSourceCampForTown(settlement.id))
    : '';

  const renderRef = useRef({
    townId: settlement.id,
    tier: settlement.tier,
    level: hubLv,
    isOccupiedOrCaptured: isOccupied,
    threatFactionId: threat?.factionId,
    threatStatus: threat?.status,
    garrison,
  });
  renderRef.current = {
    townId: settlement.id,
    tier: settlement.tier,
    level: hubLv,
    isOccupiedOrCaptured: isOccupied,
    threatFactionId: threat?.factionId,
    threatStatus: threat?.status,
    garrison,
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let raf = 0;
    let elapsed = 0;
    let lastTs = performance.now();

    const tick = (ts: number) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      elapsed += dt;
      renderTownViewFrame(ctx, renderRef.current, elapsed);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const faction = threat ? RAID_FACTIONS[threat.factionId] : null;
  const raidRemSec =
    isUnderRaid && threat
      ? Math.max(0, Math.ceil((threat.expiresAt - nowMs) / 1000))
      : 0;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-2.5 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-2xl bg-[#141A26] border-2 border-[#0B0E14] pixel-panel text-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 bg-[#0F141E] border-b border-slate-800 sticky top-0 z-20">
          <div className="flex items-center gap-2 min-w-0">
            {settlement.tier === 'capital' ? (
              <Crown className="w-4 h-4 text-[#FEF08A] shrink-0" />
            ) : settlement.tier === 'city' ? (
              <Shield className="w-4 h-4 text-sky-300 shrink-0" />
            ) : (
              <Home className="w-4 h-4 text-emerald-300 shrink-0" />
            )}
            <span className="text-xs sm:text-sm font-extrabold font-pixel truncate">
              {settlement.name}
            </span>
            <span className="px-1.5 py-0.5 rounded bg-[#1E2638] border border-slate-700 text-[10px] font-mono-num font-bold text-amber-300 shrink-0">
              Lv.{hubLv}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Town Viewer"
            className="w-8 h-8 rounded-lg bg-[#1E2638] hover:bg-slate-700 flex items-center justify-center text-slate-300 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Pixelated Town Interior + Fortified Wall Viewer */}
        <div className="relative bg-[#0B1222] border-b border-slate-800">
          <canvas
            ref={canvasRef}
            width={TOWN_PIXEL_WIDTH}
            height={TOWN_PIXEL_HEIGHT}
            className="w-full aspect-[12/7] block pixelated"
          />

          {/* Compact Corner Status Pills on Canvas */}
          <div className="absolute top-2 left-2 flex items-center gap-1.5">
            {isCaptured && faction ? (
              <div
                className="px-2 py-1 rounded-lg border text-[10px] font-extrabold font-pixel flex items-center gap-1.5 shadow-lg bg-[#160B12]/95"
                style={{ borderColor: faction.accentHex, color: faction.accentHex }}
              >
                <FactionThreatLogo factionId={faction.id} size={20} />
                <span>CAPTURED · {faction.shortName.toUpperCase()}</span>
              </div>
            ) : isUnderRaid && faction ? (
              <div
                className="px-2 py-1 rounded-lg border text-[10px] font-extrabold font-pixel flex items-center gap-1.5 shadow-lg bg-[#160B12]/95"
                style={{ borderColor: faction.accentHex, color: faction.accentHex }}
              >
                <FactionThreatLogo factionId={faction.id} size={20} />
                <span>RAID {raidRemSec}s</span>
              </div>
            ) : !isConquered ? (
              <div className="px-2 py-1 rounded-lg border border-rose-500 bg-[#1B0D14]/95 text-rose-300 text-[10px] font-extrabold font-pixel flex items-center gap-1">
                <Skull className="w-3.5 h-3.5" />
                <span>OCCUPIED</span>
              </div>
            ) : (
              <div className="px-2 py-1 rounded-lg border border-emerald-500/70 bg-[#0B1914]/90 text-emerald-300 text-[10px] font-extrabold font-pixel flex items-center gap-1">
                <Shield className="w-3.5 h-3.5" />
                <span>WALL DEF {totalDefense}</span>
              </div>
            )}
          </div>

          <div className="absolute bottom-2 right-2 px-2 py-1 rounded-lg bg-[#0B101B]/90 border border-slate-700 text-[10px] font-mono-num text-slate-200">
            Wall {wallPower} + T1 {getTroopPower(garrison)} ={' '}
            <span className="font-extrabold text-[#B9D86A]">{totalDefense} DEF</span>
          </div>
        </div>

        <div className="p-3.5 space-y-3">
          {/* Active Threat / Captured Recapture Panel */}
          {threat && faction && (
            <div
              className={`rounded-xl border-2 p-3 flex flex-col gap-2.5 ${faction.bgClass} ${faction.borderClass}`}
            >
              <div className="flex items-start justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <FactionThreatLogo factionId={faction.id} size={36} />
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold font-pixel text-white flex items-center gap-1.5">
                      <span>
                        {isCaptured ? 'TOWN CAPTURED' : `${faction.name} Incoming`}
                      </span>
                      {isUnderRaid && (
                        <span className="px-1.5 py-0.5 rounded bg-[#0B0E14] text-amber-300 text-[10px] font-mono-num">
                          {raidRemSec}s
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] font-mono-num text-slate-200 mt-0.5">
                      Threat Power <span className="font-bold text-rose-300">{threat.power}</span> vs Town DEF{' '}
                      <span
                        className={`font-bold ${
                          totalDefense >= threat.power ? 'text-emerald-300' : 'text-amber-300'
                        }`}
                      >
                        {totalDefense}
                      </span>
                      {sourceCampName && (
                        <span className="text-fuchsia-300"> · Raid Source: {sourceCampName}</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <p className="text-[11px] text-slate-200 leading-snug">
                {isCaptured
                  ? `Reserve ${reserveCount}/${reqTroops} ready. Clear ${sourceCampName} to stop raids.`
                  : hasEnoughTroops
                  ? `Garrison ${garrisonCount}/${reqTroops} auto-defends raids, or defend manually.`
                  : `Needs ${reqTroops} troops to auto-repel (${garrisonCount}/${reqTroops}). Origin: ${sourceCampName}.`}
              </p>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    onDefendOrRecaptureTown(settlement.id);
                    onClose();
                  }}
                  className="pixel-btn flex-1 min-w-[140px] py-2 px-3 rounded-xl border border-[#0B0E14] bg-rose-500 hover:bg-rose-400 text-white text-xs font-extrabold flex items-center justify-center gap-1.5"
                >
                  <Swords className="w-4 h-4" />
                  <span>
                    {isCaptured
                      ? hasEnoughTroops
                        ? `Recapture (${reqTroops} Troops)`
                        : `Attack Captured (${reserveCount}/${reqTroops})`
                      : 'Defend Raid'}
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* Story-Gated Lock Banner if initial Story Siege not cleared yet */}
          {!isConquered && !isCaptured && (() => {
            const gate = getTownStoryGate(settlement.id);
            return (
              <div className="rounded-xl bg-[#1D1119] border border-amber-500/50 p-3 flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-extrabold font-pixel text-amber-200 flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-amber-300" />
                    <span>Story-Gated Territory</span>
                  </div>
                  <div className="text-[11px] text-slate-300 mt-0.5">
                    Clear{' '}
                    <span className="font-bold text-amber-200">
                      {gate?.chapterTitle ?? 'Story Chapter'}
                    </span>{' '}
                    to unlock.
                  </div>
                </div>
                {onGoToStory && gate && (
                  <button
                    type="button"
                    onClick={() => {
                      onGoToStory(gate.stageId);
                      onClose();
                    }}
                    className="pixel-btn shrink-0 px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 border border-[#0B0E14] text-[#0B0E14] text-xs font-extrabold flex items-center gap-1.5"
                  >
                    <Swords className="w-4 h-4" />
                    <span>Go to Story</span>
                  </button>
                )}
              </div>
            );
          })()}

          {/* Town Upgrades & Wagon Tribute (Gold + Wood + Stone inside the Town Viewer!) */}
          <div className="rounded-xl bg-[#10141C] border border-slate-800 p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div>
                <div className="text-xs font-extrabold font-pixel text-amber-200">
                  Fortifications &amp; Wagon Tribute
                </div>
                <div className="text-[11px] text-slate-300 font-mono-num mt-0.5">
                  {isCaptured ? (
                    <span className="text-rose-400 font-bold">Tribute Paused (Captured)</span>
                  ) : rates ? (
                    <>
                      +{rates.goldPerMin}G/min · +{rates.expPerMin} EXP/min · Wall DEF {wallPower}
                    </>
                  ) : (
                    <span>Fortified Landmark</span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 text-[11px] font-mono-num">
                <span className="inline-flex items-center gap-1 text-amber-300 font-bold">
                  <ResourceSprite kind="gold" size={13} />
                  {state.gold}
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

            {isUpgradeable && (
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800/80 flex-wrap">
                {upgradeCost ? (
                  <button
                    type="button"
                    disabled={!canUpgrade}
                    onClick={() => onUpgradeSettlement(settlement.id)}
                    className="pixel-btn w-full sm:w-auto px-3.5 py-2 rounded-xl border border-[#0B0E14] bg-[#B9D86A] hover:brightness-105 disabled:bg-slate-800 disabled:text-slate-400 text-[#0B0E14] text-xs font-extrabold font-mono-num flex items-center justify-center gap-2"
                  >
                    <ArrowUp className="w-4 h-4" />
                    <span>Upgrade Wall &amp; Town Lv.{hubLv + 1}:</span>
                    <span>{upgradeCost.gold}G</span>
                    <span className="inline-flex items-center gap-0.5">
                      <ResourceSprite kind="wood" size={12} />
                      {upgradeCost.wood}
                    </span>
                    <span className="inline-flex items-center gap-0.5">
                      <ResourceSprite kind="stone" size={12} />
                      {upgradeCost.stone}
                    </span>
                  </button>
                ) : (
                  <span className="px-3 py-1.5 rounded-lg bg-slate-800 text-amber-300 text-xs font-extrabold font-mono-num">
                    MAX FORTIFICATION (Lv.{MAX_HUB_UPGRADE_LEVEL})
                  </span>
                )}

                {/* Town Specialty Function (Valenport Charter / Reef Familiar / Solstice Forge) */}
                {isConquered && !isCaptured && onUseHubMarket && (
                  <>
                    {settlement.id === 'valenport' && (
                      <button
                        type="button"
                        disabled={state.gold < 150}
                        onClick={() => onUseHubMarket(settlement)}
                        className="pixel-btn px-3 py-2 rounded-xl border border-[#0B0E14] bg-amber-400 disabled:bg-slate-800 disabled:text-slate-400 text-[#0B0E14] text-xs font-extrabold flex items-center gap-1"
                      >
                        <Coins className="w-3.5 h-3.5" />
                        <span>Charter 150G</span>
                      </button>
                    )}
                    {settlement.id === 'reef_trade_city' && (
                      <button
                        type="button"
                        disabled={state.gold < 180}
                        onClick={() => onUseHubMarket(settlement)}
                        className="pixel-btn px-3 py-2 rounded-xl border border-[#0B0E14] bg-cyan-400 disabled:bg-slate-800 disabled:text-slate-400 text-[#0B0E14] text-xs font-extrabold flex items-center gap-1"
                      >
                        <PawPrint className="w-3.5 h-3.5" />
                        <span>Forage Dew 180G</span>
                      </button>
                    )}
                    {settlement.id === 'solstice_harbor' && (
                      <button
                        type="button"
                        disabled={state.gold < 150}
                        onClick={() => onUseHubMarket(settlement)}
                        className="pixel-btn px-3 py-2 rounded-xl border border-[#0B0E14] bg-amber-400 disabled:bg-slate-800 disabled:text-slate-400 text-[#0B0E14] text-xs font-extrabold flex items-center gap-1"
                      >
                        <Hammer className="w-3.5 h-3.5" />
                        <span>Sunforge 150G</span>
                      </button>
                    )}
                  </>
                )}
              </div>
            )}
          </div>

          {/* Per-Town Garrison Distribution (T1 Units from Main Settlement Barracks ONLY) */}
          {isConquered && (
            <div className="rounded-xl bg-[#10141C] border border-slate-800 p-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-sky-300" />
                  <span className="text-xs font-extrabold font-pixel text-white">
                    Garrison ({garrisonCount}/{garrisonCap})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenGarrisonDirectory();
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#1C2436] hover:bg-[#27324A] border border-slate-700 text-[11px] font-bold text-sky-300"
                >
                  All Towns Directory
                </button>
              </div>

              {garrisonCount > 0 && (
                <div className="flex items-center gap-1.5 flex-wrap text-[10px] font-mono-num">
                  {garrisonPerks.goldBonusPct > 0 && (
                    <span className="px-2 py-0.5 rounded bg-amber-950/70 border border-amber-500/40 text-amber-200 font-bold">
                      +{garrisonPerks.goldBonusPct}% Wagon Gold
                    </span>
                  )}
                  {garrisonPerks.expBonusPct > 0 && (
                    <span className="px-2 py-0.5 rounded bg-emerald-950/70 border border-emerald-500/40 text-emerald-200 font-bold">
                      +{garrisonPerks.expBonusPct}% Wagon EXP
                    </span>
                  )}
                  {garrisonPerks.wallDefenseBonus > 0 && (
                    <span className="px-2 py-0.5 rounded bg-sky-950/70 border border-sky-500/40 text-sky-200 font-bold">
                      +{garrisonPerks.wallDefenseBonus} Watch DEF
                    </span>
                  )}
                  {garrisonPerks.arcanePotencyPct > 0 && (
                    <span className="px-2 py-0.5 rounded bg-fuchsia-950/70 border border-fuchsia-500/40 text-fuchsia-200 font-bold">
                      +{garrisonPerks.arcanePotencyPct}% Arcane Tribute
                    </span>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {TROOP_UNIT_IDS.map((unitId) => {
                  const def = TROOP_UNITS[unitId];
                  const stationed = garrison[unitId] ?? 0;
                  const availReserve = reserve[unitId] ?? 0;
                  const canAdd =
                    !isCaptured && availReserve > 0 && garrisonCount < garrisonCap;
                  const canSub = stationed > 0;
                  return (
                    <div
                      key={unitId}
                      className="flex items-center justify-between gap-2 p-2 rounded-xl bg-[#151B28] border border-slate-800"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <UnitLogo unitId={unitId} size={34} count={stationed} />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white truncate">
                            {def.name}
                          </div>
                          <div className="text-[10px] font-mono-num text-slate-400">
                            Res: {availReserve} · {def.power} PWR
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          disabled={!canSub}
                          onClick={() => onDistributeTroop(settlement.id, unitId, -1)}
                          className="w-7 h-7 rounded-lg bg-[#232B3E] hover:bg-slate-600 disabled:opacity-30 text-xs font-extrabold"
                          title="Recall 1 to Reserve"
                        >
                          -1
                        </button>
                        <button
                          type="button"
                          disabled={!canAdd}
                          onClick={() => onDistributeTroop(settlement.id, unitId, 1)}
                          className="w-7 h-7 rounded-lg bg-[#B9D86A] hover:brightness-105 disabled:bg-slate-800 disabled:text-slate-500 text-[#0B0E14] text-xs font-extrabold"
                          title="Deploy 1 from Reserve"
                        >
                          +1
                        </button>
                        <button
                          type="button"
                          disabled={!canAdd}
                          onClick={() => onDistributeTroop(settlement.id, unitId, 5)}
                          className="w-7 h-7 rounded-lg bg-sky-400 hover:bg-sky-300 disabled:bg-slate-800 disabled:text-slate-500 text-[#0B0E14] text-xs font-extrabold"
                          title="Deploy 5 from Reserve"
                        >
                          +5
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="text-[10px] text-slate-400 text-center">
                Train troops in Main Barracks to deploy here.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
