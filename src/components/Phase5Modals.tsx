import React from 'react';
import { Award, Coins, Gift, Sparkles, X } from 'lucide-react';
import type { OfflineExpeditionReport } from '../types/game';
import { CODEX_MILESTONE_TIERS, type FloorBlessingDef } from '../data/phase5Systems';

export const OfflineExpeditionReportModal: React.FC<{
  report: OfflineExpeditionReport;
  onClaim: () => void;
}> = ({ report, onClaim }) => {
  const mins = Math.max(1, Math.round(report.secondsAway / 60));
  const timeLabel = mins >= 60 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : `${mins}m`;

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-[#161B26] border-2 border-amber-400/70 p-4 shadow-2xl space-y-3 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Gift className="w-5 h-5 text-amber-300" />
            <div>
              <h3 className="text-sm font-pixel font-bold text-amber-200">Expedition Report</h3>
              <p className="text-[10px] text-slate-400">
                {report.townsCount} liberated town(s) gathered supplies for {timeLabel}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClaim}
            className="p-1 rounded text-slate-400 hover:text-white"
            aria-label="Close report"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs font-mono-num">
          <div className="p-2 rounded-lg bg-[#0F131B] border border-slate-700 flex items-center justify-between">
            <span className="text-amber-300">Gold</span>
            <span className="font-bold">+{report.gold.toLocaleString()}</span>
          </div>
          <div className="p-2 rounded-lg bg-[#0F131B] border border-slate-700 flex items-center justify-between">
            <span className="text-sky-300">EXP</span>
            <span className="font-bold">+{report.exp.toLocaleString()}</span>
          </div>
          <div className="p-2 rounded-lg bg-[#0F131B] border border-slate-700 flex items-center justify-between">
            <span className="text-slate-300">Ore</span>
            <span className="font-bold">+{report.ore}</span>
          </div>
          <div className="p-2 rounded-lg bg-[#0F131B] border border-slate-700 flex items-center justify-between">
            <span className="text-purple-300">Relic Dust</span>
            <span className="font-bold">+{report.dust}</span>
          </div>
          {report.keys > 0 && (
            <div className="col-span-2 p-2 rounded-lg bg-[#0F131B] border border-amber-500/40 flex items-center justify-between">
              <span className="text-amber-200 flex items-center gap-1">
                <Coins className="w-3.5 h-3.5" /> Fortune Keys
              </span>
              <span className="font-bold text-amber-300">+{report.keys}</span>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onClaim}
          className="w-full py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#121620] text-xs font-pixel font-extrabold uppercase transition"
        >
          Collect Supplies
        </button>
      </div>
    </div>
  );
};

export const FloorBlessingPickerModal: React.FC<{
  floorLabel: string;
  choices: FloorBlessingDef[];
  onPick: (blessing: FloorBlessingDef) => void;
}> = ({ floorLabel, choices, onPick }) => (
  <div className="fixed inset-0 z-[85] flex items-center justify-center bg-black/75 p-4">
    <div className="w-full max-w-md rounded-2xl bg-[#161B26] border-2 border-cyan-400/70 p-4 shadow-2xl space-y-3 text-white">
      <div className="flex items-center gap-2">
        <Sparkles className="w-5 h-5 text-cyan-300" />
        <div>
          <h3 className="text-sm font-pixel font-bold text-cyan-200">Choose a Floor Blessing</h3>
          <p className="text-[10px] text-slate-400">{floorLabel} cleared · Temporary run buff</p>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-2">
        {choices.map((b) => (
          <button
            key={b.id}
            type="button"
            onClick={() => onPick(b)}
            className="p-3 rounded-xl bg-[#0F131B] border-2 hover:bg-[#1A2130] text-left transition"
            style={{ borderColor: `${b.color}88` }}
          >
            <div className="text-xs font-bold" style={{ color: b.color }}>
              {b.name}
            </div>
            <div className="text-[11px] text-slate-200 mt-0.5">{b.shortEffect}</div>
          </button>
        ))}
      </div>
    </div>
  </div>
);

export const CodexMilestoneTrackerCard: React.FC<{
  totalKills: number;
  claimedTiers: number[];
  onClaimTier: (kills: number) => void;
}> = ({ totalKills, claimedTiers, onClaimTier }) => (
  <div className="p-2.5 rounded-lg bg-[#121620] border border-amber-500/40 space-y-2">
    <div className="flex items-center justify-between text-[10px]">
      <span className="font-pixel font-bold text-amber-300 flex items-center gap-1 uppercase">
        <Award className="w-3.5 h-3.5" /> Codex Hunt Milestones
      </span>
      <span className="font-mono-num text-slate-300">{totalKills} Total Kills</span>
    </div>
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
      {CODEX_MILESTONE_TIERS.map((tier) => {
        const claimed = claimedTiers.includes(tier.kills);
        const ready = !claimed && totalKills >= tier.kills;
        return (
          <button
            key={tier.kills}
            type="button"
            disabled={!ready}
            onClick={() => onClaimTier(tier.kills)}
            className={`p-1.5 rounded border text-center text-[9px] transition ${
              claimed
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                : ready
                ? 'bg-amber-500/25 border-amber-400 text-amber-200 hover:bg-amber-500/35 animate-pulse'
                : 'bg-[#0F131B] border-slate-700 text-slate-400 cursor-not-allowed'
            }`}
          >
            <div className="font-bold">{tier.label} ({tier.kills})</div>
            <div className="font-mono-num">{claimed ? 'Claimed' : tier.bonusLabel}</div>
          </button>
        );
      })}
    </div>
  </div>
);
