import type { SkillElement } from '../types/game';

export type BreakDamageType = 'Slash' | 'Arcane' | 'Fire' | 'Frost' | 'Earth';

export type ElementalStatusId = 'chilled' | 'burn' | 'wet' | 'sunder';

export interface ActiveElementalStatus {
  id: ElementalStatusId;
  label: string;
  turns: number;
  color: string;
}

export interface ElementalComboResult {
  id: 'shatter' | 'overload' | 'deep_freeze' | 'vaporize' | 'execute';
  label: string;
  bonusMult: number;
  color: string;
  consume: ElementalStatusId;
  staggerBonus: number;
}

export const BREAK_TYPE_META: Record<
  BreakDamageType,
  { label: string; color: string; short: string }
> = {
  Slash: { label: 'Slash', color: '#E2E8F0', short: 'SL' },
  Arcane: { label: 'Arcane', color: '#C084FC', short: 'AR' },
  Fire: { label: 'Fire', color: '#FB923C', short: 'FR' },
  Frost: { label: 'Frost', color: '#38BDF8', short: 'IC' },
  Earth: { label: 'Earth', color: '#D97706', short: 'EA' },
};

export const STATUS_META: Record<
  ElementalStatusId,
  { label: string; short: string; color: string; bg: string }
> = {
  chilled: { label: 'Chilled', short: 'CHILL', color: '#7DD3FC', bg: '#0C4A6E' },
  burn: { label: 'Burn', short: 'BURN', color: '#FDBA74', bg: '#7C2D12' },
  wet: { label: 'Wet', short: 'WET', color: '#60A5FA', bg: '#1E3A8A' },
  sunder: { label: 'Sunder', short: 'SUND', color: '#FCD34D', bg: '#78350F' },
};

/**
 * Deterministic boss stagger weaknesses (2 damage types) based on enemy element.
 */
export function getBossWeaknesses(element?: SkillElement | 'Chaos'): BreakDamageType[] {
  switch (element) {
    case 'Fire':
    case 'Ash':
      return ['Frost', 'Earth'];
    case 'Water':
      return ['Earth', 'Arcane'];
    case 'Earth':
      return ['Slash', 'Fire'];
    case 'Air':
      return ['Frost', 'Slash'];
    case 'Shadow':
    case 'Void':
    case 'Blight':
    case 'Chaos':
      return ['Arcane', 'Fire'];
    case 'Light':
    default:
      return ['Slash', 'Arcane'];
  }
}

/**
 * Map a hero skill/attack element into one of the 5 Break damage types.
 */
export function mapSkillToBreakType(
  element?: SkillElement | 'Slash' | 'Physical',
  isSwordsman = false
): BreakDamageType {
  if (element === 'Fire' || element === 'Ash') return 'Fire';
  if (element === 'Water') return 'Frost';
  if (element === 'Earth' || element === 'Blight') return 'Earth';
  if (element === 'Light' || element === 'Void' || element === 'Shadow' || element === 'Air') {
    return 'Arcane';
  }
  return isSwordsman ? 'Slash' : 'Arcane';
}

/**
 * Determine which status badge an elemental hit applies.
 */
export function getStatusFromBreakType(type: BreakDamageType): ElementalStatusId | null {
  switch (type) {
    case 'Frost':
      return 'chilled';
    case 'Fire':
      return 'burn';
    case 'Earth':
    case 'Slash':
      return 'sunder';
    case 'Arcane':
      return 'wet';
    default:
      return null;
  }
}

/**
 * Check if an incoming hit triggers a clean elemental status combo.
 */
export function resolveElementalCombo(
  existing: ElementalStatusId[],
  incoming: BreakDamageType,
  isHeavySkill: boolean
): ElementalComboResult | null {
  if (existing.includes('chilled') && (isHeavySkill || incoming === 'Earth' || incoming === 'Arcane')) {
    return {
      id: 'shatter',
      label: 'SHATTER!',
      bonusMult: 1.45,
      color: '#67E8F9',
      consume: 'chilled',
      staggerBonus: 26,
    };
  }
  if (existing.includes('burn') && incoming === 'Arcane') {
    return {
      id: 'overload',
      label: 'OVERLOAD!',
      bonusMult: 1.4,
      color: '#E879F9',
      consume: 'burn',
      staggerBonus: 24,
    };
  }
  if (existing.includes('wet') && incoming === 'Frost') {
    return {
      id: 'deep_freeze',
      label: 'FREEZE!',
      bonusMult: 1.32,
      color: '#38BDF8',
      consume: 'wet',
      staggerBonus: 22,
    };
  }
  if (existing.includes('wet') && incoming === 'Fire') {
    return {
      id: 'vaporize',
      label: 'VAPORIZE!',
      bonusMult: 1.38,
      color: '#FDBA74',
      consume: 'wet',
      staggerBonus: 18,
    };
  }
  if (existing.includes('sunder') && incoming === 'Slash' && isHeavySkill) {
    return {
      id: 'execute',
      label: 'REND!',
      bonusMult: 1.35,
      color: '#FDE047',
      consume: 'sunder',
      staggerBonus: 20,
    };
  }
  return null;
}
