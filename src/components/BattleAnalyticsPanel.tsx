import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, RotateCcw, TrendingUp, X } from 'lucide-react';
import { formatCompact } from '../utils/format';

export type DpsSourceKey = 'basic' | 'skill' | 'ultimate' | 'familiar' | 'procs';

export interface DpsTimelinePoint {
  time: number;
  label: string;
  basic: number;
  skill: number;
  ultimate: number;
  familiar: number;
  procs: number;
  total: number;
}

export interface DpsAbilityStat {
  name: string;
  source: DpsSourceKey;
  damage: number;
  hits: number;
  crits: number;
}

export interface BattleAnalyticsSnapshot {
  elapsedSec: number;
  currentDps: number;
  avgDps: number;
  peakDps: number;
  totalDamage: number;
  damageTaken: number;
  totalHits: number;
  critHits: number;
  totals: Record<DpsSourceKey, number>;
  sourceDps: Record<DpsSourceKey, number>;
  timeline: DpsTimelinePoint[];
  abilities: DpsAbilityStat[];
}

export const DPS_SOURCE_ORDER: DpsSourceKey[] = [
  'basic',
  'skill',
  'ultimate',
  'familiar',
  'procs',
];

export const DPS_SOURCE_META: Record<
  DpsSourceKey,
  { label: string; color: string; dotClass: string; textClass: string; gradientId: string }
> = {
  basic: {
    label: 'Attacks',
    color: '#38BDF8',
    dotClass: 'bg-sky-400',
    textClass: 'text-sky-300',
    gradientId: 'dpsGradBasic',
  },
  skill: {
    label: 'Skills',
    color: '#F59E0B',
    dotClass: 'bg-amber-500',
    textClass: 'text-amber-300',
    gradientId: 'dpsGradSkill',
  },
  ultimate: {
    label: 'Ultimate',
    color: '#A855F7',
    dotClass: 'bg-purple-500',
    textClass: 'text-purple-300',
    gradientId: 'dpsGradUltimate',
  },
  familiar: {
    label: 'Fantomon',
    color: '#34D399',
    dotClass: 'bg-emerald-400',
    textClass: 'text-emerald-300',
    gradientId: 'dpsGradFamiliar',
  },
  procs: {
    label: 'Procs/DOT',
    color: '#FB7185',
    dotClass: 'bg-rose-400',
    textClass: 'text-rose-300',
    gradientId: 'dpsGradProcs',
  },
};

export function createEmptyAnalyticsSnapshot(): BattleAnalyticsSnapshot {
  return {
    elapsedSec: 0,
    currentDps: 0,
    avgDps: 0,
    peakDps: 0,
    totalDamage: 0,
    damageTaken: 0,
    totalHits: 0,
    critHits: 0,
    totals: {
      basic: 0,
      skill: 0,
      ultimate: 0,
      familiar: 0,
      procs: 0,
    },
    sourceDps: {
      basic: 0,
      skill: 0,
      ultimate: 0,
      familiar: 0,
      procs: 0,
    },
    timeline: [
      {
        time: 0,
        label: '0s',
        basic: 0,
        skill: 0,
        ultimate: 0,
        familiar: 0,
        procs: 0,
        total: 0,
      },
    ],
    abilities: [],
  };
}

function formatElapsed(sec: number): string {
  const whole = Math.max(0, Math.floor(sec));
  const mins = Math.floor(whole / 60);
  const rem = whole % 60;
  return `${mins}:${rem.toString().padStart(2, '0')}`;
}

interface TimelineTooltipPayloadItem {
  dataKey?: string | number;
  value?: number | string;
}

interface TimelineTooltipProps {
  active?: boolean;
  label?: string | number;
  payload?: ReadonlyArray<TimelineTooltipPayloadItem>;
}

function DpsTimelineTooltip({ active, label, payload }: TimelineTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  const rows = payload
    .map((item) => {
      const key = String(item.dataKey ?? '') as DpsSourceKey;
      const meta = DPS_SOURCE_META[key];
      const val = Number(item.value ?? 0);
      if (!meta || val <= 0) return null;
      return { key, meta, val };
    })
    .filter((row): row is { key: DpsSourceKey; meta: (typeof DPS_SOURCE_META)[DpsSourceKey]; val: number } =>
      Boolean(row)
    )
    .reverse();

  const visibleTotal = rows.reduce((sum, r) => sum + r.val, 0);

  return (
    <div className="rounded-lg bg-[#10141E]/95 border border-slate-700 shadow-xl px-2.5 py-1.5 text-[10px] font-mono-num min-w-[136px]">
      <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-1 mb-1">
        <span className="text-slate-400 font-bold">t = {label}</span>
        <span className="text-[#B9D86A] font-extrabold">{formatCompact(visibleTotal)}/s</span>
      </div>
      {rows.length === 0 ? (
        <div className="text-slate-500">0 DPS</div>
      ) : (
        <div className="space-y-0.5">
          {rows.map(({ key, meta, val }) => (
            <div key={key} className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-1.5 text-slate-200">
                <span className={`w-1.5 h-1.5 rounded-full ${meta.dotClass}`} />
                {meta.label}
              </span>
              <span className="text-slate-100 font-bold">{formatCompact(val)}/s</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

interface AbilityBarDatum {
  name: string;
  fullName: string;
  source: DpsSourceKey;
  color: string;
  dps: number;
  damage: number;
  hits: number;
  crits: number;
  sharePct: number;
}

interface AbilityTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<{ payload?: AbilityBarDatum }>;
}

function AbilityBreakdownTooltip({ active, payload }: AbilityTooltipProps) {
  const datum = payload?.[0]?.payload;
  if (!active || !datum) return null;
  const critPct = datum.hits > 0 ? Math.round((datum.crits / datum.hits) * 100) : 0;
  const meta = DPS_SOURCE_META[datum.source];

  return (
    <div className="rounded-lg bg-[#10141E]/95 border border-slate-700 shadow-xl px-2.5 py-1.5 text-[10px] font-mono-num min-w-[155px]">
      <div className="flex items-center gap-1.5 font-sans font-bold text-slate-100 border-b border-slate-800 pb-1 mb-1">
        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${meta.dotClass}`} />
        <span className="truncate">{datum.fullName}</span>
      </div>
      <div className="space-y-0.5">
        <div className="flex justify-between gap-3">
          <span className="text-slate-400">DPS</span>
          <span className="text-[#B9D86A] font-extrabold">{formatCompact(datum.dps)}/s</span>
        </div>
        <div className="flex justify-between gap-3">
          <span className="text-slate-400">Total DMG</span>
          <span className="text-slate-100 font-bold">
            {formatCompact(datum.damage)} ({datum.sharePct.toFixed(0)}%)
          </span>
        </div>
        <div className="flex justify-between gap-3">
          <span className="text-slate-400">Hits / Crit</span>
          <span className="text-slate-200">
            {datum.hits} · {critPct}%
          </span>
        </div>
      </div>
    </div>
  );
}

interface BattleAnalyticsPanelProps {
  snapshot: BattleAnalyticsSnapshot;
  battleSpeed: number;
  isPaused: boolean;
  onReset: () => void;
  onClose: () => void;
}

export const BattleAnalyticsPanel: React.FC<BattleAnalyticsPanelProps> = ({
  snapshot,
  battleSpeed,
  isPaused,
  onReset,
  onClose,
}) => {
  const [chartMode, setChartMode] = useState<'timeline' | 'breakdown'>('timeline');
  const [visibleSources, setVisibleSources] = useState<Record<DpsSourceKey, boolean>>({
    basic: true,
    skill: true,
    ultimate: true,
    familiar: true,
    procs: true,
  });

  const toggleSource = (key: DpsSourceKey) => {
    setVisibleSources((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const critRatePct =
    snapshot.totalHits > 0 ? Math.round((snapshot.critHits / snapshot.totalHits) * 100) : 0;
  const dtps =
    snapshot.elapsedSec >= 0.5
      ? snapshot.damageTaken / snapshot.elapsedSec
      : snapshot.damageTaken;

  const abilityBarData = useMemo<AbilityBarDatum[]>(() => {
    const denom = Math.max(0.5, snapshot.elapsedSec);
    return snapshot.abilities
      .slice()
      .sort((a, b) => b.damage - a.damage)
      .slice(0, 6)
      .map((item) => ({
        name: item.name.length > 14 ? `${item.name.slice(0, 13)}…` : item.name,
        fullName: item.name,
        source: item.source,
        color: DPS_SOURCE_META[item.source].color,
        dps: Math.round(item.damage / denom),
        damage: item.damage,
        hits: item.hits,
        crits: item.crits,
        sharePct: snapshot.totalDamage > 0 ? (item.damage / snapshot.totalDamage) * 100 : 0,
      }));
  }, [snapshot.abilities, snapshot.elapsedSec, snapshot.totalDamage]);

  const anySourceVisible = DPS_SOURCE_ORDER.some((k) => visibleSources[k]);
  const hasDamage = snapshot.totalDamage > 0;

  return (
    <section
      aria-label="Battle Analytics"
      className="shrink-0 bg-[#0B0E14] border-t border-slate-800 text-slate-100"
    >
      {/* Panel Header */}
      <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 bg-[#10141C] border-b border-slate-800 flex-wrap">
        <div className="flex items-center gap-1.5 min-w-0">
          <BarChart3 className="w-3.5 h-3.5 text-[#B9D86A] shrink-0" />
          <span className="text-[10px] font-extrabold font-pixel text-white tracking-tight">
            Battle Analytics
          </span>
          <span className="px-1.5 py-0.5 rounded bg-[#1B202C] border border-slate-700 text-[9px] font-mono-num font-bold text-slate-300">
            {formatElapsed(snapshot.elapsedSec)}
            {battleSpeed > 1 ? ` · ${battleSpeed}x` : ''}
            {isPaused ? ' · PAUSED' : ''}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <div className="inline-flex rounded-lg bg-[#0B0E14] border border-slate-700 p-0.5">
            <button
              type="button"
              onClick={() => setChartMode('timeline')}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold transition-colors ${
                chartMode === 'timeline'
                  ? 'bg-[#B9D86A] text-[#0B0E14]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <TrendingUp className="w-2.5 h-2.5" />
              <span>DPS Timeline</span>
            </button>
            <button
              type="button"
              onClick={() => setChartMode('breakdown')}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold transition-colors ${
                chartMode === 'breakdown'
                  ? 'bg-[#B9D86A] text-[#0B0E14]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <BarChart3 className="w-2.5 h-2.5" />
              <span>Sources</span>
            </button>
          </div>
          <button
            type="button"
            onClick={onReset}
            title="Reset DPS analytics for this encounter"
            aria-label="Reset battle analytics"
            className="p-1 rounded-md bg-[#1B202C] border border-slate-700 text-slate-300 hover:text-white hover:border-slate-500 transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={onClose}
            title="Close Battle Analytics"
            aria-label="Close battle analytics"
            className="p-1 rounded-md bg-[#1B202C] border border-slate-700 text-slate-300 hover:text-white hover:border-slate-500 transition-colors"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-5 gap-1.5 px-2.5 py-1 bg-[#0E121B] border-b border-slate-800/80 font-mono-num">
        <div className="min-w-0">
          <div className="text-[9px] uppercase tracking-wider text-slate-500 font-sans font-bold">
            Live DPS
          </div>
          <div className="text-xs font-extrabold text-[#B9D86A] truncate">
            {formatCompact(snapshot.currentDps)}/s
          </div>
        </div>
        <div className="min-w-0">
          <div className="text-[9px] uppercase tracking-wider text-slate-500 font-sans font-bold">
            Avg DPS
          </div>
          <div className="text-xs font-extrabold text-sky-300 truncate">
            {formatCompact(snapshot.avgDps)}/s
          </div>
        </div>
        <div className="min-w-0">
          <div className="text-[9px] uppercase tracking-wider text-slate-500 font-sans font-bold">
            Peak DPS
          </div>
          <div className="text-xs font-extrabold text-amber-300 truncate">
            {formatCompact(snapshot.peakDps)}/s
          </div>
        </div>
        <div className="min-w-0">
          <div className="text-[9px] uppercase tracking-wider text-slate-500 font-sans font-bold">
            Total DMG
          </div>
          <div className="text-xs font-extrabold text-slate-100 truncate">
            {formatCompact(snapshot.totalDamage)}
          </div>
        </div>
        <div className="min-w-0">
          <div className="text-[9px] uppercase tracking-wider text-slate-500 font-sans font-bold">
            Crit Rate
          </div>
          <div className="text-xs font-extrabold text-rose-300 truncate">
            {critRatePct}%
          </div>
        </div>
      </div>

      {/* Chart + Breakdown Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_215px] gap-2 p-2">
        <div className="min-w-0 flex flex-col">
          {chartMode === 'timeline' ? (
            <>
              <div className="flex items-center justify-between gap-1.5 flex-wrap mb-1">
                <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                  Rolling 2s DPS Breakdown (Stacked)
                </span>
                <div className="flex items-center gap-1 flex-wrap">
                  {DPS_SOURCE_ORDER.map((key) => {
                    const meta = DPS_SOURCE_META[key];
                    const active = visibleSources[key];
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => toggleSource(key)}
                        aria-pressed={active}
                        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-[9px] font-bold transition-colors ${
                          active
                            ? 'bg-[#141925] border-slate-700 text-slate-200 hover:border-slate-500'
                            : 'bg-[#0B0E14] border-slate-800/80 text-slate-600 line-through'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${active ? meta.dotClass : 'bg-slate-700'}`}
                        />
                        <span>{meta.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="relative h-[136px] w-full min-w-0 rounded-lg bg-[#0D1119] border border-slate-800/80 pt-1 pr-1">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={snapshot.timeline}
                    margin={{ top: 6, right: 6, left: -12, bottom: 0 }}
                  >
                    <defs>
                      {DPS_SOURCE_ORDER.map((key) => {
                        const meta = DPS_SOURCE_META[key];
                        return (
                          <linearGradient key={key} id={meta.gradientId} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={meta.color} stopOpacity={0.55} />
                            <stop offset="95%" stopColor={meta.color} stopOpacity={0.08} />
                          </linearGradient>
                        );
                      })}
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fill: '#64748B', fontSize: 10 }}
                      axisLine={{ stroke: '#1E293B' }}
                      tickLine={false}
                      minTickGap={22}
                    />
                    <YAxis
                      tick={{ fill: '#64748B', fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => formatCompact(Number(v))}
                      width={52}
                    />
                    <Tooltip content={<DpsTimelineTooltip />} />
                    {DPS_SOURCE_ORDER.map((key) => {
                      if (!visibleSources[key]) return null;
                      const meta = DPS_SOURCE_META[key];
                      return (
                        <Area
                          key={key}
                          type="monotone"
                          dataKey={key}
                          stackId="dps"
                          stroke={meta.color}
                          strokeWidth={1.5}
                          fill={`url(#${meta.gradientId})`}
                          isAnimationActive={false}
                        />
                      );
                    })}
                  </AreaChart>
                </ResponsiveContainer>
                {(!hasDamage || !anySourceVisible) && (
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-[11px] text-slate-500 font-medium">
                    {!anySourceVisible
                      ? 'Enable a damage source above to plot DPS'
                      : 'Waiting for combat damage…'}
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between gap-1.5 mb-1">
                <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                  Top Damage Sources (DPS)
                </span>
                <span className="text-[9px] font-mono-num text-slate-500">
                  Hover bar for hits & crit %
                </span>
              </div>
              <div className="relative h-[136px] w-full min-w-0 rounded-lg bg-[#0D1119] border border-slate-800/80 pt-1 pr-2">
                {abilityBarData.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-[11px] text-slate-500 font-medium">
                    Waiting for combat damage…
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={abilityBarData}
                      layout="vertical"
                      margin={{ top: 4, right: 8, left: 4, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" horizontal={false} />
                      <XAxis
                        type="number"
                        tick={{ fill: '#64748B', fontSize: 10 }}
                        axisLine={{ stroke: '#1E293B' }}
                        tickLine={false}
                        tickFormatter={(v) => formatCompact(Number(v))}
                      />
                      <YAxis
                        type="category"
                        dataKey="name"
                        width={92}
                        tick={{ fill: '#CBD5E1', fontSize: 10 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        content={<AbilityBreakdownTooltip />}
                        cursor={{ fill: 'rgba(148, 163, 184, 0.08)' }}
                      />
                      <Bar dataKey="dps" radius={[0, 4, 4, 0]} maxBarSize={16} isAnimationActive={false}>
                        {abilityBarData.map((entry) => (
                          <Cell key={entry.fullName} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </>
          )}
        </div>

        {/* Category Share Sidebar */}
        <div className="rounded-lg bg-[#0D1119] border border-slate-800/80 p-2 flex flex-col justify-between gap-1.5 min-w-0">
          <div className="space-y-1.5">
            {DPS_SOURCE_ORDER.map((key) => {
              const meta = DPS_SOURCE_META[key];
              const dmg = snapshot.totals[key];
              const srcDps = snapshot.sourceDps[key];
              const pct = snapshot.totalDamage > 0 ? (dmg / snapshot.totalDamage) * 100 : 0;
              const active = visibleSources[key];
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => toggleSource(key)}
                  className={`w-full text-left group transition-opacity ${
                    active ? (dmg > 0 ? 'opacity-100' : 'opacity-55') : 'opacity-30'
                  }`}
                  title={`${meta.label}: ${formatCompact(dmg)} total (${pct.toFixed(1)}%) · Click to toggle on chart`}
                >
                  <div className="flex items-center justify-between gap-1.5 text-[10px] mb-0.5">
                    <span className="flex items-center gap-1.5 min-w-0 font-semibold text-slate-200">
                      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${meta.dotClass}`} />
                      <span className="truncate">{meta.label}</span>
                    </span>
                    <span className="font-mono-num text-[9px] text-slate-300 shrink-0">
                      <span className={`font-bold ${dmg > 0 ? meta.textClass : 'text-slate-500'}`}>
                        {formatCompact(srcDps)}/s
                      </span>
                      <span className="text-slate-500 ml-1">{Math.round(pct)}%</span>
                    </span>
                  </div>
                  <svg
                    viewBox="0 0 100 4"
                    preserveAspectRatio="none"
                    className="w-full h-1 rounded-full bg-slate-800/90 overflow-hidden block"
                    aria-hidden="true"
                  >
                    <rect
                      x="0"
                      y="0"
                      width={Math.max(pct > 0 ? 1.5 : 0, Math.min(100, pct))}
                      height="4"
                      rx="2"
                      fill={meta.color}
                    />
                  </svg>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-800 text-[9px] font-mono-num text-slate-400">
            <span>
              Hits <strong className="text-slate-200">{snapshot.totalHits}</strong>
            </span>
            <span>
              Taken <strong className="text-rose-300">{formatCompact(snapshot.damageTaken)}</strong>
              <span className="text-slate-500"> ({formatCompact(dtps)}/s)</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
