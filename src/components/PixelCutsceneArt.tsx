import React from 'react';
import { HeroClassId, HeroGender } from '../types/game';
import { StoryExpressionId, StoryPortraitId } from '../data/storyData';
import { LanternTone } from './GameArt';

interface PixelPortraitProps {
  portraitId: StoryPortraitId;
  expression?: StoryExpressionId;
  heroClass?: HeroClassId;
  heroGender?: HeroGender;
  lanternTone?: LanternTone;
  active?: boolean;
  talking?: boolean;
  flipX?: boolean;
  size?: number;
}

interface PortraitPalette {
  bg1: string;
  bg2: string;
  skin: string;
  skinShadow: string;
  hair: string;
  cloak: string;
  cloakTrim: string;
  eye: string;
  accent: string;
}

const PALETTES: Record<StoryPortraitId, PortraitPalette> = {
  narrator: {
    bg1: '#0B1120',
    bg2: '#172033',
    skin: '#94A3B8',
    skinShadow: '#475569',
    hair: '#CBD5E1',
    cloak: '#1E293B',
    cloakTrim: '#F59E0B',
    eye: '#FDE68A',
    accent: '#38BDF8',
  },
  hero: {
    bg1: '#0F172A',
    bg2: '#1E293B',
    skin: '#E2B49A',
    skinShadow: '#B9836A',
    hair: '#334155',
    cloak: '#1F2937',
    cloakTrim: '#B9D86A',
    eye: '#F8FAFC',
    accent: '#94A3B8',
  },
  vesper: {
    bg1: '#111827',
    bg2: '#1F2437',
    skin: '#E7C1AE',
    skinShadow: '#B48874',
    hair: '#312E81',
    cloak: '#1E1B4B',
    cloakTrim: '#F59E0B',
    eye: '#BAE6FD',
    accent: '#FBBF24',
  },
  vance: {
    bg1: '#0F172A',
    bg2: '#1E293B',
    skin: '#D6A68D',
    skinShadow: '#9F715B',
    hair: '#CBD5E1',
    cloak: '#1E3A5F',
    cloakTrim: '#FBBF24',
    eye: '#E2E8F0',
    accent: '#94A3B8',
  },
  rowan: {
    bg1: '#111827',
    bg2: '#1F2937',
    skin: '#D49E82',
    skinShadow: '#9D6C53',
    hair: '#451A03',
    cloak: '#292524',
    cloakTrim: '#0EA5E9',
    eye: '#FDE68A',
    accent: '#D97706',
  },
  lyra: {
    bg1: '#0C1628',
    bg2: '#172542',
    skin: '#F1D4C5',
    skinShadow: '#C7A08E',
    hair: '#475569',
    cloak: '#E0F2FE',
    cloakTrim: '#38BDF8',
    eye: '#7DD3FC',
    accent: '#BAE6FD',
  },
  garrik: {
    bg1: '#1C1410',
    bg2: '#2C1E16',
    skin: '#CFA084',
    skinShadow: '#966A52',
    hair: '#78350F',
    cloak: '#57534E',
    cloakTrim: '#F59E0B',
    eye: '#FEF3C7',
    accent: '#A8A29E',
  },
  orlov: {
    bg1: '#1A161F',
    bg2: '#272030',
    skin: '#E4C4B4',
    skinShadow: '#AE8B7A',
    hair: '#3F3F46',
    cloak: '#4C1D95',
    cloakTrim: '#FBBF24',
    eye: '#E4E4E7',
    accent: '#FDE047',
  },
  mercer: {
    bg1: '#1B1114',
    bg2: '#2B181C',
    skin: '#CFA48D',
    skinShadow: '#946A56',
    hair: '#27272A',
    cloak: '#3F3F46',
    cloakTrim: '#DC2626',
    eye: '#FCA5A5',
    accent: '#EF4444',
  },
  siegebreaker: {
    bg1: '#07131E',
    bg2: '#0F2233',
    skin: '#475569',
    skinShadow: '#1E293B',
    hair: '#0F172A',
    cloak: '#0F172A',
    cloakTrim: '#22D3EE',
    eye: '#67E8F9',
    accent: '#06B6D4',
  },
  valkor: {
    bg1: '#091526',
    bg2: '#13243C',
    skin: '#64748B',
    skinShadow: '#334155',
    hair: '#1E293B',
    cloak: '#1E293B',
    cloakTrim: '#38BDF8',
    eye: '#7DD3FC',
    accent: '#A855F7',
  },
  pyra: {
    bg1: '#1F0B0B',
    bg2: '#361210',
    skin: '#C98A72',
    skinShadow: '#8A5240',
    hair: '#7F1D1D',
    cloak: '#271313',
    cloakTrim: '#F97316',
    eye: '#FDE047',
    accent: '#FB7185',
  },
  thalassa: {
    bg1: '#0D0B1F',
    bg2: '#1B1538',
    skin: '#A5B4FC',
    skinShadow: '#6366F1',
    hair: '#312E81',
    cloak: '#1E1B4B',
    cloakTrim: '#C084FC',
    eye: '#F5D0FE',
    accent: '#E879F9',
  },
  malakor: {
    bg1: '#120C1F',
    bg2: '#221638',
    skin: '#D6D3D1',
    skinShadow: '#9CA3AF',
    hair: '#18181B',
    cloak: '#3F3F46',
    cloakTrim: '#F8FAFC',
    eye: '#E879F9',
    accent: '#C084FC',
  },
  dune_reaver: {
    bg1: '#1F1108',
    bg2: '#3B1E0D',
    skin: '#B45309',
    skinShadow: '#78350F',
    hair: '#292524',
    cloak: '#451A03',
    cloakTrim: '#F59E0B',
    eye: '#FDE68A',
    accent: '#EA580C',
  },
  strait_breaker: {
    bg1: '#1A1310',
    bg2: '#2E211B',
    skin: '#78716C',
    skinShadow: '#44403C',
    hair: '#1C1917',
    cloak: '#292524',
    cloakTrim: '#D97706',
    eye: '#C084FC',
    accent: '#A855F7',
  },
  stone_marshal: {
    bg1: '#0E1C16',
    bg2: '#173026',
    skin: '#94A3B8',
    skinShadow: '#475569',
    hair: '#1E293B',
    cloak: '#064E3B',
    cloakTrim: '#FBBF24',
    eye: '#6EE7B7',
    accent: '#10B981',
  },
  ironvein_warden: {
    bg1: '#150E24',
    bg2: '#24173D',
    skin: '#64748B',
    skinShadow: '#334155',
    hair: '#18181B',
    cloak: '#1E1B4B',
    cloakTrim: '#A855F7',
    eye: '#E879F9',
    accent: '#7C3AED',
  },
  sunforge_archon: {
    bg1: '#231009',
    bg2: '#3E1A0E',
    skin: '#D97706',
    skinShadow: '#92400E',
    hair: '#451A03',
    cloak: '#450A0A',
    cloakTrim: '#FACC15',
    eye: '#FEF08A',
    accent: '#F97316',
  },
  bramok: {
    bg1: '#180B1A',
    bg2: '#2E1629',
    skin: '#57534E',
    skinShadow: '#292524',
    hair: '#1C1917',
    cloak: '#292524',
    cloakTrim: '#F59E0B',
    eye: '#FACC15',
    accent: '#E879F9',
  },
};

export const PixelPortraitBust: React.FC<PixelPortraitProps> = ({
  portraitId,
  expression = 'neutral',
  heroClass = 'swordsman',
  heroGender = 'boy',
  lanternTone = 'amber',
  active = true,
  talking = false,
  flipX = false,
  size = 112,
}) => {
  const pal = PALETTES[portraitId] ?? PALETTES.hero;
  const vesperFlame =
    lanternTone === 'violet'
      ? '#C084FC'
      : lanternTone === 'cyan'
      ? '#38BDF8'
      : '#FBBF24';

  const heroTrim = heroClass === 'mage' ? '#60A5FA' : '#B9D86A';

  return (
    <div
      className={`relative select-none transition-all duration-150 ${
        active ? 'opacity-100 scale-105' : 'opacity-55 brightness-75 scale-95'
      } ${talking && active ? 'animate-breathe' : ''}`}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        shapeRendering="crispEdges"
        className="pixelated block border-2 border-[#05070B] bg-[#090C14] shadow-lg"
        style={{ transform: flipX ? 'scaleX(-1)' : undefined }}
      >
        {/* Pixel Backdrop */}
        <rect x="0" y="0" width="32" height="32" fill={pal.bg1} />
        <rect x="2" y="2" width="28" height="28" fill={pal.bg2} />
        <rect x="1" y="1" width="30" height="1" fill="#334155" />
        <rect x="1" y="30" width="30" height="1" fill="#0F172A" />

        {portraitId === 'narrator' ? (
          <>
            {/* Astralis Dual-World Pixel Crest */}
            <rect x="10" y="6" width="12" height="1" fill="#FDE68A" />
            <rect x="8" y="7" width="16" height="8" fill="#1E3A8A" />
            <rect x="10" y="8" width="12" height="6" fill="#38BDF8" />
            <rect x="12" y="9" width="8" height="3" fill="#FDE68A" />
            <rect x="7" y="15" width="18" height="2" fill="#0F172A" />
            <rect x="13" y="15" width="6" height="2" fill="#C084FC" />
            <rect x="8" y="17" width="16" height="8" fill="#31102F" />
            <rect x="10" y="18" width="12" height="6" fill="#6B21A8" />
            <rect x="12" y="20" width="8" height="2" fill="#E879F9" />
            <rect x="10" y="25" width="12" height="1" fill="#94A3B8" />
          </>
        ) : (
          <>
            {/* Shoulders & Cloak (Gear-Agnostic for Hero) */}
            <rect x="5" y="22" width="22" height="10" fill={pal.cloak} />
            <rect x="6" y="21" width="20" height="2" fill={pal.cloak} />
            <rect
              x="7"
              y="22"
              width="18"
              height="2"
              fill={portraitId === 'hero' ? heroTrim : pal.cloakTrim}
            />
            <rect x="13" y="24" width="6" height="8" fill={pal.bg1} opacity="0.35" />

            {/* Neck */}
            <rect x="13" y="18" width="6" height="4" fill={pal.skinShadow} />

            {/* Horns / Hoods / Caps behind head */}
            {(portraitId === 'siegebreaker' ||
              portraitId === 'valkor' ||
              portraitId === 'ironvein_warden' ||
              portraitId === 'bramok') && (
              <>
                <rect x="7" y="5" width="3" height="6" fill={pal.cloakTrim} />
                <rect x="22" y="5" width="3" height="6" fill={pal.cloakTrim} />
                <rect
                  x="8"
                  y="3"
                  width="2"
                  height="3"
                  fill={portraitId === 'bramok' ? '#FDE047' : '#E2E8F0'}
                />
                <rect
                  x="22"
                  y="3"
                  width="2"
                  height="3"
                  fill={portraitId === 'bramok' ? '#FDE047' : '#E2E8F0'}
                />
              </>
            )}
            {(portraitId === 'pyra' ||
              portraitId === 'sunforge_archon' ||
              portraitId === 'stone_marshal' ||
              portraitId === 'strait_breaker') && (
              <>
                <rect x="8" y="5" width="2" height="5" fill={pal.cloakTrim} />
                <rect x="22" y="5" width="2" height="5" fill={pal.cloakTrim} />
                <rect x="9" y="3" width="2" height="3" fill={pal.accent} />
                <rect x="21" y="3" width="2" height="3" fill={pal.accent} />
              </>
            )}
            {portraitId === 'thalassa' && (
              <>
                <rect x="10" y="3" width="2" height="5" fill="#C084FC" />
                <rect x="15" y="2" width="2" height="6" fill="#F5D0FE" />
                <rect x="20" y="3" width="2" height="5" fill="#C084FC" />
              </>
            )}
            {(portraitId === 'hero' || portraitId === 'lyra') && (
              <>
                <rect x="8" y="6" width="16" height="14" fill={pal.cloak} />
                <rect x="9" y="5" width="14" height="2" fill={pal.cloakTrim} />
              </>
            )}

            {/* Head */}
            <rect x="10" y="8" width="12" height="11" fill={pal.skin} />
            <rect x="10" y="17" width="12" height="2" fill={pal.skinShadow} />

            {/* Hair / Helmet */}
            {portraitId !== 'hero' && portraitId !== 'lyra' && (
              <>
                <rect x="9" y="6" width="14" height="4" fill={pal.hair} />
                <rect x="9" y="9" width="2" height="5" fill={pal.hair} />
                <rect x="21" y="9" width="2" height="5" fill={pal.hair} />
              </>
            )}
            {portraitId === 'rowan' && (
              <>
                <rect x="8" y="5" width="16" height="3" fill="#1C1917" />
                <rect x="7" y="7" width="18" height="1" fill="#0EA5E9" />
              </>
            )}
            {portraitId === 'vance' && (
              <>
                <rect x="9" y="5" width="14" height="3" fill="#1E3A5F" />
                <rect x="13" y="6" width="6" height="1" fill="#FBBF24" />
              </>
            )}
            {portraitId === 'garrik' && (
              <>
                <rect x="10" y="15" width="12" height="7" fill={pal.hair} />
                <rect x="12" y="17" width="8" height="5" fill="#92400E" />
                <rect x="9" y="6" width="14" height="3" fill="#44403C" />
              </>
            )}

            {/* Cracked White Half-Mask for Malakor */}
            {portraitId === 'malakor' && (
              <>
                <rect x="16" y="9" width="6" height="9" fill="#F8FAFC" />
                <rect x="17" y="11" width="1" height="3" fill="#64748B" />
                <rect x="18" y="14" width="1" height="2" fill="#64748B" />
                <rect x="18" y="12" width="2" height="1" fill="#E879F9" />
              </>
            )}

            {/* Hooded / Gender Hair framing for gear-agnostic Hero */}
            {portraitId === 'hero' && (
              <>
                <rect x="10" y="8" width="12" height="3" fill="#0F172A" opacity="0.72" />
                {heroGender === 'girl' && (
                  <>
                    <rect x="9" y="10" width="2" height="12" fill={pal.hair} />
                    <rect x="21" y="10" width="2" height="12" fill={pal.hair} />
                  </>
                )}
                <rect x="11" y="20" width="10" height="4" fill="#0F172A" />
                <rect x="14" y="24" width="4" height="4" fill={heroTrim} />
              </>
            )}

            {/* Eyes + Expression */}
            <rect
              x="12"
              y="12"
              width="2"
              height={expression === 'tense' ? 1 : 2}
              fill={pal.eye}
            />
            {portraitId !== 'malakor' && (
              <rect
                x="18"
                y="12"
                width="2"
                height={expression === 'tense' ? 1 : 2}
                fill={pal.eye}
              />
            )}

            {/* Brows for Tense/Angry */}
            {expression === 'tense' && (
              <>
                <rect x="11" y="11" width="3" height="1" fill="#0F172A" />
                <rect x="18" y="11" width="3" height="1" fill="#0F172A" />
              </>
            )}

            {/* Mouth */}
            {expression === 'smirk' ? (
              <>
                <rect x="14" y="16" width="3" height="1" fill="#0F172A" />
                <rect x="17" y="15" width="2" height="1" fill="#0F172A" />
              </>
            ) : expression === 'injured' ? (
              <>
                <rect x="14" y="16" width="4" height="1" fill="#7F1D1D" />
                <rect x="11" y="14" width="2" height="2" fill="#DC2626" opacity="0.65" />
              </>
            ) : (
              <rect x="14" y="16" width="4" height="1" fill="#0F172A" />
            )}

            {/* Injured sling for Vance */}
            {portraitId === 'vance' && expression === 'injured' && (
              <rect x="6" y="23" width="9" height="4" fill="#E2E8F0" />
            )}

            {/* Vesper's Dynamic Lantern Accent */}
            {portraitId === 'vesper' && (
              <>
                <rect x="24" y="21" width="5" height="7" fill="#0F172A" />
                <rect x="25" y="22" width="3" height="5" fill={vesperFlame} />
                <rect x="26" y="23" width="1" height="2" fill="#FFFFFF" />
              </>
            )}
          </>
        )}
      </svg>
    </div>
  );
};
