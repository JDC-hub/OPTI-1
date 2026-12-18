import React, { useId } from 'react';
import { RELIC_BY_ID, RelicRarity } from '../data/relicData';

const INK = '#0B0E14';

interface PxProps {
  x: number;
  y: number;
  w?: number;
  h?: number;
  f: string;
  opacity?: number;
}

const Px: React.FC<PxProps> = ({ x, y, w = 1, h = 1, f, opacity }) => (
  <rect x={x} y={y} width={w} height={h} fill={f} opacity={opacity} />
);

export const RELIC_RARITY_STYLE: Record<
  RelicRarity,
  {
    label: string;
    ring: string;
    ringLight: string;
    bgTop: string;
    bgBot: string;
    borderClass: string;
    badgeClass: string;
    textClass: string;
  }
> = {
  common: {
    label: 'Common',
    ring: '#64748B',
    ringLight: '#CBD5E1',
    bgTop: '#1E293B',
    bgBot: '#0B101A',
    borderClass: 'border-slate-500/70',
    badgeClass: 'bg-slate-700 text-slate-100',
    textClass: 'text-slate-300',
  },
  uncommon: {
    label: 'Uncommon',
    ring: '#10B981',
    ringLight: '#A7F3D0',
    bgTop: '#064E3B',
    bgBot: '#071B15',
    borderClass: 'border-emerald-400/75',
    badgeClass: 'bg-emerald-600 text-white',
    textClass: 'text-emerald-300',
  },
  rare: {
    label: 'Rare',
    ring: '#38BDF8',
    ringLight: '#BAE6FD',
    bgTop: '#0C4A6E',
    bgBot: '#091529',
    borderClass: 'border-sky-400/80',
    badgeClass: 'bg-sky-500 text-white',
    textClass: 'text-sky-300',
  },
  epic: {
    label: 'Epic',
    ring: '#A855F7',
    ringLight: '#E9D5FF',
    bgTop: '#4C1D95',
    bgBot: '#140826',
    borderClass: 'border-purple-400/85',
    badgeClass: 'bg-purple-500 text-white',
    textClass: 'text-purple-300',
  },
  legendary: {
    label: 'Legendary',
    ring: '#F59E0B',
    ringLight: '#FEF08A',
    bgTop: '#78350F',
    bgBot: '#1E1106',
    borderClass: 'border-amber-400/90',
    badgeClass: 'bg-amber-400 text-[#0B0E14]',
    textClass: 'text-amber-300',
  },
  mythic: {
    label: 'Mythic',
    ring: '#F43F5E',
    ringLight: '#FECDD3',
    bgTop: '#881337',
    bgBot: '#1B0711',
    borderClass: 'border-rose-400',
    badgeClass: 'bg-gradient-to-r from-rose-500 to-amber-400 text-white',
    textClass: 'text-rose-300',
  },
};

function renderRelicArtwork(relicId: string) {
  switch (relicId) {
    // ================= SET 1: VALENPORT FLEET =================
    case 'rel_p_copper_compass':
      return (
        <g>
          {/* Brass & copper marine compass */}
          <Px x={10} y={3} w={4} h={2} f={INK} />
          <Px x={11} y={3} w={2} h={1} f="#FDE047" />
          <Px x={7} y={5} w={10} h={14} f={INK} />
          <Px x={5} y={7} w={14} h={10} f={INK} />
          <Px x={8} y={6} w={8} h={12} f="#EA580C" />
          <Px x={6} y={8} w={12} h={8} f="#F97316" />
          <Px x={8} y={8} w={8} h={8} f="#FEF3C7" />
          {/* Cardinal ticks + red/cyan needle */}
          <Px x={11} y={7} w={2} h={1} f="#92400E" />
          <Px x={11} y={16} w={2} h={1} f="#92400E" />
          <Px x={11} y={9} w={2} h={3} f="#DC2626" />
          <Px x={11} y={12} w={2} h={3} f="#0284C7" />
          <Px x={11} y={11} w={2} h={2} f="#FBBF24" />
        </g>
      );

    case 'rel_p_harbor_ledger':
      return (
        <g>
          {/* Leather bound manifest with gold clasp */}
          <Px x={5} y={4} w={14} h={16} f={INK} />
          <Px x={6} y={5} w={12} h={14} f="#78350F" />
          <Px x={6} y={5} w={3} h={14} f="#451A03" />
          <Px x={9} y={6} w={8} h={12} f="#B45309" />
          <Px x={10} y={7} w={6} h={10} f="#FEF3C7" />
          <Px x={11} y={9} w={4} h={1} f="#92400E" />
          <Px x={11} y={11} w={4} h={1} f="#92400E" />
          <Px x={11} y={13} w={3} h={1} f="#92400E" />
          {/* Gold clasp */}
          <Px x={16} y={10} w={3} h={4} f={INK} />
          <Px x={17} y={11} w={2} h={2} f="#FDE047" />
        </g>
      );

    case 'rel_p_chain_link':
      return (
        <g>
          {/* Interlocked bronze harbor chain */}
          <Px x={4} y={8} w={9} h={8} f={INK} />
          <Px x={5} y={9} w={7} h={6} f="#D97706" />
          <Px x={7} y={11} w={3} h={2} f={INK} />
          <Px x={11} y={6} w={9} h={8} f={INK} />
          <Px x={12} y={7} w={7} h={6} f="#FBBF24" />
          <Px x={14} y={9} w={3} h={2} f={INK} />
          <Px x={10} y={10} w={4} h={3} f="#FEF08A" />
        </g>
      );

    case 'rel_p_mariner_astrolabe':
      return (
        <g>
          {/* Brass Mariner's Sextant */}
          <Px x={10} y={4} w={4} h={2} f={INK} />
          <Px x={5} y={14} w={14} h={4} f={INK} />
          <Px x={11} y={5} w={2} h={11} f="#FBBF24" />
          <Px x={7} y={13} w={10} h={3} f="#D97706" />
          <Px x={6} y={15} w={12} h={2} f="#FDE047" />
          <Px x={10} y={7} w={6} h={3} f={INK} />
          <Px x={11} y={8} w={4} h={1} f="#38BDF8" />
          <Px x={9} y={10} w={4} h={4} f="#F59E0B" />
        </g>
      );

    case 'rel_p_doge_charter':
      return (
        <g>
          {/* Parchment scroll + crimson Admiralty wax seal */}
          <Px x={5} y={4} w={14} h={14} f={INK} />
          <Px x={6} y={5} w={12} h={12} f="#FEF3C7" />
          <Px x={4} y={4} w={16} h={3} f="#D97706" />
          <Px x={8} y={8} w={8} h={1} f="#78350F" />
          <Px x={8} y={10} w={6} h={1} f="#78350F" />
          {/* Crimson wax seal + ribbon */}
          <Px x={11} y={12} w={6} h={6} f={INK} />
          <Px x={12} y={13} w={4} h={4} f="#DC2626" />
          <Px x={13} y={14} w={2} h={2} f="#FDE047" />
          <Px x={12} y={18} w={2} h={3} f="#B91C1C" />
          <Px x={15} y={18} w={2} h={3} f="#B91C1C" />
        </g>
      );

    // ================= SET 2: TIDEHOLLOW CORSAIRS =================
    case 'rel_p_rusty_hook':
      return (
        <g>
          {/* Iron boarding grappling hook */}
          <Px x={11} y={4} w={2} h={11} f="#94A3B8" />
          <Px x={10} y={3} w={4} h={3} f="#64748B" />
          <Px x={11} y={4} w={2} h={1} f="#E2E8F0" />
          <Px x={5} y={12} w={5} h={5} f={INK} />
          <Px x={14} y={12} w={5} h={5} f={INK} />
          <Px x={7} y={15} w={10} h={4} f={INK} />
          <Px x={6} y={13} w={2} h={3} f="#CBD5E1" />
          <Px x={16} y={13} w={2} h={3} f="#CBD5E1" />
          <Px x={8} y={16} w={8} h={2} f="#64748B" />
        </g>
      );

    case 'rel_p_smuggler_coin':
      return (
        <g>
          {/* Skull-stamped silver/gold doubloon */}
          <Px x={6} y={5} w={12} h={14} f={INK} />
          <Px x={5} y={7} w={14} h={10} f={INK} />
          <Px x={7} y={6} w={10} h={12} f="#EAB308" />
          <Px x={6} y={8} w={12} h={8} f="#FACC15" />
          <Px x={8} y={8} w={8} h={8} f="#CA8A04" />
          <Px x={9} y={9} w={6} h={4} f="#FEF9C3" />
          <Px x={10} y={10} w={1} h={2} f={INK} />
          <Px x={13} y={10} w={1} h={2} f={INK} />
          <Px x={10} y={14} w={4} h={1} f="#FEF9C3" />
        </g>
      );

    case 'rel_p_sea_glass_lens':
      return (
        <g>
          {/* Diagonal cyan spyglass */}
          <Px x={5} y={14} w={5} h={5} f={INK} />
          <Px x={9} y={10} w={6} h={6} f={INK} />
          <Px x={13} y={5} w={6} h={7} f={INK} />
          <Px x={6} y={15} w={3} h={3} f="#92400E" />
          <Px x={10} y={11} w={4} h={4} f="#D97706" />
          <Px x={14} y={6} w={4} h={5} f="#22D3EE" />
          <Px x={15} y={7} w={2} h={2} f="#ECFEFF" />
          <Px x={12} y={9} w={2} h={2} f="#FBBF24" />
        </g>
      );

    case 'rel_p_crimson_compass':
      return (
        <g>
          {/* Blood-ruby dark iron compass */}
          <Px x={6} y={5} w={12} h={14} f={INK} />
          <Px x={5} y={7} w={14} h={10} f={INK} />
          <Px x={7} y={6} w={10} h={12} f="#450A0A" />
          <Px x={8} y={8} w={8} h={8} f="#881337" />
          <Px x={11} y={7} w={2} h={10} f="#F43F5E" />
          <Px x={7} y={11} w={10} h={2} f="#FB7185" />
          <Px x={10} y={10} w={4} h={4} f="#FECDD3" />
        </g>
      );

    case 'rel_p_siren_fang':
      return (
        <g>
          {/* Curved violet-tinted abyssal fang */}
          <Px x={11} y={3} w={6} h={5} f={INK} />
          <Px x={9} y={7} w={7} h={6} f={INK} />
          <Px x={7} y={12} w={6} h={6} f={INK} />
          <Px x={6} y={17} w={4} h={4} f={INK} />
          <Px x={12} y={4} w={4} h={3} f="#F1F5F9" />
          <Px x={10} y={8} w={4} h={4} f="#E2E8F0" />
          <Px x={8} y={13} w={3} h={4} f="#C084FC" />
          <Px x={7} y={18} w={2} h={2} f="#A855F7" />
          <Px x={11} y={4} w={6} h={2} f="#D97706" />
        </g>
      );

    // ================= SET 3: GOLDEN HORN CITADEL =================
    case 'rel_p_stone_brick':
      return (
        <g>
          {/* Runed limestone wall crest */}
          <Px x={5} y={6} w={14} h={12} f={INK} />
          <Px x={6} y={7} w={12} h={10} f="#94A3B8" />
          <Px x={6} y={7} w={12} h={3} f="#E2E8F0" />
          <Px x={11} y={7} w={2} h={5} f="#475569" />
          <Px x={6} y={12} w={12} h={1} f="#475569" />
          <Px x={10} y={10} w={4} h={4} f="#38BDF8" />
          <Px x={11} y={11} w={2} h={2} f="#E0F2FE" />
        </g>
      );

    case 'rel_p_amber_flask':
      return (
        <g>
          {/* Coral & emerald potion flask */}
          <Px x={10} y={3} w={4} h={3} f={INK} />
          <Px x={11} y={4} w={2} h={2} f="#D97706" />
          <Px x={9} y={6} w={6} h={3} f={INK} />
          <Px x={6} y={9} w={12} h={11} f={INK} />
          <Px x={10} y={7} w={4} h={3} f="#CBD5E1" />
          <Px x={7} y={10} w={10} h={9} f="#059669" />
          <Px x={8} y={12} w={8} h={6} f="#34D399" />
          <Px x={9} y={11} w={2} h={2} f="#FDE047" />
          <Px x={13} y={14} w={2} h={2} f="#A7F3D0" />
        </g>
      );

    case 'rel_p_tide_charm':
      return (
        <g>
          {/* Sapphire breakwater ward amulet */}
          <Px x={11} y={3} w={2} h={3} f="#CBD5E1" />
          <Px x={7} y={6} w={10} h={12} f={INK} />
          <Px x={8} y={7} w={8} h={10} f="#4338CA" />
          <Px x={9} y={8} w={6} h={8} f="#6366F1" />
          <Px x={10} y={10} w={4} h={4} f="#38BDF8" />
          <Px x={11} y={11} w={2} h={2} f="#E0F2FE" />
          <Px x={9} y={18} w={6} h={2} f="#818CF8" />
        </g>
      );

    case 'rel_p_bell_clapper':
      return (
        <g>
          {/* Campanile bronze bell */}
          <Px x={10} y={4} w={4} h={2} f="#78350F" />
          <Px x={8} y={6} w={8} h={9} f={INK} />
          <Px x={6} y={14} w={12} h={4} f={INK} />
          <Px x={9} y={7} w={6} h={8} f="#D97706" />
          <Px x={7} y={15} w={10} h={2} f="#FBBF24" />
          <Px x={10} y={8} w={2} h={5} f="#FEF08A" />
          <Px x={11} y={18} w={2} h={3} f="#92400E" />
        </g>
      );

    case 'rel_p_paladin_buckler':
      return (
        <g>
          {/* Ornate gold-and-sky Tide-Wall Aegis */}
          <Px x={5} y={4} w={14} h={12} f={INK} />
          <Px x={7} y={15} w={10} h={4} f={INK} />
          <Px x={9} y={18} w={6} h={3} f={INK} />
          <Px x={6} y={5} w={12} h={10} f="#FBBF24" />
          <Px x={8} y={15} w={8} h={3} f="#FBBF24" />
          <Px x={10} y={18} w={4} h={2} f="#D97706" />
          <Px x={8} y={7} w={8} h={8} f="#0284C7" />
          <Px x={11} y={8} w={2} h={7} f="#FEF9C3" />
          <Px x={9} y={10} w={6} h={2} f="#FEF9C3" />
        </g>
      );

    // ================= SET 4: FROSTCROWN VIGIL =================
    case 'rel_p_rime_shard':
      return (
        <g>
          {/* Jagged glacial ice crystal */}
          <Px x={10} y={3} w={4} h={4} f={INK} />
          <Px x={8} y={6} w={8} h={10} f={INK} />
          <Px x={10} y={16} w={4} h={5} f={INK} />
          <Px x={11} y={4} w={2} h={15} f="#38BDF8" />
          <Px x={9} y={7} w={6} h={8} f="#7DD3FC" />
          <Px x={10} y={8} w={2} h={5} f="#E0F2FE" />
        </g>
      );

    case 'rel_p_glacial_chime':
      return (
        <g>
          {/* Silver frost handbell */}
          <Px x={11} y={3} w={2} h={4} f="#CBD5E1" />
          <Px x={8} y={7} w={8} h={8} f={INK} />
          <Px x={6} y={14} w={12} h={4} f={INK} />
          <Px x={9} y={8} w={6} h={6} f="#67E8F9" />
          <Px x={7} y={15} w={10} h={2} f="#CFFAFE" />
          <Px x={11} y={18} w={2} h={2} f="#06B6D4" />
        </g>
      );

    case 'rel_p_void_prism':
      return (
        <g>
          {/* Diamond Void-refracting prism */}
          <Px x={10} y={3} w={4} h={3} f={INK} />
          <Px x={7} y={6} w={10} h={12} f={INK} />
          <Px x={10} y={18} w={4} h={3} f={INK} />
          <Px x={11} y={4} w={2} h={16} f="#A855F7" />
          <Px x={8} y={7} w={8} h={10} f="#7C3AED" />
          <Px x={10} y={9} w={4} h={6} f="#DDD6FE" />
          <Px x={5} y={11} w={2} h={2} f="#F472B6" />
          <Px x={17} y={11} w={2} h={2} f="#38BDF8" />
        </g>
      );

    case 'rel_p_pontiff_chalice':
      return (
        <g>
          {/* Radiant gold/alabaster Tide Chalice */}
          <Px x={6} y={4} w={12} h={8} f={INK} />
          <Px x={7} y={5} w={10} h={6} f="#F8FAFC" />
          <Px x={8} y={6} w={8} h={3} f="#FDE047" />
          <Px x={10} y={12} w={4} h={5} f={INK} />
          <Px x={11} y={12} w={2} h={5} f="#FBBF24" />
          <Px x={7} y={17} w={10} h={3} f={INK} />
          <Px x={8} y={18} w={8} h={1} f="#FDE047" />
        </g>
      );

    case 'rel_p_valkor_crown':
      return (
        <g>
          {/* Frost-iron spiked crown sigil */}
          <Px x={4} y={6} w={3} h={7} f={INK} />
          <Px x={10} y={4} w={4} h={9} f={INK} />
          <Px x={17} y={6} w={3} h={7} f={INK} />
          <Px x={4} y={12} w={16} h={7} f={INK} />
          <Px x={5} y={7} w={2} h={6} f="#818CF8" />
          <Px x={11} y={5} w={2} h={8} f="#A5B4FC" />
          <Px x={17} y={7} w={2} h={6} f="#818CF8" />
          <Px x={5} y={13} w={14} h={5} f="#312E81" />
          <Px x={10} y={14} w={4} h={3} f="#38BDF8" />
          <Px x={6} y={15} w={2} h={2} f="#C084FC" />
          <Px x={16} y={15} w={2} h={2} f="#C084FC" />
        </g>
      );

    // ================= SET 5: SOLSTICE WARHOST =================
    case 'rel_p_cinder_rivet':
      return (
        <g>
          {/* Glowing ember-forged iron bolt */}
          <Px x={8} y={5} w={8} h={5} f={INK} />
          <Px x={10} y={10} w={4} h={9} f={INK} />
          <Px x={9} y={6} w={6} h={3} f="#64748B" />
          <Px x={11} y={10} w={2} h={8} f="#EA580C" />
          <Px x={11} y={13} w={2} h={4} f="#FDE047" />
          <Px x={10} y={6} w={4} h={1} f="#FB923C" />
        </g>
      );

    case 'rel_p_ash_banner':
      return (
        <g>
          {/* Crimson vanguard war pennant */}
          <Px x={6} y={3} w={2} h={18} f="#CBD5E1" />
          <Px x={5} y={2} w={4} h={2} f="#FBBF24" />
          <Px x={8} y={4} w={11} h={10} f={INK} />
          <Px x={9} y={5} w={9} h={8} f="#DC2626" />
          <Px x={9} y={5} w={9} h={2} f="#F97316" />
          <Px x={12} y={7} w={3} h={4} f="#FEF08A" />
        </g>
      );

    case 'rel_p_forge_bellows':
      return (
        <g>
          {/* Heavy naval arsenal mallet */}
          <Px x={5} y={5} w={14} h={7} f={INK} />
          <Px x={6} y={6} w={12} h={5} f="#64748B" />
          <Px x={6} y={6} w={3} h={5} f="#F97316" />
          <Px x={15} y={6} w={3} h={5} f="#F97316" />
          <Px x={10} y={12} w={4} h={9} f={INK} />
          <Px x={11} y={12} w={2} h={8} f="#92400E" />
        </g>
      );

    case 'rel_p_pyra_gauntlet':
      return (
        <g>
          {/* Blazing Cinder Warlord Gauntlet (Legendary) */}
          <Px x={7} y={5} w={10} h={14} f={INK} />
          <Px x={5} y={9} w={3} h={5} f={INK} />
          <Px x={8} y={6} w={2} h={4} f="#FB923C" />
          <Px x={11} y={5} w={2} h={5} f="#FDBA74" />
          <Px x={14} y={6} w={2} h={4} f="#FB923C" />
          <Px x={8} y={10} w={8} h={8} f="#9A3412" />
          <Px x={9} y={11} w={6} h={4} f="#EF4444" />
          <Px x={11} y={12} w={2} h={3} f="#FEF08A" />
          <Px x={6} y={10} w={2} h={3} f="#EA580C" />
        </g>
      );

    case 'rel_p_solstice_ember':
      return (
        <g>
          {/* MYTHIC #1: Blazing Heart-Ember of Solstice */}
          <Px x={11} y={2} w={2} h={3} f="#FDE047" />
          <Px x={9} y={4} w={6} h={4} f="#FB923C" />
          <Px x={6} y={7} w={12} h={12} f={INK} />
          <Px x={7} y={8} w={10} h={10} f="#BE123C" />
          <Px x={8} y={9} w={8} h={8} f="#F43F5E" />
          <Px x={9} y={10} w={6} h={6} f="#FB923C" />
          <Px x={10} y={11} w={4} h={4} f="#FEF08A" />
          <Px x={4} y={11} w={2} h={2} f="#FDE047" />
          <Px x={18} y={11} w={2} h={2} f="#FDE047" />
          <Px x={11} y={19} w={2} h={2} f="#FB7185" />
        </g>
      );

    // ================= SET 6: ABYSSAL ASTROLABE =================
    case 'rel_p_abyss_scale':
      return (
        <g>
          {/* Iridescent teal siren scale */}
          <Px x={7} y={5} w={10} h={12} f={INK} />
          <Px x={9} y={16} w={6} h={4} f={INK} />
          <Px x={8} y={6} w={8} h={10} f="#0D9488" />
          <Px x={9} y={7} w={6} h={7} f="#2DD4BF" />
          <Px x={10} y={16} w={4} h={3} f="#14B8A6" />
          <Px x={10} y={8} w={2} h={3} f="#CCFBF1" />
        </g>
      );

    case 'rel_p_rift_splinter':
      return (
        <g>
          {/* Torn purple rift crystal */}
          <Px x={10} y={3} w={5} h={5} f={INK} />
          <Px x={7} y={8} w={9} h={9} f={INK} />
          <Px x={9} y={17} w={4} h={4} f={INK} />
          <Px x={11} y={4} w={3} h={4} f="#C084FC" />
          <Px x={8} y={9} w={7} h={7} f="#9333EA" />
          <Px x={10} y={10} w={3} h={5} f="#F5D0FE" />
          <Px x={10} y={17} w={2} h={3} f="#A855F7" />
        </g>
      );

    case 'rel_p_thalassa_pearl':
      return (
        <g>
          {/* Luminous black bay pearl inside clam shell */}
          <Px x={5} y={13} w={14} h={6} f={INK} />
          <Px x={6} y={14} w={12} h={4} f="#6D28D9" />
          <Px x={8} y={6} w={8} h={8} f={INK} />
          <Px x={9} y={7} w={6} h={6} f="#312E81" />
          <Px x={10} y={8} w={4} h={4} f="#E879F9" />
          <Px x={10} y={8} w={2} h={2} f="#FAE8FF" />
        </g>
      );

    case 'rel_p_eclipse_monocle':
      return (
        <g>
          {/* Malakor's Fractured Rift Mask (Legendary) */}
          <Px x={5} y={5} w={14} h={14} f={INK} />
          <Px x={6} y={6} w={12} h={12} f="#3B0764" />
          <Px x={7} y={7} w={4} h={10} f="#E2E8F0" />
          <Px x={13} y={7} w={4} h={10} f="#581C87" />
          <Px x={8} y={10} w={2} h={2} f="#38BDF8" />
          <Px x={14} y={10} w={2} h={2} f="#F43F5E" />
          <Px x={11} y={6} w={2} h={12} f="#E879F9" />
        </g>
      );

    case 'rel_p_star_astrolabe':
      return (
        <g>
          {/* MYTHIC #2: Sovereign Pelagos Astrolabe */}
          <Px x={10} y={2} w={4} h={2} f="#FEF08A" />
          <Px x={5} y={4} w={14} h={16} f={INK} />
          <Px x={4} y={7} w={16} h={10} f={INK} />
          <Px x={6} y={5} w={12} h={14} f="#D97706" />
          <Px x={5} y={8} w={14} h={8} f="#FBBF24" />
          <Px x={7} y={7} w={10} h={10} f="#1E1B4B" />
          <Px x={11} y={7} w={2} h={10} f="#FDE047" />
          <Px x={7} y={11} w={10} h={2} f="#FDE047" />
          <Px x={9} y={9} w={6} h={6} f="#E879F9" />
          <Px x={10} y={10} w={4} h={4} f="#FEF9C3" />
          <Px x={6} y={6} w={2} h={2} f="#38BDF8" />
          <Px x={16} y={6} w={2} h={2} f="#38BDF8" />
        </g>
      );

    // ================= ACT II: TERRAVORA RELICS =================
    case 'rel_t_ochre_badge':
      return (
        <g>
          <Px x={6} y={5} w={12} h={14} f={INK} />
          <Px x={7} y={6} w={10} h={12} f="#B45309" />
          <Px x={9} y={8} w={6} h={8} f="#F59E0B" />
          <Px x={11} y={9} w={2} h={6} f="#FEF08A" />
        </g>
      );
    case 'rel_t_canyon_rope':
      return (
        <g>
          <Px x={6} y={7} w={12} h={10} f={INK} />
          <Px x={7} y={8} w={10} h={8} f="#78350F" />
          <Px x={9} y={10} w={6} h={4} f="#D97706" />
          <Px x={15} y={4} w={4} h={5} f="#94A3B8" />
        </g>
      );
    case 'rel_t_amber_pick':
      return (
        <g>
          <Px x={5} y={5} w={14} h={4} f={INK} />
          <Px x={6} y={6} w={12} h={2} f="#CBD5E1" />
          <Px x={11} y={8} w={2} h={12} f="#9A3412" />
          <Px x={10} y={5} w={4} h={4} f="#F59E0B" />
        </g>
      );
    case 'rel_t_oasis_flask':
      return (
        <g>
          <Px x={10} y={3} w={4} h={3} f="#B45309" />
          <Px x={7} y={7} w={10} h={12} f={INK} />
          <Px x={8} y={8} w={8} h={10} f="#059669" />
          <Px x={9} y={11} w={6} h={6} f="#34D399" />
          <Px x={10} y={12} w={2} h={2} f="#A7F3D0" />
        </g>
      );
    case 'rel_t_khepri_scarab':
      return (
        <g>
          <Px x={6} y={6} w={12} h={12} f={INK} />
          <Px x={8} y={7} w={8} h={10} f="#EAB308" />
          <Px x={4} y={9} w={3} h={5} f="#FDE047" />
          <Px x={17} y={9} w={3} h={5} f="#FDE047" />
          <Px x={10} y={9} w={4} h={5} f="#38BDF8" />
        </g>
      );
    case 'rel_t_slag_bolt':
      return (
        <g>
          <Px x={8} y={5} w={8} h={5} f={INK} />
          <Px x={9} y={6} w={6} h={3} f="#78716C" />
          <Px x={10} y={10} w={4} h={9} f="#57534E" />
          <Px x={11} y={12} w={2} h={5} f="#FB923C" />
        </g>
      );
    case 'rel_t_granite_tablet':
      return (
        <g>
          <Px x={6} y={4} w={12} h={16} f={INK} />
          <Px x={7} y={5} w={10} h={14} f="#64748B" />
          <Px x={9} y={8} w={6} h={2} f="#F59E0B" />
          <Px x={9} y={12} w={6} h={2} f="#F59E0B" />
        </g>
      );
    case 'rel_t_jade_lens':
      return (
        <g>
          <Px x={6} y={6} w={12} h={12} f={INK} />
          <Px x={7} y={7} w={10} h={10} f="#047857" />
          <Px x={9} y={9} w={6} h={6} f="#34D399" />
          <Px x={10} y={10} w={2} h={2} f="#ECFDF5" />
        </g>
      );
    case 'rel_t_marshal_crest':
      return (
        <g>
          <Px x={5} y={4} w={14} h={15} f={INK} />
          <Px x={6} y={5} w={12} h={13} f="#B45309" />
          <Px x={8} y={7} w={8} h={9} f="#FB923C" />
          <Px x={10} y={9} w={4} h={5} f="#FEF08A" />
        </g>
      );
    case 'rel_t_sunforge_anvil':
      return (
        <g>
          <Px x={4} y={7} w={16} h={6} f={INK} />
          <Px x={5} y={8} w={14} h={4} f="#475569" />
          <Px x={8} y={13} w={8} h={7} f="#334155" />
          <Px x={9} y={5} w={6} h={4} f="#F43F5E" />
          <Px x={10} y={6} w={4} h={2} f="#FEF08A" />
        </g>
      );
    case 'rel_t_basalt_chunk':
      return (
        <g>
          <Px x={7} y={6} w={10} h={12} f={INK} />
          <Px x={8} y={7} w={8} h={10} f="#334155" />
          <Px x={10} y={9} w={4} h={6} f="#94A3B8" />
        </g>
      );
    case 'rel_t_tectonic_bell':
      return (
        <g>
          <Px x={8} y={5} w={8} h={11} f={INK} />
          <Px x={9} y={6} w={6} h={9} f="#6D28D9" />
          <Px x={7} y={15} w={10} h={3} f="#A78BFA" />
          <Px x={11} y={18} w={2} h={2} f="#FDE047" />
        </g>
      );
    case 'rel_t_karyx_shard':
      return (
        <g>
          <Px x={9} y={4} w={6} h={16} f={INK} />
          <Px x={10} y={5} w={4} h={14} f="#9333EA" />
          <Px x={7} y={9} w={10} h={6} f="#C084FC" />
          <Px x={10} y={10} w={4} h={4} f="#FAF5FF" />
        </g>
      );
    case 'rel_t_obsidian_crown':
      return (
        <g>
          <Px x={5} y={6} w={14} h={12} f={INK} />
          <Px x={6} y={7} w={3} h={5} f="#F59E0B" />
          <Px x={11} y={5} w={2} h={7} f="#FDE047" />
          <Px x={15} y={7} w={3} h={5} f="#F59E0B" />
          <Px x={6} y={12} w={12} h={5} f="#1E293B" />
        </g>
      );
    case 'rel_t_bramok_heart':
      return (
        <g>
          <Px x={6} y={4} w={12} h={16} f={INK} />
          <Px x={7} y={5} w={10} h={14} f="#881337" />
          <Px x={9} y={7} w={6} h={10} f="#F43F5E" />
          <Px x={10} y={9} w={4} h={6} f="#FDE047" />
          <Px x={4} y={10} w={2} h={4} f="#FB923C" />
          <Px x={18} y={10} w={2} h={4} f="#FB923C" />
        </g>
      );

    default:
      return (
        <g>
          <Px x={8} y={6} w={8} h={12} f={INK} />
          <Px x={9} y={7} w={6} h={10} f="#FBBF24" />
        </g>
      );
  }
}

export const RelicSprite: React.FC<{
  relicId: string;
  size?: number;
  locked?: boolean;
  className?: string;
}> = ({ relicId, size = 36, locked = false, className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const def = RELIC_BY_ID[relicId];
  const rarity: RelicRarity = def?.rarity ?? 'common';
  const pal = RELIC_RARITY_STYLE[rarity];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      shapeRendering="crispEdges"
      className={`pixelated shrink-0 ${locked ? 'grayscale opacity-50' : ''} ${className}`}
      aria-label={def?.name ?? 'Relic'}
    >
      <defs>
        <linearGradient id={`relBg_${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={pal.bgTop} />
          <stop offset="100%" stopColor={pal.bgBot} />
        </linearGradient>
      </defs>
      {/* Crisp octagonal crest frame */}
      <rect x={1} y={1} width={22} height={22} rx={4} fill={INK} />
      <rect x={2} y={2} width={20} height={20} rx={3} fill={`url(#relBg_${uid})`} />
      <rect
        x={2}
        y={2}
        width={20}
        height={20}
        rx={3}
        fill="none"
        stroke={pal.ring}
        strokeWidth={1.2}
      />
      <Px x={3} y={3} w={2} h={1} f={pal.ringLight} opacity={0.8} />
      <Px x={19} y={3} w={2} h={1} f={pal.ringLight} opacity={0.8} />
      {renderRelicArtwork(relicId)}
    </svg>
  );
};
