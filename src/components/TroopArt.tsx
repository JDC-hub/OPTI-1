import React from 'react';
import { RaidFactionId, TroopUnitId } from '../types/game';
import { TROOP_UNITS } from '../data/troopData';
import { FactionLogo, raidFactionToGameFaction } from './FactionLogo';

export const UnitLogo: React.FC<{
  unitId: TroopUnitId;
  size?: number;
  count?: number;
  showTier?: boolean;
}> = ({ unitId, size = 34, count, showTier = true }) => {
  const def = TROOP_UNITS[unitId];

  return (
    <div
      className="relative inline-flex items-center justify-center rounded-xl border-2 shrink-0 select-none"
      style={{
        width: size,
        height: size,
        backgroundColor: def.badgeBg,
        borderColor: def.accentHex,
      }}
      title={`T${def.tier} ${def.name} (${def.power} PWR)`}
    >
      <svg
        width={Math.round(size * 0.72)}
        height={Math.round(size * 0.72)}
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        className="pixelated"
      >
        {unitId === 'swordsman' && (
          <>
            <rect x="3" y="4" width="6" height="8" fill="#B91C1C" />
            <rect x="4" y="5" width="4" height="6" fill="#EF4444" />
            <rect x="5" y="6" width="2" height="4" fill="#FDE047" />
            <rect x="11" y="2" width="2" height="8" fill="#E2E8F0" />
            <rect x="9" y="9" width="5" height="2" fill="#F59E0B" />
            <rect x="11" y="11" width="2" height="3" fill="#78350F" />
          </>
        )}
        {unitId === 'ranger' && (
          <>
            <rect x="4" y="2" width="2" height="12" fill="#92400E" />
            <rect x="6" y="2" width="3" height="2" fill="#B45309" />
            <rect x="6" y="12" width="3" height="2" fill="#B45309" />
            <rect x="8" y="4" width="1" height="8" fill="#CBD5E1" />
            <rect x="4" y="7" width="9" height="2" fill="#22C55E" />
            <rect x="12" y="6" width="2" height="4" fill="#E2E8F0" />
          </>
        )}
        {unitId === 'mage' && (
          <>
            <rect x="7" y="5" width="2" height="9" fill="#92400E" />
            <rect x="5" y="2" width="6" height="5" fill="#0EA5E9" />
            <rect x="6" y="3" width="4" height="3" fill="#7DD3FC" />
            <rect x="7" y="1" width="2" height="2" fill="#E0F2FE" />
            <rect x="3" y="5" width="2" height="2" fill="#38BDF8" />
            <rect x="11" y="5" width="2" height="2" fill="#38BDF8" />
          </>
        )}
        {unitId === 'cavalry' && (
          <>
            <rect x="3" y="6" width="8" height="5" fill="#D97706" />
            <rect x="10" y="3" width="3" height="5" fill="#F59E0B" />
            <rect x="12" y="4" width="2" height="2" fill="#FEF08A" />
            <rect x="4" y="11" width="2" height="3" fill="#92400E" />
            <rect x="9" y="11" width="2" height="3" fill="#92400E" />
            <rect x="2" y="3" width="12" height="1" fill="#E2E8F0" />
          </>
        )}
        {unitId === 'assassin' && (
          <>
            <rect x="3" y="10" width="3" height="3" fill="#7E22CE" />
            <rect x="5" y="8" width="3" height="3" fill="#A855F7" />
            <rect x="7" y="5" width="3" height="4" fill="#E2E8F0" />
            <rect x="10" y="3" width="3" height="3" fill="#F8FAFC" />
            <rect x="4" y="3" width="4" height="3" fill="#581C87" />
            <rect x="10" y="10" width="3" height="3" fill="#C084FC" />
          </>
        )}
      </svg>

      {showTier && (
        <span
          className="absolute -top-1.5 -left-1.5 px-1 py-0 rounded bg-[#0B0E14] border text-[8px] font-extrabold font-mono-num leading-tight"
          style={{ borderColor: def.accentHex, color: def.accentHex }}
        >
          T{def.tier}
        </span>
      )}

      {typeof count === 'number' && (
        <span className="absolute -bottom-1.5 -right-1.5 px-1 rounded bg-[#0B0E14] border border-slate-600 text-[9px] font-extrabold font-mono-num text-white leading-tight">
          {count}
        </span>
      )}
    </div>
  );
};

export const FactionThreatLogo: React.FC<{
  factionId: RaidFactionId;
  size?: number;
}> = ({ factionId, size = 30 }) => {
  return <FactionLogo factionId={raidFactionToGameFaction(factionId)} size={size} />;
};

