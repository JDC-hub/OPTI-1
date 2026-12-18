import React from 'react';
import { Rarity, SkillDef } from '../types/game';
import { RARITY_CONFIG } from '../data/gameData';

interface SkillEmblemProps {
  skill: SkillDef;
  size?: number;
  level?: number;
  rarity?: Rarity;
  stars?: number;
  sealed?: boolean;
  unlocked?: boolean;
  equipped?: boolean;
}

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

const ELEMENT_PALETTES: Record<
  SkillDef['element'],
  { ring: string; ringLight: string; bgTop: string; bgBot: string; glow: string }
> = {
  Earth: {
    ring: '#D97706',
    ringLight: '#FDE68A',
    bgTop: '#451A03',
    bgBot: '#1C1917',
    glow: '#F59E0B',
  },
  Fire: {
    ring: '#F97316',
    ringLight: '#FED7AA',
    bgTop: '#7C2D12',
    bgBot: '#1F1014',
    glow: '#FB923C',
  },
  Water: {
    ring: '#3B82F6',
    ringLight: '#BAE6FD',
    bgTop: '#0C4A6E',
    bgBot: '#091529',
    glow: '#38BDF8',
  },
  Air: {
    ring: '#10B981',
    ringLight: '#A7F3D0',
    bgTop: '#064E3B',
    bgBot: '#071F1A',
    glow: '#34D399',
  },
  Light: {
    ring: '#FACC15',
    ringLight: '#FEF9C3',
    bgTop: '#713F12',
    bgBot: '#1E1B14',
    glow: '#FEF08A',
  },
  Blight: {
    ring: '#84CC16',
    ringLight: '#D9F99D',
    bgTop: '#1A2E05',
    bgBot: '#0F140A',
    glow: '#A3E635',
  },
  Shadow: {
    ring: '#6366F1',
    ringLight: '#C7D2FE',
    bgTop: '#1E1B4B',
    bgBot: '#0B0A1A',
    glow: '#818CF8',
  },
  Ash: {
    ring: '#EF4444',
    ringLight: '#FCA5A5',
    bgTop: '#450A0A',
    bgBot: '#170B0E',
    glow: '#F87171',
  },
  Void: {
    ring: '#A855F7',
    ringLight: '#E9D5FF',
    bgTop: '#3B0764',
    bgBot: '#0F0718',
    glow: '#C084FC',
  },
};

function renderPixelSkillArtwork(skill: SkillDef) {
  switch (skill.id) {
    // ================= SWORDSMAN LIGHT =================
    case 'sw_earth_cleave':
      return (
        <g>
          {/* Shattered stone columns & earth shockwave */}
          <Px x={6} y={20} w={5} h={4} f="#78350F" />
          <Px x={7} y={18} w={3} h={2} f="#92400E" />
          <Px x={21} y={19} w={5} h={5} f="#92400E" />
          <Px x={22} y={17} w={3} h={2} f="#B45309" />
          <Px x={8} y={23} w={16} h={3} f="#B45309" />
          <Px x={10} y={22} w={12} h={2} f="#F59E0B" />
          <Px x={7} y={22} w={3} h={1} f="#FDE047" />
          <Px x={22} y={22} w={3} h={1} f="#FDE047" />
          {/* Heavy plunging broadsword */}
          <Px x={14} y={6} w={4} h={3} f={INK} />
          <Px x={11} y={9} w={10} h={3} f={INK} />
          <Px x={13} y={12} w={6} h={10} f={INK} />
          <Px x={14} y={22} w={4} h={2} f={INK} />
          <Px x={15} y={6} w={2} h={1} f="#FDE047" />
          <Px x={15} y={7} w={2} h={2} f="#78350F" />
          <Px x={12} y={10} w={8} h={1} f="#F59E0B" />
          <Px x={14} y={12} w={4} h={9} f="#E2E8F0" />
          <Px x={14} y={12} w={2} h={8} f="#FFFFFF" />
          <Px x={15} y={21} w={2} h={2} f="#FFFFFF" />
          {/* Flying rock chips */}
          <Px x={8} y={15} w={2} h={2} f="#F59E0B" />
          <Px x={22} y={14} w={2} h={2} f="#FBBF24" />
        </g>
      );

    case 'sw_fire_edge':
      return (
        <g>
          {/* Blazing flame vortex arc */}
          <Px x={7} y={18} w={4} h={6} f="#DC2626" />
          <Px x={8} y={12} w={5} h={6} f="#EA580C" />
          <Px x={11} y={8} w={9} h={4} f="#F97316" />
          <Px x={18} y={9} w={6} h={5} f="#FBBF24" />
          <Px x={12} y={21} w={8} h={3} f="#F97316" />
          <Px x={10} y={16} w={4} h={4} f="#FEF08A" />
          {/* Diagonal blazing blade */}
          <Px x={8} y={21} w={3} h={3} f="#F59E0B" />
          <Px x={11} y={18} w={3} h={3} f={INK} />
          <Px x={13} y={16} w={3} h={3} f="#FFF7ED" />
          <Px x={15} y={14} w={3} h={3} f="#FFF7ED" />
          <Px x={17} y={12} w={3} h={3} f="#FEF08A" />
          <Px x={19} y={10} w={3} h={3} f="#FFFFFF" />
          <Px x={21} y={8} w={3} h={3} f="#FEF08A" />
          {/* Sparks */}
          <Px x={10} y={9} w={2} h={2} f="#FDE047" />
          <Px x={22} y={18} w={2} h={2} f="#FB923C" />
        </g>
      );

    case 'sw_water_surge':
      return (
        <g>
          {/* Rising crescent tidal wave */}
          <Px x={6} y={19} w={18} h={5} f="#0284C7" />
          <Px x={8} y={15} w={8} h={4} f="#0369A1" />
          <Px x={11} y={11} w={8} h={4} f="#38BDF8" />
          <Px x={15} y={9} w={5} h={2} f="#BAE6FD" />
          <Px x={9} y={21} w={13} h={3} f="#0EA5E9" />
          {/* Cerulean blade cutting wave */}
          <Px x={8} y={20} w={3} h={3} f="#FBBF24" />
          <Px x={11} y={18} w={2} h={2} f="#E0F2FE" />
          <Px x={13} y={16} w={2} h={2} f="#FFFFFF" />
          <Px x={15} y={14} w={2} h={2} f="#E0F2FE" />
          <Px x={17} y={12} w={2} h={2} f="#FFFFFF" />
          <Px x={19} y={10} w={3} h={2} f="#BAE6FD" />
          <Px x={21} y={8} w={3} h={2} f="#FFFFFF" />
          {/* Healing dew droplet */}
          <Px x={21} y={17} w={2} h={2} f="#7DD3FC" />
          <Px x={20} y={19} w={4} h={3} f="#BAE6FD" />
          <Px x={21} y={19} w={1} h={2} f="#FFFFFF" />
        </g>
      );

    case 'sw_air_flurry':
      return (
        <g>
          {/* Swirling emerald cyclone bands */}
          <Px x={7} y={12} w={5} h={2} f="#34D399" />
          <Px x={12} y={10} w={9} h={2} f="#6EE7B7" />
          <Px x={8} y={21} w={11} h={2} f="#10B981" />
          <Px x={19} y={18} w={5} h={3} f="#34D399" />
          {/* Triple phantom wind blades */}
          <Px x={8} y={15} w={2} h={2} f="#A7F3D0" />
          <Px x={10} y={13} w={2} h={2} f="#A7F3D0" />
          <Px x={12} y={11} w={2} h={2} f="#D1FAE5" />
          <Px x={10} y={20} w={2} h={2} f="#6EE7B7" />
          <Px x={12} y={18} w={2} h={2} f="#6EE7B7" />
          <Px x={14} y={16} w={2} h={2} f="#ECFDF5" />
          <Px x={16} y={14} w={2} h={2} f="#FFFFFF" />
          <Px x={18} y={12} w={2} h={2} f="#ECFDF5" />
          <Px x={20} y={10} w={3} h={2} f="#FFFFFF" />
          <Px x={15} y={22} w={3} h={2} f="#6EE7B7" />
          <Px x={18} y={20} w={3} h={2} f="#A7F3D0" />
          <Px x={21} y={17} w={2} h={2} f="#ECFDF5" />
        </g>
      );

    case 'sw_knight_chains':
      return (
        <g>
          {/* Heavy iron shield + amber chains */}
          <Px x={8} y={9} w={16} h={12} f={INK} />
          <Px x={10} y={21} w={12} h={3} f={INK} />
          <Px x={13} y={24} w={6} h={2} f={INK} />
          <Px x={9} y={10} w={14} h={10} f="#94A3B8" />
          <Px x={11} y={11} w={10} h={8} f="#475569" />
          <Px x={11} y={20} w={10} h={3} f="#64748B" />
          <Px x={14} y={23} w={4} h={2} f="#94A3B8" />
          {/* Chain cross links */}
          <Px x={7} y={12} w={4} h={2} f="#F59E0B" />
          <Px x={11} y={14} w={4} h={2} f="#FBBF24" />
          <Px x={17} y={14} w={4} h={2} f="#FBBF24" />
          <Px x={21} y={12} w={4} h={2} f="#F59E0B" />
          <Px x={14} y={15} w={4} h={4} f="#FEF08A" />
        </g>
      );

    case 'sw_knight_phalanx':
      return (
        <g>
          {/* Golden tower shield & twin lances */}
          <Px x={7} y={7} w={2} h={16} f="#E2E8F0" />
          <Px x={23} y={7} w={2} h={16} f="#E2E8F0" />
          <Px x={10} y={8} w={12} h={15} f={INK} />
          <Px x={12} y={23} w={8} h={3} f={INK} />
          <Px x={11} y={9} w={10} h={13} f="#FACC15" />
          <Px x={12} y={10} w={8} h={11} f="#F59E0B" />
          <Px x={15} y={11} w={2} h={9} f="#FEF9C3" />
          <Px x={13} y={14} w={6} h={2} f="#FEF9C3" />
          <Px x={13} y={22} w={6} h={3} f="#FDE047" />
        </g>
      );

    case 'sw_assassin_chains':
      return (
        <g>
          {/* Twin shadow daggers + emerald binding chain */}
          <Px x={7} y={18} w={3} h={3} f="#34D399" />
          <Px x={10} y={16} w={3} h={2} f="#6EE7B7" />
          <Px x={19} y={16} w={3} h={2} f="#6EE7B7" />
          <Px x={22} y={18} w={3} h={3} f="#34D399" />
          <Px x={12} y={14} w={8} h={2} f="#A7F3D0" />
          {/* Crossed daggers */}
          <Px x={9} y={9} w={2} h={2} f="#E2E8F0" />
          <Px x={11} y={11} w={2} h={2} f="#94A3B8" />
          <Px x={13} y={13} w={2} h={2} f="#CBD5E1" />
          <Px x={21} y={9} w={2} h={2} f="#E2E8F0" />
          <Px x={19} y={11} w={2} h={2} f="#94A3B8" />
          <Px x={17} y={13} w={2} h={2} f="#CBD5E1" />
          <Px x={14} y={17} w={4} h={5} f="#10B981" />
          <Px x={15} y={18} w={2} h={3} f="#ECFDF5" />
        </g>
      );

    case 'sw_assassin_blink':
      return (
        <g>
          {/* Crimson-orange nightstep slash */}
          <Px x={7} y={20} w={5} h={3} f="#7C2D12" />
          <Px x={9} y={16} w={5} h={4} f="#EA580C" />
          <Px x={14} y={12} w={6} h={4} f="#F97316" />
          <Px x={18} y={8} w={6} h={4} f="#FDE047" />
          {/* Slash trail */}
          <Px x={8} y={11} w={16} h={2} f="#FB7185" />
          <Px x={12} y={13} w={12} h={2} f="#FFFFFF" />
          <Px x={18} y={18} w={4} h={3} f="#F59E0B" />
          <Px x={21} y={20} w={3} h={2} f="#FEF08A" />
        </g>
      );

    case 'sw_kn_shield_bash':
      return (
        <g>
          {/* Heavy spiked bastion shield smashing earthward */}
          <Px x={8} y={21} w={16} h={4} f="#92400E" />
          <Px x={10} y={22} w={12} h={2} f="#F59E0B" />
          <Px x={9} y={7} w={14} h={13} f={INK} />
          <Px x={10} y={8} w={12} h={11} f="#B45309" />
          <Px x={12} y={9} w={8} h={9} f="#F59E0B" />
          <Px x={14} y={11} w={4} h={5} f="#FEF08A" />
          <Px x={7} y={18} w={3} h={2} f="#FBBF24" />
          <Px x={22} y={18} w={3} h={2} f="#FBBF24" />
        </g>
      );

    case 'sw_kn_fault_cleave':
      return (
        <g>
          {/* Jagged canyon fissure + heavy cleave */}
          <Px x={7} y={19} w={18} h={5} f="#78350F" />
          <Px x={14} y={18} w={4} h={7} f={INK} />
          <Px x={15} y={19} w={2} h={5} f="#FDE047" />
          <Px x={9} y={9} w={4} h={3} f="#F59E0B" />
          <Px x={12} y={11} w={4} h={4} f="#E2E8F0" />
          <Px x={15} y={14} w={4} h={4} f="#FFFFFF" />
          <Px x={18} y={16} w={4} h={4} f="#FBBF24" />
        </g>
      );

    case 'sw_kn_vanguard_thrust':
      return (
        <g>
          {/* Radiant golden lance thrust */}
          <Px x={7} y={14} w={16} h={4} f="#F59E0B" />
          <Px x={8} y={15} w={14} h={2} f="#FEF9C3" />
          <Px x={21} y={13} w={4} h={6} f="#FFFFFF" />
          <Px x={11} y={11} w={2} h={10} f="#FACC15" />
          <Px x={8} y={10} w={2} h={2} f="#FEF08A" />
          <Px x={8} y={20} w={2} h={2} f="#FEF08A" />
        </g>
      );

    case 'sw_kn_retribution':
      return (
        <g>
          {/* Blazing sun-thorn shield + counter arc */}
          <Px x={10} y={8} w={12} h={14} f="#9A3412" />
          <Px x={12} y={10} w={8} h={10} f="#F97316" />
          <Px x={14} y={12} w={4} h={6} f="#FEF08A" />
          <Px x={7} y={13} w={3} h={4} f="#FB923C" />
          <Px x={22} y={13} w={3} h={4} f="#FB923C" />
          <Px x={14} y={6} w={4} h={2} f="#FACC15" />
          <Px x={14} y={22} w={4} h={2} f="#FACC15" />
        </g>
      );

    case 'sw_kn_bastion_wall':
      return (
        <g>
          {/* Twin armored stone tower battlements */}
          <Px x={7} y={11} w={18} h={13} f="#78350F" />
          <Px x={8} y={9} w={4} h={4} f="#D97706" />
          <Px x={14} y={9} w={4} h={4} f="#F59E0B" />
          <Px x={20} y={9} w={4} h={4} f="#D97706" />
          <Px x={9} y={13} w={14} h={9} f="#B45309" />
          <Px x={12} y={15} w={8} h={5} f="#FDE68A" />
          <Px x={14} y={16} w={4} h={3} f="#FFFFFF" />
        </g>
      );

    case 'sw_kn_war_banner':
      return (
        <g>
          {/* Golden war standard & sun crest */}
          <Px x={10} y={7} w={2} h={18} f="#78350F" />
          <Px x={12} y={8} w={12} h={9} f="#D97706" />
          <Px x={13} y={9} w={10} h={7} f="#FACC15" />
          <Px x={16} y={11} w={4} h={3} f="#FFFFFF" />
          <Px x={12} y={17} w={4} h={2} f="#F59E0B" />
          <Px x={19} y={17} w={4} h={2} f="#F59E0B" />
        </g>
      );

    case 'sw_knight_ult':
      return (
        <g>
          {/* Citadel crown + twin golden shields + greatsword */}
          <Px x={7} y={10} w={5} h={12} f="#D97706" />
          <Px x={20} y={10} w={5} h={12} f="#D97706" />
          <Px x={12} y={6} w={8} h={17} f={INK} />
          <Px x={13} y={8} w={6} h={14} f="#FACC15" />
          <Px x={15} y={7} w={2} h={15} f="#FFFFFF" />
          <Px x={10} y={18} w={12} h={3} f="#FEF08A" />
          <Px x={8} y={12} w={2} h={6} f="#FDE68A" />
          <Px x={22} y={12} w={2} h={6} f="#FDE68A" />
        </g>
      );

    case 'sw_as_twin_fang':
      return (
        <g>
          {/* Twin crossed emerald-crimson daggers */}
          <Px x={8} y={20} w={4} h={3} f="#34D399" />
          <Px x={11} y={16} w={4} h={4} f="#E2E8F0" />
          <Px x={15} y={12} w={4} h={4} f="#FFFFFF" />
          <Px x={20} y={20} w={4} h={3} f="#FB7185" />
          <Px x={17} y={16} w={4} h={4} f="#E2E8F0" />
          <Px x={13} y={12} w={4} h={4} f="#FFFFFF" />
          <Px x={10} y={9} w={3} h={3} f="#10B981" />
          <Px x={19} y={9} w={3} h={3} f="#E11D48" />
        </g>
      );

    case 'sw_as_artery_slice':
      return (
        <g>
          {/* Jagged scarlet crescent slash */}
          <Px x={8} y={19} w={4} h={3} f="#9F1239" />
          <Px x={10} y={16} w={5} h={3} f="#E11D48" />
          <Px x={13} y={13} w={6} h={3} f="#FB7185" />
          <Px x={17} y={10} w={6} h={3} f="#FFFFFF" />
          <Px x={19} y={16} w={3} h={3} f="#F97316" />
          <Px x={9} y={10} w={3} h={3} f="#FB7185" />
        </g>
      );

    case 'sw_as_gorge_step':
      return (
        <g>
          {/* Emerald gale dash streak & twin blades */}
          <Px x={7} y={18} w={7} h={2} f="#059669" />
          <Px x={9} y={14} w={10} h={2} f="#34D399" />
          <Px x={12} y={10} w={11} h={2} f="#A7F3D0" />
          <Px x={18} y={8} w={6} h={4} f="#FFFFFF" />
          <Px x={15} y={17} w={7} h={3} f="#10B981" />
        </g>
      );

    case 'sw_as_guillotine':
      return (
        <g>
          {/* Heavy executioner crescent */}
          <Px x={14} y={6} w={4} h={6} f="#9F1239" />
          <Px x={10} y={11} w={12} h={7} f={INK} />
          <Px x={11} y={12} w={10} h={5} f="#E11D48" />
          <Px x={12} y={16} w={8} h={4} f="#FFFFFF" />
          <Px x={8} y={21} w={16} h={3} f="#F59E0B" />
        </g>
      );

    case 'sw_as_smoke_veil':
      return (
        <g>
          {/* Swirling mist cloak & mirage blade */}
          <Px x={8} y={18} w={16} h={5} f="#0369A1" />
          <Px x={10} y={13} w={12} h={6} f="#38BDF8" />
          <Px x={12} y={9} w={8} h={5} f="#BAE6FD" />
          <Px x={14} y={11} w={4} h={8} f="#FFFFFF" />
          <Px x={7} y={12} w={2} h={3} f="#7DD3FC" />
          <Px x={23} y={12} w={2} h={3} f="#7DD3FC" />
        </g>
      );

    case 'sw_as_blood_frenzy':
      return (
        <g>
          {/* Crimson aura fangs */}
          <Px x={9} y={10} w={14} h={12} f="#881337" />
          <Px x={11} y={8} w={3} h={12} f="#F43F5E" />
          <Px x={18} y={8} w={3} h={12} f="#F43F5E" />
          <Px x={14} y={12} w={4} h={8} f="#FDA4AF" />
          <Px x={15} y={14} w={2} h={4} f="#FFFFFF" />
        </g>
      );

    case 'sw_assassin_ult':
      return (
        <g>
          {/* Crimson eclipse ring & 5 shadow daggers */}
          <Px x={10} y={8} w={12} h={14} f="#881337" />
          <Px x={12} y={10} w={8} h={10} f={INK} />
          <Px x={13} y={9} w={6} h={2} f="#FB7185" />
          <Px x={13} y={19} w={6} h={2} f="#E11D48" />
          <Px x={8} y={14} w={5} h={3} f="#FFFFFF" />
          <Px x={19} y={14} w={5} h={3} f="#FFFFFF" />
          <Px x={15} y={7} w={2} h={16} f="#F43F5E" />
          <Px x={15} y={13} w={2} h={4} f="#FFFFFF" />
        </g>
      );

    case 'sw_light_ult':
      return (
        <g>
          {/* Radiant sunburst */}
          <Px x={15} y={5} w={2} h={22} f="#FEF08A" opacity={0.55} />
          <Px x={6} y={14} w={20} h={2} f="#FEF08A" opacity={0.45} />
          <Px x={10} y={10} w={12} h={10} f="#FACC15" opacity={0.35} />
          {/* Winged golden guard */}
          <Px x={7} y={16} w={4} h={3} f="#F59E0B" />
          <Px x={9} y={15} w={4} h={4} f="#FBBF24" />
          <Px x={21} y={16} w={4} h={3} f="#F59E0B" />
          <Px x={19} y={15} w={4} h={4} f="#FBBF24" />
          {/* Ascending radiant greatsword */}
          <Px x={14} y={5} w={4} h={16} f={INK} />
          <Px x={15} y={6} w={2} h={14} f="#FFFFFF" />
          <Px x={13} y={17} w={6} h={2} f="#FDE047" />
          <Px x={15} y={19} w={2} h={6} f="#78350F" />
          <Px x={14} y={24} w={4} h={2} f="#FACC15" />
        </g>
      );

    case 'sw_act2_ult':
      return (
        <g>
          {/* Tectonic sovereign colossus blade shattering earth crown */}
          <Px x={7} y={20} w={18} h={4} f="#92400E" />
          <Px x={9} y={21} w={14} h={2} f="#F59E0B" />
          <Px x={13} y={6} w={6} h={15} f={INK} />
          <Px x={14} y={7} w={4} h={13} f="#FBBF24" />
          <Px x={15} y={7} w={2} h={13} f="#FFFFFF" />
          <Px x={9} y={15} w={14} h={3} f="#D97706" />
          <Px x={11} y={16} w={10} h={1} f="#FEF08A" />
        </g>
      );

    // ================= MAGE LIGHT =================
    case 'mg_earth_spire':
      return (
        <g>
          {/* Magic ring base */}
          <Px x={7} y={22} w={18} h={3} f="#92400E" />
          <Px x={9} y={23} w={14} h={1} f="#FBBF24" />
          {/* Erupting stone monolith spires */}
          <Px x={7} y={14} w={5} h={9} f="#B45309" />
          <Px x={8} y={12} w={3} h={3} f="#D97706" />
          <Px x={20} y={13} w={5} h={10} f="#B45309" />
          <Px x={21} y={11} w={3} h={3} f="#F59E0B" />
          <Px x={12} y={8} w={8} h={15} f={INK} />
          <Px x={13} y={9} w={6} h={14} f="#F59E0B" />
          <Px x={14} y={6} w={4} h={4} f="#FBBF24" />
          <Px x={15} y={7} w={2} h={12} f="#FEF08A" />
          <Px x={15} y={11} w={2} h={3} f="#FFFFFF" />
        </g>
      );

    case 'mg_fire_orb':
      return (
        <g>
          {/* Solar flare corona */}
          <Px x={12} y={6} w={8} h={3} f="#EA580C" />
          <Px x={8} y={9} w={14} h={13} f="#DC2626" />
          <Px x={7} y={12} w={17} h={8} f="#EA580C" />
          {/* Incandescent fireball */}
          <Px x={10} y={10} w={12} h={11} f="#F97316" />
          <Px x={12} y={12} w={8} h={8} f="#FACC15" />
          <Px x={13} y={13} w={6} h={5} f="#FEF08A" />
          <Px x={15} y={14} w={3} h={3} f="#FFFFFF" />
          {/* Orbiting pixel sparks */}
          <Px x={8} y={8} w={2} h={2} f="#FDE047" />
          <Px x={23} y={9} w={2} h={2} f="#FDBA74" />
          <Px x={22} y={21} w={2} h={2} f="#FB923C" />
        </g>
      );

    case 'mg_water_lance':
      return (
        <g>
          {/* Frost swirl base */}
          <Px x={8} y={18} w={16} h={5} f="#0369A1" opacity={0.75} />
          <Px x={10} y={21} w={12} h={2} f="#38BDF8" />
          {/* Clustered crystalline ice lances */}
          <Px x={8} y={17} w={3} h={3} f="#7DD3FC" />
          <Px x={10} y={15} w={3} h={3} f="#BAE6FD" />
          <Px x={12} y={13} w={3} h={3} f="#E0F2FE" />
          <Px x={14} y={11} w={3} h={3} f="#FFFFFF" />
          <Px x={16} y={9} w={3} h={3} f="#E0F2FE" />
          <Px x={18} y={7} w={4} h={3} f="#FFFFFF" />
          {/* Secondary shard */}
          <Px x={15} y={17} w={3} h={3} f="#38BDF8" />
          <Px x={17} y={15} w={3} h={3} f="#BAE6FD" />
          <Px x={19} y={13} w={3} h={3} f="#FFFFFF" />
          <Px x={9} y={9} w={2} h={2} f="#E0F2FE" />
          <Px x={22} y={19} w={2} h={2} f="#7DD3FC" />
        </g>
      );

    case 'mg_air_vortex':
      return (
        <g>
          {/* Pixel hurricane spiral */}
          <Px x={9} y={7} w={14} h={3} f="#34D399" />
          <Px x={7} y={10} w={4} h={10} f="#10B981" />
          <Px x={21} y={10} w={4} h={10} f="#6EE7B7" />
          <Px x={9} y={20} w={14} h={3} f="#34D399" />
          <Px x={11} y={11} w={10} h={2} f="#A7F3D0" />
          <Px x={11} y={17} w={8} h={2} f="#6EE7B7" />
          <Px x={19} y={13} w={2} h={5} f="#A7F3D0" />
          {/* Eye of storm */}
          <Px x={14} y={14} w={4} h={3} f="#ECFDF5" />
          <Px x={15} y={15} w={2} h={1} f="#FFFFFF" />
        </g>
      );

    case 'mg_cleric_sanctuary':
      return (
        <g>
          {/* Radiant golden sanctuary arch & halo */}
          <Px x={10} y={7} w={12} h={3} f="#FDE047" />
          <Px x={8} y={10} w={4} h={12} f="#FACC15" />
          <Px x={20} y={10} w={4} h={12} f="#FACC15" />
          <Px x={12} y={11} w={8} h={11} f="#713F12" />
          <Px x={15} y={11} w={2} h={10} f="#FFFFFF" />
          <Px x={12} y={15} w={8} h={2} f="#FEF08A" />
          <Px x={7} y={22} w={18} h={3} f="#F59E0B" />
        </g>
      );

    case 'mg_cleric_chains':
      return (
        <g>
          {/* Golden-earth penance chains & rune lock */}
          <Px x={7} y={9} w={4} h={3} f="#FBBF24" />
          <Px x={21} y={9} w={4} h={3} f="#FBBF24" />
          <Px x={7} y={20} w={4} h={3} f="#D97706" />
          <Px x={21} y={20} w={4} h={3} f="#D97706" />
          <Px x={10} y={12} w={3} h={2} f="#FDE68A" />
          <Px x={19} y={12} w={3} h={2} f="#FDE68A" />
          <Px x={10} y={18} w={3} h={2} f="#F59E0B" />
          <Px x={19} y={18} w={3} h={2} f="#F59E0B" />
          <Px x={13} y={13} w={6} h={6} f={INK} />
          <Px x={14} y={14} w={4} h={4} f="#F59E0B" />
          <Px x={15} y={15} w={2} h={2} f="#FFFFFF" />
        </g>
      );

    case 'mg_sorcerer_freeze':
      return (
        <g>
          {/* Permafrost crystal prison */}
          <Px x={14} y={6} w={4} h={4} f="#E0F2FE" />
          <Px x={10} y={9} w={12} h={13} f="#0284C7" />
          <Px x={12} y={10} w={8} h={11} f="#38BDF8" />
          <Px x={8} y={13} w={2} h={8} f="#7DD3FC" />
          <Px x={22} y={13} w={2} h={8} f="#7DD3FC" />
          <Px x={11} y={15} w={10} h={2} f="#FFFFFF" />
          <Px x={15} y={10} w={2} h={11} f="#E0F2FE" />
          <Px x={8} y={22} w={16} h={3} f="#BAE6FD" />
        </g>
      );

    case 'mg_sorcerer_meteor':
      return (
        <g>
          {/* Falling crimson cataclysm meteor */}
          <Px x={8} y={7} w={5} h={3} f="#F97316" />
          <Px x={10} y={9} w={6} h={4} f="#EA580C" />
          <Px x={16} y={7} w={3} h={3} f="#FDE047" />
          <Px x={13} y={12} w={10} h={9} f={INK} />
          <Px x={14} y={13} w={8} h={7} f="#DC2626" />
          <Px x={15} y={14} w={6} h={5} f="#F97316" />
          <Px x={16} y={15} w={4} h={3} f="#FEF08A" />
          <Px x={8} y={22} w={16} h={3} f="#FB923C" />
          <Px x={11} y={23} w={10} h={2} f="#FEF08A" />
        </g>
      );

    case 'mg_cl_searing_hymn':
      return (
        <g>
          <Px x={10} y={9} w={12} h={13} f="#047857" />
          <Px x={12} y={7} w={8} h={4} f="#34D399" />
          <Px x={14} y={10} w={4} h={10} f="#FEF08A" />
          <Px x={11} y={14} w={10} h={2} f="#FFFFFF" />
          <Px x={8} y={11} w={2} h={4} f="#FBBF24" />
          <Px x={22} y={11} w={2} h={4} f="#FBBF24" />
        </g>
      );

    case 'mg_cl_judgement_mace':
      return (
        <g>
          <Px x={15} y={14} w={2} h={10} f="#78350F" />
          <Px x={10} y={8} w={12} h={7} f={INK} />
          <Px x={11} y={9} w={10} h={5} f="#F59E0B" />
          <Px x={14} y={7} w={4} h={9} f="#FEF08A" />
          <Px x={8} y={21} w={16} h={3} f="#D97706" />
        </g>
      );

    case 'mg_cl_radiant_lance':
      return (
        <g>
          <Px x={15} y={6} w={2} h={18} f="#FDE047" />
          <Px x={14} y={7} w={4} h={5} f="#FFFFFF" />
          <Px x={10} y={14} w={12} h={2} f="#FEF08A" />
          <Px x={9} y={19} w={14} h={3} f="#F59E0B" />
        </g>
      );

    case 'mg_cl_sunfire_purge':
      return (
        <g>
          <Px x={11} y={8} w={10} h={13} f="#EA580C" />
          <Px x={13} y={10} w={6} h={9} f="#FACC15" />
          <Px x={14} y={12} w={4} h={5} f="#FFFFFF" />
          <Px x={8} y={19} w={16} h={4} f="#F97316" />
        </g>
      );

    case 'mg_cl_dawn_aegis':
      return (
        <g>
          <Px x={9} y={8} w={14} h={14} f="#065F46" />
          <Px x={10} y={9} w={12} h={12} f="#34D399" />
          <Px x={12} y={11} w={8} h={8} f="#A7F3D0" />
          <Px x={15} y={12} w={2} h={6} f="#FFFFFF" />
          <Px x={13} y={14} w={6} h={2} f="#FFFFFF" />
        </g>
      );

    case 'mg_cl_sanctified_prayer':
      return (
        <g>
          <Px x={10} y={7} w={12} h={3} f="#FEF08A" />
          <Px x={12} y={12} w={8} h={10} f="#10B981" />
          <Px x={15} y={13} w={2} h={8} f="#FFFFFF" />
          <Px x={12} y={16} w={8} h={2} f="#FFFFFF" />
          <Px x={8} y={15} w={3} h={4} f="#6EE7B7" />
          <Px x={21} y={15} w={3} h={4} f="#6EE7B7" />
        </g>
      );

    case 'mg_cleric_ult':
      return (
        <g>
          {/* Radiant Cathedral Spire & Halo */}
          <Px x={9} y={12} w={14} h={12} f="#065F46" />
          <Px x={11} y={8} w={10} h={15} f="#10B981" />
          <Px x={14} y={6} w={4} h={18} f="#FEF08A" />
          <Px x={10} y={14} w={12} h={3} f="#FFFFFF" />
          <Px x={7} y={16} w={3} h={7} f="#34D399" />
          <Px x={22} y={16} w={3} h={7} f="#34D399" />
        </g>
      );

    case 'mg_sr_magma_barrage':
      return (
        <g>
          <Px x={8} y={10} w={5} h={5} f="#F97316" />
          <Px x={18} y={8} w={6} h={6} f="#EA580C" />
          <Px x={12} y={16} w={7} h={6} f="#FACC15" />
          <Px x={14} y={18} w={3} h={3} f="#FFFFFF" />
          <Px x={20} y={17} w={4} h={4} f="#DC2626" />
        </g>
      );

    case 'mg_sr_shatterstorm':
      return (
        <g>
          <Px x={9} y={9} w={14} h={14} f="#0284C7" />
          <Px x={12} y={7} w={8} h={17} f="#38BDF8" />
          <Px x={7} y={13} w={18} h={5} f="#BAE6FD" />
          <Px x={14} y={13} w={4} h={5} f="#FFFFFF" />
        </g>
      );

    case 'mg_sr_tectonic_rupture':
      return (
        <g>
          <Px x={8} y={20} w={16} h={4} f="#78350F" />
          <Px x={10} y={12} w={4} h={9} f="#D97706" />
          <Px x={14} y={8} w={4} h={14} f="#FBBF24" />
          <Px x={18} y={13} w={4} h={8} f="#D97706" />
          <Px x={15} y={10} w={2} h={10} f="#FFFFFF" />
        </g>
      );

    case 'mg_sr_void_bolt':
      return (
        <g>
          <Px x={8} y={18} w={5} h={3} f="#4F46E5" />
          <Px x={12} y={14} w={6} h={4} f="#818CF8" />
          <Px x={17} y={9} w={6} h={5} f="#A5B4FC" />
          <Px x={19} y={10} w={3} h={3} f="#FFFFFF" />
          <Px x={10} y={9} w={3} h={3} f="#34D399" />
        </g>
      );

    case 'mg_sr_mana_ward':
      return (
        <g>
          <Px x={14} y={7} w={4} h={18} f="#0284C7" />
          <Px x={9} y={11} w={14} h={10} f="#38BDF8" />
          <Px x={12} y={13} w={8} h={6} f="#E0F2FE" />
          <Px x={14} y={14} w={4} h={4} f="#FFFFFF" />
        </g>
      );

    case 'mg_sr_overcharge':
      return (
        <g>
          <Px x={15} y={6} w={3} h={8} f="#A5B4FC" />
          <Px x={12} y={12} w={7} h={4} f="#FFFFFF" />
          <Px x={14} y={16} w={4} h={9} f="#818CF8" />
          <Px x={8} y={10} w={3} h={4} f="#F97316" />
          <Px x={21} y={18} w={3} h={4} f="#FACC15" />
        </g>
      );

    case 'mg_sorcerer_ult':
      return (
        <g>
          {/* Sunforge Cataclysm orb */}
          <Px x={8} y={9} w={16} h={14} f="#4338CA" />
          <Px x={10} y={10} w={12} h={12} f="#DC2626" />
          <Px x={12} y={12} w={8} h={8} f="#F97316" />
          <Px x={14} y={14} w={4} h={4} f="#FEF08A" />
          <Px x={15} y={15} w={2} h={2} f="#FFFFFF" />
          <Px x={7} y={7} w={3} h={3} f="#FDE047" />
          <Px x={22} y={7} w={3} h={3} f="#FDE047" />
        </g>
      );

    case 'mg_light_ult':
      return (
        <g>
          {/* Golden astrolabe ring & radiant prism */}
          <Px x={8} y={20} w={16} h={4} f="#B45309" />
          <Px x={10} y={21} w={12} h={2} f="#FDE047" />
          <Px x={15} y={6} w={2} h={3} f="#FFFFFF" />
          <Px x={13} y={9} w={6} h={4} f="#FEF9C3" />
          <Px x={11} y={13} w={10} h={5} f="#FEF08A" />
          <Px x={13} y={18} w={6} h={4} f="#F59E0B" />
          <Px x={15} y={22} w={2} h={2} f="#D97706" />
          <Px x={12} y={13} w={4} h={4} f="#FFFFFF" />
          {/* Floating motes */}
          <Px x={7} y={12} w={2} h={3} f="#FEF9C3" />
          <Px x={23} y={12} w={2} h={3} f="#FEF9C3" />
        </g>
      );

    case 'mg_act2_ult':
      return (
        <g>
          {/* Astral Convergence twin earthen rings & amber core */}
          <Px x={8} y={12} w={16} h={8} f="#92400E" />
          <Px x={12} y={8} w={8} h={16} f="#D97706" />
          <Px x={10} y={10} w={12} h={12} f="#FDE68A" />
          <Px x={13} y={13} w={6} h={6} f="#F59E0B" />
          <Px x={15} y={14} w={2} h={4} f="#FFFFFF" />
          <Px x={14} y={15} w={4} h={2} f="#FFFFFF" />
        </g>
      );

    // ================= DARK SKILLS =================
    case 'sw_blight_rend':
    case 'mg_blight_bloom':
      return (
        <g>
          <Px x={8} y={18} w={16} h={5} f="#365314" />
          <Px x={11} y={10} w={10} h={9} f="#65A30D" />
          <Px x={13} y={8} w={6} h={3} f="#84CC16" />
          <Px x={13} y={12} w={6} h={5} f="#A3E635" />
          <Px x={15} y={13} w={2} h={3} f="#ECFCCB" />
          <Px x={8} y={10} w={2} h={3} f="#BEF264" />
          <Px x={22} y={11} w={2} h={3} f="#BEF264" />
          {skill.classType === 'swordsman' && (
            <>
              <Px x={9} y={20} w={3} h={3} f="#D9F99D" />
              <Px x={12} y={17} w={3} h={3} f="#ECFCCB" />
              <Px x={15} y={14} w={3} h={3} f="#D9F99D" />
              <Px x={18} y={11} w={4} h={3} f="#FFFFFF" />
            </>
          )}
        </g>
      );

    case 'sw_shadow_strike':
    case 'mg_shadow_grasp':
      return (
        <g>
          <Px x={8} y={10} w={16} h={13} f="#1E1B4B" />
          <Px x={10} y={8} w={12} h={4} f="#4338CA" />
          <Px x={11} y={14} w={3} h={8} f="#6366F1" />
          <Px x={15} y={11} w={3} h={11} f="#818CF8" />
          <Px x={19} y={14} w={3} h={8} f="#6366F1" />
          <Px x={14} y={15} w={4} h={3} f="#C7D2FE" />
          {skill.classType === 'swordsman' && (
            <>
              <Px x={8} y={20} w={4} h={2} f="#C7D2FE" />
              <Px x={12} y={17} w={4} h={2} f="#E0E7FF" />
              <Px x={16} y={14} w={4} h={2} f="#FFFFFF" />
              <Px x={20} y={11} w={4} h={2} f="#C7D2FE" />
            </>
          )}
        </g>
      );

    case 'sw_ash_exec':
    case 'mg_ash_rain':
      return (
        <g>
          <Px x={8} y={8} w={3} h={5} f="#F87171" />
          <Px x={14} y={7} w={3} h={6} f="#FCA5A5" />
          <Px x={21} y={9} w={3} h={5} f="#EF4444" />
          <Px x={9} y={15} w={14} h={8} f="#7F1D1D" />
          <Px x={11} y={16} w={10} h={6} f="#DC2626" />
          <Px x={13} y={17} w={6} h={4} f="#F97316" />
          <Px x={15} y={18} w={2} h={2} f="#FEF08A" />
        </g>
      );

    case 'sw_void_sever':
    case 'mg_void_collapse':
    default: {
      const pal = ELEMENT_PALETTES[skill.element];
      const isSword = skill.classType === 'swordsman';
      return (
        <g>
          <Px x={9} y={9} w={14} h={14} f={pal.bgTop} />
          <Px x={11} y={11} w={10} h={10} f={pal.ring} />
          <Px x={13} y={13} w={6} h={6} f={INK} />
          {isSword ? (
            <>
              <Px x={8} y={21} w={3} h={3} f={pal.glow} />
              <Px x={11} y={18} w={3} h={3} f={pal.ringLight} />
              <Px x={14} y={15} w={3} h={3} f="#FFFFFF" />
              <Px x={17} y={12} w={3} h={3} f={pal.ringLight} />
              <Px x={20} y={9} w={3} h={3} f={pal.glow} />
            </>
          ) : (
            <>
              <Px x={14} y={8} w={4} h={16} f={pal.glow} />
              <Px x={8} y={14} w={16} h={4} f={pal.glow} />
              <Px x={14} y={14} w={4} h={4} f={pal.ringLight} />
              <Px x={15} y={15} w={2} h={2} f="#FFFFFF" />
            </>
          )}
        </g>
      );
    }
  }
}

export const SkillEmblem: React.FC<SkillEmblemProps> = ({
  skill,
  size = 54,
  rarity = 'common',
  stars = 0,
  sealed = false,
  unlocked = true,
  equipped = false,
}) => {
  const pal = ELEMENT_PALETTES[skill.element];
  const rarHex = RARITY_CONFIG[rarity]?.hex ?? '#9CA3AF';
  const isLockedDark = sealed || !unlocked;
  const starCount = unlocked && !sealed ? Math.max(0, Math.min(5, stars)) : 0;

  const rimColor = isLockedDark
    ? '#475569'
    : rarity === 'immortal'
    ? '#F472B6'
    : rarHex;
  const rimAlt = isLockedDark
    ? '#475569'
    : rarity === 'immortal'
    ? '#38BDF8'
    : rimColor;
  const rimAlt2 = isLockedDark
    ? '#475569'
    : rarity === 'immortal'
    ? '#FACC15'
    : rimColor;
  const innerRim = isLockedDark ? '#64748B' : pal.ringLight;
  const bgTop = isLockedDark ? '#1E2430' : pal.bgTop;
  const bgBot = isLockedDark ? '#0B0E14' : pal.bgBot;

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${
        isLockedDark ? 'opacity-70 grayscale-[0.45]' : ''
      }`}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        shapeRendering="crispEdges"
        className="pixelated overflow-visible"
      >
        {/* Outer Pixel-Stepped Octagonal Medallion Backing */}
        <Px x={9} y={1} w={14} h={1} f={INK} />
        <Px x={6} y={2} w={20} h={1} f={INK} />
        <Px x={4} y={3} w={24} h={2} f={INK} />
        <Px x={2} y={5} w={28} h={4} f={INK} />
        <Px x={1} y={9} w={30} h={14} f={INK} />
        <Px x={2} y={23} w={28} h={4} f={INK} />
        <Px x={4} y={27} w={24} h={2} f={INK} />
        <Px x={6} y={29} w={20} h={1} f={INK} />
        <Px x={9} y={30} w={14} h={1} f={INK} />

        {/* Colored Pixel Rarity Rim */}
        <Px x={9} y={2} w={14} h={1} f={rimColor} />
        <Px x={6} y={3} w={3} h={1} f={rimColor} />
        <Px x={23} y={3} w={3} h={1} f={rimAlt} />
        <Px x={4} y={4} w={2} h={1} f={rimColor} />
        <Px x={26} y={4} w={2} h={1} f={rimAlt} />
        <Px x={3} y={5} w={1} h={4} f={rimColor} />
        <Px x={28} y={5} w={1} h={4} f={rimAlt} />
        <Px x={2} y={9} w={1} h={14} f={rimColor} />
        <Px x={29} y={9} w={1} h={14} f={rimAlt2} />
        <Px x={3} y={23} w={1} h={4} f={rimAlt} />
        <Px x={28} y={23} w={1} h={4} f={rimAlt2} />
        <Px x={4} y={27} w={2} h={1} f={rimAlt} />
        <Px x={26} y={27} w={2} h={1} f={rimAlt2} />
        <Px x={6} y={28} w={3} h={1} f={rimAlt} />
        <Px x={23} y={28} w={3} h={1} f={rimAlt2} />
        <Px x={9} y={29} w={14} h={1} f={rimAlt2} />

        {/* Inner Element Rim & Stepped Pixel Field */}
        <Px x={9} y={3} w={14} h={1} f={innerRim} opacity={0.75} />
        <Px x={6} y={4} w={20} h={1} f={bgTop} />
        <Px x={4} y={5} w={24} h={12} f={bgTop} />
        <Px x={3} y={9} w={26} h={8} f={bgTop} />
        <Px x={3} y={17} w={26} h={6} f={bgBot} />
        <Px x={4} y={23} w={24} h={4} f={bgBot} />
        <Px x={6} y={27} w={20} h={1} f={bgBot} />
        <Px x={9} y={28} w={14} h={1} f={innerRim} opacity={0.55} />

        {/* Ultimate Thick Corner Jewels */}
        {skill.isUltimate && !isLockedDark && (
          <g>
            <Px x={15} y={1} w={2} h={2} f="#FEF08A" />
            <Px x={15} y={29} w={2} h={2} f="#F59E0B" />
            <Px x={1} y={15} w={2} h={2} f="#FEF08A" />
            <Px x={29} y={15} w={2} h={2} f="#F59E0B" />
          </g>
        )}

        {/* Crisp Pixel Skill Sprite */}
        {renderPixelSkillArtwork(skill)}

        {/* Top Specular Pixel Glint */}
        <Px x={10} y={5} w={12} h={1} f="#FFFFFF" opacity={0.22} />
        <Px x={12} y={6} w={8} h={1} f="#FFFFFF" opacity={0.1} />

        {/* Equipped Gold Pixel Corner Brackets */}
        {equipped && !isLockedDark && (
          <g>
            <Px x={8} y={1} w={4} h={1} f="#B9D86A" />
            <Px x={20} y={1} w={4} h={1} f="#B9D86A" />
            <Px x={8} y={30} w={4} h={1} f="#B9D86A" />
            <Px x={20} y={30} w={4} h={1} f="#B9D86A" />
            <Px x={1} y={8} w={1} h={4} f="#B9D86A" />
            <Px x={30} y={8} w={1} h={4} f="#B9D86A" />
            <Px x={1} y={20} w={1} h={4} f="#B9D86A" />
            <Px x={30} y={20} w={1} h={4} f="#B9D86A" />
          </g>
        )}

        {/* Up to 5 Pixel Ascension Stars along Left Edge */}
        {starCount > 0 &&
          Array.from({ length: starCount }).map((_, idx) => {
            const sy = 5 + idx * 5;
            const sx = idx === 2 ? 0 : 1;
            return (
              <g key={idx}>
                <Px x={sx} y={sy} w={3} h={3} f={INK} />
                <Px x={sx + 1} y={sy} w={1} h={3} f="#FACC15" />
                <Px x={sx} y={sy + 1} w={3} h={1} f="#FACC15" />
                <Px x={sx + 1} y={sy + 1} w={1} h={1} f="#FEF9C3" />
              </g>
            );
          })}
      </svg>

      {/* Sealed / Locked Pixel Badge Overlay */}
      {isLockedDark && (
        <span className="absolute inset-0 flex items-center justify-center text-[9px] font-extrabold font-pixel text-slate-200 drop-shadow-[0_1px_2px_rgba(0,0,0,1)]">
          {sealed ? 'Sealed' : 'Locked'}
        </span>
      )}
    </div>
  );
};
