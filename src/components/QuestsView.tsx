import React from 'react';
import { BookOpen, CheckCircle2, Sparkles, Sun } from 'lucide-react';
import { DailyBountyMetric, GameState } from '../types/game';
import { DAILY_BOUNTIES, QUESTS } from '../data/gameData';
import { formatCompact } from '../utils/format';
import { ResourceSprite } from './ResourceArt';

interface QuestsViewProps {
  state: GameState;
  onClaimQuest: (questId: string) => void;
  onClaimDailyBounty?: (bountyId: string) => void;
}

export const QuestsView: React.FC<QuestsViewProps> = ({
  state,
  onClaimQuest,
  onClaimDailyBounty,
}) => {
  const getProgress = (metric: string): number => {
    if (metric === 'kills') return state.statsTracker.kills;
    if (metric === 'enhances') return state.statsTracker.enhances;
    if (metric === 'prayers') return state.statsTracker.prayers;
    if (metric === 'bosses') return state.statsTracker.bosses;
    if (metric === 'stage') return state.highestStage;
    return 0;
  };

  const getDailyProgress = (metric: DailyBountyMetric): number =>
    state.dailyBountyProgress?.[metric] ?? 0;

  const readyBountyCount = DAILY_BOUNTIES.filter((b) => {
    const claimed = (state.claimedDailyBounties ?? []).includes(b.id);
    return !claimed && getDailyProgress(b.metric) >= b.target;
  }).length;

  const readyQuestCount = QUESTS.filter((q) => {
    const claimed = state.claimedQuests.includes(q.id);
    return !claimed && getProgress(q.metric) >= q.target;
  }).length;

  return (
    <div className="h-full min-h-0 overflow-y-auto pr-0.5 flex flex-col gap-2.5 pb-1">
      {/* Daily Bounties */}
      <div className="rounded-2xl bg-[#10141C] border-2 border-[#0B0E14] pixel-panel text-white p-4 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm sm:text-base font-extrabold font-pixel text-amber-300 flex items-center gap-2">
            <Sun className="w-4 h-4 text-amber-300" />
            <span>Daily Bounties</span>
          </h2>
        </div>
        <span className="text-[11px] font-mono-num font-bold text-cyan-300">
          Reroll Crystals: {state.rerollTokens ?? 0}
        </span>
      </div>

      <div className="flex flex-col gap-2">
        {DAILY_BOUNTIES.map((b) => {
          const claimed = (state.claimedDailyBounties ?? []).includes(b.id);
          const current = Math.min(b.target, getDailyProgress(b.metric));
          const ready = current >= b.target && !claimed;
          const pct = Math.round((current / b.target) * 100);

          return (
            <div
              key={b.id}
              className={`rounded-2xl border-2 p-3.5 transition-colors pixel-panel ${
                claimed
                  ? 'bg-[#161A24] border-[#0B0E14] opacity-60'
                  : ready
                  ? 'bg-[#1D2528] border-amber-400/70'
                  : 'bg-[#181D29] border-[#0B0E14]'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs sm:text-sm font-extrabold font-pixel text-white">
                      {b.title}
                    </span>
                    <span className="text-[11px] text-slate-400">{b.desc}</span>
                  </div>

                  <div className="mt-2 flex items-center gap-2">
                    <div className="flex-1 h-2 rounded-xs bg-[#0B0E14] border border-slate-700 overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${
                          claimed || ready ? 'bg-amber-400' : 'bg-cyan-400'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-xs font-bold text-slate-300 font-mono-num whitespace-nowrap">
                      {current}/{b.target}
                    </span>
                  </div>

                  <div className="mt-2 flex items-center flex-wrap gap-x-3 gap-y-1 text-[11px] font-bold font-mono-num">
                    <span className="inline-flex items-center gap-1 text-amber-300">
                      <ResourceSprite kind="gold" size={14} />
                      <span>{formatCompact(b.rewardGold)}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-emerald-300">
                      <ResourceSprite kind="skillEssence" size={14} />
                      <span>{b.rewardEssence}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-orange-300">
                      <ResourceSprite kind="starShards" size={14} />
                      <span>{b.rewardShards}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-cyan-300">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>+{b.rewardRerollTokens} Crystal</span>
                    </span>
                  </div>
                </div>

                {claimed ? (
                  <div className="flex items-center gap-1 text-emerald-400 text-xs font-bold shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Done</span>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={!ready || !onClaimDailyBounty}
                    onClick={() => onClaimDailyBounty?.(b.id)}
                    title={ready && readyBountyCount > 1 ? `Claim all ${readyBountyCount} ready Daily Bounties` : undefined}
                    className={`pixel-btn px-3.5 py-2 rounded-xl text-xs font-extrabold shrink-0 transition ${
                      ready
                        ? 'bg-amber-400 border-2 border-[#0B0E14] text-[#0B0E14]'
                        : 'bg-[#252B3B] border-2 border-[#0B0E14] text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {ready && readyBountyCount > 1 ? `Claim All (${readyBountyCount})` : 'Claim'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Milestone Quests */}
      <div className="rounded-2xl bg-[#10141C] border-2 border-[#0B0E14] pixel-panel text-white p-4 flex items-center justify-between mt-1">
        <div>
          <h2 className="text-sm sm:text-base font-extrabold font-pixel text-[#B9D86A]">
            Milestones
          </h2>
        </div>
        <BookOpen className="w-5 h-5 text-[#B9D86A] shrink-0" />
      </div>

      <div className="flex flex-col gap-2.5">
        {QUESTS.map((q) => {
          const claimed = state.claimedQuests.includes(q.id);
          const current = Math.min(q.target, getProgress(q.metric));
          const ready = current >= q.target && !claimed;
          const pct = Math.round((current / q.target) * 100);

          return (
            <div
              key={q.id}
              className={`rounded-2xl border-2 p-4 transition-colors pixel-panel ${
                claimed
                  ? 'bg-[#161A24] border-[#0B0E14] opacity-60'
                  : ready
                  ? 'bg-[#1D2528] border-emerald-500/70'
                  : 'bg-[#1B202C] border-[#0B0E14]'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="text-xs sm:text-sm font-extrabold font-pixel text-white">
                    {q.title}
                  </div>

                  <div className="mt-2 flex items-center gap-2">
                    <div className="flex-1 h-2 rounded-xs bg-[#0B0E14] border border-slate-700 overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${
                          claimed || ready ? 'bg-emerald-400' : 'bg-sky-400'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-xs font-bold text-slate-300 font-mono-num whitespace-nowrap">
                      {current}/{q.target}
                    </span>
                  </div>

                  <div className="mt-2 flex items-center flex-wrap gap-x-3 gap-y-1 text-[11px] font-bold font-mono-num">
                    <span className="inline-flex items-center gap-1 text-amber-300">
                      <ResourceSprite kind="gold" size={14} />
                      <span>{formatCompact(q.rewardGold)}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-orange-300">
                      <ResourceSprite kind="starShards" size={14} />
                      <span>{q.rewardShards}</span>
                    </span>
                    {q.rewardEssence ? (
                      <span className="inline-flex items-center gap-1 text-emerald-300">
                        <ResourceSprite kind="skillEssence" size={14} />
                        <span>{q.rewardEssence}</span>
                      </span>
                    ) : null}
                    {q.rewardOre ? (
                      <span className="inline-flex items-center gap-1 text-amber-200">
                        <ResourceSprite kind="ore" size={14} />
                        <span>{q.rewardOre}</span>
                      </span>
                    ) : null}
                    {q.rewardSeals ? (
                      <span className="inline-flex items-center gap-1 text-sky-300">
                        <ResourceSprite kind="prayerSeals" size={14} />
                        <span>{q.rewardSeals}</span>
                      </span>
                    ) : null}
                  </div>
                </div>

                {claimed ? (
                  <div className="flex items-center gap-1 text-emerald-400 text-xs font-bold shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Claimed</span>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={!ready}
                    onClick={() => onClaimQuest(q.id)}
                    title={ready && readyQuestCount > 1 ? `Claim all ${readyQuestCount} ready Quests` : undefined}
                    className={`pixel-btn px-3.5 py-2 rounded-xl text-xs font-extrabold shrink-0 transition ${
                      ready
                        ? 'bg-[#B9D86A] border-2 border-[#0B0E14] text-[#0B0E14]'
                        : 'bg-[#252B3B] border-2 border-[#0B0E14] text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {ready && readyQuestCount > 1 ? `Claim All (${readyQuestCount})` : 'Claim'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

