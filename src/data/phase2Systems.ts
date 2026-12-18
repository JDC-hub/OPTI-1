import type { EquipSlot, GameState, GearItem, MaterialBag, Rarity, TroopUnitId } from '../types/game';

export const MYTHIC_PLUS_RARITIES: Rarity[] = ['mythic', 'ancient', 'divine', 'immortal'];

export function isMythicPlus(rarity?: Rarity | null): boolean {
  if (!rarity) return false;
  return MYTHIC_PLUS_RARITIES.includes(rarity) || (rarity as string) === 'unknown';
}

export function getWeaponGemSocketCount(rarity?: Rarity | string | null): number {
  if (!rarity) return 0;
  switch (rarity) {
    case 'legendary':
    case 'mythic':
      return 1;
    case 'ancient':
    case 'divine':
      return 2;
    case 'immortal':
    case 'unknown':
      return 3;
    default:
      return 0;
  }
}

// ============================================================
// Mythic+ Set Bonuses (2pc / 4pc ONLY — Common–Legendary stay uncluttered)
// ============================================================
export interface MythicSetDef {
  id: string;
  name: string;
  accent: string;
  twoPcLabel: string;
  fourPcLabel: string;
  twoPc: { atkPct?: number; defPct?: number; hpPct?: number; critRate?: number; skillDmg?: number };
  fourPc: { bossDmgPct?: number; defPen?: number; critDmg?: number; dmgRed?: number; lifesteal?: number };
}

export const MYTHIC_SETS: Record<string, MythicSetDef> = {
  t2_mythic_1: {
    id: 't2_mythic_1',
    name: 'Sunforge Bulwark',
    accent: '#F59E0B',
    twoPcLabel: '+12% DEF & +10% HP',
    fourPcLabel: '+16% Boss DMG & +6% Lifesteal',
    twoPc: { defPct: 12, hpPct: 10 },
    fourPc: { bossDmgPct: 16, lifesteal: 6 },
  },
  t2_mythic_2: {
    id: 't2_mythic_2',
    name: 'Obsidian Arcana',
    accent: '#C084FC',
    twoPcLabel: '+14% Skill DMG & +6% Crit',
    fourPcLabel: '+18% DEF Pen & +28% Crit DMG',
    twoPc: { skillDmg: 14, critRate: 6 },
    fourPc: { defPen: 18, critDmg: 28 },
  },
  default_mythic: {
    id: 'default_mythic',
    name: 'Dawnbreaker Regalia',
    accent: '#38BDF8',
    twoPcLabel: '+10% ATK & +8% HP',
    fourPcLabel: '+14% Boss DMG & +10% DMG Red',
    twoPc: { atkPct: 10, hpPct: 8 },
    fourPc: { bossDmgPct: 14, dmgRed: 10 },
  },
};

export interface ActiveSetSummary {
  set: MythicSetDef;
  count: number;
  has2pc: boolean;
  has4pc: boolean;
}

export function computeActiveMythicSets(
  equipped: Record<EquipSlot, GearItem | null>
): ActiveSetSummary[] {
  const counts: Record<string, number> = {};
  (Object.values(equipped) as Array<GearItem | null>).forEach((item) => {
    if (!item || !isMythicPlus(item.rarity)) return;
    const key = item.setId && MYTHIC_SETS[item.setId] ? item.setId : 'default_mythic';
    counts[key] = (counts[key] ?? 0) + 1;
  });

  return Object.entries(counts)
    .filter(([, count]) => count >= 2)
    .map(([key, count]) => ({
      set: MYTHIC_SETS[key] ?? MYTHIC_SETS.default_mythic,
      count,
      has2pc: count >= 2,
      has4pc: count >= 4,
    }));
}

// ============================================================
// Post-Act II Weapon Gems (5 Colors, Weapon Slot Only)
// Legendary/Mythic = 1 · Ancient/Divine = 2 · Immortal = 3
// ============================================================
export type EarthGemId =
  | 'crimson_fury'
  | 'amber_tempo'
  | 'emerald_vital'
  | 'cobalt_pierce'
  | 'violet_ward';

export interface EarthGemStatBlock {
  critRate?: number;
  critDmg?: number;
  cdrPct?: number;
  skillDmg?: number;
  lifesteal?: number;
  hpPct?: number;
  defPen?: number;
  bossDmgPct?: number;
  dmgRed?: number;
  statusResist?: number;
}

export interface EarthGemDef {
  id: EarthGemId;
  colorName: string;
  name: string;
  short: string;
  focusLabel: string;
  effectLabel: string;
  color: string;
  bgTint: string;
  materialKey: keyof MaterialBag;
  materialLabel: string;
  cost: number;
  stat: EarthGemStatBlock;
}

export const EARTH_BORN_GEMS: EarthGemDef[] = [
  {
    id: 'crimson_fury',
    colorName: 'Crimson',
    name: 'Crimson Slag Ruby',
    short: 'CRIT',
    focusLabel: 'Critical Burst',
    effectLabel: '+5% Crit Rate & +18% Crit DMG',
    color: '#EF4444',
    bgTint: 'rgba(239,68,68,0.16)',
    materialKey: 'slagQuartz',
    materialLabel: 'Slag-Quartz',
    cost: 3,
    stat: { critRate: 5, critDmg: 18 },
  },
  {
    id: 'amber_tempo',
    colorName: 'Amber',
    name: 'Amber Ochre Topaz',
    short: 'TEMPO',
    focusLabel: 'Cooldown & Skills',
    effectLabel: '-7% Skill Cooldown & +10% Skill DMG',
    color: '#F59E0B',
    bgTint: 'rgba(245,158,11,0.16)',
    materialKey: 'ochreShard',
    materialLabel: 'Ochre Shard',
    cost: 4,
    stat: { cdrPct: 7, skillDmg: 10 },
  },
  {
    id: 'emerald_vital',
    colorName: 'Emerald',
    name: 'Emerald Ironroot Jade',
    short: 'VITAL',
    focusLabel: 'Vitality & Leech',
    effectLabel: '+4% Lifesteal & +8% Max HP',
    color: '#22C55E',
    bgTint: 'rgba(34,197,94,0.16)',
    materialKey: 'ironrootAmber',
    materialLabel: 'Ironroot Amber',
    cost: 3,
    stat: { lifesteal: 4, hpPct: 8 },
  },
  {
    id: 'cobalt_pierce',
    colorName: 'Cobalt',
    name: 'Cobalt Basalt Sapphire',
    short: 'PIERCE',
    focusLabel: 'Armor Break & Boss',
    effectLabel: '+8% DEF Pen & +10% Boss DMG',
    color: '#38BDF8',
    bgTint: 'rgba(56,189,248,0.16)',
    materialKey: 'basaltCore',
    materialLabel: 'Basalt Core',
    cost: 2,
    stat: { defPen: 8, bossDmgPct: 10 },
  },
  {
    id: 'violet_ward',
    colorName: 'Violet',
    name: 'Violet Sunforge Amethyst',
    short: 'WARD',
    focusLabel: 'Mitigation & Ward',
    effectLabel: '+6% DMG Red & +10% Status Resist',
    color: '#A855F7',
    bgTint: 'rgba(168,85,247,0.16)',
    materialKey: 'sunforgeRelic',
    materialLabel: 'Sunforge Relic',
    cost: 1,
    stat: { dmgRed: 6, statusResist: 10 },
  },
];

const LEGACY_GEM_ID_MAP: Record<string, EarthGemId> = {
  ochre_cdr: 'amber_tempo',
  ironroot_boss: 'cobalt_pierce',
  slag_pen: 'crimson_fury',
  basalt_leech: 'emerald_vital',
  sunforge_crit: 'violet_ward',
};

export function normalizeWeaponGemId(raw?: string | null): EarthGemId | null {
  if (!raw) return null;
  const base = raw.split('@')[0];
  if (EARTH_BORN_GEMS.some((g) => g.id === base)) return base as EarthGemId;
  return LEGACY_GEM_ID_MAP[base] ?? null;
}

export const GEM_MAX_POTENTIAL_LEVEL = 15; // XV full architecture
export const GEM_ACTIVE_ENHANCE_CAP = 5; // V active cap

const GEM_ROMAN_NUMERALS = [
  '',
  'I',
  'II',
  'III',
  'IV',
  'V',
  'VI',
  'VII',
  'VIII',
  'IX',
  'X',
  'XI',
  'XII',
  'XIII',
  'XIV',
  'XV',
] as const;

export function formatGemRoman(level: number): string {
  const lv = Math.max(0, Math.min(GEM_MAX_POTENTIAL_LEVEL, Math.floor(level)));
  return GEM_ROMAN_NUMERALS[lv] ?? '';
}

export function formatGemToken(id: EarthGemId, level = 0): string {
  const lv = Math.max(0, Math.min(GEM_MAX_POTENTIAL_LEVEL, Math.floor(level)));
  return lv <= 0 ? id : `${id}@${lv}`;
}

export function parseGemToken(
  raw?: string | null
): { id: EarthGemId; level: number; token: string } | null {
  if (!raw) return null;
  const [rawBase, rawLv] = raw.split('@');
  const id = normalizeWeaponGemId(rawBase);
  if (!id) return null;
  const parsedLv = Number.isFinite(Number(rawLv)) ? Math.floor(Number(rawLv)) : 0;
  const level = Math.max(0, Math.min(GEM_MAX_POTENTIAL_LEVEL, parsedLv));
  return { id, level, token: formatGemToken(id, level) };
}

export function normalizeGemToken(raw?: string | null): string | null {
  return parseGemToken(raw)?.token ?? null;
}

export interface GemEnhanceStepDef {
  targetLevel: number;
  roman: string;
  costPrisms: number;
  successChancePct: number;
}

// Very punishing progression scaling across all XV tiers; fails drop level by 1
export const GEM_ENHANCE_STEPS: GemEnhanceStepDef[] = [
  { targetLevel: 1, roman: 'I', costPrisms: 2, successChancePct: 65 },
  { targetLevel: 2, roman: 'II', costPrisms: 3, successChancePct: 45 },
  { targetLevel: 3, roman: 'III', costPrisms: 5, successChancePct: 30 },
  { targetLevel: 4, roman: 'IV', costPrisms: 7, successChancePct: 18 },
  { targetLevel: 5, roman: 'V', costPrisms: 10, successChancePct: 10 },
  { targetLevel: 6, roman: 'VI', costPrisms: 13, successChancePct: 8 },
  { targetLevel: 7, roman: 'VII', costPrisms: 16, successChancePct: 7 },
  { targetLevel: 8, roman: 'VIII', costPrisms: 20, successChancePct: 6 },
  { targetLevel: 9, roman: 'IX', costPrisms: 24, successChancePct: 5 },
  { targetLevel: 10, roman: 'X', costPrisms: 28, successChancePct: 4 },
  { targetLevel: 11, roman: 'XI', costPrisms: 32, successChancePct: 3 },
  { targetLevel: 12, roman: 'XII', costPrisms: 36, successChancePct: 3 },
  { targetLevel: 13, roman: 'XIII', costPrisms: 40, successChancePct: 2 },
  { targetLevel: 14, roman: 'XIV', costPrisms: 45, successChancePct: 2 },
  { targetLevel: 15, roman: 'XV', costPrisms: 50, successChancePct: 2 },
];

export function getGemEnhanceInfo(currentLevel: number): {
  currentLevel: number;
  currentRoman: string;
  canEnhance: boolean;
  nextStep: GemEnhanceStepDef | null;
} {
  const lv = Math.max(0, Math.min(GEM_MAX_POTENTIAL_LEVEL, Math.floor(currentLevel)));
  const canEnhance = lv < GEM_ACTIVE_ENHANCE_CAP;
  const nextStep = canEnhance ? GEM_ENHANCE_STEPS.find((s) => s.targetLevel === lv + 1) ?? null : null;
  return {
    currentLevel: lv,
    currentRoman: formatGemRoman(lv),
    canEnhance,
    nextStep,
  };
}

export function getScaledGemStat(def: EarthGemDef, level = 0): EarthGemStatBlock {
  const lv = Math.max(0, Math.min(GEM_MAX_POTENTIAL_LEVEL, Math.floor(level)));
  const mult = 1 + lv * 0.25;
  const scale = (v?: number) => (v !== undefined ? Math.round(v * mult) : undefined);
  return {
    critRate: scale(def.stat.critRate),
    critDmg: scale(def.stat.critDmg),
    cdrPct: scale(def.stat.cdrPct),
    skillDmg: scale(def.stat.skillDmg),
    lifesteal: scale(def.stat.lifesteal),
    hpPct: scale(def.stat.hpPct),
    defPen: scale(def.stat.defPen),
    bossDmgPct: scale(def.stat.bossDmgPct),
    dmgRed: scale(def.stat.dmgRed),
    statusResist: scale(def.stat.statusResist),
  };
}

export function formatGemEffectLabel(def: EarthGemDef, level = 0): string {
  const s = getScaledGemStat(def, level);
  const parts: string[] = [];
  if (s.critRate) parts.push(`+${s.critRate}% Crit Rate`);
  if (s.critDmg) parts.push(`+${s.critDmg}% Crit DMG`);
  if (s.cdrPct) parts.push(`-${s.cdrPct}% Skill Cooldown`);
  if (s.skillDmg) parts.push(`+${s.skillDmg}% Skill DMG`);
  if (s.lifesteal) parts.push(`+${s.lifesteal}% Lifesteal`);
  if (s.hpPct) parts.push(`+${s.hpPct}% Max HP`);
  if (s.defPen) parts.push(`+${s.defPen}% DEF Pen`);
  if (s.bossDmgPct) parts.push(`+${s.bossDmgPct}% Boss DMG`);
  if (s.dmgRed) parts.push(`+${s.dmgRed}% DMG Red`);
  if (s.statusResist) parts.push(`+${s.statusResist}% Status Resist`);
  return parts.join(' & ');
}

export function getGemDef(raw?: string | null): EarthGemDef | null {
  const id = normalizeWeaponGemId(raw);
  if (!id) return null;
  return EARTH_BORN_GEMS.find((g) => g.id === id) ?? null;
}

export const REROLL_PITY_MAX = 6;

export const DEFAULT_PRESET_NAMES = ['Wave Farm', 'Boss Burst', 'Deep Mines'] as const;

export interface TroopFormation {
  front: TroopUnitId | null;
  mid: TroopUnitId | null;
  back: TroopUnitId | null;
}

export function getDefaultLoadoutPresetName(slotIndex: number): string {
  return DEFAULT_PRESET_NAMES[slotIndex] ?? `Preset ${slotIndex + 1}`;
}

export function canAffordGem(materials: MaterialBag, gem: EarthGemDef): boolean {
  return (Number(materials[gem.materialKey]) || 0) >= gem.cost;
}

export function computeGemTotals(equipped: Record<EquipSlot, GearItem | null>) {
  const totals = {
    critRate: 0,
    critDmg: 0,
    cdrPct: 0,
    skillDmg: 0,
    lifesteal: 0,
    hpPct: 0,
    defPen: 0,
    bossDmgPct: 0,
    dmgRed: 0,
    statusResist: 0,
  };
  const weapon = equipped.weapon;
  if (!weapon || !weapon.gems?.length) return totals;
  const maxSockets = getWeaponGemSocketCount(weapon.rarity);
  if (maxSockets <= 0) return totals;

  weapon.gems.slice(0, maxSockets).forEach((rawToken) => {
    const parsed = parseGemToken(rawToken);
    if (!parsed) return;
    const def = getGemDef(parsed.id);
    if (!def) return;
    const stat = getScaledGemStat(def, parsed.level);
    totals.critRate += stat.critRate ?? 0;
    totals.critDmg += stat.critDmg ?? 0;
    totals.cdrPct += stat.cdrPct ?? 0;
    totals.skillDmg += stat.skillDmg ?? 0;
    totals.lifesteal += stat.lifesteal ?? 0;
    totals.hpPct += stat.hpPct ?? 0;
    totals.defPen += stat.defPen ?? 0;
    totals.bossDmgPct += stat.bossDmgPct ?? 0;
    totals.dmgRed += stat.dmgRed ?? 0;
    totals.statusResist += stat.statusResist ?? 0;
  });
  return totals;
}

export function getMythicEquippedCount(state: Pick<GameState, 'equipped'>): number {
  return (Object.values(state.equipped) as Array<GearItem | null>).filter(
    (g) => g && isMythicPlus(g.rarity)
  ).length;
}
