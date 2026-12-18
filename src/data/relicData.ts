import { Rarity } from '../types/game';

export type RelicRarity = Extract<
  Rarity,
  'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | 'mythic'
>;

export type RelicContinentId =
  | 'water'
  | 'earth'
  | 'air'
  | 'free_city'
  | 'fire'
  | 'light_center';

export interface RelicStatFields {
  atkPct?: number;
  defPct?: number;
  hpPct?: number;
  critRate?: number;
  critDmg?: number;
  skillDmg?: number;
  goldPct?: number;
  expPct?: number;
  defPen?: number;
  dmgRed?: number;
  lifesteal?: number;
  statusResist?: number;
  lightGain?: number;
}

export interface RelicDef {
  id: string;
  continentId: 'water' | 'earth';
  act: 1 | 2;
  setId: string;
  name: string;
  rarity: RelicRarity;
  maxLevel: number;
  desc: string;
  lore: string;
  accentHex: string;
  perLv: RelicStatFields;
}

export interface RelicSetBonusTier {
  requiredCount: number;
  label: string;
  stats: RelicStatFields;
}

export interface RelicSetDef {
  id: string;
  continentId: 'water' | 'earth';
  act: 1 | 2;
  name: string;
  theme: string;
  accentHex: string;
  tiers: RelicSetBonusTier[];
}

export interface RelicVaultMeta {
  continentId: RelicContinentId;
  act: number;
  actLabel: string;
  name: string;
  subtitle: string;
  accentHex: string;
  implemented: boolean;
  totalRelicsCount: number;
  mythicCount: number;
  comingSoonDesc?: string;
}

export const MAX_RELIC_LOADOUT_SLOTS = 5;
export const MAX_RELIC_SLOT_LEVEL = 5;
export const RELIC_PASSIVE_COLLECTION_MULT = 0.2;

export const RELIC_PULL_GOLD_BY_VAULT: Record<
  'water' | 'earth',
  { x1: number; x10: number; x50: number }
> = {
  water: { x1: 600, x10: 5400, x50: 25000 },
  earth: { x1: 1500, x10: 13500, x50: 62500 },
};

export const RELIC_PULL_GOLD_1 = RELIC_PULL_GOLD_BY_VAULT.water.x1;
export const RELIC_PULL_GOLD_10 = RELIC_PULL_GOLD_BY_VAULT.water.x10;
export const RELIC_PULL_GOLD_50 = RELIC_PULL_GOLD_BY_VAULT.water.x50;
export const RELIC_PITY_RARE = 30;
export const RELIC_PITY_EPIC = 100;
export const RELIC_PITY_MYTHIC = 400;

/**
 * NOTE: Tier probabilities below are shared directly with `computeRelicVaultOdds`
 * in `src/utils/gachaOdds.ts`; adjusting them immediately updates the Odds List popup.
 */
export const RELIC_GACHA_RATES: Record<RelicRarity, number> = {
  common: 64.0,
  uncommon: 23.5,
  rare: 9.0,
  epic: 2.65,
  legendary: 0.7,
  mythic: 0.15,
};

// Duplicate pulls convert directly into Relic Dust for leveling Loadout Slots & forging missing relics
export const RELIC_MAX_DUPE_DUST: Record<RelicRarity, number> = {
  common: 3,
  uncommon: 6,
  rare: 14,
  epic: 30,
  legendary: 70,
  mythic: 160,
};

export const RELIC_CRAFT_DUST_COST: Record<RelicRarity, number> = {
  common: 15,
  uncommon: 30,
  rare: 65,
  epic: 140,
  legendary: 320,
  mythic: 700,
};

export const RELIC_SLOT_UPGRADE_COSTS: Record<number, { dust: number; gold: number }> = {
  1: { dust: 15, gold: 2500 }, // Lv.1 -> Lv.2
  2: { dust: 35, gold: 6000 }, // Lv.2 -> Lv.3
  3: { dust: 75, gold: 16000 }, // Lv.3 -> Lv.4 (Act II)
  4: { dust: 140, gold: 38000 }, // Lv.4 -> Lv.5 (Act II)
};

export function getRelicSlotUpgradeCost(
  currentLv: number
): { dust: number; gold: number } | null {
  return RELIC_SLOT_UPGRADE_COSTS[currentLv] ?? null;
}

export function getUnlockedRelicSlotCount(state: {
  highestStage?: number;
  liberatedNodes?: string[];
  reclaimedContinents?: string[];
  terravoraUnlocked?: boolean;
  level?: number;
  rankIndex?: number;
}): number {
  const prologueCleared =
    (state.highestStage ?? 1) >= 18 ||
    Boolean(state.liberatedNodes?.includes('valenport_prologue')) ||
    Boolean(state.reclaimedContinents?.includes('water')) ||
    Boolean(state.terravoraUnlocked);
  if (!prologueCleared) return 0;

  const terraUnlocked =
    Boolean(state.terravoraUnlocked) ||
    Boolean(state.reclaimedContinents?.includes('water'));
  if (!terraUnlocked) return 3;

  // Act II unlocks Slot 4 on entry and Slot 5 at Specialist I (Lv.45 / RankIndex >= 8)
  if ((state.level ?? 1) >= 45 || (state.rankIndex ?? 0) >= 8) {
    return 5;
  }
  return 4;
}

export function getMaxRelicSlotLevel(state: {
  reclaimedContinents?: string[];
  terravoraUnlocked?: boolean;
}): number {
  const terraUnlocked =
    Boolean(state.terravoraUnlocked) ||
    Boolean(state.reclaimedContinents?.includes('water'));
  return terraUnlocked ? 5 : 3;
}

export function getRelicSlotUnlockLabel(slotIndex: number): string {
  if (slotIndex < 3) return 'Break the Siege of Valenport';
  if (slotIndex === 3) return 'Shatter the Eastern Storm-Wall';
  return 'Lv.45 (Journeyman III+) Beyond the Storm';
}

export const LEGACY_CURIO_TO_RELIC: Record<string, string> = {
  curio_copper_compass: 'rel_p_copper_compass',
  curio_sea_glass_lens: 'rel_p_sea_glass_lens',
  curio_harbor_ledger: 'rel_p_harbor_ledger',
  curio_amber_flask: 'rel_p_amber_flask',
  curio_tide_charm: 'rel_p_tide_charm',
  curio_star_astrolabe: 'rel_p_star_astrolabe',
};

export const RELIC_VAULTS: RelicVaultMeta[] = [
  {
    continentId: 'water',
    act: 1,
    actLabel: 'Pelagos',
    name: 'Pelagos Vault',
    subtitle: '30 Pelagos Relics · 6 Sets · 2 Mythics',
    accentHex: '#38BDF8',
    implemented: true,
    totalRelicsCount: 30,
    mythicCount: 2,
  },
  {
    continentId: 'earth',
    act: 2,
    actLabel: 'Terravora',
    name: 'Terravora Vault',
    subtitle: '15 Terravora Relics · 3 Sets · 2 Mythics',
    accentHex: '#F59E0B',
    implemented: true,
    totalRelicsCount: 15,
    mythicCount: 2,
  },
  {
    continentId: 'air',
    act: 3,
    actLabel: 'Aetheris',
    name: 'Aetheris Sky-Vault',
    subtitle: 'Floating Archipelago Relics',
    accentHex: '#7DD3FC',
    implemented: false,
    totalRelicsCount: 30,
    mythicCount: 2,
    comingSoonDesc: 'Skyship astrolabes, wind-core seals, and Cloudspire relics.',
  },
  {
    continentId: 'free_city',
    act: 4,
    actLabel: 'Vaelor',
    name: 'Vaelor Vault',
    subtitle: 'Free-City Guild Relics',
    accentHex: '#34D399',
    implemented: false,
    totalRelicsCount: 30,
    mythicCount: 2,
    comingSoonDesc: 'Merchant-knight charters and neutral league relics.',
  },
  {
    continentId: 'fire',
    act: 5,
    actLabel: 'Pyrothar',
    name: 'Pyrothar Caldera Vault',
    subtitle: 'Volcanic Crescent Relics',
    accentHex: '#F97316',
    implemented: false,
    totalRelicsCount: 30,
    mythicCount: 2,
    comingSoonDesc: 'Basalt war-horns and caldera flame relics.',
  },
  {
    continentId: 'light_center',
    act: 6,
    actLabel: 'Solis-Aurelia',
    name: 'Solis-Aurelia Vault',
    subtitle: 'Dawn Sanctum Relics',
    accentHex: '#FEF08A',
    implemented: false,
    totalRelicsCount: 30,
    mythicCount: 2,
    comingSoonDesc: 'Radiant Light-Core relics from the Center of the Light.',
  },
];

export const RELIC_SETS: RelicSetDef[] = [
  // ================= ACT I: PELAGOS (6 SETS × 5 = 30 RELICS) =================
  {
    id: 'set_valenport_fleet',
    continentId: 'water',
    act: 1,
    name: 'Valenport Fleet',
    theme: 'Harbor Trade & Vanguard Tempo',
    accentHex: '#FBBF24',
    tiers: [
      {
        requiredCount: 3,
        label: '+6% Gold Gain & +3% ATK',
        stats: { goldPct: 6, atkPct: 3 },
      },
      {
        requiredCount: 5,
        label: '+14% Gold Gain, +8% EXP & +6% ATK',
        stats: { goldPct: 14, expPct: 8, atkPct: 6 },
      },
    ],
  },
  {
    id: 'set_tidehollow_corsairs',
    continentId: 'water',
    act: 1,
    name: 'Tidehollow Corsairs',
    theme: 'Precision Strikes & Plunder',
    accentHex: '#38BDF8',
    tiers: [
      {
        requiredCount: 3,
        label: '+2.5% Crit Rate & +6% Crit DMG',
        stats: { critRate: 2.5, critDmg: 6 },
      },
      {
        requiredCount: 5,
        label: '+5% Crit Rate, +14% Crit DMG & +2% Lifesteal',
        stats: { critRate: 5, critDmg: 14, lifesteal: 2 },
      },
    ],
  },
  {
    id: 'set_golden_horn',
    continentId: 'water',
    act: 1,
    name: 'Golden Horn Citadel',
    theme: 'Seawall Bastion & Vitality',
    accentHex: '#34D399',
    tiers: [
      {
        requiredCount: 3,
        label: '+4% Max HP & +4% DEF',
        stats: { hpPct: 4, defPct: 4 },
      },
      {
        requiredCount: 5,
        label: '+9% Max HP, +8% DEF & +3% DMG Red',
        stats: { hpPct: 9, defPct: 8, dmgRed: 3 },
      },
    ],
  },
  {
    id: 'set_frostcrown_vigil',
    continentId: 'water',
    act: 1,
    name: 'Frostcrown Vigil',
    theme: 'Glacial Arcana & Light Charge',
    accentHex: '#818CF8',
    tiers: [
      {
        requiredCount: 3,
        label: '+5% Skill DMG & +6% Light Charge',
        stats: { skillDmg: 5, lightGain: 6 },
      },
      {
        requiredCount: 5,
        label: '+11% Skill DMG, +4% DEF Pen & +12% Light',
        stats: { skillDmg: 11, defPen: 4, lightGain: 12 },
      },
    ],
  },
  {
    id: 'set_solstice_warhost',
    continentId: 'water',
    act: 1,
    name: 'Solstice Warhost',
    theme: 'Ash Siege & Warlord Might',
    accentHex: '#F97316',
    tiers: [
      {
        requiredCount: 3,
        label: '+5% ATK & +6% Crit DMG',
        stats: { atkPct: 5, critDmg: 6 },
      },
      {
        requiredCount: 5,
        label: '+10% ATK, +4% DEF Pen & +14% Crit DMG',
        stats: { atkPct: 10, defPen: 4, critDmg: 14 },
      },
    ],
  },
  {
    id: 'set_abyssal_astrolabe',
    continentId: 'water',
    act: 1,
    name: 'Abyssal Astrolabe',
    theme: 'Sovereign Tide & Star Mastery',
    accentHex: '#E879F9',
    tiers: [
      {
        requiredCount: 3,
        label: '+4% ATK/DEF/HP & +5% Skill DMG',
        stats: { atkPct: 4, defPct: 4, hpPct: 4, skillDmg: 5 },
      },
      {
        requiredCount: 5,
        label: '+9% ATK/DEF/HP, +11% Skill DMG & +4% DMG Red',
        stats: { atkPct: 9, defPct: 9, hpPct: 9, skillDmg: 11, dmgRed: 4 },
      },
    ],
  },

  // ================= ACT II: TERRAVORA (3 SETS × 5 = 15 RELICS) =================
  {
    id: 'set_terra_sandstone',
    continentId: 'earth',
    act: 2,
    name: 'Sandstone Wayfarers',
    theme: 'Strait Convoys & Canyon Blades',
    accentHex: '#FBBF24',
    tiers: [
      {
        requiredCount: 3,
        label: '+3.5% ATK & +6% Gold Gain',
        stats: { atkPct: 3.5, goldPct: 6 },
      },
      {
        requiredCount: 5,
        label: '+7% ATK, +2.5% Crit Rate & +2% Lifesteal',
        stats: { atkPct: 7, critRate: 2.5, lifesteal: 2 },
      },
    ],
  },
  {
    id: 'set_terra_ironbastion',
    continentId: 'earth',
    act: 2,
    name: 'Iron Bastion Forgelords',
    theme: 'Triple-Wall Armor & Deep Mines',
    accentHex: '#FB923C',
    tiers: [
      {
        requiredCount: 3,
        label: '+4% DEF & +4% Max HP',
        stats: { defPct: 4, hpPct: 4 },
      },
      {
        requiredCount: 5,
        label: '+8% DEF, +8% Max HP & +3% DMG Red',
        stats: { defPct: 8, hpPct: 8, dmgRed: 3 },
      },
    ],
  },
  {
    id: 'set_terra_splitmesa',
    continentId: 'earth',
    act: 2,
    name: 'Split Mesa Titans',
    theme: 'Tectonic Core & Sunforge Apex',
    accentHex: '#EF4444',
    tiers: [
      {
        requiredCount: 3,
        label: '+4% Skill DMG & +3% ATK/DEF/HP',
        stats: { skillDmg: 4, atkPct: 3, defPct: 3, hpPct: 3 },
      },
      {
        requiredCount: 5,
        label: '+8% Skill DMG, +6.5% ATK/DEF/HP & +3.5% DEF Pen',
        stats: { skillDmg: 8, atkPct: 6.5, defPct: 6.5, hpPct: 6.5, defPen: 3.5 },
      },
    ],
  },
];

/**
 * NOTE: Adding new Relics to `ALL_RELICS` automatically updates Relic Vault and
 * Fortune Chest prize lists + per-item percentages in the Gacha Odds List popup.
 */
export const ALL_RELICS: RelicDef[] = [
  // ===== SET 1: VALENPORT FLEET (2 Common, 2 Uncommon, 1 Rare) =====
  {
    id: 'rel_p_copper_compass',
    continentId: 'water',
    act: 1,
    setId: 'set_valenport_fleet',
    name: 'Copper Tide Compass',
    rarity: 'common',
    maxLevel: 5,
    desc: '+0.5% ATK per Lv',
    lore: 'Issued to Valenport patrol skiffs charting the outer sea-chains.',
    accentHex: '#F97316',
    perLv: { atkPct: 0.5 },
  },
  {
    id: 'rel_p_harbor_ledger',
    continentId: 'water',
    act: 1,
    setId: 'set_valenport_fleet',
    name: 'Harbor Guild Ledger',
    rarity: 'common',
    maxLevel: 5,
    desc: '+1.2% Battle Gold per Lv',
    lore: 'Salt-stained manifest tracking tariffs along the Grand Exchange docks.',
    accentHex: '#FBBF24',
    perLv: { goldPct: 1.2 },
  },
  {
    id: 'rel_p_chain_link',
    continentId: 'water',
    act: 1,
    setId: 'set_valenport_fleet',
    name: 'Golden Horn Chain Link',
    rarity: 'uncommon',
    maxLevel: 5,
    desc: '+0.65% DEF per Lv',
    lore: 'Forged bronze link salvaged from the harbor boom that held back Darkness galleys.',
    accentHex: '#D97706',
    perLv: { defPct: 0.65 },
  },
  {
    id: 'rel_p_mariner_astrolabe',
    continentId: 'water',
    act: 1,
    setId: 'set_valenport_fleet',
    name: "Mariner's Sextant",
    rarity: 'uncommon',
    maxLevel: 5,
    desc: '+1% Battle EXP per Lv',
    lore: 'Calibrated to read Pelagos stars even through coastal storm squalls.',
    accentHex: '#38BDF8',
    perLv: { expPct: 1 },
  },
  {
    id: 'rel_p_doge_charter',
    continentId: 'water',
    act: 1,
    setId: 'set_valenport_fleet',
    name: 'Valenport Admiralty Seal',
    rarity: 'rare',
    maxLevel: 5,
    desc: '+0.8% ATK & +0.7% Max HP per Lv',
    lore: 'Stamped in crimson wax by the Maritime Senate for captains of the counter-offensive.',
    accentHex: '#F59E0B',
    perLv: { atkPct: 0.8, hpPct: 0.7 },
  },

  // ===== SET 2: TIDEHOLLOW CORSAIRS (2 Common, 1 Uncommon, 1 Rare, 1 Epic) =====
  {
    id: 'rel_p_rusty_hook',
    continentId: 'water',
    act: 1,
    setId: 'set_tidehollow_corsairs',
    name: 'Fjord Boarding Hook',
    rarity: 'common',
    maxLevel: 5,
    desc: '+0.35% Crit Rate per Lv',
    lore: 'Weighted iron claw tossed across mist-shrouded decks in Tidehollow Cove.',
    accentHex: '#94A3B8',
    perLv: { critRate: 0.35 },
  },
  {
    id: 'rel_p_smuggler_coin',
    continentId: 'water',
    act: 1,
    setId: 'set_tidehollow_corsairs',
    name: 'Black-Sail Doubloon',
    rarity: 'common',
    maxLevel: 5,
    desc: '+0.7% Crit DMG per Lv',
    lore: 'Clipped silver coin traded among smugglers on the southwestern reefs.',
    accentHex: '#FACC15',
    perLv: { critDmg: 0.7 },
  },
  {
    id: 'rel_p_sea_glass_lens',
    continentId: 'water',
    act: 1,
    setId: 'set_tidehollow_corsairs',
    name: 'Sea-Glass Spyglass',
    rarity: 'uncommon',
    maxLevel: 5,
    desc: '+0.45% Crit Rate per Lv',
    lore: 'Polished green sea-glass lens built to spot hidden weak points in heavy armor.',
    accentHex: '#22D3EE',
    perLv: { critRate: 0.45 },
  },
  {
    id: 'rel_p_crimson_compass',
    continentId: 'water',
    act: 1,
    setId: 'set_tidehollow_corsairs',
    name: 'Corsair Blood-Compass',
    rarity: 'rare',
    maxLevel: 5,
    desc: '+0.35% Lifesteal & +0.9% Crit DMG per Lv',
    lore: 'Crimson-tinted needle said to guide raiders toward vital arteries and sunken gold.',
    accentHex: '#F43F5E',
    perLv: { lifesteal: 0.35, critDmg: 0.9 },
  },
  {
    id: 'rel_p_siren_fang',
    continentId: 'water',
    act: 1,
    setId: 'set_tidehollow_corsairs',
    name: "Wraith-Captain's Fang",
    rarity: 'epic',
    maxLevel: 5,
    desc: '+0.65% Crit Rate & +1.4% Crit DMG per Lv',
    lore: 'Serrated abyssal trophy torn from the Fjord Shadow-Wraith during the northern landing.',
    accentHex: '#C084FC',
    perLv: { critRate: 0.65, critDmg: 1.4 },
  },

  // ===== SET 3: GOLDEN HORN CITADEL (2 Common, 2 Uncommon, 1 Rare) =====
  {
    id: 'rel_p_stone_brick',
    continentId: 'water',
    act: 1,
    setId: 'set_golden_horn',
    name: 'Limestone Bastion Ward',
    rarity: 'common',
    maxLevel: 5,
    desc: '+0.6% DEF per Lv',
    lore: 'Carved ward-block from Valenport’s unbroken outer seawall.',
    accentHex: '#CBD5E1',
    perLv: { defPct: 0.6 },
  },
  {
    id: 'rel_p_amber_flask',
    continentId: 'water',
    act: 1,
    setId: 'set_golden_horn',
    name: 'Coral Amber Flask',
    rarity: 'common',
    maxLevel: 5,
    desc: '+0.6% Max HP per Lv',
    lore: 'Alchemical tonic steeped with Pelagic kelp and golden reef resin.',
    accentHex: '#34D399',
    perLv: { hpPct: 0.6 },
  },
  {
    id: 'rel_p_tide_charm',
    continentId: 'water',
    act: 1,
    setId: 'set_golden_horn',
    name: 'Breakwater Ward Seal',
    rarity: 'uncommon',
    maxLevel: 5,
    desc: '+0.75% DEF per Lv',
    lore: 'Blue-enameled amulet worn by the watchmen guarding the twin chain towers.',
    accentHex: '#818CF8',
    perLv: { defPct: 0.75 },
  },
  {
    id: 'rel_p_bell_clapper',
    continentId: 'water',
    act: 1,
    setId: 'set_golden_horn',
    name: 'Campanile Bronze Bell',
    rarity: 'uncommon',
    maxLevel: 5,
    desc: '+0.75% Max HP per Lv',
    lore: 'Miniature chime cast from the same bronze as Valenport’s great watchtower bell.',
    accentHex: '#FBBF24',
    perLv: { hpPct: 0.75 },
  },
  {
    id: 'rel_p_paladin_buckler',
    continentId: 'water',
    act: 1,
    setId: 'set_golden_horn',
    name: 'Tide-Wall Aegis Crest',
    rarity: 'rare',
    maxLevel: 5,
    desc: '+0.5% DMG Red & +0.85% DEF per Lv',
    lore: 'Embossed gold-and-azure shield badge awarded to defenders of the Golden Horn.',
    accentHex: '#38BDF8',
    perLv: { dmgRed: 0.5, defPct: 0.85 },
  },

  // ===== SET 4: FROSTCROWN VIGIL (1 Common, 1 Uncommon, 2 Rare, 1 Epic) =====
  {
    id: 'rel_p_rime_shard',
    continentId: 'water',
    act: 1,
    setId: 'set_frostcrown_vigil',
    name: 'Alpine Rime Splinter',
    rarity: 'common',
    maxLevel: 5,
    desc: '+0.7% Skill DMG per Lv',
    lore: 'Cold shard chipped from the frozen viaducts below Frostcrown Spire.',
    accentHex: '#7DD3FC',
    perLv: { skillDmg: 0.7 },
  },
  {
    id: 'rel_p_glacial_chime',
    continentId: 'water',
    act: 1,
    setId: 'set_frostcrown_vigil',
    name: 'Glacial Cathedral Bell',
    rarity: 'uncommon',
    maxLevel: 5,
    desc: '+0.85% Skill DMG per Lv',
    lore: 'Frosted silver handbell that rings without a breeze inside the sunken vaults.',
    accentHex: '#67E8F9',
    perLv: { skillDmg: 0.85 },
  },
  {
    id: 'rel_p_void_prism',
    continentId: 'water',
    act: 1,
    setId: 'set_frostcrown_vigil',
    name: 'Sunken Vault Prism',
    rarity: 'rare',
    maxLevel: 5,
    desc: '+0.55% DEF Pen & +0.8% Skill DMG per Lv',
    lore: 'Refracts Void-tainted beams inside the Glass-Tide Cathedral into piercing rays.',
    accentHex: '#A78BFA',
    perLv: { defPen: 0.55, skillDmg: 0.8 },
  },
  {
    id: 'rel_p_pontiff_chalice',
    continentId: 'water',
    act: 1,
    setId: 'set_frostcrown_vigil',
    name: 'Glass-Tide Chalice',
    rarity: 'rare',
    maxLevel: 5,
    desc: '+1.0% Light Charge & +0.8% Max HP per Lv',
    lore: 'Alabaster goblet once carried by the First Tide Kings before the Eternal Freeze.',
    accentHex: '#FDE047',
    perLv: { lightGain: 1.0, hpPct: 0.8 },
  },
  {
    id: 'rel_p_valkor_crown',
    continentId: 'water',
    act: 1,
    setId: 'set_frostcrown_vigil',
    name: "Valkor's Frost-Iron Sigil",
    rarity: 'epic',
    maxLevel: 5,
    desc: '+1.2% Skill DMG & +0.65% DEF Pen per Lv',
    lore: 'Shattered command seal dropped by Darkness General Valkor atop Frostcrown Spire.',
    accentHex: '#818CF8',
    perLv: { skillDmg: 1.2, defPen: 0.65 },
  },

  // ===== SET 5: SOLSTICE WARHOST (1 Common, 1 Uncommon, 1 Rare, 1 Legendary, 1 Mythic #1) =====
  {
    id: 'rel_p_cinder_rivet',
    continentId: 'water',
    act: 1,
    setId: 'set_solstice_warhost',
    name: 'Solstice Cinder Rivet',
    rarity: 'common',
    maxLevel: 5,
    desc: '+0.6% ATK per Lv',
    lore: 'Heat-blackened iron bolt pulled from the ash-wall barricades of Solstice Harbor.',
    accentHex: '#FB923C',
    perLv: { atkPct: 0.6 },
  },
  {
    id: 'rel_p_ash_banner',
    continentId: 'water',
    act: 1,
    setId: 'set_solstice_warhost',
    name: 'Ash-Wall Pennant',
    rarity: 'uncommon',
    maxLevel: 5,
    desc: '+0.75% ATK & +0.5% DEF per Lv',
    lore: 'Singed crimson standard raised by Vanguard shock squads breaching the eastern docks.',
    accentHex: '#EF4444',
    perLv: { atkPct: 0.75, defPct: 0.5 },
  },
  {
    id: 'rel_p_forge_bellows',
    continentId: 'water',
    act: 1,
    setId: 'set_solstice_warhost',
    name: 'Harbor Arsenal Hammer',
    rarity: 'rare',
    maxLevel: 5,
    desc: '+0.9% ATK & +0.7% Crit DMG per Lv',
    lore: 'Heavy naval smithing mallet used to forge armor-piercing bolts for Solstice artillery.',
    accentHex: '#F97316',
    perLv: { atkPct: 0.9, critDmg: 0.7 },
  },
  {
    id: 'rel_p_pyra_gauntlet',
    continentId: 'water',
    act: 1,
    setId: 'set_solstice_warhost',
    name: "Pyra's Scorched Gauntlet",
    rarity: 'legendary',
    maxLevel: 5,
    desc: '+1.3% ATK, +0.6% DEF Pen & +1.0% Crit DMG per Lv',
    lore: 'Cinder-forged war gauntlet wrested from Darkness General Pyra after the siege broke.',
    accentHex: '#FB923C',
    perLv: { atkPct: 1.3, defPen: 0.6, critDmg: 1.0 },
  },
  {
    id: 'rel_p_solstice_ember',
    continentId: 'water',
    act: 1,
    setId: 'set_solstice_warhost',
    name: 'Heart-Ember of Solstice',
    rarity: 'mythic',
    maxLevel: 5,
    desc: '+1.8% ATK, +1.0% Crit Rate & +2.0% Crit DMG per Lv',
    lore: 'One of only two Pelagos Mythics: an undying solar core kept beneath Solstice Harbor since the founding of the Light Continents.',
    accentHex: '#F43F5E',
    perLv: { atkPct: 1.8, critRate: 1.0, critDmg: 2.0 },
  },

  // ===== SET 6: ABYSSAL ASTROLABE (1 Common, 1 Uncommon, 1 Epic, 1 Legendary, 1 Mythic #2) =====
  {
    id: 'rel_p_abyss_scale',
    continentId: 'water',
    act: 1,
    setId: 'set_abyssal_astrolabe',
    name: 'Pelagic Siren Scale',
    rarity: 'common',
    maxLevel: 5,
    desc: '+0.6% Max HP & +0.5% Status Res per Lv',
    lore: 'Iridescent deep-trench scale washed onto Black Bay after storm surges.',
    accentHex: '#2DD4BF',
    perLv: { hpPct: 0.6, statusResist: 0.5 },
  },
  {
    id: 'rel_p_rift_splinter',
    continentId: 'water',
    act: 1,
    setId: 'set_abyssal_astrolabe',
    name: 'Torn Seam Splinter',
    rarity: 'uncommon',
    maxLevel: 5,
    desc: '+0.7% Skill DMG & +0.6% Status Res per Lv',
    lore: 'Violet glass fragment left behind wherever Malakor’s rift-anchors crack.',
    accentHex: '#A855F7',
    perLv: { skillDmg: 0.7, statusResist: 0.6 },
  },
  {
    id: 'rel_p_thalassa_pearl',
    continentId: 'water',
    act: 1,
    setId: 'set_abyssal_astrolabe',
    name: 'Black Bay Tide-Pearl',
    rarity: 'epic',
    maxLevel: 5,
    desc: '+0.9% ATK/DEF/HP per Lv',
    lore: 'Luminous black pearl born where Thalassa’s storm-song parted the eastern sea.',
    accentHex: '#D946EF',
    perLv: { atkPct: 0.9, defPct: 0.9, hpPct: 0.9 },
  },
  {
    id: 'rel_p_eclipse_monocle',
    continentId: 'water',
    act: 1,
    setId: 'set_abyssal_astrolabe',
    name: "Malakor's Fractured Mask",
    rarity: 'legendary',
    maxLevel: 5,
    desc: '+1.2% Skill DMG, +0.8% Crit Rate & +0.9% Status Res per Lv',
    lore: 'Half-shattered rift visor shed by Malakor before he fled eastward across the storm-wall.',
    accentHex: '#E879F9',
    perLv: { skillDmg: 1.2, critRate: 0.8, statusResist: 0.9 },
  },
  {
    id: 'rel_p_star_astrolabe',
    continentId: 'water',
    act: 1,
    setId: 'set_abyssal_astrolabe',
    name: 'Sovereign Pelagos Astrolabe',
    rarity: 'mythic',
    maxLevel: 5,
    desc: '+1.6% ATK/DEF/HP & +1.8% Skill DMG per Lv',
    lore: 'One of only two Pelagos Mythics: the celestial tide-wheel of the First Admirals, charting every star above the Great Portal.',
    accentHex: '#F43F5E',
    perLv: { atkPct: 1.6, defPct: 1.6, hpPct: 1.6, skillDmg: 1.8 },
  },

  // =====================================================================
  // ACT II: TERRAVORA RELIC VAULT (15 RELICS · 3 SETS · 2 MYTHICS)
  // =====================================================================
  {
    id: 'rel_t_ochre_badge',
    continentId: 'earth',
    act: 2,
    setId: 'set_terra_sandstone',
    name: 'Redrock Wayfarer Tag',
    rarity: 'common',
    maxLevel: 5,
    desc: '+0.8% Gold & +0.45% ATK per Lv',
    lore: 'Copper ferry pass carried across the Amberfin Strait into Sandstone Crossing.',
    accentHex: '#F59E0B',
    perLv: { goldPct: 0.8, atkPct: 0.45 },
  },
  {
    id: 'rel_t_canyon_rope',
    continentId: 'earth',
    act: 2,
    setId: 'set_terra_sandstone',
    name: 'Gorge Winch Grapple',
    rarity: 'common',
    maxLevel: 5,
    desc: '+0.55% Max HP per Lv',
    lore: 'Tempered steel hook used by canyon scouts spanning Stonevein Gorge.',
    accentHex: '#94A3B8',
    perLv: { hpPct: 0.55 },
  },
  {
    id: 'rel_t_amber_pick',
    continentId: 'earth',
    act: 2,
    setId: 'set_terra_sandstone',
    name: "Ironroot Miner's Pick",
    rarity: 'uncommon',
    maxLevel: 5,
    desc: '+0.6% ATK & +0.45% DEF per Lv',
    lore: 'Resin-wrapped prospecting pick hardened in terracotta kiln fires.',
    accentHex: '#EA580C',
    perLv: { atkPct: 0.6, defPct: 0.45 },
  },
  {
    id: 'rel_t_oasis_flask',
    continentId: 'earth',
    act: 2,
    setId: 'set_terra_sandstone',
    name: 'Mossforge Spring Vial',
    rarity: 'rare',
    maxLevel: 5,
    desc: '+0.75% Max HP & +0.35% Lifesteal per Lv',
    lore: 'Mineral water sealed from the moss-draped canyon springs below Iron Bastion.',
    accentHex: '#34D399',
    perLv: { hpPct: 0.75, lifesteal: 0.35 },
  },
  {
    id: 'rel_t_khepri_scarab',
    continentId: 'earth',
    act: 2,
    setId: 'set_terra_sandstone',
    name: 'Sun-Stone Scarab Seal',
    rarity: 'epic',
    maxLevel: 5,
    desc: '+0.65% Crit Rate & +1.1% Crit DMG per Lv',
    lore: 'Gilded solar talisman lifted from the inner chamber of the Great Sun-Stone Pyramid.',
    accentHex: '#FACC15',
    perLv: { critRate: 0.65, critDmg: 1.1 },
  },

  {
    id: 'rel_t_slag_bolt',
    continentId: 'earth',
    act: 2,
    setId: 'set_terra_ironbastion',
    name: 'Slaghammer Rivet',
    rarity: 'common',
    maxLevel: 5,
    desc: '+0.55% DEF per Lv',
    lore: 'Heavy furnace-cast rivet binding the outer ramparts of Iron Bastion.',
    accentHex: '#78716C',
    perLv: { defPct: 0.55 },
  },
  {
    id: 'rel_t_granite_tablet',
    continentId: 'earth',
    act: 2,
    setId: 'set_terra_ironbastion',
    name: 'Granite Spire Rune',
    rarity: 'uncommon',
    maxLevel: 5,
    desc: '+0.6% DEF & +0.55% Max HP per Lv',
    lore: 'Etched earth-ward slate guarding the quarry climbs of Granite Spire.',
    accentHex: '#A8A29E',
    perLv: { defPct: 0.6, hpPct: 0.55 },
  },
  {
    id: 'rel_t_jade_lens',
    continentId: 'earth',
    act: 2,
    setId: 'set_terra_ironbastion',
    name: 'Jade Aquifer Lens',
    rarity: 'rare',
    maxLevel: 5,
    desc: '+0.7% Skill DMG & +0.5% DEF Pen per Lv',
    lore: 'Crystalline green prism cut from the subterranean aquifers of Jade Fault Sanctum.',
    accentHex: '#10B981',
    perLv: { skillDmg: 0.7, defPen: 0.5 },
  },
  {
    id: 'rel_t_marshal_crest',
    continentId: 'earth',
    act: 2,
    setId: 'set_terra_ironbastion',
    name: 'Iron-Bastion Marshal Crest',
    rarity: 'legendary',
    maxLevel: 5,
    desc: '+0.95% DEF, +0.95% HP & +0.5% DMG Red per Lv',
    lore: 'Triple-ringed sigil claimed from the Royal Earth Palace after the Stone Marshal fell.',
    accentHex: '#FB923C',
    perLv: { defPct: 0.95, hpPct: 0.95, dmgRed: 0.5 },
  },
  {
    id: 'rel_t_sunforge_anvil',
    continentId: 'earth',
    act: 2,
    setId: 'set_terra_ironbastion',
    name: 'Core of the Obsidian Sunforge',
    rarity: 'mythic',
    maxLevel: 5,
    desc: '+1.35% ATK, +1.05% DEF & +0.65% DEF Pen per Lv',
    lore: 'Terravora Mythic: a blazing magma-stone core tempered inside Solkar’s Obsidian Sunforge.',
    accentHex: '#F43F5E',
    perLv: { atkPct: 1.35, defPct: 1.05, defPen: 0.65 },
  },

  {
    id: 'rel_t_basalt_chunk',
    continentId: 'earth',
    act: 2,
    setId: 'set_terra_splitmesa',
    name: 'Basalt Monolith Shard',
    rarity: 'common',
    maxLevel: 5,
    desc: '+0.55% Skill DMG per Lv',
    lore: 'Dense volcanic stone humming faintly above the seven magma pillars.',
    accentHex: '#64748B',
    perLv: { skillDmg: 0.55 },
  },
  {
    id: 'rel_t_tectonic_bell',
    continentId: 'earth',
    act: 2,
    setId: 'set_terra_splitmesa',
    name: 'Obsidian Pillar Chime',
    rarity: 'uncommon',
    maxLevel: 5,
    desc: '+0.65% Skill DMG & +0.7% Light Charge per Lv',
    lore: 'Resonant chime struck by the First Earth Wardens to steady continental faultlines.',
    accentHex: '#A78BFA',
    perLv: { skillDmg: 0.65, lightGain: 0.7 },
  },
  {
    id: 'rel_t_karyx_shard',
    continentId: 'earth',
    act: 2,
    setId: 'set_terra_splitmesa',
    name: 'Karyx Archon Lattice',
    rarity: 'epic',
    maxLevel: 5,
    desc: '+0.85% Skill DMG & +0.55% Crit Rate per Lv',
    lore: 'Geometric Void crystal torn from Jade-Fault Archon Karyx.',
    accentHex: '#C084FC',
    perLv: { skillDmg: 0.85, critRate: 0.55 },
  },
  {
    id: 'rel_t_obsidian_crown',
    continentId: 'earth',
    act: 2,
    setId: 'set_terra_splitmesa',
    name: "Titan's Cleaved Crown",
    rarity: 'legendary',
    maxLevel: 5,
    desc: '+1.05% ATK, +1.0% Crit DMG & +0.6% Status Res per Lv',
    lore: 'Split basalt circlet dropped atop the broken ridge of Split Mesa Crag.',
    accentHex: '#F59E0B',
    perLv: { atkPct: 1.05, critDmg: 1.0, statusResist: 0.6 },
  },
  {
    id: 'rel_t_bramok_heart',
    continentId: 'earth',
    act: 2,
    setId: 'set_terra_splitmesa',
    name: 'Tectonic Heart of Bramok',
    rarity: 'mythic',
    maxLevel: 5,
    desc: '+1.2% ATK/DEF/HP & +1.2% Skill DMG per Lv',
    lore: 'Terravora Mythic: the living continental heartstone freed when Harbinger Bramok was toppled.',
    accentHex: '#F43F5E',
    perLv: { atkPct: 1.2, defPct: 1.2, hpPct: 1.2, skillDmg: 1.2 },
  },
];

export const RELIC_BY_ID: Record<string, RelicDef> = Object.fromEntries(
  ALL_RELICS.map((r) => [r.id, r])
);

export function getRelicSetById(setId: string): RelicSetDef | undefined {
  return RELIC_SETS.find((s) => s.id === setId);
}

export function getRelicStatsAtLevel(
  relic: RelicDef,
  level: number
): Partial<Record<keyof RelicDef['perLv'], number>> {
  const clampedLv = Math.max(1, Math.min(relic.maxLevel, Math.floor(level)));
  const out: Partial<Record<keyof RelicDef['perLv'], number>> = {};
  (Object.entries(relic.perLv) as Array<[keyof RelicDef['perLv'], number | undefined]>).forEach(
    ([key, val]) => {
      if (typeof val === 'number' && val > 0) {
        out[key] = Number((val * clampedLv).toFixed(2));
      }
    }
  );
  return out;
}

const RARITY_PRIORITY: Record<RelicRarity, number> = {
  common: 1,
  uncommon: 2,
  rare: 3,
  epic: 4,
  legendary: 5,
  mythic: 6,
};

export function migrateLegacyCuriosToRelics(
  relics: Record<string, number> | undefined,
  legacyCurios: Record<string, number> | undefined
): Record<string, number> {
  const out: Record<string, number> = {};
  if (relics && typeof relics === 'object') {
    Object.entries(relics).forEach(([k, v]) => {
      if (RELIC_BY_ID[k] && typeof v === 'number' && Number.isFinite(v) && v > 0) {
        out[k] = Math.max(1, Math.min(RELIC_BY_ID[k].maxLevel, Math.floor(v)));
      }
    });
  }
  if (legacyCurios && typeof legacyCurios === 'object') {
    Object.entries(legacyCurios).forEach(([oldId, v]) => {
      const mapped = LEGACY_CURIO_TO_RELIC[oldId];
      if (mapped && RELIC_BY_ID[mapped] && typeof v === 'number' && Number.isFinite(v) && v > 0) {
        const clamped = Math.max(1, Math.min(RELIC_BY_ID[mapped].maxLevel, Math.floor(v)));
        out[mapped] = Math.max(out[mapped] ?? 0, clamped);
      }
    });
  }
  return out;
}

export interface NormalizedRelicLoadout {
  relics: Record<string, number>;
  equippedRelics: Array<string | null>;
  relicSlotLevels: number[];
  relicResonanceFloor: number;
  unlockedSlots: number;
  maxSlotLevel: number;
  resonanceLevel: number;
}

export function normalizeRelicLoadoutState(input: {
  relics?: Record<string, number>;
  relicCurios?: Record<string, number>;
  equippedRelics?: Array<string | null>;
  relicSlotLevels?: number[];
  relicResonanceFloor?: number;
  highestStage?: number;
  liberatedNodes?: string[];
  reclaimedContinents?: string[];
  terravoraUnlocked?: boolean;
  level?: number;
  rankIndex?: number;
}): NormalizedRelicLoadout {
  const relics = migrateLegacyCuriosToRelics(input.relics, input.relicCurios);
  const unlockedSlots = getUnlockedRelicSlotCount(input);
  const maxSlotLevel = getMaxRelicSlotLevel(input);

  const hasSavedSlotsArray = Array.isArray(input.equippedRelics);
  const hasSavedSlotLevels = Array.isArray(input.relicSlotLevels);

  // Sanitize equippedRelics (length 5, unique valid owned IDs)
  const equippedRelics: Array<string | null> = Array(MAX_RELIC_LOADOUT_SLOTS).fill(null);
  const seen = new Set<string>();
  if (hasSavedSlotsArray) {
    for (let i = 0; i < MAX_RELIC_LOADOUT_SLOTS; i++) {
      const rawId = input.equippedRelics![i];
      if (
        typeof rawId === 'string' &&
        RELIC_BY_ID[rawId] &&
        (relics[rawId] ?? 0) > 0 &&
        !seen.has(rawId)
      ) {
        equippedRelics[i] = rawId;
        seen.add(rawId);
      }
    }
  } else {
    // Legacy save migration: auto-slot top owned relics into available active slots
    const ownedSorted = Object.keys(relics)
      .filter((id) => (relics[id] ?? 0) > 0 && Boolean(RELIC_BY_ID[id]))
      .sort((a, b) => {
        const ra = RARITY_PRIORITY[RELIC_BY_ID[a].rarity];
        const rb = RARITY_PRIORITY[RELIC_BY_ID[b].rarity];
        if (rb !== ra) return rb - ra;
        return (relics[b] ?? 0) - (relics[a] ?? 0);
      });
    for (let i = 0; i < Math.min(unlockedSlots, ownedSorted.length); i++) {
      equippedRelics[i] = ownedSorted[i];
      seen.add(ownedSorted[i]);
    }
  }

  // Sanitize relicSlotLevels (length 5, clamped 1..maxSlotLevel)
  const relicSlotLevels = Array.from({ length: MAX_RELIC_LOADOUT_SLOTS }, (_, i) => {
    if (hasSavedSlotLevels && typeof input.relicSlotLevels![i] === 'number') {
      return Math.max(1, Math.min(maxSlotLevel, Math.floor(input.relicSlotLevels![i])));
    }
    // Legacy migration: derive initial slot levels from highest previously owned relic levels
    const eqId = equippedRelics[i];
    if (eqId && relics[eqId]) {
      return Math.max(1, Math.min(maxSlotLevel, relics[eqId]));
    }
    return 1;
  });

  const activeSlotLevels =
    unlockedSlots > 0 ? relicSlotLevels.slice(0, unlockedSlots) : [1];
  const minUnlockedSlotLv = Math.min(...activeSlotLevels);
  const savedFloor =
    typeof input.relicResonanceFloor === 'number' && Number.isFinite(input.relicResonanceFloor)
      ? Math.max(1, Math.min(MAX_RELIC_SLOT_LEVEL, Math.floor(input.relicResonanceFloor)))
      : 1;
  const resonanceLevel = Math.max(savedFloor, minUnlockedSlotLv);

  return {
    relics,
    equippedRelics,
    relicSlotLevels,
    relicResonanceFloor: resonanceLevel,
    unlockedSlots,
    maxSlotLevel,
    resonanceLevel,
  };
}

export function getSetUnlockProgress(
  setDef: RelicSetDef,
  relics: Record<string, number> | undefined,
  equippedIds?: Set<string>
): {
  members: RelicDef[];
  unlockedCount: number;
  equippedCount: number;
  activeTiers: RelicSetBonusTier[];
} {
  const members = ALL_RELICS.filter((r) => r.setId === setDef.id);
  const unlockedCount = members.filter((r) => (relics?.[r.id] ?? 0) > 0).length;
  const countForSet = equippedIds
    ? members.filter((r) => equippedIds.has(r.id)).length
    : unlockedCount;
  const matched = setDef.tiers.filter((t) => countForSet >= t.requiredCount);
  // Higher set tier replaces lower tier (prevents double-stacking 3/5 + 5/5)
  const highestTier = matched.length > 0 ? [matched[matched.length - 1]] : [];
  return {
    members,
    unlockedCount,
    equippedCount: equippedIds ? countForSet : 0,
    activeTiers: highestTier,
  };
}

export function computeRelicAndSetBonuses(
  relics: Record<string, number> | undefined,
  loadout?: {
    equippedRelics?: Array<string | null>;
    relicSlotLevels?: number[];
    relicResonanceFloor?: number;
    unlockedSlots?: number;
    maxSlotLevel?: number;
  }
) {
  let atkPct = 0;
  let defPct = 0;
  let hpPct = 0;
  let critRate = 0;
  let critDmg = 0;
  let skillDmg = 0;
  let goldPct = 0;
  let expPct = 0;
  let defPen = 0;
  let dmgRed = 0;
  let lifesteal = 0;
  let statusResist = 0;
  let lightGain = 0;
  let unlockedRelics = 0;
  let equippedCount = 0;
  let passiveCount = 0;
  let activeSetBonuses = 0;

  const unlockedSlots = Math.max(0, Math.min(MAX_RELIC_LOADOUT_SLOTS, loadout?.unlockedSlots ?? 3));
  const maxSlotLevel = loadout?.maxSlotLevel ?? MAX_RELIC_SLOT_LEVEL;
  const slotLevels = Array.from({ length: MAX_RELIC_LOADOUT_SLOTS }, (_, i) =>
    Math.max(1, Math.min(maxSlotLevel, Math.floor(loadout?.relicSlotLevels?.[i] ?? 1)))
  );
  const activeSlotLevels = unlockedSlots > 0 ? slotLevels.slice(0, unlockedSlots) : [1];
  const resonanceLevel = Math.max(
    1,
    Math.min(
      MAX_RELIC_SLOT_LEVEL,
      Math.max(loadout?.relicResonanceFloor ?? 1, Math.min(...activeSlotLevels))
    )
  );

  // Map equipped relic ID -> active slot level (within unlockedSlots)
  const equippedSlotLevelById = new Map<string, number>();
  const equippedArr = loadout?.equippedRelics ?? [];
  for (let i = 0; i < unlockedSlots; i++) {
    const id = equippedArr[i];
    if (id && RELIC_BY_ID[id] && (relics?.[id] ?? 0) > 0 && !equippedSlotLevelById.has(id)) {
      equippedSlotLevelById.set(id, slotLevels[i]);
    }
  }
  const equippedIdSet = new Set(equippedSlotLevelById.keys());

  const addStats = (s: RelicStatFields, mult = 1) => {
    atkPct += (s.atkPct ?? 0) * mult;
    defPct += (s.defPct ?? 0) * mult;
    hpPct += (s.hpPct ?? 0) * mult;
    critRate += (s.critRate ?? 0) * mult;
    critDmg += (s.critDmg ?? 0) * mult;
    skillDmg += (s.skillDmg ?? 0) * mult;
    goldPct += (s.goldPct ?? 0) * mult;
    expPct += (s.expPct ?? 0) * mult;
    defPen += (s.defPen ?? 0) * mult;
    dmgRed += (s.dmgRed ?? 0) * mult;
    lifesteal += (s.lifesteal ?? 0) * mult;
    statusResist += (s.statusResist ?? 0) * mult;
    lightGain += (s.lightGain ?? 0) * mult;
  };

  if (relics) {
    for (const rel of ALL_RELICS) {
      const owned = (relics[rel.id] ?? 0) > 0;
      if (!owned) continue;
      unlockedRelics += 1;

      const eqSlotLv = equippedSlotLevelById.get(rel.id);
      if (eqSlotLv !== undefined) {
        // Active Loadout Slot: 100% power at the slot's level
        equippedCount += 1;
        addStats(rel.perLv, eqSlotLv);
      } else {
        // Unequipped collection relic: 20% passive power at global Resonance Level
        passiveCount += 1;
        addStats(rel.perLv, resonanceLevel * RELIC_PASSIVE_COLLECTION_MULT);
      }
    }

    // Only relics placed in Active Loadout Slots count toward active Set Bonuses
    for (const setDef of RELIC_SETS) {
      const { activeTiers } = getSetUnlockProgress(setDef, relics, equippedIdSet);
      for (const tier of activeTiers) {
        activeSetBonuses += 1;
        addStats(tier.stats, 1);
      }
    }
  }

  return {
    atkPct: Math.round(atkPct * 10) / 10,
    defPct: Math.round(defPct * 10) / 10,
    hpPct: Math.round(hpPct * 10) / 10,
    critRate: Math.round(critRate * 10) / 10,
    critDmg: Math.round(critDmg * 10) / 10,
    skillDmg: Math.round(skillDmg * 10) / 10,
    goldPct: Math.round(goldPct * 10) / 10,
    expPct: Math.round(expPct * 10) / 10,
    defPen: Math.round(defPen * 10) / 10,
    dmgRed: Math.round(dmgRed * 10) / 10,
    lifesteal: Math.round(lifesteal * 10) / 10,
    statusResist: Math.round(statusResist * 10) / 10,
    lightGain: Math.round(lightGain * 10) / 10,
    unlockedRelics,
    equippedCount,
    passiveCount,
    resonanceLevel,
    unlockedSlots,
    maxSlotLevel,
    activeSetBonuses,
  };
}

export function rollRelicGachaRarity(
  pityRare: number,
  pityEpic: number,
  pityMythic: number
): RelicRarity {
  if (pityMythic + 1 >= RELIC_PITY_MYTHIC) return 'mythic';
  if (pityEpic + 1 >= RELIC_PITY_EPIC) {
    // 96% Epic, 3.5% Legendary, 0.5% Mythic on 100-pull Epic+ guarantee
    const r = Math.random() * 100;
    if (r < 0.5) return 'mythic';
    if (r < 4.0) return 'legendary';
    return 'epic';
  }
  if (pityRare + 1 >= RELIC_PITY_RARE) {
    const r = Math.random() * 100;
    if (r < 1.2) return 'mythic';
    if (r < 7.0) return 'legendary';
    if (r < 28.0) return 'epic';
    return 'rare';
  }
  const roll = Math.random() * 100;
  let acc = RELIC_GACHA_RATES.mythic;
  if (roll < acc) return 'mythic';
  acc += RELIC_GACHA_RATES.legendary;
  if (roll < acc) return 'legendary';
  acc += RELIC_GACHA_RATES.epic;
  if (roll < acc) return 'epic';
  acc += RELIC_GACHA_RATES.rare;
  if (roll < acc) return 'rare';
  acc += RELIC_GACHA_RATES.uncommon;
  if (roll < acc) return 'uncommon';
  return 'common';
}
