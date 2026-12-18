import React from 'react';
import { ContractSealId, RaidFactionId } from '../types/game';

export type GameFactionId =
  | 'bandits'
  | 'mercenaries'
  | 'darkness'
  | 'chaos'
  | 'corsairs'
  | 'frostbound'
  | 'cathedral'
  | 'wilds'
  | 'terravora'
  | 'vanguard';

export interface FactionMeta {
  id: GameFactionId;
  name: string;
  shortName: string;
  subtitle: string;
  accentHex: string;
  bgHex: string;
  badgeClass: string;
  isHumanFaction?: boolean;
}

export const FACTION_META: Record<GameFactionId, FactionMeta> = {
  bandits: {
    id: 'bandits',
    name: 'Redhand Bandits',
    shortName: 'Bandits',
    subtitle: 'Human Brigands & Redhand Warbands',
    accentHex: '#F97316',
    bgHex: '#1C100B',
    badgeClass: 'bg-orange-950/80 text-orange-200 border-orange-500/50',
    isHumanFaction: true,
  },
  mercenaries: {
    id: 'mercenaries',
    name: 'Mercenary Guilds',
    shortName: 'Mercenaries',
    subtitle: 'Human Copper Seal Bounty Hunters',
    accentHex: '#F59E0B',
    bgHex: '#1A1409',
    badgeClass: 'bg-amber-950/80 text-amber-200 border-amber-400/50',
    isHumanFaction: true,
  },
  darkness: {
    id: 'darkness',
    name: 'Darkness Legion',
    shortName: 'Darkness',
    subtitle: 'Demon King’s Eclipse & Warlords',
    accentHex: '#F43F5E',
    bgHex: '#1A0B12',
    badgeClass: 'bg-rose-950/80 text-rose-200 border-rose-500/50',
  },
  chaos: {
    id: 'chaos',
    name: 'Chaos Order',
    shortName: 'Chaos',
    subtitle: 'Chaos Gods, Rift Envoys & Void Cults',
    accentHex: '#C084FC',
    bgHex: '#160B24',
    badgeClass: 'bg-purple-950/80 text-purple-200 border-fuchsia-500/50',
  },
  corsairs: {
    id: 'corsairs',
    name: 'Corsair Armada',
    shortName: 'Corsairs',
    subtitle: 'Black-Sail Privateers & Sea Raiders',
    accentHex: '#10B981',
    bgHex: '#0A1A15',
    badgeClass: 'bg-emerald-950/80 text-emerald-200 border-emerald-500/50',
  },
  frostbound: {
    id: 'frostbound',
    name: 'Frostbound Spire',
    shortName: 'Frostbound',
    subtitle: 'Valkor’s Rime Legion & Ice Warbands',
    accentHex: '#38BDF8',
    bgHex: '#0B1726',
    badgeClass: 'bg-sky-950/80 text-sky-200 border-sky-400/50',
  },
  cathedral: {
    id: 'cathedral',
    name: 'Glass-Tide Sanctum',
    shortName: 'Cathedral',
    subtitle: 'Sunken Choir & Abyssal Prelates',
    accentHex: '#818CF8',
    bgHex: '#10122A',
    badgeClass: 'bg-indigo-950/80 text-indigo-200 border-indigo-400/50',
  },
  wilds: {
    id: 'wilds',
    name: 'Pelagos Wilds',
    shortName: 'Wilds',
    subtitle: 'Blight Beasts & Material Realm Wardens',
    accentHex: '#84CC16',
    bgHex: '#111A0B',
    badgeClass: 'bg-lime-950/80 text-lime-200 border-lime-500/50',
  },
  terravora: {
    id: 'terravora',
    name: 'Sunforged',
    shortName: 'Sunforged',
    subtitle: 'Sunforged Constructs & Canyon Guardians',
    accentHex: '#D97706',
    bgHex: '#19120A',
    badgeClass: 'bg-yellow-950/80 text-amber-200 border-amber-500/50',
  },
  vanguard: {
    id: 'vanguard',
    name: 'Astralis Vanguard',
    shortName: 'Vanguard',
    subtitle: 'Allied Human Order & Town Garrisons',
    accentHex: '#B9D86A',
    bgHex: '#101816',
    badgeClass: 'bg-emerald-950/80 text-[#B9D86A] border-[#B9D86A]/50',
    isHumanFaction: true,
  },
};

export const CODEX_ENEMY_FACTIONS: GameFactionId[] = [
  'bandits',
  'mercenaries',
  'darkness',
  'chaos',
  'corsairs',
  'frostbound',
  'cathedral',
  'wilds',
  'terravora',
];

export function raidFactionToGameFaction(raidFaction: RaidFactionId): GameFactionId {
  if (raidFaction === 'chaos_control') return 'chaos';
  return raidFaction;
}

const SEAL_ACCENTS: Record<ContractSealId, string> = {
  copper_1: '#D97706',
  copper_2: '#F59E0B',
  copper_3: '#FDE047',
};

export const FactionLogo: React.FC<{
  factionId: GameFactionId;
  size?: number;
  sealId?: ContractSealId;
  framed?: boolean;
}> = ({ factionId, size = 28, sealId, framed = true }) => {
  const meta = FACTION_META[factionId];
  const borderHex = factionId === 'mercenaries' && sealId ? SEAL_ACCENTS[sealId] : meta.accentHex;
  const svgSize = framed ? Math.round(size * 0.72) : size;

  const glyph = (
    <svg
      width={svgSize}
      height={svgSize}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className="pixelated shrink-0"
      aria-hidden="true"
    >
      {/* HUMAN BANDITS: Crossed Notched Blades & Redhand War-Mask */}
      {factionId === 'bandits' && (
        <>
          {/* Crossed cutlass blades */}
          <rect x="2" y="2" width="2" height="2" fill="#E2E8F0" />
          <rect x="3" y="4" width="2" height="2" fill="#CBD5E1" />
          <rect x="12" y="2" width="2" height="2" fill="#E2E8F0" />
          <rect x="11" y="4" width="2" height="2" fill="#CBD5E1" />
          <rect x="2" y="11" width="3" height="2" fill="#78350F" />
          <rect x="11" y="11" width="3" height="2" fill="#78350F" />
          {/* Crimson Bandit Bandana / Handprint Shield */}
          <rect x="4" y="4" width="8" height="8" fill="#DC2626" />
          <rect x="5" y="5" width="6" height="5" fill="#F97316" />
          {/* Fierce eyes / mask slits */}
          <rect x="5" y="6" width="2" height="2" fill="#0B0E14" />
          <rect x="9" y="6" width="2" height="2" fill="#0B0E14" />
          <rect x="6" y="10" width="4" height="2" fill="#FED7AA" />
          <rect x="7" y="12" width="2" height="2" fill="#9A3412" />
        </>
      )}

      {/* HUMAN MERCENARIES: Copper Seal Coin + Twin Guild Daggers */}
      {factionId === 'mercenaries' && (
        <>
          {/* Coin / Hexagonal Copper Seal */}
          <rect x="4" y="2" width="8" height="12" fill={borderHex} />
          <rect x="2" y="4" width="12" height="8" fill={borderHex} />
          <rect x="4" y="4" width="8" height="8" fill="#451A03" />
          {/* Twin Crossed Blades */}
          <rect x="5" y="5" width="2" height="2" fill="#F8FAFC" />
          <rect x="9" y="5" width="2" height="2" fill="#F8FAFC" />
          <rect x="7" y="6" width="2" height="4" fill="#E2E8F0" />
          <rect x="5" y="9" width="6" height="1" fill="#FDE047" />
          <rect x="7" y="10" width="2" height="2" fill="#FDE047" />
          {/* Seal Rank Pips */}
          {sealId === 'copper_2' && <rect x="6" y="3" width="4" height="1" fill="#FEF08A" />}
          {sealId === 'copper_3' && (
            <>
              <rect x="5" y="2" width="6" height="1" fill="#FEF08A" />
              <rect x="7" y="1" width="2" height="1" fill="#FFFFFF" />
            </>
          )}
        </>
      )}

      {/* DARKNESS LEGION: Horned Demon Crown & Glowing Eyes */}
      {factionId === 'darkness' && (
        <>
          <rect x="2" y="1" width="2" height="4" fill="#F43F5E" />
          <rect x="12" y="1" width="2" height="4" fill="#F43F5E" />
          <rect x="4" y="3" width="8" height="8" fill="#9F1239" />
          <rect x="3" y="5" width="10" height="5" fill="#BE123C" />
          <rect x="5" y="6" width="2" height="2" fill="#FEF08A" />
          <rect x="9" y="6" width="2" height="2" fill="#FEF08A" />
          <rect x="6" y="9" width="4" height="2" fill="#0B0E14" />
          <rect x="5" y="11" width="2" height="3" fill="#F43F5E" />
          <rect x="9" y="11" width="2" height="3" fill="#F43F5E" />
        </>
      )}

      {/* CHAOS ORDER: 8-Point Rift Star & Eclipsed Eye */}
      {factionId === 'chaos' && (
        <>
          <rect x="7" y="1" width="2" height="14" fill="#C084FC" />
          <rect x="1" y="7" width="14" height="2" fill="#C084FC" />
          <rect x="3" y="3" width="2" height="2" fill="#E879F9" />
          <rect x="11" y="3" width="2" height="2" fill="#E879F9" />
          <rect x="3" y="11" width="2" height="2" fill="#E879F9" />
          <rect x="11" y="11" width="2" height="2" fill="#E879F9" />
          <rect x="4" y="4" width="8" height="8" fill="#581C87" />
          <rect x="6" y="6" width="4" height="4" fill="#F472B6" />
          <rect x="7" y="7" width="2" height="2" fill="#0B0E14" />
        </>
      )}

      {/* CORSAIR ARMADA: Buccaneer Skull & Crossed Sabers */}
      {factionId === 'corsairs' && (
        <>
          <rect x="4" y="2" width="8" height="2" fill="#047857" />
          <rect x="4" y="4" width="8" height="5" fill="#10B981" />
          <rect x="5" y="5" width="2" height="2" fill="#0B0E14" />
          <rect x="9" y="5" width="2" height="2" fill="#0B0E14" />
          <rect x="6" y="8" width="4" height="2" fill="#A7F3D0" />
          <rect x="2" y="10" width="12" height="2" fill="#E2E8F0" />
          <rect x="4" y="12" width="2" height="2" fill="#34D399" />
          <rect x="10" y="12" width="2" height="2" fill="#34D399" />
        </>
      )}

      {/* FROSTBOUND SPIRE: Glacial Crystal Crown */}
      {factionId === 'frostbound' && (
        <>
          <rect x="7" y="1" width="2" height="14" fill="#7DD3FC" />
          <rect x="3" y="4" width="10" height="2" fill="#38BDF8" />
          <rect x="3" y="10" width="10" height="2" fill="#38BDF8" />
          <rect x="5" y="6" width="6" height="4" fill="#E0F2FE" />
          <rect x="7" y="7" width="2" height="2" fill="#0284C7" />
        </>
      )}

      {/* GLASS-TIDE SANCTUM (CATHEDRAL): Stained-Glass Choir Mitre & Chalice */}
      {factionId === 'cathedral' && (
        <>
          <rect x="7" y="1" width="2" height="3" fill="#FDE047" />
          <rect x="5" y="4" width="6" height="2" fill="#FBBF24" />
          <rect x="3" y="6" width="10" height="7" fill="#312E81" />
          <rect x="5" y="7" width="6" height="5" fill="#818CF8" />
          <rect x="7" y="8" width="2" height="3" fill="#38BDF8" />
          <rect x="4" y="13" width="8" height="2" fill="#FBBF24" />
        </>
      )}

      {/* PELAGOS WILDS: Horned Beast Skull & Blight Fang */}
      {factionId === 'wilds' && (
        <>
          <rect x="2" y="2" width="2" height="4" fill="#A3E635" />
          <rect x="12" y="2" width="2" height="4" fill="#A3E635" />
          <rect x="4" y="4" width="8" height="7" fill="#4D7C0F" />
          <rect x="5" y="5" width="6" height="5" fill="#84CC16" />
          <rect x="5" y="6" width="2" height="2" fill="#0B0E14" />
          <rect x="9" y="6" width="2" height="2" fill="#0B0E14" />
          <rect x="5" y="11" width="2" height="3" fill="#ECFCCB" />
          <rect x="9" y="11" width="2" height="3" fill="#ECFCCB" />
        </>
      )}

      {/* TERRAVORA BASTION: Tectonic Monolith Gate & Sunstone Diamond */}
      {factionId === 'terravora' && (
        <>
          <rect x="3" y="2" width="10" height="12" fill="#78350F" />
          <rect x="2" y="4" width="12" height="8" fill="#B45309" />
          <rect x="5" y="4" width="6" height="8" fill="#1C1917" />
          <rect x="7" y="5" width="2" height="6" fill="#FBBF24" />
          <rect x="6" y="7" width="4" height="2" fill="#FDE047" />
        </>
      )}

      {/* ASTRALIS VANGUARD: Allied Human Radiant Shield */}
      {factionId === 'vanguard' && (
        <>
          <rect x="3" y="2" width="10" height="9" fill="#1E293B" />
          <rect x="4" y="3" width="8" height="7" fill="#38BDF8" />
          <rect x="5" y="11" width="6" height="2" fill="#0284C7" />
          <rect x="7" y="13" width="2" height="2" fill="#0284C7" />
          <rect x="7" y="4" width="2" height="6" fill="#B9D86A" />
          <rect x="5" y="6" width="6" height="2" fill="#FEF08A" />
        </>
      )}
    </svg>
  );

  if (!framed) {
    return glyph;
  }

  return (
    <div
      className="inline-flex items-center justify-center rounded-lg border-2 shrink-0 select-none"
      style={{
        width: size,
        height: size,
        backgroundColor: meta.bgHex,
        borderColor: borderHex,
      }}
      title={`${meta.name} — ${meta.subtitle}`}
    >
      {glyph}
    </div>
  );
};
