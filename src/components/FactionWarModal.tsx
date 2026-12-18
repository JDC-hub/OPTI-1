import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Flame,
  Shield,
  Swords,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import {
  FactionWarState,
  WAR_DECISIONS,
  WarDecisionOption,
  WarDecisionSlot,
  WarTroopBreakdown,
} from '../data/factionWarData';
import { formatCompact } from '../utils/format';

interface FactionWarModalProps {
  war: FactionWarState;
  troopBreakdown: WarTroopBreakdown;
  gold: number;
  playerPower: number;
  onSelectDecision: (option: WarDecisionOption) => void;
  onStartWar: () => void;
  onLaunchWaveBattle: () => void;
  onClaimRewards: () => void;
  onRetreatOrDismiss: () => void;
  onClose: () => void;
}

function formatTimer(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export const FactionWarModal: React.FC<FactionWarModalProps> = ({
  war,
  troopBreakdown,
  gold,
  playerPower,
  onSelectDecision,
  onStartWar,
  onLaunchWaveBattle,
  onClaimRewards,
  onRetreatOrDismiss,
  onClose,
}) => {
  const [now, setNow] = useState(() => Date.now());
  const [showBreakdown, setShowBreakdown] = useState(true);

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const prepLeftSec = Math.max(0, Math.ceil((war.prepEndsAt - now) / 1000));
  const totalEnemyRemaining = war.waves.reduce((sum, w) => sum + w.remainingEnemies, 0);
  const totalEnemyInitial = war.waves.reduce((sum, w) => sum + w.initialEnemies, 0);
  const currentWaveObj = war.waves[Math.min(war.waves.length - 1, war.currentWave - 1)];
  const wallPct = Math.max(0, Math.min(100, Math.round((war.wallIntegrity / Math.max(1, war.wallMax)) * 100)));

  const renderDecisionGroup = (slot: WarDecisionSlot, heading: string) => {
    const options = WAR_DECISIONS.filter((d) => d.slot === slot);
    const chosenId = war.decisions[slot];
    return (
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px] font-extrabold text-amber-200 uppercase tracking-wide">
          <span>{heading}</span>
          {chosenId && (
            <span className="inline-flex items-center gap-1 text-emerald-300 text-[10px]">
              <CheckCircle2 className="w-3 h-3" /> Enacted
            </span>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {options.map((opt) => {
            const isChosen = chosenId === opt.id;
            const lockedOut = Boolean(chosenId && !isChosen);
            const cantAfford = Boolean(opt.goldCost && gold < opt.goldCost && !isChosen);
            return (
              <button
                key={opt.id}
                type="button"
                disabled={lockedOut || cantAfford}
                onClick={() => onSelectDecision(opt)}
                className={`text-left p-2.5 rounded-xl border-2 transition ${
                  isChosen
                    ? 'bg-emerald-950/70 border-emerald-400 text-white shadow-lg'
                    : lockedOut
                    ? 'bg-[#0F131B] border-slate-800 text-slate-500 opacity-45'
                    : 'bg-[#121620] border-slate-700 hover:border-amber-400 text-slate-200 hover:scale-[1.01]'
                }`}
              >
                <div className="text-[10px] font-extrabold text-emerald-300 leading-tight">
                  {opt.impactTag}
                </div>
                <div className="text-[10px] font-extrabold text-rose-300 leading-tight mt-0.5 mb-1">
                  {opt.drawbackTag}
                </div>
                <div className="text-xs font-extrabold leading-tight flex items-center justify-between gap-1">
                  <span>{opt.title}</span>
                  {opt.goldCost && !isChosen && (
                    <span className="text-[10px] font-mono-num text-amber-200 shrink-0">
                      {opt.goldCost}G
                    </span>
                  )}
                </div>
                <div className="text-[10px] text-slate-400 mt-1 leading-snug">{opt.subtitle}</div>
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[92vh] flex flex-col rounded-2xl bg-[#161B26] border-2 border-rose-500/80 shadow-2xl overflow-hidden text-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Dramatic Header */}
        <div className="flex items-start justify-between gap-3 px-4 py-3 bg-gradient-to-r from-[#381018] via-[#221325] to-[#11192A] border-b border-rose-500/50 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-wider text-rose-300">
              <Flame className="w-3.5 h-3.5 animate-pulse" />
              <span>Faction War · {war.targetKind.toUpperCase()} Siege</span>
            </div>
            <h2 className="text-base sm:text-lg font-pixel font-bold text-white leading-tight mt-0.5 truncate">
              {war.factionName} vs {war.targetName}
            </h2>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {war.phase === 'preparing' && (
              <div className="px-2.5 py-1 rounded-lg bg-[#0B0E14] border border-amber-400/70 flex items-center gap-1.5 text-amber-300 font-mono-num text-xs font-extrabold">
                <Clock className="w-3.5 h-3.5" />
                {formatTimer(prepLeftSec)}
              </div>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg bg-[#0B0E14] border border-slate-700 text-slate-400 hover:text-white"
              aria-label="Close war room"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
          {/* Top Telemetry: Real Troop Power, Enemy Army, City Walls */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div className="rounded-xl bg-[#0F131B] border border-emerald-500/50 p-2.5">
              <div className="flex items-center justify-between text-[10px] font-bold text-emerald-300">
                <span className="inline-flex items-center gap-1"><Users className="w-3 h-3" /> Allied Power</span>
                <span className="font-mono-num">{troopBreakdown.totalTroops.toLocaleString()} troops</span>
              </div>
              <div className="text-base font-extrabold font-mono-num mt-0.5 text-emerald-200">
                {troopBreakdown.effectivePower.toLocaleString()}
              </div>
              <div className="text-[9px] text-slate-400 font-mono-num">
                Base {troopBreakdown.basePower.toLocaleString()}
                {troopBreakdown.bonusPower > 0 ? ` + ${troopBreakdown.bonusPower}` : ''}
                {troopBreakdown.powerMult > 1 ? ` ×${troopBreakdown.powerMult.toFixed(2)}` : ''}
              </div>
            </div>

            <div className="rounded-xl bg-[#0F131B] border border-rose-500/50 p-2.5">
              <div className="flex items-center justify-between text-[10px] font-bold text-rose-300">
                <span className="inline-flex items-center gap-1"><Swords className="w-3 h-3" /> Enemy Horde</span>
                <span className="font-mono-num">Wave {Math.min(war.currentWave, 5)}/5</span>
              </div>
              <div className="text-base font-extrabold font-mono-num mt-0.5 text-rose-200">
                {totalEnemyRemaining.toLocaleString()} <span className="text-[10px] text-slate-400">/ {totalEnemyInitial.toLocaleString()}</span>
              </div>
              <div className="h-1.5 rounded bg-slate-800 mt-1.5 overflow-hidden">
                <div
                  className="h-full bg-rose-500 transition-all"
                  style={{ width: `${Math.round((totalEnemyRemaining / Math.max(1, totalEnemyInitial)) * 100)}%` }}
                />
              </div>
            </div>

            <div className="rounded-xl bg-[#0F131B] border border-sky-500/50 p-2.5">
              <div className="flex items-center justify-between text-[10px] font-bold text-sky-300">
                <span className="inline-flex items-center gap-1"><Shield className="w-3 h-3" /> City Walls</span>
                <span className="font-mono-num">{wallPct}%</span>
              </div>
              <div className="text-base font-extrabold font-mono-num mt-0.5 text-sky-200">
                {war.wallIntegrity} <span className="text-[10px] text-slate-400">/ {war.wallMax}</span>
              </div>
              <div className="h-1.5 rounded bg-slate-800 mt-1.5 overflow-hidden">
                <div className="h-full bg-sky-400 transition-all" style={{ width: `${wallPct}%` }} />
              </div>
            </div>
          </div>

          {/* Transparent Real Troop Power Breakdown */}
          <div className="rounded-xl bg-[#0E131D] border border-slate-700/80 overflow-hidden">
            <button
              type="button"
              onClick={() => setShowBreakdown((v) => !v)}
              className="w-full px-3 py-2 flex items-center justify-between text-[11px] font-extrabold text-slate-200 hover:bg-slate-800/40"
            >
              <span>Allied Troop Power Breakdown (T1 = 1 · T2 = 2 · T3 = 4 per troop)</span>
              {showBreakdown ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
            {showBreakdown && (
              <div className="px-3 pb-2.5 pt-1 border-t border-slate-800 space-y-1 text-[10px] font-mono-num">
                {troopBreakdown.rows.map((r) => (
                  <div key={r.unitId} className="flex items-center justify-between gap-2 text-slate-300">
                    <span className="truncate">
                      <span className="px-1 py-0.5 mr-1.5 rounded bg-slate-800 border border-slate-600 text-amber-300 font-bold text-[9px]">
                        T{r.tier}
                      </span>
                      {r.title}
                    </span>
                    <span className="shrink-0 text-right">
                      {r.totalCount.toLocaleString()} ({r.reserveCount} Res + {r.garrisonCount} Gar) × {r.weightPerTroop} ={' '}
                      <strong className="text-emerald-300">{r.power.toLocaleString()}</strong>
                    </span>
                  </div>
                ))}
                {troopBreakdown.totalTroops === 0 && (
                  <div className="text-amber-300 pt-1">
                    No troops recruited yet! Recruit troops in Town Barracks to boost your War Power (currently relying on your Hero!).
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 5 Major Wave Strip (with BattleArena sub-wave counts) */}
          <div className="grid grid-cols-5 gap-1.5">
            {war.waves.map((w) => {
              const isCurrent = w.wave === war.currentWave && war.phase !== 'victory' && war.phase !== 'defeat';
              return (
                <div
                  key={w.wave}
                  className={`rounded-lg p-1.5 border text-center font-mono-num ${
                    w.cleared
                      ? 'bg-emerald-950/50 border-emerald-500/50 text-emerald-300'
                      : isCurrent
                      ? 'bg-rose-950/70 border-rose-400 text-white'
                      : 'bg-[#0F131B] border-slate-700/70 text-slate-400'
                  }`}
                >
                  <div className="text-[9px] font-extrabold">W{w.wave}{w.isBossWave ? '★' : ''} · {w.battleSubWaves}×</div>
                  <div className="text-[10px] font-bold">{w.cleared ? '✓' : w.remainingEnemies.toLocaleString()}</div>
                </div>
              );
            })}
          </div>

          {/* Phase-specific controls */}
          {war.phase === 'preparing' && (
            <div className="space-y-3">
              <div className="rounded-xl bg-amber-950/35 border border-amber-500/40 p-2.5 text-[11px] text-amber-200 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-amber-300" />
                <span>
                  Enact your War Decrees — every choice directly changes the live <strong>BattleArena</strong> waves!
                  Hero Power: <strong className="font-mono-num">{formatCompact(playerPower)}</strong>.
                </span>
              </div>
              {renderDecisionGroup('prep_defense', '1. Fortress Preparation')}
              {renderDecisionGroup('prep_doctrine', '2. Supply Doctrine')}
            </div>
          )}

          {war.phase === 'council' && (
            <div className="space-y-3">
              <div className="rounded-xl bg-sky-950/45 border border-sky-400/50 p-2.5 text-xs text-sky-200 font-bold">
                Mid-War Council! Three waves shattered — issue a decisive decree before the Warlord arrives:
              </div>
              {renderDecisionGroup('mid_council', '3. War Council Decree')}
            </div>
          )}

          {war.phase === 'active' && currentWaveObj && (
            <div className="rounded-xl bg-gradient-to-r from-[#2A131A] to-[#131826] border-2 border-rose-500/70 p-3.5 flex items-center justify-between gap-3 flex-wrap">
              <div>
                <div className="text-[10px] font-extrabold uppercase text-rose-300">
                  Live Hero Battle · Wave {currentWaveObj.wave}/5 ({currentWaveObj.battleSubWaves} Sub-Waves)
                </div>
                <div className="text-sm font-extrabold text-white">{currentWaveObj.title}</div>
                <div className="text-[11px] text-slate-300">
                  Boss: <strong className="text-amber-300">{currentWaveObj.bossName}</strong> ·{' '}
                  <span className="text-rose-300 font-mono-num font-bold">{currentWaveObj.remainingEnemies.toLocaleString()} troops</span>
                </div>
              </div>
              <button
                type="button"
                onClick={onLaunchWaveBattle}
                className="pixel-btn px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 border-2 border-[#0B0E14] text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-lg"
              >
                <Swords className="w-4 h-4" />
                Fight Wave {currentWaveObj.wave} (Live!)
              </button>
            </div>
          )}

          {war.phase === 'victory' && (
            <div className="rounded-xl bg-emerald-950/50 border-2 border-emerald-400 p-3.5 text-center space-y-2">
              <Trophy className="w-8 h-8 text-amber-300 mx-auto" />
              <div className="text-base font-pixel font-bold text-emerald-300">
                {war.targetName} Defended!
              </div>
              <div className="text-xs text-slate-200 font-mono-num">
                +{war.rewardGold.toLocaleString()}G · +{war.rewardOre} Ore · +{war.rewardDust} Dust · +{war.rewardReroll} Reroll · +{war.rewardRep} Rep
              </div>
            </div>
          )}

          {war.phase === 'defeat' && (
            <div className="rounded-xl bg-rose-950/50 border-2 border-rose-500 p-3.5 text-center space-y-1.5">
              <div className="text-base font-pixel font-bold text-rose-300">
                Gates Breached at {war.targetName}
              </div>
              <div className="text-xs text-slate-300">
                Recruit more high-tier troops, upgrade your gear, and counter-attack when ready.
              </div>
            </div>
          )}

          {/* Dispatch Log */}
          <div className="rounded-xl bg-[#0B0E14] border border-slate-800 p-2.5 space-y-1">
            <div className="text-[10px] font-extrabold uppercase text-slate-400">War Log</div>
            <div className="max-h-24 overflow-y-auto space-y-1 text-[11px] text-slate-300 leading-snug">
              {war.battleLog.map((line, i) => (
                <div key={i} className={i === 0 ? 'text-amber-200 font-semibold' : 'text-slate-400'}>
                  • {line}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer CTA */}
        <div className="px-4 py-3 bg-[#10141C] border-t border-slate-800 flex items-center justify-end gap-2 shrink-0">
          {war.phase === 'preparing' && (
            <>
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold hover:text-white"
              >
                Keep Preparing
              </button>
              <button
                type="button"
                onClick={onStartWar}
                className="pixel-btn px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 border-2 border-[#0B0E14] text-white text-xs font-extrabold inline-flex items-center gap-1.5"
              >
                <Swords className="w-4 h-4" />
                {prepLeftSec === 0 ? 'Enter Battle Now!' : 'Sound the Horns & Fight!'}
              </button>
            </>
          )}
          {war.phase === 'victory' && (
            <button
              type="button"
              onClick={onClaimRewards}
              className="pixel-btn px-5 py-2 rounded-xl bg-[#B9D86A] border-2 border-[#0B0E14] text-[#0B0E14] text-xs font-extrabold"
            >
              Claim War Spoils
            </button>
          )}
          {war.phase === 'defeat' && (
            <button
              type="button"
              onClick={onRetreatOrDismiss}
              className="pixel-btn px-4 py-2 rounded-xl bg-slate-700 border-2 border-[#0B0E14] text-white text-xs font-extrabold"
            >
              Acknowledge &amp; Regroup
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
