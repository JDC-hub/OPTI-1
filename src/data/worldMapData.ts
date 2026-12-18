import { ContinentDef } from '../types/game';

export const WORLD_NAME = 'Astralis';
export const WORLD_CONTINENT_COUNT = 7;

/**
 * Central Ocean Breach Portal in the middle ocean between the Light Continents,
 * directly piercing through to the Upside-Down Darkness realm below.
 * Must always remain visible through world shrouds on both the 3D Map and Mini-Map.
 */
export const OCEAN_PORTAL_POS: [number, number] = [132, -74];

export const OCEAN_PORTAL_INFO = {
  id: 'central_ocean_portal',
  name: 'The Abyssal Maw',
  subtitle: 'Central Ocean Portal · Upside-Down Breach',
  description:
    'A colossal sea-rift yawning open in the middle ocean between Pelagos, Terravora, and Aetheris. Through its churning obsidian throat, Darkness forces pour upward from the Upside-Down underside of Astralis.',
  position: OCEAN_PORTAL_POS,
};

/**
 * Canon Story Roadmap & World Design Blueprint (Acts I-VI + Two-Sided Darkness):
 * Stored directly in code as the authoritative narrative & progression plan.
 */
export interface ActDirectoryMeta {
  act: 1 | 2 | 3 | 4 | 5 | 6;
  roman: 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI';
  continentId: string;
  continentName: string;
  actTitle: string;
}

export const ACT_DIRECTORY_INFO: Record<1 | 2 | 3 | 4 | 5 | 6, ActDirectoryMeta> = {
  1: {
    act: 1,
    roman: 'I',
    continentId: 'water',
    continentName: 'Pelagos',
    actTitle: 'Enemy At The Gates',
  },
  2: {
    act: 2,
    roman: 'II',
    continentId: 'earth',
    continentName: 'Terravora',
    actTitle: 'Shattered Sunforge',
  },
  3: {
    act: 3,
    roman: 'III',
    continentId: 'air',
    continentName: 'Aetheris',
    actTitle: 'Crown of the Tempest',
  },
  4: {
    act: 4,
    roman: 'IV',
    continentId: 'free_city',
    continentName: 'Vaelor',
    actTitle: 'Bastion of the Free',
  },
  5: {
    act: 5,
    roman: 'V',
    continentId: 'fire',
    continentName: 'Pyrothar',
    actTitle: 'Crucible of Embers',
  },
  6: {
    act: 6,
    roman: 'VI',
    continentId: 'light_center',
    continentName: 'Solis-Aurelia',
    actTitle: 'Dawn of the Light',
  },
};

export const WORLD_STORY_CANON = {
  worldStructure:
    'Astralis is a two-sided world: the topside holds the Light Continents (Water, Earth, Air, Fire, plus sovereign Vaelor and Solis-Aurelia), while the mirrored Upside-Down beneath the world plane is Darkness (Blight, Decay, Void, Ash). The Abyssal Maw pierces both sides, and three hidden Chaos Gods with twelve Harbingers secretly manipulated the Demon King into breaking the barrier so both halves bleed dry.',
  lightDarkSplit:
    'Acts I to VI complete Part 1 across the Light World. Act VII begins Part 2 by descending through the Abyssal Maw into the inverted Dark World to confront the Demon King and the hidden Chaos hierarchy.',
  acts: [
    {
      act: 1,
      continentId: 'water',
      name: 'Pelagos',
      actTitle: 'Enemy At The Gates',
      summary:
        'Hold Valenport against The Siegebreaker, liberate Pelagos from two Demon Generals (Valkor and Pyra), defeat the drowned anomaly Thalassa, and uncover an unnamed third faction as Malakor tears a rift east toward Terravora.',
    },
    {
      act: 2,
      continentId: 'earth',
      name: 'Terravora',
      actTitle: 'Shattered Sunforge',
      summary:
        'Cross the Amberfin Strait to hunt Malakor through Terravora’s canyons, triple-walled Iron Bastion, and Deep Mines, uncovering an organized network of masked Harbingers beneath the Earth Generals.',
    },
    {
      act: 3,
      continentId: 'air',
      name: 'Aetheris',
      actTitle: 'Crown of the Tempest',
      summary:
        'Ascend the shattered sky-archipelago above the Fallen Crown to confront Zephyria and witness Nyxor, first of the three Chaos Gods, tearing open the myth.',
    },
    {
      act: 4,
      continentId: 'free_city',
      name: 'Vaelor · Land of the Free',
      actTitle: 'Bastion of the Free',
      summary:
        'A non-elemental sovereign free continent neither elemental nor ruled by the Light. After the upheaval of Act III, the surging Fire Continent grows overwhelmingly powerful and invades Vaelor, forcing the hero to rally and save the free cities.',
    },
    {
      act: 5,
      continentId: 'fire',
      name: 'Pyrothar · The Fire Continent',
      actTitle: 'Crucible of Embers',
      summary:
        'A massive C-shaped volcanic crescent 2.5x the size of Pelagos wrapping Pelagos’s entire western horizon. After saving Vaelor in Act IV, the player launches an assault across the western sea onto Pyrothar to expose Aetherion’s hand.',
    },
    {
      act: 6,
      continentId: 'light_center',
      name: 'Solis-Aurelia · Center of the Light',
      actTitle: 'Dawn of the Light',
      summary:
        'The radiant eastern island sanctum housing the Center of the Light. Securing Solis-Aurelia concludes Part 1 of the Light and Dark Saga, revealing that the Abyssal Maw can only be closed from below.',
    },
  ],
  part2DarkWorld: {
    act: 7,
    title: 'Descent to the Upside-Down (Part 2 Begins)',
    summary:
      'Crossing through the Abyssal Maw into the inverted Dark World beneath Astralis, exploring Blight, Decay, Void, and Ash realms, confronting the Demon King, and taking the final war to Nyxor, Aetherion, and Khaos-Vorn inside the Abyssal Chaos Spire.',
  },
} as const;

export interface PelagosContractDef {
  id: string;
  title: string;
  hubName: string;
  description: string;
  kind: 'battle' | 'supply' | 'dungeon';
  enemyLevel: number;
  recommendedCp: number;
  enemyName?: string;
  bossName?: string;
  goldCost?: number;
  rewardGold: number;
  rewardShards: number;
  rewardExp: number;
}

export const PELAGOS_CONTRACTS: PelagosContractDef[] = [
  {
    id: 'contract_seadrakes',
    title: 'Clear Sea-Drakes near Shellcove',
    hubName: 'Shellcove',
    description: 'Drive off coastal drakes raiding the southern pearl skiffs.',
    kind: 'battle',
    enemyLevel: 15,
    recommendedCp: 5900,
    enemyName: 'Reef Sea-Drake',
    bossName: 'Razorfin Matriarch',
    rewardGold: 340,
    rewardShards: 12,
    rewardExp: 760,
  },
  {
    id: 'contract_timber',
    title: 'Escort Timber to Saltwind Reach',
    hubName: 'Saltwind Reach',
    description: 'Fund & guard a lantern-timber convoy across Lumenbrook to the eastern cliff shipyards.',
    kind: 'supply',
    enemyLevel: 13,
    recommendedCp: 4500,
    goldCost: 140,
    rewardGold: 520,
    rewardShards: 12,
    rewardExp: 680,
  },
  {
    id: 'contract_quarry_raiders',
    title: 'Clear Quarry Corsair Raiders',
    hubName: 'Reedford',
    description: 'Rout corsair scavengers hijacking masonry stone barges along the central ford.',
    kind: 'battle',
    enemyLevel: 19,
    recommendedCp: 11000,
    enemyName: 'Black-Sail Deckhand',
    bossName: 'Corsair Quartermaster',
    rewardGold: 580,
    rewardShards: 16,
    rewardExp: 1450,
  },
  {
    id: 'contract_cathedral_vigil',
    title: 'Purge Cathedral Choir Sanctum',
    hubName: 'Glass-Tide Cathedral',
    description: 'Cleanse corrupted cantors gathering in the sunken marble vaults.',
    kind: 'battle',
    enemyLevel: 22,
    recommendedCp: 16500,
    enemyName: 'Cinder-Hymn Cantor',
    bossName: 'Choir Master',
    rewardGold: 780,
    rewardShards: 20,
    rewardExp: 2250,
  },
  {
    id: 'contract_ashenfang',
    title: 'Purge Ashen Fang Camp',
    hubName: 'Ashen Fang Camp',
    description: 'Assault the fortified Darkness raid bastion west of the Pelagos river.',
    kind: 'battle',
    enemyLevel: 26,
    recommendedCp: 24000,
    enemyName: 'Eclipse Marauder',
    bossName: 'Ashen Fang Raider',
    rewardGold: 980,
    rewardShards: 26,
    rewardExp: 3200,
  },
  {
    id: 'contract_frostcrown',
    title: 'Conquer Frostcrown Spire',
    hubName: 'Frostcrown Spire',
    description: 'Ascend the frozen northern mountain and shatter the Frostcrown Warden.',
    kind: 'dungeon',
    enemyLevel: 28,
    recommendedCp: 35000,
    enemyName: 'Rime-Bound Sentinel',
    bossName: 'Valkor, Void-Warden',
    rewardGold: 1320,
    rewardShards: 32,
    rewardExp: 4600,
  },
  {
    id: 'contract_redhand_hq',
    title: 'Storm Redhand Fortress (Bandit HQ)',
    hubName: 'Redhand Fortress',
    description: 'Breach the rugged southern cliffside stronghold and topple the Redhand Warchief.',
    kind: 'battle',
    enemyLevel: 29,
    recommendedCp: 37500,
    enemyName: 'Iron-Cutthroat Raider',
    bossName: 'Redhand Warchief',
    rewardGold: 1580,
    rewardShards: 38,
    rewardExp: 5400,
  },
  {
    id: 'contract_eclipse_hq',
    title: 'Siege Obsidian Eclipse Citadel (Darkness HQ)',
    hubName: 'Obsidian Eclipse Citadel',
    description: 'Smash the northern Darkness headquarters and break the Dread Marshal.',
    kind: 'battle',
    enemyLevel: 30,
    recommendedCp: 40000,
    enemyName: 'Abyssal Vanguard',
    bossName: 'Dread Marshal',
    rewardGold: 1850,
    rewardShards: 44,
    rewardExp: 6500,
  },
];

export const TERRAVO_CONTRACTS: PelagosContractDef[] = [
  {
    id: 'contract_terra_strait',
    title: 'Secure Sandstone Strait Crossing',
    hubName: 'Sandstone Crossing',
    description: 'Clear canyon marauders ambushing Amberfin Strait supply ferries.',
    kind: 'battle',
    enemyLevel: 31,
    recommendedCp: 42000,
    enemyName: 'Canyon Stalker',
    bossName: 'Dune-Reaver',
    rewardGold: 2200,
    rewardShards: 42,
    rewardExp: 5400,
  },
  {
    id: 'contract_terra_stone_wagon',
    title: 'Reinforce Iron Bastion Timber & Stone Convoy',
    hubName: 'Iron Bastion',
    description: 'Sponsor heavy quarry wagons hauling granite slabs to Iron Bastion.',
    kind: 'supply',
    enemyLevel: 36,
    recommendedCp: 62000,
    goldCost: 1800,
    rewardGold: 5600,
    rewardShards: 48,
    rewardExp: 7600,
  },
  {
    id: 'contract_terra_pyramid',
    title: 'Raid Great Sun-Stone Pyramid (Dungeon 1)',
    hubName: 'Great Sun-Stone Pyramid',
    description: 'Breach Terravora Dungeon 1 and shatter Pharaoh-Golem Khepri.',
    kind: 'dungeon',
    enemyLevel: 38,
    recommendedCp: 80000,
    enemyName: 'Amber Tomb Sentinel',
    bossName: 'Pharaoh-Golem Khepri',
    rewardGold: 4800,
    rewardShards: 54,
    rewardExp: 10500,
  },
  {
    id: 'contract_terra_slaghammer',
    title: 'Storm Slaghammer Watch',
    hubName: 'Slaghammer Watch',
    description: 'Crush the Smelter Commander’s northern gorge garrison.',
    kind: 'battle',
    enemyLevel: 54,
    recommendedCp: 165000,
    enemyName: 'Slaghammer Bruiser',
    bossName: 'Smelter Commander',
    rewardGold: 7800,
    rewardShards: 72,
    rewardExp: 15400,
  },
  {
    id: 'contract_terra_cragspire',
    title: 'Liberate Cragspire Foundry District',
    hubName: 'Cragspire City',
    description: 'Reclaim the eastern terraced foundry and drive out the Ironvein Warden.',
    kind: 'battle',
    enemyLevel: 66,
    recommendedCp: 265000,
    enemyName: 'Foundry Ironclad',
    bossName: 'Ironvein Warden',
    rewardGold: 11800,
    rewardShards: 90,
    rewardExp: 21800,
  },
  {
    id: 'contract_terra_sunforge',
    title: 'Breach Sunforge Citadel Gates',
    hubName: 'Sunforge Citadel',
    description: 'Break the outer basalt defenses before Harbinger Bramok’s throne.',
    kind: 'battle',
    enemyLevel: 72,
    recommendedCp: 320000,
    enemyName: 'Sunforge Archon Guard',
    bossName: 'Sunforge Archon',
    rewardGold: 15200,
    rewardShards: 110,
    rewardExp: 26500,
  },
];

export const CONTRACT_ACT_CAPS: Record<string, number> = {
  water: 30,
  earth: 75,
  air: 100,
  chaos: 120,
};

export function getScaledContractEnemyLevel(
  contract: Pick<PelagosContractDef, 'enemyLevel'>,
  heroLevel: number,
  continentId: string
): number {
  const actCap = CONTRACT_ACT_CAPS[continentId] ?? 30;
  const baseLv = Math.max(1, contract.enemyLevel ?? 12);
  return Math.min(actCap, Math.max(baseLv, Math.max(1, Math.round(heroLevel))));
}

export interface PelagosCampaignStep {
  id: string;
  settlementId: string;
  orderLabel: string;
  title: string;
  bossName: string;
  enemyLevel: number;
  recommendedCp: number;
}

export const PELAGOS_CAMPAIGN: PelagosCampaignStep[] = [
  {
    id: 'valenport_prologue',
    settlementId: 'valenport',
    orderLabel: 'PROLOGUE',
    title: 'Valenport I–V',
    bossName: 'The Siegebreaker',
    enemyLevel: 10,
    recommendedCp: 2800,
  },
  {
    id: 'mistwatch',
    settlementId: 'mistwatch',
    orderLabel: 'I-1',
    title: 'Mistwatch',
    bossName: 'Razorfin Raider',
    enemyLevel: 12,
    recommendedCp: 4400,
  },
  {
    id: 'shellcove',
    settlementId: 'shellcove',
    orderLabel: 'I-2',
    title: 'Shellcove',
    bossName: 'Razorfin Raider',
    enemyLevel: 14,
    recommendedCp: 5900,
  },
  {
    id: 'tidehollow',
    settlementId: 'tidehollow',
    orderLabel: 'I-3',
    title: 'Tidehollow',
    bossName: 'Reef Occupier',
    enemyLevel: 16,
    recommendedCp: 7600,
  },
  {
    id: 'reef_trade_city',
    settlementId: 'reef_trade_city',
    orderLabel: 'I-4–I-5',
    title: 'Reef City',
    bossName: 'Reef Occupier',
    enemyLevel: 19,
    recommendedCp: 12500,
  },
  {
    id: 'reedford',
    settlementId: 'reedford',
    orderLabel: 'I-6',
    title: 'Reedford',
    bossName: 'Bridgebreaker Orc',
    enemyLevel: 21,
    recommendedCp: 15000,
  },
  {
    id: 'frostveil_outpost',
    settlementId: 'frostveil_outpost',
    orderLabel: 'I-7',
    title: 'Frostveil',
    bossName: 'Bridgebreaker Orc',
    enemyLevel: 22,
    recommendedCp: 17800,
  },
  {
    id: 'lumenbrook',
    settlementId: 'lumenbrook',
    orderLabel: 'I-8',
    title: 'Lumenbrook',
    bossName: 'Bridgebreaker Orc',
    enemyLevel: 24,
    recommendedCp: 20800,
  },
  {
    id: 'amberfin_pier',
    settlementId: 'amberfin_pier',
    orderLabel: 'I-9',
    title: 'Amberfin Pier',
    bossName: 'Bridgebreaker Orc',
    enemyLevel: 25,
    recommendedCp: 23800,
  },
  {
    id: 'saltwind_reach',
    settlementId: 'saltwind_reach',
    orderLabel: 'I-10',
    title: 'Saltwind Reach',
    bossName: 'Bridgebreaker Orc',
    enemyLevel: 27,
    recommendedCp: 26800,
  },
  {
    id: 'solstice_harbor',
    settlementId: 'solstice_harbor',
    orderLabel: 'I-11–I-13',
    title: 'Solstice Harbor',
    bossName: 'Pyra, Cinder Warlord',
    enemyLevel: 30,
    recommendedCp: 32000,
  },
  {
    id: 'frostcrown_spire',
    settlementId: 'frostcrown_spire',
    orderLabel: 'SPIRE',
    title: 'Frostcrown',
    bossName: 'Valkor, Void-Warden',
    enemyLevel: 28,
    recommendedCp: 35000,
  },
];

/**
 * Chapter 1: Pelagos (Massive Maritime Trade Dominion) — spanning the entire landmass
 * from Reef Trade City in the far northwest to Solstice Harbor in the far northeast,
 * anchored by Valenport (Capital), Frostcrown Spire (Frozen Dungeon), Glass-Tide Cathedral
 * (Water/Ice Lore Sanctuary), 8 spaced settlements, and 4 Darkness enemy outposts.
 */
export const CONTINENTS: ContinentDef[] = [
  {
    id: 'water',
    name: 'Pelagos',
    regionTitle: 'Chapter I · Maritime Trade Republic',
    element: 'Water',
    origin: 'Light',
    harbingerName: 'Thalassa',
    harbingerTitle: 'Harbinger · The Drowned Siren',
    lore: 'A grand Venetian-maritime merchant republic built on stone sea-walls, canals, arched aqueducts, and tall bell towers, anchored by Valenport’s Golden Horn and crowned in the northern peaks by the Alpine citadel of Frostcrown Spire.',
    position: [-58, 48],
    primaryColor: 0x1e5c78,
    secondaryColor: 0x3b4d63,
    glowColor: 0x38bdf8,
    hexColor: '#38BDF8',
    enemyLevel: 30,
    recommendedCp: 30000,
    biome: 'ruins',
    links: [],
    specialFunction: {
      id: 'tidal_charter',
      title: 'Pelagos Merchant Exchange',
      actionLabel: 'Trade Charter (150g)',
      description: 'Back a merchant fleet out of Valenport to earn +10 Star Shards, +10 Essence, and +140 EXP.',
      goldCost: 150,
    },
    settlements: [
      {
        id: 'valenport',
        name: 'Valenport',
        tier: 'capital',
        role: 'Last Standing Maritime Capital',
        description: 'A marble-walled Venetian citadel crowning a peninsula beside the Golden Horn, guarded by twin chain towers, arched aqueducts, canals, a towering Campanile bell tower, and the domed Grand Exchange Basilica.',
        position: [-58, 48],
        color: '#FEF08A',
        enemyLevel: 10,
        recommendedCp: 2800,
      },
      {
        id: 'reef_trade_city',
        name: 'Reef Trade City',
        tier: 'city',
        role: 'Occupied Walled Lagoon Port',
        description: 'Northwestern walled port city of stone bastions, lagoon canals, a harbor clock tower, stone warehouses, and terracotta-roofed guild halls, currently occupied by Abyssal raiders.',
        position: [-106, -16],
        color: '#F43F5E',
        occupiedByDarkness: true,
        enemyLevel: 19,
        recommendedCp: 12500,
        bossName: 'Reef Occupier',
      },
      {
        id: 'solstice_harbor',
        name: 'Solstice Harbor',
        tier: 'city',
        role: 'Occupied Waterfront Arsenal Port',
        description: 'Eastern coastal fortress-port overlooking the open Solstice Bay, with sea-wall bastions, terracotta guild halls, a harbor clock tower, and stone docks seized by Darkness General Pyra.',
        position: [64, -26],
        color: '#F43F5E',
        occupiedByDarkness: true,
        enemyLevel: 30,
        recommendedCp: 30000,
        bossName: 'Pyra, Cinder Warlord',
      },
      {
        id: 'frostcrown_spire',
        name: 'Frostcrown Spire',
        tier: 'dungeon',
        role: 'Alpine Citadel Dungeon',
        description: 'A high Alpine stone citadel and granite viaduct crowning the frozen northern peaks above Pelagos, sealed by Darkness General Valkor. Source of Pelagos Legendary gear with Normal and Hard difficulties.',
        position: [-16, -54],
        color: '#A5F3FC',
        occupiedByDarkness: true,
        enemyLevel: 15,
        recommendedCp: 6500,
        bossName: 'Valkor, Void-Warden',
      },
      {
        id: 'glass_tide_cathedral',
        name: 'Glass-Tide Cathedral',
        tier: 'lore',
        role: 'Sunken 100-Floor Abyssal Cathedral',
        description: 'A crystal mirror-lake crater where a sunken marble cathedral of the First Tide Dynasty descends 100 grindable Darkness floors brimming with corrupted acolytes, gear caches, and astral ore vaults.',
        position: [-68, -46],
        color: '#7DD3FC',
        loreEntry:
          'Long before the Valenport Charter, the First Tide Kings raised this alabaster cathedral over a glacier spring. When the Eternal Freeze swept down from Frostcrown, the tide froze mid-surge, preserving 100 sunken vaults now overrun by Abyssal acolytes, cenotaph knights, and the Fallen Pontiff.',
      },
      {
        id: 'mistwatch',
        name: 'Mistwatch',
        tier: 'settlement',
        role: 'Occupied Cape Town',
        description: 'Western lighthouse cape overrun by shadow corsairs.',
        position: [-96, 42],
        color: '#F87171',
        occupiedByDarkness: true,
        enemyLevel: 12,
        recommendedCp: 4400,
        bossName: 'Gloomstalker Captain',
      },
      {
        id: 'tidehollow',
        name: 'Tidehollow',
        tier: 'settlement',
        role: 'Occupied Fjord Town',
        description: 'Mist-shrouded cove village damaged and held by Frost Wraiths.',
        position: [-114, -44],
        color: '#F87171',
        occupiedByDarkness: true,
        enemyLevel: 16,
        recommendedCp: 7600,
        bossName: 'Fjord Shadow-Wraith',
      },
      {
        id: 'frostveil_outpost',
        name: 'Frostveil Outpost',
        tier: 'settlement',
        role: 'Occupied Alpine Town',
        description: 'Mountain camp below Frostcrown captured by Rime-Shade brutes.',
        position: [-26, -24],
        color: '#F87171',
        occupiedByDarkness: true,
        enemyLevel: 22,
        recommendedCp: 17800,
        bossName: 'Rime-Shade Brute',
      },
      {
        id: 'reedford',
        name: 'Reedford',
        tier: 'settlement',
        role: 'Occupied Bridge Town',
        description: 'Central river crossing seized by Darkness vanguard forces.',
        position: [-14, 18],
        color: '#F87171',
        occupiedByDarkness: true,
        enemyLevel: 21,
        recommendedCp: 15000,
        bossName: 'Bridgebreaker Orc',
      },
      {
        id: 'lumenbrook',
        name: 'Lumenbrook',
        tier: 'settlement',
        role: 'Occupied Basin Town',
        description: 'Riverside granary town ransacked and garrisoned by Void hounds.',
        position: [24, 6],
        color: '#F87171',
        occupiedByDarkness: true,
        enemyLevel: 24,
        recommendedCp: 20800,
        bossName: 'Blight-Hound Alpha',
      },
      {
        id: 'shellcove',
        name: 'Shellcove',
        tier: 'settlement',
        role: 'Occupied Pearl Town',
        description: 'Southern sandspit raided and occupied by coastal drakes and marauders.',
        position: [-48, 76],
        color: '#F87171',
        occupiedByDarkness: true,
        enemyLevel: 14,
        recommendedCp: 5900,
        bossName: 'Razorfin Raider',
      },
      {
        id: 'saltwind_reach',
        name: 'Saltwind Reach',
        tier: 'settlement',
        role: 'Occupied Cliff Town',
        description: 'Eastern salt-terrace village scorched and occupied by Darkness raiders.',
        position: [82, -6],
        color: '#F87171',
        occupiedByDarkness: true,
        enemyLevel: 27,
        recommendedCp: 26800,
        bossName: 'Salt-Ash Reaver',
      },
      {
        id: 'amberfin_pier',
        name: 'Amberfin Pier',
        tier: 'settlement',
        role: 'Occupied Ferry Town',
        description: 'Southeastern customs pier blockaded by black-sail corsairs.',
        position: [46, 38],
        color: '#F87171',
        occupiedByDarkness: true,
        enemyLevel: 25,
        recommendedCp: 23800,
        bossName: 'Dusk-Corsair Mate',
      },
      {
        id: 'outpost_ashen_fang',
        name: 'Ashen Fang Camp',
        tier: 'outpost',
        role: 'Faction Raid Camp',
        description: 'A fortified cliffside camp launching raids across Shellcove and Reedford. Clearing it stops raids from this camp.',
        position: [-34, 16],
        color: '#C084FC',
        occupiedByDarkness: true,
        enemyLevel: 24,
        recommendedCp: 24000,
        bossName: 'Ashen Fang Raider',
      },
      {
        id: 'outpost_dreadreef',
        name: 'Dreadreef Encampment',
        tier: 'outpost',
        role: 'Faction Raid Camp',
        description: 'A sea-cliff corsair war-bastion launching raids against Mistwatch, Tidehollow, and Reef Trade City.',
        position: [-84, -10],
        color: '#C084FC',
        occupiedByDarkness: true,
        enemyLevel: 26,
        recommendedCp: 28000,
        bossName: 'Tide-Reaver',
      },
      {
        id: 'outpost_rimeblight',
        name: 'Rimeblight Outpost',
        tier: 'outpost',
        role: 'Faction Raid Fort',
        description: 'An abyssal frost-citadel feeding raids into Frostveil Outpost and Solstice Harbor.',
        position: [12, -38],
        color: '#C084FC',
        occupiedByDarkness: true,
        enemyLevel: 28,
        recommendedCp: 31000,
        bossName: 'Rimeblight Herald',
      },
      {
        id: 'outpost_gloomwake',
        name: 'Gloomwake Bastion',
        tier: 'outpost',
        role: 'Faction Raid Bastion',
        description: 'An eastern Abyssal bastion launching raids toward Lumenbrook, Amberfin Pier, and Saltwind Reach.',
        position: [38, 12],
        color: '#C084FC',
        occupiedByDarkness: true,
        enemyLevel: 29,
        recommendedCp: 34000,
        bossName: 'Gloomwake Warden',
      },
      {
        id: 'megacamp_redhand',
        name: 'Redhand Fortress',
        tier: 'megacamp',
        megacampFaction: 'bandits',
        role: 'Human Bandit Headquarters',
        description: 'A timber-and-iron cliffside war stockade bristling with watchtowers, war-banners, and siege wagons. Assault this 3-wave Bandit HQ to rout the Redhand Warchief, loot Timber/Stone/Ore, and suppress Bandit raids for 15 minutes.',
        position: [10, 40],
        color: '#F97316',
        occupiedByDarkness: true,
        enemyLevel: 29,
        recommendedCp: 37500,
        bossName: 'Redhand Warchief',
      },
      {
        id: 'megacamp_eclipse',
        name: 'Obsidian Eclipse Citadel',
        tier: 'megacamp',
        megacampFaction: 'darkness',
        role: 'Darkness Faction Headquarters',
        description: 'A spiked obsidian bastion crowned with dark crystal spires on the northern ridge. Assault this 3-wave Darkness HQ to defeat the Dread Marshal, earn Star Shards/Astral Ore, shrink Eclipse corruption, and suppress Darkness raids for 15 minutes.',
        position: [-44, -44],
        color: '#E879F9',
        occupiedByDarkness: true,
        enemyLevel: 30,
        recommendedCp: 40000,
        bossName: 'Dread Marshal',
      },
      {
        id: 'smugglers_cove',
        name: "Smuggler's Cove",
        tier: 'cove',
        role: 'Hidden Offshore Island',
        description: 'A secluded rocky island far southwest of Mistwatch Cape where corsair quartermasters stash black-market relics.',
        position: [-124, 62],
        color: '#F472B6',
        enemyLevel: 16,
        recommendedCp: 6500,
        bossName: 'Black-Sail Captain',
      },
      {
        id: 'tide_shrine_north',
        name: 'Highland Tide Shrine',
        tier: 'shrine',
        role: 'Ancient Tide Obelisk',
        description: 'An ancient sea-stone obelisk overlooking the central foothills. Awakening it grants a rich cache of Gold, Star Shards, Essence, Ore, Coral Amber & a Prayer Seal, plus +4% All Stats and +5% Gold & EXP.',
        position: [-42, -16],
        color: '#34D399',
      },
      {
        id: 'tide_shrine_west',
        name: 'Coral Cliff Shrine',
        tier: 'shrine',
        role: 'Ancient Tide Obelisk',
        description: 'A windswept coastal obelisk between Mistwatch and Reef Trade City. Awakening it grants Gold, Star Shards, Essence, Refined Ore, Sea-Glass & a Prayer Seal, plus +4% All Stats and +5% Gold & EXP.',
        position: [-84, 14],
        color: '#34D399',
      },
      {
        id: 'tide_shrine_east',
        name: 'Emerald Bay Shrine',
        tier: 'shrine',
        role: 'Ancient Tide Obelisk',
        description: 'A mossy cliffside shrine overlooking Solstice Harbor in the eastern highlands. Awakening it grants a grand cache of Gold, Shards, Essence, Astral Ore, Abyssal Pearl & a Prayer Seal, plus +4% All Stats and +5% Gold & EXP.',
        position: [44, -8],
        color: '#34D399',
      },
      {
        id: 'wreck_galleon',
        name: 'Gilded Dawn Wreck',
        tier: 'wreck',
        role: 'Sunken Merchant Shipwreck',
        description: 'A half-submerged treasure galleon resting off the southern Valenport reef. Salvage for substantial Gold, Timber, Stone, Ore, Star Shards, Skill Essence, Sea-Glass & Prayer Seals.',
        position: [-78, 70],
        color: '#FBBF24',
      },
      {
        id: 'wreck_schooner',
        name: 'Siren Shoal Wreck',
        tier: 'wreck',
        role: 'Sunken Merchant Shipwreck',
        description: 'A shattered spice schooner near the eastern Saltwind Reach bay. Salvage for a massive haul of Gold, Timber, Stone, Refined & Astral Ore, Star Shards, Essence, Abyssal Pearls & a Prayer Seal.',
        position: [84, 24],
        color: '#FBBF24',
      },
      {
        id: 'wreck_barge',
        name: 'Pearl Barge Wreck',
        tier: 'wreck',
        role: 'Sunken Merchant Shipwreck',
        description: 'An overturned coral barge off Reef Trade City’s outer lagoon. Salvage for hefty Gold, Timber, Stone, Refined & Astral Ore, Star Shards, Essence, Coral Amber & Prayer Seals.',
        position: [-126, 6],
        color: '#FBBF24',
      },
    ],
  },
  {
    id: 'earth',
    name: 'Terravora',
    regionTitle: 'Chapter II · Canyon & Monolith Dominion',
    element: 'Earth',
    origin: 'Light',
    harbingerName: 'Bramok',
    harbingerTitle: 'Harbinger · Titan of the Split Mesa',
    lore: 'A vast canyon-and-terrace dominion southeast across the Amberfin Strait, anchored by the colossal 3-walled Iron Bastion, the central Sun-Stone Pyramid, Stonevein Gorge, and the descending Sub-100 Deep Mines. Enemies span Lv. 31–75 (up to 350K Power).',
    position: [296, 118],
    primaryColor: 0x6b4c35,
    secondaryColor: 0x8c6239,
    glowColor: 0xf59e0b,
    hexColor: '#F59E0B',
    enemyLevel: 75,
    recommendedCp: 350000,
    biome: 'ruins',
    links: [],
    specialFunction: {
      id: 'terra_bulwark',
      title: 'Iron Bastion Quarry Charter',
      actionLabel: 'Quarry Pact (220g)',
      description: 'Commission Earthforge stone-barges from Iron Bastion to gain +10 Stone, +8 Ore, and +120 EXP.',
      goldCost: 220,
    },
    settlements: [
      {
        id: 'ironroot_bastion',
        name: 'Iron Bastion',
        tier: 'capital',
        role: 'Grand 3-Walled Earth Capital (Parts II-8 to II-15)',
        description: 'Colossal Ba Sing Se–inspired triple-walled metropolis across a sweeping southern basin: Great Outer Wall, Agrarian Ring, Middle Wall, Artisan Ring, Inner Citadel Wall, and Royal Earth Palace.',
        position: [242, 232],
        color: '#FBBF24',
        occupiedByDarkness: true,
        enemyLevel: 60,
        recommendedCp: 216000,
        bossName: 'Stone Marshal',
      },
      {
        id: 'sun_pyramid',
        name: 'Great Sun-Stone Pyramid',
        tier: 'dungeon',
        role: 'Terravora Dungeon 1 of 3 · 8 Stages',
        description: 'Monumental stepped Great Sun-Stone Pyramid at the dead center of Terravora. Drops Ironvein (Epic) & Sun-Stone Hierophant / Phalanx (Legendary Lv.38–52). Unlocks after clearing II-4 (Gorgewatch Keep).',
        position: [286, 108],
        color: '#FCD34D',
        occupiedByDarkness: true,
        enemyLevel: 38,
        recommendedCp: 80000,
        bossName: 'Pharaoh-Golem Khepri',
      },
      {
        id: 'jade_fault_sanctum',
        name: 'Jade Fault Sanctum',
        tier: 'dungeon',
        role: 'Terravora Dungeon 2 of 3 · 9 Stages',
        description: 'Sunken emerald-quartz rift vault south of Cragspire. Drops Ironvein (Epic), Jade-Fault Arcanist / Iron-Bastion Marshal (Legendary) & Astral-Geode / Slag-Monarch (Mythic Lv.60). Unlocks after clearing II-15 (Iron Bastion).',
        position: [362, 194],
        color: '#34D399',
        occupiedByDarkness: true,
        enemyLevel: 55,
        recommendedCp: 205000,
        bossName: 'Jade-Fault Archon Karyx',
      },
      {
        id: 'obsidian_sunforge_core',
        name: 'Obsidian Sunforge Core',
        tier: 'dungeon',
        role: 'Terravora Dungeon 3 of 3 · 10 Stages (Insane)',
        description: 'Volcanic basalt caldera forge beneath Ironmaw Bastion. Drops Ironvein (Epic), Jade-Fault Arcanist / Iron-Bastion Marshal (Legendary) & Solar-Eclipse / Sunforged Titan (Mythic Lv.75 MAX, 100% on Insane S-Rank). Unlocks after II-22.',
        position: [434, 48],
        color: '#F43F5E',
        occupiedByDarkness: true,
        enemyLevel: 68,
        recommendedCp: 315000,
        bossName: 'Obsidian Sun-Colossus Solkar',
      },
      {
        id: 'terrav_mines',
        name: 'The Deep Mines',
        tier: 'tower',
        role: 'Descending Tower · Sub-1 to Sub-100',
        description: '10 Mining Strata descending from Sub-1 to Sub-100 with sub-bosses every 10 depths. Unlocks after clearing II-3 (Canyon Ward). Unlimited tries, no keys.',
        position: [336, 146],
        color: '#F59E0B',
        enemyLevel: 32,
        recommendedCp: 60000,
      },
      {
        id: 'canyon_ward',
        name: 'Canyon Ward',
        tier: 'city',
        role: 'Northwestern Strait Gate City (Part II-3)',
        description: 'Fortified limestone bastion guarding the northwestern landing across the Amberfin Strait.',
        position: [178, 52],
        color: '#F59E0B',
        occupiedByDarkness: true,
        enemyLevel: 34,
        recommendedCp: 52000,
        bossName: 'Strait Breaker',
      },
      {
        id: 'cragspire_city',
        name: 'Cragspire City',
        tier: 'city',
        role: 'Eastern Mesa Foundry City (Part II-21)',
        description: 'Terraced stone metropolis carved directly into ochre cliffside spires and jade canyon shelves.',
        position: [404, 134],
        color: '#F59E0B',
        occupiedByDarkness: true,
        enemyLevel: 70,
        recommendedCp: 302000,
        bossName: 'Ironvein Warden',
      },
      {
        id: 'sunforge_citadel',
        name: 'Sunforge Citadel',
        tier: 'city',
        role: 'Far-East Basalt Fortress (Part II-24)',
        description: 'Colossal bronze-and-basalt eastern bastion commanding the outer quarry plateau before the Split Mesa Crag.',
        position: [476, 118],
        color: '#F59E0B',
        occupiedByDarkness: true,
        enemyLevel: 74,
        recommendedCp: 338000,
        bossName: 'Sunforge Archon',
      },
      {
        id: 'split_mesa_crag',
        name: 'Split Mesa Crag',
        tier: 'monolith',
        role: 'Shattered Eastern Rock Spire · Chapter II Finale',
        description: 'A jagged obsidian-and-sandstone tectonic crag cleaved above the far eastern cliffs where Harbinger Bramok commands the Split Mesa.',
        position: [502, 74],
        color: '#FB7185',
        occupiedByDarkness: true,
        enemyLevel: 75,
        recommendedCp: 350000,
        bossName: 'Bramok, Titan of the Split Mesa',
      },
      {
        id: 'obsidian_roots_temple',
        name: 'Obsidian Roots Temple',
        tier: 'lore',
        role: 'Ancient Monolith Sanctuary',
        description: 'Moss-draped seven-pillar temple set into southern canyon sinkholes where the First Earth Wardens carved tectonic seals.',
        position: [316, 268],
        color: '#34D399',
        loreEntry:
          'When Astralis cracked during the First Upheaval, ancient Earth Wardens drove seven obsidian pillars deep into Terravora’s magma shelf, binding the continent above the churning sea and opening the sky-currents that lifted Aetheris.',
      },
      {
        id: 'sandstone_crossing',
        name: 'Sandstone Crossing',
        tier: 'settlement',
        role: 'Strait Ferry Landing Town (II-1)',
        description: 'Red-rock ferry landing linking Pelagos merchant caravels to Terravora’s western canyon highways.',
        position: [164, 114],
        color: '#F87171',
        occupiedByDarkness: true,
        enemyLevel: 31,
        recommendedCp: 40000,
        bossName: 'Dune-Reaver',
      },
      {
        id: 'terracotta_landing',
        name: 'Terracotta Landing',
        tier: 'settlement',
        role: 'Southwestern Clay-Bluff Village (II-2)',
        description: 'Red-clay coastal terrace south of Sandstone Crossing guarding the southwestern cliffside path.',
        position: [172, 178],
        color: '#F87171',
        occupiedByDarkness: true,
        enemyLevel: 32,
        recommendedCp: 44000,
        bossName: 'Silt-Stalker',
      },
      {
        id: 'terra_ii_2a',
        name: 'Red-Clay Drift',
        tier: 'settlement',
        role: 'Optional Flank Sector (II-2A)',
        description: 'Optional salt-flat smugglers’ bastion west of Terracotta Landing. Counts toward Terravora Liberation % without gating linear story battles.',
        position: [152, 150],
        color: '#FB923C',
        occupiedByDarkness: true,
        enemyLevel: 33,
        recommendedCp: 46000,
        bossName: 'Salt-Fang Bulwark',
        isOptionalBranch: true,
        branchLabel: 'II-2A',
      },
      {
        id: 'terra_ii_2b',
        name: 'Siltstone Ravine',
        tier: 'settlement',
        role: 'Optional Flank Sector (II-2B)',
        description: 'Optional canyon ambush trench southeast of Terracotta Landing. Counts toward Terravora Liberation % without gating linear story battles.',
        position: [164, 216],
        color: '#FB923C',
        occupiedByDarkness: true,
        enemyLevel: 34,
        recommendedCp: 48000,
        bossName: 'Ravine-Breaker',
        isOptionalBranch: true,
        branchLabel: 'II-2B',
      },
      {
        id: 'terra_ii_7a',
        name: 'Sunstone Ridge Pass',
        tier: 'settlement',
        role: 'Optional Plateau Garrison (II-7A)',
        description: 'Optional sunlit ridge redoubt overlooking the Great Pyramid approaches. Counts toward Terravora Liberation %.',
        position: [310, 72],
        color: '#FB923C',
        occupiedByDarkness: true,
        enemyLevel: 42,
        recommendedCp: 86000,
        bossName: 'Sunstone Shield-Chief',
        isOptionalBranch: true,
        branchLabel: 'II-7A',
      },
      {
        id: 'terra_ii_15a',
        name: 'Jade Basin Watch',
        tier: 'settlement',
        role: 'Optional Sinkhole Outpost (II-15A)',
        description: 'Optional mineral basin fortress east of Iron Bastion. Counts toward Terravora Liberation %.',
        position: [316, 192],
        color: '#FB923C',
        occupiedByDarkness: true,
        enemyLevel: 60,
        recommendedCp: 204000,
        bossName: 'Jade-Carapace Warden',
        isOptionalBranch: true,
        branchLabel: 'II-15A',
      },
      {
        id: 'ochre_terrace',
        name: 'Ochre Terrace',
        tier: 'settlement',
        role: 'Terraced Clay Village',
        description: 'Stepped canyon farming settlement nestled among sunlit olive slopes and sandstone arches.',
        position: [208, 142],
        color: '#F87171',
        occupiedByDarkness: true,
        enemyLevel: 44,
        recommendedCp: 88000,
        bossName: 'Terrace-Bane Husk',
      },
      {
        id: 'redrock_crossing',
        name: 'Redrock Crossing',
        tier: 'settlement',
        role: 'Northern Canyon Town',
        description: 'High plateau outpost town guarding the northern approach above the Great Pyramid.',
        position: [308, 44],
        color: '#F87171',
        occupiedByDarkness: true,
        enemyLevel: 39,
        recommendedCp: 108000,
        bossName: 'Redrock Pillager',
      },
      {
        id: 'mossforge_hollow',
        name: 'Mossforge Hollow',
        tier: 'settlement',
        role: 'Southern Jade Basin Town',
        description: 'Lush emerald valley village fed by warm canyon mineral springs south of the Mines.',
        position: [344, 228],
        color: '#F87171',
        occupiedByDarkness: true,
        enemyLevel: 62,
        recommendedCp: 185000,
        bossName: 'Blight-Root Colossal',
      },
      {
        id: 'coppervein_hold',
        name: 'Coppervein Hold',
        tier: 'settlement',
        role: 'Central-East Smelting Village',
        description: 'Bronze-smelting terrace village spanning the upper canyon road west of Amber Quarry.',
        position: [384, 78],
        color: '#F87171',
        occupiedByDarkness: true,
        enemyLevel: 66,
        recommendedCp: 222000,
        bossName: 'Smelter-Captain',
      },
      {
        id: 'amber_quarry',
        name: 'Amber Quarry',
        tier: 'settlement',
        role: 'Crystal Excavation Town',
        description: 'High plateau mining settlement famous for sun-amber ore veins and granite cranes.',
        position: [422, 100],
        color: '#F87171',
        occupiedByDarkness: true,
        enemyLevel: 68,
        recommendedCp: 240000,
        bossName: 'Quarry Lord',
      },
      {
        id: 'granite_spire',
        name: 'Granite Spire',
        tier: 'settlement',
        role: 'South-Central Shelf Town',
        description: 'High stepped granite stronghold overlooking the southeastern canyon shelf.',
        position: [404, 174],
        color: '#F87171',
        occupiedByDarkness: true,
        enemyLevel: 69,
        recommendedCp: 258000,
        bossName: 'Crag-Warden',
      },
      {
        id: 'basalt_reach',
        name: 'Basalt Reach',
        tier: 'settlement',
        role: 'Southeastern Sea-Stack Town',
        description: 'Wind-carved hexagonal basalt harbor clinging to Terravora’s far southeastern cliffs.',
        position: [468, 196],
        color: '#F87171',
        occupiedByDarkness: true,
        enemyLevel: 73,
        recommendedCp: 335000,
        bossName: 'Basalt Drake Matron',
      },
      {
        id: 'outpost_gorgewatch',
        name: 'Gorgewatch Keep',
        tier: 'outpost',
        role: 'Northwestern Cliff Fort',
        description: 'Stone watch-fortress perched along the northwestern ridge between Canyon Ward and Slaghammer.',
        position: [216, 34],
        color: '#C084FC',
        occupiedByDarkness: true,
        enemyLevel: 36,
        recommendedCp: 74000,
        bossName: 'Gorge Warden',
      },
      {
        id: 'outpost_slaghammer',
        name: 'Slaghammer Watch',
        tier: 'outpost',
        role: 'Northern Gorge Fort',
        description: 'Iron-spiked gorge fort guarding the northern cliffs above the Great Pyramid.',
        position: [264, 24],
        color: '#C084FC',
        occupiedByDarkness: true,
        enemyLevel: 41,
        recommendedCp: 160000,
        bossName: 'Smelter Commander',
      },
      {
        id: 'outpost_mudjaw',
        name: 'Mudjaw Redoubt',
        tier: 'outpost',
        role: 'Southern Mesa Camp',
        description: 'Fortified earthen trench-bastion commanding the southern mesa pass.',
        position: [386, 250],
        color: '#C084FC',
        occupiedByDarkness: true,
        enemyLevel: 64,
        recommendedCp: 205000,
        bossName: 'Mudjaw Warlord',
      },
      {
        id: 'outpost_ironmaw',
        name: 'Ironmaw Bastion',
        tier: 'outpost',
        role: 'Eastern Quarry Camp',
        description: 'Heavy iron-clad war camp overlooking the eastern caldera basin.',
        position: [466, 54],
        color: '#C084FC',
        occupiedByDarkness: true,
        enemyLevel: 72,
        recommendedCp: 285000,
        bossName: 'Ironmaw Over-Captain',
      },
      {
        id: 'earth_shrine_west',
        name: 'Strait Monolith Shrine',
        tier: 'shrine',
        role: 'Western Canyon Obelisk',
        description: 'A glowing amber-jade monolith perched above the Strait cliffs.',
        position: [178, 16],
        color: '#34D399',
      },
      {
        id: 'earth_shrine_mid',
        name: 'Pyramid Sun Obelisk',
        tier: 'shrine',
        role: 'Central Gorge Obelisk',
        description: 'Ancient sun-stone obelisk resonating with amber seams east of the Great Pyramid.',
        position: [344, 96],
        color: '#34D399',
      },
      {
        id: 'earth_shrine_east',
        name: 'Jade Plateau Shrine',
        tier: 'shrine',
        role: 'Eastern Earth Obelisk',
        description: 'An overgrown granite obelisk overlooking Terravora’s far eastern basalt cliffs.',
        position: [478, 156],
        color: '#34D399',
      },
      {
        id: 'geode_stratum_west',
        name: 'Amber Geode Vein',
        tier: 'wreck',
        role: 'Gatherable Quarry Vein',
        description: 'Exposed sunlit amber crystal cluster ready for quarry excavation (Stone, Ore & Earth materials).',
        position: [242, 60],
        color: '#FBBF24',
      },
      {
        id: 'geode_gorge_rift',
        name: 'Stonevein Crystal Seam',
        tier: 'wreck',
        role: 'Gatherable Gorge Vein',
        description: 'Rich mineral shelf along the south rim of Stonevein Gorge.',
        position: [296, 144],
        color: '#FBBF24',
      },
      {
        id: 'geode_quarry_east',
        name: 'Sun-Iron Ore Cache',
        tier: 'wreck',
        role: 'Gatherable Eastern Cache',
        description: 'Abandoned quarry barge brimming with refined ore and stone blocks.',
        position: [366, 162],
        color: '#FBBF24',
      },
      {
        id: 'geode_basalt_shelf',
        name: 'Basalt Relic Dig',
        tier: 'wreck',
        role: 'Gatherable Relic Deposit',
        description: 'Deep volcanic fissure exposing rare astral ore and fossilized earth shards.',
        position: [444, 154],
        color: '#FBBF24',
      },
      {
        id: 'quarry_gorge_span',
        name: 'Stonevein Lift-Bridge',
        tier: 'cove',
        role: 'Interactive Gorge Crossing',
        description: 'Ancient bronze winch-bridge spanning Stonevein Gorge west of the Great Pyramid.',
        position: [238, 104],
        color: '#F59E0B',
      },
      {
        id: 'earthforge_altar',
        name: 'Sunforge Relic Altar',
        tier: 'cove',
        role: 'Interactive Quarry Forge',
        description: 'Stepped earth-altar where quarry miners temper stone and amber ore.',
        position: [444, 114],
        color: '#F59E0B',
      },
    ],
  },
  {
    id: 'air',
    name: 'Aetheris',
    regionTitle: 'Chapter III · Shattered Sky Archipelago',
    element: 'Air',
    origin: 'Light',
    harbingerName: 'Zephyria',
    harbingerTitle: 'Harbinger · Sovereign of the Gale',
    lore: 'A shrouded archipelago of mostly disconnected floating sky islands above the Fallen Crown, an ancient sky-citadel that crashed into the ocean below and no longer rises. Features 3 future sky-dungeons.',
    position: [318, -74],
    primaryColor: 0x38bdf8,
    secondaryColor: 0xe2e8f0,
    glowColor: 0x7dd3fc,
    hexColor: '#7DD3FC',
    recommendedCp: 460000,
    biome: 'spire',
    links: [],
    specialFunction: {
      id: 'gale_blessing',
      title: 'Cloudspire Slipstream',
      actionLabel: 'Wind Charter (280g)',
      description: 'Harness Aetheris sky-currents to gather +6 Star Shards, +10 Essence, and +160 EXP.',
      goldCost: 280,
    },
    settlements: [
      {
        id: 'cloudspire_citadel',
        name: 'Cloudspire Citadel',
        tier: 'capital',
        role: 'Grand Central Sky Capital',
        description: 'A colossal alabaster sky-citadel suspended high above the Fallen Crown, anchored by rotating brass wind-rings and azure crystal engines.',
        position: [318, -74],
        elevationY: 25,
        color: '#E0F2FE',
        occupiedByDarkness: true,
        recommendedCp: 380000,
        bossName: 'Aether-Commander',
      },
      {
        id: 'halcyon_crown',
        name: 'Halcyon Crown',
        tier: 'city',
        role: 'Large Eastern Sky-Dominion',
        description: 'A massive disconnected eastern sky-island monastery of marble astrolabes hovering across open sky-chasms.',
        position: [404, -64],
        elevationY: 27,
        color: '#7DD3FC',
        occupiedByDarkness: true,
        recommendedCp: 410000,
        bossName: 'Gale Archon',
      },
      {
        id: 'zephyr_haven',
        name: 'Zephyr Haven',
        tier: 'city',
        role: 'Large Linked Western Sky-Dock',
        description: 'A spacious skyship bastion connected via shattered marble bridge to Cloudspire Citadel, welcoming air-skiffs from Pelagos.',
        position: [242, -52],
        elevationY: 19,
        color: '#7DD3FC',
        occupiedByDarkness: true,
        recommendedCp: 365000,
        bossName: 'Gale-Corsair',
      },
      {
        id: 'tempest_eyrie',
        name: 'Tempest Eyrie',
        tier: 'dungeon',
        role: 'Sky Dungeon (1 of 3)',
        description: 'The highest disconnected storm-peak of Aetheris, wreathed in lightning rings and cascading sky-falls.',
        position: [352, -142],
        elevationY: 33,
        color: '#C4B5FD',
        occupiedByDarkness: true,
        recommendedCp: 435000,
        bossName: 'Storm-Seraph',
      },
      {
        id: 'gale_archive',
        name: 'Gale Archive',
        tier: 'lore',
        role: 'Floating Wind-Chime Sanctuary',
        description: 'A tranquil disconnected sky-garden where bronze wind-chimes echo prophecies across open cloud channels.',
        position: [258, -126],
        elevationY: 28,
        color: '#67E8F9',
        loreEntry:
          'When Aetheris tore free from the northern cliffs, each shard island kept a humming Wind-Core in its roots. Though the marble bridges shattered into abyssal air, pilgrims cross by updraft sails and Aether beacons.',
      },
      {
        id: 'fallen_aether_crown',
        name: 'The Fallen Crown',
        tier: 'lore',
        role: 'Sunken Sea-Level Sky Island',
        description: 'A huge, half-submerged ancient island resting in the sea directly beneath Cloudspire Citadel, ringed by foaming reefs and snapped anchor chains.',
        position: [314, -69],
        elevationY: 2.8,
        color: '#94A3B8',
        loreEntry:
          'Long ago, the Fallen Crown bore the first Sky-Throne beneath Cloudspire. When its wind-core darkened and cracked, its brass anchor chains snapped and the colossal island plunged into the sea, forever grounded in the foaming impact reef.',
      },
      {
        id: 'cloudrest_isle',
        name: 'Cloudrest Isle',
        tier: 'settlement',
        role: 'Disconnected Misty Hamlet',
        description: 'A quiet isolated sky-atoll drifting above the Solstice Strait mist.',
        position: [208, -98],
        elevationY: 21,
        color: '#93C5FD',
        occupiedByDarkness: true,
        recommendedCp: 360000,
        bossName: 'Cloud-Wraith',
      },
      {
        id: 'featherfall_perch',
        name: 'Featherfall Perch',
        tier: 'settlement',
        role: 'Disconnected Southern Breeze Isle',
        description: 'A lush floating rock ledge suspended directly above the strait between Pelagos and Terravora.',
        position: [298, -14],
        elevationY: 16,
        color: '#93C5FD',
        occupiedByDarkness: true,
        recommendedCp: 390000,
        bossName: 'Sky-Harpy Queen',
      },
      {
        id: 'sunwind_atoll',
        name: 'Sunwind Atoll',
        tier: 'settlement',
        role: 'Far-East Floating Meadow',
        description: 'Sun-warmed grass terrace hanging untethered above the far eastern sea.',
        position: [436, -106],
        elevationY: 23,
        color: '#93C5FD',
        occupiedByDarkness: true,
        recommendedCp: 425000,
        bossName: 'Solaris Roc',
      },
      {
        id: 'outpost_stormtalon',
        name: 'Stormtalon Rock',
        tier: 'outpost',
        role: 'Disconnected Raider Sky-Rock',
        description: 'A jagged floating spire seized by sky-pirates launching raids over the southern cloud-line.',
        position: [372, -12],
        elevationY: 21,
        color: '#C084FC',
        occupiedByDarkness: true,
        recommendedCp: 405000,
        bossName: 'Stormtalon Raider',
      },
      {
        id: 'air_shrine_west',
        name: 'Drift-Ring Shrine',
        tier: 'shrine',
        role: 'Disconnected Sky Obelisk',
        description: 'A levitating turquoise stone ring hovering peacefully between Zephyr Haven and Terravora.',
        position: [262, -28],
        elevationY: 17,
        color: '#34D399',
      },
      {
        id: 'air_shrine_east',
        name: 'Horizon Gale Shrine',
        tier: 'shrine',
        role: 'Disconnected Cloud Obelisk',
        description: 'An eastern wind-crystal obelisk perched atop a needle-spire floating isle.',
        position: [422, -24],
        elevationY: 25,
        color: '#34D399',
      },
    ],
  },
  {
    id: 'free_city',
    name: 'Vaelor',
    regionTitle: 'Chapter IV · Land of the Free (Non-Elemental)',
    element: 'Free',
    origin: 'Free',
    harbingerName: 'Pyrothar Vanguard',
    harbingerTitle: 'Invasion Fleet · Fire Dominion',
    lore: 'An independent maritime free-city federation south of Pelagos, bound by neither elemental patron nor the Light. After Act III, the surging Fire Continent grows powerful enough to strike Vaelor, igniting Act IV.',
    position: [25, 196],
    primaryColor: 0x3f6212,
    secondaryColor: 0xd6d3d1,
    glowColor: 0x34d399,
    hexColor: '#34D399',
    enemyLevel: 120,
    recommendedCp: 720000,
    biome: 'meadow',
    links: [],
    settlements: [
      {
        id: 'vaelor_free_citadel',
        name: 'Freeport of Vaelor',
        tier: 'capital',
        role: 'Sovereign Free City (Act IV Shrouded)',
        description: 'An unaligned guild-republic of bronze viaducts and neutral merchant-knights, standing as the first target of the Fire Continent’s post-Act III offensive.',
        position: [25, 196],
        color: '#34D399',
      },
    ],
  },
  {
    id: 'fire',
    name: 'Pyrothar',
    regionTitle: 'Chapter V · The Fire Crescent (2.5× Pelagos)',
    element: 'Fire',
    origin: 'Light',
    harbingerName: 'Pyrothar Sovereign',
    harbingerTitle: 'Warlord of the Cinder Crescent',
    lore: 'A colossal C-shaped volcanic crescent island wrapping the entire western horizon of Pelagos at 2.5× Pelagos’s scale. Growing mighty after Act III, Pyrothar invades the Land of the Free before facing an all-out player assault in Act V.',
    position: [-365, 8],
    primaryColor: 0x7c2d12,
    secondaryColor: 0x241d21,
    glowColor: 0xf97316,
    hexColor: '#F97316',
    enemyLevel: 150,
    recommendedCp: 950000,
    biome: 'ruins',
    links: [],
    settlements: [
      {
        id: 'pyrothar_caldera',
        name: 'Cinder Crescent Forge',
        tier: 'capital',
        role: 'Fire Continent Heartland (Act V Shrouded)',
        description: 'The towering basalt caldera capital at the spine of the giant western Fire Crescent, serving as the objective of the Act V all-out assault after saving Vaelor.',
        position: [-365, 8],
        color: '#FB923C',
      },
    ],
  },
  {
    id: 'light_center',
    name: 'Solis-Aurelia',
    regionTitle: 'Chapter VI · Center of the Light',
    element: 'Light',
    origin: 'Light',
    harbingerName: 'The Dawn Arbiter',
    harbingerTitle: 'Warden · Center of the Light',
    lore: 'A grand luminous island continent beyond the eastern horizon where the true Center of the Light endures, holding the supreme Dawn Sanctum directly opposed to the Upside-Down Darkness.',
    position: [595, -24],
    primaryColor: 0xfde047,
    secondaryColor: 0xf8fafc,
    glowColor: 0xfef08a,
    hexColor: '#FEF08A',
    enemyLevel: 180,
    recommendedCp: 1350000,
    biome: 'shrine',
    links: [],
    settlements: [
      {
        id: 'solis_sanctum',
        name: 'Solis Dawn Sanctum',
        tier: 'capital',
        role: 'Center of the Light (Act VI Shrouded)',
        description: 'The radiant alabaster heartland where the primal Wellspring of Light stands watch over Astralis.',
        position: [595, -24],
        color: '#FEF08A',
      },
    ],
  },
];

export const TERRAVO_CAMPAIGN: PelagosCampaignStep[] = [
  { id: 'sandstone_crossing', settlementId: 'sandstone_crossing', orderLabel: 'II-1', title: 'Sandstone Crossing', bossName: 'Dune-Reaver', enemyLevel: 31, recommendedCp: 40000 },
  { id: 'terracotta_landing', settlementId: 'terracotta_landing', orderLabel: 'II-2', title: 'Terracotta Landing', bossName: 'Silt-Stalker', enemyLevel: 32, recommendedCp: 44000 },
  { id: 'canyon_ward', settlementId: 'canyon_ward', orderLabel: 'II-3', title: 'Canyon Ward', bossName: 'Strait Breaker', enemyLevel: 34, recommendedCp: 52000 },
  { id: 'outpost_gorgewatch', settlementId: 'outpost_gorgewatch', orderLabel: 'II-4', title: 'Gorgewatch Keep', bossName: 'Gorge Warden', enemyLevel: 36, recommendedCp: 62000 },
  { id: 'redrock_crossing', settlementId: 'redrock_crossing', orderLabel: 'II-5', title: 'Redrock Crossing', bossName: 'Redrock Pillager', enemyLevel: 39, recommendedCp: 74000 },
  { id: 'outpost_slaghammer', settlementId: 'outpost_slaghammer', orderLabel: 'II-6', title: 'Slaghammer Watch', bossName: 'Smelter Commander', enemyLevel: 41, recommendedCp: 86000 },
  { id: 'ochre_terrace', settlementId: 'ochre_terrace', orderLabel: 'II-7', title: 'Ochre Terrace', bossName: 'Terrace-Bane Husk', enemyLevel: 44, recommendedCp: 98000 },
  { id: 'ironroot_bastion_1', settlementId: 'ironroot_bastion', orderLabel: 'II-8', title: 'Iron Bastion - Outer Wall West', bossName: 'Outer Wall Siege-Captain', enemyLevel: 46, recommendedCp: 112000 },
  { id: 'ironroot_bastion_2', settlementId: 'ironroot_bastion', orderLabel: 'II-9', title: 'Iron Bastion - Great Gatehouse', bossName: 'Gatehouse Colossus', enemyLevel: 48, recommendedCp: 126000 },
  { id: 'ironroot_bastion_3', settlementId: 'ironroot_bastion', orderLabel: 'II-10', title: 'Iron Bastion - Wall Ramparts', bossName: 'Rampart Stone-Marshal', enemyLevel: 50, recommendedCp: 140000 },
  { id: 'ironroot_bastion_4', settlementId: 'ironroot_bastion', orderLabel: 'II-11', title: 'Iron Bastion - Agrarian Ring', bossName: 'Terrace Overseer', enemyLevel: 52, recommendedCp: 154000 },
  { id: 'ironroot_bastion_5', settlementId: 'ironroot_bastion', orderLabel: 'II-12', title: 'Iron Bastion - Middle Wall', bossName: 'Inner-Gate Bulwark', enemyLevel: 54, recommendedCp: 168000 },
  { id: 'ironroot_bastion_6', settlementId: 'ironroot_bastion', orderLabel: 'II-13', title: 'Iron Bastion - Artisan Ring', bossName: 'Foundry Ward-Captain', enemyLevel: 56, recommendedCp: 184000 },
  { id: 'ironroot_bastion_7', settlementId: 'ironroot_bastion', orderLabel: 'II-14', title: 'Iron Bastion - Upper Ring', bossName: 'Grand Dai-Captain', enemyLevel: 58, recommendedCp: 200000 },
  { id: 'ironroot_bastion_8', settlementId: 'ironroot_bastion', orderLabel: 'II-15', title: 'Iron Bastion - Royal Earth Palace', bossName: 'Stone Marshal', enemyLevel: 60, recommendedCp: 216000 },
  { id: 'mossforge_hollow', settlementId: 'mossforge_hollow', orderLabel: 'II-16', title: 'Mossforge Hollow', bossName: 'Blight-Root Colossal', enemyLevel: 62, recommendedCp: 232000 },
  { id: 'outpost_mudjaw', settlementId: 'outpost_mudjaw', orderLabel: 'II-17', title: 'Mudjaw Redoubt', bossName: 'Mudjaw Warlord', enemyLevel: 64, recommendedCp: 246000 },
  { id: 'coppervein_hold', settlementId: 'coppervein_hold', orderLabel: 'II-18', title: 'Coppervein Hold', bossName: 'Smelter-Captain', enemyLevel: 66, recommendedCp: 260000 },
  { id: 'amber_quarry', settlementId: 'amber_quarry', orderLabel: 'II-19', title: 'Amber Quarry', bossName: 'Quarry Lord', enemyLevel: 68, recommendedCp: 274000 },
  { id: 'granite_spire', settlementId: 'granite_spire', orderLabel: 'II-20', title: 'Granite Spire', bossName: 'Crag-Warden', enemyLevel: 69, recommendedCp: 288000 },
  { id: 'cragspire_city', settlementId: 'cragspire_city', orderLabel: 'II-21', title: 'Cragspire City', bossName: 'Ironvein Warden', enemyLevel: 70, recommendedCp: 302000 },
  { id: 'outpost_ironmaw', settlementId: 'outpost_ironmaw', orderLabel: 'II-22', title: 'Ironmaw Bastion', bossName: 'Ironmaw Over-Captain', enemyLevel: 72, recommendedCp: 316000 },
  { id: 'basalt_reach', settlementId: 'basalt_reach', orderLabel: 'II-23', title: 'Basalt Reach', bossName: 'Basalt Drake Matron', enemyLevel: 73, recommendedCp: 328000 },
  { id: 'sunforge_citadel', settlementId: 'sunforge_citadel', orderLabel: 'II-24', title: 'Sunforge Citadel', bossName: 'Sunforge Archon', enemyLevel: 74, recommendedCp: 338000 },
  { id: 'earth_harbinger', settlementId: 'split_mesa_crag', orderLabel: 'II-25', title: 'Split Mesa Crag', bossName: 'Bramok, Titan of the Split Mesa', enemyLevel: 75, recommendedCp: 350000 },
];

/**
 * Hidden Endgame Continent: stays hidden until all realms exist and are reclaimed.
 */
export const HIDDEN_CHAOS_CONTINENT: ContinentDef = {
  id: 'chaos',
  name: 'Abyssal Chaos Spire',
  regionTitle: 'Hidden Seat of the Eclipse',
  element: 'Chaos',
  origin: 'Nexus',
  harbingerName: 'The Chaos Gods',
  harbingerTitle: 'Architects of the Eclipse',
  lore: 'Beyond the shattered eastern horizon lies the hidden throne of the Chaos Gods.',
  position: [505, -140],
  primaryColor: 0x3b1b32,
  secondaryColor: 0x1a0f1f,
  glowColor: 0xf43f5e,
  hexColor: '#F43F5E',
  enemyLevel: 100,
  recommendedCp: 620000,
  biome: 'spire',
  links: [],
};

export interface PoiAccessGateResult {
  unlocked: boolean;
  requirementLabel: string;
  stageId: number;
}

export function getPoiAccessGate(
  settlementId: string,
  progress: {
    reclaimedContinents: string[];
    liberatedNodes: string[];
    clearedOutposts: string[];
    minesHighestSubFloor?: number;
  }
): PoiAccessGateResult {
  // The Deep Mines: unlocks after clearing II-3 (Canyon Ward)
  if (settlementId === 'terrav_mines') {
    const earthCleared = progress.reclaimedContinents.includes('earth');
    const unlocked =
      earthCleared ||
      progress.liberatedNodes.includes('canyon_ward') ||
      progress.liberatedNodes.includes('canyon_ward_2');
    return {
      unlocked,
      requirementLabel: 'Clear Canyon Ward (II-3)',
      stageId: 56,
    };
  }
  // Dungeon 1 of Terravora (The Great Sun-Stone Pyramid): unlocks after clearing II-4 (Gorgewatch Keep)
  if (settlementId === 'sun_pyramid') {
    const earthCleared = progress.reclaimedContinents.includes('earth');
    const unlocked =
      earthCleared ||
      progress.clearedOutposts.includes('outpost_gorgewatch') ||
      progress.liberatedNodes.includes('outpost_gorgewatch');
    return {
      unlocked,
      requirementLabel: 'Clear Gorgewatch Keep (II-4)',
      stageId: 56,
    };
  }
  // Dungeon 2 of Terravora (Jade Fault Sanctum): unlocks after clearing II-15 (Iron Bastion)
  if (settlementId === 'jade_fault_sanctum') {
    const earthCleared = progress.reclaimedContinents.includes('earth');
    const unlocked =
      earthCleared ||
      progress.liberatedNodes.includes('ironroot_bastion_8') ||
      progress.liberatedNodes.includes('ironroot_bastion');
    return {
      unlocked,
      requirementLabel: 'Clear Iron Bastion (II-15)',
      stageId: 56,
    };
  }
  // Dungeon 3 of Terravora (Obsidian Sunforge Core): unlocks after clearing II-22 (Ironmaw Bastion)
  if (settlementId === 'obsidian_sunforge_core') {
    const earthCleared = progress.reclaimedContinents.includes('earth');
    const unlocked =
      earthCleared ||
      progress.clearedOutposts.includes('outpost_ironmaw') ||
      progress.liberatedNodes.includes('outpost_ironmaw');
    return {
      unlocked,
      requirementLabel: 'Clear Ironmaw Bastion (II-22)',
      stageId: 56,
    };
  }
  // Optional Terravora Branch Sectors (II-2A, II-2B, II-7A, II-15A): excluded from linear story, count toward Liberation %
  if (settlementId === 'terra_ii_2a' || settlementId === 'terra_ii_2b') {
    const unlocked =
      progress.reclaimedContinents.includes('earth') ||
      progress.liberatedNodes.includes('terracotta_landing');
    return {
      unlocked,
      requirementLabel: 'Clear Terracotta Landing (II-2)',
      stageId: 56,
    };
  }
  if (settlementId === 'terra_ii_7a') {
    const unlocked =
      progress.reclaimedContinents.includes('earth') ||
      progress.liberatedNodes.includes('redrock_crossing');
    return {
      unlocked,
      requirementLabel: 'Clear Redrock Crossing (II-5)',
      stageId: 56,
    };
  }
  if (settlementId === 'terra_ii_15a') {
    const unlocked =
      progress.reclaimedContinents.includes('earth') ||
      progress.liberatedNodes.includes('mossforge_hollow');
    return {
      unlocked,
      requirementLabel: 'Clear Mossforge Hollow (II-16)',
      stageId: 56,
    };
  }
  // Earth & Air shrines, lore sanctuaries, geodes & interactibles are explorable once their continent is unlocked
  if (
    settlementId.startsWith('earth_') ||
    settlementId.startsWith('air_') ||
    settlementId.startsWith('geode_') ||
    settlementId === 'quarry_gorge_span' ||
    settlementId === 'earthforge_altar' ||
    settlementId === 'obsidian_roots_temple' ||
    settlementId === 'gale_archive' ||
    settlementId === 'fallen_aether_crown'
  ) {
    return { unlocked: true, requirementLabel: 'Astralis', stageId: 1 };
  }
  if (progress.reclaimedContinents.includes('water')) {
    return { unlocked: true, requirementLabel: 'Pelagos', stageId: 1 };
  }
  const hasLib = (id: string) =>
    progress.liberatedNodes.includes(id) || progress.clearedOutposts.includes(id);

  switch (settlementId) {
    case 'wreck_galleon':
      return {
        unlocked: hasLib('valenport_prologue') && hasLib('mistwatch'),
        requirementLabel: 'Mistwatch (Pelagos I-1)',
        stageId: 18,
      };
    case 'smugglers_cove':
      return {
        unlocked: hasLib('mistwatch'),
        requirementLabel: 'Mistwatch (Pelagos I-1)',
        stageId: 18,
      };
    case 'tide_shrine_west':
      return {
        unlocked: hasLib('tidehollow'),
        requirementLabel: 'Tidehollow (Pelagos I-3)',
        stageId: 24,
      };
    case 'glass_tide_cathedral':
      return {
        unlocked: hasLib('tidehollow') || hasLib('reef_trade_city'),
        requirementLabel: 'Tidehollow (Pelagos I-3)',
        stageId: 24,
      };
    case 'wreck_barge':
      return {
        unlocked: hasLib('reef_trade_city'),
        requirementLabel: 'Reef City (Pelagos I-5)',
        stageId: 30,
      };
    case 'tide_shrine_north':
      return {
        unlocked: hasLib('reedford'),
        requirementLabel: 'Reedford (Pelagos I-6)',
        stageId: 35,
      };
    case 'wreck_schooner':
      return {
        unlocked: hasLib('amberfin_pier') || hasLib('saltwind_reach'),
        requirementLabel: 'Amberfin Pier (Pelagos I-9)',
        stageId: 44,
      };
    case 'tide_shrine_east':
      return {
        unlocked: hasLib('saltwind_reach') || hasLib('solstice_harbor'),
        requirementLabel: 'Saltwind Reach (Pelagos I-10)',
        stageId: 47,
      };
    default:
      return { unlocked: true, requirementLabel: 'Pelagos', stageId: 1 };
  }
}
