import React from 'react';
import { formatCompact } from '../utils/format';

export type PowerReadiness = 'ready' | 'close' | 'risk';

export function getPowerReadiness(heroPower: number, recommendedPower: number): PowerReadiness {
  if (recommendedPower <= 0 || heroPower >= recommendedPower) return 'ready';
  if (heroPower >= recommendedPower * 0.75) return 'close';
  return 'risk';
}

export function getPowerReadinessClass(heroPower: number, recommendedPower: number): string {
  const status = getPowerReadiness(heroPower, recommendedPower);
  if (status === 'ready') return 'text-emerald-400';
  if (status === 'close') return 'text-amber-300';
  return 'text-rose-400';
}

export function getLevelReadinessClass(heroLevel: number, enemyLevel: number): string {
  if (heroLevel >= enemyLevel) return 'text-emerald-300 border-emerald-500/45 bg-emerald-950/60';
  if (heroLevel >= enemyLevel - 3) return 'text-amber-200 border-amber-500/45 bg-amber-950/60';
  return 'text-rose-300 border-rose-500/45 bg-rose-950/65';
}

export const SwordStaffCrestIcon: React.FC<{
  size?: number;
  className?: string;
}> = ({ size = 14, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`pixelated shrink-0 inline-block ${className}`}
    aria-hidden="true"
  >
    {/* Crossed Arcane Staff (bottom-right to top-left) */}
    <rect x="2" y="2" width="2" height="2" fill="#38BDF8" />
    <rect x="3" y="3" width="2" height="2" fill="#E0F2FE" />
    <rect x="1" y="3" width="1" height="2" fill="#7DD3FC" />
    <rect x="3" y="1" width="2" height="1" fill="#7DD3FC" />
    <rect x="5" y="5" width="2" height="2" fill="#92400E" />
    <rect x="7" y="7" width="2" height="2" fill="#B45309" />
    <rect x="9" y="9" width="2" height="2" fill="#92400E" />
    <rect x="11" y="11" width="2" height="2" fill="#78350F" />
    <rect x="13" y="13" width="2" height="2" fill="#FBBF24" />

    {/* Crossed Blade (bottom-left to top-right) */}
    <rect x="12" y="2" width="2" height="2" fill="#F8FAFC" />
    <rect x="13" y="1" width="2" height="2" fill="#E2E8F0" />
    <rect x="10" y="4" width="2" height="2" fill="#CBD5E1" />
    <rect x="8" y="6" width="2" height="2" fill="#F8FAFC" />
    <rect x="6" y="8" width="2" height="2" fill="#94A3B8" />
    {/* Golden Crossguard & Pommel */}
    <rect x="3" y="9" width="2" height="2" fill="#FBBF24" />
    <rect x="5" y="11" width="2" height="2" fill="#F59E0B" />
    <rect x="4" y="10" width="2" height="2" fill="#FDE047" />
    <rect x="2" y="12" width="2" height="2" fill="#92400E" />
    <rect x="1" y="13" width="2" height="2" fill="#FBBF24" />
  </svg>
);

interface PowerBadgeProps {
  power: number;
  heroPower?: number;
  prefix?: string;
  compact?: boolean;
  iconSize?: number;
  className?: string;
  label?: string;
  onClick?: () => void;
}

export const PowerBadge: React.FC<PowerBadgeProps> = ({
  power,
  heroPower,
  prefix,
  compact = true,
  iconSize = 13,
  className = '',
  label = 'Power',
  onClick,
}) => {
  const colorClass =
    heroPower !== undefined ? getPowerReadinessClass(heroPower, power) : 'text-amber-300';
  const formatted = compact ? formatCompact(power) : power.toLocaleString();
  const statusText =
    heroPower !== undefined
      ? getPowerReadiness(heroPower, power) === 'ready'
        ? 'Ready'
        : getPowerReadiness(heroPower, power) === 'close'
        ? 'Winnable (75–99%)'
        : 'Underpowered (High Risk)'
      : '';

  const titleText = statusText
    ? `${label}: ${power.toLocaleString()} · ${statusText}`
    : onClick
    ? `${label}: ${power.toLocaleString()} · Click for Power Breakdown`
    : `${label}: ${power.toLocaleString()}`;

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        title={titleText}
        className={`inline-flex items-center gap-1 font-mono-num font-bold ${colorClass} px-1.5 py-0.5 rounded-lg bg-[#0B0E14]/75 border border-amber-400/35 hover:border-amber-300 hover:bg-[#141A26] active:scale-[0.98] transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${className}`}
      >
        <SwordStaffCrestIcon size={iconSize} />
        <span>
          {prefix ? `${prefix} ` : ''}
          {formatted}
        </span>
        <span className="text-[9px] font-sans font-extrabold text-amber-200/80 pl-0.5">
          ▾
        </span>
      </button>
    );
  }

  return (
    <span
      title={titleText}
      className={`inline-flex items-center gap-1 font-mono-num font-bold ${colorClass} ${className}`}
    >
      <SwordStaffCrestIcon size={iconSize} />
      <span>
        {prefix ? `${prefix} ` : ''}
        {formatted}
      </span>
    </span>
  );
};
