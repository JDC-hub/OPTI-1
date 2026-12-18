import React from 'react';
import type { GearItem } from '../types/game';

export interface GearMaterialPalette {
  name: string;      // Human-readable material name (e.g. "Sunforge Gold")
  primary: string;   // Main metal / cloth / leather color
  secondary: string; // Trim / edge / guard / shaft color
  accent: string;    // Natural gem / inlay / core color
  dark: string;      // Shaded metal / sole / strap color
}

function clamp(n: number): number {
  return Math.min(255, Math.max(0, Math.round(n)));
}

export function shadeMaterialHex(hex: string, factor: number): string {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return hex;
  const r = clamp(((n >> 16) & 255) * factor);
  const g = clamp(((n >> 8) & 255) * factor);
  const b = clamp((n & 255) * factor);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

/**
 * Resolves a realistic, natural material palette directly from the gear item's
 * actual name (NEVER from rarity!).
 */
export function resolveGearMaterialPalette(
  item?: Partial<Pick<GearItem, 'name' | 'tier' | 'classVariant'>> | null,
  fallbackPrimary = '#94A3B8',
  fallbackSecondary = '#475569',
  fallbackAccent = '#CBD5E1'
): GearMaterialPalette {
  if (!item || !item.name) {
    return {
      name: 'Tempered Steel',
      primary: fallbackPrimary,
      secondary: fallbackSecondary,
      accent: fallbackAccent,
      dark: '#1E293B',
    };
  }

  const n = item.name.toLowerCase();

  // Terravora / Desert / Forge / Sun / Brass
  if (/(sunforge|solar|dawn|gold|gilded|sovereign|lioncrest|brass|crown|relic|sun-)/.test(n)) {
    return { name: 'Sunforge Brass', primary: '#D97706', secondary: '#78350F', accent: '#FDE68A', dark: '#451A03' };
  }
  if (/(ochre|sand|dune|amber|copper|bronze|terracotta|amberfin|solstice)/.test(n)) {
    return { name: 'Burnished Bronze', primary: '#B45309', secondary: '#7C2D12', accent: '#FBBF24', dark: '#431407' };
  }
  if (/(slag|ember|flame|fire|pyre|magma|ash|cinder|crimson|ruby|redhand)/.test(n)) {
    return { name: 'Charred Iron & Ember', primary: '#7F1D1D', secondary: '#44403C', accent: '#FB923C', dark: '#27272A' };
  }
  if (/(obsidian|basalt|void|shadow|eclipse|night|dark|raven|ebon)/.test(n)) {
    return { name: 'Obsidian Slate', primary: '#475569', secondary: '#1E293B', accent: '#94A3B8', dark: '#0F172A' };
  }

  // Pelagos / Ocean / Venetian / Frost
  if (/(frost|rime|glacier|ice|winter|snow|hail|blizzard|gale)/.test(n)) {
    return { name: 'Glacial Steel', primary: '#CBD5E1', secondary: '#64748B', accent: '#7DD3FC', dark: '#334155' };
  }
  if (/(coral|reef|shell)/.test(n)) {
    return { name: 'Reef Coral & Copper', primary: '#C2410C', secondary: '#7C2D12', accent: '#FDA4AF', dark: '#431407' };
  }
  if (/(tide|sea|ocean|pelag|harbour|harbor|quay|siren|wave|salt|kelp|tempest|aqueduct)/.test(n)) {
    return { name: 'Sea-Tempered Bronze', primary: '#0F766E', secondary: '#57534E', accent: '#5EEAD4', dark: '#134E4A' };
  }
  if (/(sapphire|azure|sky|skywing|blue|cobalt)/.test(n)) {
    return { name: 'Cobalt Steel', primary: '#334155', secondary: '#1E3A8A', accent: '#60A5FA', dark: '#0F172A' };
  }

  // Wood / Nature / Earth / Leather / Linen
  if (/(ironroot|jade|emerald|verdant|moss|forest|leaf|thorn|oak|wood|timber|ranger)/.test(n)) {
    return { name: 'Ironroot & Moss', primary: '#166534', secondary: '#78350F', accent: '#86EFAC', dark: '#14532D' };
  }
  if (/(leather|hide|scout|cloth|linen|tunic|doublet|jerkin|sailor|traveler|wanderer|boot|cloak|hood)/.test(n)) {
    return { name: 'Oiled Leather', primary: '#92400E', secondary: '#5C2D16', accent: '#D6B08C', dark: '#3B1E10' };
  }

  // Celestial / Astral / Star / Scholar
  if (/(astral|star|celestial|arcane|crystal|prism|rune|mystic|sage|scholar|codex|lexicon|grimoire)/.test(n)) {
    return { name: 'Starlight Slate', primary: '#64748B', secondary: '#334155', accent: '#E0F2FE', dark: '#1E293B' };
  }

  // Classic Noble Metals (Steel / Silver / Venetian / Knight)
  if (/(silver|mithril|valen|venetian|noble|saint|holy|light|vanguard|aegis|dawnwall|plate)/.test(n)) {
    return { name: 'Forged Silver-Steel', primary: '#E2E8F0', secondary: '#64748B', accent: '#FDE68A', dark: '#334155' };
  }
  if (/(iron|rust|old|worn|apprentice|initiate|buckler|targe)/.test(n)) {
    return { name: 'Wrought Iron', primary: '#78716C', secondary: '#57534E', accent: '#A8A29E', dark: '#292524' };
  }

  // Natural tier fallback (metal/wood/brass — NEVER rarity!)
  if ((item.tier ?? 0) >= 2) {
    return { name: 'Aged Bronze', primary: '#B45309', secondary: '#44403C', accent: '#F59E0B', dark: '#292524' };
  }
  if ((item.tier ?? 0) === 1) {
    return { name: 'Brushed Steel', primary: '#CBD5E1', secondary: '#475569', accent: '#E2E8F0', dark: '#1E293B' };
  }
  return { name: 'Weathered Iron', primary: '#94A3B8', secondary: '#78350F', accent: '#CBD5E1', dark: '#334155' };
}

/**
 * Computes luminance (0..1) and saturation (0..1) of a hex color.
 */
function analyzeHex(hex: string): { lum: number; sat: number } | null {
  if (!hex || hex[0] !== '#') return null;
  const clean = hex.slice(1);
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  if (full.length !== 6) return null;
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return null;
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const sat = max === 0 ? 0 : (max - min) / max;
  return { lum, sat };
}

/**
 * Maps any non-outline fill color inside a GearIcon SVG onto the item's
 * natural material palette, preserving the exact pixel-art silhouette and shading.
 */
export function mapHexToGearMaterial(hex: string, palette: GearMaterialPalette): string {
  const upper = hex.toUpperCase();
  // Preserve ink outlines & pure white glint pixels
  if (upper === '#0B0E14' || upper === '#000000' || upper === '#111827') return hex;
  if (upper === '#FFFFFF') return shadeMaterialHex(palette.primary, 1.32);

  const info = analyzeHex(hex);
  if (!info) return hex;

  // Saturated gem / trim / highlight pixels map to the material's natural accent
  if (info.sat >= 0.55 && info.lum >= 0.35) {
    return info.lum >= 0.72 ? shadeMaterialHex(palette.accent, 1.12) : palette.accent;
  }
  // Very dark structural pixels
  if (info.lum < 0.22) {
    return palette.dark;
  }
  // Mid-dark trim/shaft/edge pixels
  if (info.lum < 0.48) {
    return palette.secondary;
  }
  // Bright edge highlights
  if (info.lum > 0.78) {
    return shadeMaterialHex(palette.primary, 1.18);
  }
  // Primary body material
  return palette.primary;
}

/**
 * Recursively recolors all <rect>/<path>/<circle>/<polygon> fill attributes
 * inside a React SVG element tree using the item's natural material palette.
 */
export function recolorSvgElement(
  node: React.ReactNode,
  palette: GearMaterialPalette
): React.ReactNode {
  if (!React.isValidElement(node)) return node;

  const props = node.props as Record<string, unknown>;
  const nextProps: Record<string, unknown> = {};

  if (typeof props.f === 'string') {
    nextProps.f = mapHexToGearMaterial(props.f, palette);
  }
  if (typeof props.fill === 'string' && props.fill !== 'none') {
    nextProps.fill = mapHexToGearMaterial(props.fill, palette);
  }
  if (props.children !== undefined) {
    nextProps.children = React.Children.map(props.children as React.ReactNode, (child) =>
      recolorSvgElement(child, palette)
    );
  }

  return React.cloneElement(node, nextProps);
}

/**
 * Neutral / natural material border color for gear slots (never rarity!).
 */
export function getGearMaterialSlotBorder(
  item?: Pick<GearItem, 'name' | 'tier' | 'classVariant'> | null
): string {
  const pal = resolveGearMaterialPalette(item);
  return shadeMaterialHex(pal.secondary, 1.25);
}
