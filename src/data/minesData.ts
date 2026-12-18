import { ResourceKind } from '../components/ResourceArt';

export const MINES_TOTAL_SUBFLOORS = 100;

export interface MinesStratumDef {
  stratumIndex: number;
  name: string;
  subtitle: string;
  subFloorMin: number;
  subFloorMax: number;
  palette: {
    shaftTop: string;
    shaftMid: string;
    rockDark: string;
    veinGlow: string;
    lanternGlow: string;
  };
}

export const MINES_STRATA: MinesStratumDef[] = [
  {
    stratumIndex: 1,
    name: 'Timber Drift',
    subtitle: 'Sub-1 – Sub-10',
    subFloorMin: 1,
    subFloorMax: 10,
    palette: {
      shaftTop: '#16110d',
      shaftMid: '#261b12',
      rockDark: '#362619',
      veinGlow: '#f59e0b',
      lanternGlow: '#fcd34d',
    },
  },
  {
    stratumIndex: 2,
    name: 'Ochre Gallery',
    subtitle: 'Sub-11 – Sub-20',
    subFloorMin: 11,
    subFloorMax: 20,
    palette: {
      shaftTop: '#18100c',
      shaftMid: '#2e1d13',
      rockDark: '#3f271a',
      veinGlow: '#fb923c',
      lanternGlow: '#fde68a',
    },
  },
  {
    stratumIndex: 3,
    name: 'Amber Seam',
    subtitle: 'Sub-21 – Sub-30',
    subFloorMin: 21,
    subFloorMax: 30,
    palette: {
      shaftTop: '#1b1409',
      shaftMid: '#31230f',
      rockDark: '#423015',
      veinGlow: '#fbbf24',
      lanternGlow: '#fef08a',
    },
  },
  {
    stratumIndex: 4,
    name: 'Jade Aquifer',
    subtitle: 'Sub-31 – Sub-40',
    subFloorMin: 31,
    subFloorMax: 40,
    palette: {
      shaftTop: '#0b1815',
      shaftMid: '#122923',
      rockDark: '#19362e',
      veinGlow: '#34d399',
      lanternGlow: '#6ee7b7',
    },
  },
  {
    stratumIndex: 5,
    name: 'Basalt Pillar-Hall',
    subtitle: 'Sub-41 – Sub-50',
    subFloorMin: 41,
    subFloorMax: 50,
    palette: {
      shaftTop: '#131217',
      shaftMid: '#22202a',
      rockDark: '#2f2c3a',
      veinGlow: '#a78bfa',
      lanternGlow: '#f59e0b',
    },
  },
  {
    stratumIndex: 6,
    name: 'Ironroot Fault',
    subtitle: 'Sub-51 – Sub-60',
    subFloorMin: 51,
    subFloorMax: 60,
    palette: {
      shaftTop: '#171112',
      shaftMid: '#2a1c1f',
      rockDark: '#3b262a',
      veinGlow: '#f97316',
      lanternGlow: '#fdba74',
    },
  },
  {
    stratumIndex: 7,
    name: 'Obsidian Rift',
    subtitle: 'Sub-61 – Sub-70',
    subFloorMin: 61,
    subFloorMax: 70,
    palette: {
      shaftTop: '#0e0c16',
      shaftMid: '#1c172b',
      rockDark: '#29213f',
      veinGlow: '#c084fc',
      lanternGlow: '#e9d5ff',
    },
  },
  {
    stratumIndex: 8,
    name: 'Sun-Iron Foundry',
    subtitle: 'Sub-71 – Sub-80',
    subFloorMin: 71,
    subFloorMax: 80,
    palette: {
      shaftTop: '#1c1009',
      shaftMid: '#361d10',
      rockDark: '#4a2614',
      veinGlow: '#facc15',
      lanternGlow: '#fef08a',
    },
  },
  {
    stratumIndex: 9,
    name: 'Tectonic Crucible',
    subtitle: 'Sub-81 – Sub-90',
    subFloorMin: 81,
    subFloorMax: 90,
    palette: {
      shaftTop: '#1e0c0d',
      shaftMid: '#391316',
      rockDark: '#4d191e',
      veinGlow: '#fb7185',
      lanternGlow: '#fda4af',
    },
  },
  {
    stratumIndex: 10,
    name: 'Magma Core Vault',
    subtitle: 'Sub-91 – Sub-100',
    subFloorMin: 91,
    subFloorMax: 100,
    palette: {
      shaftTop: '#1b0907',
      shaftMid: '#3a110b',
      rockDark: '#54180f',
      veinGlow: '#f43f5e',
      lanternGlow: '#fde047',
    },
  },
];

export interface MinesRewardBadge {
  kind: ResourceKind;
  count: number;
}

export interface MinesSubFloorDef {
  subFloor: number;
  stratum: MinesStratumDef;
  enemyLevel: number;
  recommendedCp: number;
  isBossDepth: boolean;
  isMiniBossDepth: boolean;
  aheadPercent: number;
  rewards: MinesRewardBadge[];
}

export interface MinesGoalDef {
  subFloor: number;
  title: string;
  rewards: MinesRewardBadge[];
}

export const MINES_GOALS: MinesGoalDef[] = [
  {
    subFloor: 10,
    title: 'Timber Drift Cleared',
    rewards: [
      { kind: 'stone', count: 40 },
      { kind: 'ore', count: 25 },
      { kind: 'starShards', count: 10 },
      { kind: 'rerollCrystal', count: 2 },
    ],
  },
  {
    subFloor: 20,
    title: 'Ochre Gallery Cleared',
    rewards: [
      { kind: 'stone', count: 65 },
      { kind: 'refinedOre', count: 12 },
      { kind: 'prayerSeals', count: 1 },
      { kind: 'rerollCrystal', count: 2 },
    ],
  },
  {
    subFloor: 30,
    title: 'Amber Seam Breach',
    rewards: [
      { kind: 'stone', count: 90 },
      { kind: 'refinedOre', count: 18 },
      { kind: 'prayerSeals', count: 2 },
      { kind: 'rerollCrystal', count: 3 },
    ],
  },
  {
    subFloor: 40,
    title: 'Jade Aquifer Vault',
    rewards: [
      { kind: 'stone', count: 115 },
      { kind: 'astralOre', count: 8 },
      { kind: 'lockstone', count: 1 },
    ],
  },
  {
    subFloor: 50,
    title: 'Basalt Pillar-Hall Apex',
    rewards: [
      { kind: 'refinedOre', count: 32 },
      { kind: 'astralOre', count: 12 },
      { kind: 'skillEssence', count: 40 },
      { kind: 'rerollCrystal', count: 4 },
    ],
  },
  {
    subFloor: 60,
    title: 'Ironroot Fault Breach',
    rewards: [
      { kind: 'stone', count: 160 },
      { kind: 'astralOre', count: 16 },
      { kind: 'lockstone', count: 2 },
    ],
  },
  {
    subFloor: 70,
    title: 'Obsidian Rift Sealed',
    rewards: [
      { kind: 'refinedOre', count: 45 },
      { kind: 'astralOre', count: 22 },
      { kind: 'prayerSeals', count: 3 },
      { kind: 'rerollCrystal', count: 5 },
    ],
  },
  {
    subFloor: 80,
    title: 'Sun-Iron Foundry Core',
    rewards: [
      { kind: 'astralOre', count: 28 },
      { kind: 'starShards', count: 35 },
      { kind: 'lockstone', count: 2 },
    ],
  },
  {
    subFloor: 90,
    title: 'Tectonic Crucible Cleared',
    rewards: [
      { kind: 'astralOre', count: 38 },
      { kind: 'skillEssence', count: 65 },
      { kind: 'starShards', count: 55 },
      { kind: 'rerollCrystal', count: 6 },
    ],
  },
  {
    subFloor: 100,
    title: 'Magma Core Vault Conquered',
    rewards: [
      { kind: 'astralOre', count: 55 },
      { kind: 'gold', count: 30000 },
      { kind: 'lockstone', count: 4 },
      { kind: 'rerollCrystal', count: 8 },
    ],
  },
];

export function getMinesStratumForDepth(subFloor: number): MinesStratumDef {
  const clamped = Math.max(1, Math.min(MINES_TOTAL_SUBFLOORS, subFloor));
  return (
    MINES_STRATA.find((s) => clamped >= s.subFloorMin && clamped <= s.subFloorMax) ??
    MINES_STRATA[0]
  );
}

export function getMinesSubFloorDef(subFloor: number): MinesSubFloorDef {
  const d = Math.max(1, Math.min(MINES_TOTAL_SUBFLOORS, subFloor));
  const stratum = getMinesStratumForDepth(d);
  const t = (d - 1) / (MINES_TOTAL_SUBFLOORS - 1);
  const enemyLevel = Math.max(32, Math.min(75, Math.round(32 + t * 43)));
  // Scales smoothly from 45,000 Power at Sub-1 up to Continent 2 max enemy Power (350,000) at Sub-100
  const recommendedCp = Math.round(45000 + Math.pow(t, 1.38) * 305000);
  const isBossDepth = d % 10 === 0;
  const isMiniBossDepth = !isBossDepth && d % 5 === 0;

  const rewards: MinesRewardBadge[] = [
    { kind: 'stone', count: Math.round(8 + d * 0.85) },
    { kind: 'ore', count: Math.round(6 + d * 0.65) },
    isBossDepth
      ? { kind: 'astralOre', count: Math.max(1, Math.floor(d / 15) + 1) }
      : { kind: 'refinedOre', count: Math.max(1, Math.floor(d / 12) + 1) },
  ];
  if (isBossDepth || isMiniBossDepth || (d >= 6 && d % 3 === 0)) {
    rewards.push({
      kind: 'rerollCrystal',
      count: isBossDepth ? (d >= 60 ? 2 : 1) : 1,
    });
  }

  const aheadPercent = Math.min(99, Math.max(2, Math.round(t * 97 + 2)));

  return {
    subFloor: d,
    stratum,
    enemyLevel,
    recommendedCp,
    isBossDepth,
    isMiniBossDepth,
    aheadPercent,
    rewards,
  };
}

export function createMinesStageDef(subFloorNum: number): import('../types/game').StageDef {
  const def = getMinesSubFloorDef(subFloorNum);
  const d = def.subFloor;
  const p = (d - 1) / (MINES_TOTAL_SUBFLOORS - 1);
  const enemyHp = Math.round(def.recommendedCp * (0.44 + p * 0.16) * (def.isBossDepth ? 1.08 : 1));
  const enemyAtk = Math.round(def.recommendedCp * (0.056 + p * 0.015) * (def.isBossDepth ? 1.05 : 1));

  return {
    id: 2000 + d,
    code: `Sub-${d}`,
    name: def.stratum.name,
    actLabel: 'The Deep Mines',
    chapterTitle: `Stratum ${def.stratum.stratumIndex} · Sub-${d}`,
    levelInChapter: ((d - 1) % 10) + 1,
    chapterTotalLevels: 10,
    chapterKind: def.isBossDepth ? 'city' : 'settlement',
    wavePreset: def.isBossDepth ? 'city_end' : def.isMiniBossDepth ? 'settlement_end' : 'standard',
    continentId: 'earth',
    locationId: 'terrav_mines',
    biome: 'ruins',
    element: 'Earth',
    enemyLevel: def.enemyLevel,
    recommendedCp: def.recommendedCp,
    enemyName: 'Quarry Vault Construct',
    enemyElement: 'Earth',
    enemyArchetype: 'siege',
    eliteName: 'Obsidian Core Warden',
    eliteElement: 'Earth',
    eliteArchetype: 'cenotaph',
    minibossName: `${def.stratum.name} Foreman`,
    minibossElement: 'Earth',
    minibossArchetype: 'siege',
    bossName: def.isBossDepth ? `Stratum ${def.stratum.stratumIndex} Apex Overlord` : `${def.stratum.name} Guard`,
    bossElement: 'Earth',
    bossTier: def.isBossDepth ? 'boss' : 'miniboss',
    bossArchetype: def.isBossDepth ? 'general' : 'siege',
    isGeneralBoss: def.isBossDepth && d >= 50,
    enemyHp,
    enemyAtk,
    goldReward: Math.round(420 + d * 42 + (def.isBossDepth ? 1400 : 0)),
    expReward: Math.round(1800 + d * 145 + (def.isBossDepth ? 4500 : 0)),
    shardReward: def.isBossDepth ? 14 + Math.floor(d / 15) : def.isMiniBossDepth ? 6 : 3,
    stoneReward: def.rewards[0]?.count ?? 10,
    minesSubFloor: d,
  };
}

