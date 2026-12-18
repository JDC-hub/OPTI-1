import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  FastForward,
  Infinity as InfinityIcon,
  Lock,
  Pickaxe,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { GameState } from '../types/game';
import {
  MINES_GOALS,
  MINES_TOTAL_SUBFLOORS,
  MinesSubFloorDef,
  getMinesSubFloorDef,
} from '../data/minesData';
import { HeroSprite, MonsterSprite } from './GameArt';
import { PowerBadge, getLevelReadinessClass } from './PowerBadge';
import { ResourceKind, ResourceSprite } from './ResourceArt';

interface MinesDirectoryModalProps {
  state: GameState;
  heroCp: number;
  onClose: () => void;
  onChallengeSubFloor: (subFloor: number) => void;
  onClaimGoal: (subFloor: number) => void;
  onToggleAutoClimb: () => void;
}

type DirectoryTab = 'descent' | 'goals';

function rewardRingColor(kind: ResourceKind): string {
  switch (kind) {
    case 'astralOre':
      return '#C084FC';
    case 'lockstone':
      return '#D946EF';
    case 'rerollCrystal':
      return '#22D3EE';
    case 'refinedOre':
      return '#38BDF8';
    case 'starShards':
      return '#FB923C';
    case 'prayerSeals':
      return '#7DD3FC';
    case 'skillEssence':
      return '#A78BFA';
    case 'gold':
      return '#FBBF24';
    case 'ore':
      return '#F59E0B';
    case 'stone':
    default:
      return '#94A3B8';
  }
}

export const MinesDirectoryModal: React.FC<MinesDirectoryModalProps> = ({
  state,
  heroCp,
  onClose,
  onChallengeSubFloor,
  onClaimGoal,
  onToggleAutoClimb,
}) => {
  const [tab, setTab] = useState<DirectoryTab>('descent');
  const highestCleared = Math.max(0, Math.min(MINES_TOTAL_SUBFLOORS, state.minesHighestSubFloor ?? 0));
  const activeDepth = Math.min(MINES_TOTAL_SUBFLOORS, highestCleared + 1);
  const autoDescend = Boolean(state.minesAutoClimb);
  const claimedGoals = state.minesClaimedGoals ?? [];

  // Descending tower: Sub-1 at top descending down to Sub-100 at bottom
  const depthsList: MinesSubFloorDef[] = useMemo(() => {
    return Array.from({ length: MINES_TOTAL_SUBFLOORS }, (_, idx) =>
      getMinesSubFloorDef(idx + 1)
    );
  }, []);

  const readyGoalCount = useMemo(
    () => MINES_GOALS.filter((g) => highestCleared >= g.subFloor && !claimedGoals.includes(g.subFloor)).length,
    [highestCleared, claimedGoals]
  );
  const hasUnclaimedGoal = readyGoalCount > 0;

  const activeRowRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (tab !== 'descent') return;
    const t = setTimeout(() => {
      activeRowRef.current?.scrollIntoView({ behavior: 'auto', block: 'center' });
    }, 40);
    return () => clearTimeout(t);
  }, [tab, activeDepth]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-2 sm:p-4">
      <div className="relative w-full max-w-[480px] h-[92vh] max-h-[820px] flex flex-col rounded-2xl bg-[#110E0B] border border-amber-500/35 shadow-[0_0_50px_rgba(245,158,11,0.2)] overflow-hidden text-slate-100">
        {/* Top Directory Header */}
        <div className="px-4 pt-3.5 pb-2.5 bg-[#17120D] border-b border-white/10 shrink-0">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-extrabold tracking-tight text-amber-100 border-b-2 border-amber-400/70 inline-flex items-center gap-1.5 pb-0.5">
                <Pickaxe className="w-4 h-4 text-amber-400" />
                The Deep Mines
              </h2>
              <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-300">
                <span className="font-mono-num text-amber-300 font-bold">
                  Depth: Sub-{highestCleared}/{MINES_TOTAL_SUBFLOORS}
                </span>
                <span className="text-slate-500">·</span>
                <span className="font-mono-num text-emerald-300 flex items-center gap-1 font-bold">
                  <InfinityIcon className="w-3.5 h-3.5 text-emerald-300" />
                  Unlimited Tries · Single-Clear
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={onToggleAutoClimb}
                title="Automatically descend to the next Mining Stratum after each win"
                className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold border transition flex items-center gap-1 ${
                  autoDescend
                    ? 'bg-[#D8F274] text-[#141A0C] border-[#D8F274] shadow-[0_0_10px_rgba(216,242,116,0.35)]'
                    : 'bg-slate-800/80 text-slate-300 border-slate-600/70 hover:border-amber-400/50'
                }`}
              >
                <FastForward className="w-3 h-3" />
                Auto-Descend {autoDescend ? 'ON' : 'OFF'}
              </button>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* DESCENT LIST (Surface Sub-1 -> Sub-100) */}
        {tab === 'descent' && (
          <div className="flex-1 overflow-y-auto px-2 py-2 space-y-2 bg-[#0B0907]">
            {depthsList.map((d) => {
              const isCleared = d.subFloor <= highestCleared;
              const isCurrent = d.subFloor === activeDepth && highestCleared < MINES_TOTAL_SUBFLOORS;
              const isLocked = d.subFloor > activeDepth;
              const isMilestoneDepth =
                d.subFloor === 25 || d.subFloor === 50 || d.subFloor === 75 || d.subFloor === 100;
              const milestoneTitle =
                d.subFloor === 100
                  ? 'MAGMA CORE 100'
                  : d.subFloor === 75
                  ? 'SUN-IRON 75'
                  : d.subFloor === 50
                  ? 'BASALT 50'
                  : 'AMBER 25';
              const pal = d.stratum.palette;

              return (
                <div
                  key={d.subFloor}
                  ref={isCurrent ? activeRowRef : undefined}
                  className={`relative h-[126px] rounded-xl overflow-hidden transition-all ${
                    isCurrent
                      ? 'border-2 border-[#C8EB6B] shadow-[0_0_24px_rgba(200,235,107,0.32)]'
                      : d.isBossDepth
                      ? 'border-2 border-amber-400/75 shadow-[0_0_16px_rgba(245,158,11,0.2)]'
                      : 'border border-white/10'
                  }`}
                  style={{
                    background: `linear-gradient(135deg, ${pal.shaftTop} 0%, ${pal.shaftMid} 52%, ${pal.rockDark} 100%)`,
                  }}
                >
                  {/* Pixelated Subterranean Mine Timber & Amber Seam Architectural Art */}
                  <svg
                    viewBox="0 0 140 42"
                    preserveAspectRatio="none"
                    shapeRendering="crispEdges"
                    className="absolute inset-0 w-full h-full pointer-events-none opacity-85 pixelated"
                  >
                    <rect x="0" y="32" width="140" height="10" fill="#0E0A07" opacity="0.78" />
                    {/* Timber pithead beams & mine rails */}
                    <rect x="14" y="0" width="5" height="36" fill={pal.rockDark} opacity="0.92" />
                    <rect x="45" y="0" width="4" height="34" fill={pal.rockDark} opacity="0.88" />
                    <rect x="91" y="0" width="4" height="34" fill={pal.rockDark} opacity="0.88" />
                    <rect x="120" y="0" width="5" height="36" fill={pal.rockDark} opacity="0.92" />
                    <rect x="14" y="4" width="111" height="3" fill="#2A1D12" opacity="0.8" />
                    {/* Pixelated glowing ore veins & shaft lantern */}
                    <rect x="58" y="9" width="2" height="4" fill={pal.veinGlow} opacity="0.38" />
                    <rect x="60" y="13" width="2" height="5" fill={pal.veinGlow} opacity="0.38" />
                    <rect x="58" y="18" width="2" height="4" fill={pal.veinGlow} opacity="0.38" />
                    <rect x="82" y="8" width="2" height="5" fill={pal.veinGlow} opacity="0.34" />
                    <rect x="80" y="13" width="2" height="5" fill={pal.veinGlow} opacity="0.34" />
                    <rect x="82" y="18" width="2" height="6" fill={pal.veinGlow} opacity="0.34" />
                    <rect x="68" y="12" width="4" height="6" fill={pal.lanternGlow} opacity="0.28" />
                    <rect x="69" y="14" width="2" height="3" fill="#FEF08A" opacity="0.55" />
                    <rect x="0" y="34" width="140" height="1" fill="#78716C" opacity="0.45" />
                  </svg>

                  {isCleared && <div className="absolute inset-0 bg-stone-950/60 pointer-events-none" />}
                  {isLocked && <div className="absolute inset-0 bg-stone-950/42 pointer-events-none" />}

                  <div className="relative z-10 h-full flex items-center justify-between px-3 py-2">
                    {/* Left Column: Sub-X Badge + 3 Reward Badges */}
                    <div className="h-full flex flex-col justify-between items-start">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="px-2.5 py-0.5 rounded bg-[#FDE68A] text-stone-950 font-extrabold text-xs font-mono-num shadow">
                          Sub-{d.subFloor}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded border text-[9px] font-extrabold font-mono-num ${getLevelReadinessClass(
                            state.level,
                            d.enemyLevel
                          )}`}
                        >
                          Lv.{d.enemyLevel}
                        </span>
                        {isMilestoneDepth && (
                          <span className="px-1.5 py-0.5 rounded bg-gradient-to-r from-amber-400 to-yellow-200 text-[#0B0E14] text-[9px] font-extrabold uppercase inline-flex items-center gap-1 shadow">
                            <Trophy className="w-2.5 h-2.5" />
                            {milestoneTitle}
                          </span>
                        )}
                        {d.isBossDepth && (
                          <span className="px-1.5 py-0.5 rounded bg-rose-950/90 border border-rose-400/60 text-rose-200 text-[9px] font-extrabold uppercase">
                            Sub-Boss
                          </span>
                        )}
                        {d.isMiniBossDepth && (
                          <span className="px-1.5 py-0.5 rounded bg-amber-950/90 border border-amber-400/60 text-amber-200 text-[9px] font-extrabold uppercase">
                            Foreman
                          </span>
                        )}
                      </div>

                      {/* Circular Material/Relic Drop Orbs */}
                      <div className="flex items-center gap-1.5">
                        {d.rewards.map((rew, idx) => {
                          const compactOrbs = d.rewards.length > 3;
                          return (
                            <div
                              key={idx}
                              title={`${rew.kind} ×${rew.count}`}
                              className={`relative rounded-full bg-[#0E0B08]/95 flex items-center justify-center shadow-md ${
                                compactOrbs ? 'w-9 h-9' : 'w-11 h-11'
                              }`}
                              style={{ border: `2px solid ${rewardRingColor(rew.kind)}` }}
                            >
                              <ResourceSprite kind={rew.kind} size={compactOrbs ? 20 : 25} />
                              <span className="absolute -bottom-0.5 -right-0.5 px-1 rounded bg-black/90 text-white text-[10px] font-extrabold font-mono-num leading-tight border border-white/15">
                                {rew.count}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Center Status / Sprite */}
                    {isCurrent && (
                      <div className="flex flex-col items-center justify-center pointer-events-none -mx-2">
                        <div className="text-[11px] font-bold text-amber-100 drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)] whitespace-nowrap mb-0.5">
                          Stratum {d.stratum.stratumIndex} · {d.stratum.name}
                        </div>
                        <div className="flex items-end gap-1">
                          <HeroSprite
                            heroClass={state.heroClass}
                            gender={state.heroGender}
                            ascendedClass={state.ascendedClass}
                            outfitId={state.outfitId}
                            equipped={state.equipped}
                            size={72}
                          />
                        </div>
                      </div>
                    )}

                    {isCleared && (
                      <div className="flex flex-col items-center justify-center">
                        <span className="text-sm font-extrabold text-white/90 tracking-wide drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
                          Cleared
                        </span>
                        <span className="text-[10px] text-amber-200/75 mt-0.5">{d.stratum.name}</span>
                      </div>
                    )}

                    {isLocked && (
                      <div className="flex flex-col items-center justify-center opacity-80">
                        <div className="scale-90 opacity-85">
                          <MonsterSprite
                            biome="ruins"
                            isBoss={d.isBossDepth}
                            tier={d.isBossDepth ? 'boss' : d.isMiniBossDepth ? 'miniboss' : 'regular'}
                            archetype={d.isBossDepth ? 'general' : d.isMiniBossDepth ? 'cenotaph' : 'siege'}
                            element="Earth"
                            size={58}
                          />
                        </div>
                      </div>
                    )}

                    {/* Right Column: Recommended Power + Action Button */}
                    <div className="h-full flex flex-col justify-end items-end gap-1.5 min-w-[104px]">
                      {isCurrent && (
                        <>
                          <div className="flex items-center gap-1 text-xs font-extrabold drop-shadow">
                            <Sparkles className="w-3 h-3 text-amber-300" />
                            <PowerBadge
                              power={d.recommendedCp}
                              heroPower={heroCp}
                              iconSize={13}
                              label="Recommended Power"
                            />
                          </div>
                          <button
                            onClick={() => onChallengeSubFloor(d.subFloor)}
                            className="px-4 py-1.5 rounded-full bg-[#D8F274] hover:bg-[#E5FC8B] active:scale-95 text-[#13180B] font-extrabold text-xs shadow-[0_2px_12px_rgba(216,242,116,0.4)] transition"
                          >
                            Descend
                          </button>
                        </>
                      )}

                      {isCleared && (
                        <>
                          <PowerBadge
                            power={d.recommendedCp}
                            heroPower={heroCp}
                            iconSize={11}
                            className="text-[10px] opacity-85"
                            label="Recommended Power"
                          />
                          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-950/70 border border-emerald-500/40 text-emerald-300 text-[11px] font-extrabold">
                            <Check className="w-3 h-3" />
                            Cleared
                          </span>
                        </>
                      )}

                      {isLocked && (
                        <div className="flex flex-col items-end gap-1">
                          <span className="text-[10px] text-amber-200/85 font-semibold text-right leading-tight max-w-[115px] truncate">
                            {d.stratum.name}
                          </span>
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-stone-900/85 border border-stone-600/70 text-[10px] font-mono-num text-slate-300">
                            <Lock className="w-3 h-3 text-slate-400" />
                            <PowerBadge
                              power={d.recommendedCp}
                              heroPower={heroCp}
                              iconSize={11}
                              className="text-[10px]"
                              label="Recommended Power"
                            />
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* GOALS TAB: Icon-Only Goal Rewards every 10 Depths */}
        {tab === 'goals' && (
          <div className="flex-1 overflow-y-auto p-3 space-y-2 bg-[#0B0907]">
            {MINES_GOALS.map((goal) => {
              const reached = highestCleared >= goal.subFloor;
              const claimed = claimedGoals.includes(goal.subFloor);
              return (
                <div
                  key={goal.subFloor}
                  className={`rounded-xl border p-3 flex items-center justify-between gap-3 ${
                    claimed
                      ? 'bg-stone-900/40 border-white/5 opacity-70'
                      : reached
                      ? 'bg-emerald-950/35 border-[#C8EB6B]/60'
                      : 'bg-[#17120E] border-white/10'
                  }`}
                >
                  <div className="min-w-0 flex items-center gap-2.5 flex-wrap">
                    <span className="px-2.5 py-1 rounded bg-[#FDE68A] text-stone-950 font-extrabold text-[11px] font-mono-num shrink-0">
                      Sub-{goal.subFloor}
                    </span>

                    {/* Icon-only Goal reward badges (no text labels) */}
                    <div className="flex items-center gap-2">
                      {goal.rewards.map((rew, idx) => (
                        <div
                          key={idx}
                          title={`${rew.kind} ×${rew.count}`}
                          className="relative w-9 h-9 rounded-full bg-[#0D0A07] flex items-center justify-center shadow"
                          style={{ border: `2px solid ${rewardRingColor(rew.kind)}` }}
                        >
                          <ResourceSprite kind={rew.kind} size={20} />
                          <span className="absolute -bottom-1 -right-1 px-1 rounded bg-black/95 text-white text-[9px] font-extrabold font-mono-num leading-tight border border-white/15">
                            {rew.count >= 1000 ? `${Math.round(rew.count / 1000)}K` : rew.count}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {claimed ? (
                    <span className="px-3 py-1.5 rounded-full bg-stone-800 text-slate-400 text-[11px] font-bold flex items-center gap-1 shrink-0">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  ) : reached ? (
                    <button
                      onClick={() => onClaimGoal(goal.subFloor)}
                      aria-label={`Claim Sub-${goal.subFloor}`}
                      title={readyGoalCount > 1 ? `Claim all ${readyGoalCount} ready Mines Goals` : undefined}
                      className="px-3.5 py-1.5 rounded-full bg-[#D8F274] hover:bg-[#E7FC90] text-[#13180B] text-xs font-extrabold shadow shrink-0 flex items-center gap-1"
                    >
                      <Trophy className="w-3.5 h-3.5" />
                      <span>{readyGoalCount > 1 ? `Claim All (${readyGoalCount})` : 'Claim'}</span>
                    </button>
                  ) : (
                    <span className="px-3 py-1.5 rounded-full bg-stone-900 border border-stone-700 text-slate-400 text-[11px] font-mono-num shrink-0">
                      {highestCleared}/{goal.subFloor}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Bottom Persistent Capsule Navigation Bar */}
        <div className="px-3 py-2.5 bg-[#0D0A08] border-t border-white/10 flex items-center gap-2.5 shrink-0">
          <button
            onClick={onClose}
            aria-label="Back"
            className="w-11 h-11 rounded-full bg-[#242832] hover:bg-[#313744] text-white flex items-center justify-center border border-white/10 shrink-0 transition"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="flex-1 rounded-full bg-[#1C2029] border border-white/10 p-1 grid grid-cols-2 gap-1">
            <button
              onClick={() => setTab('descent')}
              className={`py-2 px-2 rounded-full text-[11px] sm:text-xs font-extrabold transition truncate ${
                tab === 'descent'
                  ? 'bg-[#D8F274] text-[#141A0C] shadow'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Mine Descent
            </button>
            <button
              onClick={() => setTab('goals')}
              className={`relative py-2 px-2 rounded-full text-[11px] sm:text-xs font-extrabold transition truncate ${
                tab === 'goals'
                  ? 'bg-[#D8F274] text-[#141A0C] shadow'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Goals
              {hasUnclaimedGoal && (
                <span className="absolute -top-1 right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-extrabold flex items-center justify-center shadow">
                  !
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
