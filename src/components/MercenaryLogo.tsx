import React from 'react';
import { ContractSealId } from '../types/game';
import { MercenaryDef, MercenaryWeaponStyle } from '../data/mercenaryData';

interface MercenaryLogoProps {
  sealId: ContractSealId;
  weaponStyle: MercenaryWeaponStyle;
  crestPrimary?: string;
  crestAccent?: string;
  discovered?: boolean;
  isHunting?: boolean;
  defeated?: boolean;
  size?: number;
}

const SEAL_RING_COLORS: Record<ContractSealId, string> = {
  copper_1: '#D97706',
  copper_2: '#F59E0B',
  copper_3: '#FDE047',
};

const INK = '#0B0E14';

const Px: React.FC<{ x: number; y: number; w?: number; h?: number; f: string }> = ({
  x,
  y,
  w = 1,
  h = 1,
  f,
}) => <rect x={x} y={y} width={w} height={h} fill={f} />;

function shadeHex(hex: string, factor: number): string {
  const clean = hex.replace('#', '');
  const n = parseInt(
    clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean,
    16
  );
  if (Number.isNaN(n)) return hex;
  const r = Math.min(255, Math.max(0, Math.round(((n >> 16) & 255) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(((n >> 8) & 255) * factor)));
  const b = Math.min(255, Math.max(0, Math.round((n & 255) * factor)));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

const SKIN_TONES = ['#FFE0CE', '#F2C1A6', '#E5B495', '#FBE2D6', '#D49E7C'];
const HAIR_TONES = ['#3B2F2F', '#7C2D12', '#E2E8F0', '#1E293B', '#D97706'];

export const MercenarySprite: React.FC<{
  merc: MercenaryDef;
  discovered: boolean;
  isHunting?: boolean;
  defeated?: boolean;
  size?: number;
  isHit?: boolean;
  hitColor?: string | null;
  attackPhase?: 'idle' | 'windup' | 'lunge';
  attackGlowColor?: string | null;
  facingLeft?: boolean;
}> = ({
  merc,
  discovered,
  isHunting = false,
  defeated = false,
  size = 88,
  isHit = false,
  hitColor = null,
  attackPhase = 'idle',
  attackGlowColor = null,
  facingLeft = false,
}) => {
  const ringColor = SEAL_RING_COLORS[merc.sealId];
  const animClass = defeated
    ? 'grayscale opacity-70'
    : isHit
    ? 'translate-x-2.5 brightness-150 scale-95'
    : attackPhase === 'lunge'
    ? '-translate-x-8 -translate-y-1.5 scale-110'
    : attackPhase === 'windup'
    ? 'translate-x-1.5 -translate-y-1 scale-105'
    : '';
  const glowColor = attackGlowColor ?? merc.crestAccent;
  const animStyle: React.CSSProperties | undefined =
    isHit && hitColor
      ? { filter: `brightness(1.45) drop-shadow(0 0 12px ${hitColor})` }
      : attackPhase === 'windup' || attackPhase === 'lunge'
      ? { filter: `brightness(1.2) drop-shadow(0 0 12px ${glowColor})` }
      : undefined;

  // Generic shrouded human mercenary sprite with '?' in the middle
  if (!discovered) {
    const qColor = isHunting ? '#FB7185' : '#FBBF24';
    const cloakTone = '#1E293B';
    const cloakShade = '#0F172A';
    const cloakEdge = isHunting ? '#9F1239' : '#334155';

    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 96 96"
        shapeRendering="crispEdges"
        className="pixelated select-none overflow-visible"
        aria-hidden="true"
      >
        {/* Ground shadow */}
        <Px x={28} y={88} w={40} h={2} f="rgba(0,0,0,0.35)" />
        <Px x={33} y={90} w={30} h={2} f="rgba(0,0,0,0.22)" />

        {/* Shrouded cloak & shoulders */}
        <Px x={28} y={44} w={40} h={34} f={INK} />
        <Px x={25} y={52} w={46} h={24} f={INK} />
        <Px x={30} y={46} w={36} h={30} f={cloakTone} />
        <Px x={27} y={53} w={42} h={21} f={cloakTone} />
        <Px x={30} y={46} w={5} h={28} f={cloakEdge} />
        <Px x={61} y={46} w={5} h={28} f={cloakShade} />

        {/* Boots */}
        <Px x={36} y={76} w={9} h={13} f={INK} />
        <Px x={51} y={76} w={9} h={13} f={INK} />
        <Px x={38} y={77} w={5} h={10} f="#334155" />
        <Px x={53} y={77} w={5} h={10} f="#334155" />

        {/* Hooded Human Head Silhouette */}
        <Px x={31} y={14} w={34} h={31} f={INK} />
        <Px x={28} y={20} w={40} h={22} f={INK} />
        <Px x={38} y={11} w={20} h={4} f={INK} />
        <Px x={33} y={16} w={30} h={27} f={cloakTone} />
        <Px x={30} y={21} w={36} h={19} f={cloakTone} />
        <Px x={40} y={13} w={16} h={4} f={cloakEdge} />
        {/* Deep shadow under hood */}
        <Px x={35} y={24} w={26} h={18} f="#070A10" />
        <Px x={39} y={32} w={5} h={2} f={isHunting ? '#FB7185' : '#475569'} />
        <Px x={52} y={32} w={5} h={2} f={isHunting ? '#FB7185' : '#475569'} />

        {/* Center Pixel '?' Emblem on Torso */}
        <Px x={38} y={48} w={20} h={24} f="#0B0E14" />
        <Px x={38} y={48} w={20} h={2} f={qColor} />
        <Px x={38} y={70} w={20} h={2} f={qColor} />
        <Px x={38} y={48} w={2} h={24} f={qColor} />
        <Px x={56} y={48} w={2} h={24} f={qColor} />
        {/* Pixel Question Mark */}
        <Px x={44} y={53} w={8} h={2} f={qColor} />
        <Px x={43} y={55} w={3} h={2} f={qColor} />
        <Px x={50} y={55} w={3} h={3} f={qColor} />
        <Px x={47} y={58} w={4} h={2} f={qColor} />
        <Px x={46} y={60} w={3} h={3} f={qColor} />
        <Px x={46} y={65} w={3} h={3} f={qColor} />
      </svg>
    );
  }

  // Revealed unique human mercenary sprite
  const idx = (merc.rankOrder - 1) % 5;
  const skin = SKIN_TONES[idx];
  const skinShade = shadeHex(skin, 0.85);
  const hair = HAIR_TONES[(merc.rankOrder + idx) % HAIR_TONES.length];
  const hairLight = shadeHex(hair, 1.18);
  const primary = merc.crestPrimary;
  const primaryLight = shadeHex(primary, 1.22);
  const primaryDark = shadeHex(primary, 0.65);
  const accent = merc.crestAccent;
  const accentLight = shadeHex(accent, 1.22);

  const isMountedCavalry = merc.troopClass === 'cavalry' || merc.weaponStyle === 'halberd';
  const isArmoredHelm = merc.weaponStyle === 'halberd' || isMountedCavalry;
  const isHoodedRanger = merc.weaponStyle === 'bow';
  const isMasked = merc.weaponStyle === 'dagger';
  const isDuelistHat = merc.weaponStyle === 'blade';

  if (isMountedCavalry) {
    const coatPalette = ['#7C2D12', '#1E293B', '#92400E', '#475569', '#3F2718'];
    const horseCoat = coatPalette[idx % coatPalette.length];
    const horseShade = shadeHex(horseCoat, 0.72);
    const horseHighlight = shadeHex(horseCoat, 1.24);
    const maneColor = idx % 2 === 0 ? '#0F172A' : '#CBD5E1';

    return (
      <svg
        width={size}
        height={size}
        viewBox="-4 -10 108 106"
        shapeRendering="crispEdges"
        style={animStyle}
        className={`pixelated select-none overflow-visible transition-transform duration-150 ease-out ${animClass}`}
        aria-hidden="true"
      >
        <g transform={facingLeft ? 'translate(100, 0) scale(-1, 1)' : undefined}>
        {/* Ground shadow under horse hooves */}
        <Px x={14} y={88} w={70} h={3} f="rgba(0,0,0,0.38)" />
        <Px x={20} y={91} w={58} h={2} f="rgba(0,0,0,0.22)" />

        {/* Flowing Tail */}
        <Px x={7} y={54} w={10} h={16} f={INK} />
        <Px x={4} y={62} w={9} h={14} f={INK} />
        <Px x={9} y={55} w={6} h={14} f={maneColor} />
        <Px x={6} y={63} w={6} h={11} f={maneColor} />

        {/* Horse Hind & Fore Legs (4 muscular legs + steel horseshoes) */}
        <Px x={22} y={68} w={9} h={20} f={INK} />
        <Px x={24} y={69} w={5} h={15} f={horseShade} />
        <Px x={24} y={84} w={5} h={3} f="#CBD5E1" />

        <Px x={34} y={68} w={9} h={20} f={INK} />
        <Px x={36} y={69} w={5} h={15} f={horseCoat} />
        <Px x={36} y={84} w={5} h={3} f="#CBD5E1" />

        <Px x={57} y={68} w={9} h={20} f={INK} />
        <Px x={59} y={69} w={5} h={15} f={horseShade} />
        <Px x={59} y={84} w={5} h={3} f="#CBD5E1" />

        {/* Raised leading foreleg for dynamic cavalry pose */}
        <Px x={70} y={64} w={9} h={18} f={INK} />
        <Px x={72} y={65} w={5} h={13} f={horseCoat} />
        <Px x={72} y={78} w={5} h={3} f="#E2E8F0" />

        {/* Horse Barrel / Torso */}
        <Px x={18} y={48} w={58} h={23} f={INK} />
        <Px x={15} y={52} w={64} h={17} f={INK} />
        <Px x={20} y={50} w={54} h={19} f={horseCoat} />
        <Px x={17} y={54} w={58} h={13} f={horseCoat} />
        <Px x={20} y={63} w={54} h={6} f={horseShade} />
        <Px x={22} y={51} w={48} h={4} f={horseHighlight} />

        {/* Armored Steel Breastplate (Peytral) & Caparison Saddlecloth */}
        <Px x={62} y={51} w={15} h={16} f={INK} />
        <Px x={64} y={52} w={11} h={13} f="#94A3B8" />
        <Px x={66} y={54} w={7} h={6} f="#E2E8F0" />
        <Px x={69} y={55} w={3} h={4} f={accent} />

        {/* Caparison Cloth in Mercenary Crest Colors */}
        <Px x={24} y={49} w={34} h={19} f={INK} />
        <Px x={26} y={51} w={30} h={15} f={primary} />
        <Px x={26} y={62} w={30} h={4} f={accent} />
        <Px x={38} y={54} w={8} h={6} f={accentLight} />

        {/* Horse Neck, Mane, Head & Steel Chamfron */}
        <Px x={64} y={28} w={16} h={26} f={INK} />
        <Px x={66} y={30} w={12} h={22} f={horseCoat} />
        <Px x={61} y={30} w={6} h={18} f={maneColor} />
        {/* Head & Muzzle */}
        <Px x={72} y={24} w={21} h={16} f={INK} />
        <Px x={78} y={32} w={19} h={10} f={INK} />
        <Px x={74} y={26} w={17} h={12} f={horseCoat} />
        <Px x={80} y={34} w={15} h={7} f={horseShade} />
        {/* Ears */}
        <Px x={74} y={19} w={5} h={7} f={INK} />
        <Px x={75} y={21} w={3} h={4} f={horseCoat} />
        {/* Steel Chamfron Faceplate & Plume */}
        <Px x={75} y={25} w={11} h={10} f="#CBD5E1" />
        <Px x={77} y={26} w={7} h={3} f="#FFFFFF" />
        <Px x={71} y={19} w={4} h={7} f={accent} />
        {/* Horse Eye & Bridle */}
        <Px x={81} y={29} w={3} h={3} f={INK} />
        <Px x={82} y={30} w={1} h={1} f="#FEF08A" />
        <Px x={86} y={36} w={8} h={2} f={ringColor} />
        <Px x={62} y={42} w={24} h={2} f="#78350F" />

        {/* MOUNTED RIDER (seated in saddle above torso) */}
        <g transform="translate(0, -14)">
          {/* Saddle Back & Cloak */}
          <Px x={28} y={46} w={38} h={20} f={INK} />
          <Px x={30} y={48} w={34} h={16} f={primaryDark} />

          {/* Greave / Leg Seated in Stirrup */}
          <Px x={42} y={58} w={12} h={14} f={INK} />
          <Px x={44} y={59} w={8} h={10} f="#94A3B8" />
          <Px x={44} y={66} w={9} h={4} f={accent} />

          {/* Rider Torso & Plate */}
          <Px x={34} y={38} w={26} h={22} f={INK} />
          <Px x={36} y={40} w={22} h={18} f={primary} />
          <Px x={42} y={41} w={10} h={11} f="#CBD5E1" />
          <Px x={45} y={43} w={5} h={6} f={accent} />
          <Px x={36} y={54} w={22} h={3} f="#451A03" />
          <Px x={45} y={53} w={5} h={4} f={ringColor} />

          {/* Pauldrons */}
          <Px x={30} y={37} w={9} h={8} f={INK} />
          <Px x={55} y={37} w={9} h={8} f={INK} />
          <Px x={32} y={39} w={5} h={4} f="#E2E8F0" />
          <Px x={57} y={39} w={5} h={4} f="#E2E8F0" />

          {/* Couched War-Lance / Halberd with Pennant */}
          <Px x={46} y={48} w={48} h={5} f={INK} />
          <Px x={47} y={49} w={46} h={3} f="#78350F" />
          {/* Steel Lance Tip */}
          <Px x={91} y={45} w={11} h={10} f={INK} />
          <Px x={92} y={47} w={8} h={6} f="#E2E8F0" />
          <Px x={94} y={48} w={6} h={2} f="#FFFFFF" />
          {/* Pennant Banner */}
          <Px x={80} y={53} w={10} h={7} f={INK} />
          <Px x={81} y={54} w={8} h={5} f={primary} />
          <Px x={82} y={55} w={5} h={2} f={accentLight} />

          {/* Steel Knight Greathelm & Plume */}
          <Px x={42} y={2} w={10} h={9} f={INK} />
          <Px x={44} y={3} w={6} h={6} f={accent} />
          <Px x={31} y={10} w={32} h={28} f={INK} />
          <Px x={33} y={12} w={28} h={24} f="#CBD5E1" />
          <Px x={35} y={13} w={24} h={5} f="#F8FAFC" />
          <Px x={35} y={23} w={24} h={5} f={INK} />
          <Px x={38} y={24} w={5} h={3} f={accentLight} />
          <Px x={51} y={24} w={5} h={3} f={accentLight} />
          <Px x={45} y={27} w={4} h={8} f={INK} />
        </g>

        {defeated && (
          <g pointerEvents="none">
            {[14, 22, 30, 38, 46, 54, 62, 70].map((p) => (
              <g key={`cx_${p}`}>
                <Px x={p - 1} y={p - 1} w={8} h={8} f="#0B0E14" />
                <Px x={92 - p} y={p - 1} w={8} h={8} f="#0B0E14" />
              </g>
            ))}
            {[15, 23, 31, 39, 47, 55, 63, 71].map((p) => (
              <g key={`cxr_${p}`}>
                <Px x={p} y={p} w={5} h={5} f="#EF4444" />
                <Px x={93 - p} y={p} w={5} h={5} f="#EF4444" />
              </g>
            ))}
          </g>
        )}
        </g>
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      shapeRendering="crispEdges"
      style={animStyle}
      className={`pixelated select-none overflow-visible transition-transform duration-150 ease-out ${animClass}`}
      aria-hidden="true"
    >
      <g transform={facingLeft ? 'translate(96, 0) scale(-1, 1)' : undefined}>
      {/* Ground shadow */}
      <Px x={28} y={88} w={40} h={2} f="rgba(0,0,0,0.35)" />
      <Px x={32} y={90} w={32} h={2} f="rgba(0,0,0,0.22)" />

      {/* Back Cloak */}
      <Px x={27} y={48} w={42} h={26} f={INK} />
      <Px x={24} y={56} w={48} h={19} f={INK} />
      <Px x={29} y={50} w={38} h={22} f={primaryDark} />
      <Px x={26} y={57} w={44} h={16} f={primaryDark} />
      <Px x={29} y={50} w={5} h={18} f={primary} />
      <Px x={62} y={50} w={5} h={18} f={primary} />

      {/* Legs & Boots */}
      <Px x={35} y={72} w={10} h={17} f={INK} />
      <Px x={51} y={72} w={10} h={17} f={INK} />
      <Px x={37} y={73} w={6} h={6} f="#334155" />
      <Px x={53} y={73} w={6} h={6} f="#334155" />
      <Px x={37} y={78} w={6} h={9} f={isArmoredHelm ? '#94A3B8' : '#573B2A'} />
      <Px x={53} y={78} w={6} h={9} f={isArmoredHelm ? '#94A3B8' : '#573B2A'} />
      <Px x={37} y={78} w={6} h={2} f={accent} />
      <Px x={53} y={78} w={6} h={2} f={accent} />

      {/* Torso / Armor */}
      <Px x={33} y={47} w={30} h={25} f={INK} />
      <Px x={35} y={49} w={26} h={21} f={primary} />
      <Px x={35} y={49} w={4} h={18} f={primaryLight} />
      <Px x={57} y={49} w={4} h={18} f={primaryDark} />
      {/* Chest Plate / Tabard Trim */}
      <Px x={42} y={50} w={12} h={13} f={isArmoredHelm ? '#CBD5E1' : accent} />
      <Px x={45} y={52} w={6} h={7} f={isArmoredHelm ? accent : accentLight} />
      {/* Belt & Buckle */}
      <Px x={35} y={64} w={26} h={3} f="#451A03" />
      <Px x={45} y={63} w={6} h={5} f={INK} />
      <Px x={46} y={64} w={4} h={3} f={ringColor} />

      {/* Shoulder Pauldrons */}
      <Px x={28} y={46} w={10} h={9} f={INK} />
      <Px x={58} y={46} w={10} h={9} f={INK} />
      <Px x={30} y={48} w={6} h={5} f={isArmoredHelm ? '#E2E8F0' : accent} />
      <Px x={60} y={48} w={6} h={5} f={isArmoredHelm ? '#E2E8F0' : accent} />

      {/* Hands */}
      <Px x={28} y={56} w={7} h={7} f={INK} />
      <Px x={30} y={58} w={3} h={3} f={skin} />
      <Px x={61} y={56} w={7} h={7} f={INK} />
      <Px x={63} y={58} w={3} h={3} f={skin} />

      {/* Weapon by Mercenary Style */}
      {merc.weaponStyle === 'blade' && (
        <g>
          <Px x={65} y={56} w={7} h={7} f={INK} />
          <Px x={67} y={58} w={3} h={3} f={ringColor} />
          <Px x={68} y={48} w={6} h={10} f={INK} />
          <Px x={70} y={40} w={6} h={10} f={INK} />
          <Px x={72} y={32} w={6} h={10} f={INK} />
          <Px x={74} y={24} w={5} h={9} f={INK} />
          <Px x={70} y={49} w={3} h={7} f="#F1F5F9" />
          <Px x={72} y={41} w={3} h={7} f="#F8FAFC" />
          <Px x={74} y={33} w={3} h={7} f="#FFFFFF" />
          <Px x={76} y={26} w={2} h={6} f={accentLight} />
        </g>
      )}

      {merc.weaponStyle === 'bow' && (
        <g>
          {/* Recurve Bow on right */}
          <Px x={72} y={26} w={5} h={42} f={INK} />
          <Px x={75} y={22} w={4} h={8} f={INK} />
          <Px x={75} y={64} w={4} h={8} f={INK} />
          <Px x={73} y={28} w={3} h={38} f="#B45309" />
          <Px x={76} y={24} w={2} h={5} f={accent} />
          <Px x={76} y={65} w={2} h={5} f={accent} />
          {/* Bowstring & Arrow */}
          <Px x={70} y={26} w={1} h={42} f="#CBD5E1" />
          <Px x={64} y={46} w={18} h={3} f={INK} />
          <Px x={65} y={47} w={15} h={1} f="#E2E8F0" />
          <Px x={80} y={45} w={4} h={5} f={accentLight} />
        </g>
      )}

      {merc.weaponStyle === 'halberd' && (
        <g>
          {/* Tall Halberd Shaft */}
          <Px x={71} y={16} w={5} h={72} f={INK} />
          <Px x={72} y={18} w={3} h={68} f="#78350F" />
          {/* Spear Tip & Axe Blade */}
          <Px x={70} y={8} w={7} h={12} f={INK} />
          <Px x={72} y={10} w={3} h={8} f="#E2E8F0" />
          <Px x={62} y={18} w={12} h={14} f={INK} />
          <Px x={64} y={20} w={8} h={10} f="#CBD5E1" />
          <Px x={64} y={20} w={3} h={10} f={accentLight} />
        </g>
      )}

      {merc.weaponStyle === 'dagger' && (
        <g>
          {/* Twin Daggers */}
          <Px x={18} y={46} w={6} h={14} f={INK} />
          <Px x={20} y={48} w={2} h={9} f="#E2E8F0" />
          <Px x={20} y={48} w={2} h={3} f={accent} />
          <Px x={72} y={46} w={6} h={14} f={INK} />
          <Px x={74} y={48} w={2} h={9} f="#E2E8F0" />
          <Px x={74} y={48} w={2} h={3} f={accent} />
        </g>
      )}

      {merc.weaponStyle === 'staff' && (
        <g>
          <Px x={71} y={22} w={5} h={65} f={INK} />
          <Px x={72} y={24} w={3} h={61} f="#92400E" />
          <Px x={67} y={12} w={13} h={13} f={INK} />
          <Px x={69} y={14} w={9} h={9} f="#FBBF24" />
          <Px x={71} y={16} w={5} h={5} f={accentLight} />
          <Px x={72} y={17} w={2} h={2} f="#FFFFFF" />
        </g>
      )}

      {/* Head / Face / Helmet */}
      {isArmoredHelm ? (
        <g>
          {/* Steel Knight Greathelm + Plume */}
          <Px x={43} y={7} w={10} h={9} f={INK} />
          <Px x={45} y={8} w={6} h={6} f={accent} />
          <Px x={30} y={15} w={36} h={31} f={INK} />
          <Px x={32} y={17} w={32} h={27} f="#CBD5E1" />
          <Px x={34} y={18} w={28} h={5} f="#F8FAFC" />
          <Px x={34} y={29} w={28} h={5} f={INK} />
          <Px x={37} y={30} w={6} h={3} f={accentLight} />
          <Px x={53} y={30} w={6} h={3} f={accentLight} />
          <Px x={46} y={33} w={4} h={10} f={INK} />
        </g>
      ) : (
        <g>
          {/* Hair / Hood Base */}
          <Px x={30} y={15} w={36} h={31} f={INK} />
          <Px x={27} y={20} w={42} h={22} f={INK} />
          <Px x={32} y={17} w={32} h={27} f={isHoodedRanger ? primary : hair} />
          <Px x={29} y={21} w={38} h={19} f={isHoodedRanger ? primary : hair} />

          {/* Human Face */}
          <Px x={34} y={27} w={28} h={16} f={skin} />
          <Px x={36} y={42} w={24} h={2} f={skinShade} />

          {/* Top Hair / Hood Brim */}
          <Px x={32} y={17} w={32} h={10} f={isHoodedRanger ? primaryDark : hair} />
          <Px x={35} y={19} w={26} h={3} f={isHoodedRanger ? primaryLight : hairLight} />

          {/* Duelist Hat / Headband / Circlet */}
          {isDuelistHat && (
            <g>
              <Px x={24} y={16} w={48} h={5} f={INK} />
              <Px x={26} y={17} w={44} h={3} f={primary} />
              <Px x={34} y={10} w={26} h={7} f={INK} />
              <Px x={36} y={11} w={22} h={5} f={primaryDark} />
              <Px x={56} y={9} w={9} h={6} f={accent} />
            </g>
          )}
          {merc.weaponStyle === 'staff' && (
            <g>
              <Px x={32} y={21} w={32} h={4} f={INK} />
              <Px x={33} y={22} w={30} h={2} f="#FBBF24" />
              <Px x={45} y={19} w={6} h={6} f={accentLight} />
            </g>
          )}

          {/* Eyes */}
          <Px x={37} y={31} w={5} h={5} f={INK} />
          <Px x={38} y={32} w={3} h={3} f="#FFFFFF" />
          <Px x={39} y={33} w={2} h={2} f={accent} />

          <Px x={54} y={31} w={5} h={5} f={INK} />
          <Px x={55} y={32} w={3} h={3} f="#FFFFFF" />
          <Px x={55} y={33} w={2} h={2} f={accent} />

          {/* Ranger Goggles OR Assassin Mask OR Mouth */}
          {isHoodedRanger && (
            <g>
              <Px x={35} y={22} w={10} h={5} f={INK} />
              <Px x={51} y={22} w={10} h={5} f={INK} />
              <Px x={37} y={23} w={6} h={3} f={accentLight} />
              <Px x={53} y={23} w={6} h={3} f={accentLight} />
            </g>
          )}

          {isMasked ? (
            <g>
              <Px x={34} y={36} w={28} h={8} f={INK} />
              <Px x={35} y={37} w={26} h={6} f={primaryDark} />
              <Px x={42} y={38} w={12} h={2} f={accent} />
            </g>
          ) : (
            <Px x={45} y={39} w={6} h={2} f="#7C2D12" />
          )}
        </g>
      )}
      {defeated && (
        <g pointerEvents="none">
          {[14, 19, 24, 29, 34, 39, 44, 49, 54, 59, 64, 69, 74].map((p) => (
            <g key={`x_${p}`}>
              <Px x={p - 1} y={p - 1} w={9} h={9} f="#0B0E14" />
              <Px x={96 - p - 8} y={p - 1} w={9} h={9} f="#0B0E14" />
            </g>
          ))}
          {[15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75].map((p) => (
            <g key={`xr_${p}`}>
              <Px x={p} y={p} w={6} h={6} f="#EF4444" />
              <Px x={96 - p - 6} y={p} w={6} h={6} f="#EF4444" />
            </g>
          ))}
        </g>
      )}
      </g>
    </svg>
  );
};

export const MercenaryLogo: React.FC<MercenaryLogoProps> = ({
  sealId,
  weaponStyle,
  crestPrimary = '#B45309',
  crestAccent = '#38BDF8',
  discovered = true,
  isHunting = false,
  defeated = false,
  size = 28,
}) => {
  const ringColor = isHunting ? '#F43F5E' : SEAL_RING_COLORS[sealId];
  const primaryDark = shadeHex(crestPrimary, 0.55);

  if (!discovered) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        shapeRendering="crispEdges"
        className="pixelated shrink-0 drop-shadow"
        aria-hidden="true"
      >
        {/* Pixel Hex Badge Frame */}
        <Px x={10} y={2} w={12} h={2} f={ringColor} />
        <Px x={6} y={4} w={4} h={2} f={ringColor} />
        <Px x={22} y={4} w={4} h={2} f={ringColor} />
        <Px x={4} y={6} w={2} h={20} f={ringColor} />
        <Px x={26} y={6} w={2} h={20} f={ringColor} />
        <Px x={6} y={26} w={4} h={2} f={ringColor} />
        <Px x={22} y={26} w={4} h={2} f={ringColor} />
        <Px x={10} y={28} w={12} h={2} f={ringColor} />
        {/* Interior */}
        <Px x={10} y={4} w={12} h={24} f="#111622" />
        <Px x={6} y={6} w={20} h={20} f="#111622" />
        <Px x={9} y={8} w={14} h={16} f="#1E293B" />
        {/* Pixel '?' */}
        <Px x={13} y={10} w={6} h={2} f={isHunting ? '#FB7185' : '#CBD5E1'} />
        <Px x={12} y={12} w={2} h={2} f={isHunting ? '#FB7185' : '#CBD5E1'} />
        <Px x={17} y={12} w={2} h={3} f={isHunting ? '#FB7185' : '#CBD5E1'} />
        <Px x={15} y={15} w={3} h={2} f={isHunting ? '#FB7185' : '#CBD5E1'} />
        <Px x={14} y={17} w={3} h={2} f={isHunting ? '#FB7185' : '#CBD5E1'} />
        <Px x={14} y={20} w={3} h={2} f={isHunting ? '#FB7185' : '#CBD5E1'} />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      shapeRendering="crispEdges"
      className="pixelated shrink-0 drop-shadow"
      aria-hidden="true"
    >
      {/* Pixel Hex Border */}
      <Px x={10} y={2} w={12} h={2} f={ringColor} />
      <Px x={6} y={4} w={4} h={2} f={ringColor} />
      <Px x={22} y={4} w={4} h={2} f={ringColor} />
      <Px x={4} y={6} w={2} h={20} f={ringColor} />
      <Px x={26} y={6} w={2} h={20} f={ringColor} />
      <Px x={6} y={26} w={4} h={2} f={ringColor} />
      <Px x={22} y={26} w={4} h={2} f={ringColor} />
      <Px x={10} y={28} w={12} h={2} f={ringColor} />
      {/* Interior Crest Backdrop */}
      <Px x={10} y={4} w={12} h={24} f="#0F172A" />
      <Px x={6} y={6} w={20} h={20} f="#0F172A" />
      <Px x={8} y={7} w={16} h={18} f={primaryDark} />

      {/* Plume */}
      <Px x={14} y={6} w={4} h={4} f={crestAccent} />
      <Px x={13} y={7} w={1} h={3} f={crestAccent} />

      {/* Pixel Helm */}
      <Px x={11} y={10} w={10} h={2} f="#E2E8F0" />
      <Px x={10} y={12} w={12} h={10} f="#E2E8F0" />
      <Px x={15} y={18} w={2} h={4} f="#0F172A" />
      <Px x={13} y={20} w={2} h={2} f="#0F172A" />
      <Px x={17} y={20} w={2} h={2} f="#0F172A" />
      {/* Visor */}
      <Px x={12} y={13} w={8} h={3} f={INK} />
      <Px x={13} y={14} w={2} h={1} f={crestAccent} />
      <Px x={17} y={14} w={2} h={1} f={crestAccent} />

      {/* Weapon Emblem */}
      {weaponStyle === 'blade' && (
        <>
          <Px x={23} y={7} w={2} h={2} f={crestAccent} />
          <Px x={21} y={9} w={3} h={3} f={crestAccent} />
          <Px x={19} y={12} w={3} h={2} f={crestAccent} />
        </>
      )}
      {weaponStyle === 'bow' && (
        <>
          <Px x={22} y={8} w={2} h={2} f={crestAccent} />
          <Px x={24} y={10} w={2} h={12} f={crestAccent} />
          <Px x={22} y={22} w={2} h={2} f={crestAccent} />
        </>
      )}
      {weaponStyle === 'halberd' && (
        <>
          <Px x={23} y={7} w={2} h={17} f={crestAccent} />
          <Px x={21} y={8} w={5} h={2} f={crestAccent} />
          <Px x={21} y={10} w={2} h={2} f={crestAccent} />
        </>
      )}
      {weaponStyle === 'dagger' && (
        <>
          <Px x={6} y={9} w={2} h={2} f={crestAccent} />
          <Px x={8} y={11} w={2} h={2} f={crestAccent} />
          <Px x={24} y={9} w={2} h={2} f={crestAccent} />
          <Px x={22} y={11} w={2} h={2} f={crestAccent} />
        </>
      )}
      {weaponStyle === 'staff' && (
        <>
          <Px x={22} y={8} w={4} h={4} f={crestAccent} />
          <Px x={23} y={9} w={2} h={2} f="#FFFFFF" />
          <Px x={23} y={12} w={2} h={11} f="#92400E" />
        </>
      )}

      {defeated && (
        <g pointerEvents="none">
          {[5, 7, 9, 11, 13, 15, 17, 19, 21, 23].map((p) => (
            <g key={`mx_${p}`}>
              <Px x={p} y={p} w={4} h={4} f="#0B0E14" />
              <Px x={28 - p} y={p} w={4} h={4} f="#0B0E14" />
            </g>
          ))}
          {[6, 8, 10, 12, 14, 16, 18, 20, 22, 24].map((p) => (
            <g key={`mxr_${p}`}>
              <Px x={p} y={p} w={2} h={2} f="#EF4444" />
              <Px x={30 - p} y={p} w={2} h={2} f="#EF4444" />
            </g>
          ))}
        </g>
      )}
    </svg>
  );
};
