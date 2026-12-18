import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  FastForward,
  Infinity as InfinityIcon,
  Lock,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { GameState, Rarity } from '../types/game';
import {
  CATHEDRAL_GOALS,
  CATHEDRAL_TOTAL_FLOORS,
  CathedralFloorDef,
  CathedralOrbKind,
  getCathedralFloorDef,
} from '../data/cathedralData';
import { RARITY_CONFIG } from '../data/gameData';
import { HeroSprite, MonsterSprite } from './GameArt';
import { PowerBadge } from './PowerBadge';
import { ResourceSprite } from './ResourceArt';

interface CathedralDirectoryModalProps {
  state: GameState;
  heroCp: number;
  onClose: () => void;
  onChallengeFloor: (floor: number) => void;
  onClaimGoal: (floor: number) => void;
  onToggleAutoClimb: () => void;
}

type DirectoryTab = 'ascent' | 'goals';

function orbRingColor(rarity: Rarity): string {
  return RARITY_CONFIG[rarity]?.hex ?? '#94A3B8';
}

function renderOrbIcon(kind: CathedralOrbKind) {
  switch (kind) {
    case 'ore':
      return <ResourceSprite kind="ore" size={26} />;
    case 'refinedOre':
      return <ResourceSprite kind="refinedOre" size={26} />;
    case 'astralOre':
      return <ResourceSprite kind="astralOre" size={26} />;
    case 'gold':
      return <ResourceSprite kind="gold" size={26} />;
    case 'shards':
      return <ResourceSprite kind="starShards" size={26} />;
    case 'essence':
      return <ResourceSprite kind="skillEssence" size={26} />;
    case 'seals':
      return <ResourceSprite kind="prayerSeals" size={26} />;
    case 'gear':
    default:
      return (
        <div className="w-6 h-6 rounded bg-gradient-to-br from-amber-300 via-orange-400 to-purple-500 flex items-center justify-center border border-[#0B0E14]">
          <Sparkles className="w-3.5 h-3.5 text-slate-950" />
        </div>
      );
  }
}

export const CathedralDirectoryModal: React.FC<CathedralDirectoryModalProps> = ({
  state,
  heroCp,
  onClose,
  onChallengeFloor,
  onClaimGoal,
  onToggleAutoClimb,
}) => {
  const [tab, setTab] = useState<DirectoryTab>('ascent');
  const highestCleared = Math.max(0, Math.min(CATHEDRAL_TOTAL_FLOORS, state.cathedralHighestFloor ?? 0));
  const activeFloor = Math.min(CATHEDRAL_TOTAL_FLOORS, highestCleared + 1);
  const autoClimb = Boolean(state.cathedralAutoClimb);
  const claimedGoals = state.cathedralClaimedGoals ?? [];

  const floorsDesc: CathedralFloorDef[] = useMemo(() => {
    return Array.from({ length: CATHEDRAL_TOTAL_FLOORS }, (_, idx) =>
      getCathedralFloorDef(CATHEDRAL_TOTAL_FLOORS - idx)
    );
  }, []);

  const readyGoalCount = useMemo(
    () => CATHEDRAL_GOALS.filter((g) => highestCleared >= g.floor && !claimedGoals.includes(g.floor)).length,
    [highestCleared, claimedGoals]
  );
  const hasUnclaimedGoal = readyGoalCount > 0;

  const activeRowRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (tab !== 'ascent') return;
    const t = setTimeout(() => {
      activeRowRef.current?.scrollIntoView({ behavior: 'auto', block: 'center' });
    }, 40);
    return () => clearTimeout(t);
  }, [tab, activeFloor]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-2 sm:p-4">
      <div className="relative w-full max-w-[480px] h-[92vh] max-h-[820px] flex flex-col rounded-xl bg-[#0B0F17] border-2 border-[#0B0E14] pixel-panel overflow-hidden text-slate-100">
        {/* Top Directory Header */}
        <div className="px-4 pt-3.5 pb-2.5 bg-[#0E131D] border-b-2 border-[#0B0E14] shrink-0">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base sm:text-lg font-extrabold font-pixel tracking-tight text-white border-b-2 border-white/70 inline-block pb-0.5">
                Glass-Tide Cathedral
              </h2>
              <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-300">
                <span className="font-mono-num text-sky-300 font-bold">
                  Cleared: {highestCleared}/{CATHEDRAL_TOTAL_FLOORS}F
                </span>
                <span className="text-slate-500">·</span>
                <span className="font-mono-num text-emerald-300 flex items-center gap-1 font-bold">
                  <InfinityIcon className="w-3.5 h-3.5 text-emerald-300" />
                  Unlimited Tries
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={onToggleAutoClimb}
                title="Automatically advance to the next Cathedral floor after each win"
                className={`pixel-btn px-2.5 py-1 rounded-lg text-[10px] font-extrabold font-pixel border-2 transition flex items-center gap-1 ${
                  autoClimb
                    ? 'bg-[#D8F274] text-[#141A0C] border-[#0B0E14]'
                    : 'bg-slate-800/90 text-slate-300 border-[#0B0E14] hover:border-sky-400/50'
                }`}
              >
                <FastForward className="w-3 h-3" />
                {autoClimb ? 'AUTO ON' : 'AUTO OFF'}
              </button>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-slate-300 border-2 border-[#0B0E14]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* MAIN CONTENT AREA */}
        {tab === 'ascent' && (
          <div className="flex-1 overflow-y-auto px-2 py-2 space-y-2 bg-[#080B12]">
            {floorsDesc.map((f) => {
              const isCleared = f.floor <= highestCleared;
              const isCurrent = f.floor === activeFloor && highestCleared < CATHEDRAL_TOTAL_FLOORS;
              const isLocked = f.floor > activeFloor;
              const isMilestoneFloor =
                f.floor === 25 || f.floor === 50 || f.floor === 75 || f.floor === 100;
              const milestoneTitle =
                f.floor === 100
                  ? 'F100 APEX'
                  : f.floor === 75
                  ? 'ABYSSAL 75F'
                  : f.floor === 50
                  ? 'TIDE-VAULT 50F'
                  : 'SUNLIT 25F';
              const pal = f.wing.palette;

              return (
                <div
                  key={f.floor}
                  ref={isCurrent ? activeRowRef : undefined}
                  className={`relative h-[126px] rounded-lg overflow-hidden transition-all ${
                    isCurrent
                      ? 'border-2 border-[#C8EB6B] shadow-[0_0_20px_rgba(200,235,107,0.28)]'
                      : isMilestoneFloor
                      ? 'border-2 border-amber-400/80 shadow-[0_0_14px_rgba(251,191,36,0.2)]'
                      : 'border-2 border-[#0B0E14]'
                  }`}
                  style={{
                    backgroundColor: pal.skyMid,
                    backgroundImage: `linear-gradient(180deg, ${pal.skyTop} 0%, ${pal.skyMid} 58%, ${pal.archDark} 100%)`,
                  }}
                >
                  {/* Pixelated Gothic Cathedral Corridor Architectural Backdrop */}
                  <svg
                    viewBox="0 0 140 42"
                    preserveAspectRatio="none"
                    shapeRendering="crispEdges"
                    className="absolute inset-0 w-full h-full pointer-events-none opacity-85 pixelated"
                  >
                    {/* Stone floor blocks */}
                    <rect x="0" y="32" width="140" height="10" fill="#0B1222" opacity="0.78" />
                    <rect x="0" y="32" width="140" height="1" fill="#334155" opacity="0.55" />
                    {/* Stepped pixel central stained-glass lancet */}
                    <rect x="64" y="3" width="12" height="3" fill={pal.stainedGlass} opacity="0.24" />
                    <rect x="60" y="6" width="20" height="4" fill={pal.stainedGlass} opacity="0.24" />
                    <rect x="56" y="10" width="28" height="22" fill={pal.stainedGlass} opacity="0.24" />
                    <rect x="62" y="8" width="16" height="22" fill={pal.stainedGlass} opacity="0.34" />
                    <rect x="68" y="12" width="4" height="16" fill={pal.candleGlow} opacity="0.45" />
                    {/* Flanking stepped pixel windows */}
                    <rect x="30" y="10" width="12" height="22" fill={pal.stainedGlass} opacity="0.16" />
                    <rect x="33" y="7" width="6" height="3" fill={pal.stainedGlass} opacity="0.16" />
                    <rect x="98" y="10" width="12" height="22" fill={pal.stainedGlass} opacity="0.16" />
                    <rect x="101" y="7" width="6" height="3" fill={pal.stainedGlass} opacity="0.16" />
                    {/* Pixel colonnade pillars */}
                    <rect x="20" y="0" width="6" height="36" fill={pal.archDark} opacity="0.92" />
                    <rect x="48" y="0" width="5" height="34" fill={pal.archDark} opacity="0.88" />
                    <rect x="87" y="0" width="5" height="34" fill={pal.archDark} opacity="0.88" />
                    <rect x="114" y="0" width="6" height="36" fill={pal.archDark} opacity="0.92" />
                  </svg>

                  {/* Dim overlay for cleared or locked */}
                  {isCleared && <div className="absolute inset-0 bg-slate-950/60 pointer-events-none" />}
                  {isLocked && <div className="absolute inset-0 bg-slate-950/40 pointer-events-none" />}

                  {/* Row Contents */}
                  <div className="relative z-10 h-full flex items-center justify-between px-3 py-2">
                    {/* Left Column: F# Badge + Pixel Reward Frames (NO Lv badge; Power only) */}
                    <div className="h-full flex flex-col justify-between items-start">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="px-2 py-0.5 bg-[#E7EFE4] border border-[#0B0E14] text-slate-900 font-extrabold font-pixel text-[11px] font-mono-num">
                          F{f.floor}
                        </span>
                        {isMilestoneFloor && (
                          <span className="px-1.5 py-0.5 bg-amber-400 border border-[#0B0E14] text-[#0B0E14] text-[9px] font-extrabold font-pixel uppercase inline-flex items-center gap-1">
                            <Trophy className="w-2.5 h-2.5" />
                            {milestoneTitle}
                          </span>
                        )}
                        {f.isBossFloor && (
                          <span className="px-1.5 py-0.5 bg-rose-950/90 border border-rose-400/70 text-rose-200 text-[9px] font-extrabold font-pixel uppercase">
                            Boss
                          </span>
                        )}
                        {f.isMiniBossFloor && (
                          <span className="px-1.5 py-0.5 bg-amber-950/90 border border-amber-400/70 text-amber-200 text-[9px] font-extrabold font-pixel uppercase">
                            Elite
                          </span>
                        )}
                      </div>

                      {/* 3 Pixel-Framed Reward Badges */}
                      <div className="flex items-center gap-2">
                        {f.displayOrbs.map((orb, idx) => (
                          <div
                            key={idx}
                            title={`${orb.label} ×${orb.count}`}
                            className="relative w-11 h-11 rounded-md bg-[#090D15]/95 flex items-center justify-center"
                            style={{
                              border: `2px solid ${orbRingColor(orb.rarityHint)}`,
                              boxShadow: '2px 2px 0 #05070B',
                            }}
                          >
                            {renderOrbIcon(orb.kind)}
                            <span className="absolute -bottom-1 -right-1 px-1 bg-black/95 text-white text-[10px] font-extrabold font-mono-num leading-tight border border-slate-600">
                              {orb.count}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Center Status / Sprite */}
                    {isCurrent && (
                      <div className="flex flex-col items-center justify-center pointer-events-none -mx-2">
                        <div className="text-[10px] font-bold font-pixel text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)] whitespace-nowrap mb-0.5">
                          Ahead of {f.aheadPercent}%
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
                        <span className="text-sm font-extrabold font-pixel text-white/90 tracking-wide drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
                          Cleared
                        </span>
                        <span className="text-[10px] text-slate-300/80 mt-0.5">{f.wing.name}</span>
                      </div>
                    )}

                    {isLocked && (
                      <div className="flex flex-col items-center justify-center opacity-80">
                        <div className="scale-90 opacity-85">
                          <MonsterSprite
                            biome="shrine"
                            isBoss={f.isBossFloor}
                            tier={f.isBossFloor ? 'boss' : f.isMiniBossFloor ? 'miniboss' : 'regular'}
                            archetype={f.isBossFloor ? f.wing.bossArchetype : f.wing.regularArchetype}
                            element={f.wing.element}
                            size={58}
                          />
                        </div>
                      </div>
                    )}

                    {/* Right Column: Recommended Power + Pixel Action Button */}
                    <div className="h-full flex flex-col justify-end items-end gap-1.5 min-w-[104px]">
                      {isCurrent && (
                        <>
                          <div className="flex items-center gap-1 text-xs font-extrabold drop-shadow">
                            <Sparkles className="w-3 h-3 text-amber-300" />
                            <PowerBadge
                              power={f.recommendedCp}
                              heroPower={heroCp}
                              iconSize={13}
                              label="Recommended Power"
                            />
                            <Sparkles className="w-3 h-3 text-amber-300" />
                          </div>
                          <button
                            onClick={() => onChallengeFloor(f.floor)}
                            className="pixel-btn px-4 py-1.5 rounded-lg bg-[#D8F274] hover:bg-[#E5FC8B] border-2 border-[#0B0E14] text-[#13180B] font-extrabold font-pixel text-xs transition"
                          >
                            Challenge
                          </button>
                        </>
                      )}

                      {isCleared && (
                        <>
                          <PowerBadge
                            power={f.recommendedCp}
                            heroPower={heroCp}
                            iconSize={11}
                            className="text-[10px] opacity-85"
                            label="Recommended Power"
                          />
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-950/80 border border-emerald-500/60 text-emerald-300 text-[10px] font-extrabold font-pixel">
                            <Check className="w-3 h-3" />
                            Cleared
                          </span>
                        </>
                      )}

                      {isLocked && (
                        <div className="flex flex-col items-end gap-1">
                          <span className="text-[10px] text-slate-300/90 font-semibold text-right leading-tight max-w-[115px] truncate">
                            {f.isBossFloor ? f.bossName : f.wing.name}
                          </span>
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-900/90 border border-slate-600/80 text-[10px] font-mono-num text-slate-300">
                            <Lock className="w-3 h-3 text-slate-400" />
                            <PowerBadge
                              power={f.recommendedCp}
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

        {/* GOALS / MILESTONES TAB */}
        {tab === 'goals' && (
          <div className="flex-1 overflow-y-auto p-3 space-y-2 bg-[#080B12]">
            {CATHEDRAL_GOALS.map((goal) => {
              const reached = highestCleared >= goal.floor;
              const claimed = claimedGoals.includes(goal.floor);
              return (
                <div
                  key={goal.floor}
                  className={`rounded-lg border-2 p-3 flex items-center justify-between gap-3 ${
                    claimed
                      ? 'bg-slate-900/40 border-[#0B0E14] opacity-70'
                      : reached
                      ? 'bg-emerald-950/35 border-[#C8EB6B]/70'
                      : 'bg-[#101522] border-[#0B0E14]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-[#E7EFE4] border border-[#0B0E14] text-slate-950 font-extrabold font-pixel text-[10px] font-mono-num">
                        F{goal.floor}
                      </span>
                      <span className="text-xs font-extrabold font-pixel text-white truncate">
                        {goal.title}
                      </span>
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[10px] font-mono-num text-slate-200">
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-900/90 border border-amber-500/35 text-amber-300 font-bold">
                        <ResourceSprite kind="gold" size={13} />
                        <span>+{goal.gold.toLocaleString()}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-900/90 border border-amber-600/35 text-amber-200 font-bold">
                        <ResourceSprite kind="ore" size={13} />
                        <span>+{goal.ore}</span>
                      </span>
                      {goal.refinedOre > 0 && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-900/90 border border-sky-500/35 text-sky-300 font-bold">
                          <ResourceSprite kind="refinedOre" size={13} />
                          <span>+{goal.refinedOre}</span>
                        </span>
                      )}
                      {goal.astralOre > 0 && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-900/90 border border-purple-500/35 text-purple-300 font-bold">
                          <ResourceSprite kind="astralOre" size={13} />
                          <span>+{goal.astralOre}</span>
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-900/90 border border-orange-500/35 text-orange-300 font-bold">
                        <ResourceSprite kind="starShards" size={13} />
                        <span>+{goal.shards}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-900/90 border border-sky-400/35 text-sky-200 font-bold">
                        <ResourceSprite kind="prayerSeals" size={13} />
                        <span>+{goal.seals}</span>
                      </span>
                      {goal.spiritDew > 0 && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-900/90 border border-teal-500/35 text-teal-300 font-bold">
                          <ResourceSprite kind="spiritDew" size={13} />
                          <span>+{goal.spiritDew}</span>
                        </span>
                      )}
                      {goal.soulFruit > 0 && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-900/90 border border-rose-500/35 text-rose-300 font-bold">
                          <ResourceSprite kind="soulFruit" size={13} />
                          <span>+{goal.soulFruit}</span>
                        </span>
                      )}
                      {goal.guaranteedGearRarity && (
                        <span
                          className={`px-1.5 py-0.5 rounded border font-bold uppercase ${
                            RARITY_CONFIG[goal.guaranteedGearRarity].bg
                          } ${RARITY_CONFIG[goal.guaranteedGearRarity].ring} ${
                            RARITY_CONFIG[goal.guaranteedGearRarity].text
                          }`}
                        >
                          T{goal.guaranteedGearTier ?? 1} {goal.guaranteedGearRarity} Gear
                        </span>
                      )}
                    </div>
                  </div>

                  {claimed ? (
                    <span className="px-3 py-1.5 rounded-lg bg-slate-800 border border-[#0B0E14] text-slate-400 text-[11px] font-bold flex items-center gap-1 shrink-0">
                      <Check className="w-3.5 h-3.5" />
                      Claimed
                    </span>
                  ) : reached ? (
                    <button
                      onClick={() => onClaimGoal(goal.floor)}
                      title={readyGoalCount > 1 ? `Claim all ${readyGoalCount} ready Cathedral Goals` : undefined}
                      className="pixel-btn px-4 py-1.5 rounded-lg bg-[#D8F274] hover:bg-[#E7FC90] border-2 border-[#0B0E14] text-[#13180B] text-xs font-extrabold font-pixel shrink-0 flex items-center gap-1"
                    >
                      <Trophy className="w-3.5 h-3.5" />
                      {readyGoalCount > 1 ? `Claim All (${readyGoalCount})` : 'Claim'}
                    </button>
                  ) : (
                    <span className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-400 text-[11px] font-mono-num shrink-0">
                      {highestCleared}/{goal.floor}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Bottom Pixel Navigation Bar */}
        <div className="px-3 py-2.5 bg-[#0A0E16] border-t-2 border-[#0B0E14] flex items-center gap-2.5 shrink-0">
          <button
            onClick={onClose}
            aria-label="Back"
            className="pixel-btn w-11 h-11 rounded-lg bg-[#242832] hover:bg-[#313744] text-white flex items-center justify-center border-2 border-[#0B0E14] shrink-0 transition"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="flex-1 rounded-lg bg-[#1C2029] border-2 border-[#0B0E14] p-1 grid grid-cols-2 gap-1">
            <button
              onClick={() => setTab('ascent')}
              className={`py-2 px-2 rounded-md text-[11px] sm:text-xs font-extrabold font-pixel transition truncate ${
                tab === 'ascent'
                  ? 'bg-[#D8F274] text-[#141A0C] border border-[#0B0E14]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Cathedral Ascent
            </button>
            <button
              onClick={() => setTab('goals')}
              className={`relative py-2 px-2 rounded-md text-[11px] sm:text-xs font-extrabold font-pixel transition truncate ${
                tab === 'goals'
                  ? 'bg-[#D8F274] text-[#141A0C] border border-[#0B0E14]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Goals
              {hasUnclaimedGoal && (
                <span className="absolute -top-1 right-1 w-4 h-4 bg-rose-500 border border-[#0B0E14] text-white text-[10px] font-extrabold flex items-center justify-center">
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
