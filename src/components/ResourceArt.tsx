import React, { useId } from 'react';
import { emitResourcePopup } from '../utils/resourcePopup';

export type ResourceKind =
  | 'gold'
  | 'wood'
  | 'stone'
  | 'starShards'
  | 'prayerSeals'
  | 'specialPrayerSeals'
  | 'skillEssence'
  | 'ore'
  | 'refinedOre'
  | 'astralOre'
  | 'seaGlass'
  | 'coralAmber'
  | 'abyssalPearl'
  | 'ochreShard'
  | 'ironrootAmber'
  | 'slagQuartz'
  | 'basaltCore'
  | 'sunforgeRelic'
  | 'spiritDew'
  | 'soulFruit'
  | 'emberRoot'
  | 'tideKelp'
  | 'iceDew'
  | 'lockstone'
  | 'rerollCrystal'
  | 'fortuneKeys'
  | 'relicDust'
  | 'abyssalPrism'
  | 'energy';

export type OreKind = 'ore' | 'refinedOre' | 'astralOre';

export const RESOURCE_META: Record<
  ResourceKind,
  {
    label: string;
    shortLabel: string;
    accentClass: string;
    ringHex: string;
    bgTop: string;
    bgBot: string;
  }
> = {
  gold: {
    label: 'Gold',
    shortLabel: 'Gold',
    accentClass: 'text-amber-300',
    ringHex: '#FBBF24',
    bgTop: '#451A03',
    bgBot: '#1A120B',
  },
  wood: {
    label: 'Timber Wood',
    shortLabel: 'Wood',
    accentClass: 'text-amber-400',
    ringHex: '#B45309',
    bgTop: '#451A03',
    bgBot: '#181008',
  },
  stone: {
    label: 'Quarry Stone',
    shortLabel: 'Stone',
    accentClass: 'text-slate-300',
    ringHex: '#94A3B8',
    bgTop: '#334155',
    bgBot: '#0F172A',
  },
  starShards: {
    label: 'Star Shards',
    shortLabel: 'Shards',
    accentClass: 'text-orange-300',
    ringHex: '#FB923C',
    bgTop: '#431407',
    bgBot: '#180F0B',
  },
  prayerSeals: {
    label: 'Prayer Seals',
    shortLabel: 'Seals',
    accentClass: 'text-sky-300',
    ringHex: '#38BDF8',
    bgTop: '#0C4A6E',
    bgBot: '#091529',
  },
  specialPrayerSeals: {
    label: 'Special Seals',
    shortLabel: 'Sp. Seals',
    accentClass: 'text-rose-300',
    ringHex: '#F43F5E',
    bgTop: '#881337',
    bgBot: '#1F0712',
  },
  skillEssence: {
    label: 'Skill Essence',
    shortLabel: 'Essence',
    accentClass: 'text-emerald-300',
    ringHex: '#34D399',
    bgTop: '#064E3B',
    bgBot: '#071B17',
  },
  ore: {
    label: 'Ore',
    shortLabel: 'Ore',
    accentClass: 'text-amber-200',
    ringHex: '#D97706',
    bgTop: '#332419',
    bgBot: '#141316',
  },
  refinedOre: {
    label: 'Refined Ore',
    shortLabel: 'Refined',
    accentClass: 'text-sky-300',
    ringHex: '#38BDF8',
    bgTop: '#172554',
    bgBot: '#0B1324',
  },
  astralOre: {
    label: 'Astral Ore',
    shortLabel: 'Astral',
    accentClass: 'text-purple-300',
    ringHex: '#C084FC',
    bgTop: '#3B0764',
    bgBot: '#120820',
  },
  seaGlass: {
    label: 'Sea-Glass Shard',
    shortLabel: 'Sea-Glass',
    accentClass: 'text-cyan-300',
    ringHex: '#22D3EE',
    bgTop: '#164E63',
    bgBot: '#081B26',
  },
  coralAmber: {
    label: 'Tide-Heart Amber',
    shortLabel: 'Amber',
    accentClass: 'text-amber-300',
    ringHex: '#F59E0B',
    bgTop: '#78350F',
    bgBot: '#1E1106',
  },
  abyssalPearl: {
    label: 'Abyssal Pearl',
    shortLabel: 'Pearl',
    accentClass: 'text-fuchsia-300',
    ringHex: '#E879F9',
    bgTop: '#701A75',
    bgBot: '#1B0721',
  },
  ochreShard: {
    label: 'Ochre Sun-Shard',
    shortLabel: 'Ochre Shard',
    accentClass: 'text-amber-300',
    ringHex: '#F59E0B',
    bgTop: '#78350F',
    bgBot: '#1C1107',
  },
  ironrootAmber: {
    label: 'Ironroot Amber',
    shortLabel: 'Iron Amber',
    accentClass: 'text-orange-300',
    ringHex: '#EA580C',
    bgTop: '#7C2D12',
    bgBot: '#1A0D07',
  },
  slagQuartz: {
    label: 'Slag-Heart Quartz',
    shortLabel: 'Slag Quartz',
    accentClass: 'text-emerald-300',
    ringHex: '#10B981',
    bgTop: '#064E3B',
    bgBot: '#061B16',
  },
  basaltCore: {
    label: 'Basalt Void-Core',
    shortLabel: 'Basalt Core',
    accentClass: 'text-violet-300',
    ringHex: '#8B5CF6',
    bgTop: '#4C1D95',
    bgBot: '#120826',
  },
  sunforgeRelic: {
    label: 'Sunforge Crown Relic',
    shortLabel: 'Sun Relic',
    accentClass: 'text-yellow-300',
    ringHex: '#FACC15',
    bgTop: '#854D0E',
    bgBot: '#1F1304',
  },
  spiritDew: {
    label: 'Spirit Dew',
    shortLabel: 'Dew',
    accentClass: 'text-teal-300',
    ringHex: '#2DD4BF',
    bgTop: '#134E4A',
    bgBot: '#071B1A',
  },
  soulFruit: {
    label: 'Soul Fruit',
    shortLabel: 'Fruit',
    accentClass: 'text-rose-300',
    ringHex: '#FB7185',
    bgTop: '#881337',
    bgBot: '#1F0812',
  },
  emberRoot: {
    label: 'Ember Root',
    shortLabel: 'Ember Root',
    accentClass: 'text-orange-300',
    ringHex: '#FB923C',
    bgTop: '#7C2D12',
    bgBot: '#1B0D07',
  },
  tideKelp: {
    label: 'Tide Kelp',
    shortLabel: 'Tide Kelp',
    accentClass: 'text-emerald-300',
    ringHex: '#10B981',
    bgTop: '#065F46',
    bgBot: '#061A16',
  },
  iceDew: {
    label: 'Ice Dew',
    shortLabel: 'Ice Dew',
    accentClass: 'text-cyan-200',
    ringHex: '#67E8F9',
    bgTop: '#155E75',
    bgBot: '#081B26',
  },
  lockstone: {
    label: 'Aether Lockstone',
    shortLabel: 'Lockstone',
    accentClass: 'text-fuchsia-300',
    ringHex: '#D946EF',
    bgTop: '#4A044E',
    bgBot: '#150821',
  },
  rerollCrystal: {
    label: 'Reroll Crystal',
    shortLabel: 'Crystal',
    accentClass: 'text-cyan-300',
    ringHex: '#22D3EE',
    bgTop: '#164E63',
    bgBot: '#081B26',
  },
  fortuneKeys: {
    label: 'Fortune Key',
    shortLabel: 'Keys',
    accentClass: 'text-amber-300',
    ringHex: '#F59E0B',
    bgTop: '#78350F',
    bgBot: '#1C1107',
  },
  abyssalPrism: {
    label: 'Abyssal Prism',
    shortLabel: 'Prism',
    accentClass: 'text-fuchsia-300',
    ringHex: '#EC4899',
    bgTop: '#701A75',
    bgBot: '#170624',
  },
  relicDust: {
    label: 'Relic Dust',
    shortLabel: 'Dust',
    accentClass: 'text-amber-200',
    ringHex: '#FBBF24',
    bgTop: '#78350F',
    bgBot: '#1F1407',
  },
  energy: {
    label: 'Energy',
    shortLabel: 'Energy',
    accentClass: 'text-yellow-300',
    ringHex: '#FACC15',
    bgTop: '#422006',
    bgBot: '#17120A',
  },
};

const INK = '#0B0E14';

interface PxProps {
  x: number;
  y: number;
  w?: number;
  h?: number;
  f: string;
}

const Px: React.FC<PxProps> = ({ x, y, w = 1, h = 1, f }) => (
  <rect x={x} y={y} width={w} height={h} fill={f} />
);

/**
 * Crisp 24x24 pixel-art sprite for every resource in Sword X Staff.
 */
export const ResourceSprite: React.FC<{
  kind: ResourceKind;
  size?: number;
  className?: string;
  interactive?: boolean;
}> = ({ kind, size = 18, className = '', interactive = true }) => {
  const handleClick = interactive
    ? (e: React.MouseEvent<SVGSVGElement>) => {
        if ((e.currentTarget as Element).closest('button')) return;
        e.stopPropagation();
        emitResourcePopup(kind);
      }
    : undefined;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      shapeRendering="crispEdges"
      onClick={handleClick}
      className={`pixelated shrink-0 select-none ${
        interactive ? 'cursor-pointer hover:brightness-115' : ''
      } ${className}`}
      aria-hidden={!interactive}
    >
      {kind === 'gold' && (
        <g>
          {/* Back coin */}
          <Px x={8} y={3} w={8} h={1} f={INK} />
          <Px x={6} y={4} w={12} h={1} f={INK} />
          <Px x={5} y={5} w={14} h={9} f={INK} />
          <Px x={6} y={14} w={12} h={1} f={INK} />
          <Px x={8} y={4} w={8} h={1} f="#FEF08A" />
          <Px x={6} y={5} w={12} h={8} f="#FACC15" />
          <Px x={7} y={6} w={10} h={6} f="#EAB308" />
          <Px x={8} y={6} w={3} h={2} f="#FEF9C3" />
          {/* Front overlapping coin */}
          <Px x={5} y={9} w={8} h={1} f={INK} />
          <Px x={3} y={10} w={12} h={1} f={INK} />
          <Px x={2} y={11} w={14} h={8} f={INK} />
          <Px x={3} y={19} w={12} h={1} f={INK} />
          <Px x={5} y={20} w={8} h={1} f={INK} />
          <Px x={5} y={10} w={8} h={1} f="#FEF9C3" />
          <Px x={3} y={11} w={12} h={8} f="#FACC15" />
          <Px x={4} y={12} w={10} h={6} f="#D97706" />
          <Px x={5} y={13} w={8} h={4} f="#FACC15" />
          <Px x={8} y={13} w={2} h={4} f="#FEF08A" />
          <Px x={15} y={15} w={3} h={2} f="#B45309" />
          <Px x={15} y={13} w={4} h={2} f="#F59E0B" />
        </g>
      )}

      {kind === 'ore' && (
        <g>
          {/* Jagged dark stone outline */}
          <Px x={8} y={3} w={6} h={1} f={INK} />
          <Px x={6} y={4} w={11} h={2} f={INK} />
          <Px x={4} y={6} w={15} h={4} f={INK} />
          <Px x={3} y={10} w={18} h={7} f={INK} />
          <Px x={5} y={17} w={14} h={3} f={INK} />
          <Px x={7} y={20} w={10} h={1} f={INK} />
          {/* Raw rock facets */}
          <Px x={8} y={4} w={6} h={2} f="#94A3B8" />
          <Px x={6} y={6} w={11} h={4} f="#64748B" />
          <Px x={4} y={10} w={15} h={6} f="#475569" />
          <Px x={6} y={16} w={12} h={3} f="#334155" />
          <Px x={7} y={5} w={4} h={3} f="#CBD5E1" />
          {/* Raw copper/amber ore veins */}
          <Px x={10} y={8} w={4} h={3} f="#D97706" />
          <Px x={11} y={9} w={2} h={2} f="#FBBF24" />
          <Px x={6} y={12} w={4} h={3} f="#B45309" />
          <Px x={7} y={12} w={2} h={2} f="#FDE68A" />
          <Px x={14} y={13} w={4} h={3} f="#D97706" />
          <Px x={15} y={13} w={2} h={2} f="#FBBF24" />
          <Px x={11} y={16} w={2} h={2} f="#F59E0B" />
        </g>
      )}

      {kind === 'refinedOre' && (
        <g>
          {/* Back ingot shadow bar */}
          <Px x={7} y={4} w={11} h={1} f={INK} />
          <Px x={5} y={5} w={15} h={6} f={INK} />
          <Px x={7} y={5} w={10} h={2} f="#BAE6FD" />
          <Px x={6} y={7} w={12} h={3} f="#0284C7" />
          {/* Front forged mithril ingot */}
          <Px x={6} y={9} w={11} h={1} f={INK} />
          <Px x={4} y={10} w={15} h={2} f={INK} />
          <Px x={2} y={12} w={19} h={6} f={INK} />
          <Px x={4} y={18} w={15} h={2} f={INK} />
          {/* Top specular face */}
          <Px x={6} y={10} w={11} h={2} f="#E0F2FE" />
          <Px x={7} y={11} w={5} h={1} f="#FFFFFF" />
          {/* Beveled front face */}
          <Px x={4} y={12} w={14} h={4} f="#38BDF8" />
          <Px x={5} y={13} w={7} h={2} f="#7DD3FC" />
          {/* Right shade face */}
          <Px x={16} y={12} w={3} h={6} f="#0369A1" />
          {/* Bottom edge */}
          <Px x={4} y={16} w={14} h={2} f="#0284C7" />
          {/* Sparkle */}
          <Px x={18} y={4} w={1} h={3} f="#FEF08A" />
          <Px x={17} y={5} w={3} h={1} f="#FEF08A" />
        </g>
      )}

      {kind === 'astralOre' && (
        <g>
          {/* Floating celestial shard spires */}
          <Px x={11} y={2} w={3} h={2} f={INK} />
          <Px x={9} y={4} w={6} h={3} f={INK} />
          <Px x={5} y={6} w={14} h={11} f={INK} />
          <Px x={4} y={11} w={16} h={6} f={INK} />
          <Px x={7} y={17} w={10} h={3} f={INK} />
          <Px x={9} y={20} w={6} h={1} f={INK} />
          {/* Center tall prism */}
          <Px x={11} y={3} w={2} h={15} f="#C084FC" />
          <Px x={10} y={5} w={2} h={11} f="#E9D5FF" />
          <Px x={13} y={6} w={2} h={11} f="#9333EA" />
          {/* Left crystal */}
          <Px x={6} y={8} w={3} h={8} f="#A855F7" />
          <Px x={6} y={9} w={1} h={5} f="#F3E8FF" />
          {/* Right crystal */}
          <Px x={15} y={9} w={3} h={7} f="#7E22CE" />
          <Px x={16} y={10} w={1} h={4} f="#D8B4FE" />
          {/* Gold base veins */}
          <Px x={8} y={16} w={8} h={3} f="#581C87" />
          <Px x={10} y={14} w={3} h={3} f="#FDE047" />
          {/* Starlight motes */}
          <Px x={3} y={5} w={2} h={2} f="#FEF08A" />
          <Px x={19} y={6} w={2} h={2} f="#FEF08A" />
          <Px x={11} y={9} w={2} h={2} f="#FFFFFF" />
        </g>
      )}

      {kind === 'skillEssence' && (
        <g>
          {/* Stopper */}
          <Px x={9} y={2} w={6} h={1} f={INK} />
          <Px x={8} y={3} w={8} h={3} f={INK} />
          <Px x={10} y={3} w={4} h={2} f="#FBBF24" />
          {/* Neck */}
          <Px x={8} y={6} w={8} h={2} f={INK} />
          <Px x={10} y={6} w={4} h={2} f="#E2E8F0" />
          {/* Flask body */}
          <Px x={6} y={8} w={12} h={2} f={INK} />
          <Px x={4} y={10} w={16} h={9} f={INK} />
          <Px x={6} y={19} w={12} h={2} f={INK} />
          {/* Emerald liquid */}
          <Px x={7} y={9} w={10} h={2} f="#6EE7B7" />
          <Px x={5} y={11} w={14} h={7} f="#10B981" />
          <Px x={7} y={18} w={10} h={1} f="#047857" />
          <Px x={6} y={12} w={4} h={4} f="#A7F3D0" />
          <Px x={7} y={13} w={2} h={2} f="#FFFFFF" />
          <Px x={14} y={15} w={3} h={2} f="#059669" />
          <Px x={14} y={11} w={2} h={1} f="#D1FAE5" />
        </g>
      )}

      {kind === 'starShards' && (
        <g>
          {/* 4-point star outline */}
          <Px x={11} y={2} w={2} h={20} f={INK} />
          <Px x={2} y={11} w={20} h={2} f={INK} />
          <Px x={9} y={5} w={6} h={14} f={INK} />
          <Px x={5} y={9} w={14} h={6} f={INK} />
          <Px x={7} y={7} w={10} h={10} f={INK} />
          {/* Radiant amber-orange star */}
          <Px x={11} y={3} w={2} h={18} f="#F97316" />
          <Px x={3} y={11} w={18} h={2} f="#F97316" />
          <Px x={10} y={6} w={4} h={12} f="#FB923C" />
          <Px x={6} y={10} w={12} h={4} f="#FB923C" />
          <Px x={8} y={8} w={8} h={8} f="#FDBA74" />
          <Px x={10} y={10} w={4} h={4} f="#FFF7ED" />
          <Px x={11} y={11} w={2} h={2} f="#FFFFFF" />
        </g>
      )}

      {kind === 'prayerSeals' && (
        <g>
          {/* Ribbon tails */}
          <Px x={7} y={15} w={4} h={6} f={INK} />
          <Px x={13} y={15} w={4} h={6} f={INK} />
          <Px x={8} y={16} w={2} h={4} f="#0284C7" />
          <Px x={14} y={16} w={2} h={4} f="#0284C7" />
          {/* Wings / Seal Medallion */}
          <Px x={6} y={3} w={12} h={2} f={INK} />
          <Px x={4} y={5} w={16} h={11} f={INK} />
          <Px x={6} y={16} w={12} h={1} f={INK} />
          {/* Golden outer bezel */}
          <Px x={6} y={4} w={12} h={11} f="#FBBF24" />
          {/* Azure inner crest */}
          <Px x={7} y={5} w={10} h={9} f="#0EA5E9" />
          <Px x={8} y={6} w={8} h={7} f="#38BDF8" />
          {/* Crossed Light core */}
          <Px x={11} y={7} w={2} h={5} f="#FEF9C3" />
          <Px x={9} y={9} w={6} h={1} f="#FEF9C3" />
        </g>
      )}

      {kind === 'specialPrayerSeals' && (
        <g>
          {/* Royal Crimson Ribbon tails */}
          <Px x={7} y={15} w={4} h={6} f={INK} />
          <Px x={13} y={15} w={4} h={6} f={INK} />
          <Px x={8} y={16} w={2} h={4} f="#E11D48" />
          <Px x={14} y={16} w={2} h={4} f="#E11D48" />
          {/* Crowned Sovereign Medallion */}
          <Px x={8} y={2} w={8} h={2} f={INK} />
          <Px x={9} y={2} w={6} h={2} f="#FDE047" />
          <Px x={6} y={4} w={12} h={2} f={INK} />
          <Px x={4} y={6} w={16} h={10} f={INK} />
          <Px x={6} y={16} w={12} h={1} f={INK} />
          {/* Ornate Gold Bezel */}
          <Px x={6} y={5} w={12} h={10} f="#F59E0B" />
          {/* Crimson-Violet Inner Crest */}
          <Px x={7} y={6} w={10} h={8} f="#BE123C" />
          <Px x={8} y={7} w={8} h={6} f="#F43F5E" />
          {/* Radiant Star Core */}
          <Px x={11} y={7} w={2} h={6} f="#FEF08A" />
          <Px x={9} y={9} w={6} h={2} f="#FEF08A" />
          <Px x={11} y={9} w={2} h={2} f="#FFFFFF" />
        </g>
      )}

      {kind === 'wood' && (
        <g>
          {/* Bundled stacked oak logs */}
          <Px x={7} y={4} w={10} h={1} f={INK} />
          <Px x={5} y={5} w={14} h={5} f={INK} />
          <Px x={3} y={10} w={18} h={9} f={INK} />
          <Px x={5} y={19} w={14} h={1} f={INK} />
          {/* Top log bark + ring */}
          <Px x={7} y={5} w={10} h={4} f="#78350F" />
          <Px x={8} y={5} w={6} h={2} f="#92400E" />
          <Px x={15} y={5} w={3} h={4} f="#FDE68A" />
          <Px x={16} y={6} w={1} h={2} f="#D97706" />
          {/* Front left log */}
          <Px x={4} y={11} w={9} h={7} f="#92400E" />
          <Px x={5} y={11} w={6} h={3} f="#B45309" />
          <Px x={4} y={12} w={3} h={5} f="#FDE68A" />
          <Px x={5} y={13} w={1} h={3} f="#B45309" />
          {/* Front right log */}
          <Px x={11} y={11} w={9} h={7} f="#78350F" />
          <Px x={12} y={12} w={5} h={2} f="#92400E" />
          <Px x={17} y={12} w={3} h={5} f="#FDE68A" />
          <Px x={18} y={13} w={1} h={3} f="#D97706" />
          {/* Hemp binding strap */}
          <Px x={10} y={5} w={2} h={14} f="#F59E0B" />
          <Px x={10} y={10} w={2} h={2} f="#FEF08A" />
        </g>
      )}

      {kind === 'stone' && (
        <g>
          {/* Chiseled ashlar quarry blocks */}
          <Px x={7} y={4} w={10} h={1} f={INK} />
          <Px x={5} y={5} w={14} h={6} f={INK} />
          <Px x={3} y={11} w={18} h={9} f={INK} />
          <Px x={5} y={20} w={14} h={1} f={INK} />
          {/* Top block */}
          <Px x={7} y={5} w={10} h={2} f="#CBD5E1" />
          <Px x={6} y={7} w={12} h={3} f="#64748B" />
          <Px x={8} y={6} w={4} h={1} f="#F1F5F9" />
          {/* Bottom left block */}
          <Px x={4} y={12} w={8} h={2} f="#94A3B8" />
          <Px x={4} y={14} w={8} h={5} f="#475569" />
          <Px x={5} y={13} w={4} h={1} f="#E2E8F0" />
          {/* Bottom right block */}
          <Px x={13} y={12} w={7} h={2} f="#CBD5E1" />
          <Px x={13} y={14} w={7} h={5} f="#64748B" />
          <Px x={18} y={14} w={2} h={5} f="#334155" />
          {/* Chisel mortar seam */}
          <Px x={12} y={12} w={1} h={7} f={INK} />
        </g>
      )}

      {kind === 'seaGlass' && (
        <g>
          <Px x={10} y={3} w={4} h={1} f={INK} />
          <Px x={8} y={4} w={8} h={3} f={INK} />
          <Px x={6} y={7} w={12} h={9} f={INK} />
          <Px x={8} y={16} w={8} h={4} f={INK} />
          <Px x={10} y={20} w={4} h={1} f={INK} />
          <Px x={10} y={4} w={4} h={3} f="#A5F3FC" />
          <Px x={7} y={7} w={10} h={9} f="#22D3EE" />
          <Px x={9} y={16} w={6} h={3} f="#0891B2" />
          <Px x={8} y={8} w={3} h={5} f="#ECFEFF" />
          <Px x={13} y={10} w={3} h={5} f="#06B6D4" />
        </g>
      )}

      {kind === 'coralAmber' && (
        <g>
          <Px x={9} y={3} w={6} h={1} f={INK} />
          <Px x={7} y={4} w={10} h={3} f={INK} />
          <Px x={5} y={7} w={14} h={10} f={INK} />
          <Px x={7} y={17} w={10} h={3} f={INK} />
          <Px x={9} y={20} w={6} h={1} f={INK} />
          <Px x={9} y={4} w={6} h={3} f="#FDE68A" />
          <Px x={6} y={7} w={12} h={9} f="#F59E0B" />
          <Px x={8} y={16} w={8} h={3} f="#B45309" />
          <Px x={8} y={8} w={3} h={4} f="#FEF3C7" />
          <Px x={11} y={11} w={3} h={3} f="#EA580C" />
        </g>
      )}

      {kind === 'abyssalPearl' && (
        <g>
          <Px x={8} y={3} w={8} h={1} f={INK} />
          <Px x={6} y={4} w={12} h={2} f={INK} />
          <Px x={4} y={6} w={16} h={12} f={INK} />
          <Px x={6} y={18} w={12} h={2} f={INK} />
          <Px x={8} y={20} w={8} h={1} f={INK} />
          <Px x={8} y={4} w={8} h={2} f="#FAE8FF" />
          <Px x={5} y={6} w={14} h={11} f="#E879F9" />
          <Px x={7} y={17} w={10} h={2} f="#A21CAF" />
          <Px x={7} y={7} w={4} h={4} f="#FFFFFF" />
          <Px x={13} y={12} w={4} h={4} f="#C026D3" />
          <Px x={3} y={10} w={2} h={2} f="#FDE047" />
          <Px x={19} y={9} w={2} h={2} f="#FDE047" />
        </g>
      )}

      {kind === 'spiritDew' && (
        <g>
          {/* Glowing spirit droplet */}
          <Px x={11} y={2} w={2} h={2} f={INK} />
          <Px x={9} y={4} w={6} h={3} f={INK} />
          <Px x={7} y={7} w={10} h={4} f={INK} />
          <Px x={5} y={11} w={14} h={7} f={INK} />
          <Px x={7} y={18} w={10} h={3} f={INK} />
          <Px x={9} y={21} w={6} h={1} f={INK} />
          <Px x={11} y={3} w={2} h={2} f="#99F6E4" />
          <Px x={10} y={5} w={4} h={3} f="#5EEAD4" />
          <Px x={8} y={8} w={8} h={4} f="#2DD4BF" />
          <Px x={6} y={12} w={12} h={6} f="#14B8A6" />
          <Px x={8} y={18} w={8} h={2} f="#0F766E" />
          <Px x={8} y={11} w={3} h={4} f="#CCFBF1" />
          <Px x={9} y={12} w={1} h={2} f="#FFFFFF" />
          <Px x={14} y={14} w={2} h={2} f="#5EEAD4" />
          <Px x={3} y={6} w={2} h={2} f="#A7F3D0" />
          <Px x={19} y={7} w={2} h={2} f="#A7F3D0" />
        </g>
      )}

      {kind === 'soulFruit' && (
        <g>
          {/* Leaf + stem */}
          <Px x={11} y={2} w={2} h={3} f={INK} />
          <Px x={13} y={2} w={5} h={3} f={INK} />
          <Px x={14} y={3} w={3} h={1} f="#4ADE80" />
          <Px x={11} y={3} w={2} h={2} f="#B45309" />
          {/* Crimson-violet spirit berry */}
          <Px x={7} y={5} w={10} h={2} f={INK} />
          <Px x={5} y={7} w={14} h={10} f={INK} />
          <Px x={7} y={17} w={10} h={3} f={INK} />
          <Px x={9} y={20} w={6} h={1} f={INK} />
          <Px x={8} y={6} w={8} h={2} f="#FECDD3" />
          <Px x={6} y={8} w={12} h={8} f="#F43F5E" />
          <Px x={8} y={16} w={8} h={3} f="#BE123C" />
          <Px x={7} y={9} w={3} h={4} f="#FFE4E6" />
          <Px x={8} y={10} w={1} h={2} f="#FFFFFF" />
          <Px x={11} y={12} w={3} h={3} f="#FDE047" />
          <Px x={12} y={13} w={1} h={1} f="#FFFFFF" />
        </g>
      )}

      {kind === 'emberRoot' && (
        <g>
          {/* Sprout leaves */}
          <Px x={7} y={3} w={4} h={2} f={INK} />
          <Px x={13} y={2} w={5} h={2} f={INK} />
          <Px x={10} y={5} w={4} h={3} f={INK} />
          <Px x={8} y={4} w={3} h={1} f="#FDBA74" />
          <Px x={14} y={3} w={3} h={1} f="#4ADE80" />
          {/* Twisted fiery taproot */}
          <Px x={7} y={8} w={10} h={6} f={INK} />
          <Px x={6} y={14} w={5} h={6} f={INK} />
          <Px x={13} y={14} w={5} h={5} f={INK} />
          <Px x={10} y={17} w={4} h={5} f={INK} />
          <Px x={8} y={9} w={8} h={5} f="#EA580C" />
          <Px x={9} y={10} w={5} h={3} f="#FDBA74" />
          <Px x={7} y={14} w={3} h={5} f="#C2410C" />
          <Px x={14} y={14} w={3} h={4} f="#9A3412" />
          <Px x={11} y={15} w={2} h={5} f="#F97316" />
          {/* Ember flecks */}
          <Px x={10} y={11} w={2} h={2} f="#FEF08A" />
          <Px x={4} y={11} w={2} h={2} f="#FB923C" />
          <Px x={18} y={9} w={2} h={2} f="#FDE047" />
        </g>
      )}

      {kind === 'tideKelp' && (
        <g>
          {/* Twin undulating sea fronds */}
          <Px x={6} y={3} w={4} h={4} f={INK} />
          <Px x={13} y={2} w={5} h={5} f={INK} />
          <Px x={5} y={7} w={6} h={6} f={INK} />
          <Px x={12} y={7} w={6} h={7} f={INK} />
          <Px x={7} y={13} w={10} h={6} f={INK} />
          <Px x={9} y={19} w={6} h={3} f={INK} />
          <Px x={7} y={4} w={2} h={3} f="#6EE7B7" />
          <Px x={14} y={3} w={3} h={4} f="#34D399" />
          <Px x={6} y={8} w={4} h={5} f="#10B981" />
          <Px x={13} y={8} w={4} h={6} f="#059669" />
          <Px x={8} y={14} w={8} h={5} f="#047857" />
          <Px x={10} y={19} w={4} h={2} f="#065F46" />
          {/* Sea-foam droplets */}
          <Px x={7} y={9} w={2} h={2} f="#A7F3D0" />
          <Px x={14} y={10} w={2} h={2} f="#67E8F9" />
          <Px x={4} y={14} w={2} h={2} f="#A5F3FC" />
          <Px x={18} y={12} w={2} h={2} f="#A5F3FC" />
        </g>
      )}

      {kind === 'iceDew' && (
        <g>
          {/* Frost-kissed crystal droplet */}
          <Px x={11} y={2} w={2} h={2} f={INK} />
          <Px x={9} y={4} w={6} h={3} f={INK} />
          <Px x={7} y={7} w={10} h={4} f={INK} />
          <Px x={5} y={11} w={14} h={7} f={INK} />
          <Px x={7} y={18} w={10} h={3} f={INK} />
          <Px x={9} y={21} w={6} h={1} f={INK} />
          <Px x={11} y={3} w={2} h={2} f="#ECFEFF" />
          <Px x={10} y={5} w={4} h={3} f="#A5F3FC" />
          <Px x={8} y={8} w={8} h={4} f="#67E8F9" />
          <Px x={6} y={12} w={12} h={6} f="#22D3EE" />
          <Px x={8} y={18} w={8} h={2} f="#0284C7" />
          <Px x={8} y={11} w={3} h={4} f="#F0F9FF" />
          <Px x={9} y={12} w={1} h={2} f="#FFFFFF" />
          {/* Crisp ice-crystal star glint */}
          <Px x={13} y={13} w={3} h={1} f="#ECFEFF" />
          <Px x={14} y={12} w={1} h={3} f="#ECFEFF" />
          <Px x={3} y={7} w={2} h={2} f="#BAE6FD" />
          <Px x={19} y={6} w={2} h={2} f="#E0F2FE" />
        </g>
      )}

      {kind === 'ochreShard' && (
        <g>
          <Px x={10} y={3} w={4} h={3} f={INK} />
          <Px x={8} y={6} w={8} h={5} f={INK} />
          <Px x={6} y={11} w={12} h={7} f={INK} />
          <Px x={8} y={18} w={8} h={4} f={INK} />
          <Px x={11} y={4} w={2} h={3} f="#FDE68A" />
          <Px x={9} y={7} w={6} h={4} f="#F59E0B" />
          <Px x={7} y={12} w={10} h={6} f="#D97706" />
          <Px x={9} y={18} w={6} h={3} f="#92400E" />
          <Px x={9} y={10} w={3} h={4} f="#FEF08A" />
        </g>
      )}

      {kind === 'ironrootAmber' && (
        <g>
          <Px x={8} y={3} w={8} h={3} f={INK} />
          <Px x={6} y={6} w={12} h={10} f={INK} />
          <Px x={8} y={16} w={8} h={5} f={INK} />
          <Px x={9} y={4} w={6} h={2} f="#FDBA74" />
          <Px x={7} y={7} w={10} h={9} f="#EA580C" />
          <Px x={9} y={16} w={6} h={4} f="#9A3412" />
          <Px x={9} y={9} w={3} h={4} f="#FEF08A" />
          <Px x={13} y={11} w={2} h={4} f="#34D399" />
        </g>
      )}

      {kind === 'slagQuartz' && (
        <g>
          <Px x={10} y={2} w={4} h={4} f={INK} />
          <Px x={7} y={6} w={10} h={11} f={INK} />
          <Px x={9} y={17} w={6} h={4} f={INK} />
          <Px x={11} y={3} w={2} h={3} f="#A7F3D0" />
          <Px x={8} y={7} w={8} h={10} f="#10B981" />
          <Px x={10} y={17} w={4} h={3} f="#047857" />
          <Px x={9} y={8} w={2} h={5} f="#ECFDF5" />
          <Px x={13} y={11} w={2} h={3} f="#FB923C" />
        </g>
      )}

      {kind === 'basaltCore' && (
        <g>
          <Px x={7} y={3} w={10} h={3} f={INK} />
          <Px x={5} y={6} w={14} h={12} f={INK} />
          <Px x={7} y={18} w={10} h={3} f={INK} />
          <Px x={8} y={4} w={8} h={2} f="#475569" />
          <Px x={6} y={7} w={12} h={11} f="#1E293B" />
          <Px x={9} y={9} w={6} h={6} f="#8B5CF6" />
          <Px x={10} y={10} w={4} h={4} f="#DDD6FE" />
          <Px x={11} y={11} w={2} h={2} f="#FFFFFF" />
        </g>
      )}

      {kind === 'sunforgeRelic' && (
        <g>
          <Px x={6} y={3} w={12} h={3} f={INK} />
          <Px x={4} y={6} w={16} h={11} f={INK} />
          <Px x={7} y={17} w={10} h={4} f={INK} />
          <Px x={7} y={4} w={10} h={2} f="#FEF08A" />
          <Px x={5} y={7} w={14} h={10} f="#F59E0B" />
          <Px x={8} y={17} w={8} h={3} f="#B45309" />
          <Px x={9} y={9} w={6} h={6} f="#FEF9C3" />
          <Px x={11} y={11} w={2} h={2} f="#FFFFFF" />
        </g>
      )}

      {kind === 'lockstone' && (
        <g>
          {/* Faceted violet-gold Aether Lockstone */}
          <Px x={9} y={2} w={6} h={2} f={INK} />
          <Px x={7} y={4} w={10} h={4} f={INK} />
          <Px x={5} y={8} w={14} h={10} f={INK} />
          <Px x={7} y={18} w={10} h={3} f={INK} />
          <Px x={9} y={21} w={6} h={1} f={INK} />
          {/* Golden lock shackle crest */}
          <Px x={9} y={3} w={6} h={1} f="#FDE047" />
          <Px x={8} y={4} w={2} h={4} f="#FACC15" />
          <Px x={14} y={4} w={2} h={4} f="#EAB308" />
          <Px x={10} y={4} w={4} h={4} f="#2E1065" />
          {/* Lockstone gem body */}
          <Px x={6} y={8} w={12} h={10} f="#A855F7" />
          <Px x={7} y={9} w={10} h={8} f="#C026D3" />
          <Px x={8} y={10} w={8} h={6} f="#E879F9" />
          <Px x={8} y={17} w={8} h={3} f="#6B21A8" />
          {/* Keyhole rune core */}
          <Px x={11} y={11} w={2} h={2} f="#FEF08A" />
          <Px x={11} y={13} w={2} h={3} f="#FDE047" />
          <Px x={7} y={9} w={2} h={3} f="#FAE8FF" />
        </g>
      )}

      {kind === 'rerollCrystal' && (
        <g>
          {/* Faceted cyan-prism Stat Reroll Crystal */}
          <Px x={10} y={2} w={4} h={2} f={INK} />
          <Px x={8} y={4} w={8} h={3} f={INK} />
          <Px x={6} y={7} w={12} h={10} f={INK} />
          <Px x={8} y={17} w={8} h={3} f={INK} />
          <Px x={10} y={20} w={4} h={2} f={INK} />
          <Px x={10} y={3} w={4} h={2} f="#A5F3FC" />
          <Px x={8} y={5} w={8} h={3} f="#22D3EE" />
          <Px x={7} y={8} w={10} h={8} f="#06B6D4" />
          <Px x={9} y={9} w={6} h={6} f="#67E8F9" />
          <Px x={9} y={16} w={6} h={3} f="#0E7490" />
          <Px x={10} y={19} w={4} h={2} f="#155E75" />
          <Px x={10} y={10} w={2} h={2} f="#ECFEFF" />
          <Px x={13} y={12} w={2} h={2} f="#CFFAFE" />
        </g>
      )}

      {kind === 'fortuneKeys' && (
        <g>
          {/* Gilded Valenport Fortune Key */}
          <Px x={4} y={6} w={8} h={8} f={INK} />
          <Px x={5} y={7} w={6} h={6} f="#F59E0B" />
          <Px x={6} y={8} w={4} h={4} f="#FEF08A" />
          <Px x={7} y={9} w={2} h={2} f="#78350F" />
          <Px x={11} y={9} w={10} h={4} f={INK} />
          <Px x={11} y={10} w={9} h={2} f="#FACC15" />
          <Px x={16} y={12} w={2} h={4} f={INK} />
          <Px x={19} y={12} w={2} h={5} f={INK} />
          <Px x={16} y={12} w={1} h={3} f="#FDE047" />
          <Px x={19} y={12} w={1} h={4} f="#F59E0B" />
        </g>
      )}

      {kind === 'relicDust' && (
        <g>
          {/* Pixelated Sand Mound + Falling Sand Grains */}
          {/* Scattered top drifting sand grains */}
          <Px x={11} y={3} w={2} h={2} f="#FEF3C7" />
          <Px x={9} y={6} w={1} h={1} f="#FDE68A" />
          <Px x={13} y={5} w={2} h={2} f="#FBBF24" />
          <Px x={7} y={8} w={1} h={1} f="#F59E0B" />
          <Px x={15} y={8} w={1} h={1} f="#FDE68A" />
          {/* Dark pixel outline around conical sand pile */}
          <Px x={10} y={8} w={4} h={1} f={INK} />
          <Px x={9} y={9} w={6} h={2} f={INK} />
          <Px x={7} y={11} w={10} h={2} f={INK} />
          <Px x={5} y={13} w={14} h={3} f={INK} />
          <Px x={3} y={16} w={18} h={4} f={INK} />
          <Px x={2} y={19} w={20} h={2} f={INK} />
          {/* Warm ochre/amber base sand pile */}
          <Px x={10} y={9} w={4} h={2} f="#FBBF24" />
          <Px x={8} y={11} w={8} h={2} f="#F59E0B" />
          <Px x={6} y={13} w={12} h={3} f="#D97706" />
          <Px x={4} y={16} w={16} h={3} f="#B45309" />
          <Px x={3} y={19} w={18} h={1} f="#92400E" />
          {/* Left-lit sunlit sand slope */}
          <Px x={10} y={9} w={2} h={2} f="#FEF3C7" />
          <Px x={8} y={11} w={4} h={2} f="#FDE68A" />
          <Px x={6} y={13} w={5} h={3} f="#FBBF24" />
          <Px x={4} y={16} w={6} h={2} f="#F59E0B" />
          {/* Dithered individual sand grain pixels across the mound */}
          <Px x={9} y={12} w={1} h={1} f="#FEF3C7" />
          <Px x={12} y={11} w={1} h={1} f="#FEF08A" />
          <Px x={7} y={14} w={1} h={1} f="#FEF3C7" />
          <Px x={10} y={15} w={1} h={1} f="#FDE68A" />
          <Px x={13} y={14} w={1} h={1} f="#FBBF24" />
          <Px x={15} y={15} w={1} h={1} f="#92400E" />
          <Px x={5} y={17} w={1} h={1} f="#FDE68A" />
          <Px x={8} y={17} w={1} h={1} f="#FBBF24" />
          <Px x={11} y={17} w={1} h={1} f="#F59E0B" />
          <Px x={14} y={17} w={1} h={1} f="#D97706" />
          <Px x={17} y={17} w={1} h={1} f="#92400E" />
          <Px x={6} y={18} w={1} h={1} f="#D97706" />
          <Px x={12} y={18} w={1} h={1} f="#FDE68A" />
          <Px x={15} y={18} w={1} h={1} f="#F59E0B" />
          {/* Loose bottom edge grains */}
          <Px x={2} y={20} w={1} h={1} f="#FBBF24" />
          <Px x={5} y={21} w={1} h={1} f="#D97706" />
          <Px x={18} y={21} w={1} h={1} f="#F59E0B" />
          <Px x={21} y={20} w={1} h={1} f="#FDE68A" />
        </g>
      )}

      {kind === 'abyssalPrism' && (
        <g>
          {/* Faceted crimson-violet Abyssal Prism */}
          <Px x={11} y={1} w={2} h={2} f={INK} />
          <Px x={9} y={3} w={6} h={3} f={INK} />
          <Px x={7} y={6} w={10} h={4} f={INK} />
          <Px x={5} y={10} w={14} h={5} f={INK} />
          <Px x={7} y={15} w={10} h={4} f={INK} />
          <Px x={9} y={19} w={6} h={3} f={INK} />
          <Px x={11} y={22} w={2} h={1} f={INK} />
          <Px x={11} y={2} w={2} h={2} f="#FBCFE8" />
          <Px x={10} y={4} w={4} h={3} f="#F472B6" />
          <Px x={8} y={7} w={8} h={3} f="#E879F9" />
          <Px x={6} y={10} w={12} h={5} f="#C026D3" />
          <Px x={6} y={10} w={5} h={5} f="#F43F5E" />
          <Px x={8} y={15} w={8} h={4} f="#7E22CE" />
          <Px x={10} y={19} w={4} h={2} f="#4C1D95" />
          <Px x={9} y={9} w={4} h={5} f="#FFFFFF" />
          <Px x={12} y={11} w={2} h={2} f="#FDF4FF" />
        </g>
      )}

      {kind === 'energy' && (
        <g>
          <Px x={11} y={2} w={6} h={2} f={INK} />
          <Px x={9} y={4} w={7} h={4} f={INK} />
          <Px x={6} y={8} w={12} h={5} f={INK} />
          <Px x={8} y={13} w={8} h={4} f={INK} />
          <Px x={7} y={17} w={6} h={4} f={INK} />
          <Px x={12} y={3} w={4} h={2} f="#FEF08A" />
          <Px x={10} y={5} w={5} h={4} f="#FACC15" />
          <Px x={7} y={9} w={10} h={3} f="#FEF08A" />
          <Px x={10} y={12} w={5} h={4} f="#F59E0B" />
          <Px x={8} y={16} w={4} h={4} f="#FACC15" />
        </g>
      )}
    </svg>
  );
};

/**
 * Crisp 32x32 pixel-art Framed Emblem Logos for Ore, Refined Ore, and Astral Ore.
 */
export const OreLogo: React.FC<{
  tier: OreKind;
  size?: number;
  className?: string;
}> = ({ tier, size = 48, className = '' }) => {
  const meta = RESOURCE_META[tier];
  const rim = meta.ringHex;
  const top = meta.bgTop;
  const bot = meta.bgBot;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      shapeRendering="crispEdges"
      className={`pixelated shrink-0 select-none ${className}`}
      aria-label={`${meta.label} Logo`}
    >
      {/* Pixel-stepped Octagonal Ink Backing */}
      <Px x={9} y={1} w={14} h={1} f={INK} />
      <Px x={6} y={2} w={20} h={1} f={INK} />
      <Px x={4} y={3} w={24} h={2} f={INK} />
      <Px x={2} y={5} w={28} h={4} f={INK} />
      <Px x={1} y={9} w={30} h={14} f={INK} />
      <Px x={2} y={23} w={28} h={4} f={INK} />
      <Px x={4} y={27} w={24} h={2} f={INK} />
      <Px x={6} y={29} w={20} h={1} f={INK} />
      <Px x={9} y={30} w={14} h={1} f={INK} />

      {/* Rarity Rim Pixels */}
      <Px x={9} y={2} w={14} h={1} f={rim} />
      <Px x={6} y={3} w={3} h={1} f={rim} />
      <Px x={23} y={3} w={3} h={1} f={rim} />
      <Px x={4} y={4} w={2} h={1} f={rim} />
      <Px x={26} y={4} w={2} h={1} f={rim} />
      <Px x={3} y={5} w={1} h={4} f={rim} />
      <Px x={28} y={5} w={1} h={4} f={rim} />
      <Px x={2} y={9} w={1} h={14} f={rim} />
      <Px x={29} y={9} w={1} h={14} f={rim} />
      <Px x={3} y={23} w={1} h={4} f={rim} />
      <Px x={28} y={23} w={1} h={4} f={rim} />
      <Px x={4} y={27} w={2} h={1} f={rim} />
      <Px x={26} y={27} w={2} h={1} f={rim} />
      <Px x={6} y={28} w={3} h={1} f={rim} />
      <Px x={23} y={28} w={3} h={1} f={rim} />
      <Px x={9} y={29} w={14} h={1} f={rim} />

      {/* Inner Dark Crest Field */}
      <Px x={9} y={3} w={14} h={1} f={top} />
      <Px x={6} y={4} w={20} h={2} f={top} />
      <Px x={4} y={6} w={24} h={11} f={top} />
      <Px x={3} y={9} w={26} h={8} f={top} />
      <Px x={3} y={17} w={26} h={6} f={bot} />
      <Px x={4} y={23} w={24} h={3} f={bot} />
      <Px x={6} y={26} w={20} h={2} f={bot} />
      <Px x={9} y={28} w={14} h={1} f={bot} />
      {/* Subtle stepped top highlight */}
      <Px x={10} y={4} w={12} h={1} f={rim} />

      {tier === 'ore' && (
        <g>
          {/* Ambient ember-amber backing pixels */}
          <Px x={8} y={10} w={16} h={12} f="#78350F" />
          {/* Jagged granite ore silhouette */}
          <Px x={12} y={6} w={7} h={2} f={INK} />
          <Px x={9} y={8} w={13} h={3} f={INK} />
          <Px x={7} y={11} w={17} h={5} f={INK} />
          <Px x={6} y={16} w={19} h={6} f={INK} />
          <Px x={8} y={22} w={15} h={3} f={INK} />
          <Px x={11} y={25} w={10} h={1} f={INK} />

          {/* Stone facets */}
          <Px x={12} y={7} w={7} h={2} f="#94A3B8" />
          <Px x={10} y={9} w={11} h={3} f="#64748B" />
          <Px x={8} y={12} w={15} h={5} f="#475569" />
          <Px x={7} y={17} w={17} h={4} f="#334155" />
          <Px x={9} y={21} w={13} h={3} f="#1E293B" />
          {/* Lit northwest stone ridge */}
          <Px x={11} y={8} w={5} h={3} f="#CBD5E1" />
          <Px x={9} y={11} w={4} h={3} f="#94A3B8" />
          <Px x={13} y={8} w={2} h={1} f="#F1F5F9" />

          {/* Gleaming amber-gold mineral veins */}
          <Px x={13} y={11} w={4} h={3} f="#D97706" />
          <Px x={14} y={11} w={2} h={2} f="#FBBF24" />
          <Px x={14} y={11} w={1} h={1} f="#FEF3C7" />

          <Px x={8} y={16} w={5} h={3} f="#B45309" />
          <Px x={9} y={16} w={3} h={2} f="#F59E0B" />
          <Px x={9} y={16} w={1} h={1} f="#FEF3C7" />

          <Px x={18} y={14} w={5} h={4} f="#D97706" />
          <Px x={19} y={15} w={3} h={2} f="#FBBF24" />
          <Px x={20} y={15} w={1} h={1} f="#FEF3C7" />

          <Px x={14} y={19} w={4} h={3} f="#F59E0B" />
          <Px x={15} y={19} w={2} h={2} f="#FDE68A" />
        </g>
      )}

      {tier === 'refinedOre' && (
        <g>
          {/* Smithy cyan backing glow */}
          <Px x={7} y={10} w={18} h={12} f="#0C4A6E" />
          {/* Top stacked mithril ingot */}
          <Px x={10} y={7} w={12} h={1} f={INK} />
          <Px x={8} y={8} w={16} h={6} f={INK} />
          <Px x={10} y={8} w={12} h={2} f="#E0F2FE" />
          <Px x={11} y={8} w={6} h={1} f="#FFFFFF" />
          <Px x={9} y={10} w={14} h={3} f="#0284C7" />
          <Px x={19} y={10} w={4} h={3} f="#0369A1" />

          {/* Front primary forged ingot */}
          <Px x={8} y={13} w={16} h={1} f={INK} />
          <Px x={6} y={14} w={20} h={3} f={INK} />
          <Px x={5} y={17} w={22} h={6} f={INK} />
          <Px x={7} y={23} w={18} h={2} f={INK} />

          {/* Top beveled bright plane */}
          <Px x={8} y={14} w={16} h={2} f="#F0F9FF" />
          <Px x={9} y={15} w={10} h={1} f="#FFFFFF" />
          <Px x={7} y={16} w={18} h={2} f="#BAE6FD" />
          {/* Front forged body */}
          <Px x={6} y={18} w={20} h={4} f="#38BDF8" />
          <Px x={8} y={18} w={8} h={3} f="#7DD3FC" />
          <Px x={20} y={18} w={6} h={4} f="#0284C7" />
          <Px x={7} y={22} w={18} h={2} f="#0369A1" />
          {/* Forge stamp diamond */}
          <Px x={15} y={19} w={2} h={2} f="#E0F2FE" />
          {/* Tempered spark */}
          <Px x={24} y={7} w={1} h={3} f="#FEF08A" />
          <Px x={23} y={8} w={3} h={1} f="#FEF08A" />
          <Px x={24} y={8} w={1} h={1} f="#FFFFFF" />
        </g>
      )}

      {tier === 'astralOre' && (
        <g>
          {/* Violet celestial nebula pixels */}
          <Px x={8} y={9} w={16} h={14} f="#4C1D95" />
          {/* Diagonal pixel golden orbit ring */}
          <Px x={6} y={19} w={2} h={1} f="#FDE047" />
          <Px x={8} y={18} w={2} h={1} f="#FDE047" />
          <Px x={22} y={14} w={2} h={1} f="#FDE047" />
          <Px x={24} y={13} w={2} h={1} f="#FDE047" />

          {/* Side crystal spires */}
          <Px x={7} y={13} w={4} h={10} f={INK} />
          <Px x={8} y={14} w={2} h={8} f="#9333EA" />
          <Px x={8} y={15} w={1} h={4} f="#C084FC" />

          <Px x={21} y={12} w={4} h={11} f={INK} />
          <Px x={22} y={13} w={2} h={9} f="#7E22CE" />
          <Px x={22} y={14} w={1} h={4} f="#A855F7" />

          {/* Central celestial crystal */}
          <Px x={15} y={5} w={2} h={2} f={INK} />
          <Px x={13} y={7} w={6} h={3} f={INK} />
          <Px x={11} y={10} w={10} h={12} f={INK} />
          <Px x={12} y={22} w={8} h={3} f={INK} />
          <Px x={13} y={25} w={6} h={1} f={INK} />

          <Px x={15} y={6} w={2} h={2} f="#FAF5FF" />
          <Px x={14} y={8} w={4} h={3} f="#E9D5FF" />
          <Px x={12} y={11} w={8} h={10} f="#C084FC" />
          <Px x={12} y={11} w={4} h={10} f="#E9D5FF" />
          <Px x={16} y={11} w={4} h={10} f="#9333EA" />
          <Px x={13} y={21} w={6} h={3} f="#6B21A8" />
          {/* Specular core */}
          <Px x={13} y={12} w={2} h={5} f="#FFFFFF" />
          {/* Golden starlight fracture vein */}
          <Px x={13} y={16} w={2} h={1} f="#FDE047" />
          <Px x={15} y={17} w={2} h={1} f="#FEF08A" />
          <Px x={17} y={15} w={2} h={2} f="#FDE047" />
          {/* Orbiting stars */}
          <Px x={7} y={8} w={1} h={3} f="#FEF08A" />
          <Px x={6} y={9} w={3} h={1} f="#FEF08A" />
          <Px x={24} y={7} w={1} h={3} f="#FDE047" />
          <Px x={23} y={8} w={3} h={1} f="#FDE047" />
        </g>
      )}
    </svg>
  );
};

/**
 * Framed Crest Logo for any resource (uses OreLogo for the 3 ores, and a pixel-bordered crest around ResourceSprite for others).
 */
export const ResourceLogo: React.FC<{
  kind: ResourceKind;
  size?: number;
  className?: string;
  interactive?: boolean;
}> = ({ kind, size = 44, className = '', interactive = true }) => {
  const handleClick = interactive
    ? (e: React.MouseEvent<HTMLDivElement>) => {
        if ((e.currentTarget as Element).closest('button')) return;
        e.stopPropagation();
        emitResourcePopup(kind);
      }
    : undefined;

  if (kind === 'ore' || kind === 'refinedOre' || kind === 'astralOre') {
    return (
      <span
        onClick={handleClick}
        className={`inline-flex shrink-0 ${interactive ? 'cursor-pointer hover:brightness-115' : ''}`}
      >
        <OreLogo tier={kind} size={size} className={className} />
      </span>
    );
  }

  const meta = RESOURCE_META[kind];
  const innerSize = Math.round(size * 0.66);

  return (
    <div
      onClick={handleClick}
      className={`relative inline-flex items-center justify-center rounded-md border-2 bg-[#0B0E14] shrink-0 select-none pixel-btn ${
        interactive ? 'cursor-pointer hover:brightness-115' : ''
      } ${className}`}
      style={{
        width: size,
        height: size,
        borderColor: meta.ringHex,
        backgroundColor: meta.bgBot,
        boxShadow: `inset 0 2px 0 ${meta.bgTop}, 0 2px 0 #0B0E14`,
      }}
    >
      <ResourceSprite kind={kind} size={innerSize} interactive={false} />
    </div>
  );
};
