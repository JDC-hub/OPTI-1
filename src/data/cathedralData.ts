import {
  EnemyArchetype,
  EnemyTier,
  EquipSlot,
  GearItem,
  HeroClassId,
  Rarity,
  SkillElement,
  StageDef,
} from '../types/game';
import { createGearItem, rollLootFromTable } from './gameData';

export const CATHEDRAL_TOTAL_FLOORS = 100;
export const CATHEDRAL_KEY_MAX = 12;
export const CATHEDRAL_KEY_REGEN_MS = 20 * 60 * 1000; // 1 Key every 20 mins (72/day)

export interface CathedralWingDef {
  wingIndex: number;
  name: string;
  subtitle: string;
  floorMin: number;
  floorMax: number;
  element: SkillElement | 'Chaos';
  regularName: string;
  regularArchetype: EnemyArchetype;
  eliteName: string;
  eliteArchetype: EnemyArchetype;
  minibossName: string;
  minibossArchetype: EnemyArchetype;
  bossName: string;
  bossArchetype: EnemyArchetype;
  palette: {
    skyTop: string;
    skyMid: string;
    archDark: string;
    stainedGlass: string;
    candleGlow: string;
  };
}

export const CATHEDRAL_WINGS: CathedralWingDef[] = [
  {
    wingIndex: 1,
    name: 'Sunken Narthex',
    subtitle: 'Floors 1 – 10',
    floorMin: 1,
    floorMax: 10,
    element: 'Shadow',
    regularName: 'Bell-Crypt Acolyte',
    regularArchetype: 'acolyte',
    eliteName: 'Rotten Pikebearer',
    eliteArchetype: 'thrall',
    minibossName: 'Choir Master',
    minibossArchetype: 'cantor',
    bossName: 'The Inquisitor',
    bossArchetype: 'pontiff',
    palette: {
      skyTop: '#08111f',
      skyMid: '#0f243e',
      archDark: '#162842',
      stainedGlass: '#38bdf8',
      candleGlow: '#f59e0b',
    },
  },
  {
    wingIndex: 2,
    name: 'Candle-Crypts',
    subtitle: 'Floors 11 – 20',
    floorMin: 11,
    floorMax: 20,
    element: 'Blight',
    regularName: 'Bell-Crypt Acolyte',
    regularArchetype: 'acolyte',
    eliteName: 'Rotten Pikebearer',
    eliteArchetype: 'thrall',
    minibossName: 'Choir Master',
    minibossArchetype: 'cantor',
    bossName: 'The Inquisitor',
    bossArchetype: 'pontiff',
    palette: {
      skyTop: '#07141d',
      skyMid: '#12293d',
      archDark: '#182b3a',
      stainedGlass: '#2dd4bf',
      candleGlow: '#fbbf24',
    },
  },
  {
    wingIndex: 3,
    name: 'Drowned Baptistery',
    subtitle: 'Floors 21 – 30',
    floorMin: 21,
    floorMax: 30,
    element: 'Void',
    regularName: 'Fjord Hollow-Shade',
    regularArchetype: 'thrall',
    eliteName: 'Frostveil Spellblade',
    eliteArchetype: 'rime',
    minibossName: 'Choir Master',
    minibossArchetype: 'cantor',
    bossName: 'The Inquisitor',
    bossArchetype: 'pontiff',
    palette: {
      skyTop: '#091124',
      skyMid: '#13274d',
      archDark: '#1b2b4e',
      stainedGlass: '#60a5fa',
      candleGlow: '#7dd3fc',
    },
  },
  {
    wingIndex: 4,
    name: 'Choir of Ashes',
    subtitle: 'Floors 31 – 40',
    floorMin: 31,
    floorMax: 40,
    element: 'Ash',
    regularName: 'Cliffside Ash-Raider',
    regularArchetype: 'corsair',
    eliteName: 'Cinder-Hymn Cantor',
    eliteArchetype: 'cantor',
    minibossName: 'Choir Master',
    minibossArchetype: 'cantor',
    bossName: 'The Inquisitor',
    bossArchetype: 'pontiff',
    palette: {
      skyTop: '#160d1c',
      skyMid: '#2c1733',
      archDark: '#261b2f',
      stainedGlass: '#fb7185',
      candleGlow: '#f97316',
    },
  },
  {
    wingIndex: 5,
    name: 'Ossuary Cloister',
    subtitle: 'Floors 41 – 50',
    floorMin: 41,
    floorMax: 50,
    element: 'Shadow',
    regularName: 'Fordland Marauder',
    regularArchetype: 'siege',
    eliteName: 'Cenotaph Knight',
    eliteArchetype: 'cenotaph',
    minibossName: 'Choir Master',
    minibossArchetype: 'cantor',
    bossName: 'The Inquisitor',
    bossArchetype: 'pontiff',
    palette: {
      skyTop: '#0d0d1f',
      skyMid: '#1b1b3a',
      archDark: '#222142',
      stainedGlass: '#a855f7',
      candleGlow: '#fde047',
    },
  },
  {
    wingIndex: 6,
    name: 'Shattered Nave',
    subtitle: 'Floors 51 – 60',
    floorMin: 51,
    floorMax: 60,
    element: 'Shadow',
    regularName: 'Fjord Hollow-Shade',
    regularArchetype: 'thrall',
    eliteName: 'Cinder-Hymn Cantor',
    eliteArchetype: 'cantor',
    minibossName: 'Vault Exarch',
    minibossArchetype: 'pontiff',
    bossName: 'Fallen Pontiff',
    bossArchetype: 'pontiff',
    palette: {
      skyTop: '#0b1024',
      skyMid: '#1a2045',
      archDark: '#1f2348',
      stainedGlass: '#c084fc',
      candleGlow: '#fcd34d',
    },
  },
  {
    wingIndex: 7,
    name: 'Bell-Spire Abyss',
    subtitle: 'Floors 61 – 70',
    floorMin: 61,
    floorMax: 70,
    element: 'Void',
    regularName: 'Frostveil Sentry',
    regularArchetype: 'rime',
    eliteName: 'Cenotaph Knight',
    eliteArchetype: 'cenotaph',
    minibossName: 'Vault Exarch',
    minibossArchetype: 'pontiff',
    bossName: 'Fallen Pontiff',
    bossArchetype: 'pontiff',
    palette: {
      skyTop: '#081229',
      skyMid: '#10254a',
      archDark: '#152a50',
      stainedGlass: '#38bdf8',
      candleGlow: '#a78bfa',
    },
  },
  {
    wingIndex: 8,
    name: 'Bell-Ringer Sanctum',
    subtitle: 'Floors 71 – 80',
    floorMin: 71,
    floorMax: 80,
    element: 'Void',
    regularName: 'Abyssal Cantor',
    regularArchetype: 'cantor',
    eliteName: 'Cenotaph Knight',
    eliteArchetype: 'cenotaph',
    minibossName: 'Vault Exarch',
    minibossArchetype: 'pontiff',
    bossName: 'Fallen Pontiff',
    bossArchetype: 'pontiff',
    palette: {
      skyTop: '#0b0e26',
      skyMid: '#1c184a',
      archDark: '#231d54',
      stainedGlass: '#818cf8',
      candleGlow: '#38bdf8',
    },
  },
  {
    wingIndex: 9,
    name: 'Reliquary Vaults',
    subtitle: 'Floors 81 – 90',
    floorMin: 81,
    floorMax: 90,
    element: 'Chaos',
    regularName: 'Abyssal Cantor',
    regularArchetype: 'cantor',
    eliteName: 'Cinder-Hymn Cantor',
    eliteArchetype: 'cantor',
    minibossName: 'Vault Exarch',
    minibossArchetype: 'pontiff',
    bossName: 'Fallen Pontiff',
    bossArchetype: 'pontiff',
    palette: {
      skyTop: '#160921',
      skyMid: '#2a123d',
      archDark: '#2d1542',
      stainedGlass: '#f43f5e',
      candleGlow: '#fb923c',
    },
  },
  {
    wingIndex: 10,
    name: 'Throne of the Fallen Pontiff',
    subtitle: 'Floors 91 – 100',
    floorMin: 91,
    floorMax: 100,
    element: 'Chaos',
    regularName: 'Abyssal Cantor',
    regularArchetype: 'cantor',
    eliteName: 'Cenotaph Knight',
    eliteArchetype: 'cenotaph',
    minibossName: 'Vault Exarch',
    minibossArchetype: 'pontiff',
    bossName: 'Fallen Pontiff',
    bossArchetype: 'pontiff',
    palette: {
      skyTop: '#140618',
      skyMid: '#310b36',
      archDark: '#2a0f33',
      stainedGlass: '#fb7185',
      candleGlow: '#facc15',
    },
  },
];

export type CathedralOrbKind =
  | 'ore'
  | 'refinedOre'
  | 'astralOre'
  | 'gold'
  | 'shards'
  | 'essence'
  | 'seals'
  | 'gear';

export interface CathedralOrbReward {
  kind: CathedralOrbKind;
  count: number;
  label: string;
  rarityHint: Rarity;
}

export interface CathedralFloorDef {
  floor: number;
  wing: CathedralWingDef;
  enemyLevel: number;
  recommendedCp: number;
  aheadPercent: number;
  isBossFloor: boolean;
  isMiniBossFloor: boolean;
  bossName: string;
  enemyName: string;
  eliteName: string;
  minibossName: string;
  enemyHp: number;
  enemyAtk: number;
  oreReward: number;
  refinedOreReward: number;
  astralOreReward: number;
  goldReward: number;
  expReward: number;
  shardReward: number;
  essenceReward: number;
  sealReward: number;
  spiritDewReward: number;
  soulFruitReward: number;
  gearDropChance: number;
  legendaryChance: number;
  displayOrbs: CathedralOrbReward[];
}

export interface CathedralGoalDef {
  floor: number;
  title: string;
  gold: number;
  ore: number;
  refinedOre: number;
  astralOre: number;
  shards: number;
  essence: number;
  seals: number;
  spiritDew: number;
  soulFruit: number;
  guaranteedGearRarity?: Rarity;
  guaranteedGearTier?: number;
}

export function getCathedralWing(floor: number): CathedralWingDef {
  const clamped = Math.max(1, Math.min(CATHEDRAL_TOTAL_FLOORS, floor));
  return CATHEDRAL_WINGS[Math.floor((clamped - 1) / 10)];
}

export function regenCathedralKeys(
  currentKeys: number | undefined,
  lastKeyAt: number | undefined,
  now = Date.now()
): { keys: number; lastKeyAt: number; nextKeyInMs: number } {
  const keys = Math.max(0, Math.min(CATHEDRAL_KEY_MAX, currentKeys ?? CATHEDRAL_KEY_MAX));
  const anchor = lastKeyAt ?? now;
  if (keys >= CATHEDRAL_KEY_MAX) {
    return { keys: CATHEDRAL_KEY_MAX, lastKeyAt: now, nextKeyInMs: 0 };
  }
  const elapsed = Math.max(0, now - anchor);
  const gained = Math.floor(elapsed / CATHEDRAL_KEY_REGEN_MS);
  if (gained <= 0) {
    return {
      keys,
      lastKeyAt: anchor,
      nextKeyInMs: Math.max(0, CATHEDRAL_KEY_REGEN_MS - elapsed),
    };
  }
  const nextKeys = Math.min(CATHEDRAL_KEY_MAX, keys + gained);
  const remainder = elapsed % CATHEDRAL_KEY_REGEN_MS;
  return {
    keys: nextKeys,
    lastKeyAt: nextKeys >= CATHEDRAL_KEY_MAX ? now : now - remainder,
    nextKeyInMs: nextKeys >= CATHEDRAL_KEY_MAX ? 0 : Math.max(0, CATHEDRAL_KEY_REGEN_MS - remainder),
  };
}

export function getCathedralFloorDef(floorNum: number): CathedralFloorDef {
  const floor = Math.max(1, Math.min(CATHEDRAL_TOTAL_FLOORS, Math.floor(floorNum)));
  const wing = getCathedralWing(floor);
  const isBossFloor = floor % 10 === 0;
  const isMiniBossFloor = !isBossFloor && floor % 5 === 0;

  // Smoothly maps F1–80 across Lv. 12 -> Lv. 30, rising up to Lv. 35 on F81–100
  const enemyLevel =
    floor <= 80
      ? Math.round(12 + ((floor - 1) / 79) * 18)
      : Math.round(30 + ((floor - 80) / 20) * 5);

  // Power ramps smoothly from 320 (F1) -> ~3,000 (F20) -> ~12,200 (F50) -> ~26,500 (F80) -> 40,000 (F100)
  const p = (floor - 1) / 99;
  const recommendedCp = Math.round(320 + 4800 * p + 34880 * Math.pow(p, 1.85));

  const enemyHp = Math.round(
    recommendedCp * (0.38 + p * 0.2) * (isBossFloor ? 1.06 : isMiniBossFloor ? 1.02 : 1)
  );
  const enemyAtk = Math.round(
    recommendedCp * (0.049 + p * 0.02) * (isBossFloor ? 1.04 : 1)
  );

  const oreReward = Math.max(2, Math.round(2 + floor * 0.18 + (isBossFloor ? 5 : isMiniBossFloor ? 2 : 0)));
  const refinedOreReward =
    floor >= 15
      ? Math.max(1, Math.round((floor - 10) / 16) + (isBossFloor ? 2 : 0))
      : isBossFloor
      ? 1
      : 0;
  const astralOreReward =
    floor >= 50
      ? Math.max(1, Math.round((floor - 45) / 14) + (isBossFloor ? 2 : 0))
      : 0;
  const goldReward = Math.round(28 + floor * 7.2 + (isBossFloor ? 120 : isMiniBossFloor ? 45 : 0));
  const expReward = Math.round(40 + floor * 11.5 + (isBossFloor ? 180 : isMiniBossFloor ? 70 : 0));
  const shardReward = isBossFloor ? 6 + Math.floor(floor / 20) : isMiniBossFloor ? 3 : 1;
  const essenceReward = Math.max(1, Math.round(1 + floor / 14 + (isBossFloor ? 4 : 0)));
  const sealReward = isBossFloor ? (floor >= 80 ? 2 : 1) : 0;
  const spiritDewReward =
    floor >= 21
      ? Math.max(1, Math.round(1 + (floor - 18) / 22) + (isBossFloor ? 2 : isMiniBossFloor ? 1 : 0))
      : 0;
  const soulFruitReward =
    floor >= 30 && isBossFloor ? (floor >= 70 ? 2 : 1) : floor >= 45 && isMiniBossFloor ? 1 : 0;

  const gearDropChance = isBossFloor ? 1.0 : isMiniBossFloor ? 0.85 : Math.min(0.68, 0.34 + floor * 0.003);
  const legendaryChance = floor >= 80 && isBossFloor ? 0.08 : 0;

  const aheadPercent = Math.min(99, Math.round(12 + (floor / 100) * 87));

  const displayOrbs: CathedralOrbReward[] = [
    {
      kind: 'ore',
      count: oreReward,
      label: 'Forging Ore',
      rarityHint: 'common',
    },
    astralOreReward > 0
      ? {
          kind: 'astralOre',
          count: astralOreReward,
          label: 'Astral Ore',
          rarityHint: 'legendary',
        }
      : refinedOreReward > 0
      ? {
          kind: 'refinedOre',
          count: refinedOreReward,
          label: 'Refined Ore',
          rarityHint: 'epic',
        }
      : {
          kind: 'essence',
          count: essenceReward,
          label: 'Skill Essence',
          rarityHint: 'rare',
        },
    isBossFloor
      ? {
          kind: 'gear',
          count: 1,
          label: floor >= 80 ? 'Epic/Leg Gear' : floor > 20 ? 'Chapter 1 Gear' : 'Relic Cache',
          rarityHint: floor >= 80 ? 'legendary' : floor > 20 ? 'epic' : 'rare',
        }
      : {
          kind: 'gold',
          count: goldReward,
          label: 'Gold Coins',
          rarityHint: 'uncommon',
        },
  ];

  return {
    floor,
    wing,
    enemyLevel,
    recommendedCp,
    aheadPercent,
    isBossFloor,
    isMiniBossFloor,
    bossName: isBossFloor ? wing.bossName : wing.minibossName,
    enemyName: wing.regularName,
    eliteName: wing.eliteName,
    minibossName: wing.minibossName,
    enemyHp,
    enemyAtk,
    oreReward,
    refinedOreReward,
    astralOreReward,
    goldReward,
    expReward,
    shardReward,
    essenceReward,
    sealReward,
    spiritDewReward,
    soulFruitReward,
    gearDropChance,
    legendaryChance,
    displayOrbs,
  };
}

export function createCathedralStageDef(floorNum: number): StageDef {
  const f = getCathedralFloorDef(floorNum);
  const wavePreset: StageDef['wavePreset'] = f.isBossFloor
    ? 'city_end'
    : f.isMiniBossFloor
    ? 'settlement_end'
    : 'standard';

  const bossTier: EnemyTier =
    f.isBossFloor
      ? f.floor >= 50
        ? 'boss'
        : 'miniboss'
      : 'miniboss';

  return {
    id: 1000 + f.floor,
    code: `F${f.floor}`,
    name: f.wing.name,
    actLabel: 'Glass-Tide Cathedral',
    chapterTitle: `Floor ${f.floor}`,
    levelInChapter: ((f.floor - 1) % 10) + 1,
    chapterTotalLevels: 10,
    chapterKind: f.isBossFloor ? 'city' : 'settlement',
    wavePreset,
    continentId: 'water',
    locationId: 'glass_tide_cathedral',
    biome: 'shrine',
    element: f.wing.element,
    enemyLevel: f.enemyLevel,
    allowExceedActCap: f.floor > 80,
    recommendedCp: f.recommendedCp,
    enemyName: f.enemyName,
    enemyElement: f.wing.element,
    enemyArchetype: f.wing.regularArchetype,
    eliteName: f.eliteName,
    eliteElement: f.wing.element,
    eliteArchetype: f.wing.eliteArchetype,
    minibossName: f.minibossName,
    minibossElement: f.wing.element,
    minibossArchetype: f.wing.minibossArchetype,
    bossName: f.bossName,
    bossElement: f.wing.element,
    bossTier,
    bossArchetype: f.isBossFloor ? f.wing.bossArchetype : f.wing.minibossArchetype,
    isGeneralBoss: f.isBossFloor && f.floor >= 50,
    enemyHp: f.enemyHp,
    enemyAtk: f.enemyAtk,
    goldReward: f.goldReward,
    expReward: f.expReward,
    shardReward: f.shardReward,
    cathedralFloor: f.floor,
  };
}

export function rollCathedralGear(
  floorNum: number,
  heroClass: HeroClassId,
  isAutoClear = false,
  allowT1 = true
): GearItem | null {
  const f = getCathedralFloorDef(floorNum);
  const effectiveChance = isAutoClear ? Math.min(0.85, f.gearDropChance * 0.72) : f.gearDropChance;
  if (Math.random() > effectiveChance) return null;

  const slots: EquipSlot[] = ['weapon', 'offhand', 'helm', 'armor', 'boots'];
  const slot = slots[Math.floor(Math.random() * slots.length)];

  // Floors 1-20 (or any Cathedral run while still in the Prologue): T0 gear only (Lv.1-15)
  if (f.floor <= 20 || !allowT1) {
    const t0TargetLv = Math.min(15, Math.max(1, 2 + Math.floor(f.floor * 0.65)));
    if (f.floor >= 20 && !isAutoClear && Math.random() < 0.45) {
      return createGearItem(slot, 'rare', 1, heroClass, 0, t0TargetLv);
    }
    return rollLootFromTable(['common', 'uncommon'], slot, 1, heroClass, 0, t0TargetLv);
  }

  // Floors 21-100: T1 active gear (Rare/Epic Lv.12-28); Legendary (Lv.30 MAX) only on high boss floors (80/90/100) manual runs
  if (f.legendaryChance > 0 && !isAutoClear && Math.random() < f.legendaryChance) {
    return createGearItem(slot, 'legendary', 1, heroClass, 1, 30);
  }

  const t1TargetLv = Math.min(28, Math.max(12, 12 + Math.floor((f.floor - 20) * 0.22)));
  const table: Rarity[] =
    f.floor >= 55 ? ['rare', 'epic'] : ['rare', 'rare', 'epic'];
  return rollLootFromTable(table, slot, 1, heroClass, 1, t1TargetLv);
}

export const CATHEDRAL_GOALS: CathedralGoalDef[] = Array.from({ length: 20 }, (_, i) => {
  const floor = (i + 1) * 5;
  const wing = getCathedralWing(floor);
  const isMilestone25 = floor % 25 === 0;
  return {
    floor,
    title:
      floor === 100
        ? 'Slay the Fallen Pontiff (F100)'
        : floor === 50
        ? 'Purge The Inquisitor (F50)'
        : `Clear Cathedral Floor ${floor} · ${wing.name}`,
    gold: Math.round(120 + floor * 18),
    ore: Math.round(6 + floor * 0.4),
    refinedOre: floor >= 15 ? Math.round(1 + floor / 15) : 1,
    astralOre: floor >= 50 ? Math.round(2 + (floor - 45) / 10) : 0,
    shards: isMilestone25 ? 14 : 6,
    essence: Math.round(4 + floor / 8),
    seals: floor % 20 === 0 ? 2 : 1,
    spiritDew: floor >= 25 ? Math.round(2 + floor / 15) : 0,
    soulFruit: floor >= 30 && floor % 20 === 0 ? 2 : floor >= 25 ? 1 : 0,
    guaranteedGearRarity:
      floor === 100 || floor === 50
        ? 'legendary'
        : floor === 20
        ? 'rare'
        : floor === 75 || floor === 35
        ? 'epic'
        : undefined,
    guaranteedGearTier: floor >= 35 ? 1 : floor === 20 ? 0 : undefined,
  };
});
