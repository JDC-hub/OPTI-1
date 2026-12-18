import {
  ContractSealId,
  EnemyArchetype,
  EnemyTier,
  EquipSlot,
  GameState,
  GearClassVariant,
  GearItem,
  Rarity,
  SkillElement,
} from '../types/game';
import {
  CAULDRON_BREWS,
  GEAR_CATALOG,
  STONE_DUNGEON_STAGES,
  TERRAVO_STORY_MONSTERS,
  WOOD_DUNGEON_STAGES,
  createGearFromEntry,
  getWorldBossStats,
  hasTerravoraUnlocked,
} from './gameData';
import { CATHEDRAL_WINGS, getCathedralFloorDef } from './cathedralData';
import { DUNGEON_RELICS } from './dungeonData';
import {
  CONTRACT_SEALS,
  MERCENARIES,
  MERCENARY_TROOP_TYPES,
  isSealUnlocked,
} from './mercenaryData';
import { MINES_STRATA, getMinesSubFloorDef } from './minesData';
import {
  CONTINENTS,
  HIDDEN_CHAOS_CONTINENT,
  PELAGOS_CONTRACTS,
  TERRAVO_CAMPAIGN,
  getPoiAccessGate,
} from './worldMapData';
import type { GameFactionId } from '../components/FactionLogo';

export type CodexActId = 'act1' | 'act2';
export type CodexEnemyActId = CodexActId | 'eclipse';
export type CodexEnemySpecies = 'Human' | 'Monster' | 'Construct' | 'Cosmic';

export interface CodexGearEntry {
  id: string;
  act: CodexActId;
  slot: EquipSlot;
  tier: number;
  rarity: Rarity;
  classVariant: GearClassVariant;
  styleVariant: number;
  name: string;
  lore: string;
  dropSource: string;
  setId?: string;
  minGearLevel: number;
  maxGearLevel: number;
  lockedGearLevel?: number;
  sampleItem: GearItem;
}

export const CODEX_GEAR: CodexGearEntry[] = GEAR_CATALOG.filter((e) => !e.legacyArchived).map(
  (entry) => ({
    id: entry.id,
    act: (entry.act ?? (entry.tier >= 2 ? 'act2' : 'act1')) as CodexActId,
    slot: entry.slot,
    tier: entry.tier,
    rarity: entry.rarity,
    classVariant: entry.classVariant,
    styleVariant: entry.styleVariant,
    name: entry.name,
    lore: entry.lore,
    dropSource: entry.dropSource,
    setId: entry.setId,
    minGearLevel: entry.minGearLevel,
    maxGearLevel: entry.maxGearLevel,
    lockedGearLevel: entry.lockedGearLevel,
    sampleItem: createGearFromEntry(entry, entry.lockedGearLevel ?? entry.maxGearLevel),
  })
);

export type CodexEnemyCategory =
  | 'regular'
  | 'elite'
  | 'miniboss'
  | 'boss'
  | 'continent_boss'
  | 'overlord';

export interface CodexEnemyPersona {
  name: string;
  location: string;
  note?: string;
  recommendedCp?: number;
  mercenaryId?: string;
  aliases?: string[];
}

export type CodexEnemyRoute =
  | {
      kind: 'story';
      stageId: number;
      minHighestStage?: number;
      label: string;
      lockReason?: string;
    }
  | {
      kind: 'world_node';
      continentId: 'water' | 'earth';
      nodeId: string;
      label: string;
      poiGateId?: string;
      requiresWaterReclaimed?: boolean;
      minTerraStep?: number;
      lockReason?: string;
    }
  | {
      kind: 'cathedral';
      minFloor: number;
      label: string;
    }
  | {
      kind: 'mines';
      minSubFloor: number;
      label: string;
    }
  | {
      kind: 'frostcrown';
      difficulty: 'normal' | 'hard';
      label: string;
    }
  | {
      kind: 'material';
      tab: 'wood' | 'stone';
      minStageId: number;
      minHighestStage: number;
      label: string;
    }
  | {
      kind: 'mercenary';
      sealId?: ContractSealId;
      label: string;
    }
  | {
      kind: 'order';
      orderNodeId?: string;
      minHighestStage?: number;
      label: string;
    }
  | {
      kind: 'town_raid';
      factionId: string;
      label: string;
    }
  | {
      kind: 'realm_boss';
      targetId: string;
      label: string;
    }
  | {
      kind: 'future_unimplemented';
      label: string;
      lockReason: string;
    };

export interface CodexEnemyAvailability {
  available: boolean;
  actionLabel: string;
  lockReason?: string;
  route: CodexEnemyRoute;
}

export interface CodexEnemyEntry {
  id: string;
  act: CodexEnemyActId;
  name: string;
  category: CodexEnemyCategory;
  tier: EnemyTier;
  archetype: EnemyArchetype;
  biome: 'meadow' | 'woods' | 'ruins' | 'shrine' | 'spire';
  element: SkillElement | 'Chaos';
  faction: GameFactionId;
  species?: CodexEnemySpecies;
  mercenaryId?: string;
  troopTypeId?: string;
  bossPortraitId?: string;
  location: string;
  factionNote?: string;
  recommendedCp: number;
  hp: number;
  atk: number;
  lore: string;
  drops: string;
  aliases: string[];
  personas?: CodexEnemyPersona[];
  route: CodexEnemyRoute;
}

function toCodexSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
}

function buildStageStat(cp: number, multHp: number, multAtk: number) {
  const s = getWorldBossStats(cp);
  return {
    hp: Math.round(s.enemyHp * multHp),
    atk: Math.round(s.enemyAtk * multAtk),
  };
}

// =====================================================================
// ACT I — PELAGOS STORY, OUTPOSTS, TOWNS, HQS & FROSTBOUND (CONSOLIDATED)
// =====================================================================

const pelagosCoreEntries: CodexEnemyEntry[] = [
  // ---- BANDITS (Human) ----
  {
    id: 'bandit_pelagos_brigand',
    act: 'act1',
    name: 'Pelagos Brigand',
    category: 'regular',
    tier: 'regular',
    archetype: 'corsair',
    biome: 'ruins',
    element: 'Ash',
    faction: 'bandits',
    species: 'Human',
    location: 'Valenport Outskirts · Reedford · Redhand Fortress · Bandit Raids',
    factionNote: 'Human Brigands · Pooled Troop Type (4 Personas)',
    recommendedCp: 420,
    hp: 95,
    atk: 12,
    lore: 'Opportunistic human cutthroats and harbor highwaymen raiding caravans and palisades across Pelagos.',
    drops: 'Gold · Timber Wood · Quarry Stone · Ore',
    aliases: [
      'pelagos brigand',
      'aqueduct scout',
      'fordland marauder',
      'redhand marauder',
      'iron-cutthroat raider',
    ],
    personas: [
      {
        name: 'Aqueduct Scout',
        location: 'Prologue IV (Stage 10–13) · Pelagos I-18',
        note: 'Valenport Outskirts Scout',
        recommendedCp: 420,
      },
      {
        name: 'Fordland Marauder',
        location: 'Pelagos I-6 (Reedford) · Pelagos I-12 · Cathedral F41–50',
        note: 'River Crossing Brigand',
        recommendedCp: 9500,
      },
      {
        name: 'Redhand Marauder',
        location: 'Redhand Fortress (Bandit HQ)',
        note: 'Fortress Vanguard',
        recommendedCp: 37500,
      },
      {
        name: 'Iron-Cutthroat Raider',
        location: 'Pelagos Bandit Town Raids',
        note: 'Redhand Town Raider',
        recommendedCp: 14000,
      },
    ],
    route: {
      kind: 'story',
      stageId: 10,
      minHighestStage: 10,
      label: 'Battle in Story Stage 10',
      lockReason: 'Reach Story Stage 10 (Prologue IV) first',
    },
  },
  {
    id: 'elite_bazaar_shade_cut',
    act: 'act1',
    name: 'Bazaar Shade-Cut',
    category: 'elite',
    tier: 'elite',
    archetype: 'corsair',
    biome: 'ruins',
    element: 'Shadow',
    faction: 'bandits',
    species: 'Human',
    location: 'Prologue II (Stage 4–6) · Mistwatch (I-1) · Amberfin Pier (I-9)',
    factionNote: 'Human Enforcers · Story Elite',
    recommendedCp: 150,
    hp: 75,
    atk: 11,
    lore: 'Armored human street-enforcers and black-market duelists operating across Pelagos ports.',
    drops: 'Gold · Skill Essence · Forging Ore',
    aliases: ['bazaar shade-cut'],
    route: {
      kind: 'story',
      stageId: 4,
      minHighestStage: 4,
      label: 'Battle in Story Stage 4',
      lockReason: 'Reach Story Stage 4 (Prologue II) first',
    },
  },
  {
    id: 'elite_iron_prow_enforcer',
    act: 'act1',
    name: 'Iron-Prow Enforcer',
    category: 'elite',
    tier: 'elite',
    archetype: 'siege',
    biome: 'ruins',
    element: 'Ash',
    faction: 'bandits',
    species: 'Human',
    location: 'Prologue IV–V (Stage 10–17) · Reedford (I-6)',
    factionNote: 'Human Enforcers · Story Elite',
    recommendedCp: 420,
    hp: 138,
    atk: 14,
    lore: 'Shield-carrying human dock-enforcers fortifying aqueduct gates and harbor approaches.',
    drops: 'Gold · Skill Essence · Forging Ore',
    aliases: ['iron-prow enforcer'],
    route: {
      kind: 'story',
      stageId: 10,
      minHighestStage: 10,
      label: 'Battle in Story Stage 10',
      lockReason: 'Reach Story Stage 10 (Prologue IV) first',
    },
  },
  {
    id: 'bandit_redhand_siege_captain',
    act: 'act1',
    name: 'Redhand Siege Captain',
    category: 'miniboss',
    tier: 'miniboss',
    archetype: 'siege',
    biome: 'ruins',
    element: 'Ash',
    faction: 'bandits',
    species: 'Human',
    location: 'Redhand Fortress · Wave 2 Elite Guard',
    factionNote: 'Human Bandit · Siege Officer',
    recommendedCp: 37500,
    hp: Math.round(getWorldBossStats(37500).enemyHp * 1.55),
    atk: Math.round(getWorldBossStats(37500).enemyAtk * 1.15),
    lore: 'Plate-clad human bandit lieutenant directing siege wagons and iron catapults from Redhand’s inner courtyard.',
    drops: 'Timber Wood · Quarry Stone · Star Shards · Rare Gear',
    aliases: ['redhand siege captain'],
    route: {
      kind: 'world_node',
      continentId: 'water',
      nodeId: 'megacamp_redhand',
      label: 'Raid Redhand Fortress',
    },
  },
  {
    id: 'bandit_warchief_garrick_redhand',
    act: 'act1',
    name: 'Redhand Warchief',
    category: 'boss',
    tier: 'boss',
    archetype: 'siege',
    biome: 'ruins',
    element: 'Ash',
    faction: 'bandits',
    species: 'Human',
    bossPortraitId: 'megacamp_redhand',
    location: 'Redhand Fortress (Bandit HQ) · Bandit Town Raids',
    factionNote: 'Human Bandit Sovereign · Raid HQ Boss',
    recommendedCp: 37500,
    hp: getWorldBossStats(37500).bossBattleHp,
    atk: getWorldBossStats(37500).bossBattleAtk,
    lore: 'Ruthless human warlord uniting Pelagos cutthroats behind Redhand Fortress. Defeating him suppresses Bandit raids for 15 minutes.',
    drops: '20 Star Shards · Timber · Stone · Prayer Seal · 15m Bandit Raid Suppression',
    aliases: ['redhand warchief', 'warchief garrick redhand', 'garrick redhand'],
    route: {
      kind: 'world_node',
      continentId: 'water',
      nodeId: 'megacamp_redhand',
      label: 'Raid Redhand Fortress',
    },
  },

  // ---- CORSAIRS (Human / Sea Raiders) ----
  {
    id: 'corsair_black_sail',
    act: 'act1',
    name: 'Black-Sail Corsair',
    category: 'regular',
    tier: 'regular',
    archetype: 'corsair',
    biome: 'ruins',
    element: 'Blight',
    faction: 'corsairs',
    species: 'Human',
    location: "Valenport Market · Pelagos Ports · Smuggler's Cove · Escorts · Corsair Raids",
    factionNote: 'Corsair Armada · Pooled Troop Type (5 Personas)',
    recommendedCp: 150,
    hp: 52,
    atk: 9,
    lore: 'Seasoned human privateers, smugglers, and boarding-deck marauders sailing under the Black-Sail Armada banner.',
    drops: 'Gold · Wood · Stone · Gear · Escort Spoils',
    aliases: [
      'black-sail corsair',
      'black-sail marauder',
      'black-sail deckhand',
      'corsair cutthroat',
      'corsair sea-raider',
    ],
    personas: [
      {
        name: 'Black-Sail Corsair',
        location: 'Prologue II (Stage 4–6) · Prologue V · Pelagos I-5 & I-9',
        note: 'Mainline Armada Boarding Guard',
        recommendedCp: 150,
      },
      {
        name: 'Black-Sail Marauder',
        location: 'Pelagos Town Raids (Corsair Armada)',
        note: 'Harbor Landing Party',
        recommendedCp: 12000,
      },
      {
        name: 'Black-Sail Deckhand',
        location: 'Reedford Contract · Pelagos Map',
        note: 'Barge Hijacker',
        recommendedCp: 11000,
      },
      {
        name: 'Corsair Cutthroat',
        location: "Smuggler's Cove · Offshore Pelagos",
        note: 'Black-Market Vault Guard',
        recommendedCp: 2300,
      },
      {
        name: 'Corsair Sea-Raider',
        location: 'Pelagos Caravan & Escort Routes',
        note: 'Road Ambush Raider',
        recommendedCp: 4400,
      },
    ],
    route: {
      kind: 'story',
      stageId: 4,
      minHighestStage: 4,
      label: 'Battle in Story Stage 4',
      lockReason: 'Reach Story Stage 4 (Prologue II) first',
    },
  },
  {
    id: 'corsair_raid_captain',
    act: 'act1',
    name: 'Corsair Raid Captain',
    category: 'miniboss',
    tier: 'miniboss',
    archetype: 'corsair',
    biome: 'ruins',
    element: 'Blight',
    faction: 'corsairs',
    species: 'Human',
    location: 'Mistwatch · Reedford · Amberfin Pier · Saltwind Reach · Escorts',
    factionNote: 'Corsair Armada · Pooled Officer Type (5 Personas)',
    recommendedCp: 4400,
    hp: getWorldBossStats(4400).bossBattleHp,
    atk: getWorldBossStats(4400).bossBattleAtk,
    lore: 'Veteran human quartermasters and privateer deck captains leading Corsair harbor blockades and road ambushes.',
    drops: 'Gold · Star Shards · Settlement Liberation & Escort Spoils',
    aliases: [
      'corsair raid captain',
      'corsair quartermaster',
      'quartermaster vane',
      'gloomstalker captain',
      'dusk-corsair mate',
      'salt-ash reaver',
      'ambush captain',
    ],
    personas: [
      {
        name: 'Gloomstalker Captain',
        location: 'Mistwatch · Western Cape',
        note: 'Lighthouse Occupier',
        recommendedCp: 4400,
      },
      {
        name: 'Corsair Quartermaster',
        location: 'Reedford Contract & Corsair Town Raids',
        note: 'Armada Raid Commander',
        recommendedCp: 11000,
        aliases: ['quartermaster vane'],
      },
      {
        name: 'Dusk-Corsair Mate',
        location: 'Amberfin Pier · Southeastern Ferry',
        note: 'Ferry Slip Commander',
        recommendedCp: 23800,
      },
      {
        name: 'Salt-Ash Reaver',
        location: 'Saltwind Reach · Eastern Cliffs',
        note: 'Salt Terrace Raider',
        recommendedCp: 26800,
      },
      {
        name: 'Settlement Ambush Captain',
        location: 'Pelagos Caravan & Escort Missions',
        note: 'Named after the escorted settlement',
        recommendedCp: 4400,
      },
    ],
    route: {
      kind: 'world_node',
      continentId: 'water',
      nodeId: 'mistwatch',
      label: 'Battle at Mistwatch (Pelagos Map)',
    },
  },
  {
    id: 'miniboss_vaelor_reef_occupier',
    act: 'act1',
    name: 'Reef Occupier',
    category: 'miniboss',
    tier: 'miniboss',
    archetype: 'corsair',
    biome: 'woods',
    element: 'Shadow',
    faction: 'corsairs',
    species: 'Monster',
    bossPortraitId: 'reef_trade_city',
    location: 'Pelagos I-3 (Tidehollow) · Pelagos I-5 (Reef Trade City)',
    factionNote: 'Corsair Armada · Harbor Warlord',
    recommendedCp: 7600,
    ...buildStageStat(7600, 1.4, 1.2),
    lore: 'Notorious harbor warlord seizing Pelagos’ central maritime vaults behind barricaded piers.',
    drops: 'Gold · Star Shards · Prayer Seal · Rare Gear',
    aliases: ['reef occupier', 'vaelor, reef occupier'],
    route: {
      kind: 'story',
      stageId: 26,
      minHighestStage: 26,
      label: 'Battle in Stage 26 (I-3)',
      lockReason: 'Reach Story Stage 26 (Pelagos I-3) first',
    },
  },
  {
    id: 'boss_outpost_dreadreef',
    act: 'act1',
    name: 'Tide-Reaver',
    category: 'miniboss',
    tier: 'miniboss',
    archetype: 'corsair',
    biome: 'ruins',
    element: 'Blight',
    faction: 'corsairs',
    species: 'Monster',
    bossPortraitId: 'outpost_dreadreef',
    location: 'Dreadreef Encampment · Pelagos Map',
    factionNote: 'Corsair Armada · Raid Captain',
    recommendedCp: 2100,
    hp: getWorldBossStats(2100).bossBattleHp,
    atk: getWorldBossStats(2100).bossBattleAtk,
    lore: 'Corsair reaver holding the western sea-cliffs outside Reef Trade City.',
    drops: 'Gold · Star Shards · Prayer Seal · Outpost Liberation',
    aliases: ['tide-reaver', 'mordak, tide-reaver'],
    route: {
      kind: 'world_node',
      continentId: 'water',
      nodeId: 'outpost_dreadreef',
      label: 'Raid Dreadreef Encampment',
    },
  },
  {
    id: 'boss_smugglers_cove',
    act: 'act1',
    name: 'Black-Sail Captain',
    category: 'miniboss',
    tier: 'miniboss',
    archetype: 'corsair',
    biome: 'ruins',
    element: 'Shadow',
    faction: 'corsairs',
    species: 'Human',
    bossPortraitId: 'smugglers_cove',
    location: "Smuggler's Cove · Offshore Pelagos",
    factionNote: 'Corsair Armada · Shadow Privateer',
    recommendedCp: 2300,
    hp: getWorldBossStats(2300).bossBattleHp,
    atk: getWorldBossStats(2300).bossBattleAtk,
    lore: 'Infamous human black-market buccaneer stashing salvaged relics on a hidden southwestern isle.',
    drops: 'Gold · Star Shards · Prayer Seal · Black-Market T0 Gear',
    aliases: ['black-sail captain', 'captain marlowe, black-sail', 'captain marlowe'],
    route: {
      kind: 'world_node',
      continentId: 'water',
      nodeId: 'smugglers_cove',
      poiGateId: 'smugglers_cove',
      label: "Go to Smuggler's Cove",
    },
  },

  // ---- PELAGOS WILDS (Beasts & Sea Monsters) ----
  {
    id: 'mob_reef_sea_drake',
    act: 'act1',
    name: 'Reef Sea-Drake',
    category: 'regular',
    tier: 'regular',
    archetype: 'beast',
    biome: 'woods',
    element: 'Blight',
    faction: 'wilds',
    species: 'Monster',
    location: 'Pelagos I-2 (Shellcove) · Pelagos I-4 · Thalassa Escorts',
    factionNote: 'Pelagos Wilds · Coastal Beast',
    recommendedCp: 5300,
    ...buildStageStat(5300, 1.0, 1.0),
    lore: 'Barnacle-plated coastal reptile hunting in shallow pearl lagoons and kelp reefs.',
    drops: 'Gold · Forging Ore · Gear',
    aliases: ['reef sea-drake'],
    route: {
      kind: 'story',
      stageId: 21,
      minHighestStage: 21,
      label: 'Battle in Stage 21 (I-2)',
      lockReason: 'Reach Story Stage 21 (Pelagos I-2) first',
    },
  },
  {
    id: 'elite_coral_spine_lurker',
    act: 'act1',
    name: 'Coral-Spine Lurker',
    category: 'elite',
    tier: 'elite',
    archetype: 'beast',
    biome: 'woods',
    element: 'Blight',
    faction: 'wilds',
    species: 'Monster',
    location: 'Pelagos I-2 (Shellcove) · Pelagos I-5 · Pelagos I-8',
    factionNote: 'Pelagos Wilds · Reef Predator Elite',
    recommendedCp: 5300,
    ...buildStageStat(5300, 1.45, 1.18),
    lore: 'Venom-spined reef predator camouflaged among sunken stone breakwaters.',
    drops: 'Gold · Skill Essence · Ore',
    aliases: ['coral-spine lurker'],
    route: {
      kind: 'story',
      stageId: 21,
      minHighestStage: 21,
      label: 'Battle in Stage 21 (I-2)',
      lockReason: 'Reach Story Stage 21 (Pelagos I-2) first',
    },
  },
  {
    id: 'miniboss_razorfin_raider',
    act: 'act1',
    name: 'Razorfin Raider',
    category: 'miniboss',
    tier: 'miniboss',
    archetype: 'beast',
    biome: 'woods',
    element: 'Blight',
    faction: 'wilds',
    species: 'Monster',
    location: 'Pelagos I-1 (Mistwatch) · Pelagos I-2 (Shellcove) · Pelagos I-4',
    factionNote: 'Pelagos Wilds · Reef Mini-Boss',
    recommendedCp: 4200,
    ...buildStageStat(4200, 1.9, 1.25),
    lore: 'Aggressive coastal beast-alpha driving amphibious packs onto Pelagos piers.',
    drops: 'Gold · Star Shards · Rare Gear',
    aliases: ['razorfin raider'],
    route: {
      kind: 'story',
      stageId: 20,
      minHighestStage: 20,
      label: 'Battle in Stage 20 (I-1)',
      lockReason: 'Reach Story Stage 20 (Pelagos I-1) first',
    },
  },
  {
    id: 'town_blight_hound_alpha',
    act: 'act1',
    name: 'Blight-Hound Alpha',
    category: 'miniboss',
    tier: 'miniboss',
    archetype: 'beast',
    biome: 'meadow',
    element: 'Blight',
    faction: 'wilds',
    species: 'Monster',
    location: 'Lumenbrook · Basin Granary',
    factionNote: 'Pelagos Wilds · Town Occupier',
    recommendedCp: 20800,
    hp: getWorldBossStats(20800).bossBattleHp,
    atk: getWorldBossStats(20800).bossBattleAtk,
    lore: 'Void-tainted alpha hound leading ferocious packs through Lumenbrook’s riverside granaries.',
    drops: 'Gold · Star Shards · Lumenbrook Liberation',
    aliases: ['blight-hound alpha'],
    route: {
      kind: 'world_node',
      continentId: 'water',
      nodeId: 'lumenbrook',
      label: 'Battle at Lumenbrook',
    },
  },
  {
    id: 'boss_seadrake',
    act: 'act1',
    name: 'Razorfin Matriarch',
    category: 'miniboss',
    tier: 'miniboss',
    archetype: 'beast',
    biome: 'ruins',
    element: 'Blight',
    faction: 'wilds',
    species: 'Monster',
    bossPortraitId: 'outpost_dreadreef',
    location: 'Pelagos Contract · Shellcove Coast',
    factionNote: 'Pelagos Wilds · Tide-Blighted Leviathan',
    recommendedCp: PELAGOS_CONTRACTS[0].recommendedCp,
    hp: getWorldBossStats(PELAGOS_CONTRACTS[0].recommendedCp).bossBattleHp,
    atk: getWorldBossStats(PELAGOS_CONTRACTS[0].recommendedCp).bossBattleAtk,
    lore: 'Blight-tainted reef drake leading coastal raids against Shellcove pearl skiffs.',
    drops: 'Gold · Star Shards · Prayer Seal · T0 Gear',
    aliases: ['razorfin matriarch'],
    route: {
      kind: 'world_node',
      continentId: 'water',
      nodeId: 'shellcove',
      label: 'Hunt Contract at Shellcove',
    },
  },

  // ---- DARKNESS LEGION ----
  {
    id: 'darkness_thrall',
    act: 'act1',
    name: 'Blight-Creep Thrall',
    category: 'regular',
    tier: 'regular',
    archetype: 'thrall',
    biome: 'meadow',
    element: 'Blight',
    faction: 'darkness',
    species: 'Monster',
    location: 'Valenport Prologue · Occupied Pelagos Settlements',
    factionNote: 'Darkness Legion · Pooled Thrall Type (2 Personas)',
    recommendedCp: 100,
    hp: 36,
    atk: 6,
    lore: 'Rank-and-file Darkness foot-soldiers corrupted by Blight mist and deployed to occupy Pelagos towns.',
    drops: 'Gold · Forging Ore · Gear',
    aliases: ['blight-creep thrall', 'darkness occupier'],
    personas: [
      {
        name: 'Blight-Creep Thrall',
        location: 'Prologue I (Stage 1–3) · Prologue III (Stage 7–9)',
        note: 'Story Opening Thrall',
        recommendedCp: 100,
      },
      {
        name: 'Darkness Occupier',
        location: 'Occupied Pelagos Towns (World Map Liberation)',
        note: 'Harbor Garrison Grunt',
        recommendedCp: 5900,
      },
    ],
    route: {
      kind: 'story',
      stageId: 1,
      minHighestStage: 1,
      label: 'Battle in Story Stage 1',
    },
  },
  {
    id: 'elite_rotten_pikebearer',
    act: 'act1',
    name: 'Rotten Pikebearer',
    category: 'elite',
    tier: 'elite',
    archetype: 'thrall',
    biome: 'meadow',
    element: 'Blight',
    faction: 'darkness',
    species: 'Monster',
    location: 'Prologue I & III · Pelagos I-4 · Cathedral F1–20',
    factionNote: 'Darkness Legion · Story & Sanctum Elite',
    recommendedCp: 120,
    hp: 62,
    atk: 9,
    lore: 'Blight-armored halberdier anchoring Darkness vanguard lines from Valenport streets to sunken crypts.',
    drops: 'Gold · Skill Essence · Ore',
    aliases: ['rotten pikebearer'],
    route: {
      kind: 'story',
      stageId: 1,
      minHighestStage: 1,
      label: 'Battle in Story Stage 1',
    },
  },
  {
    id: 'miniboss_gutter_mire_captain',
    act: 'act1',
    name: 'Gutter-Mire Captain',
    category: 'miniboss',
    tier: 'miniboss',
    archetype: 'siege',
    biome: 'meadow',
    element: 'Blight',
    faction: 'darkness',
    species: 'Monster',
    location: 'Prologue III Finale (Stage 9) · Prologue IV Finale (Stage 13)',
    factionNote: 'Darkness Legion · Prologue Commander',
    recommendedCp: 310,
    ...buildStageStat(310, 1.8, 1.25),
    lore: 'Hulking sewer-forged Darkness captain overseeing Valenport’s aqueduct blockade.',
    drops: 'Gold · Star Shards · Rare Gear',
    aliases: ['gutter-mire captain'],
    route: {
      kind: 'story',
      stageId: 9,
      minHighestStage: 9,
      label: 'Battle in Story Stage 9',
      lockReason: 'Reach Story Stage 9 (Prologue III) first',
    },
  },
  {
    id: 'boss_siegebreaker_vorn',
    act: 'act1',
    name: 'The Siegebreaker',
    category: 'boss',
    tier: 'boss',
    archetype: 'siege',
    biome: 'ruins',
    element: 'Ash',
    faction: 'darkness',
    species: 'Monster',
    bossPortraitId: 'valenport_prologue',
    location: 'Prologue V (Stage 17) · Valenport Port Siege',
    factionNote: 'Darkness Legion · Prologue Boss',
    recommendedCp: 2800,
    hp: getWorldBossStats(2800).bossBattleHp,
    atk: getWorldBossStats(2800).bossBattleAtk,
    lore: 'Siege-armored Darkness champion who shattered Valenport’s outer seawall during the opening invasion.',
    drops: 'Gold · Prayer Seal · Forging Ore · T0 Rare Gear',
    aliases: ['the siegebreaker', 'siegebreaker vorn'],
    route: {
      kind: 'story',
      stageId: 17,
      minHighestStage: 17,
      label: 'Battle The Siegebreaker (Stg 17)',
      lockReason: 'Reach Story Stage 17 (Prologue V) first',
    },
  },
  {
    id: 'miniboss_bridgebreaker_orc',
    act: 'act1',
    name: 'Bridgebreaker Orc',
    category: 'miniboss',
    tier: 'miniboss',
    archetype: 'siege',
    biome: 'meadow',
    element: 'Ash',
    faction: 'darkness',
    species: 'Monster',
    location: 'Pelagos I-6 to I-12 Milestones · Frostcrown Dungeon Stage 4',
    factionNote: 'Darkness Legion · Heavy Siege Commander',
    recommendedCp: 9500,
    ...buildStageStat(9500, 2.0, 1.28),
    lore: 'Massive iron-plated brute demolishing Pelagos river crossings and fortresses.',
    drops: 'Gold · Star Shards · Rare Gear',
    aliases: ['bridgebreaker orc'],
    route: {
      kind: 'story',
      stageId: 37,
      minHighestStage: 37,
      label: 'Battle in Stage 37 (I-6)',
      lockReason: 'Reach Story Stage 37 (Pelagos I-6) first',
    },
  },
  {
    id: 'darkness_eclipse_raider',
    act: 'act1',
    name: 'Eclipse Shadow-Raider',
    category: 'regular',
    tier: 'regular',
    archetype: 'corsair',
    biome: 'shrine',
    element: 'Shadow',
    faction: 'darkness',
    species: 'Monster',
    location: 'Saltwind Reach · Solstice Pier · Pelagos Outposts',
    factionNote: 'Darkness Outposts · Pooled Raider Type (4 Personas)',
    recommendedCp: 24000,
    hp: getWorldBossStats(24000).enemyHp,
    atk: getWorldBossStats(24000).enemyAtk,
    lore: 'Shadow-infused Darkness scouts and marines defending Pelagos raid camps and eastern cliffs.',
    drops: 'Gold · Star Shards · Outpost Liberation Spoils',
    aliases: [
      'eclipse shadow-raider',
      'cliffside ash-raider',
      'pyre-oath marine',
      'eclipse marauder',
    ],
    personas: [
      {
        name: 'Eclipse Marauder',
        location: 'Ashen Fang Camp · Pelagos Map',
        note: 'Eastern Palisade Raider',
        recommendedCp: 1050,
      },
      {
        name: 'Eclipse Shadow-Raider',
        location: 'Dreadreef Encampment & Rimeblight Outpost',
        note: 'Outpost Perimeter Guard',
        recommendedCp: 28000,
      },
      {
        name: 'Cliffside Ash-Raider',
        location: 'Pelagos I-10 (Saltwind Reach) · Cathedral F31–40',
        note: 'Ash-Scarred Cliff Marine',
        recommendedCp: 26800,
      },
      {
        name: 'Pyre-Oath Marine',
        location: 'Pelagos I-11 (Solstice Pier)',
        note: 'Solstice Pier Marine',
        recommendedCp: 29500,
      },
    ],
    route: {
      kind: 'world_node',
      continentId: 'water',
      nodeId: 'outpost_ashen_fang',
      label: 'Raid Ashen Fang Camp (Map)',
    },
  },
  {
    id: 'elite_brine_flame_arbalist',
    act: 'act1',
    name: 'Brine-Flame Arbalist',
    category: 'elite',
    tier: 'elite',
    archetype: 'corsair',
    biome: 'shrine',
    element: 'Ash',
    faction: 'darkness',
    species: 'Monster',
    location: 'Pelagos I-10 (Saltwind Reach) · Pelagos I-11 (Solstice Pier)',
    factionNote: 'Darkness Legion · Heavy Arbalist Elite',
    recommendedCp: 26800,
    ...buildStageStat(26800, 1.45, 1.18),
    lore: 'Fire-bolt sniper stationed along Pelagos’ eastern docks and cliff parapets.',
    drops: 'Gold · Skill Essence · Ore',
    aliases: ['brine-flame arbalist'],
    route: {
      kind: 'story',
      stageId: 47,
      minHighestStage: 47,
      label: 'Battle in Stage 47 (I-10)',
      lockReason: 'Reach Story Stage 47 (Pelagos I-10) first',
    },
  },
  {
    id: 'elite_arsenal_war_smith',
    act: 'act1',
    name: 'Arsenal War-Smith',
    category: 'elite',
    tier: 'elite',
    archetype: 'siege',
    biome: 'shrine',
    element: 'Ash',
    faction: 'darkness',
    species: 'Monster',
    location: 'Pelagos I-12 (Solstice Suburbs) · Pelagos I-13 (City Hall)',
    factionNote: 'Darkness Legion · Solstice Siege Elite',
    recommendedCp: 32000,
    ...buildStageStat(32000, 1.45, 1.18),
    lore: 'Ash-forged siege engineer reinforcing Darkness war-machines across Solstice Harbor.',
    drops: 'Gold · Skill Essence · Ore',
    aliases: ['arsenal war-smith'],
    route: {
      kind: 'story',
      stageId: 53,
      minHighestStage: 53,
      label: 'Battle in Stage 53 (I-12)',
      lockReason: 'Reach Story Stage 53 (Pelagos I-12) first',
    },
  },
  {
    id: 'darkness_vanguard',
    act: 'act1',
    name: 'Abyssal Vanguard',
    category: 'regular',
    tier: 'regular',
    archetype: 'siege',
    biome: 'shrine',
    element: 'Shadow',
    faction: 'darkness',
    species: 'Monster',
    location: 'Solstice Harbor · Gloomwake Bastion · Town Raids · Order Hunt',
    factionNote: 'Darkness Assault · Pooled Infantry Type (4 Personas)',
    recommendedCp: 18000,
    hp: getWorldBossStats(18000).enemyHp,
    atk: getWorldBossStats(18000).enemyAtk,
    lore: 'Heavily armored Darkness assault troops spearheading city sieges and stronghold defenses across eastern Pelagos.',
    drops: 'Gold · Ore · Wood · Stone',
    aliases: [
      'abyssal vanguard',
      'cinder-guard halberdier',
      'gloomwake dread-knight',
      'pyrebound vanguard',
    ],
    personas: [
      {
        name: 'Abyssal Vanguard',
        location: 'Pelagos City Garrisons & Darkness Town Raids',
        note: 'Darkness Raid Assault Infantry',
        recommendedCp: 18000,
      },
      {
        name: 'Gloomwake Dread-Knight',
        location: 'Gloomwake Bastion · Eastern Hills',
        note: 'Bastion Fortress Guard',
        recommendedCp: 3500,
      },
      {
        name: 'Cinder-Guard Halberdier',
        location: 'Pelagos I-13 (Solstice City Hall · Stage 56–60)',
        note: 'Solstice Palace Guard',
        recommendedCp: 35000,
      },
      {
        name: 'Pyrebound Vanguard',
        location: 'Order Hunt · Darkness General II Pyra',
        note: 'Solstice Honor Guard',
        recommendedCp: 32000,
      },
    ],
    route: {
      kind: 'world_node',
      continentId: 'water',
      nodeId: 'outpost_gloomwake',
      label: 'Raid Gloomwake Bastion (Map)',
    },
  },
  {
    id: 'boss_outpost_ashen_fang',
    act: 'act1',
    name: 'Ashen Fang Raider',
    category: 'miniboss',
    tier: 'miniboss',
    archetype: 'corsair',
    biome: 'ruins',
    element: 'Ash',
    faction: 'darkness',
    species: 'Monster',
    bossPortraitId: 'outpost_ashen_fang',
    location: 'Ashen Fang Camp · Pelagos Map',
    factionNote: 'Darkness Raid Captain',
    recommendedCp: 1050,
    hp: getWorldBossStats(1050).bossBattleHp,
    atk: getWorldBossStats(1050).bossBattleAtk,
    lore: 'Obsidian-armored ambush captain commanding the Darkness palisade east of Valenport.',
    drops: 'Gold · Star Shards · Prayer Seal · Outpost Liberation',
    aliases: ['ashen fang raider', 'vexar, ashen fang raider'],
    route: {
      kind: 'world_node',
      continentId: 'water',
      nodeId: 'outpost_ashen_fang',
      label: 'Raid Ashen Fang Camp',
    },
  },
  {
    id: 'boss_outpost_gloomwake',
    act: 'act1',
    name: 'Gloomwake Warden',
    category: 'miniboss',
    tier: 'miniboss',
    archetype: 'siege',
    biome: 'shrine',
    element: 'Shadow',
    faction: 'darkness',
    species: 'Monster',
    bossPortraitId: 'outpost_gloomwake',
    location: 'Gloomwake Bastion · Eastern Hills',
    factionNote: 'Darkness Bastion Commander',
    recommendedCp: 3500,
    hp: getWorldBossStats(3500).bossBattleHp,
    atk: getWorldBossStats(3500).bossBattleAtk,
    lore: 'Abyssal watchtower commander intercepting trade convoys along the Solstice road.',
    drops: 'Gold · Star Shards · Prayer Seal · Outpost Liberation',
    aliases: ['gloomwake warden', 'malrik, gloomwake warden'],
    route: {
      kind: 'world_node',
      continentId: 'water',
      nodeId: 'outpost_gloomwake',
      label: 'Raid Gloomwake Bastion',
    },
  },
  {
    id: 'boss_pyra_cinder_warlord',
    act: 'act1',
    name: 'Pyra, Cinder Warlord',
    category: 'boss',
    tier: 'boss',
    archetype: 'general',
    biome: 'shrine',
    element: 'Ash',
    faction: 'darkness',
    species: 'Monster',
    bossPortraitId: 'solstice_harbor',
    location: 'Pelagos I-13 (Stage 60) · Solstice Harbor',
    factionNote: 'Darkness General II · Pelagos Story Boss',
    recommendedCp: 35000,
    hp: getWorldBossStats(35000).bossBattleHp,
    atk: getWorldBossStats(35000).bossBattleAtk,
    lore: 'Second of the Demon King’s 8 Darkness Generals, commanding the cinder blockade of Solstice Harbor.',
    drops: 'Prayer Seal · Star Shards · Forging Ore · T1 Rare Gear',
    aliases: ['pyra, cinder warlord'],
    route: {
      kind: 'story',
      stageId: 60,
      minHighestStage: 60,
      label: 'Battle General Pyra (Stg 60)',
      lockReason: 'Reach Story Stage 60 (Pelagos I-13) first',
    },
  },
  {
    id: 'darkness_eclipse_void_knight',
    act: 'act1',
    name: 'Eclipse Void-Knight',
    category: 'regular',
    tier: 'regular',
    archetype: 'cenotaph',
    biome: 'shrine',
    element: 'Shadow',
    faction: 'darkness',
    species: 'Monster',
    location: 'Obsidian Eclipse Citadel · Darkness HQ',
    factionNote: 'Darkness HQ · Outer Vanguard',
    recommendedCp: 40000,
    hp: getWorldBossStats(40000).enemyHp,
    atk: getWorldBossStats(40000).enemyAtk,
    lore: 'Obsidian-plated shock trooper sworn to the Dread Marshal along the northern citadel battlements.',
    drops: 'Star Shards · Astral Ore · Gold',
    aliases: ['eclipse void-knight'],
    route: {
      kind: 'world_node',
      continentId: 'water',
      nodeId: 'megacamp_eclipse',
      label: 'Raid Obsidian Eclipse Citadel',
    },
  },
  {
    id: 'darkness_eclipse_null_magus',
    act: 'act1',
    name: 'Eclipse Null-Magus',
    category: 'miniboss',
    tier: 'miniboss',
    archetype: 'rime',
    biome: 'shrine',
    element: 'Shadow',
    faction: 'darkness',
    species: 'Monster',
    location: 'Obsidian Eclipse Citadel · Wave 2 Guard',
    factionNote: 'Darkness HQ · Spell-Commander',
    recommendedCp: 40000,
    hp: Math.round(getWorldBossStats(40000).enemyHp * 1.55),
    atk: Math.round(getWorldBossStats(40000).enemyAtk * 1.15),
    lore: 'Void-channeling battle magus maintaining the corruption crystal spires of Obsidian Eclipse Citadel.',
    drops: 'Star Shards · Skill Essence · Astral Ore',
    aliases: ['eclipse null-magus'],
    route: {
      kind: 'world_node',
      continentId: 'water',
      nodeId: 'megacamp_eclipse',
      label: 'Raid Obsidian Eclipse Citadel',
    },
  },
  {
    id: 'darkness_dread_marshal_kael',
    act: 'act1',
    name: 'Dread Marshal',
    category: 'boss',
    tier: 'boss',
    archetype: 'general',
    biome: 'shrine',
    element: 'Chaos',
    faction: 'darkness',
    species: 'Monster',
    bossPortraitId: 'megacamp_eclipse',
    location: 'Obsidian Eclipse Citadel (Darkness HQ) · Darkness Town Raids',
    factionNote: 'Darkness Supreme Marshal · Raid HQ Boss',
    recommendedCp: 40000,
    hp: getWorldBossStats(40000).bossBattleHp,
    atk: getWorldBossStats(40000).bossBattleAtk,
    lore: 'Supreme field marshal of Darkness raids across Pelagos, wielding Chaos-infused armor atop Obsidian Eclipse Citadel.',
    drops: '24 Star Shards · Astral Ore · Prayer Seal · 15m Darkness Raid Suppression',
    aliases: ['dread marshal', 'dread marshal kael'],
    route: {
      kind: 'world_node',
      continentId: 'water',
      nodeId: 'megacamp_eclipse',
      label: 'Raid Obsidian Eclipse Citadel',
    },
  },

  // ---- FROSTBOUND (Act I Unique Regional Faction) ----
  {
    id: 'mob_fjord_hollow_shade',
    act: 'act1',
    name: 'Fjord Hollow-Shade',
    category: 'regular',
    tier: 'regular',
    archetype: 'thrall',
    biome: 'woods',
    element: 'Void',
    faction: 'frostbound',
    species: 'Monster',
    location: 'Pelagos I-3 (Tidehollow) · Pelagos I-8 · Frostcrown · Cathedral F21–30',
    factionNote: 'Frostbound · Rime Thrall',
    recommendedCp: 7600,
    ...buildStageStat(7600, 1.0, 1.0),
    lore: 'Chilled sea-mist revenant drifting beneath Frostcrown Spire and the northern fjords.',
    drops: 'Gold · Forging Ore · Gear',
    aliases: ['fjord hollow-shade'],
    route: {
      kind: 'story',
      stageId: 24,
      minHighestStage: 24,
      label: 'Battle in Stage 24 (I-3)',
      lockReason: 'Reach Story Stage 24 (Pelagos I-3) first',
    },
  },
  {
    id: 'frostbound_sentinel',
    act: 'act1',
    name: 'Rime-Bound Sentinel',
    category: 'regular',
    tier: 'regular',
    archetype: 'rime',
    biome: 'spire',
    element: 'Void',
    faction: 'frostbound',
    species: 'Monster',
    location: 'Frostveil (I-7) · Frostcrown Spire (Normal/Hard) · Cathedral F61–70 · Warband Raids',
    factionNote: 'Frostbound · Pooled Sentinel Type (4 Personas)',
    recommendedCp: 5000,
    hp: 2100,
    atk: 240,
    lore: 'Permafrost-armored Frostbound sentries and axemen sworn to defend northern outposts and Frostcrown’s glacial gates.',
    drops: 'Dungeon Relics · Star Shards · Refined Ore · Crests',
    aliases: [
      'rime-bound sentinel',
      'frostveil sentry',
      'abyssal rime-sentinel',
      'rime-cleaver reaver',
    ],
    personas: [
      {
        name: 'Frostveil Sentry',
        location: 'Pelagos I-7 (Frostveil) · Frostcrown Stage 1 · Cathedral F61–70',
        note: 'Alpine Outpost Sentry',
        recommendedCp: 12000,
      },
      {
        name: 'Rime-Bound Sentinel',
        location: 'Frostcrown Spire (Normal)',
        note: 'Glacial Gate Defender',
        recommendedCp: 5000,
      },
      {
        name: 'Abyssal Rime-Sentinel',
        location: 'Frostcrown Spire (Hard)',
        note: 'Void-Infused Spire Guard',
        recommendedCp: 15000,
      },
      {
        name: 'Rime-Cleaver Reaver',
        location: 'Pelagos Town Raids · Frostbound Warband',
        note: 'Coastal Warband Raider',
        recommendedCp: 16000,
      },
    ],
    route: {
      kind: 'frostcrown',
      difficulty: 'normal',
      label: 'Enter Frostcrown Spire',
    },
  },
  {
    id: 'frostbound_spellblade',
    act: 'act1',
    name: 'Frostveil Spellblade',
    category: 'elite',
    tier: 'elite',
    archetype: 'rime',
    biome: 'spire',
    element: 'Void',
    faction: 'frostbound',
    species: 'Monster',
    location: 'Tidehollow (I-3) · Frostveil (I-7) · Frostcrown Spire (Normal/Hard) · Cathedral F21–30',
    factionNote: 'Frostbound · Pooled Spellblade Type (2 Personas)',
    recommendedCp: 5000,
    hp: Math.round(2100 * 1.45),
    atk: Math.round(240 * 1.18),
    lore: 'Rime-etched arcane duelists wielding Void ice blades across Pelagos’ frozen passes and spire halls.',
    drops: 'Dungeon Relics · Skill Essence · Refined Ore',
    aliases: ['frostveil spellblade', 'void-tethered spellblade'],
    personas: [
      {
        name: 'Frostveil Spellblade',
        location: 'Pelagos I-3 & I-7 · Frostcrown Normal · Cathedral F21–30',
        note: 'Rime Arcane Duelist',
        recommendedCp: 5000,
      },
      {
        name: 'Void-Tethered Spellblade',
        location: 'Frostcrown Spire (Hard)',
        note: 'Chaos-Empowered Spellblade',
        recommendedCp: 15000,
      },
    ],
    route: {
      kind: 'frostcrown',
      difficulty: 'normal',
      label: 'Enter Frostcrown Spire',
    },
  },
  {
    id: 'elite_rime_forged_sentinel',
    act: 'act1',
    name: 'Rime-Forged Sentinel',
    category: 'elite',
    tier: 'elite',
    archetype: 'cenotaph',
    biome: 'spire',
    element: 'Void',
    faction: 'frostbound',
    species: 'Construct',
    location: 'Frostcrown Spire · Dungeon Gauntlet',
    factionNote: 'Frostbound · Dungeon Construct Elite',
    recommendedCp: 5000,
    hp: 1550,
    atk: 195,
    lore: 'Animated rime-iron construct forged inside Frostcrown Spire to guard Valkor’s upper vaults.',
    drops: 'Dungeon Relics · Refined Ore · Crests',
    aliases: ['rime-forged sentinel'],
    route: {
      kind: 'frostcrown',
      difficulty: 'normal',
      label: 'Enter Frostcrown Spire',
    },
  },
  {
    id: 'frostbound_juggernaut',
    act: 'act1',
    name: 'Rime-Shade Brute',
    category: 'miniboss',
    tier: 'miniboss',
    archetype: 'rime',
    biome: 'spire',
    element: 'Void',
    faction: 'frostbound',
    species: 'Monster',
    location: 'Frostcrown Spire · Normal & Hard Chambers',
    factionNote: 'Frostbound · Pooled Juggernaut Type (3 Personas)',
    recommendedCp: 5000,
    hp: Math.round(2100 * 2.2),
    atk: Math.round(240 * 1.25),
    lore: 'Colossal glacial executioners and eclipse juggernauts guarding Frostcrown’s inner bastion stages.',
    drops: 'Frostcrown Crests · Refined Ore · Star Shards',
    aliases: [
      'rime-shade brute',
      'frost-eclipse juggernaut',
      'rime-tide executioner',
    ],
    personas: [
      {
        name: 'Rime-Shade Brute',
        location: 'Frostcrown Spire (Normal · Stage 3)',
        note: 'Spire Bastion Enforcer',
        recommendedCp: 5000,
      },
      {
        name: 'Rime-Tide Executioner',
        location: 'Frostcrown Spire (Stage 4 Crucible)',
        note: 'Ice-Cleaver Warden',
        recommendedCp: 5000,
      },
      {
        name: 'Frost-Eclipse Juggernaut',
        location: 'Frostcrown Spire (Hard)',
        note: 'Eclipse-Tempered Brute',
        recommendedCp: 15000,
      },
    ],
    route: {
      kind: 'frostcrown',
      difficulty: 'normal',
      label: 'Enter Frostcrown Spire',
    },
  },
  {
    id: 'town_fjord_shadow_wraith',
    act: 'act1',
    name: 'Fjord Shadow-Wraith',
    category: 'miniboss',
    tier: 'miniboss',
    archetype: 'rime',
    biome: 'woods',
    element: 'Void',
    faction: 'frostbound',
    species: 'Monster',
    location: 'Tidehollow · Fjord Cove',
    factionNote: 'Frostbound · Town Occupier',
    recommendedCp: 7600,
    hp: getWorldBossStats(7600).bossBattleHp,
    atk: getWorldBossStats(7600).bossBattleAtk,
    lore: 'Frigid mist-bound wraith shrouding Tidehollow’s fjord docks in freezing gloom.',
    drops: 'Gold · Star Shards · Tidehollow Liberation',
    aliases: ['fjord shadow-wraith'],
    route: {
      kind: 'world_node',
      continentId: 'water',
      nodeId: 'tidehollow',
      label: 'Battle at Tidehollow',
    },
  },
  {
    id: 'boss_outpost_rimeblight',
    act: 'act1',
    name: 'Rimeblight Herald',
    category: 'miniboss',
    tier: 'miniboss',
    archetype: 'rime',
    biome: 'shrine',
    element: 'Void',
    faction: 'frostbound',
    species: 'Monster',
    bossPortraitId: 'outpost_rimeblight',
    location: 'Rimeblight Outpost · Alpine Pass',
    factionNote: 'Frostbound · Frost-Acolyte Commander',
    recommendedCp: 3300,
    hp: getWorldBossStats(3300).bossBattleHp,
    atk: getWorldBossStats(3300).bossBattleAtk,
    lore: 'Masked frost-cult herald guarding the eastern pass beneath General Valkor’s spire.',
    drops: 'Gold · Star Shards · Prayer Seal · Outpost Liberation',
    aliases: ['rimeblight herald', 'kaelis, rimeblight herald'],
    route: {
      kind: 'world_node',
      continentId: 'water',
      nodeId: 'outpost_rimeblight',
      label: 'Raid Rimeblight Outpost',
    },
  },
  {
    id: 'frostbound_jarl_skarn_icevein',
    act: 'act1',
    name: 'Frostbound Jarl',
    category: 'miniboss',
    tier: 'miniboss',
    archetype: 'rime',
    biome: 'spire',
    element: 'Void',
    faction: 'frostbound',
    species: 'Monster',
    location: 'Pelagos Town Raids · Frostbound Warband',
    factionNote: 'Frostbound Warband · Commander',
    recommendedCp: 20000,
    hp: getWorldBossStats(20000).bossBattleHp,
    atk: getWorldBossStats(20000).bossBattleAtk,
    lore: 'Glacial shield-wall chieftain leading Frostbound raid columns against Pelagos harbors.',
    drops: 'Star Shards · Refined Ore · Town Defense Spoils',
    aliases: ['frostbound jarl', 'jarl skarn icevein', 'skarn icevein'],
    route: {
      kind: 'town_raid',
      factionId: 'frostbound',
      label: 'View Pelagos Map / Raids',
    },
  },
  {
    id: 'boss_valkor_void_warden',
    act: 'act1',
    name: 'Valkor, Void-Warden',
    category: 'boss',
    tier: 'boss',
    archetype: 'general',
    biome: 'spire',
    element: 'Void',
    faction: 'frostbound',
    species: 'Monster',
    bossPortraitId: 'frostcrown_spire',
    location: 'Frostcrown Spire (Normal & Hard)',
    factionNote: 'Darkness General I · Frostbound Pinnacles (2 Aspects)',
    recommendedCp: 5000,
    hp: 2100 * 2.8,
    atk: Math.round(240 * 1.45),
    lore: 'First of the 8 Darkness Generals, ruling Frostcrown Spire with abyssal rime and Void resonance in both Normal and Abyssal Hard ascents.',
    drops: 'Frostcrown Crests · Prayer Seals · Legendary Spire Gear',
    aliases: ['valkor, void-warden', 'valkor, abyssal void-warden'],
    personas: [
      {
        name: 'Valkor, Void-Warden',
        location: 'Frostcrown Spire · Normal',
        note: 'General I Base Form',
        recommendedCp: 5000,
      },
      {
        name: 'Valkor, Abyssal Void-Warden',
        location: 'Frostcrown Spire · Hard',
        note: 'Chaos-Awakened Aspect',
        recommendedCp: 15000,
      },
    ],
    route: {
      kind: 'frostcrown',
      difficulty: 'normal',
      label: 'Enter Frostcrown Spire',
    },
  },

  // ---- CHAOS INTRUSIONS & CONTROL ----
  {
    id: 'chaos_rift_thrall',
    act: 'act1',
    name: 'Chaos Rift-Thrall',
    category: 'regular',
    tier: 'regular',
    archetype: 'thrall',
    biome: 'spire',
    element: 'Chaos',
    faction: 'chaos',
    species: 'Cosmic',
    location: 'Dynamic Chaos Rift Intrusions · Malakor Order Hunt',
    factionNote: 'Chaos Order · Rift Thrall (2 Personas)',
    recommendedCp: 1650,
    hp: 310,
    atk: 42,
    lore: 'Warped astral thralls and rift-tethered cultists spilling out of battlefield fractures alongside Agents of Chaos.',
    drops: 'Star Shards · Skill Essence',
    aliases: ['chaos rift-thrall', 'rift-tethered cultist'],
    personas: [
      {
        name: 'Chaos Rift-Thrall',
        location: 'Pelagos Stages 4+ · Wave 2 Rift Intrusions',
        note: 'Rift Fissure Escort',
        recommendedCp: 1650,
      },
      {
        name: 'Rift-Tethered Cultist',
        location: 'Order Tab · Malakor Envoy Hunt',
        note: 'Astral Rift Zealot',
        recommendedCp: 16500,
      },
    ],
    route: {
      kind: 'story',
      stageId: 4,
      minHighestStage: 4,
      label: 'Hunt Rift Intrusions (Stg 4+)',
      lockReason: 'Reach Story Stage 4 (Prologue II) for Chaos Rift Intrusions',
    },
  },
  {
    id: 'chaos_rift_corsair',
    act: 'act1',
    name: 'Chaos Rift-Corsair',
    category: 'regular',
    tier: 'regular',
    archetype: 'corsair',
    biome: 'spire',
    element: 'Chaos',
    faction: 'chaos',
    species: 'Cosmic',
    location: 'Dynamic Chaos Rift Intrusions (Stages 4+)',
    factionNote: 'Chaos Order · Rift Skirmisher',
    recommendedCp: 1650,
    hp: 310,
    atk: 42,
    lore: 'Eclipsed raider pulled from broken realities to escort Agents of Chaos during Rift Intrusions.',
    drops: 'Star Shards · Skill Essence',
    aliases: ['chaos rift-corsair'],
    route: {
      kind: 'story',
      stageId: 4,
      minHighestStage: 4,
      label: 'Hunt Rift Intrusions (Stg 4+)',
      lockReason: 'Reach Story Stage 4 (Prologue II) for Chaos Rift Intrusions',
    },
  },
  {
    id: 'chaos_rift_enforcer',
    act: 'act1',
    name: 'Chaos-Rift Enforcer',
    category: 'regular',
    tier: 'regular',
    archetype: 'cenotaph',
    biome: 'shrine',
    element: 'Chaos',
    faction: 'chaos',
    species: 'Cosmic',
    location: 'Pelagos Town Raids · Chaos Control',
    factionNote: 'Chaos Control · Rift Infantry',
    recommendedCp: 22000,
    hp: getWorldBossStats(22000).enemyHp,
    atk: getWorldBossStats(22000).enemyAtk,
    lore: 'Rift-forged enforcer deployed through unstable Chaos portals to anchor town occupations.',
    drops: 'Gold · Star Shards · Skill Essence',
    aliases: ['chaos-rift enforcer'],
    route: {
      kind: 'town_raid',
      factionId: 'chaos_control',
      label: 'View Pelagos Map / Raids',
    },
  },
  {
    id: 'chaos_inquisitor_malakor',
    act: 'act1',
    name: 'Chaos Inquisitor',
    category: 'boss',
    tier: 'boss',
    archetype: 'general',
    biome: 'spire',
    element: 'Chaos',
    faction: 'chaos',
    species: 'Cosmic',
    location: 'Pelagos Town Raids · Chaos Control',
    factionNote: 'Chaos Control · Raid Boss',
    recommendedCp: 26000,
    hp: getWorldBossStats(26000).bossBattleHp,
    atk: getWorldBossStats(26000).bossBattleAtk,
    lore: 'Rift inquisitor who materializes during Chaos Control raids to subvert liberated Pelagos settlements.',
    drops: 'Star Shards · Prayer Seal · Town Recapture Spoils',
    aliases: ['chaos inquisitor', 'inquisitor malakor'],
    route: {
      kind: 'town_raid',
      factionId: 'chaos_control',
      label: 'View Pelagos Map / Raids',
    },
  },

  // ---- AGENTS OF CHAOS (ALL DISTINCT & INDIVIDUAL!) ----
  {
    id: 'agent_malakor_herald',
    act: 'act1',
    name: 'Malakor, Rift Herald',
    category: 'boss',
    tier: 'boss',
    archetype: 'harbinger',
    biome: 'spire',
    element: 'Chaos',
    faction: 'chaos',
    species: 'Cosmic',
    location: 'Chaos Rift Intrusions (Stg 6, 9, 12…) & Order Hunt',
    factionNote: 'Agent of Chaos I · Rift-Mask Envoy',
    recommendedCp: 16500,
    hp: getWorldBossStats(16500).bossBattleHp,
    atk: getWorldBossStats(16500).bossBattleAtk,
    lore: 'Masked envoy of the Chaos Gods who steers Darkness Generals through hidden abyssal tethers and directly ambushes Order hunters.',
    drops: 'Guaranteed Star Shards · Skill Essence · High Prayer Seal Chance',
    aliases: ['malakor, rift herald', 'malakor, rift-mask envoy', 'malakor, agent of chaos'],
    route: {
      kind: 'order',
      orderNodeId: 'harb_malakor',
      minHighestStage: 6,
      label: 'Hunt Malakor (Order / Stg 6+)',
    },
  },
  {
    id: 'agent_vespera_emissary',
    act: 'act1',
    name: 'Vespera, Rift-Mask Emissary',
    category: 'boss',
    tier: 'boss',
    archetype: 'harbinger',
    biome: 'spire',
    element: 'Chaos',
    faction: 'chaos',
    species: 'Cosmic',
    location: 'Dynamic Chaos Rift Intrusions (Stg 4, 7, 10…)',
    factionNote: 'Agent of Chaos II · Veil Weaver',
    recommendedCp: 1650,
    hp: 980,
    atk: 68,
    lore: 'Veiled emissary of Nyxor who tears open Pelagos battlefield rifts to fracture hero Light cohesion and test emerging Champions.',
    drops: 'Guaranteed Star Shards · Skill Essence · High Prayer Seal Chance',
    aliases: ['vespera, rift-mask emissary'],
    route: {
      kind: 'story',
      stageId: 4,
      minHighestStage: 4,
      label: 'Encounter in Stg 4, 7, 10…',
      lockReason: 'Reach Story Stage 4 (Prologue II) first',
    },
  },
  {
    id: 'agent_nihil_eclipse',
    act: 'act1',
    name: 'Nihil, Voice of the Eclipse',
    category: 'boss',
    tier: 'boss',
    archetype: 'harbinger',
    biome: 'spire',
    element: 'Chaos',
    faction: 'chaos',
    species: 'Cosmic',
    location: 'Dynamic Chaos Rift Intrusions (Stg 5, 8, 11…)',
    factionNote: 'Agent of Chaos III · Eclipse Herald',
    recommendedCp: 1650,
    hp: 980,
    atk: 68,
    lore: 'Echoing prophet of Khaos-Vorn whose rift fractures siphon battle energy into the hidden spires above Astralis.',
    drops: 'Guaranteed Star Shards · Skill Essence · High Prayer Seal Chance',
    aliases: ['nihil, voice of the eclipse'],
    route: {
      kind: 'story',
      stageId: 5,
      minHighestStage: 5,
      label: 'Encounter in Stg 5, 8, 11…',
      lockReason: 'Reach Story Stage 5 (Prologue II) first',
    },
  },
];

// =====================================================================
// ACT I — MERCENARY TROOP TYPES (8 OF 15 CANONICAL TROOP TYPES)
// =====================================================================

const ACT1_MERC_ELEMENT_ROUTES: Record<string, ContractSealId | undefined> = {};
MERCENARIES.forEach((m) => {
  if (!ACT1_MERC_ELEMENT_ROUTES[m.troopTypeId]) {
    ACT1_MERC_ELEMENT_ROUTES[m.troopTypeId] = m.sealId;
  }
});

const mercenaryEntries: CodexEnemyEntry[] = MERCENARY_TROOP_TYPES.filter(
  (t) => t.act === 'act1'
).map((troopType): CodexEnemyEntry => {
  const memberMercs = MERCENARIES.filter((m) => m.troopTypeId === troopType.id);
  const personas: CodexEnemyPersona[] =
    memberMercs.length > 0
      ? memberMercs.map((merc) => {
          const sealMeta = CONTRACT_SEALS.find((s) => s.id === merc.sealId);
          return {
            name: `${merc.name}, ${merc.title}`,
            location: `${sealMeta?.label ?? 'Copper Seal'} · ${sealMeta?.companyName ?? 'Mercenary Guild'}`,
            note: `#${merc.rankOrder} · Lv. ${merc.enemyLevel}`,
            recommendedCp: merc.recommendedCp,
            mercenaryId: merc.id,
            aliases: [merc.name.toLowerCase(), `${merc.name}, ${merc.title}`.toLowerCase()],
          };
        })
      : (troopType.escortPersonas ?? []).map((ep) => ({
          name: ep.name,
          location: ep.location,
          note: ep.note,
          recommendedCp: ep.recommendedCp,
          aliases: [ep.name.toLowerCase()],
        }));

  const representativeMerc = memberMercs[0];
  const stats = getWorldBossStats(troopType.recommendedCp);
  const archeMap: Record<typeof troopType.weaponStyle, EnemyArchetype> = {
    blade: 'corsair',
    bow: 'corsair',
    halberd: 'siege',
    dagger: 'corsair',
    staff: 'rime',
  };
  const aliases = Array.from(
    new Set([
      troopType.name.toLowerCase(),
      ...personas.flatMap((p) => [p.name.toLowerCase(), ...(p.aliases ?? [])]),
    ])
  );
  const earliestSeal: ContractSealId | undefined =
    memberMercs.some((m) => m.sealId === 'copper_1')
      ? 'copper_1'
      : memberMercs.some((m) => m.sealId === 'copper_2')
      ? 'copper_2'
      : memberMercs[0]?.sealId;

  return {
    id: troopType.id,
    act: 'act1',
    name: troopType.name,
    category: troopType.category,
    tier: troopType.category,
    archetype: archeMap[troopType.weaponStyle],
    biome: troopType.biome,
    element: troopType.element,
    faction: 'mercenaries',
    species: 'Human',
    mercenaryId: representativeMerc?.id,
    troopTypeId: troopType.id,
    location:
      personas.length > 1
        ? `Mercenary Guild · ${personas.length} Named Contracts`
        : personas[0]?.location ?? troopType.sealTierLabel,
    factionNote: `Human Mercenary · ${troopType.sealTierLabel}`,
    recommendedCp: troopType.recommendedCp,
    hp: troopType.category === 'regular' ? 1500 : stats.bossBattleHp,
    atk: troopType.category === 'regular' ? 175 : stats.bossBattleAtk,
    lore: troopType.lore,
    drops: troopType.drops,
    aliases,
    personas,
    route: {
      kind: 'mercenary',
      sealId: earliestSeal ?? 'copper_1',
      label: 'Open Mercenaries Guild',
    },
  };
});

// =====================================================================
// ACT I — MATERIAL REALMS POOLED TROOP TYPES (4 WOOD + 4 STONE = 8)
// =====================================================================

const materialRealmUnlockMap = new Map<string, number[]>();

function buildPooledMaterialRealmEntries(
  tab: 'wood' | 'stone',
  stages: typeof WOOD_DUNGEON_STAGES
): CodexEnemyEntry[] {
  const isWood = tab === 'wood';
  const realmLabel = isWood ? 'Wood Realm' : 'Stone Realm';
  const firstStage = stages[0];
  const minHighestStage = isWood ? 1 : 6;

  const tiers: Array<{
    key: 'reg' | 'elite' | 'mini' | 'boss';
    pooledId: string;
    pooledName: string;
    category: CodexEnemyCategory;
    tier: EnemyTier;
    hpMult: number;
    atkMult: number;
    lore: string;
  }> = isWood
    ? [
        {
          key: 'reg',
          pooledId: 'mat_wood_stalker',
          pooledName: 'Timber Stalker',
          category: 'regular',
          tier: 'regular',
          hpMult: 1,
          atkMult: 1,
          lore: 'Blight-warped forest prowlers patrolling Pelagos timber realms.',
        },
        {
          key: 'elite',
          pooledId: 'mat_wood_enforcer',
          pooledName: 'Timberland Enforcer',
          category: 'elite',
          tier: 'elite',
          hpMult: 1.45,
          atkMult: 1.18,
          lore: 'Armored grove guards defending Pelagos lumber caches across WOOD-I to WOOD-III.',
        },
        {
          key: 'mini',
          pooledId: 'mat_wood_goliath',
          pooledName: 'Rootbound Goliath',
          category: 'miniboss',
          tier: 'miniboss',
          hpMult: 2.2,
          atkMult: 1.25,
          lore: 'Towering rootbound juggernauts patrolling inner woodland clearings.',
        },
        {
          key: 'boss',
          pooledId: 'mat_wood_sovereign',
          pooledName: 'Grove Sovereign',
          category: 'boss',
          tier: 'boss',
          hpMult: 2.8,
          atkMult: 1.45,
          lore: 'Sovereign woodland guardians hoarding Timber Wood and Spirit Dew across WOOD-I to WOOD-III.',
        },
      ]
    : [
        {
          key: 'reg',
          pooledId: 'mat_stone_quarryman',
          pooledName: 'Quarry Delver',
          category: 'regular',
          tier: 'regular',
          hpMult: 1,
          atkMult: 1,
          lore: 'Subterranean miners and basalt creatures prowling Pelagos stone quarries.',
        },
        {
          key: 'elite',
          pooledId: 'mat_stone_sentinel',
          pooledName: 'Quarry Stoneguard',
          category: 'elite',
          tier: 'elite',
          hpMult: 1.45,
          atkMult: 1.18,
          lore: 'Heavy stone-forged vanguards defending masonry vaults across STONE-I to STONE-III.',
        },
        {
          key: 'mini',
          pooledId: 'mat_stone_colossus',
          pooledName: 'Quarry Monolith',
          category: 'miniboss',
          tier: 'miniboss',
          hpMult: 2.2,
          atkMult: 1.25,
          lore: 'Massive quarry colossi and granite drakes shielding deeper stone strata.',
        },
        {
          key: 'boss',
          pooledId: 'mat_stone_warden',
          pooledName: 'Quarry Lock-Warden',
          category: 'boss',
          tier: 'boss',
          hpMult: 2.8,
          atkMult: 1.45,
          lore: 'Supreme quarry overlords guarding Quarry Stone and Forging Ore across STONE-I to STONE-III.',
        },
      ];

  return tiers.map((t) => {
    const personas: CodexEnemyPersona[] = stages.map((st) => {
      const pName =
        t.key === 'reg'
          ? st.enemyName
          : t.key === 'elite'
          ? st.eliteName ?? `${st.enemyName} Elite`
          : t.key === 'mini'
          ? st.minibossName ?? st.bossName
          : st.bossName;
      return {
        name: pName,
        location: `${st.code} · ${st.name}`,
        note: `Lv. ${st.enemyLevel ?? 10}`,
        recommendedCp: st.recommendedCp,
        aliases: [pName.toLowerCase()],
      };
    });

    materialRealmUnlockMap.set(
      t.pooledId,
      stages.map((s) => s.id)
    );

    const archetype =
      t.key === 'reg'
        ? firstStage.enemyArchetype ?? 'beast'
        : t.key === 'elite'
        ? firstStage.eliteArchetype ?? 'siege'
        : t.key === 'mini'
        ? firstStage.minibossArchetype ?? 'siege'
        : firstStage.bossArchetype ?? 'general';
    const element =
      t.key === 'reg'
        ? firstStage.enemyElement ?? firstStage.element ?? 'Blight'
        : t.key === 'elite'
        ? firstStage.eliteElement ?? firstStage.element ?? 'Blight'
        : t.key === 'mini'
        ? firstStage.minibossElement ?? firstStage.element ?? 'Blight'
        : firstStage.bossElement ?? firstStage.element ?? 'Blight';

    return {
      id: t.pooledId,
      act: 'act1',
      name: t.pooledName,
      category: t.category,
      tier: t.tier,
      archetype,
      biome: firstStage.biome,
      element,
      faction: 'wilds',
      species: archetype === 'cenotaph' ? 'Construct' : 'Monster',
      location: `${realmLabel}s I–III · Material Dungeons`,
      factionNote: `${realmLabel} · Pooled ${t.category === 'miniboss' ? 'Mini-Boss' : t.category.charAt(0).toUpperCase() + t.category.slice(1)} (3 Tiers)`,
      recommendedCp: firstStage.recommendedCp,
      hp: Math.round(firstStage.enemyHp * t.hpMult),
      atk: Math.round(firstStage.enemyAtk * t.atkMult),
      lore: t.lore,
      drops: isWood
        ? 'Timber Wood · Gold · Star Shards'
        : 'Quarry Stone · Gold · Star Shards',
      aliases: Array.from(
        new Set([t.pooledName.toLowerCase(), ...personas.map((p) => p.name.toLowerCase())])
      ),
      personas,
      route: {
        kind: 'material',
        tab,
        minStageId: firstStage.id,
        minHighestStage,
        label: `Enter ${realmLabel}s`,
      },
    };
  });
}

const materialRealmEntries: CodexEnemyEntry[] = [
  ...buildPooledMaterialRealmEntries('wood', WOOD_DUNGEON_STAGES),
  ...buildPooledMaterialRealmEntries('stone', STONE_DUNGEON_STAGES),
];

// =====================================================================
// ACT I — GLASS-TIDE CATHEDRAL UNIQUE ENTRIES (8 UNIQUE ENTRIES)
// =====================================================================

const cathedralEntryMap = new Map<string, CodexEnemyEntry>();
const cathedralUnlockFloor = new Map<string, { minFloor: number; isBoss: boolean }>();

const STORY_STAGE_CONSOLIDATED_NAMES = new Set(
  pelagosCoreEntries.flatMap((e) => e.aliases)
);

CATHEDRAL_WINGS.forEach((wing) => {
  const floorDefMin = getCathedralFloorDef(wing.floorMin);
  const floorDefMax = getCathedralFloorDef(wing.floorMax);

  const candidates: Array<{
    name: string;
    category: CodexEnemyCategory;
    tier: EnemyTier;
    archetype: EnemyArchetype;
    floor: number;
    hp: number;
    atk: number;
    cp: number;
    note: string;
    lore: string;
    drops: string;
    isBoss: boolean;
  }> = [
    {
      name: wing.regularName,
      category: 'regular',
      tier: 'regular',
      archetype: wing.regularArchetype,
      floor: wing.floorMin,
      hp: Math.round(floorDefMin.enemyHp),
      atk: Math.round(floorDefMin.enemyAtk),
      cp: floorDefMin.recommendedCp,
      note: 'Glass-Tide Sanctum · Tower Regular',
      lore: `Darkness-corrupted choir thrall haunting the sunken depths of Glass-Tide Cathedral.`,
      drops: 'Forging Ore · Gold · Skill Essence',
      isBoss: false,
    },
    {
      name: wing.eliteName,
      category: 'elite',
      tier: 'elite',
      archetype: wing.eliteArchetype,
      floor: wing.floorMin,
      hp: Math.round(floorDefMin.enemyHp * 1.45),
      atk: Math.round(floorDefMin.enemyAtk * 1.18),
      cp: Math.round(floorDefMin.recommendedCp * 1.05),
      note: 'Glass-Tide Sanctum · Tower Elite',
      lore: `Armored sentinel and choir caster defending the sacred vaults of Glass-Tide Cathedral.`,
      drops: 'Refined Ore · Skill Essence · Gear',
      isBoss: false,
    },
    {
      name: wing.minibossName,
      category: 'miniboss',
      tier: 'miniboss',
      archetype: wing.minibossArchetype,
      floor: wing.floorMin + 4,
      hp: Math.round(floorDefMax.enemyHp * 1.85),
      atk: Math.round(floorDefMax.enemyAtk * 1.25),
      cp: floorDefMax.recommendedCp,
      note: 'Glass-Tide Sanctum · Tower Mini-Boss',
      lore: `High-ranking choir prelate patrolling milestone floors of Glass-Tide Cathedral.`,
      drops: 'Refined Ore · Star Shards · Cathedral Gear',
      isBoss: true,
    },
    {
      name: wing.bossName,
      category: 'boss',
      tier: 'boss',
      archetype: wing.bossArchetype,
      floor: wing.floorMax,
      hp: Math.round(floorDefMax.enemyHp * 2.5),
      atk: Math.round(floorDefMax.enemyAtk * 1.4),
      cp: floorDefMax.recommendedCp,
      note:
        wing.bossName === 'Fallen Pontiff'
          ? 'Glass-Tide Sanctum · Tower Final Boss'
          : 'Glass-Tide Sanctum · Tower Mid-Boss',
      lore: `Sunken prelate commanding ${wing.name}, guarding vaults of Refined Ore, Astral Ore, and ancient relics.`,
      drops:
        wing.floorMax >= 80
          ? 'Astral Ore · Refined Ore · Prayer Seal · Legendary Chance'
          : 'Refined Ore · Prayer Seal · Cathedral Relic Gear',
      isBoss: true,
    },
  ];

  candidates.forEach((c) => {
    if (STORY_STAGE_CONSOLIDATED_NAMES.has(c.name.toLowerCase())) return;
    const slug = toCodexSlug(c.name);
    const id = `cathedral_${c.category}_${slug}`;
    if (!cathedralEntryMap.has(id)) {
      const legacyAliases: string[] =
        c.name === 'Choir Master'
          ? ['choir-master kaelen']
          : c.name === 'The Inquisitor'
          ? ['inquisitor korvath']
          : c.name === 'Vault Exarch'
          ? ['vault-exarch maelis']
          : c.name === 'Fallen Pontiff'
          ? ['fallen pontiff thalor']
          : [];
      cathedralEntryMap.set(id, {
        id,
        act: 'act1',
        name: c.name,
        category: c.category,
        tier: c.tier,
        archetype: c.archetype,
        biome: 'shrine',
        element: wing.element,
        faction: 'cathedral',
        species: c.archetype === 'cenotaph' ? 'Construct' : 'Monster',
        bossPortraitId: c.isBoss ? 'glass_tide_cathedral' : undefined,
        location: `Glass-Tide Cathedral · ${wing.name} (Floor ${c.floor}+)`,
        factionNote: c.note,
        recommendedCp: c.cp,
        hp: c.hp,
        atk: c.atk,
        lore: c.lore,
        drops: c.drops,
        aliases: [c.name.toLowerCase(), ...legacyAliases],
        route: {
          kind: 'cathedral',
          minFloor: c.floor,
          label: `Enter Cathedral (F${c.floor}+)`,
        },
      });
      cathedralUnlockFloor.set(id, { minFloor: c.floor, isBoss: c.isBoss });
    }
  });
});

const cathedralEntries: CodexEnemyEntry[] = Array.from(cathedralEntryMap.values());

// =====================================================================
// ACT I — PELAGOS HARBINGER (FINALE)
// =====================================================================

const pelagosHarbingerEntry: CodexEnemyEntry = {
  id: 'harbinger_water',
  act: 'act1',
  name: `${CONTINENTS[0].harbingerName}, The Drowned Siren`,
  category: 'continent_boss',
  tier: 'continent_boss',
  archetype: 'harbinger',
  biome: CONTINENTS[0].biome,
  element: 'Water',
  faction: 'chaos',
  species: 'Cosmic',
  bossPortraitId: 'water',
  location: `${CONTINENTS[0].name} Finale · Pelagos Sanctuary`,
  factionNote: 'Chaos Harbinger I · Pelagos Continent Boss',
  recommendedCp: CONTINENTS[0].recommendedCp,
  hp: getWorldBossStats(CONTINENTS[0].recommendedCp).bossBattleHp,
  atk: getWorldBossStats(CONTINENTS[0].recommendedCp).bossBattleAtk,
  lore: 'The sovereign Tide Harbinger whose abyssal song binds the storms of Pelagos, driven to fury by an unseen Chaos tether.',
  drops: 'Pelagos Reclamation · Unlocks Terravora · Prayer Seal · Star Shards',
  aliases: ['thalassa, the drowned siren', 'thalassa'],
  route: {
    kind: 'world_node',
    continentId: 'water',
    nodeId: 'water',
    label: 'Challenge Pelagos Finale',
  },
};

// =====================================================================
// ACT II — TERRAVORA (SUNFORGED) STORY + DEEP MINES + BRAMOK
// =====================================================================

const EARTH_NODE_MIN_STEP: Record<string, number> = {
  sandstone_crossing: 0,
  terracotta_landing: 1,
  terra_ii_2a: 2,
  terra_ii_2b: 2,
  canyon_ward: 2,
  outpost_gorgewatch: 3,
  redrock_crossing: 4,
  terra_ii_7a: 5,
  outpost_slaghammer: 5,
  ochre_terrace: 6,
  ironroot_bastion_1: 7,
  ironroot_bastion_2: 8,
  ironroot_bastion_3: 9,
  ironroot_bastion_4: 10,
  ironroot_bastion_5: 11,
  ironroot_bastion_6: 12,
  ironroot_bastion_7: 13,
  ironroot_bastion_8: 14,
  ironroot_bastion: 14,
  mossforge_hollow: 15,
  terra_ii_15a: 16,
  outpost_mudjaw: 16,
  coppervein_hold: 17,
  amber_quarry: 18,
  granite_spire: 19,
  cragspire_city: 20,
  outpost_ironmaw: 21,
  basalt_reach: 22,
  sunforge_citadel: 23,
  split_mesa_crag: 24,
  earth_harbinger: 24,
};

function resolveEarthUnlockTarget(unlockNodes: string[]): { nodeId: string; minTerraStep: number } {
  let bestNode = unlockNodes[0] ?? 'sandstone_crossing';
  let bestStep = 99;
  for (const nid of unlockNodes) {
    const step = EARTH_NODE_MIN_STEP[nid] ?? 10;
    if (step < bestStep) {
      bestStep = step;
      bestNode = nid;
    }
  }
  const mapNodeId = bestNode.startsWith('ironroot_bastion') ? 'ironroot_bastion' : bestNode === 'earth_harbinger' ? 'split_mesa_crag' : bestNode;
  return { nodeId: mapNodeId, minTerraStep: bestStep };
}

const terravoraStoryEntries: CodexEnemyEntry[] = TERRAVO_STORY_MONSTERS.map((m) => {
  const stats = getWorldBossStats(m.recommendedCp);
  const hpMult =
    m.tier === 'boss' ? 2.8 : m.tier === 'miniboss' ? 2.2 : m.tier === 'elite' ? 1.45 : 1.0;
  const atkMult =
    m.tier === 'boss' ? 1.45 : m.tier === 'miniboss' ? 1.25 : m.tier === 'elite' ? 1.18 : 1.0;
  const el = m.element as SkillElement | 'Chaos';
  const terraFaction: GameFactionId =
    el === 'Chaos' || el === 'Void'
      ? 'chaos'
      : el === 'Shadow' || el === 'Ash' || el === 'Blight'
      ? 'darkness'
      : 'terravora';
  const target = resolveEarthUnlockTarget(m.unlockNodes);
  return {
    id: m.id,
    act: 'act2' as CodexEnemyActId,
    name: m.name,
    category: m.tier,
    tier: m.tier,
    archetype: m.archetype,
    biome: m.recommendedCp >= 200000 ? 'shrine' : 'ruins',
    element: el,
    faction: terraFaction,
    species:
      m.archetype === 'golem' || m.archetype === 'cenotaph'
        ? 'Construct'
        : el === 'Chaos'
        ? 'Cosmic'
        : 'Monster',
    location: m.location,
    factionNote:
      terraFaction === 'terravora'
        ? `Sunforged · ${
            m.tier === 'boss'
              ? 'Major Boss'
              : m.tier === 'miniboss'
              ? 'Mini-Boss'
              : m.tier === 'elite'
              ? 'Elite'
              : 'Regular'
          }`
        : terraFaction === 'chaos'
        ? `Chaos Rift · ${
            m.tier === 'boss'
              ? 'Major Boss'
              : m.tier === 'miniboss'
              ? 'Mini-Boss'
              : m.tier === 'elite'
              ? 'Elite'
              : 'Regular'
          }`
        : `Darkness Expedition · ${
            m.tier === 'boss'
              ? 'Major Boss'
              : m.tier === 'miniboss'
              ? 'Mini-Boss'
              : m.tier === 'elite'
              ? 'Elite'
              : 'Regular'
          }`,
    recommendedCp: m.recommendedCp,
    hp: Math.round(stats.enemyHp * hpMult),
    atk: Math.round(stats.enemyAtk * atkMult),
    lore: m.lore,
    drops:
      m.tier === 'boss'
        ? 'Terravora Promotion Mats · Prayer Seal · Star Shards · Refined Ore'
        : m.tier === 'miniboss'
        ? 'Terravora Promotion Mats · Star Shards · Ore · Gear'
        : 'Terravora Promotion Mats · Skill Essence · Ore',
    aliases: [m.name.toLowerCase()],
    route: {
      kind: 'world_node',
      continentId: 'earth',
      nodeId: target.nodeId,
      requiresWaterReclaimed: true,
      minTerraStep: target.minTerraStep,
      label: 'Battle on Terravora Map',
    },
  };
});

// Pooled Deep Mines (Act II Descending Tower — 4 Sunforged Troop Types across 10 Strata)
const minesSub1 = getMinesSubFloorDef(1);
const minesSub5 = getMinesSubFloorDef(5);
const minesSub10 = getMinesSubFloorDef(10);

const deepMinesEntries: CodexEnemyEntry[] = [
  {
    id: 'mines_construct',
    act: 'act2',
    name: 'Quarry Vault Construct',
    category: 'regular',
    tier: 'regular',
    archetype: 'siege',
    biome: 'ruins',
    element: 'Earth',
    faction: 'terravora',
    species: 'Construct',
    location: 'The Deep Mines (Sub-1 to Sub-100)',
    factionNote: 'Sunforged · Deep Mines Regular',
    recommendedCp: minesSub1.recommendedCp,
    hp: Math.round(minesSub1.recommendedCp * 0.44),
    atk: Math.round(minesSub1.recommendedCp * 0.056),
    lore: 'Sun-iron mining automata excavating tectonic shafts across all ten strata of The Deep Mines.',
    drops: 'Quarry Stone · Forging Ore · Refined Ore',
    aliases: ['quarry vault construct'],
    route: {
      kind: 'mines',
      minSubFloor: 1,
      label: 'Enter The Deep Mines',
    },
  },
  {
    id: 'mines_warden',
    act: 'act2',
    name: 'Obsidian Core Warden',
    category: 'elite',
    tier: 'elite',
    archetype: 'cenotaph',
    biome: 'ruins',
    element: 'Earth',
    faction: 'terravora',
    species: 'Construct',
    location: 'The Deep Mines (Sub-1 to Sub-100)',
    factionNote: 'Sunforged · Deep Mines Elite',
    recommendedCp: minesSub1.recommendedCp,
    hp: Math.round(minesSub1.recommendedCp * 0.44 * 1.45),
    atk: Math.round(minesSub1.recommendedCp * 0.056 * 1.18),
    lore: 'Armored obsidian cenotaphs shielding subterranean ore veins and hoist shafts.',
    drops: 'Quarry Stone · Refined Ore · Skill Essence',
    aliases: ['obsidian core warden'],
    route: {
      kind: 'mines',
      minSubFloor: 1,
      label: 'Enter The Deep Mines',
    },
  },
  {
    id: 'mines_stratum_foreman',
    act: 'act2',
    name: 'Stratum Foreman',
    category: 'miniboss',
    tier: 'miniboss',
    archetype: 'siege',
    biome: 'ruins',
    element: 'Earth',
    faction: 'terravora',
    species: 'Construct',
    location: 'The Deep Mines · 10 Strata (Sub-1 to Sub-99)',
    factionNote: 'Sunforged · Pooled Mines Commander (10 Strata)',
    recommendedCp: minesSub5.recommendedCp,
    hp: Math.round(minesSub5.recommendedCp * 0.44 * 2.2),
    atk: Math.round(minesSub5.recommendedCp * 0.056 * 1.25),
    lore: 'Heavy Sunforged drill-captains and shaft wardens presiding over every stratum of The Deep Mines.',
    drops: 'Quarry Stone · Refined Ore · Star Shards',
    aliases: [
      'stratum foreman',
      ...MINES_STRATA.flatMap((s) => [
        `${s.name.toLowerCase()} foreman`,
        `${s.name.toLowerCase()} guard`,
      ]),
    ],
    personas: MINES_STRATA.map((s) => ({
      name: `${s.name} Foreman / Guard`,
      location: `Stratum ${s.stratumIndex} (${s.subtitle})`,
      note: 'Stratum Shaft Commander',
      aliases: [`${s.name.toLowerCase()} foreman`, `${s.name.toLowerCase()} guard`],
    })),
    route: {
      kind: 'mines',
      minSubFloor: 1,
      label: 'Enter The Deep Mines',
    },
  },
  {
    id: 'mines_stratum_overlord',
    act: 'act2',
    name: 'Stratum Apex Overlord',
    category: 'boss',
    tier: 'boss',
    archetype: 'general',
    biome: 'shrine',
    element: 'Earth',
    faction: 'terravora',
    species: 'Construct',
    location: 'The Deep Mines · Milestone Boss Floors (Sub-10 to Sub-100)',
    factionNote: 'Sunforged · Pooled Stratum Boss (10 Apexes)',
    recommendedCp: minesSub10.recommendedCp,
    hp: Math.round(minesSub10.recommendedCp * 0.48 * 2.8),
    atk: Math.round(minesSub10.recommendedCp * 0.06 * 1.45),
    lore: 'Towering Sunforged magma-engines awakened every 10th Sub-Floor inside The Deep Mines.',
    drops: 'Astral Ore · Star Shards · Terravora Milestone Rewards',
    aliases: [
      'stratum apex overlord',
      ...MINES_STRATA.map((s) => `stratum ${s.stratumIndex} apex overlord`),
    ],
    personas: MINES_STRATA.map((s) => ({
      name: `Stratum ${s.stratumIndex} Apex Overlord`,
      location: `${s.name} · Boss Depth Sub-${s.subFloorMax}`,
      note: `Lv. ${getMinesSubFloorDef(s.subFloorMax).enemyLevel}`,
      recommendedCp: getMinesSubFloorDef(s.subFloorMax).recommendedCp,
      aliases: [`stratum ${s.stratumIndex} apex overlord`],
    })),
    route: {
      kind: 'mines',
      minSubFloor: 10,
      label: 'Descend to Sub-10 (Deep Mines)',
    },
  },
];

const terravoraDungeonEntries: CodexEnemyEntry[] = [
  {
    id: 'terra_dung_d1_khepri',
    act: 'act2',
    name: 'Pharaoh-Golem Khepri',
    category: 'boss',
    tier: 'boss',
    archetype: 'golem',
    biome: 'ruins',
    element: 'Earth',
    faction: 'terravora',
    species: 'Construct',
    location: 'Dungeon 1 · Great Sun-Stone Pyramid (8 Nodes)',
    factionNote: 'Sunforged · Terravora Dungeon 1 Boss',
    recommendedCp: 80000,
    hp: getWorldBossStats(80000).bossBattleHp,
    atk: getWorldBossStats(80000).bossBattleAtk,
    lore: 'Towering sun-stone colossus animated by buried solar glyphs inside the 8-node Sun-Stone Pyramid.',
    drops: 'Ironvein (Epic) · Sun-Stone Hierophant / Phalanx (Legendary Lv.38–52)',
    aliases: [
      'pharaoh-golem khepri',
      'pharaoh-golem khepri, awakened',
      'solar pharaoh khafre',
      'solar pharaoh khafre, awakened',
    ],
    route: {
      kind: 'world_node',
      continentId: 'earth',
      nodeId: 'sun_pyramid',
      poiGateId: 'sun_pyramid',
      requiresWaterReclaimed: true,
      label: 'Enter Sun-Stone Pyramid (D1)',
    },
  },
  {
    id: 'terra_dung_d2_karyx',
    act: 'act2',
    name: 'Jade-Fault Archon Karyx',
    category: 'boss',
    tier: 'boss',
    archetype: 'cenotaph',
    biome: 'shrine',
    element: 'Void',
    faction: 'chaos',
    species: 'Construct',
    location: 'Dungeon 2 · Jade Fault Sanctum (9 Nodes)',
    factionNote: 'Chaos Rift · Terravora Dungeon 2 Boss',
    recommendedCp: 205000,
    hp: getWorldBossStats(205000).bossBattleHp,
    atk: getWorldBossStats(205000).bossBattleAtk,
    lore: 'Crystalline Void-tethered archon presiding over the fractured aquifers of Jade Fault Sanctum.',
    drops: 'Ironvein (Epic) · Jade-Fault Arcanist / Iron-Bastion Marshal (Legendary) · Astral-Geode / Slag-Monarch (Mythic Lv.60)',
    aliases: ['jade-fault archon karyx', 'jade-fault archon karyx, void-shattered'],
    route: {
      kind: 'world_node',
      continentId: 'earth',
      nodeId: 'jade_fault_sanctum',
      poiGateId: 'jade_fault_sanctum',
      requiresWaterReclaimed: true,
      label: 'Enter Jade Fault Sanctum (D2)',
    },
  },
  {
    id: 'terra_dung_d3_solkar',
    act: 'act2',
    name: 'Obsidian Sun-Colossus Solkar',
    category: 'boss',
    tier: 'boss',
    archetype: 'general',
    biome: 'ruins',
    element: 'Fire',
    faction: 'terravora',
    species: 'Construct',
    location: 'Dungeon 3 · Obsidian Sunforge Core (10 Nodes · Normal/Hard/Insane)',
    factionNote: 'Sunforged · Terravora Dungeon 3 Apex Boss',
    recommendedCp: 315000,
    hp: getWorldBossStats(315000).bossBattleHp,
    atk: getWorldBossStats(315000).bossBattleAtk,
    lore: 'Volcanic titan forged inside the magma heart of Terravora; only its Insane incarnation guarantees Solar-Eclipse or Sunforged Titan Mythic gear (Lv.75 MAX).',
    drops: 'Ironvein (Epic) · Jade-Fault Arcanist / Iron-Bastion Marshal (Legendary) · Solar-Eclipse / Sunforged Titan (Mythic Lv.75 MAX · 100% Insane)',
    aliases: [
      'obsidian sun-colossus solkar',
      'obsidian sun-colossus solkar, awakened',
      'eclipse sun-titan solkar',
      'solkar, solar forge-tyrant',
      'solkar, sovereign of the sunforge (insane)',
    ],
    route: {
      kind: 'world_node',
      continentId: 'earth',
      nodeId: 'obsidian_sunforge_core',
      poiGateId: 'obsidian_sunforge_core',
      requiresWaterReclaimed: true,
      label: 'Enter Obsidian Sunforge Core (D3)',
    },
  },
];

const terravoraHarbingerEntry: CodexEnemyEntry = {
  id: 'harbinger_earth',
  act: 'act2',
  name: `${CONTINENTS[1].harbingerName}, Titan of the Split Mesa`,
  category: 'continent_boss',
  tier: 'continent_boss',
  archetype: 'harbinger',
  biome: CONTINENTS[1].biome,
  element: 'Earth',
  faction: 'terravora',
  species: 'Monster',
  location: `${CONTINENTS[1].name} Finale · Split Mesa Crag (II-25)`,
  factionNote: 'Sunforged · Terravora Continent Boss',
  recommendedCp: CONTINENTS[1].recommendedCp,
  hp: getWorldBossStats(CONTINENTS[1].recommendedCp).bossBattleHp,
  atk: getWorldBossStats(CONTINENTS[1].recommendedCp).bossBattleAtk,
  lore: 'Colossal tectonic titan enthroned atop the cleaved Split Mesa Crag, binding Terravora’s faultlines beneath Darkness iron.',
  drops: 'Terravora Reclamation · Veteran Relic Mats · Prayer Seal · Star Shards',
  aliases: ['bramok, titan of the split mesa', 'bramok'],
  route: {
    kind: 'world_node',
    continentId: 'earth',
    nodeId: 'split_mesa_crag',
    requiresWaterReclaimed: true,
    minTerraStep: 24,
    label: 'Challenge Bramok (II-25)',
  },
};

// =====================================================================
// ECLIPSE ORDER — ALL DISTINCT (DEMON KING + 3 INDIVIDUAL CHAOS GODS + SEAT)
// =====================================================================

const eclipseOverlordEntries: CodexEnemyEntry[] = [
  {
    id: 'overlord_demon_king',
    act: 'eclipse',
    name: 'The Demon King · Sovereign of Darkness',
    category: 'overlord',
    tier: 'overlord',
    archetype: 'general',
    biome: 'spire',
    element: 'Void',
    faction: 'darkness',
    species: 'Cosmic',
    location: 'Obsidian Throne · Continents VII–VIII',
    factionNote: 'Darkness Legion · Master of 8 Generals',
    recommendedCp: 480000,
    hp: getWorldBossStats(40000).bossBattleHp * 6,
    atk: getWorldBossStats(40000).bossBattleAtk * 4,
    lore: 'Supreme warlord of Darkness commanding eight Elemental Generals across Astralis, unwittingly steered from the shadows by Nyxor, Aetherion, and Khaos-Vorn.',
    drops: 'Endgame Chronicle · Relic Spoils',
    aliases: ['the demon king', 'demon king'],
    route: {
      kind: 'future_unimplemented',
      label: 'Locked · Future Continents',
      lockReason: 'Reclaim Continents II–VIII to breach the Obsidian Throne (Coming Soon)',
    },
  },
  {
    id: 'god_nyxor',
    act: 'eclipse',
    name: 'Nyxor, Weaver of the Abyssal Veil',
    category: 'overlord',
    tier: 'overlord',
    archetype: 'overlord',
    biome: 'spire',
    element: 'Chaos',
    faction: 'chaos',
    species: 'Cosmic',
    bossPortraitId: 'chaos',
    location: 'Abyssal Maw · Light-Realm Breach (End of Act II)',
    factionNote: 'Chaos God I · Lord of Deception (750K–1M Power)',
    recommendedCp: 750000,
    hp: getWorldBossStats(750000).bossBattleHp,
    atk: getWorldBossStats(750000).bossBattleAtk,
    lore: 'First of the Three Chaos Gods. After Bramok fell in Terravora, the Abyssal Maw erupted erratically—allowing Nyxor to ascend straight into the Light Realm as the 750K–1M Endgame Climax of Act II.',
    drops: 'Weapon Gems · Abyssal Prisms (Post-Act II Exclusive)',
    aliases: [
      'nyxor',
      'nyxor, weaver of the abyssal veil',
      'nyxor, ascended sovereign',
      'nyxor, sovereign of the fracture',
      'nyxor, apex of the abyssal veil',
    ],
    route: {
      kind: 'realm_boss',
      label: 'End of Act II · Erratic Abyssal Maw',
      targetId: 'central_ocean_portal',
    },
  },
  {
    id: 'god_aetherion',
    act: 'eclipse',
    name: 'Aetherion, Architect of Ruin',
    category: 'overlord',
    tier: 'overlord',
    archetype: 'overlord',
    biome: 'spire',
    element: 'Chaos',
    faction: 'chaos',
    species: 'Cosmic',
    bossPortraitId: 'chaos',
    location: 'Cosmic Apex · Eclipse Seat II (Continents IV–VIII)',
    factionNote: 'Chaos God II · Architect of Ruin',
    recommendedCp: 600000,
    hp: getWorldBossStats(40000).bossBattleHp * 8,
    atk: getWorldBossStats(40000).bossBattleAtk * 4,
    lore: 'Second of the Three Chaos Gods, forger of the obsidian Chaos tethers used to corrupt the Demon King’s elemental commanders across central Astralis.',
    drops: 'Eclipse Throne Triumph · Endgame Relics',
    aliases: ['aetherion', 'aetherion, architect of ruin'],
    route: {
      kind: 'future_unimplemented',
      label: 'Locked · Future Continents',
      lockReason: 'Unlocks alongside Continents IV–VIII in a future Act update',
    },
  },
  {
    id: 'god_khaos_vorn',
    act: 'eclipse',
    name: 'Khaos-Vorn, Maw of Entropy',
    category: 'overlord',
    tier: 'overlord',
    archetype: 'overlord',
    biome: 'spire',
    element: 'Chaos',
    faction: 'chaos',
    species: 'Cosmic',
    bossPortraitId: 'chaos',
    location: `${HIDDEN_CHAOS_CONTINENT.name} · Highest Eclipse Throne`,
    factionNote: 'Chaos God III · Supreme Entropy',
    recommendedCp: HIDDEN_CHAOS_CONTINENT.recommendedCp,
    hp: getWorldBossStats(HIDDEN_CHAOS_CONTINENT.recommendedCp).bossBattleHp,
    atk: getWorldBossStats(HIDDEN_CHAOS_CONTINENT.recommendedCp).bossBattleAtk,
    lore: 'Third and apex Chaos God sitting above Darkness itself, consuming fallen realms through the Hidden Eclipse Spire.',
    drops: 'Eclipse Throne Triumph · Endgame Relics',
    aliases: ['khaos-vorn', 'khaos-vorn, maw of entropy', 'the chaos gods', 'architects of the eclipse'],
    route: {
      kind: 'future_unimplemented',
      label: 'Locked · Hidden Spire',
      lockReason: 'Reclaim all 8 Continents to unlock Abyssal Chaos Spire',
    },
  },
];

function dedupeCodexEnemies(entries: CodexEnemyEntry[]): CodexEnemyEntry[] {
  const seenIds = new Set<string>();
  const unique: CodexEnemyEntry[] = [];
  for (const entry of entries) {
    if (seenIds.has(entry.id)) continue;
    seenIds.add(entry.id);
    unique.push(entry);
  }
  return unique;
}

export const CODEX_ENEMIES: CodexEnemyEntry[] = dedupeCodexEnemies([
  ...pelagosCoreEntries,
  ...mercenaryEntries,
  ...materialRealmEntries,
  ...cathedralEntries,
  {
    id: 'boss_seadrake',
    act: 'act1',
    name: 'Razorfin Matriarch',
    category: 'miniboss',
    tier: 'miniboss',
    archetype: 'beast',
    biome: 'ruins',
    element: 'Blight',
    faction: 'wilds',
    species: 'Monster',
    bossPortraitId: 'outpost_dreadreef',
    location: 'Pelagos Contract · Shellcove Coast',
    factionNote: 'Pelagos Wilds · Tide-Blighted Leviathan',
    recommendedCp: PELAGOS_CONTRACTS[0].recommendedCp,
    hp: getWorldBossStats(PELAGOS_CONTRACTS[0].recommendedCp).bossBattleHp,
    atk: getWorldBossStats(PELAGOS_CONTRACTS[0].recommendedCp).bossBattleAtk,
    lore: 'Blight-tainted reef drake leading coastal raids against Shellcove pearl skiffs.',
    drops: 'Gold · Star Shards · Prayer Seal · T0 Gear',
    aliases: ['razorfin matriarch'],
    route: {
      kind: 'world_node',
      continentId: 'water',
      nodeId: 'shellcove',
      label: 'Hunt Contract at Shellcove',
    },
  },
  pelagosHarbingerEntry,
  ...terravoraStoryEntries,
  ...deepMinesEntries,
  ...terravoraDungeonEntries,
  terravoraHarbingerEntry,
  ...eclipseOverlordEntries,
]);

export function resolveEnemyFaction(
  name: string,
  element?: SkillElement | 'Chaos',
  archetype?: EnemyArchetype
): GameFactionId {
  const norm = name.trim().toLowerCase();
  if (norm) {
    const exact = CODEX_ENEMIES.find(
      (e) => e.name.toLowerCase() === norm || e.aliases.includes(norm)
    );
    if (exact) return exact.faction;
    if (norm.endsWith(' ambush captain')) return 'corsairs';
  }
  if (norm.includes('bandit') || norm.includes('redhand') || norm.includes('cutthroat')) {
    return 'bandits';
  }
  if (norm.includes('sell-sword') || norm.includes('mercenary')) {
    return 'mercenaries';
  }
  if (norm.includes('corsair') || norm.includes('black-sail') || norm.includes('marlowe')) {
    return 'corsairs';
  }
  if (norm.includes('frost') || norm.includes('rime') || norm.includes('valkor') || archetype === 'rime') {
    return 'frostbound';
  }
  if (
    norm.includes('cathedral') ||
    norm.includes('cantor') ||
    norm.includes('pontiff') ||
    norm.includes('choir master') ||
    norm.includes('vault exarch') ||
    norm.includes('the inquisitor') ||
    norm.includes('thalor') ||
    archetype === 'acolyte' ||
    archetype === 'cantor' ||
    archetype === 'pontiff'
  ) {
    return 'cathedral';
  }
  if (element === 'Chaos' || norm.includes('chaos') || norm.includes('rift')) {
    return 'chaos';
  }
  if (element === 'Earth' || archetype === 'golem' || archetype === 'geomancer' || archetype === 'sentinel') {
    return 'terravora';
  }
  return 'darkness';
}

export function resolveGearCodexTokens(item: GearItem): string[] {
  const byName = GEAR_CATALOG.find(
    (entry) => entry.id === item.templateId || entry.name === item.name
  );
  return byName ? [byName.id] : [item.templateId];
}

export function collectDiscoveredGearTokens(state: GameState): Set<string> {
  const set = new Set<string>(state.codexGear ?? []);
  (Object.values(state.equipped) as Array<GearItem | null>).forEach((item) => {
    if (item) {
      resolveGearCodexTokens(item).forEach((tok) => set.add(tok));
    }
  });
  state.inventory.forEach((item) => {
    resolveGearCodexTokens(item).forEach((tok) => set.add(tok));
  });
  return set;
}

export function resolveEnemyCodexIds(name: string): string[] {
  const norm = name.trim().toLowerCase();
  if (!norm) return [];
  const matches: string[] = [];
  for (const e of CODEX_ENEMIES) {
    if (
      e.name.toLowerCase() === norm ||
      e.aliases.some((a) => a === norm) ||
      (e.id === 'corsair_raid_captain' && norm.endsWith(' ambush captain'))
    ) {
      matches.push(e.id);
    }
  }
  return matches;
}

export function collectDiscoveredEnemyIds(state: GameState): Set<string> {
  const set = new Set<string>(state.codexEnemies ?? []);

  // Re-resolve persisted raw enemy names (captures multi-wave / pooled additions cleanly)
  (state.codexEnemyNames ?? []).forEach((rawName) => {
    resolveEnemyCodexIds(rawName).forEach((id) => set.add(id));
  });

  const highest = state.highestStage ?? 1;
  const cur = state.currentStage ?? 1;
  const libs = state.liberatedNodes ?? [];
  const outposts = state.clearedOutposts ?? [];
  const contracts = state.completedContracts ?? [];
  const waterReclaimed = state.reclaimedContinents.includes('water');
  const earthReclaimed = state.reclaimedContinents.includes('earth');
  const activeThreats = Object.values(state.townThreats ?? {});

  // Story progression & Prologue
  if (cur >= 1 || highest > 1 || libs.length > 0) {
    set.add('darkness_thrall');
    set.add('elite_rotten_pikebearer');
  }
  if (highest >= 4 || cur >= 4) {
    set.add('corsair_black_sail');
    set.add('elite_bazaar_shade_cut');
  }
  if (highest > 9) set.add('miniboss_gutter_mire_captain');
  if (highest >= 10) {
    set.add('bandit_pelagos_brigand');
    set.add('elite_iron_prow_enforcer');
  }
  if (highest > 17 || libs.includes('valenport_prologue')) {
    set.add('boss_siegebreaker_vorn');
  }
  if (highest > 20 || libs.includes('mistwatch')) {
    set.add('miniboss_razorfin_raider');
    set.add('corsair_raid_captain');
  }
  if (highest >= 21 || libs.includes('shellcove')) {
    set.add('mob_reef_sea_drake');
    set.add('elite_coral_spine_lurker');
  }
  if (highest >= 24 || libs.includes('tidehollow')) {
    set.add('mob_fjord_hollow_shade');
    set.add('frostbound_spellblade');
  }
  if (highest > 26 || libs.includes('tidehollow') || libs.includes('reef_trade_city')) {
    set.add('miniboss_vaelor_reef_occupier');
  }
  if (highest >= 35 || libs.includes('reedford')) {
    set.add('bandit_pelagos_brigand');
  }
  if (highest > 37 || libs.includes('reedford')) {
    set.add('miniboss_bridgebreaker_orc');
  }
  if (highest >= 38 || libs.includes('frostveil_outpost')) {
    set.add('frostbound_sentinel');
  }
  if (highest >= 47 || libs.includes('saltwind_reach')) {
    set.add('darkness_eclipse_raider');
    set.add('elite_brine_flame_arbalist');
  }
  if (highest >= 53 || libs.includes('solstice_harbor')) {
    set.add('elite_arsenal_war_smith');
  }
  if (highest >= 56 || libs.includes('solstice_harbor')) {
    set.add('darkness_vanguard');
  }
  if (highest > 60 || libs.includes('solstice_harbor') || (state.defeatedOrderNodes ?? []).includes('gen_pyra')) {
    set.add('boss_pyra_cinder_warlord');
  }

  // Frostcrown Spire
  if (
    libs.includes('frostcrown_spire') ||
    contracts.includes('contract_frostcrown') ||
    state.frostspireNormalCleared ||
    state.frostspireHardCleared
  ) {
    set.add('frostbound_sentinel');
    set.add('frostbound_spellblade');
    set.add('elite_rime_forged_sentinel');
    set.add('frostbound_juggernaut');
    set.add('boss_valkor_void_warden');
  }

  // Material Realms (Wood & Stone Dungeons I–III)
  const clearedMatIds = state.clearedMaterialDungeons ?? [];
  materialRealmUnlockMap.forEach((stageIds, entryId) => {
    if (stageIds.some((sid) => clearedMatIds.includes(sid))) {
      set.add(entryId);
    }
  });

  // Human Mercenaries (8 Pooled Troop Types in Act I)
  const discoveredMercs = state.discoveredMercenaries ?? [];
  const defeatedMercs = state.defeatedMercenaries ?? [];
  const seenMercIds = new Set([...discoveredMercs, ...defeatedMercs]);
  if (seenMercIds.size > 0) {
    set.add('merc_type_sellsword');
  }
  MERCENARIES.forEach((m) => {
    if (seenMercIds.has(m.id)) {
      set.add(m.troopTypeId);
    }
  });

  // Faction Headquarters (Bandit HQ & Darkness HQ)
  const redhandCleared =
    outposts.includes('megacamp_redhand') ||
    (state.raidSuppressionUntil?.bandits ?? 0) > 0 ||
    contracts.includes('contract_redhand_hq');
  if (redhandCleared) {
    set.add('bandit_pelagos_brigand');
    set.add('bandit_redhand_siege_captain');
    set.add('bandit_warchief_garrick_redhand');
  }

  const eclipseHqCleared =
    outposts.includes('megacamp_eclipse') ||
    (state.raidSuppressionUntil?.darkness ?? 0) > 0 ||
    contracts.includes('contract_eclipse_hq');
  if (eclipseHqCleared) {
    set.add('darkness_eclipse_void_knight');
    set.add('darkness_eclipse_null_magus');
    set.add('darkness_dread_marshal_kael');
    set.add('darkness_vanguard');
  }

  // Pelagos Outposts, Contracts & Settlements
  if (contracts.includes('contract_quarry_raiders') || activeThreats.some((t) => t.factionId === 'corsairs')) {
    set.add('corsair_black_sail');
    set.add('corsair_raid_captain');
  }
  if (state.smugglerUnlocked || libs.includes('smugglers_cove')) {
    set.add('corsair_black_sail');
    set.add('boss_smugglers_cove');
  }
  if (outposts.includes('outpost_ashen_fang') || contracts.includes('contract_ashenfang')) {
    set.add('darkness_eclipse_raider');
    set.add('boss_outpost_ashen_fang');
  }
  if (outposts.includes('outpost_dreadreef')) {
    set.add('darkness_eclipse_raider');
    set.add('corsair_black_sail');
    set.add('boss_outpost_dreadreef');
  }
  if (outposts.includes('outpost_rimeblight')) {
    set.add('darkness_eclipse_raider');
    set.add('frostbound_sentinel');
    set.add('boss_outpost_rimeblight');
  }
  if (outposts.includes('outpost_gloomwake')) {
    set.add('darkness_vanguard');
    set.add('boss_outpost_gloomwake');
  }
  if (activeThreats.some((t) => t.factionId === 'chaos_control')) {
    set.add('chaos_rift_enforcer');
  }
  if (activeThreats.some((t) => t.factionId === 'frostbound')) {
    set.add('frostbound_sentinel');
  }
  if (activeThreats.some((t) => t.factionId === 'bandits') || (state.raidSuppressionUntil?.bandits ?? 0) > 0) {
    set.add('bandit_pelagos_brigand');
  }

  if (waterReclaimed || libs.includes('mistwatch') || libs.includes('amberfin_pier') || libs.includes('saltwind_reach')) {
    set.add('corsair_raid_captain');
  }
  if (waterReclaimed || libs.includes('tidehollow')) set.add('town_fjord_shadow_wraith');
  if (waterReclaimed || libs.includes('lumenbrook')) set.add('town_blight_hound_alpha');
  if (contracts.includes('contract_seadrakes')) set.add('boss_seadrake');
  if (waterReclaimed) set.add('harbinger_water');

  // Agents of Chaos via Order Node encounter (defeated or escaped to Terravora)
  if (
    (state.defeatedOrderNodes ?? []).includes('harb_malakor') ||
    (state.escapedOrderNodes ?? []).includes('harb_malakor')
  ) {
    set.add('agent_malakor_herald');
    set.add('chaos_rift_thrall');
  }

  // Glass-Tide Cathedral
  const catFloor = state.cathedralHighestFloor ?? 0;
  cathedralUnlockFloor.forEach((rule, id) => {
    if (catFloor >= rule.minFloor && catFloor > 0) {
      set.add(id);
    }
  });

  // Act II: Terravora Story & Harbinger Bramok
  TERRAVO_STORY_MONSTERS.forEach((m) => {
    if (
      earthReclaimed ||
      m.unlockNodes.some((nid) => libs.includes(nid) || outposts.includes(nid))
    ) {
      set.add(m.id);
    }
  });
  if (earthReclaimed || libs.includes('split_mesa_crag') || libs.includes('earth_harbinger')) {
    set.add('harbinger_earth');
  }

  // Act II: The Deep Mines
  const minesDepth = state.minesHighestSubFloor ?? 0;
  if (minesDepth >= 1) {
    set.add('mines_construct');
    set.add('mines_warden');
    set.add('mines_stratum_foreman');
  }
  if (minesDepth >= 10) {
    set.add('mines_stratum_overlord');
  }

  // Act II: Terravora Node Dungeons (D1-D3)
  if (libs.includes('sun_pyramid') || (state.dungeonClears?.sun_pyramid?.length ?? 0) > 0) {
    set.add('terra_dung_d1_khepri');
  }
  if (
    libs.includes('jade_fault_sanctum') ||
    (state.dungeonClears?.jade_fault_sanctum?.length ?? 0) > 0
  ) {
    set.add('terra_dung_d2_karyx');
  }
  if (
    libs.includes('obsidian_sunforge_core') ||
    (state.dungeonClears?.obsidian_sunforge_core?.length ?? 0) > 0
  ) {
    set.add('terra_dung_d3_solkar');
  }

  // Endgame Eclipse Order
  if (state.reclaimedContinents.includes('chaos')) {
    set.add('god_khaos_vorn');
  }
  if ((state.defeatedOrderNodes ?? []).includes('demon_king_sovereign')) set.add('overlord_demon_king');
  if (
    (state.defeatedOrderNodes ?? []).includes('god_nyxor') ||
    (state.abyssalAscentClears ?? 0) > 0
  ) {
    set.add('god_nyxor');
  }
  if ((state.defeatedOrderNodes ?? []).includes('god_aetherion')) set.add('god_aetherion');
  if ((state.defeatedOrderNodes ?? []).includes('god_khaos_vorn')) set.add('god_khaos_vorn');

  return set;
}

export function isCodexPersonaEncountered(
  persona: CodexEnemyPersona,
  entry: CodexEnemyEntry,
  state: GameState,
  discoveredEnemyIds: Set<string>
): boolean {
  const seenNames = new Set((state.codexEnemyNames ?? []).map((n) => n.toLowerCase()));
  const pLower = persona.name.toLowerCase();
  if (seenNames.has(pLower) || (persona.aliases ?? []).some((a) => seenNames.has(a))) {
    return true;
  }

  if (persona.mercenaryId) {
    return (
      (state.defeatedMercenaries ?? []).includes(persona.mercenaryId) ||
      (state.discoveredMercenaries ?? []).includes(persona.mercenaryId)
    );
  }

  // Fallback inference from progression flags when player has older saves before `codexEnemyNames`
  if (!discoveredEnemyIds.has(entry.id)) return false;

  const libs = state.liberatedNodes ?? [];
  const outposts = state.clearedOutposts ?? [];
  const contracts = state.completedContracts ?? [];
  const clearedMats = state.clearedMaterialDungeons ?? [];
  const highest = state.highestStage ?? 1;
  const minesDepth = state.minesHighestSubFloor ?? 0;

  if (pLower === 'aqueduct scout') return highest >= 10;
  if (pLower === 'fordland marauder') return highest >= 35 || (state.cathedralHighestFloor ?? 0) >= 41;
  if (pLower === 'redhand marauder') return outposts.includes('megacamp_redhand') || (state.raidSuppressionUntil?.bandits ?? 0) > 0;
  if (pLower === 'iron-cutthroat raider') return (state.raidSuppressionUntil?.bandits ?? 0) > 0;

  if (pLower === 'black-sail corsair') return highest >= 4;
  if (pLower === 'black-sail marauder') return outposts.includes('outpost_dreadreef');
  if (pLower === 'black-sail deckhand') return contracts.includes('contract_quarry_raiders');
  if (pLower === 'corsair cutthroat') return Boolean(state.smugglerUnlocked) || libs.includes('smugglers_cove');
  if (pLower === 'gloomstalker captain') return libs.includes('mistwatch') || state.reclaimedContinents.includes('water');
  if (pLower === 'corsair quartermaster' || pLower === 'quartermaster vane') return contracts.includes('contract_quarry_raiders');
  if (pLower === 'dusk-corsair mate') return libs.includes('amberfin_pier') || state.reclaimedContinents.includes('water');
  if (pLower === 'salt-ash reaver') return libs.includes('saltwind_reach') || state.reclaimedContinents.includes('water');

  if (pLower === 'blight-creep thrall') return highest >= 1;
  if (pLower === 'cinder-guard halberdier') return highest >= 56 || libs.includes('solstice_harbor');
  if (pLower === 'gloomwake dread-knight') return outposts.includes('outpost_gloomwake');
  if (pLower === 'pyrebound vanguard') return (state.defeatedOrderNodes ?? []).includes('gen_pyra');
  if (pLower === 'abyssal vanguard') return outposts.includes('megacamp_eclipse') || (state.raidSuppressionUntil?.darkness ?? 0) > 0 || libs.includes('reef_trade_city');

  if (pLower === 'cliffside ash-raider') return highest >= 47 || (state.cathedralHighestFloor ?? 0) >= 31;
  if (pLower === 'pyre-oath marine') return highest >= 50;
  if (pLower === 'eclipse marauder') return outposts.includes('outpost_ashen_fang') || contracts.includes('contract_ashenfang');
  if (pLower === 'eclipse shadow-raider') return outposts.includes('outpost_dreadreef') || outposts.includes('outpost_rimeblight');

  if (pLower === 'frostveil sentry') return highest >= 38 || Boolean(state.frostspireNormalCleared) || (state.cathedralHighestFloor ?? 0) >= 61;
  if (pLower === 'rime-bound sentinel') return Boolean(state.frostspireNormalCleared);
  if (pLower === 'abyssal rime-sentinel') return Boolean(state.frostspireHardCleared);
  if (pLower === 'rime-cleaver reaver') return outposts.includes('outpost_rimeblight');

  if (pLower === 'frostveil spellblade') return highest >= 24 || Boolean(state.frostspireNormalCleared);
  if (pLower === 'void-tethered spellblade') return Boolean(state.frostspireHardCleared);

  if (pLower === 'rime-shade brute' || pLower === 'rime-tide executioner') return Boolean(state.frostspireNormalCleared);
  if (pLower === 'frost-eclipse juggernaut') return Boolean(state.frostspireHardCleared);
  if (pLower === 'valkor, void-warden') return Boolean(state.frostspireNormalCleared) || libs.includes('frostcrown_spire');
  if (pLower === 'valkor, abyssal void-warden') return Boolean(state.frostspireHardCleared);

  if (pLower === 'chaos rift-thrall') return seenNames.has('chaos rift-thrall');
  if (pLower === 'rift-tethered cultist') {
    return (
      (state.defeatedOrderNodes ?? []).includes('harb_malakor') ||
      (state.escapedOrderNodes ?? []).includes('harb_malakor') ||
      seenNames.has('rift-tethered cultist')
    );
  }

  // Material Realm persona check by stage ID
  const allMats = [...WOOD_DUNGEON_STAGES, ...STONE_DUNGEON_STAGES];
  const matMatch = allMats.find(
    (s) =>
      s.enemyName.toLowerCase() === pLower ||
      (s.eliteName ?? '').toLowerCase() === pLower ||
      (s.minibossName ?? '').toLowerCase() === pLower ||
      s.bossName.toLowerCase() === pLower
  );
  if (matMatch) {
    return clearedMats.includes(matMatch.id);
  }

  // Deep Mines strata personas
  const strataMatch = MINES_STRATA.find(
    (s) =>
      `${s.name.toLowerCase()} foreman / guard` === pLower ||
      `stratum ${s.stratumIndex} apex overlord` === pLower
  );
  if (strataMatch) {
    const reqFloor = pLower.includes('apex') ? strataMatch.subFloorMax : strataMatch.subFloorMin;
    return minesDepth >= reqFloor;
  }

  return discoveredEnemyIds.has(entry.id);
}

function getTerraNextIndex(state: GameState): number {
  if (state.reclaimedContinents.includes('earth')) return TERRAVO_CAMPAIGN.length - 1;
  const idx = TERRAVO_CAMPAIGN.findIndex((st) => {
    if (st.id === 'earth_harbinger') {
      return !state.liberatedNodes.includes('split_mesa_crag') && !state.liberatedNodes.includes('earth_harbinger');
    }
    return !state.liberatedNodes.includes(st.id) && !state.clearedOutposts.includes(st.id);
  });
  return idx === -1 ? TERRAVO_CAMPAIGN.length - 1 : idx;
}

export function getCodexEnemyAvailability(
  entry: CodexEnemyEntry,
  state: GameState
): CodexEnemyAvailability {
  const route = entry.route;
  const highest = state.highestStage ?? 1;

  switch (route.kind) {
    case 'story': {
      const reqStage = route.minHighestStage ?? route.stageId;
      if (highest < reqStage) {
        return {
          available: false,
          actionLabel: `Locked · Stage ${reqStage}`,
          lockReason: route.lockReason ?? `Reach Story Stage ${reqStage} to unlock this encounter`,
          route,
        };
      }
      return {
        available: true,
        actionLabel: route.label,
        route,
      };
    }

    case 'world_node': {
      if (route.requiresWaterReclaimed && !hasTerravoraUnlocked(state)) {
        return {
          available: false,
          actionLabel: 'Sealed',
          lockReason: 'Terravora remains sealed beyond the storm-wall.',
          route,
        };
      }
      if (route.poiGateId) {
        const poiGate = getPoiAccessGate(route.poiGateId, state);
        if (!poiGate.unlocked) {
          return {
            available: false,
            actionLabel: `Locked · ${poiGate.requirementLabel}`,
            lockReason: `Clear ${poiGate.requirementLabel} first`,
            route,
          };
        }
      }
      if (
        route.continentId === 'earth' &&
        route.minTerraStep !== undefined &&
        !state.reclaimedContinents.includes('earth')
      ) {
        const terraNextIdx = getTerraNextIndex(state);
        const alreadyOpen =
          state.liberatedNodes.includes(route.nodeId) ||
          state.clearedOutposts.includes(route.nodeId);
        if (!alreadyOpen && route.minTerraStep > terraNextIdx + 1) {
          return {
            available: false,
            actionLabel: `Locked · Campaign II-${route.minTerraStep + 1}`,
            lockReason: `Advance Terravora Campaign to Step II-${route.minTerraStep + 1} to clear the frontier fog`,
            route,
          };
        }
      }
      return {
        available: true,
        actionLabel: route.label,
        route,
      };
    }

    case 'cathedral': {
      const catGate = getPoiAccessGate('glass_tide_cathedral', state);
      if (!catGate.unlocked) {
        return {
          available: false,
          actionLabel: 'Locked · Cathedral',
          lockReason: `Clear ${catGate.requirementLabel} to unlock Glass-Tide Cathedral`,
          route,
        };
      }
      const curMaxReachable = (state.cathedralHighestFloor ?? 0) + 1;
      if (curMaxReachable < route.minFloor) {
        return {
          available: false,
          actionLabel: `Locked · Floor ${route.minFloor}`,
          lockReason: `Climb to Cathedral Floor ${route.minFloor} first (Currently on F${curMaxReachable})`,
          route,
        };
      }
      return {
        available: true,
        actionLabel: route.label,
        route,
      };
    }

    case 'mines': {
      if (!hasTerravoraUnlocked(state)) {
        return {
          available: false,
          actionLabel: 'Sealed',
          lockReason: 'Terravora remains sealed beyond the storm-wall.',
          route,
        };
      }
      const minesGate = getPoiAccessGate('terrav_mines', state);
      if (!minesGate.unlocked) {
        return {
          available: false,
          actionLabel: 'Locked · Canyon Ward',
          lockReason: `${minesGate.requirementLabel} first to enter The Deep Mines`,
          route,
        };
      }
      const nextSub = (state.minesHighestSubFloor ?? 0) + 1;
      if (nextSub < route.minSubFloor) {
        return {
          available: false,
          actionLabel: `Locked · Sub-${route.minSubFloor}`,
          lockReason: `Descend to Deep Mines Sub-${route.minSubFloor} first (Currently on Sub-${nextSub})`,
          route,
        };
      }
      return {
        available: true,
        actionLabel: route.label,
        route,
      };
    }

    case 'frostcrown': {
      const normalUnlocked = highest >= 22 || Boolean(state.frostspireNormalCleared);
      if (!normalUnlocked) {
        return {
          available: false,
          actionLabel: 'Locked · Stage 22',
          lockReason: 'Reach Story Stage 22 (Pelagos I-2) to enter Frostcrown Spire',
          route,
        };
      }
      if (route.difficulty === 'hard' && !state.frostspireNormalCleared) {
        return {
          available: false,
          actionLabel: 'Locked · Normal Clear',
          lockReason: 'Clear Frostcrown Spire Normal first',
          route,
        };
      }
      return {
        available: true,
        actionLabel: route.label,
        route,
      };
    }

    case 'material': {
      if (highest < route.minHighestStage) {
        return {
          available: false,
          actionLabel: `Locked · Stage ${route.minHighestStage}`,
          lockReason: `Reach Story Stage ${route.minHighestStage} to unlock this Material Realm`,
          route,
        };
      }
      return {
        available: true,
        actionLabel: route.label,
        route,
      };
    }

    case 'mercenary': {
      const targetSeal = route.sealId ?? 'copper_1';
      if (!isSealUnlocked(targetSeal, state)) {
        const sealMeta = CONTRACT_SEALS.find((s) => s.id === targetSeal);
        return {
          available: false,
          actionLabel: `Locked · ${sealMeta?.label ?? 'Higher Seal'}`,
          lockReason: sealMeta?.unlockRequirementDesc ?? 'Defeat earlier Copper Seal mercenaries to unlock',
          route,
        };
      }
      return {
        available: true,
        actionLabel: route.label,
        route,
      };
    }

    case 'order': {
      if (route.minHighestStage && highest < route.minHighestStage) {
        return {
          available: false,
          actionLabel: `Locked · Stage ${route.minHighestStage}`,
          lockReason: `Reach Story Stage ${route.minHighestStage} or investigate clues in Eclipse Order`,
          route,
        };
      }
      return {
        available: true,
        actionLabel: route.label,
        route,
      };
    }

    case 'town_raid': {
      const prologueDone = state.liberatedNodes.includes('valenport_prologue') || highest >= 18;
      if (!prologueDone) {
        return {
          available: false,
          actionLabel: 'Locked · Prologue V',
          lockReason: 'Defend Valenport (Prologue V) to unlock Pelagos Town Raids',
          route,
        };
      }
      return {
        available: true,
        actionLabel: route.label,
        route,
      };
    }

    case 'realm_boss': {
      const erratic =
        state.reclaimedContinents.includes('earth') ||
        state.liberatedNodes.includes('earth_harbinger') ||
        state.liberatedNodes.includes('split_mesa_crag') ||
        highest > 137;
      if (!erratic) {
        return {
          available: false,
          actionLabel: 'Sealed · Clear II-25',
          lockReason: 'Clear Terravora II-25 (Bramok Finale) to trigger the Erratic Abyssal Maw breach.',
          route,
        };
      }
      return {
        available: true,
        actionLabel: route.label,
        route,
      };
    }

    case 'future_unimplemented': {
      return {
        available: false,
        actionLabel: route.label,
        lockReason: route.lockReason,
        route,
      };
    }
  }
}

const INGREDIENT_LABELS: Record<string, string> = {
  gold: 'Gold',
  emberRoot: 'Ember Root',
  tideKelp: 'Tide Kelp',
  iceDew: 'Ice Dew',
  seaGlass: 'Sea-Glass',
  spiritDew: 'Spirit Dew',
  soulFruit: 'Soul Fruit',
  ochreShard: 'Ochre Shard',
  ironrootAmber: 'Ironroot Amber',
  slagQuartz: 'Slag-Quartz',
  basaltCore: 'Basalt Core',
  sunforgeRelic: 'Sunforge Relic',
};

export const CODEX_BREWS = CAULDRON_BREWS.map((b) => ({
  id: b.id,
  act: (b.act === 2 ? 'act2' : 'act1') as CodexActId,
  name: b.name,
  desc: b.desc,
  continentTag: b.continentTag,
  battles: b.battles,
  color: b.color,
  ingredients: b.ingredients,
  recipe: b.ingredients
    .map((ing) =>
      ing.kind === 'gold'
        ? `${ing.amount}G`
        : `${ing.amount} ${INGREDIENT_LABELS[ing.kind] ?? ing.kind}`
    )
    .join(' · '),
}));

export interface CodexRelicEntry {
  id: string;
  act: CodexActId;
  name: string;
  tag: string;
  desc: string;
  source: string;
  color: string;
}

export const CODEX_RELICS: CodexRelicEntry[] = [
  ...DUNGEON_RELICS.map((r) => ({
    id: r.id,
    act: 'act1' as CodexActId,
    name: r.name,
    tag: r.tag,
    desc: r.desc,
    source: 'Frostcrown Spire',
    color: r.color,
  })),
  {
    id: 'tide_shrine_boon',
    act: 'act1',
    name: 'Tide Shrine Blessing',
    tag: 'World Aura',
    desc: '+4% All Hero Stats and +5% Gold & EXP per awakened shrine.',
    source: 'Pelagos Wayshrines (3)',
    color: '#34D399',
  },
  {
    id: 'terra_shrine_boon',
    act: 'act2',
    name: 'Terravora Wayshrine Blessing',
    tag: 'World Aura',
    desc: 'Awaken Terravora canyon obelisks to empower expedition loot, Gold, and EXP.',
    source: 'Terravora Wayshrines (3)',
    color: '#F59E0B',
  },
  {
    id: 'mines_stratum_cache',
    act: 'act2',
    name: 'Deep Mines Stratum Relics',
    tag: 'Descending Tower',
    desc: '10 descending mining strata yielding Refined Ore, Astral Ore, and Sun-Stone / Jade-Fault & Iron-Bastion Legendary Gear.',
    source: 'The Deep Mines (Sub-1 to Sub-100)',
    color: '#FBBF24',
  },
  {
    id: 'terravora_gear_vaults',
    act: 'act2',
    name: 'Terravora Dungeon Vaults (D1–D3)',
    tag: 'Node Dungeons',
    desc: 'Sun-Stone Pyramid (Ironvein Epic & Sun-Stone Legendary), Jade Fault Sanctum (Ironvein Epic, Jade-Fault / Iron-Bastion Legendary & Astral-Geode / Slag-Monarch Mythic Lv.60), and Obsidian Sunforge Core (Solar-Eclipse / Sunforged Titan Mythic Lv.75, 100% Insane S-Rank).',
    source: 'Terravora Map & Battle Directory',
    color: '#F43F5E',
  },
];

export interface CodexChronicleEntry {
  id: string;
  act: CodexActId;
  title: string;
  era: string;
  unlockHint: string;
  summary: string;
  checkUnlocked: (state: GameState) => boolean;
}

export const CODEX_CHRONICLES: CodexChronicleEntry[] = [
  {
    id: 'chronicle_valenport',
    act: 'act1',
    title: 'Valenport · Last Capital Standing',
    era: 'Valenport · Siege',
    unlockHint: 'Defend Valenport (Prologue V)',
    summary:
      'While every neighboring port of Pelagos fell dark or was cut off, Valenport held behind its Venetian seawalls and Golden Horn sea-chains. Breaking The Siegebreaker lifted the siege and launched the counter-expedition outward.',
    checkUnlocked: (s) =>
      (s.highestStage ?? 1) >= 18 || s.liberatedNodes.includes('valenport_prologue'),
  },
  {
    id: 'chronicle_cathedral',
    act: 'act1',
    title: 'Glass-Tide Cathedral Vaults',
    era: 'Pelagos · Sanctum',
    unlockHint: 'Discover Glass-Tide Cathedral Lore',
    summary:
      'Built from fused sea-glass above the Tidebreak Abyss, the Cathedral seals a hundred ascending choir vaults guarded by Vault Exarchs and fractured Echoes.',
    checkUnlocked: (s) =>
      s.discoveredLore.includes('glass_tide_cathedral') || (s.cathedralHighestFloor ?? 0) > 0,
  },
  {
    id: 'chronicle_frostcrown',
    act: 'act1',
    title: 'Frostcrown Spire & Valkor',
    era: 'Pelagos · North Reach',
    unlockHint: 'Clear Frostcrown Spire',
    summary:
      'Frozen over in a single night when the Eclipse Void-Warden claimed the pinnacle, Frostcrown yields its Crests and High-Risk caches only to ascendant squads.',
    checkUnlocked: (s) =>
      Boolean(s.frostspireNormalCleared) || s.liberatedNodes.includes('frostcrown_spire'),
  },
  {
    id: 'chronicle_harbinger',
    act: 'act1',
    title: 'Harbinger of the Sunken Crown',
    era: 'Pelagos · Liberation',
    unlockHint: 'Reclaim Pelagos Isles',
    summary:
      'Ending Thalassa’s tide after breaking Pyra’s Solstice Harbor blockade reunited Pelagos’s Venetian sea-lanes from Valenport and Reef Trade City to Solstice Harbor.',
    checkUnlocked: (s) => s.reclaimedContinents.includes('water'),
  },
  {
    id: 'chronicle_amberfin_crossing',
    act: 'act2',
    title: 'Crossing the Amberfin Strait',
    era: 'Terravora · Landing',
    unlockHint: 'Enter Terravora across the Strait',
    summary:
      'With the storm-wall broken, Vanguard caravels cross the Amberfin Strait toward Sandstone Crossing and Canyon Ward, establishing a foothold against Darkness & Sunforged garrisons.',
    checkUnlocked: (s) =>
      hasTerravoraUnlocked(s) || s.liberatedNodes.includes('sandstone_crossing'),
  },
  {
    id: 'chronicle_iron_bastion',
    act: 'act2',
    title: 'Walls of Iron Bastion',
    era: 'Terravora · Earth Capital',
    unlockHint: 'Liberate Iron Bastion (II-15)',
    summary:
      'Behind three concentric stone rings, Iron Bastion’s Royal Earth Palace fell to the Stone Marshal until the Vanguard broke through the Outer, Middle, and Upper Rings.',
    checkUnlocked: (s) =>
      s.liberatedNodes.includes('ironroot_bastion_8') ||
      s.liberatedNodes.includes('ironroot_bastion') ||
      s.reclaimedContinents.includes('earth'),
  },
  {
    id: 'chronicle_deep_mines',
    act: 'act2',
    title: 'Obsidian Roots & The Deep Mines',
    era: 'Terravora · Subterranean',
    unlockHint: 'Enter The Deep Mines or Obsidian Roots Temple',
    summary:
      'Beneath Stonevein Gorge lie ten strata of sunstone, jade aquifers, and obsidian faults, anchored by seven ancient pillars driven into the magma shelf.',
    checkUnlocked: (s) =>
      (s.minesHighestSubFloor ?? 0) >= 1 ||
      s.discoveredLore.includes('obsidian_roots_temple') ||
      s.liberatedNodes.includes('canyon_ward'),
  },
  {
    id: 'chronicle_split_mesa',
    act: 'act2',
    title: 'Titan of the Split Mesa',
    era: 'Terravora · Finale',
    unlockHint: 'Defeat Harbinger Bramok (II-25)',
    summary:
      'Vanquishing Bramok atop the cleaved Split Mesa Crag shatters Darkness rule over Terravora’s canyons and unseals the ascent toward the sky-continent of Aetheris.',
    checkUnlocked: (s) =>
      s.reclaimedContinents.includes('earth') ||
      s.liberatedNodes.includes('earth_harbinger') ||
      s.liberatedNodes.includes('split_mesa_crag'),
  },
];
