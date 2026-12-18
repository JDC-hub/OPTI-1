import React from 'react';
import { Act2AscensionId, Act3AscensionId, HeroClassId } from '../types/game';
import { getClassPathAccentColor } from '../data/gameData';

export type AnyClassOrPathId = HeroClassId | Act2AscensionId | Act3AscensionId | string;

interface ClassLogoProps {
  classId: AnyClassOrPathId;
  size?: number;
  framed?: boolean;
  className?: string;
}

const INK = '#0B0E14';

function resolvePathEmblem(
  id: AnyClassOrPathId
): { path: 'swordsman' | 'mage' | 'knight' | 'assassin' | 'cleric' | 'sorcerer'; tier3: boolean } {
  const key = String(id).toLowerCase();
  if (key === 'knight' || key === 'paladin' || key.includes('knight') || key.includes('paladin')) {
    return { path: 'knight', tier3: key === 'paladin' };
  }
  if (key === 'assassin' || key === 'slayer' || key.includes('assassin') || key.includes('slayer')) {
    return { path: 'assassin', tier3: key === 'slayer' };
  }
  if (key === 'cleric' || key === 'priest' || key.includes('cleric') || key.includes('priest')) {
    return { path: 'cleric', tier3: key === 'priest' };
  }
  if (key === 'sorcerer' || key === 'archmage' || key.includes('sorcerer') || key.includes('archmage')) {
    return { path: 'sorcerer', tier3: key === 'archmage' };
  }
  if (key === 'mage') {
    return { path: 'mage', tier3: false };
  }
  return { path: 'swordsman', tier3: false };
}

export const ClassLogo: React.FC<ClassLogoProps> = ({
  classId,
  size = 22,
  framed = true,
  className = '',
}) => {
  const { path, tier3 } = resolvePathEmblem(classId);
  const accent = getClassPathAccentColor(classId);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={`pixelated shrink-0 select-none ${className}`}
    >
      {framed && (
        <>
          {/* Outer pixel badge frame */}
          <rect x="1" y="0" width="14" height="16" fill={INK} />
          <rect x="0" y="1" width="16" height="14" fill={INK} />
          <rect x="1" y="1" width="14" height="14" fill="#131824" />
          {/* Path-colored inner corner studs */}
          <rect x="1" y="1" width="2" height="1" fill={accent} />
          <rect x="1" y="1" width="1" height="2" fill={accent} />
          <rect x="13" y="1" width="2" height="1" fill={accent} />
          <rect x="14" y="1" width="1" height="2" fill={accent} />
          <rect x="1" y="14" width="2" height="1" fill={accent} />
          <rect x="1" y="13" width="1" height="2" fill={accent} />
          <rect x="13" y="14" width="2" height="1" fill={accent} />
          <rect x="14" y="13" width="1" height="2" fill={accent} />
        </>
      )}

      {/* SWORDSMAN — Red Broadsword */}
      {path === 'swordsman' && (
        <>
          {/* Subtle crimson glow */}
          <rect x="6" y="3" width="4" height="7" fill="#7F1D1D" opacity="0.5" />
          {/* Blade outline */}
          <rect x="7" y="1" width="2" height="1" fill={INK} />
          <rect x="6" y="2" width="4" height="8" fill={INK} />
          {/* Steel edge + crimson fuller */}
          <rect x="7" y="2" width="2" height="1" fill="#FCA5A5" />
          <rect x="7" y="3" width="1" height="6" fill="#F8FAFC" />
          <rect x="8" y="3" width="1" height="6" fill="#EF4444" />
          <rect x="7" y="9" width="2" height="1" fill="#DC2626" />
          {/* Gold & crimson crossguard */}
          <rect x="4" y="9" width="8" height="2" fill={INK} />
          <rect x="4" y="10" width="8" height="1" fill="#FBBF24" />
          <rect x="6" y="9" width="4" height="1" fill="#EF4444" />
          {/* Grip & pommel */}
          <rect x="7" y="11" width="2" height="3" fill="#991B1B" />
          <rect x="6" y="13" width="4" height="2" fill={INK} />
          <rect x="7" y="13" width="2" height="1" fill="#EF4444" />
        </>
      )}

      {/* MAGE — Blue Arcane Staff */}
      {path === 'mage' && (
        <>
          {/* Blue mana sparks */}
          <rect x="3" y="3" width="1" height="1" fill="#93C5FD" />
          <rect x="12" y="4" width="1" height="1" fill="#60A5FA" />
          <rect x="4" y="9" width="1" height="1" fill="#3B82F6" />
          {/* Staff shaft (diagonal-upright) */}
          <rect x="7" y="7" width="2" height="7" fill={INK} />
          <rect x="7" y="7" width="2" height="6" fill="#92400E" />
          <rect x="7" y="8" width="1" height="5" fill="#B45309" />
          <rect x="6" y="7" width="4" height="1" fill="#60A5FA" />
          {/* Glowing blue sapphire orb crown */}
          <rect x="5" y="2" width="6" height="5" fill={INK} />
          <rect x="6" y="1" width="4" height="7" fill={INK} />
          <rect x="6" y="2" width="4" height="5" fill="#2563EB" />
          <rect x="5" y="3" width="6" height="3" fill="#3B82F6" />
          <rect x="6" y="3" width="3" height="2" fill="#93C5FD" />
          <rect x="7" y="3" width="1" height="1" fill="#EFF6FF" />
        </>
      )}

      {/* KNIGHT / PALADIN PATH — Orange Bastion Shield */}
      {path === 'knight' && (
        <>
          {/* Optional Tier 3 Crown crest */}
          {tier3 && (
            <>
              <rect x="5" y="1" width="1" height="1" fill="#FDBA74" />
              <rect x="7" y="1" width="2" height="1" fill="#FFEDD5" />
              <rect x="10" y="1" width="1" height="1" fill="#FDBA74" />
            </>
          )}
          {/* Shield outer outline */}
          <rect x="3" y="2" width="10" height="8" fill={INK} />
          <rect x="4" y="10" width="8" height="2" fill={INK} />
          <rect x="5" y="12" width="6" height="2" fill={INK} />
          <rect x="7" y="14" width="2" height="1" fill={INK} />
          {/* Orange armored plate */}
          <rect x="4" y="3" width="8" height="7" fill="#EA580C" />
          <rect x="5" y="10" width="6" height="2" fill="#C2410C" />
          <rect x="6" y="12" width="4" height="1" fill="#9A3412" />
          {/* Left bevel highlight */}
          <rect x="4" y="3" width="3" height="6" fill="#F97316" />
          <rect x="4" y="3" width="8" height="1" fill="#FDBA74" />
          {/* Bastion crest bar */}
          <rect x="7" y="3" width="2" height="9" fill="#FFEDD5" />
          <rect x="5" y="6" width="6" height="2" fill="#FDBA74" />
          <rect x="7" y="6" width="2" height="2" fill="#FFFFFF" />
        </>
      )}

      {/* ASSASSIN / SLAYER PATH — Purple Twin Shadow Daggers */}
      {path === 'assassin' && (
        <>
          {/* Phantom shadow haze */}
          <rect x="3" y="3" width="10" height="8" fill="#581C87" opacity="0.45" />
          {/* Dagger 1 (top-left -> bottom-right) */}
          <rect x="3" y="2" width="2" height="2" fill="#F3E8FF" />
          <rect x="4" y="4" width="2" height="2" fill="#D8B4FE" />
          <rect x="6" y="6" width="2" height="2" fill="#A855F7" />
          <rect x="8" y="8" width="2" height="2" fill="#9333EA" />
          {/* Dagger 2 (top-right -> bottom-left) */}
          <rect x="11" y="2" width="2" height="2" fill="#F3E8FF" />
          <rect x="10" y="4" width="2" height="2" fill="#D8B4FE" />
          <rect x="8" y="6" width="2" height="2" fill="#A855F7" />
          <rect x="6" y="8" width="2" height="2" fill="#9333EA" />
          {/* Center clash spark */}
          <rect x="7" y="5" width="2" height="2" fill="#FAF5FF" />
          {/* Hilts & crossguards */}
          <rect x="4" y="9" width="3" height="2" fill="#C084FC" />
          <rect x="9" y="9" width="3" height="2" fill="#C084FC" />
          <rect x="3" y="11" width="2" height="2" fill="#6B21A8" />
          <rect x="11" y="11" width="2" height="2" fill="#6B21A8" />
          {tier3 && (
            <>
              <rect x="7" y="2" width="2" height="1" fill="#E9D5FF" />
              <rect x="7" y="12" width="2" height="2" fill="#A855F7" />
            </>
          )}
        </>
      )}

      {/* CLERIC / PRIEST PATH — Green Radiant Cross */}
      {path === 'cleric' && (
        <>
          {/* Emerald sanctuary halo */}
          <rect x="4" y="4" width="8" height="8" fill="#14532D" opacity="0.55" />
          {/* Cross dark border */}
          <rect x="6" y="2" width="4" height="12" fill={INK} />
          <rect x="3" y="5" width="10" height="4" fill={INK} />
          {/* Green sacred cross body */}
          <rect x="7" y="2" width="2" height="11" fill="#22C55E" />
          <rect x="4" y="6" width="8" height="2" fill="#22C55E" />
          {/* Mint highlights */}
          <rect x="7" y="3" width="1" height="4" fill="#86EFAC" />
          <rect x="5" y="6" width="3" height="1" fill="#86EFAC" />
          <rect x="7" y="6" width="2" height="2" fill="#F0FDF4" />
          {/* Wing / chalice side sparks */}
          <rect x="3" y="4" width="2" height="1" fill="#4ADE80" />
          <rect x="11" y="4" width="2" height="1" fill="#4ADE80" />
          {tier3 && (
            <>
              <rect x="2" y="9" width="2" height="1" fill="#86EFAC" />
              <rect x="12" y="9" width="2" height="1" fill="#86EFAC" />
            </>
          )}
        </>
      )}

      {/* SORCERER / ARCHMAGE PATH — Blue Arcane Rune Burst */}
      {path === 'sorcerer' && (
        <>
          {/* Outer sapphire aura */}
          <rect x="3" y="3" width="10" height="10" fill="#1E3A8A" opacity="0.55" />
          {/* Vertical & horizontal star rune */}
          <rect x="7" y="1" width="2" height="14" fill="#1D4ED8" />
          <rect x="1" y="7" width="14" height="2" fill="#1D4ED8" />
          {/* Diagonal arcane diamond */}
          <rect x="5" y="4" width="6" height="8" fill="#2563EB" />
          <rect x="4" y="5" width="8" height="6" fill="#3B82F6" />
          <rect x="6" y="3" width="4" height="10" fill="#3B82F6" />
          {/* Inner bright azure star core */}
          <rect x="7" y="4" width="2" height="8" fill="#93C5FD" />
          <rect x="4" y="7" width="8" height="2" fill="#93C5FD" />
          <rect x="6" y="6" width="4" height="4" fill="#60A5FA" />
          <rect x="7" y="7" width="2" height="2" fill="#EFF6FF" />
          {/* Orbiting mana nodes */}
          <rect x="3" y="3" width="2" height="2" fill="#60A5FA" />
          <rect x="11" y="3" width="2" height="2" fill="#60A5FA" />
          <rect x="3" y="11" width="2" height="2" fill="#60A5FA" />
          <rect x="11" y="11" width="2" height="2" fill="#60A5FA" />
          {tier3 && <rect x="7" y="1" width="2" height="2" fill="#DBEAFE" />}
        </>
      )}
    </svg>
  );
};
