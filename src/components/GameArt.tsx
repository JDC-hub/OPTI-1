import React from 'react';
import {
  Act2AscensionId,
  EnemyArchetype,
  EnemyTier,
  EquipSlot,
  GearItem,
  HeroClassId,
  HeroGender,
  OutfitAppearance,
  SkillElement,
} from '../types/game';
import { ENEMY_TIER_CONFIG, OUTFITS, RARITY_CONFIG } from '../data/gameData';
import { recolorSvgElement, resolveGearMaterialPalette } from '../utils/gearMaterialPalette';

interface PxProps {
  x: number;
  y: number;
  w?: number;
  h?: number;
  f: string;
  opacity?: number | string;
}

const Px: React.FC<PxProps> = ({ x, y, w = 1, h = 1, f, opacity }) => (
  <rect x={x} y={y} width={w} height={h} fill={f} opacity={opacity} />
);

const INK = '#0B0E14';

function shadeHex(hex: string, factor: number): string {
  const clean = hex.replace('#', '');
  const n = parseInt(clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean, 16);
  if (Number.isNaN(n)) return hex;
  const r = Math.min(255, Math.max(0, Math.round(((n >> 16) & 255) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(((n >> 8) & 255) * factor)));
  const b = Math.min(255, Math.max(0, Math.round((n & 255) * factor)));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

export const HeroSprite: React.FC<{
  heroClass: HeroClassId;
  gender?: HeroGender;
  ascendedClass?: Act2AscensionId | null;
  outfitId: string;
  equipped?: Partial<Record<EquipSlot, GearItem | null>>;
  action?: 'idle' | 'windup' | 'attack' | 'hit';
  skillGlowColor?: string | null;
  isUltimateCast?: boolean;
  size?: number;
}> = ({
  heroClass,
  gender = 'boy',
  ascendedClass = null,
  outfitId,
  equipped,
  action = 'idle',
  skillGlowColor = null,
  isUltimateCast = false,
  size = 192,
}) => {
  const outfit: OutfitAppearance = OUTFITS.find((o) => o.id === outfitId) ?? OUTFITS[0];
  const isWindup = action === 'windup';
  const isAttack = action === 'attack';
  const isMage = heroClass === 'mage';
  const isGirl = gender === 'girl';

  const isKnight = ascendedClass === 'knight';
  const isAssassin = ascendedClass === 'assassin';
  const isCleric = ascendedClass === 'cleric';
  const isSorcerer = ascendedClass === 'sorcerer';

  const hairBase = outfit.hairColor;
  const hairLight = shadeHex(hairBase, 1.14);
  const hairMid = shadeHex(hairBase, 0.85);
  const hairDark = shadeHex(hairBase, 0.6);

  const cloakBase = isAssassin
    ? '#1E1B2E'
    : isCleric
    ? '#0F3D36'
    : isSorcerer
    ? '#1E1B4B'
    : isKnight
    ? '#3B1D1A'
    : outfit.cloakColor;
  const cloakLight = shadeHex(cloakBase, 1.25);
  const cloakDark = shadeHex(cloakBase, 0.58);

  const tunicBase = isKnight
    ? '#475569'
    : isAssassin
    ? '#18181B'
    : isCleric
    ? '#115E59'
    : isSorcerer
    ? '#312E81'
    : outfit.tunicColor;
  const tunicLight = shadeHex(tunicBase, 1.24);
  const tunicDark = shadeHex(tunicBase, 0.64);

  const eyeColor = isCleric
    ? '#22C55E'
    : isSorcerer
    ? '#3B82F6'
    : isAssassin
    ? '#A855F7'
    : isKnight
    ? '#F97316'
    : isMage
    ? '#3B82F6'
    : '#EF4444';
  const eyeSpark = isMage || isCleric || isSorcerer ? '#E0F2FE' : '#FEF08A';

  const weapon = equipped ? equipped.weapon ?? null : undefined;
  const offhand = equipped ? equipped.offhand ?? null : undefined;
  const helm = equipped ? equipped.helm ?? null : undefined;
  const armor = equipped ? equipped.armor ?? null : undefined;
  const boots = equipped ? equipped.boots ?? null : undefined;

  const showStaff = weapon
    ? weapon.classVariant === 'mage' || (weapon.classVariant === 'neutral' && isMage)
    : isMage;
  const weaponMat = resolveGearMaterialPalette(
    weapon,
    showStaff ? '#78350F' : '#CBD5E1',
    showStaff ? '#B45309' : '#64748B',
    isCleric ? '#22C55E' : isSorcerer ? '#60A5FA' : isAssassin ? '#C084FC' : isKnight ? '#FB923C' : isMage ? '#60A5FA' : '#EF4444'
  );
  const armorMat = resolveGearMaterialPalette(
    armor,
    isKnight ? '#CBD5E1' : isCleric ? '#E2E8F0' : isSorcerer ? '#334155' : '#94A3B8',
    isKnight ? '#64748B' : '#475569',
    isKnight ? '#F97316' : isCleric ? '#22C55E' : isSorcerer ? '#3B82F6' : isAssassin ? '#A855F7' : '#CBD5E1'
  );
  const helmMat = resolveGearMaterialPalette(helm, armorMat.primary, armorMat.secondary, armorMat.accent);
  const bootMat = resolveGearMaterialPalette(boots, '#5C2D16', '#3B1E10', '#94A3B8');
  const offMat = resolveGearMaterialPalette(
    offhand,
    isKnight ? '#CBD5E1' : isMage ? '#1E3A8A' : '#78350F',
    '#475569',
    isKnight ? '#F97316' : isAssassin ? '#A855F7' : isCleric ? '#22C55E' : '#3B82F6'
  );
  const weaponAccentHex = weaponMat.accent;
  const weaponAccentGlow = shadeHex(weaponMat.accent, 1.2);
  const armorPrimaryHex = armorMat.primary;
  const helmPrimaryHex = helmMat.primary;
  const bootPrimaryHex = bootMat.primary;
  const offPrimaryHex = offMat.primary;
  const showOffhand = equipped === undefined || Boolean(offhand);
  const showShieldOffhand = offhand
    ? offhand.classVariant === 'swordsman' || (offhand.classVariant === 'neutral' && !isMage)
    : !isMage;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      shapeRendering="crispEdges"
      className={`pixelated select-none overflow-visible transition-transform duration-150 ease-out ${
        action === 'idle' ? 'animate-breathe' : ''
      } ${
        isWindup
          ? isMage
            ? '-translate-x-1 -translate-y-2 scale-105'
            : '-translate-x-3 -translate-y-1 rotate-[-4deg] scale-102'
          : ''
      } ${
        isAttack
          ? isMage
            ? 'translate-x-3 -translate-y-3 scale-108'
            : 'translate-x-7 -translate-y-1.5 scale-108'
          : ''
      } ${
        action === 'hit' ? '-translate-x-3 rotate-[3deg] brightness-125' : ''
      }`}
    >
      {/* Skill Charge Aura Behind Hero */}
      {skillGlowColor && (
        <g opacity={isUltimateCast ? 0.95 : 0.78}>
          <Px x={22} y={85} w={52} h={3} f={skillGlowColor} />
          <Px x={28} y={82} w={40} h={2} f="#FFFFFF" />
          <Px x={18} y={20} w={3} h={52} f={skillGlowColor} />
          <Px x={75} y={20} w={3} h={52} f={skillGlowColor} />
          <Px x={14} y={34} w={2} h={26} f="#FFFFFF" />
          <Px x={80} y={32} w={2} h={26} f="#FFFFFF" />
          {isUltimateCast && (
            <>
              <Px x={24} y={6} w={48} h={2} f="#FEF08A" />
              <Px x={30} y={3} w={36} h={2} f={skillGlowColor} />
              <Px x={12} y={14} w={4} h={4} f="#FFFFFF" />
              <Px x={80} y={14} w={4} h={4} f="#FFFFFF" />
            </>
          )}
        </g>
      )}

      {/* Cleric / Sorcerer Floating Sigil Halo */}
      {(isCleric || isSorcerer) && (
        <g opacity="0.88">
          <Px x={37} y={9} w={22} h={2} f={isCleric ? '#86EFAC' : '#93C5FD'} />
          <Px x={34} y={11} w={3} h={6} f={isCleric ? '#22C55E' : '#3B82F6'} />
          <Px x={59} y={11} w={3} h={6} f={isCleric ? '#22C55E' : '#3B82F6'} />
          <Px x={46} y={6} w={4} h={3} f="#FEF08A" />
        </g>
      )}

      {/* Crisp Pixel Ground Shadow */}
      <Px x={26} y={88} w={44} h={2} f="rgba(0,0,0,0.42)" />
      <Px x={31} y={90} w={34} h={2} f="rgba(0,0,0,0.28)" />
      <Px x={36} y={92} w={24} h={1} f="rgba(0,0,0,0.16)" />

      {/* Tactical Back Cloak / Tapered Cape Silhouette */}
      <Px x={27} y={40} w={42} h={18} f={INK} />
      <Px x={24} y={54} w={48} h={18} f={INK} />
      <Px x={22} y={68} w={52} h={13} f={INK} />
      <Px x={29} y={42} w={38} h={15} f={cloakBase} />
      <Px x={26} y={55} w={44} h={16} f={cloakBase} />
      <Px x={24} y={68} w={48} h={11} f={cloakBase} />
      {/* Tapered Cloak Folds & Edge Trim */}
      <Px x={29} y={43} w={5} h={14} f={cloakLight} />
      <Px x={62} y={43} w={5} h={14} f={cloakLight} />
      <Px x={24} y={76} w={8} h={3} f={cloakDark} />
      <Px x={64} y={76} w={8} h={3} f={cloakDark} />
      <Px x={33} y={56} w={2} h={22} f={cloakDark} />
      <Px x={61} y={56} w={2} h={22} f={cloakDark} />
      {/* Gold/Silver Cloak Hem Trim */}
      <Px x={24} y={78} w={48} h={1} f={isKnight || isCleric ? '#FBBF24' : '#475569'} />

      {/* Back Hair Silhouette */}
      {isGirl ? (
        <g>
          <Px x={30} y={24} w={36} h={28} f={INK} />
          <Px x={32} y={26} w={32} h={24} f={hairDark} />
          <Px x={28} y={36} w={6} h={20} f={INK} />
          <Px x={62} y={36} w={6} h={20} f={INK} />
          <Px x={30} y={37} w={4} h={17} f={hairBase} />
          <Px x={62} y={37} w={4} h={17} f={hairBase} />
          <Px x={31} y={40} w={2} h={10} f={hairLight} />
          <Px x={63} y={40} w={2} h={10} f={hairLight} />
        </g>
      ) : (
        <g>
          <Px x={34} y={24} w={28} h={15} f={INK} />
          <Px x={36} y={26} w={24} h={12} f={hairDark} />
        </g>
      )}

      {/* Offhand Gear (Tower Shield / Twin Assassin Blade / Grimoire) */}
      {showOffhand && (
        <g className="animate-float-slow">
          {showShieldOffhand && !isAssassin ? (
            <g>
              {/* Angular Steel Tower / Kite Shield */}
              <Px x={71} y={33} w={17} h={20} f={INK} />
              <Px x={73} y={53} w={13} h={4} f={INK} />
              <Px x={76} y={57} w={7} h={2} f={INK} />
              <Px x={73} y={35} w={13} h={17} f="#CBD5E1" />
              <Px x={75} y={52} w={9} h={4} f="#94A3B8" />
              <Px x={75} y={37} w={9} h={14} f={offPrimaryHex} />
              <Px x={78} y={39} w={3} h={9} f="#FBBF24" />
              <Px x={76} y={42} w={7} h={2} f="#FBBF24" />
            </g>
          ) : isAssassin ? (
            <g>
              {/* Assassin Offhand Shadow Stiletto */}
              <Px x={72} y={42} w={14} h={4} f={INK} />
              <Px x={73} y={43} w={11} h={2} f="#E2E8F0" />
              <Px x={78} y={39} w={3} h={10} f={INK} />
              <Px x={79} y={40} w={1} h={8} f="#FB7185" />
              <Px x={84} y={40} w={5} h={3} f={INK} />
              <Px x={85} y={41} w={3} h={1} f="#F43F5E" />
            </g>
          ) : (
            <g>
              {/* Floating Arcane Grimoire / Orb */}
              <Px x={72} y={30} w={18} h={16} f={INK} />
              <Px x={74} y={32} w={6} h={12} f={offPrimaryHex} />
              <Px x={82} y={32} w={6} h={12} f={offPrimaryHex} />
              <Px x={75} y={33} w={4} h={9} f="#E2E8F0" />
              <Px x={83} y={33} w={4} h={9} f="#CBD5E1" />
              <Px x={80} y={32} w={2} h={12} f={INK} />
              <Px x={79} y={23} w={4} h={4} f={INK} />
              <Px x={80} y={24} w={2} h={2} f={eyeColor} />
            </g>
          )}
        </g>
      )}

      {/* Athletic Stance Legs & Armored Greaves */}
      <g>
        <Px x={34} y={66} w={11} h={24} f={INK} />
        <Px x={51} y={66} w={11} h={24} f={INK} />
        <Px x={36} y={67} w={7} h={9} f="#1E293B" />
        <Px x={53} y={67} w={7} h={9} f="#1E293B" />

        {boots || isKnight ? (
          <>
            <Px x={33} y={74} w={13} h={16} f={INK} />
            <Px x={50} y={74} w={13} h={16} f={INK} />
            <Px x={35} y={75} w={9} h={12} f={isMage ? '#1E3A8A' : '#334155'} />
            <Px x={52} y={75} w={9} h={12} f={isMage ? '#1E3A8A' : '#334155'} />
            {/* Knee Plate & Trim */}
            <Px x={35} y={74} w={9} h={3} f="#CBD5E1" />
            <Px x={52} y={74} w={9} h={3} f="#CBD5E1" />
            <Px x={35} y={79} w={9} h={2} f={bootPrimaryHex} />
            <Px x={52} y={79} w={9} h={2} f={bootPrimaryHex} />
            <Px x={34} y={86} w={11} h={2} f="#94A3B8" />
            <Px x={52} y={86} w={11} h={2} f="#94A3B8" />
          </>
        ) : (
          <>
            <Px x={34} y={75} w={11} h={15} f={INK} />
            <Px x={51} y={75} w={11} h={15} f={INK} />
            <Px x={36} y={76} w={7} h={11} f="#45271D" />
            <Px x={53} y={76} w={7} h={11} f="#45271D" />
            <Px x={36} y={76} w={7} h={2} f="#78350F" />
            <Px x={53} y={76} w={7} h={2} f="#78350F" />
            <Px x={35} y={86} w={9} h={2} f="#291711" />
            <Px x={52} y={86} w={9} h={2} f="#291711" />
          </>
        )}
      </g>

      {/* Broad-Shouldered Tunic, Tabard & Tactical Cuirass */}
      <Px x={32} y={40} w={32} h={28} f={INK} />
      <Px x={34} y={42} w={28} h={24} f={tunicBase} />
      <Px x={34} y={42} w={4} h={22} f={tunicLight} />
      <Px x={58} y={42} w={4} h={22} f={tunicDark} />

      {/* Center Surcoat / Tabard or Flared Battle-Skirt */}
      {isGirl ? (
        <g>
          <Px x={31} y={59} w={34} h={12} f={INK} />
          <Px x={33} y={60} w={30} h={9} f={tunicBase} />
          <Px x={35} y={61} w={5} h={8} f={tunicLight} />
          <Px x={56} y={61} w={5} h={8} f={tunicDark} />
          <Px x={43} y={61} w={10} h={11} f={armorPrimaryHex} />
          <Px x={33} y={68} w={30} h={2} f={isKnight || isCleric ? '#FBBF24' : cloakLight} />
        </g>
      ) : (
        <g>
          <Px x={43} y={62} w={10} h={14} f={INK} />
          <Px x={44} y={63} w={8} h={11} f={armorPrimaryHex} />
          <Px x={47} y={65} w={2} h={7} f="#0F172A" />
        </g>
      )}

      {armor || isKnight || isCleric ? (
        <g>
          {/* Segmented Steel Chestplate */}
          <Px x={34} y={42} w={28} h={18} f="#64748B" />
          <Px x={36} y={43} w={24} h={14} f="#CBD5E1" />
          <Px x={38} y={45} w={20} h={9} f="#E2E8F0" />
          <Px x={43} y={44} w={10} h={12} f={armorPrimaryHex} />
          <Px x={46} y={46} w={4} h={6} f="#FBBF24" />
          {/* Sharp Tactical Shoulder Pauldrons */}
          <Px x={25} y={39} w={14} h={11} f={INK} />
          <Px x={57} y={39} w={14} h={11} f={INK} />
          <Px x={27} y={41} w={10} h={7} f="#CBD5E1" />
          <Px x={59} y={41} w={10} h={7} f="#CBD5E1" />
          <Px x={27} y={46} w={10} h={2} f={armorPrimaryHex} />
          <Px x={59} y={46} w={10} h={2} f={armorPrimaryHex} />
          {(isKnight || isSorcerer) && (
            <>
              <Px x={24} y={37} w={4} h={4} f="#FBBF24" />
              <Px x={68} y={37} w={4} h={4} f="#FBBF24" />
            </>
          )}
        </g>
      ) : (
        <g>
          {/* High Collar & Leather/Cloth Chest Harness */}
          <Px x={41} y={42} w={14} h={16} f="#334155" />
          <Px x={44} y={43} w={8} h={13} f="#E2E8F0" />
          <Px x={35} y={42} w={5} h={18} f="#1E293B" />
          <Px x={56} y={42} w={5} h={18} f="#1E293B" />
          <Px x={27} y={41} w={10} h={7} f={INK} />
          <Px x={59} y={41} w={10} h={7} f={INK} />
          <Px x={29} y={42} w={6} h={4} f={cloakLight} />
          <Px x={61} y={42} w={6} h={4} f={cloakLight} />
        </g>
      )}

      {/* Tactical Belt & Clasp */}
      <Px x={34} y={60} w={28} h={4} f="#451A03" />
      <Px x={44} y={59} w={8} h={6} f={INK} />
      <Px x={45} y={60} w={6} h={4} f="#FBBF24" />

      {/* High Gorget / Scarf Collar */}
      <Px x={35} y={38} w={26} h={6} f={INK} />
      <Px x={37} y={39} w={22} h={4} f={isAssassin ? '#9F1239' : '#334155'} />
      <Px x={46} y={40} w={4} h={3} f="#FBBF24" />

      {/* Arms & Vambraces */}
      <Px x={27} y={49} w={7} h={10} f={INK} />
      <Px x={29} y={51} w={4} h={6} f={armor ? '#94A3B8' : '#334155'} />
      <Px x={62} y={49} w={7} h={10} f={INK} />
      <Px x={63} y={51} w={4} h={6} f={armor ? '#94A3B8' : '#334155'} />

      {/* Primary Weapon (War-Staff or Greatsword/Longsword) */}
      {showStaff ? (
        <g
          transform={
            isAttack
              ? 'translate(6,-4) rotate(8 48 56)'
              : isWindup
              ? 'translate(-2,-4) rotate(-8 48 56)'
              : undefined
          }
        >
          {[
            [17, 41],
            [23, 44],
            [29, 47],
            [35, 50],
            [41, 53],
            [47, 56],
            [53, 59],
            [59, 62],
          ].map(([wx, wy], i) => (
            <g key={i}>
              <Px x={wx} y={wy} w={8} h={4} f={INK} />
              <Px x={wx + 1} y={wy + 1} w={6} h={2} f={weapon ? weaponMat.secondary : '#57534E'} />
            </g>
          ))}
          {/* Angular Arcane Staff Head */}
          <Px x={64} y={57} w={15} h={17} f={INK} />
          <Px x={66} y={59} w={11} h={13} f={weaponMat.primary} />
          <Px x={69} y={55} w={5} h={4} f={weaponMat.accent} />
          <Px x={69} y={62} w={5} h={7} f={weaponAccentHex} />
          <Px x={68} y={64} w={7} h={3} f={weaponAccentGlow} />
          <Px x={70} y={63} w={2} h={2} f="#FFFFFF" />
          {skillGlowColor && (
            <g>
              <Px x={62} y={56} w={19} h={19} f={skillGlowColor} opacity="0.65" />
              <Px x={70} y={50} w={2} h={30} f="#FFFFFF" />
              <Px x={56} y={64} w={30} h={2} f="#FFFFFF" />
            </g>
          )}
        </g>
      ) : (
        <g
          transform={
            isAttack
              ? 'translate(9,-4) rotate(16 32 58)'
              : isWindup
              ? 'translate(-4,-5) rotate(-18 32 58)'
              : undefined
          }
        >
          {/* Steel Crossguard & Pommel */}
          <Px x={16} y={65} w={7} h={7} f={INK} />
          <Px x={18} y={67} w={3} h={3} f={weaponMat.accent} />
          <Px x={21} y={57} w={11} h={11} f={INK} />
          <Px x={23} y={59} w={7} h={7} f={weaponMat.secondary} />
          {/* Tapered Longsword Blade */}
          {[
            [28, 55],
            [33, 51],
            [38, 47],
            [43, 43],
            [48, 39],
            [53, 35],
            [58, 31],
            [63, 27],
          ].map(([bx, by], i) => (
            <g key={i}>
              <Px x={bx} y={by} w={9} h={6} f={INK} />
              <Px x={bx + 2} y={by + 2} w={5} h={2} f={weapon ? weaponMat.primary : '#94A3B8'} />
            </g>
          ))}
          <Px x={68} y={24} w={6} h={6} f={INK} />
          <Px x={69} y={25} w={4} h={4} f="#FFFFFF" />
          {weapon && (
            <>
              <Px x={37} y={49} w={4} h={2} f={weaponMat.accent} />
              <Px x={47} y={41} w={4} h={2} f={weaponMat.accent} />
              <Px x={57} y={33} w={4} h={2} f={weaponMat.accent} />
            </>
          )}
          {skillGlowColor && (
            <g>
              {[
                [28, 55],
                [33, 51],
                [38, 47],
                [43, 43],
                [48, 39],
                [53, 35],
                [58, 31],
                [63, 27],
                [68, 23],
              ].map(([bx, by], i) => (
                <g key={i}>
                  <Px x={bx} y={by} w={10} h={7} f={skillGlowColor} opacity="0.7" />
                  <Px x={bx + 2} y={by + 2} w={6} h={2} f="#FFFFFF" />
                </g>
              ))}
            </g>
          )}
        </g>
      )}

      {/* Outfit Beast Ears (Sharp Silhouette) */}
      {outfit.earStyle === 'fox' && (
        <g>
          <Px x={32} y={10} w={7} h={9} f={INK} />
          <Px x={34} y={12} w={4} h={6} f={hairBase} />
          <Px x={57} y={10} w={7} h={9} f={INK} />
          <Px x={58} y={12} w={4} h={6} f={hairBase} />
        </g>
      )}

      {/* Grounded Tactical Head & Sharp Jawline */}
      <Px x={34} y={15} w={28} h={24} f={INK} />
      <Px x={36} y={17} w={24} h={20} f={hairBase} />

      {/* Face & Chiseled Shadow */}
      <Px x={38} y={24} w={20} h={13} f="#F2C8B2" />
      <Px x={39} y={35} w={18} h={2} f="#D99B80" />
      <Px x={41} y={37} w={14} h={1} f="#B87A62" />

      {/* Assassin Lower-Face Mask Option */}
      {isAssassin && (
        <g>
          <Px x={38} y={31} w={20} h={7} f="#18181B" />
          <Px x={40} y={32} w={16} h={4} f="#27272A" />
        </g>
      )}

      {/* Layered Hair Bangs & Side Locks */}
      <Px x={35} y={16} w={26} h={8} f={hairBase} />
      <Px x={38} y={17} w={20} h={2} f={hairLight} />
      <Px x={36} y={24} w={4} h={4} f={hairBase} />
      <Px x={45} y={23} w={6} h={4} f={hairBase} />
      <Px x={56} y={24} w={4} h={4} f={hairBase} />
      {isGirl ? (
        <g>
          {/* Twin Front Framing Side Locks */}
          <Px x={33} y={24} w={5} h={20} f={INK} />
          <Px x={58} y={24} w={5} h={20} f={INK} />
          <Px x={34} y={25} w={3} h={17} f={hairBase} />
          <Px x={59} y={25} w={3} h={17} f={hairBase} />
          <Px x={35} y={27} w={1} h={11} f={hairLight} />
          <Px x={60} y={27} w={1} h={11} f={hairLight} />
        </g>
      ) : (
        <g>
          <Px x={35} y={25} w={3} h={10} f={hairMid} />
          <Px x={58} y={25} w={3} h={10} f={hairMid} />
        </g>
      )}

      {/* Crisp 16-Bit/32-Bit Eyes (With Subtle Lash Wings for Girl) */}
      {[40, 52].map((ex, idx) => (
        <g key={idx}>
          <Px x={ex} y={26} w={4} h={1} f={hairDark} />
          {isGirl && (
            <Px x={idx === 0 ? ex - 1 : ex + 4} y={26} w={1} h={2} f={INK} />
          )}
          <Px x={ex} y={27} w={4} h={3} f="#0F172A" />
          <Px x={ex + (idx === 0 ? 1 : 0)} y={28} w={2} h={2} f={eyeColor} />
          <Px x={ex + (idx === 0 ? 2 : 1)} y={28} w={1} h={1} f={eyeSpark} />
        </g>
      ))}

      {/* Subtle Nose, Soft Cheek Tint (Girl), & Mouth Line */}
      {!isAssassin && (
        <>
          {isGirl && (
            <>
              <Px x={39} y={31} w={2} h={1} f="#F4A28E" />
              <Px x={55} y={31} w={2} h={1} f="#F4A28E" />
            </>
          )}
          <Px x={47} y={31} w={2} h={2} f="#C88A70" />
          <Px x={45} y={34} w={6} h={1} f={isGirl ? '#A65344' : '#8C4E3C'} />
        </>
      )}

      {/* Equipped Helm / Knights Visor / Outfit Hairpin */}
      {helm || isKnight ? (
        <g>
          {/* Steel Vanguard Visor / Circlet */}
          <Px x={34} y={16} w={28} h={7} f={INK} />
          <Px x={36} y={18} w={24} h={4} f="#94A3B8" />
          <Px x={44} y={14} w={8} h={7} f={INK} />
          <Px x={45} y={15} w={6} h={5} f={helmPrimaryHex} />
          <Px x={47} y={16} w={2} h={2} f="#FFFFFF" />
          {isKnight && (
            <>
              {/* Plumed Knight Crest */}
              <Px x={45} y={8} w={6} h={7} f={INK} />
              <Px x={46} y={9} w={4} h={5} f="#F59E0B" />
              <Px x={30} y={15} w={5} h={5} f="#CBD5E1" />
              <Px x={61} y={15} w={5} h={5} f="#CBD5E1" />
            </>
          )}
        </g>
      ) : (
        <g>
          {outfit.accessory === 'blossom' && (
            <g>
              <Px x={32} y={16} w={6} h={6} f={INK} />
              <Px x={33} y={17} w={4} h={4} f="#FB7185" />
              <Px x={34} y={18} w={2} h={2} f="#FDE047" />
            </g>
          )}
          {outfit.accessory === 'crown' && (
            <g>
              <Px x={41} y={11} w={14} h={5} f={INK} />
              <Px x={42} y={12} w={2} h={3} f="#FBBF24" />
              <Px x={47} y={11} w={2} h={4} f="#FDE047" />
              <Px x={52} y={12} w={2} h={3} f="#FBBF24" />
            </g>
          )}
          {outfit.accessory === 'ribbon' && (
            <g>
              <Px x={32} y={17} w={7} h={5} f={INK} />
              <Px x={33} y={18} w={5} h={3} f="#3B82F6" />
            </g>
          )}
          {outfit.accessory === 'feather' && (
            <g>
              <Px x={31} y={11} w={5} h={9} f={INK} />
              <Px x={32} y={12} w={3} h={7} f="#34D399" />
            </g>
          )}
        </g>
      )}
    </svg>
  );
};

export const FamiliarSprite: React.FC<{
  familiarId: string;
  size?: number;
  bubbleText?: string;
}> = ({ familiarId, size = 76, bubbleText }) => {
  const palette =
    familiarId === 'emberkit'
      ? { body: '#FB923C', belly: '#FFF7ED', horn: '#EA580C', ear: '#F97316', eye: '#DC2626' }
      : familiarId === 'mossbear'
      ? { body: '#4ADE80', belly: '#ECFDF5', horn: '#15803D', ear: '#22C55E', eye: '#166534' }
      : familiarId === 'zephyrowl'
      ? { body: '#38BDF8', belly: '#F0F9FF', horn: '#0369A1', ear: '#0EA5E9', eye: '#0284C7' }
      : { body: '#A78BFA', belly: '#F5F3FF', horn: '#7E22CE', ear: '#8B5CF6', eye: '#6D28D9' };

  return (
    <div className="relative inline-flex flex-col items-center select-none">
      {bubbleText && (
        <div className="mb-0.5 px-1.5 py-0.5 bg-[#B9D86A] border-2 border-[#0B0E14] text-[8px] font-bold font-pixel text-[#0B0E14] leading-none shadow-xs">
          {bubbleText}
        </div>
      )}
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        shapeRendering="crispEdges"
        className="pixelated animate-bob-pet overflow-visible"
      >
        <Px x={18} y={55} w={28} h={3} f="rgba(0,0,0,0.32)" />
        <Px x={9} y={32} w={9} h={10} f={INK} />
        <Px x={10} y={33} w={7} h={8} f={palette.ear} />
        <Px x={11} y={34} w={3} h={4} f={palette.belly} />
        <Px x={18} y={36} w={28} h={15} f={INK} />
        <Px x={19} y={37} w={26} h={13} f={palette.body} />
        <Px x={25} y={40} w={14} h={8} f={palette.belly} />
        <Px x={21} y={50} w={6} h={6} f={INK} />
        <Px x={22} y={50} w={4} h={5} f={palette.body} />
        <Px x={37} y={50} w={6} h={6} f={INK} />
        <Px x={38} y={50} w={4} h={5} f={palette.body} />
        <Px x={19} y={18} w={26} h={20} f={INK} />
        <Px x={20} y={19} w={24} h={18} f={palette.belly} />
        <Px x={11} y={16} w={9} h={7} f={INK} />
        <Px x={12} y={17} w={7} h={5} f={palette.ear} />
        <Px x={44} y={16} w={9} h={7} f={INK} />
        <Px x={45} y={17} w={7} h={5} f={palette.ear} />
        <Px x={23} y={9} w={5} h={10} f={INK} />
        <Px x={24} y={10} w={3} h={8} f={palette.horn} />
        <Px x={36} y={9} w={5} h={10} f={INK} />
        <Px x={37} y={10} w={3} h={8} f={palette.horn} />
        <Px x={29} y={13} w={6} h={6} f={INK} />
        <Px x={30} y={14} w={4} h={4} f={palette.body} />
        <Px x={25} y={26} w={4} h={5} f={palette.eye} />
        <Px x={26} y={27} w={1} h={1} f="#FFFFFF" />
        <Px x={35} y={26} w={4} h={5} f={palette.eye} />
        <Px x={36} y={27} w={1} h={1} f="#FFFFFF" />
        <Px x={30} y={32} w={4} h={1} f={INK} />
      </svg>
    </div>
  );
};

export type LanternTone = 'amber' | 'cyan' | 'violet';

export const CompanionSprite: React.FC<{
  size?: number;
  lanternTone?: LanternTone;
}> = ({ size = 76, lanternTone = 'amber' }) => {
  const flameOuter =
    lanternTone === 'violet'
      ? '#C084FC'
      : lanternTone === 'cyan'
      ? '#38BDF8'
      : '#F59E0B';
  const flameCore =
    lanternTone === 'violet'
      ? '#F5D0FE'
      : lanternTone === 'cyan'
      ? '#E0F2FE'
      : '#FEF08A';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      shapeRendering="crispEdges"
      className="pixelated overflow-visible select-none"
      aria-label="Vesper, Lantern-Warden"
    >
      {/* Shadow */}
      <Px x={18} y={57} w={26} h={3} f="rgba(0,0,0,0.4)" />
      {/* Hooded Travelling Cloak & Mantle */}
      <Px x={20} y={10} w={20} h={16} f={INK} />
      <Px x={22} y={12} w={16} h={13} f="#1E293B" />
      <Px x={24} y={12} w={12} h={4} f="#334155" />
      {/* Shadowed Visage & Faint Pale Eyes */}
      <Px x={23} y={18} w={14} h={9} f="#080B12" />
      <Px x={26} y={21} w={2} h={2} f={flameCore} />
      <Px x={32} y={21} w={2} h={2} f={flameCore} />
      {/* Scarf & Cartographer Satchel Strap */}
      <Px x={18} y={26} w={24} h={8} f={INK} />
      <Px x={20} y={27} w={20} h={6} f="#334155" />
      <Px x={21} y={28} w={18} h={2} f="#475569" />
      {/* Long Weathered Greatcoat */}
      <Px x={17} y={33} w={26} h={21} f={INK} />
      <Px x={19} y={34} w={22} h={19} f="#1E293B" />
      <Px x={26} y={35} w={8} h={17} f="#0F172A" />
      <Px x={24} y={34} w={2} h={18} f="#64748B" />
      {/* Boots */}
      <Px x={21} y={53} w={7} h={5} f={INK} />
      <Px x={22} y={53} w={5} h={4} f="#334155" />
      <Px x={32} y={53} w={7} h={5} f={INK} />
      <Px x={33} y={53} w={5} h={4} f="#334155" />
      {/* Astrolabe Staff & Hanging Lantern (Right Hand) */}
      <Px x={44} y={14} w={4} h={42} f={INK} />
      <Px x={45} y={15} w={2} h={40} f="#78350F" />
      <Px x={44} y={13} w={10} h={4} f={INK} />
      <Px x={45} y={14} w={8} h={2} f="#D97706" />
      {/* Swinging Brass Astrolabe Lantern */}
      <Px x={51} y={16} w={2} h={4} f="#94A3B8" />
      <Px x={46} y={20} w={12} h={12} f={flameOuter} opacity="0.24" />
      <Px x={48} y={20} w={8} h={11} f={INK} />
      <Px x={49} y={21} w={6} h={9} f={flameOuter} />
      <Px x={50} y={23} w={4} h={5} f={flameCore} />
      <Px x={51} y={24} w={2} h={2} f="#FFFFFF" />
      <Px x={49} y={20} w={6} h={2} f="#B45309" />
      <Px x={49} y={29} w={6} h={2} f="#B45309" />
    </svg>
  );
};

export const ClassCrest: React.FC<{ heroClass: HeroClassId }> = ({ heroClass }) => {
  const color = heroClass === 'swordsman' ? '#F87171' : '#38BDF8';

  return (
    <svg
      width="68"
      height="68"
      viewBox="0 0 64 64"
      shapeRendering="crispEdges"
      className="pixelated opacity-50 pointer-events-none select-none"
    >
      <Px x={20} y={6} w={24} h={2} f={color} />
      <Px x={20} y={54} w={24} h={2} f={color} />
      <Px x={8} y={18} w={2} h={24} f={color} />
      <Px x={54} y={18} w={2} h={24} f={color} />
      <Px x={12} y={12} w={6} h={2} f={color} />
      <Px x={46} y={12} w={6} h={2} f={color} />
      <Px x={12} y={48} w={6} h={2} f={color} />
      <Px x={46} y={48} w={6} h={2} f={color} />

      {heroClass === 'swordsman' ? (
        <>
          <Px x={30} y={14} w={4} h={30} f={color} />
          <Px x={22} y={36} w={20} h={4} f={color} />
          <Px x={29} y={42} w={6} h={6} f={color} />
        </>
      ) : (
        <>
          <Px x={29} y={16} w={6} h={32} f={color} />
          <Px x={24} y={16} w={16} h={6} f={color} />
          <Px x={26} y={14} w={12} h={4} f="#BAE6FD" />
        </>
      )}
    </svg>
  );
};

export const GearIcon: React.FC<{
  slot: EquipSlot;
  variant?: number;
  size?: number;
  tier?: number;
  locked?: boolean;
  name?: string;
}> = ({ slot, variant = 0, size = 44, tier, locked = false, name }) => {
  const cls = `pixelated ${locked ? 'brightness-[0.35] contrast-125 grayscale opacity-75' : ''}`;
  const matPalette = resolveGearMaterialPalette(name ? { name, tier: tier ?? 0 } : { name: '', tier: tier ?? 0 });

  const renderSvg = () => {
    if (slot === 'weapon') {
      if (variant === 1) {
        // T0 Rare: Venetian Broadsword (Swordsman)
        return (
          <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
            <Px x={12} y={46} w={6} h={6} f={INK} />
            <Px x={13} y={47} w={4} h={4} f="#DC2626" />
            <Px x={16} y={38} w={10} h={10} f={INK} />
            <Px x={17} y={39} w={8} h={8} f="#FBBF24" />
            <Px x={24} y={34} w={8} h={6} f={INK} />
            <Px x={30} y={28} w={8} h={6} f={INK} />
            <Px x={36} y={22} w={8} h={6} f={INK} />
            <Px x={42} y={16} w={8} h={6} f={INK} />
            <Px x={46} y={12} w={6} h={6} f={INK} />
            <Px x={25} y={35} w={6} h={4} f="#E2E8F0" />
            <Px x={31} y={29} w={6} h={4} f="#F8FAFC" />
            <Px x={37} y={23} w={6} h={4} f="#E2E8F0" />
            <Px x={43} y={17} w={6} h={4} f="#F8FAFC" />
            <Px x={47} y={13} w={4} h={4} f="#FFFFFF" />
            <Px x={32} y={30} w={3} h={2} f="#EF4444" />
            <Px x={38} y={24} w={3} h={2} f="#EF4444" />
          </svg>
        );
      }
      if (variant === 2) {
        // T0 Common: Traveler Armament (Neutral Spear-Blade)
        return (
          <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
            <Px x={12} y={46} w={6} h={6} f={INK} />
            <Px x={16} y={42} w={6} h={6} f={INK} />
            <Px x={20} y={38} w={6} h={6} f={INK} />
            <Px x={24} y={34} w={6} h={6} f={INK} />
            <Px x={28} y={30} w={6} h={6} f={INK} />
            <Px x={13} y={47} w={4} h={4} f="#78350F" />
            <Px x={17} y={43} w={4} h={4} f="#92400E" />
            <Px x={21} y={39} w={4} h={4} f="#92400E" />
            <Px x={25} y={35} w={4} h={4} f="#B45309" />
            <Px x={29} y={31} w={4} h={4} f="#D97706" />
            <Px x={31} y={23} w={10} h={10} f={INK} />
            <Px x={33} y={25} w={6} h={6} f="#FBBF24" />
            <Px x={36} y={14} w={16} h={14} f={INK} />
            <Px x={42} y={10} w={12} h={12} f={INK} />
            <Px x={38} y={16} w={12} h={10} f="#CBD5E1" />
            <Px x={44} y={12} w={8} h={8} f="#F8FAFC" />
          </svg>
        );
      }
      if (variant === 3) {
        // T0 Uncommon: Quayside Halberd
        return (
          <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
            <Px x={11} y={47} w={6} h={6} f={INK} />
            <Px x={16} y={42} w={6} h={6} f={INK} />
            <Px x={21} y={37} w={6} h={6} f={INK} />
            <Px x={26} y={32} w={6} h={6} f={INK} />
            <Px x={31} y={27} w={6} h={6} f={INK} />
            <Px x={12} y={48} w={4} h={4} f="#57534E" />
            <Px x={17} y={43} w={4} h={4} f="#78716C" />
            <Px x={22} y={38} w={4} h={4} f="#78716C" />
            <Px x={27} y={33} w={4} h={4} f="#22C55E" />
            <Px x={32} y={28} w={4} h={4} f="#16A34A" />
            <Px x={34} y={16} w={18} h={16} f={INK} />
            <Px x={42} y={10} w={12} h={12} f={INK} />
            <Px x={36} y={18} w={14} h={12} f="#94A3B8" />
            <Px x={44} y={12} w={8} h={8} f="#E2E8F0" />
            <Px x={34} y={24} w={8} h={8} f="#4ADE80" />
          </svg>
        );
      }
      if (variant === 4) {
        // T1 Rare: Tempest Cutlass
        return (
          <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
            <Px x={12} y={46} w={8} h={6} f={INK} />
            <Px x={14} y={47} w={4} h={4} f="#38BDF8" />
            <Px x={17} y={37} w={10} h={11} f={INK} />
            <Px x={19} y={39} w={6} h={7} f="#0284C7" />
            <Px x={24} y={32} w={10} h={8} f={INK} />
            <Px x={32} y={25} w={10} h={8} f={INK} />
            <Px x={40} y={17} w={10} h={9} f={INK} />
            <Px x={45} y={12} w={8} h={7} f={INK} />
            <Px x={26} y={34} w={7} h={5} f="#7DD3FC" />
            <Px x={34} y={27} w={7} h={5} f="#BAE6FD" />
            <Px x={42} y={19} w={7} h={5} f="#E0F2FE" />
            <Px x={46} y={14} w={5} h={4} f="#FFFFFF" />
          </svg>
        );
      }
      if (variant === 5 || variant === 7) {
        // T1 Epic / Legendary Swordsman: Solstice Claymore & Sovereign Dawnblade
        const blade = variant === 7 ? '#FDE047' : '#FB923C';
        const core = variant === 7 ? '#FFFBEB' : '#FED7AA';
        const gem = variant === 7 ? '#F97316' : '#A855F7';
        return (
          <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
            <Px x={10} y={48} w={7} h={7} f={INK} />
            <Px x={12} y={50} w={3} h={3} f={gem} />
            <Px x={15} y={36} w={13} h={13} f={INK} />
            <Px x={17} y={38} w={9} h={9} f="#FBBF24" />
            <Px x={24} y={30} w={10} h={10} f={INK} />
            <Px x={31} y={23} w={10} h={10} f={INK} />
            <Px x={38} y={16} w={10} h={10} f={INK} />
            <Px x={45} y={10} w={9} h={9} f={INK} />
            <Px x={26} y={32} w={7} h={6} f={blade} />
            <Px x={33} y={25} w={7} h={6} f={core} />
            <Px x={40} y={18} w={7} h={6} f={blade} />
            <Px x={46} y={12} w={6} h={5} f="#FFFFFF" />
            <Px x={30} y={27} w={4} h={3} f={gem} />
          </svg>
        );
      }
      if (variant === 6 || variant === 8) {
        // T1 Epic / Legendary Mage: Astral Spire Scepter & Celestial Starwand
        const orb = variant === 8 ? '#F97316' : '#C084FC';
        const halo = variant === 8 ? '#FDE047' : '#38BDF8';
        return (
          <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
            <Px x={12} y={46} w={6} h={6} f={INK} />
            <Px x={16} y={42} w={6} h={6} f={INK} />
            <Px x={20} y={38} w={6} h={6} f={INK} />
            <Px x={24} y={34} w={6} h={6} f={INK} />
            <Px x={28} y={30} w={6} h={6} f={INK} />
            <Px x={13} y={47} w={4} h={4} f="#1E3A8A" />
            <Px x={17} y={43} w={4} h={4} f="#3B82F6" />
            <Px x={21} y={39} w={4} h={4} f="#6366F1" />
            <Px x={25} y={35} w={4} h={4} f="#8B5CF6" />
            <Px x={29} y={31} w={4} h={4} f={halo} />
            <Px x={30} y={10} w={24} h={24} f={INK} />
            <Px x={32} y={12} w={20} h={20} f={halo} />
            <Px x={35} y={15} w={14} h={14} f="#0F172A" />
            <Px x={38} y={18} w={8} h={8} f={orb} />
            <Px x={39} y={19} w={3} h={3} f="#FFFFFF" />
          </svg>
        );
      }
      if (variant >= 9 && variant <= 18) {
        const cfg = (
          {
            9: { staff: false, p1: '#D97706', p2: '#FDE68A', gem: '#92400E', hilt: '#B45309' },
            10: { staff: false, p1: '#64748B', p2: '#E2E8F0', gem: '#F59E0B', hilt: '#334155' },
            11: { staff: true, p1: '#D97706', p2: '#FEF08A', gem: '#2DD4BF', hilt: '#F59E0B' },
            12: { staff: false, p1: '#B45309', p2: '#FDE047', gem: '#EF4444', hilt: '#FBBF24' },
            13: { staff: true, p1: '#059669', p2: '#6EE7B7', gem: '#FDE047', hilt: '#047857' },
            14: { staff: false, p1: '#475569', p2: '#F8FAFC', gem: '#EF4444', hilt: '#991B1B' },
            15: { staff: true, p1: '#7C3AED', p2: '#DDD6FE', gem: '#34D399', hilt: '#4C1D95' },
            16: { staff: false, p1: '#C2410C', p2: '#FDBA74', gem: '#FDE047', hilt: '#7C2D12' },
            17: { staff: true, p1: '#312E81', p2: '#FACC15', gem: '#F43F5E', hilt: '#F59E0B' },
            18: { staff: false, p1: '#FACC15', p2: '#FFFBEB', gem: '#DC2626', hilt: '#991B1B' },
          } as Record<number, { staff: boolean; p1: string; p2: string; gem: string; hilt: string }>
        )[variant];
        if (cfg.staff) {
          return (
            <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
              <Px x={11} y={47} w={6} h={6} f={INK} />
              <Px x={15} y={43} w={6} h={6} f={INK} />
              <Px x={19} y={39} w={6} h={6} f={INK} />
              <Px x={23} y={35} w={6} h={6} f={INK} />
              <Px x={27} y={31} w={6} h={6} f={INK} />
              <Px x={12} y={48} w={4} h={4} f={cfg.hilt} />
              <Px x={16} y={44} w={4} h={4} f={cfg.p1} />
              <Px x={20} y={40} w={4} h={4} f={cfg.hilt} />
              <Px x={24} y={36} w={4} h={4} f={cfg.p1} />
              <Px x={28} y={32} w={4} h={4} f={cfg.p2} />
              <Px x={29} y={9} w={26} h={26} f={INK} />
              <Px x={31} y={11} w={22} h={22} f={cfg.p1} />
              <Px x={34} y={14} w={16} h={16} f={cfg.p2} />
              <Px x={37} y={17} w={10} h={10} f={cfg.gem} />
              <Px x={39} y={19} w={3} h={3} f="#FFFFFF" />
              {variant >= 15 && <Px x={48} y={8} w={5} h={5} f={cfg.p2} />}
            </svg>
          );
        }
        return (
          <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
            <Px x={10} y={48} w={7} h={7} f={INK} />
            <Px x={12} y={50} w={3} h={3} f={cfg.gem} />
            <Px x={14} y={36} w={14} h={14} f={INK} />
            <Px x={16} y={38} w={10} h={10} f={cfg.hilt} />
            <Px x={23} y={29} w={11} h={11} f={INK} />
            <Px x={30} y={22} w={11} h={11} f={INK} />
            <Px x={37} y={15} w={11} h={11} f={INK} />
            <Px x={44} y={9} w={10} h={10} f={INK} />
            <Px x={25} y={31} w={8} h={7} f={cfg.p1} />
            <Px x={32} y={24} w={8} h={7} f={cfg.p2} />
            <Px x={39} y={17} w={8} h={7} f={cfg.p1} />
            <Px x={45} y={11} w={7} h={6} f="#FFFFFF" />
            <Px x={29} y={26} w={4} h={4} f={cfg.gem} />
            {variant >= 16 && <Px x={36} y={19} w={4} h={3} f={cfg.gem} />}
          </svg>
        );
      }
      // T0 Rare: Sun-Ruby Staff (Mage)
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
          <Px x={12} y={46} w={6} h={6} f={INK} />
          <Px x={16} y={42} w={6} h={6} f={INK} />
          <Px x={20} y={38} w={6} h={6} f={INK} />
          <Px x={24} y={34} w={6} h={6} f={INK} />
          <Px x={28} y={30} w={6} h={6} f={INK} />
          <Px x={13} y={47} w={4} h={4} f="#B45309" />
          <Px x={17} y={43} w={4} h={4} f="#D97706" />
          <Px x={21} y={39} w={4} h={4} f="#D97706" />
          <Px x={25} y={35} w={4} h={4} f="#F59E0B" />
          <Px x={29} y={31} w={4} h={4} f="#FBBF24" />
          <Px x={32} y={12} w={20} h={20} f={INK} />
          <Px x={34} y={14} w={16} h={16} f="#FBBF24" />
          <Px x={38} y={18} w={8} h={8} f="#EF4444" />
          <Px x={39} y={19} w={3} h={3} f="#FECACA" />
        </svg>
      );
    }

    if (slot === 'offhand') {
      if (variant === 1) {
        // T0 Rare: Aegis Kite Shield (Swordsman)
        return (
          <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
            <Px x={16} y={12} w={32} h={32} f={INK} />
            <Px x={20} y={44} w={24} h={6} f={INK} />
            <Px x={26} y={50} w={12} h={4} f={INK} />
            <Px x={18} y={14} w={28} h={28} f="#CBD5E1" />
            <Px x={22} y={42} w={20} h={6} f="#94A3B8" />
            <Px x={28} y={48} w={8} h={4} f="#94A3B8" />
            <Px x={21} y={17} w={22} h={22} f="#DC2626" />
            <Px x={28} y={24} w={8} h={8} f="#FBBF24" />
          </svg>
        );
      }
      if (variant === 2) {
        // T0 Common: Harbor Buckler
        return (
          <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
            <Px x={18} y={12} w={28} h={40} f={INK} />
            <Px x={12} y={18} w={40} h={28} f={INK} />
            <Px x={16} y={14} w={32} h={36} f={INK} />
            <Px x={20} y={14} w={24} h={36} f="#64748B" />
            <Px x={14} y={20} w={36} h={24} f="#64748B" />
            <Px x={20} y={18} w={24} h={28} f="#78350F" />
            <Px x={18} y={22} w={28} h={20} f="#92400E" />
            <Px x={26} y={26} w={12} h={12} f={INK} />
            <Px x={28} y={28} w={8} h={8} f="#FBBF24" />
            <Px x={29} y={29} w={3} h={3} f="#FEF08A" />
          </svg>
        );
      }
      if (variant === 3) {
        // T0 Uncommon: Tidewatch Targe
        return (
          <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
            <Px x={16} y={12} w={32} h={40} f={INK} />
            <Px x={12} y={16} w={40} h={32} f={INK} />
            <Px x={18} y={14} w={28} h={36} f="#94A3B8" />
            <Px x={14} y={18} w={36} h={28} f="#94A3B8" />
            <Px x={20} y={18} w={24} h={28} f="#0F766E" />
            <Px x={20} y={28} w={24} h={6} f="#2DD4BF" />
            <Px x={27} y={25} w={10} h={12} f={INK} />
            <Px x={29} y={27} w={6} h={8} f="#4ADE80" />
          </svg>
        );
      }
      if (variant === 4) {
        // T1 Rare: Coral Bulwark
        return (
          <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
            <Px x={15} y={11} w={34} h={34} f={INK} />
            <Px x={19} y={44} w={26} h={7} f={INK} />
            <Px x={17} y={13} w={30} h={30} f="#0284C7" />
            <Px x={21} y={43} w={22} h={6} f="#0369A1" />
            <Px x={20} y={17} w={24} h={22} f="#FB7185" />
            <Px x={27} y={23} w={10} h={10} f="#BAE6FD" />
          </svg>
        );
      }
      if (variant === 5) {
        // T1 Epic: Lioncrest Tower Shield
        return (
          <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
            <Px x={13} y={10} w={38} h={38} f={INK} />
            <Px x={18} y={48} w={28} h={6} f={INK} />
            <Px x={15} y={12} w={34} h={34} f="#FBBF24" />
            <Px x={19} y={16} w={26} h={28} f="#581C87" />
            <Px x={26} y={22} w={12} h={14} f="#FDE047" />
            <Px x={29} y={25} w={6} h={6} f="#A855F7" />
          </svg>
        );
      }
      if (variant === 6) {
        // T1 Epic: Siren's Star-Codex
        return (
          <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
            <Px x={13} y={11} w={38} h={42} f={INK} />
            <Px x={15} y={13} w={7} h={38} f="#E2E8F0" />
            <Px x={22} y={13} w={27} h={38} f="#4C1D95" />
            <Px x={24} y={15} w={23} h={34} f="#7C3AED" />
            <Px x={29} y={22} w={12} h={14} f="#FDE047" />
            <Px x={32} y={25} w={6} h={8} f="#38BDF8" />
          </svg>
        );
      }
      if (variant === 7 || variant === 8) {
        // T1 Legendary Offhand: Dawnwall Bastion (7) / Celestial Tide-Lexicon (8)
        if (variant === 7) {
          return (
            <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
              <Px x={13} y={10} w={38} h={38} f={INK} />
              <Px x={18} y={48} w={28} h={6} f={INK} />
              <Px x={15} y={12} w={34} h={34} f="#FDE047" />
              <Px x={19} y={16} w={26} h={28} f="#EA580C" />
              <Px x={26} y={22} w={12} h={14} f="#FFFBEB" />
              <Px x={29} y={25} w={6} h={6} f="#F97316" />
            </svg>
          );
        }
        return (
          <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
            <Px x={13} y={11} w={38} h={42} f={INK} />
            <Px x={15} y={13} w={7} h={38} f="#FDE047" />
            <Px x={22} y={13} w={27} h={38} f="#0284C7" />
            <Px x={24} y={15} w={23} h={34} f="#0369A1" />
            <Px x={29} y={22} w={12} h={14} f="#FDE047" />
            <Px x={32} y={25} w={6} h={8} f="#F97316" />
          </svg>
        );
      }
      if (variant >= 9 && variant <= 18) {
        const cfg = (
          {
            9: { tome: false, rim: '#D97706', body: '#78350F', core: '#FDE68A', sigil: '#B45309' },
            10: { tome: false, rim: '#94A3B8', body: '#334155', core: '#F59E0B', sigil: '#FDE047' },
            11: { tome: true, rim: '#F59E0B', body: '#92400E', core: '#2DD4BF', sigil: '#FEF08A' },
            12: { tome: false, rim: '#FBBF24', body: '#7C2D12', core: '#EF4444', sigil: '#FDE047' },
            13: { tome: true, rim: '#34D399', body: '#064E3B', core: '#FDE047', sigil: '#6EE7B7' },
            14: { tome: false, rim: '#CBD5E1', body: '#1E293B', core: '#DC2626', sigil: '#F8FAFC' },
            15: { tome: true, rim: '#C084FC', body: '#3B0764', core: '#34D399', sigil: '#EDE9FE' },
            16: { tome: false, rim: '#FB923C', body: '#431407', core: '#FDE047', sigil: '#EA580C' },
            17: { tome: true, rim: '#FACC15', body: '#1E1B4B', core: '#F43F5E', sigil: '#FEF08A' },
            18: { tome: false, rim: '#FDE047', body: '#7F1D1D', core: '#FB923C', sigil: '#FFFBEB' },
          } as Record<number, { tome: boolean; rim: string; body: string; core: string; sigil: string }>
        )[variant];
        if (cfg.tome) {
          return (
            <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
              <Px x={13} y={11} w={38} h={42} f={INK} />
              <Px x={15} y={13} w={7} h={38} f={cfg.rim} />
              <Px x={22} y={13} w={27} h={38} f={cfg.body} />
              <Px x={25} y={16} w={21} h={32} f={cfg.rim} />
              <Px x={27} y={18} w={17} h={28} f={cfg.body} />
              <Px x={29} y={23} w={12} h={14} f={cfg.core} />
              <Px x={32} y={26} w={6} h={8} f={cfg.sigil} />
            </svg>
          );
        }
        return (
          <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
            <Px x={13} y={10} w={38} h={38} f={INK} />
            <Px x={18} y={48} w={28} h={6} f={INK} />
            <Px x={15} y={12} w={34} h={34} f={cfg.rim} />
            <Px x={19} y={16} w={26} h={28} f={cfg.body} />
            <Px x={26} y={22} w={12} h={14} f={cfg.core} />
            <Px x={29} y={25} w={6} h={6} f={cfg.sigil} />
          </svg>
        );
      }
      // T0 Rare: Sapphire Grimoire (Mage)
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
          <Px x={14} y={12} w={36} h={40} f={INK} />
          <Px x={16} y={14} w={6} h={36} f="#94A3B8" />
          <Px x={22} y={14} w={26} h={36} f="#1E3A8A" />
          <Px x={24} y={16} w={22} h={32} f="#2563EB" />
          <Px x={30} y={24} w={10} h={12} f="#38BDF8" />
          <Px x={32} y={26} w={4} h={4} f="#E0F2FE" />
        </svg>
      );
    }

    if (slot === 'helm') {
      if (variant === 1) {
        // T0 Rare: Vanguard Visor (Swordsman)
        return (
          <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
            <Px x={24} y={8} w={16} h={10} f={INK} />
            <Px x={26} y={10} w={12} h={6} f="#DC2626" />
            <Px x={14} y={16} w={36} h={32} f={INK} />
            <Px x={16} y={18} w={32} h={28} f="#CBD5E1" />
            <Px x={18} y={20} w={28} h={10} f="#F1F5F9" />
            <Px x={18} y={32} w={28} h={6} f={INK} />
            <Px x={22} y={34} w={7} h={2} f="#38BDF8" />
            <Px x={35} y={34} w={7} h={2} f="#38BDF8" />
            <Px x={28} y={18} w={8} h={14} f="#FBBF24" />
          </svg>
        );
      }
      if (variant === 2) {
        // T0 Common: Sailor Hood
        return (
          <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
            <Px x={20} y={14} w={24} h={8} f={INK} />
            <Px x={14} y={20} w={36} h={28} f={INK} />
            <Px x={16} y={22} w={32} h={24} f="#334155" />
            <Px x={22} y={16} w={20} h={8} f="#475569" />
            <Px x={20} y={26} w={24} h={16} f="#0F172A" />
            <Px x={18} y={40} w={28} h={6} f="#92400E" />
            <Px x={28} y={41} w={8} h={4} f="#FBBF24" />
          </svg>
        );
      }
      if (variant === 3) {
        // T0 Uncommon: Aqueduct Sallet
        return (
          <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
            <Px x={18} y={14} w={28} h={10} f={INK} />
            <Px x={14} y={22} w={36} h={24} f={INK} />
            <Px x={16} y={24} w={32} h={18} f="#64748B" />
            <Px x={20} y={16} w={24} h={10} f="#94A3B8" />
            <Px x={18} y={32} w={28} h={6} f="#0F172A" />
            <Px x={26} y={20} w={12} h={4} f="#22C55E" />
            <Px x={18} y={40} w={28} h={4} f="#D97706" />
          </svg>
        );
      }
      if (variant === 4) {
        // T1 Rare: Gale-Crest Helm
        return (
          <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
            <Px x={16} y={12} w={32} h={34} f={INK} />
            <Px x={18} y={14} w={28} h={28} f="#0EA5E9" />
            <Px x={22} y={16} w={20} h={10} f="#7DD3FC" />
            <Px x={20} y={28} w={24} h={10} f="#0F172A" />
            <Px x={28} y={12} w={8} h={14} f="#FDE047" />
          </svg>
        );
      }
      if (variant === 5) {
        // T1 Epic: Crimson Plate Helm
        return (
          <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
            <Px x={10} y={10} w={8} h={14} f={INK} />
            <Px x={46} y={10} w={8} h={14} f={INK} />
            <Px x={12} y={12} w={4} h={10} f="#FBBF24" />
            <Px x={48} y={12} w={4} h={10} f="#FBBF24" />
            <Px x={16} y={16} w={32} h={34} f={INK} />
            <Px x={18} y={18} w={28} h={30} f="#991B1B" />
            <Px x={20} y={28} w={24} h={8} f={INK} />
            <Px x={23} y={30} w={6} h={3} f="#FDE047" />
            <Px x={35} y={30} w={6} h={3} f="#FDE047" />
          </svg>
        );
      }
      if (variant === 6) {
        // T1 Epic: Starlight Diadem
        return (
          <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
            <Px x={12} y={16} w={40} h={24} f={INK} />
            <Px x={14} y={18} w={36} h={18} f="#A855F7" />
            <Px x={24} y={10} w={16} h={12} f={INK} />
            <Px x={26} y={12} w={12} h={8} f="#E9D5FF" />
            <Px x={28} y={24} w={8} h={8} f="#38BDF8" />
            <Px x={30} y={26} w={3} h={3} f="#FFFFFF" />
          </svg>
        );
      }
      if (variant === 7 || variant === 8) {
        // T1 Legendary Helm: Sovereign Dawn Greathelm (7) / Celestial Star-Crown (8)
        if (variant === 7) {
          return (
            <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
              <Px x={10} y={8} w={8} h={16} f={INK} />
              <Px x={46} y={8} w={8} h={16} f={INK} />
              <Px x={12} y={10} w={4} h={12} f="#FDE047" />
              <Px x={48} y={10} w={4} h={12} f="#FDE047" />
              <Px x={16} y={15} w={32} h={35} f={INK} />
              <Px x={18} y={17} w={28} h={31} f="#F59E0B" />
              <Px x={20} y={27} w={24} h={8} f={INK} />
              <Px x={23} y={29} w={6} h={3} f="#FFFBEB" />
              <Px x={35} y={29} w={6} h={3} f="#FFFBEB" />
              <Px x={28} y={17} w={8} h={10} f="#EA580C" />
            </svg>
          );
        }
        return (
          <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
            <Px x={12} y={14} w={40} h={26} f={INK} />
            <Px x={14} y={16} w={36} h={20} f="#FDE047" />
            <Px x={24} y={8} w={16} h={14} f={INK} />
            <Px x={26} y={10} w={12} h={10} f="#FFFBEB" />
            <Px x={28} y={22} w={8} h={8} f="#F97316" />
            <Px x={30} y={24} w={3} h={3} f="#FFFFFF" />
          </svg>
        );
      }
      if (variant >= 9 && variant <= 18) {
        const cfg = (
          {
            9: { crown: false, body: '#D97706', trim: '#FEF3C7', visor: '#78350F', gem: '#F59E0B' },
            10: { crown: false, body: '#475569', trim: '#CBD5E1', visor: '#0F172A', gem: '#F59E0B' },
            11: { crown: true, body: '#F59E0B', trim: '#FEF08A', visor: '#1E293B', gem: '#2DD4BF' },
            12: { crown: false, body: '#B45309', trim: '#FDE047', visor: '#450A0A', gem: '#EF4444' },
            13: { crown: true, body: '#059669', trim: '#A7F3D0', visor: '#064E3B', gem: '#FDE047' },
            14: { crown: false, body: '#334155', trim: '#E2E8F0', visor: '#0F172A', gem: '#EF4444' },
            15: { crown: true, body: '#7C3AED', trim: '#DDD6FE', visor: '#2E1065', gem: '#34D399' },
            16: { crown: false, body: '#9A3412', trim: '#FB923C', visor: '#1C1917', gem: '#FDE047' },
            17: { crown: true, body: '#312E81', trim: '#FACC15', visor: '#0F172A', gem: '#F43F5E' },
            18: { crown: false, body: '#991B1B', trim: '#FDE047', visor: '#1C1917', gem: '#FB923C' },
          } as Record<number, { crown: boolean; body: string; trim: string; visor: string; gem: string }>
        )[variant];
        if (cfg.crown) {
          return (
            <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
              <Px x={12} y={14} w={40} h={26} f={INK} />
              <Px x={14} y={16} w={36} h={20} f={cfg.body} />
              <Px x={22} y={8} w={20} h={12} f={INK} />
              <Px x={24} y={10} w={16} h={8} f={cfg.trim} />
              <Px x={28} y={22} w={8} h={8} f={cfg.gem} />
              <Px x={30} y={24} w={3} h={3} f="#FFFFFF" />
            </svg>
          );
        }
        return (
          <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
            <Px x={10} y={8} w={8} h={16} f={INK} />
            <Px x={46} y={8} w={8} h={16} f={INK} />
            <Px x={12} y={10} w={4} h={12} f={cfg.trim} />
            <Px x={48} y={10} w={4} h={12} f={cfg.trim} />
            <Px x={16} y={15} w={32} h={35} f={INK} />
            <Px x={18} y={17} w={28} h={31} f={cfg.body} />
            <Px x={20} y={27} w={24} h={8} f={INK} />
            <Px x={23} y={29} w={6} h={3} f={cfg.trim} />
            <Px x={35} y={29} w={6} h={3} f={cfg.trim} />
            <Px x={28} y={17} w={8} h={10} f={cfg.gem} />
          </svg>
        );
      }
      // T0 Rare: Skywing Circlet (Mage)
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
          <Px x={10} y={14} w={10} h={14} f={INK} />
          <Px x={44} y={14} w={10} h={14} f={INK} />
          <Px x={12} y={16} w={6} h={10} f="#7DD3FC" />
          <Px x={46} y={16} w={6} h={10} f="#7DD3FC" />
          <Px x={16} y={22} w={32} h={22} f={INK} />
          <Px x={18} y={24} w={28} h={18} f="#E2E8F0" />
          <Px x={20} y={26} w={24} h={8} f="#94A3B8" />
          <Px x={28} y={28} w={8} h={8} f="#38BDF8" />
          <Px x={30} y={30} w={3} h={3} f="#E0F2FE" />
        </svg>
      );
    }

    if (slot === 'armor') {
      if (variant === 1) {
        // T0 Rare: Noble Brigandine (Swordsman)
        return (
          <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
            <Px x={10} y={16} w={44} h={14} f={INK} />
            <Px x={18} y={14} w={28} h={36} f={INK} />
            <Px x={20} y={16} w={24} h={32} f="#CBD5E1" />
            <Px x={12} y={18} w={10} h={10} f="#94A3B8" />
            <Px x={42} y={18} w={10} h={10} f="#94A3B8" />
            <Px x={28} y={16} w={8} h={18} f="#DC2626" />
            <Px x={20} y={36} w={24} h={5} f="#78350F" />
            <Px x={29} y={36} w={6} h={5} f="#FBBF24" />
          </svg>
        );
      }
      if (variant === 2) {
        // T0 Common: Linen Doublet
        return (
          <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
            <Px x={14} y={16} w={36} h={14} f={INK} />
            <Px x={18} y={14} w={28} h={36} f={INK} />
            <Px x={20} y={16} w={24} h={32} f="#64748B" />
            <Px x={16} y={18} w={6} h={10} f="#475569" />
            <Px x={42} y={18} w={6} h={10} f="#475569" />
            <Px x={28} y={16} w={8} h={14} f="#92400E" />
            <Px x={20} y={35} w={24} h={5} f="#451A03" />
            <Px x={30} y={35} w={4} h={5} f="#FBBF24" />
          </svg>
        );
      }
      if (variant === 3) {
        // T0 Uncommon: Vanguard Jerkin
        return (
          <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
            <Px x={12} y={16} w={40} h={14} f={INK} />
            <Px x={18} y={14} w={28} h={36} f={INK} />
            <Px x={20} y={16} w={24} h={32} f="#166534" />
            <Px x={14} y={18} w={8} h={10} f="#22C55E" />
            <Px x={42} y={18} w={8} h={10} f="#22C55E" />
            <Px x={27} y={16} w={10} h={16} f="#854D0E" />
            <Px x={20} y={35} w={24} h={5} f="#451A03" />
            <Px x={29} y={35} w={6} h={5} f="#FBBF24" />
          </svg>
        );
      }
      if (variant === 4) {
        // T1 Rare: Reefscale Hauberk
        return (
          <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
            <Px x={12} y={15} w={40} h={15} f={INK} />
            <Px x={18} y={13} w={28} h={38} f={INK} />
            <Px x={20} y={15} w={24} h={34} f="#0369A1" />
            <Px x={14} y={17} w={8} h={10} f="#38BDF8" />
            <Px x={42} y={17} w={8} h={10} f="#38BDF8" />
            <Px x={25} y={19} w={14} h={12} f="#7DD3FC" />
            <Px x={20} y={36} w={24} h={5} f="#1E293B" />
          </svg>
        );
      }
      if (variant === 5) {
        // T1 Epic: Solstice Plate Mail
        return (
          <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
            <Px x={9} y={14} w={46} h={16} f={INK} />
            <Px x={17} y={12} w={30} h={40} f={INK} />
            <Px x={19} y={14} w={26} h={36} f="#F59E0B" />
            <Px x={11} y={16} w={10} h={12} f="#FDE047" />
            <Px x={43} y={16} w={10} h={12} f="#FDE047" />
            <Px x={27} y={18} w={10} h={14} f="#B91C1C" />
            <Px x={19} y={36} w={26} h={5} f="#451A03" />
          </svg>
        );
      }
      if (variant === 6) {
        // T1 Epic: Astral Vestments
        return (
          <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
            <Px x={11} y={15} w={42} h={15} f={INK} />
            <Px x={17} y={13} w={30} h={39} f={INK} />
            <Px x={19} y={15} w={26} h={35} f="#4C1D95" />
            <Px x={13} y={17} w={8} h={11} f="#C084FC" />
            <Px x={43} y={17} w={8} h={11} f="#C084FC" />
            <Px x={28} y={17} w={8} h={16} f="#38BDF8" />
            <Px x={19} y={36} w={26} h={5} f="#FBBF24" />
          </svg>
        );
      }
      if (variant === 7 || variant === 8) {
        // T1 Legendary Armor: Sovereign Dawnplate (7) / Celestial Star-Mantle (8)
        if (variant === 7) {
          return (
            <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
              <Px x={8} y={13} w={48} h={17} f={INK} />
              <Px x={16} y={11} w={32} h={42} f={INK} />
              <Px x={18} y={13} w={28} h={38} f="#FDE047" />
              <Px x={10} y={15} w={11} h={13} f="#FBBF24" />
              <Px x={43} y={15} w={11} h={13} f="#FBBF24" />
              <Px x={26} y={18} w={12} h={15} f="#EA580C" />
              <Px x={18} y={37} w={28} h={5} f="#7C2D12" />
            </svg>
          );
        }
        return (
          <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
            <Px x={10} y={14} w={44} h={16} f={INK} />
            <Px x={16} y={12} w={32} h={40} f={INK} />
            <Px x={18} y={14} w={28} h={36} f="#0369A1" />
            <Px x={12} y={16} w={9} h={12} f="#FDE047" />
            <Px x={43} y={16} w={9} h={12} f="#FDE047" />
            <Px x={27} y={17} w={10} h={16} f="#38BDF8" />
            <Px x={18} y={37} w={28} h={5} f="#F97316" />
          </svg>
        );
      }
      if (variant >= 9 && variant <= 18) {
        const cfg = (
          {
            9: { main: '#D97706', shoulder: '#FDE68A', crest: '#92400E', belt: '#451A03' },
            10: { main: '#475569', shoulder: '#CBD5E1', crest: '#F59E0B', belt: '#1E293B' },
            11: { main: '#D97706', shoulder: '#FEF08A', crest: '#2DD4BF', belt: '#78350F' },
            12: { main: '#B45309', shoulder: '#FDE047', crest: '#DC2626', belt: '#451A03' },
            13: { main: '#065F46', shoulder: '#34D399', crest: '#FDE047', belt: '#064E3B' },
            14: { main: '#334155', shoulder: '#94A3B8', crest: '#DC2626', belt: '#0F172A' },
            15: { main: '#5B21B6', shoulder: '#C084FC', crest: '#34D399', belt: '#2E1065' },
            16: { main: '#7C2D12', shoulder: '#FB923C', crest: '#FDE047', belt: '#431407' },
            17: { main: '#1E1B4B', shoulder: '#FACC15', crest: '#F43F5E', belt: '#312E81' },
            18: { main: '#991B1B', shoulder: '#FDE047', crest: '#FB923C', belt: '#450A0A' },
          } as Record<number, { main: string; shoulder: string; crest: string; belt: string }>
        )[variant];
        return (
          <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
            <Px x={8} y={13} w={48} h={17} f={INK} />
            <Px x={16} y={11} w={32} h={42} f={INK} />
            <Px x={18} y={13} w={28} h={38} f={cfg.main} />
            <Px x={10} y={15} w={11} h={13} f={cfg.shoulder} />
            <Px x={43} y={15} w={11} h={13} f={cfg.shoulder} />
            <Px x={26} y={18} w={12} h={15} f={cfg.crest} />
            <Px x={18} y={37} w={28} h={5} f={cfg.belt} />
            <Px x={29} y={37} w={6} h={5} f={cfg.shoulder} />
          </svg>
        );
      }
      // T0 Rare: Cloudweaver Robe (Mage)
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
          <Px x={12} y={16} w={40} h={14} f={INK} />
          <Px x={18} y={14} w={28} h={36} f={INK} />
          <Px x={20} y={16} w={24} h={32} f="#EFF6FF" />
          <Px x={14} y={18} w={8} h={10} f="#38BDF8" />
          <Px x={42} y={18} w={8} h={10} f="#38BDF8" />
          <Px x={28} y={16} w={8} h={14} f="#2563EB" />
          <Px x={20} y={36} w={24} h={5} f="#1E293B" />
          <Px x={30} y={36} w={4} h={5} f="#FBBF24" />
        </svg>
      );
    }

    // Boots
    if (variant === 1) {
      // T0 Rare: Meadow Greaves (Swordsman)
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
          <Px x={12} y={14} w={16} h={36} f={INK} />
          <Px x={12} y={40} w={24} h={10} f={INK} />
          <Px x={14} y={16} w={12} h={24} f="#94A3B8" />
          <Px x={14} y={42} w={20} h={6} f="#475569" />
          <Px x={14} y={20} w={12} h={4} f="#DC2626" />
          <Px x={34} y={18} w={16} h={34} f={INK} />
          <Px x={34} y={42} w={20} h={10} f={INK} />
          <Px x={36} y={20} w={12} h={22} f="#CBD5E1" />
          <Px x={36} y={44} w={16} h={6} f="#64748B" />
          <Px x={36} y={24} w={12} h={4} f="#DC2626" />
        </svg>
      );
    }
    if (variant === 2) {
      // T0 Common: Dock Boots
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
          <Px x={12} y={14} w={16} h={36} f={INK} />
          <Px x={12} y={40} w={24} h={10} f={INK} />
          <Px x={14} y={16} w={12} h={24} f="#78350F" />
          <Px x={14} y={42} w={20} h={6} f="#451A03" />
          <Px x={14} y={20} w={12} h={4} f="#D97706" />
          <Px x={34} y={18} w={16} h={34} f={INK} />
          <Px x={34} y={42} w={20} h={10} f={INK} />
          <Px x={36} y={20} w={12} h={22} f="#92400E" />
          <Px x={36} y={44} w={16} h={6} f="#451A03" />
          <Px x={36} y={24} w={12} h={4} f="#D97706" />
        </svg>
      );
    }
    if (variant === 3) {
      // T0 Uncommon: Cobble Striders
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
          <Px x={12} y={14} w={16} h={36} f={INK} />
          <Px x={12} y={40} w={24} h={10} f={INK} />
          <Px x={14} y={16} w={12} h={24} f="#15803D" />
          <Px x={14} y={42} w={20} h={6} f="#14532D" />
          <Px x={14} y={20} w={12} h={4} f="#4ADE80" />
          <Px x={34} y={18} w={16} h={34} f={INK} />
          <Px x={34} y={42} w={20} h={10} f={INK} />
          <Px x={36} y={20} w={12} h={22} f="#16A34A" />
          <Px x={36} y={44} w={16} h={6} f="#14532D" />
          <Px x={36} y={24} w={12} h={4} f="#4ADE80" />
        </svg>
      );
    }
    if (variant === 4) {
      // T1 Rare: Windrunner Boots
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
          <Px x={12} y={14} w={16} h={36} f={INK} />
          <Px x={12} y={40} w={24} h={10} f={INK} />
          <Px x={14} y={16} w={12} h={24} f="#0284C7" />
          <Px x={14} y={42} w={20} h={6} f="#0369A1" />
          <Px x={14} y={20} w={12} h={4} f="#BAE6FD" />
          <Px x={34} y={18} w={16} h={34} f={INK} />
          <Px x={34} y={42} w={20} h={10} f={INK} />
          <Px x={36} y={20} w={12} h={22} f="#0EA5E9" />
          <Px x={36} y={44} w={16} h={6} f="#0369A1" />
          <Px x={36} y={24} w={12} h={4} f="#BAE6FD" />
        </svg>
      );
    }
    if (variant === 5) {
      // T1 Epic: Titan Sabatons
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
          <Px x={12} y={14} w={16} h={36} f={INK} />
          <Px x={12} y={40} w={24} h={10} f={INK} />
          <Px x={14} y={16} w={12} h={24} f="#D97706" />
          <Px x={14} y={42} w={20} h={6} f="#78350F" />
          <Px x={14} y={20} w={12} h={4} f="#FDE047" />
          <Px x={34} y={18} w={16} h={34} f={INK} />
          <Px x={34} y={42} w={20} h={10} f={INK} />
          <Px x={36} y={20} w={12} h={22} f="#F59E0B" />
          <Px x={36} y={44} w={16} h={6} f="#78350F" />
          <Px x={36} y={24} w={12} h={4} f="#FDE047" />
        </svg>
      );
    }
    if (variant === 6) {
      // T1 Epic: Starstep Slippers
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
          <Px x={12} y={14} w={16} h={36} f={INK} />
          <Px x={12} y={40} w={24} h={10} f={INK} />
          <Px x={14} y={16} w={12} h={24} f="#7C3AED" />
          <Px x={14} y={42} w={20} h={6} f="#4C1D95" />
          <Px x={14} y={20} w={12} h={4} f="#E9D5FF" />
          <Px x={34} y={18} w={16} h={34} f={INK} />
          <Px x={34} y={42} w={20} h={10} f={INK} />
          <Px x={36} y={20} w={12} h={22} f="#8B5CF6" />
          <Px x={36} y={44} w={16} h={6} f="#4C1D95" />
          <Px x={36} y={24} w={12} h={4} f="#E9D5FF" />
        </svg>
      );
    }
    if (variant === 7 || variant === 8) {
      // T1 Legendary Boots: Sovereign Dawn Greaves (7) / Celestial Star-Treads (8)
      const upper = variant === 7 ? '#FDE047' : '#38BDF8';
      const trim = variant === 7 ? '#EA580C' : '#FDE047';
      const sole = variant === 7 ? '#B45309' : '#0369A1';
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
          <Px x={12} y={14} w={16} h={36} f={INK} />
          <Px x={12} y={40} w={24} h={10} f={INK} />
          <Px x={14} y={16} w={12} h={24} f={upper} />
          <Px x={14} y={42} w={20} h={6} f={sole} />
          <Px x={14} y={20} w={12} h={4} f={trim} />
          <Px x={34} y={18} w={16} h={34} f={INK} />
          <Px x={34} y={42} w={20} h={10} f={INK} />
          <Px x={36} y={20} w={12} h={22} f={upper} />
          <Px x={36} y={44} w={16} h={6} f={sole} />
          <Px x={36} y={24} w={12} h={4} f={trim} />
        </svg>
      );
    }
    if (variant >= 9 && variant <= 18) {
      const cfg = (
        {
          9: { upper: '#D97706', sole: '#78350F', trim: '#FEF3C7' },
          10: { upper: '#64748B', sole: '#1E293B', trim: '#F59E0B' },
          11: { upper: '#F59E0B', sole: '#78350F', trim: '#2DD4BF' },
          12: { upper: '#B45309', sole: '#451A03', trim: '#FDE047' },
          13: { upper: '#059669', sole: '#064E3B', trim: '#FDE047' },
          14: { upper: '#475569', sole: '#0F172A', trim: '#EF4444' },
          15: { upper: '#7C3AED', sole: '#3B0764', trim: '#34D399' },
          16: { upper: '#C2410C', sole: '#431407', trim: '#FDE047' },
          17: { upper: '#312E81', sole: '#0F172A', trim: '#FACC15' },
          18: { upper: '#991B1B', sole: '#450A0A', trim: '#FDE047' },
        } as Record<number, { upper: string; sole: string; trim: string }>
      )[variant];
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
          <Px x={12} y={14} w={16} h={36} f={INK} />
          <Px x={12} y={40} w={24} h={10} f={INK} />
          <Px x={14} y={16} w={12} h={24} f={cfg.upper} />
          <Px x={14} y={42} w={20} h={6} f={cfg.sole} />
          <Px x={14} y={20} w={12} h={4} f={cfg.trim} />
          <Px x={34} y={18} w={16} h={34} f={INK} />
          <Px x={34} y={42} w={20} h={10} f={INK} />
          <Px x={36} y={20} w={12} h={22} f={cfg.upper} />
          <Px x={36} y={44} w={16} h={6} f={cfg.sole} />
          <Px x={36} y={24} w={12} h={4} f={cfg.trim} />
        </svg>
      );
    }
    // T0 Rare: Cobalt Striders (Mage)
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className={cls}>
        <Px x={12} y={14} w={16} h={36} f={INK} />
        <Px x={12} y={40} w={24} h={10} f={INK} />
        <Px x={14} y={16} w={12} h={24} f="#38BDF8" />
        <Px x={14} y={42} w={20} h={6} f="#1D4ED8" />
        <Px x={14} y={20} w={12} h={4} f="#E0F2FE" />
        <Px x={34} y={18} w={16} h={34} f={INK} />
        <Px x={34} y={42} w={20} h={10} f={INK} />
        <Px x={36} y={20} w={12} h={22} f="#2563EB" />
        <Px x={36} y={44} w={16} h={6} f="#1E3A8A" />
        <Px x={36} y={24} w={12} h={4} f="#E0F2FE" />
      </svg>
    );
  };

  const renderedSvg = recolorSvgElement(renderSvg(), matPalette);

  if (tier === undefined) {
    return <>{renderedSvg}</>;
  }

  return (
    <span className="relative inline-flex items-center justify-center shrink-0">
      {renderedSvg}
      <span
        className={`absolute -bottom-1 -left-1 px-1 py-[1px] rounded border font-extrabold font-mono-num leading-none pointer-events-none ${
          size <= 30 ? 'text-[7px]' : 'text-[8px]'
        } ${
          tier >= 2
            ? 'bg-[#292524]/95 border-amber-600/70 text-amber-200'
            : tier === 1
            ? 'bg-[#1E293B]/95 border-slate-400/70 text-slate-200'
            : 'bg-[#0B0E14]/95 border-stone-500/80 text-stone-200'
        }`}
      >
        T{tier}
      </span>
    </span>
  );
};

export const EnemyTierTag: React.FC<{
  tier?: EnemyTier;
  compact?: boolean;
}> = ({ tier = 'regular', compact = false }) => {
  const cfg = ENEMY_TIER_CONFIG[tier];
  if (!cfg || !cfg.showTag) return null;
  return (
    <span
      className={`inline-flex items-center rounded border font-extrabold font-pixel uppercase leading-none whitespace-nowrap ${cfg.badgeBg} ${cfg.badgeBorder} ${cfg.badgeText} ${
        compact ? 'px-1.5 py-0.5 text-[8px]' : 'px-2 py-0.5 text-[9px]'
      } ${tier === 'overlord' ? 'shadow-[0_0_8px_rgba(192,132,252,0.5)]' : ''}`}
    >
      {cfg.label}
    </span>
  );
};

export const MonsterSprite: React.FC<{
  biome: 'meadow' | 'woods' | 'ruins' | 'shrine' | 'spire';
  isBoss: boolean;
  tier?: EnemyTier;
  archetype?: EnemyArchetype;
  element?: SkillElement | 'Chaos';
  isHit?: boolean;
  hitColor?: string | null;
  attackPhase?: 'idle' | 'windup' | 'lunge';
  attackGlowColor?: string | null;
  size?: number;
}> = ({
  biome,
  isBoss,
  tier,
  archetype,
  element,
  isHit,
  hitColor = null,
  attackPhase = 'idle',
  attackGlowColor = null,
  size = 128,
}) => {
  const resolvedTier: EnemyTier = tier ?? (isBoss ? 'boss' : 'regular');
  const resolvedArchetype: EnemyArchetype =
    archetype ??
    (biome === 'spire'
      ? isBoss
        ? 'general'
        : 'rime'
      : biome === 'shrine'
      ? isBoss
        ? 'general'
        : 'siege'
      : biome === 'woods'
      ? 'corsair'
      : biome === 'ruins'
      ? isBoss
        ? 'corsair'
        : 'beast'
      : isBoss
      ? 'siege'
      : 'thrall');

  const elemAccent =
    element === 'Blight'
      ? '#84CC16'
      : element === 'Shadow'
      ? '#818CF8'
      : element === 'Ash'
      ? '#F97316'
      : element === 'Void'
      ? '#A855F7'
      : element === 'Chaos'
      ? '#E879F9'
      : element === 'Water'
      ? '#38BDF8'
      : element === 'Earth'
      ? '#D97706'
      : biome === 'meadow'
      ? '#84CC16'
      : biome === 'woods'
      ? '#818CF8'
      : biome === 'ruins'
      ? '#2DD4BF'
      : biome === 'shrine'
      ? '#F97316'
      : '#38BDF8';

  const tierRim =
    resolvedTier === 'overlord'
      ? '#E879F9'
      : resolvedTier === 'continent_boss'
      ? '#EF4444'
      : resolvedTier === 'boss'
      ? '#FB923C'
      : resolvedTier === 'miniboss'
      ? '#FACC15'
      : resolvedTier === 'elite'
      ? '#4ADE80'
      : null;

  const glowColor = attackGlowColor ?? elemAccent;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      shapeRendering="crispEdges"
      style={
        isHit && hitColor
          ? { filter: `brightness(1.45) drop-shadow(0 0 12px ${hitColor})` }
          : attackPhase === 'windup' || attackPhase === 'lunge'
          ? { filter: `brightness(1.2) drop-shadow(0 0 12px ${glowColor})` }
          : tierRim && (resolvedTier === 'overlord' || resolvedTier === 'continent_boss')
          ? { filter: `drop-shadow(0 0 8px ${tierRim}88)` }
          : undefined
      }
      className={`pixelated select-none overflow-visible transition-transform duration-150 ease-out ${
        isHit
          ? 'translate-x-2.5 brightness-150 scale-95'
          : attackPhase === 'lunge'
          ? '-translate-x-8 -translate-y-1.5 scale-110'
          : attackPhase === 'windup'
          ? 'translate-x-1.5 -translate-y-1 scale-105'
          : 'animate-breathe'
      }`}
    >
      <Px x={14} y={56} w={36} h={3} f="rgba(0,0,0,0.4)" />

      {/* Tier Sigil / Aura behind unit */}
      {tierRim && resolvedTier !== 'regular' && (
        <g opacity={0.9}>
          <Px x={28} y={6} w={8} h={3} f={INK} />
          <Px x={29} y={7} w={6} h={2} f={tierRim} />
          {(resolvedTier === 'boss' || resolvedTier === 'continent_boss' || resolvedTier === 'overlord') && (
            <>
              <Px x={12} y={18} w={3} h={3} f={tierRim} />
              <Px x={49} y={18} w={3} h={3} f={tierRim} />
            </>
          )}
        </g>
      )}

      {/* ARCHETYPE: OVERLORD / AGENT OF CHAOS */}
      {resolvedArchetype === 'overlord' && (
        <g>
          {/* Floating Chaos Eclipse Halo */}
          <Px x={18} y={7} w={28} h={3} f={INK} />
          <Px x={20} y={8} w={24} h={2} f="#C084FC" />
          <Px x={11} y={16} w={4} h={8} f="#E879F9" />
          <Px x={49} y={16} w={4} h={8} f="#E879F9" />
          {/* Levitating Abyssal Cloak */}
          <Px x={16} y={24} w={32} h={28} f={INK} />
          <Px x={18} y={26} w={28} h={24} f="#2E1065" />
          <Px x={22} y={28} w={20} h={20} f="#1E1B4B" />
          <Px x={14} y={40} w={6} h={11} f="#4C1D95" />
          <Px x={44} y={40} w={6} h={11} f="#4C1D95" />
          {/* Split Eclipse Mask */}
          <Px x={21} y={12} w={22} h={16} f={INK} />
          <Px x={23} y={14} w={9} h={12} f="#F8FAFC" />
          <Px x={32} y={14} w={9} h={12} f="#31102F" />
          <Px x={25} y={19} w={5} h={3} f="#F43F5E" />
          <Px x={34} y={19} w={5} h={3} f="#E879F9" />
          {/* Chaos Core Sigil */}
          <Px x={29} y={32} w={6} h={6} f={INK} />
          <Px x={30} y={33} w={4} h={4} f="#F472B6" />
        </g>
      )}

      {/* ARCHETYPE: DARKNESS GENERAL */}
      {resolvedArchetype === 'general' && (
        <g>
          {/* Sweeping Warlord Cape */}
          <Px x={10} y={22} w={44} h={30} f={INK} />
          <Px x={12} y={24} w={40} h={26} f="#1E1B4B" />
          {/* Horns */}
          <Px x={15} y={6} w={6} h={10} f={INK} />
          <Px x={16} y={8} w={4} h={7} f={elemAccent} />
          <Px x={43} y={6} w={6} h={10} f={INK} />
          <Px x={44} y={8} w={4} h={7} f={elemAccent} />
          {/* Plate Helm & Glowing Visor */}
          <Px x={21} y={12} w={22} h={16} f={INK} />
          <Px x={23} y={14} w={18} h={12} f="#27272A" />
          <Px x={24} y={19} w={6} h={3} f={elemAccent} />
          <Px x={34} y={19} w={6} h={3} f={elemAccent} />
          {/* Spiked Pauldrons & Chestplate */}
          <Px x={12} y={26} w={10} h={10} f={INK} />
          <Px x={13} y={27} w={8} h={8} f="#3F3F46" />
          <Px x={42} y={26} w={10} h={10} f={INK} />
          <Px x={43} y={27} w={8} h={8} f="#3F3F46" />
          <Px x={22} y={28} w={20} h={18} f="#18181B" />
          <Px x={29} y={31} w={6} h={6} f={elemAccent} />
          {/* Legs */}
          <Px x={23} y={46} w={7} h={10} f={INK} />
          <Px x={24} y={47} w={5} h={8} f="#3F3F46" />
          <Px x={34} y={46} w={7} h={10} f={INK} />
          <Px x={35} y={47} w={5} h={8} f="#3F3F46" />
          {/* Greatsword */}
          <Px x={7} y={14} w={5} h={32} f={INK} />
          <Px x={8} y={15} w={3} h={24} f={elemAccent} />
          <Px x={5} y={39} w={9} h={3} f="#FBBF24" />
        </g>
      )}

      {/* ARCHETYPE: HARBINGER (THALASSA / BRAMOK) */}
      {resolvedArchetype === 'harbinger' && (
        element === 'Earth' ? (
          <g>
            {/* Jagged Split-Mesa Obsidian Wings / Shoulder Monoliths */}
            <Px x={7} y={16} w={12} h={24} f={INK} />
            <Px x={9} y={18} w={8} h={20} f="#78350F" />
            <Px x={11} y={20} w={4} h={14} f="#F59E0B" />
            <Px x={45} y={16} w={12} h={24} f={INK} />
            <Px x={47} y={18} w={8} h={20} f="#78350F" />
            <Px x={49} y={20} w={4} h={14} f="#F59E0B" />
            {/* Tectonic Crest Crown */}
            <Px x={21} y={7} w={22} h={8} f={INK} />
            <Px x={23} y={8} w={4} h={6} f="#F59E0B" />
            <Px x={30} y={6} w={4} h={8} f="#FDE047" />
            <Px x={37} y={8} w={4} h={6} f="#F59E0B" />
            {/* Basalt Titan Head & Chest Core */}
            <Px x={20} y={14} w={24} h={14} f={INK} />
            <Px x={22} y={16} w={20} h={10} f="#44403C" />
            <Px x={25} y={20} w={4} h={3} f="#FBBF24" />
            <Px x={35} y={20} w={4} h={3} f="#FBBF24" />
            <Px x={17} y={28} w={30} h={26} f={INK} />
            <Px x={19} y={30} w={26} h={22} f="#57534E" />
            <Px x={26} y={33} w={12} h={14} f="#B45309" />
            <Px x={29} y={36} w={6} h={8} f="#FDE047" />
            {/* Great Rift-Cleaver Halberd */}
            <Px x={50} y={10} w={4} h={42} f={INK} />
            <Px x={46} y={8} w={11} h={9} f="#D97706" />
          </g>
        ) : (
          <g>
            {/* Tide-Fin Wings */}
            <Px x={8} y={18} w={12} h={22} f={INK} />
            <Px x={10} y={20} w={8} h={18} f="#0284C7" />
            <Px x={44} y={18} w={12} h={22} f={INK} />
            <Px x={46} y={20} w={8} h={18} f="#0284C7" />
            {/* Abyssal Crown */}
            <Px x={22} y={8} w={20} h={7} f={INK} />
            <Px x={24} y={9} w={4} h={5} f="#FEF08A" />
            <Px x={30} y={7} w={4} h={7} f="#38BDF8" />
            <Px x={36} y={9} w={4} h={5} f="#FEF08A" />
            {/* Head & Robe */}
            <Px x={21} y={14} w={22} h={14} f={INK} />
            <Px x={23} y={16} w={18} h={10} f="#7DD3FC" />
            <Px x={25} y={20} w={4} h={3} f="#FEF08A" />
            <Px x={35} y={20} w={4} h={3} f="#FEF08A" />
            <Px x={18} y={28} w={28} h={26} f={INK} />
            <Px x={20} y={30} w={24} h={22} f="#0369A1" />
            <Px x={26} y={32} w={12} h={16} f="#38BDF8" />
            {/* Siren Trident */}
            <Px x={51} y={10} w={3} h={42} f={INK} />
            <Px x={48} y={8} w={9} h={7} f="#FDE047" />
          </g>
        )
      )}

      {/* ARCHETYPE: TIDE-CORRUPTED THRALL */}
      {resolvedArchetype === 'thrall' && (
        <g>
          {/* Hooded Sea-Thrall Silhouette */}
          <Px x={20} y={14} w={24} h={18} f={INK} />
          <Px x={22} y={16} w={20} h={14} f="#134E4A" />
          <Px x={24} y={20} w={16} h={8} f="#0F172A" />
          <Px x={26} y={22} w={4} h={3} f={elemAccent} />
          <Px x={34} y={22} w={4} h={3} f={elemAccent} />
          {/* Barnacled Mantle */}
          <Px x={17} y={30} w={30} h={20} f={INK} />
          <Px x={19} y={32} w={26} h={16} f="#115E59" />
          <Px x={23} y={35} w={5} h={5} f={elemAccent} />
          <Px x={36} y={38} w={4} h={4} f="#99F6E4" />
          {/* Legs */}
          <Px x={22} y={50} w={6} h={6} f={INK} />
          <Px x={36} y={50} w={6} h={6} f={INK} />
          {/* Hooked Coral Blade */}
          <Px x={10} y={26} w={6} h={20} f={INK} />
          <Px x={11} y={27} w={4} h={13} f={elemAccent} />
        </g>
      )}

      {/* ARCHETYPE: BLACK-SAIL CORSAIR */}
      {resolvedArchetype === 'corsair' && (
        <g>
          {/* Tricorne / Corsair Hat */}
          <Px x={15} y={12} w={34} h={7} f={INK} />
          <Px x={21} y={7} w={22} h={6} f={INK} />
          <Px x={17} y={14} w={30} h={4} f="#1E293B" />
          <Px x={23} y={9} w={18} h={5} f="#31102F" />
          <Px x={30} y={10} w={4} h={4} f={elemAccent} />
          {/* Face & Glowing Eyes */}
          <Px x={21} y={19} w={22} h={12} f={INK} />
          <Px x={23} y={21} w={18} h={8} f="#1F2937" />
          <Px x={25} y={23} w={4} h={3} f={elemAccent} />
          <Px x={35} y={23} w={4} h={3} f={elemAccent} />
          {/* Sea-Coat */}
          <Px x={17} y={30} w={30} h={20} f={INK} />
          <Px x={19} y={32} w={26} h={16} f="#312E81" />
          <Px x={27} y={32} w={10} h={16} f="#0F172A" />
          <Px x={29} y={35} w={6} h={3} f="#FBBF24" />
          {/* Legs */}
          <Px x={22} y={50} w={6} h={6} f={INK} />
          <Px x={36} y={50} w={6} h={6} f={INK} />
          {/* Cutlass */}
          <Px x={9} y={22} w={6} h={22} f={INK} />
          <Px x={10} y={23} w={4} h={15} f="#E2E8F0" />
          <Px x={9} y={38} w={7} h={3} f={elemAccent} />
        </g>
      )}

      {/* ARCHETYPE: CINDER-OATH SIEGE CORPS */}
      {resolvedArchetype === 'siege' && (
        <g>
          {/* Spiked Iron Helm */}
          <Px x={18} y={10} w={6} h={8} f={INK} />
          <Px x={19} y={12} w={4} h={5} f={elemAccent} />
          <Px x={40} y={10} w={6} h={8} f={INK} />
          <Px x={41} y={12} w={4} h={5} f={elemAccent} />
          <Px x={20} y={15} w={24} h={14} f={INK} />
          <Px x={22} y={17} w={20} h={10} f="#374151" />
          <Px x={24} y={21} w={16} h={4} f={INK} />
          <Px x={26} y={22} w={4} h={2} f={elemAccent} />
          <Px x={34} y={22} w={4} h={2} f={elemAccent} />
          {/* Heavy Armor */}
          <Px x={13} y={28} w={38} h={22} f={INK} />
          <Px x={15} y={30} w={34} h={18} f="#1F2937" />
          <Px x={17} y={31} w={8} h={8} f="#7F1D1D" />
          <Px x={39} y={31} w={8} h={8} f="#7F1D1D" />
          <Px x={28} y={34} w={8} h={6} f={elemAccent} />
          {/* Legs */}
          <Px x={20} y={50} w={8} h={6} f={INK} />
          <Px x={36} y={50} w={8} h={6} f={INK} />
          {/* Siege Mace */}
          <Px x={6} y={20} w={8} h={10} f={INK} />
          <Px x={7} y={21} w={6} h={8} f={elemAccent} />
          <Px x={9} y={30} w={3} h={18} f={INK} />
        </g>
      )}

      {/* ARCHETYPE: MIRE-SHELL / RAZORFIN BEAST */}
      {resolvedArchetype === 'beast' && (
        <g>
          {/* Dorsal Carapace Spikes */}
          <Px x={18} y={12} w={6} h={8} f={INK} />
          <Px x={19} y={14} w={4} h={6} f={elemAccent} />
          <Px x={30} y={10} w={6} h={10} f={INK} />
          <Px x={31} y={12} w={4} h={8} f={elemAccent} />
          <Px x={42} y={14} w={6} h={8} f={INK} />
          <Px x={43} y={16} w={4} h={6} f={elemAccent} />
          {/* Armored Shell Body */}
          <Px x={12} y={20} w={40} h={28} f={INK} />
          <Px x={14} y={22} w={36} h={24} f="#1E3A3A" />
          <Px x={16} y={24} w={32} h={10} f="#0F766E" />
          {/* Glowing Eyes & Fanged Maw */}
          <Px x={18} y={31} w={7} h={5} f={INK} />
          <Px x={19} y={32} w={5} h={3} f={elemAccent} />
          <Px x={37} y={31} w={7} h={5} f={INK} />
          <Px x={38} y={32} w={5} h={3} f={elemAccent} />
          <Px x={22} y={39} w={20} h={5} f={INK} />
          <Px x={24} y={39} w={3} h={3} f="#F8FAFC" />
          <Px x={31} y={39} w={3} h={3} f="#F8FAFC" />
          <Px x={37} y={39} w={3} h={3} f="#F8FAFC" />
          {/* Clawed Legs */}
          <Px x={14} y={48} w={7} h={7} f={INK} />
          <Px x={28} y={48} w={8} h={7} f={INK} />
          <Px x={43} y={48} w={7} h={7} f={INK} />
        </g>
      )}

      {/* ARCHETYPE: RIME-BOUND SENTINEL */}
      {resolvedArchetype === 'rime' && (
        <g>
          {/* Jagged Frost Crown/Hood */}
          <Px x={24} y={6} w={16} h={10} f={INK} />
          <Px x={26} y={8} w={12} h={8} f="#4C1D95" />
          <Px x={19} y={14} w={26} h={16} f={INK} />
          <Px x={21} y={16} w={22} h={12} f="#312E81" />
          <Px x={24} y={21} w={5} h={3} f="#67E8F9" />
          <Px x={35} y={21} w={5} h={3} f="#67E8F9" />
          {/* Void-Ice Mantle */}
          <Px x={16} y={29} w={32} h={22} f={INK} />
          <Px x={18} y={31} w={28} h={18} f="#1E1B4B" />
          <Px x={24} y={33} w={16} h={14} f="#38BDF8" />
          <Px x={28} y={36} w={8} h={6} f={elemAccent} />
          {/* Floating Ice Shard + Halberd */}
          <Px x={9} y={16} w={4} h={34} f={INK} />
          <Px x={7} y={12} w={8} h={9} f="#A5F3FC" />
          <Px x={51} y={22} w={5} h={9} f="#67E8F9" />
        </g>
      )}

      {/* CATHEDRAL ARCHETYPE: ABYSSAL ACOLYTE */}
      {resolvedArchetype === 'acolyte' && (
        <g>
          {/* Pointed Cowl Hood */}
          <Px x={26} y={7} w={12} h={8} f={INK} />
          <Px x={28} y={9} w={8} h={6} f="#312E81" />
          <Px x={20} y={14} w={24} h={16} f={INK} />
          <Px x={22} y={16} w={20} h={12} f="#1E1B4B" />
          <Px x={24} y={19} w={16} h={8} f="#090D16" />
          <Px x={26} y={22} w={4} h={3} f={elemAccent} />
          <Px x={34} y={22} w={4} h={3} f={elemAccent} />
          {/* Tattered Choir Cassock */}
          <Px x={17} y={29} w={30} h={24} f={INK} />
          <Px x={19} y={31} w={26} h={20} f="#1E1B4B" />
          <Px x={27} y={31} w={10} h={18} f="#31102F" />
          <Px x={30} y={35} w={4} h={10} f={elemAccent} />
          {/* Swinging Censer */}
          <Px x={9} y={26} w={3} h={14} f={INK} />
          <Px x={7} y={40} w={7} h={8} f={INK} />
          <Px x={8} y={41} w={5} h={6} f={elemAccent} />
          {/* Sacrificial Bell-Dagger */}
          <Px x={49} y={24} w={5} h={18} f={INK} />
          <Px x={50} y={25} w={3} h={11} f="#CBD5E1" />
        </g>
      )}

      {/* CATHEDRAL ARCHETYPE: CENOTAPH TOMB-KNIGHT */}
      {resolvedArchetype === 'cenotaph' && (
        <g>
          {/* Sunken Cathedral Greathelm & Spire Crest */}
          <Px x={28} y={6} w={8} h={8} f={INK} />
          <Px x={30} y={8} w={4} h={6} f="#38BDF8" />
          <Px x={19} y={13} w={26} h={16} f={INK} />
          <Px x={21} y={15} w={22} h={12} f="#334155" />
          <Px x={24} y={20} w={16} h={4} f={INK} />
          <Px x={26} y={21} w={4} h={2} f={elemAccent} />
          <Px x={34} y={21} w={4} h={2} f={elemAccent} />
          {/* Stone-Plate Armor */}
          <Px x={13} y={28} w={38} h={22} f={INK} />
          <Px x={15} y={30} w={34} h={18} f="#1E293B" />
          <Px x={27} y={32} w={10} h={14} f="#475569" />
          <Px x={30} y={34} w={4} h={8} f={elemAccent} />
          {/* Reliquary Tower Shield + Halberd */}
          <Px x={44} y={26} w={13} h={24} f={INK} />
          <Px x={46} y={28} w={9} h={20} f="#0F172A" />
          <Px x={49} y={32} w={3} h={10} f={elemAccent} />
          <Px x={7} y={14} w={4} h={36} f={INK} />
          <Px x={6} y={14} w={6} h={10} f="#94A3B8" />
        </g>
      )}

      {/* CATHEDRAL ARCHETYPE: ABYSSAL CANTOR */}
      {resolvedArchetype === 'cantor' && (
        <g>
          {/* Spectral Choir Halo */}
          <Px x={21} y={6} w={22} h={4} f={INK} />
          <Px x={23} y={7} w={18} h={2} f={elemAccent} />
          {/* Mitre & Veiled Face */}
          <Px x={22} y={11} w={20} h={16} f={INK} />
          <Px x={24} y={13} w={16} h={6} f="#4C1D95" />
          <Px x={25} y={19} w={14} h={6} f="#090D16" />
          <Px x={27} y={21} w={3} h={2} f="#7DD3FC" />
          <Px x={34} y={21} w={3} h={2} f="#7DD3FC" />
          {/* Levitating Choir Vestments */}
          <Px x={16} y={27} w={32} h={24} f={INK} />
          <Px x={18} y={29} w={28} h={20} f="#3B0764" />
          <Px x={25} y={31} w={14} h={16} f="#1E1B4B" />
          <Px x={29} y={34} w={6} h={8} f="#FDE047" />
          {/* Floating Abyssal Hymnbook */}
          <Px x={7} y={26} w={11} h={13} f={INK} />
          <Px x={9} y={28} w={7} h={9} f="#0284C7" />
          <Px x={11} y={30} w={3} h={5} f={elemAccent} />
          {/* Bell-Staff */}
          <Px x={50} y={12} w={4} h={40} f={INK} />
          <Px x={48} y={10} w={8} h={8} f="#FBBF24" />
        </g>
      )}

      {/* CATHEDRAL ARCHETYPE: FALLEN PONTIFF BOSS */}
      {resolvedArchetype === 'pontiff' && (
        <g>
          {/* Eclipse Stained-Glass Aura */}
          <Px x={16} y={5} w={32} h={4} f={INK} />
          <Px x={18} y={6} w={28} h={2} f="#F43F5E" />
          <Px x={10} y={18} w={5} h={10} f={elemAccent} />
          <Px x={49} y={18} w={5} h={10} f={elemAccent} />
          {/* Towering Papal Abyssal Mitre */}
          <Px x={25} y={4} w={14} h={9} f={INK} />
          <Px x={27} y={6} w={10} h={6} f="#FBBF24" />
          <Px x={20} y={12} w={24} h={15} f={INK} />
          <Px x={22} y={14} w={20} h={11} f="#18181B" />
          <Px x={25} y={18} w={4} h={3} f="#F43F5E" />
          <Px x={35} y={18} w={4} h={3} f="#F43F5E" />
          {/* Grand Crimson & Void Pontifical Robes */}
          <Px x={13} y={26} w={38} h={27} f={INK} />
          <Px x={15} y={28} w={34} h={23} f="#4C0519" />
          <Px x={23} y={28} w={18} h={23} f="#2E1065" />
          <Px x={28} y={31} w={8} h={14} f="#FDE047" />
          <Px x={30} y={34} w={4} h={6} f="#F43F5E" />
          {/* Void Crosier */}
          <Px x={6} y={10} w={4} h={44} f={INK} />
          <Px x={4} y={8} w={10} h={8} f="#FDE047" />
          <Px x={7} y={10} w={4} h={4} f="#A855F7" />
        </g>
      )}

      {/* TERRAVORA ARCHETYPE: STONE MONOLITH GOLEM */}
      {resolvedArchetype === 'golem' && (
        <g>
          {/* Jagged Crag Crest */}
          <Px x={23} y={8} w={18} h={8} f={INK} />
          <Px x={25} y={10} w={5} h={5} f="#78716C" />
          <Px x={34} y={9} w={5} h={6} f="#57534E" />
          {/* Stone Face & Glowing Core Eyes */}
          <Px x={19} y={14} w={26} h={14} f={INK} />
          <Px x={21} y={16} w={22} h={10} f="#44403C" />
          <Px x={24} y={20} w={5} h={3} f={elemAccent} />
          <Px x={35} y={20} w={5} h={3} f={elemAccent} />
          {/* Massive Layered Basalt Torso & Shoulders */}
          <Px x={11} y={25} w={42} h={24} f={INK} />
          <Px x={13} y={27} w={10} h={14} f="#78716C" />
          <Px x={41} y={27} w={10} h={14} f="#78716C" />
          <Px x={22} y={28} w={20} h={19} f="#57534E" />
          <Px x={28} y={32} w={8} h={9} f={INK} />
          <Px x={29} y={33} w={6} h={7} f={elemAccent} />
          {/* Heavy Stone Pillars (Legs & Fists) */}
          <Px x={8} y={36} w={8} h={14} f={INK} />
          <Px x={9} y={37} w={6} h={11} f="#A8A29E" />
          <Px x={48} y={36} w={8} h={14} f={INK} />
          <Px x={49} y={37} w={6} h={11} f="#A8A29E" />
          <Px x={20} y={49} w={9} h={7} f={INK} />
          <Px x={35} y={49} w={9} h={7} f={INK} />
        </g>
      )}

      {/* TERRAVORA ARCHETYPE: TECTONIC GEOMANCER */}
      {resolvedArchetype === 'geomancer' && (
        <g>
          {/* Levitating Crystal Shard Aura */}
          <Px x={10} y={14} w={5} h={9} f={INK} />
          <Px x={11} y={15} w={3} h={7} f={elemAccent} />
          <Px x={49} y={16} w={5} h={9} f={INK} />
          <Px x={50} y={17} w={3} h={7} f={elemAccent} />
          {/* Terracotta Cowl & Visor */}
          <Px x={21} y={10} w={22} h={16} f={INK} />
          <Px x={23} y={12} w={18} h={12} f="#7C2D12" />
          <Px x={25} y={17} w={14} h={6} f="#090D16" />
          <Px x={27} y={19} w={4} h={2} f={elemAccent} />
          <Px x={33} y={19} w={4} h={2} f={elemAccent} />
          {/* Layered Geomancer Mantle */}
          <Px x={17} y={26} w={30} h={24} f={INK} />
          <Px x={19} y={28} w={26} h={20} f="#431407" />
          <Px x={26} y={29} w={12} h={17} f="#9A3412" />
          <Px x={29} y={33} w={6} h={6} f={elemAccent} />
          {/* Resonant Crystal Staff */}
          <Px x={8} y={18} w={4} h={34} f={INK} />
          <Px x={6} y={12} w={8} h={9} f={INK} />
          <Px x={8} y={13} w={4} h={7} f={elemAccent} />
          <Px x={22} y={50} w={7} h={6} f={INK} />
          <Px x={35} y={50} w={7} h={6} f={INK} />
        </g>
      )}

      {/* TERRAVORA ARCHETYPE: BASTION ENFORCER / SENTINEL */}
      {resolvedArchetype === 'sentinel' && (
        <g>
          {/* Crested Earth-Kingdom Conical/Plated Helm */}
          <Px x={26} y={6} w={12} h={7} f={INK} />
          <Px x={28} y={7} w={8} h={5} f="#FBBF24" />
          <Px x={19} y={12} w={26} h={15} f={INK} />
          <Px x={21} y={14} w={22} h={11} f="#14532D" />
          <Px x={24} y={19} w={16} h={4} f={INK} />
          <Px x={26} y={20} w={4} h={2} f={elemAccent} />
          <Px x={34} y={20} w={4} h={2} f={elemAccent} />
          {/* Jade & Bronze Lamellar Armor */}
          <Px x={15} y={27} w={34} h={22} f={INK} />
          <Px x={17} y={29} w={30} h={18} f="#166534" />
          <Px x={26} y={31} w={12} h={14} f="#92400E" />
          <Px x={29} y={34} w={6} h={6} f={elemAccent} />
          {/* Tower Shield & Pike */}
          <Px x={44} y={26} w={12} h={22} f={INK} />
          <Px x={46} y={28} w={8} h={18} f="#78350F" />
          <Px x={48} y={32} w={4} h={8} f={elemAccent} />
          <Px x={8} y={10} w={4} h={42} f={INK} />
          <Px x={7} y={8} w={6} h={8} f="#E2E8F0" />
          <Px x={21} y={49} w={7} h={7} f={INK} />
          <Px x={36} y={49} w={7} h={7} f={INK} />
        </g>
      )}
    </svg>
  );
};

export const BossPortrait: React.FC<{
  bossId: string;
  size?: number;
}> = ({ bossId, size = 44 }) => {
  if (bossId === 'glass_tide_cathedral') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className="pixelated select-none shrink-0">
        <Px x={24} y={6} w={16} h={10} f={INK} />
        <Px x={26} y={8} w={12} h={7} f="#FDE047" />
        <Px x={16} y={16} w={32} h={36} f={INK} />
        <Px x={18} y={18} w={28} h={32} f="#2E1065" />
        <Px x={22} y={18} w={20} h={10} f="#4C0519" />
        <Px x={20} y={28} w={24} h={8} f={INK} />
        <Px x={23} y={30} w={6} h={4} f="#38BDF8" />
        <Px x={35} y={30} w={6} h={4} f="#F43F5E" />
        <Px x={27} y={39} w={10} h={9} f="#FBBF24" />
        <Px x={30} y={41} w={4} h={5} f="#A855F7" />
      </svg>
    );
  }

  if (bossId === 'frostcrown_spire') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className="pixelated select-none shrink-0">
        <Px x={10} y={10} w={9} h={14} f={INK} />
        <Px x={12} y={12} w={5} h={10} f="#67E8F9" />
        <Px x={45} y={10} w={9} h={14} f={INK} />
        <Px x={47} y={12} w={5} h={10} f="#67E8F9" />
        <Px x={16} y={18} w={32} h={36} f={INK} />
        <Px x={12} y={26} w={40} h={24} f={INK} />
        <Px x={18} y={20} w={28} h={32} f="#E0F2FE" />
        <Px x={14} y={28} w={36} h={20} f="#BAE6FD" />
        <Px x={18} y={42} w={28} h={10} f="#7DD3FC" />
        <Px x={22} y={20} w={20} h={6} f="#38BDF8" />
        <Px x={20} y={30} w={8} h={5} f={INK} />
        <Px x={22} y={31} w={4} h={3} f="#22D3EE" />
        <Px x={36} y={30} w={8} h={5} f={INK} />
        <Px x={38} y={31} w={4} h={3} f="#22D3EE" />
        <Px x={24} y={40} w={16} h={4} f={INK} />
        <Px x={26} y={40} w={3} h={2} f="#FFFFFF" />
        <Px x={35} y={40} w={3} h={2} f="#FFFFFF" />
      </svg>
    );
  }

  if (bossId === 'outpost_ashen_fang') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className="pixelated select-none shrink-0">
        <Px x={12} y={8} w={8} h={14} f={INK} />
        <Px x={14} y={10} w={4} h={10} f="#F43F5E" />
        <Px x={44} y={12} w={7} h={10} f={INK} />
        <Px x={45} y={14} w={4} h={6} f="#A855F7" />
        <Px x={16} y={18} w={32} h={34} f={INK} />
        <Px x={18} y={20} w={28} h={30} f="#3B0764" />
        <Px x={22} y={20} w={20} h={10} f="#581C87" />
        <Px x={14} y={38} w={36} h={14} f={INK} />
        <Px x={16} y={40} w={32} h={10} f="#4C1D95" />
        <Px x={20} y={28} w={9} h={5} f={INK} />
        <Px x={22} y={29} w={5} h={3} f="#F472B6" />
        <Px x={35} y={28} w={9} h={5} f={INK} />
        <Px x={37} y={29} w={5} h={3} f="#F472B6" />
        <Px x={26} y={37} w={12} h={3} f={INK} />
        <Px x={28} y={37} w={2} h={2} f="#FB7185" />
        <Px x={34} y={37} w={2} h={2} f="#FB7185" />
      </svg>
    );
  }

  if (bossId === 'outpost_dreadreef') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className="pixelated select-none shrink-0">
        <Px x={14} y={10} w={10} h={10} f={INK} />
        <Px x={16} y={12} w={6} h={6} f="#FB7185" />
        <Px x={40} y={12} w={8} h={8} f={INK} />
        <Px x={42} y={14} w={4} h={4} f="#F43F5E" />
        <Px x={15} y={18} w={34} h={34} f={INK} />
        <Px x={17} y={20} w={30} h={30} f="#115E59" />
        <Px x={17} y={40} w={30} h={10} f="#0F172A" />
        <Px x={21} y={29} w={8} h={5} f={INK} />
        <Px x={23} y={30} w={4} h={3} f="#A3E635" />
        <Px x={35} y={29} w={8} h={5} f={INK} />
        <Px x={37} y={30} w={4} h={3} f="#A3E635" />
        <Px x={24} y={39} w={16} h={4} f={INK} />
        <Px x={26} y={39} w={3} h={2} f="#FDE047" />
        <Px x={35} y={39} w={3} h={2} f="#FDE047" />
      </svg>
    );
  }

  if (bossId === 'outpost_rimeblight') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className="pixelated select-none shrink-0">
        <Px x={14} y={10} w={36} h={42} f={INK} />
        <Px x={16} y={12} w={32} h={38} f="#4C1D95" />
        <Px x={20} y={16} w={24} h={28} f={INK} />
        <Px x={22} y={18} w={20} h={24} f="#E0F2FE" />
        <Px x={24} y={27} w={6} h={6} f={INK} />
        <Px x={26} y={29} w={3} h={3} f="#C084FC" />
        <Px x={34} y={27} w={6} h={6} f={INK} />
        <Px x={35} y={29} w={3} h={3} f="#C084FC" />
        <Px x={27} y={37} w={10} h={3} f={INK} />
        <Px x={29} y={14} w={6} h={4} f="#38BDF8" />
      </svg>
    );
  }

  if (bossId === 'outpost_gloomwake') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className="pixelated select-none shrink-0">
        <Px x={18} y={8} w={6} h={10} f={INK} />
        <Px x={20} y={10} w={2} h={6} f="#94A3B8" />
        <Px x={40} y={8} w={6} h={10} f={INK} />
        <Px x={42} y={10} w={2} h={6} f="#94A3B8" />
        <Px x={16} y={16} w={32} h={36} f={INK} />
        <Px x={18} y={18} w={28} h={32} f="#1E293B" />
        <Px x={20} y={20} w={24} h={8} f="#334155" />
        <Px x={20} y={29} w={24} h={6} f={INK} />
        <Px x={22} y={31} w={7} h={2} f="#EF4444" />
        <Px x={35} y={31} w={7} h={2} f="#EF4444" />
        <Px x={22} y={39} w={20} h={8} f="#0F172A" />
        <Px x={28} y={41} w={8} h={4} f="#A855F7" />
      </svg>
    );
  }

  if (bossId === 'megacamp_redhand') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className="pixelated select-none shrink-0">
        <Px x={12} y={6} w={8} h={14} f={INK} />
        <Px x={14} y={8} w={4} h={10} f="#D97706" />
        <Px x={44} y={6} w={8} h={14} f={INK} />
        <Px x={46} y={8} w={4} h={10} f="#D97706" />
        <Px x={16} y={14} w={32} h={38} f={INK} />
        <Px x={18} y={16} w={28} h={12} f="#7F1D1D" />
        <Px x={26} y={12} w={12} h={6} f="#F59E0B" />
        <Px x={18} y={28} w={28} h={22} f="#3F2E26" />
        <Px x={20} y={28} w={24} h={7} f={INK} />
        <Px x={22} y={30} w={7} h={3} f="#F97316" />
        <Px x={35} y={30} w={7} h={3} f="#F97316" />
        <Px x={22} y={38} w={20} h={10} f="#991B1B" />
        <Px x={27} y={40} w={10} h={5} f="#EF4444" />
      </svg>
    );
  }

  if (bossId === 'megacamp_eclipse') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className="pixelated select-none shrink-0">
        <Px x={20} y={4} w={6} h={12} f={INK} />
        <Px x={22} y={6} w={2} h={8} f="#C084FC" />
        <Px x={29} y={2} w={6} h={14} f={INK} />
        <Px x={31} y={4} w={2} h={10} f="#E879F9" />
        <Px x={38} y={4} w={6} h={12} f={INK} />
        <Px x={40} y={6} w={2} h={8} f="#C084FC" />
        <Px x={15} y={15} w={34} h={38} f={INK} />
        <Px x={17} y={17} w={30} h={34} f="#18122B" />
        <Px x={19} y={19} w={26} h={9} f="#3B0764" />
        <Px x={19} y={28} w={26} h={7} f={INK} />
        <Px x={21} y={30} w={8} h={3} f="#F43F5E" />
        <Px x={35} y={30} w={8} h={3} f="#F43F5E" />
        <Px x={22} y={38} w={20} h={10} f="#090D16" />
        <Px x={27} y={40} w={10} h={5} f="#A855F7" />
      </svg>
    );
  }

  if (bossId === 'smugglers_cove') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className="pixelated select-none shrink-0">
        <Px x={10} y={14} w={44} h={10} f={INK} />
        <Px x={18} y={8} w={28} h={8} f={INK} />
        <Px x={12} y={16} w={40} h={6} f="#1E293B" />
        <Px x={20} y={10} w={24} h={6} f="#334155" />
        <Px x={29} y={12} w={6} h={5} f="#FBBF24" />
        <Px x={18} y={24} w={28} h={26} f={INK} />
        <Px x={20} y={26} w={24} h={22} f="#F3C6AE" />
        <Px x={20} y={38} w={24} h={10} f="#BE123C" />
        <Px x={22} y={29} w={7} h={5} f={INK} />
        <Px x={20} y={28} w={11} h={2} f={INK} />
        <Px x={36} y={29} w={6} h={5} f={INK} />
        <Px x={37} y={30} w={3} h={3} f="#FFFFFF" />
        <Px x={27} y={40} w={10} h={2} f="#FDE047" />
      </svg>
    );
  }

  if (bossId === 'reef_trade_city') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className="pixelated select-none shrink-0">
        <Px x={12} y={12} w={10} h={14} f={INK} />
        <Px x={14} y={14} w={6} h={10} f="#F43F5E" />
        <Px x={42} y={12} w={10} h={14} f={INK} />
        <Px x={44} y={14} w={6} h={10} f="#F43F5E" />
        <Px x={16} y={16} w={32} h={36} f={INK} />
        <Px x={18} y={18} w={28} h={32} f="#31102F" />
        <Px x={22} y={20} w={20} h={10} f="#881337" />
        <Px x={20} y={29} w={9} h={5} f={INK} />
        <Px x={22} y={30} w={5} h={3} f="#2DD4BF" />
        <Px x={35} y={29} w={9} h={5} f={INK} />
        <Px x={37} y={30} w={5} h={3} f="#2DD4BF" />
        <Px x={22} y={39} w={4} h={9} f="#9F1239" />
        <Px x={30} y={39} w={4} h={10} f="#BE123C" />
        <Px x={38} y={39} w={4} h={9} f="#9F1239" />
      </svg>
    );
  }

  if (bossId === 'solstice_harbor') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className="pixelated select-none shrink-0">
        <Px x={22} y={6} w={20} h={10} f={INK} />
        <Px x={24} y={8} w={16} h={6} f="#F97316" />
        <Px x={15} y={16} w={34} h={36} f={INK} />
        <Px x={17} y={18} w={30} h={32} f="#27272A" />
        <Px x={19} y={20} w={26} h={8} f="#7F1D1D" />
        <Px x={19} y={28} w={26} h={7} f={INK} />
        <Px x={21} y={30} w={8} h={3} f="#FBBF24" />
        <Px x={35} y={30} w={8} h={3} f="#FBBF24" />
        <Px x={22} y={39} w={20} h={9} f="#450A0A" />
        <Px x={28} y={40} w={8} h={5} f="#EF4444" />
      </svg>
    );
  }

  if (bossId === 'valenport_prologue') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className="pixelated select-none shrink-0">
        <Px x={10} y={8} w={8} h={14} f={INK} />
        <Px x={12} y={10} w={4} h={10} f="#EF4444" />
        <Px x={46} y={8} w={8} h={14} f={INK} />
        <Px x={48} y={10} w={4} h={10} f="#EF4444" />
        <Px x={17} y={15} w={30} h={36} f={INK} />
        <Px x={19} y={17} w={26} h={32} f="#1F2937" />
        <Px x={21} y={19} w={22} h={8} f="#475569" />
        <Px x={19} y={27} w={26} h={7} f={INK} />
        <Px x={21} y={29} w={8} h={3} f="#F43F5E" />
        <Px x={35} y={29} w={8} h={3} f="#F43F5E" />
        <Px x={23} y={38} w={18} h={9} f="#7F1D1D" />
        <Px x={28} y={40} w={8} h={5} f="#FBBF24" />
      </svg>
    );
  }

  if (bossId !== 'water') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className="pixelated select-none shrink-0">
        <Px x={14} y={10} w={6} h={10} f={INK} />
        <Px x={15} y={12} w={4} h={6} f="#94A3B8" />
        <Px x={44} y={10} w={6} h={10} f={INK} />
        <Px x={45} y={12} w={4} h={6} f="#94A3B8" />
        <Px x={17} y={17} w={30} h={34} f={INK} />
        <Px x={19} y={19} w={26} h={30} f="#2E1065" />
        <Px x={21} y={21} w={22} h={8} f="#4C1D95" />
        <Px x={20} y={29} w={9} h={5} f={INK} />
        <Px x={22} y={30} w={5} h={3} f="#F43F5E" />
        <Px x={35} y={29} w={9} h={5} f={INK} />
        <Px x={37} y={30} w={5} h={3} f="#F43F5E" />
        <Px x={24} y={39} w={16} h={5} f={INK} />
        <Px x={26} y={40} w={12} h={3} f="#64748B" />
      </svg>
    );
  }

  return (
    <svg width={size} height={size} viewBox="0 0 64 64" shapeRendering="crispEdges" className="pixelated select-none shrink-0">
      <Px x={12} y={14} w={8} h={16} f={INK} />
      <Px x={14} y={16} w={4} h={12} f="#38BDF8" />
      <Px x={44} y={14} w={8} h={16} f={INK} />
      <Px x={46} y={16} w={4} h={12} f="#38BDF8" />
      <Px x={22} y={8} w={20} h={9} f={INK} />
      <Px x={24} y={10} w={4} h={6} f="#FEF08A" />
      <Px x={30} y={8} w={4} h={8} f="#38BDF8" />
      <Px x={36} y={10} w={4} h={6} f="#FEF08A" />
      <Px x={18} y={17} w={28} h={34} f={INK} />
      <Px x={20} y={19} w={24} h={30} f="#0284C7" />
      <Px x={22} y={21} w={20} h={22} f="#7DD3FC" />
      <Px x={23} y={29} w={6} h={5} f={INK} />
      <Px x={25} y={30} w={3} h={3} f="#FEF08A" />
      <Px x={35} y={29} w={6} h={5} f={INK} />
      <Px x={36} y={30} w={3} h={3} f="#FEF08A" />
      <Px x={27} y={38} w={10} h={3} f="#0369A1" />
    </svg>
  );
};
