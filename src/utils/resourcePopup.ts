import { GameState } from '../types/game';
import { ResourceKind } from '../components/ResourceArt';

export type ResourceJumpTarget =
  | 'material_wood'
  | 'material_stone'
  | 'trials'
  | 'cathedral'
  | 'sanctuary'
  | 'familiar'
  | 'map'
  | 'smithy';

export interface ResourceExplanationInfo {
  source: string;
  use: string;
  jumpLabel: string;
  jumpTarget: ResourceJumpTarget;
}

export const RESOURCE_EXPLANATIONS: Record<ResourceKind, ResourceExplanationInfo> = {
  gold: {
    source: 'Battles, Supply Wagon & Contracts',
    use: 'Gear, skills, troops & town upgrades',
    jumpLabel: 'Supply Wagon',
    jumpTarget: 'smithy',
  },
  wood: {
    source: 'Whispering Timberlands, Wrecks & Stories',
    use: 'Upgrade towns & train T1 troops',
    jumpLabel: 'Timberlands',
    jumpTarget: 'material_wood',
  },
  stone: {
    source: 'Tidestone Quarry, Wrecks & Stories',
    use: 'Fortify town walls & train T1 troops',
    jumpLabel: 'Quarry',
    jumpTarget: 'material_stone',
  },
  ore: {
    source: 'Dungeons, Salvage, Cathedral & Smelting',
    use: 'Enhance gear slots (+1 to +4 & 6-9)',
    jumpLabel: 'Cathedral',
    jumpTarget: 'cathedral',
  },
  refinedOre: {
    source: 'Smithy smelting, Shrines, Cathedral & Bosses',
    use: 'Breakthrough gear tiers (+5, +10, +15)',
    jumpLabel: 'Smithy',
    jumpTarget: 'smithy',
  },
  astralOre: {
    source: 'Frostcrown Spire, Cathedral & Wrecks',
    use: 'High-tier gear (+15+) & Legendary forge',
    jumpLabel: 'Boss Trials',
    jumpTarget: 'trials',
  },
  starShards: {
    source: 'Bosses, Mercenaries, Lore & Shrine rewards',
    use: 'Unlock & ascend class skills',
    jumpLabel: 'Boss Trials',
    jumpTarget: 'trials',
  },
  prayerSeals: {
    source: 'Mercenaries, Cathedral, Shrines & Bosses',
    use: 'Goddess Sanctuary prayers for skill shards',
    jumpLabel: 'Sanctuary',
    jumpTarget: 'sanctuary',
  },
  specialPrayerSeals: {
    source: 'Sanctuary Seal Forge (600✦), Act II Bosses & Harbour',
    use: 'Special Class-Targeted Prayers in Act II+',
    jumpLabel: 'Sanctuary',
    jumpTarget: 'sanctuary',
  },
  skillEssence: {
    source: 'All waves, Cathedral, Mercenaries & Wrecks',
    use: 'Level up unlocked active skills',
    jumpLabel: 'Sanctuary',
    jumpTarget: 'sanctuary',
  },
  seaGlass: {
    source: 'Early Pelagos stages, Shrines & Wrecks',
    use: 'Pelagos Rank Promotions (Tier I)',
    jumpLabel: 'Pelagos Map',
    jumpTarget: 'map',
  },
  coralAmber: {
    source: 'Mid Pelagos stages, Reef Shrines & Wrecks',
    use: 'Pelagos Rank Promotions (Tier II)',
    jumpLabel: 'Pelagos Map',
    jumpTarget: 'map',
  },
  abyssalPearl: {
    source: 'Late Pelagos, East/Abyss Shrines & Bosses',
    use: 'Pelagos Rank Promotions (Tier III)',
    jumpLabel: 'Boss Trials',
    jumpTarget: 'trials',
  },
  ochreShard: {
    source: 'Terravora II-1–II-6, Western Geodes & Deep Mines Sub-1–20',
    use: 'Terravora Rank Promotions (Journeyman I–II)',
    jumpLabel: 'Terravora Map',
    jumpTarget: 'map',
  },
  ironrootAmber: {
    source: 'Terravora II-7–II-12, Pyramid Dungeon 1 & Deep Mines Sub-21–40',
    use: 'Terravora Rank Promotions (Journeyman III–Specialist I)',
    jumpLabel: 'Terravora Map',
    jumpTarget: 'map',
  },
  slagQuartz: {
    source: 'Terravora II-13–II-18, Eastern Geodes & Deep Mines Sub-41–65',
    use: 'Terravora Rank Promotions (Specialist II–III)',
    jumpLabel: 'Terravora Map',
    jumpTarget: 'map',
  },
  basaltCore: {
    source: 'Terravora II-19–II-23 & Deep Mines Sub-66–85',
    use: 'Terravora Rank Promotions (Veteran I–II)',
    jumpLabel: 'Terravora Map',
    jumpTarget: 'map',
  },
  sunforgeRelic: {
    source: 'Terravora II-24–II-25, Deep Mines Sub-86–100 & Late Contracts',
    use: 'Terravora Rank Promotion Capstone (Veteran III · Lv.75)',
    jumpLabel: 'Terravora Map',
    jumpTarget: 'map',
  },
  spiritDew: {
    source: 'Pelagos Bosses, Cathedral & Reef Market',
    use: 'Level companions & Familiar skill tree',
    jumpLabel: 'Familiar Grove',
    jumpTarget: 'familiar',
  },
  soulFruit: {
    source: 'Major Pelagos Bosses, Cathedral & Reef Grove',
    use: 'Hatch companions & high-tier spirit skills',
    jumpLabel: 'Familiar Grove',
    jumpTarget: 'familiar',
  },
  emberRoot: {
    source: 'Valenport Foothills, Redhand Ridge, Reedford & Timberlands',
    use: 'Brew Emberheart & Vanguard Potions in Cauldron',
    jumpLabel: 'Timberlands',
    jumpTarget: 'material_wood',
  },
  tideKelp: {
    source: 'Pelagos Coast, Shellcove, Reef City, Wrecks & Shrines',
    use: 'Brew Tideguard, Frostglow & Vanguard Potions',
    jumpLabel: 'Pelagos Map',
    jumpTarget: 'map',
  },
  iceDew: {
    source: 'Northern Pelagos Frost Frontier, Frostcrown & Cathedral',
    use: 'Brew Frostglow & Pelagos Vanguard Potions',
    jumpLabel: 'Cathedral',
    jumpTarget: 'cathedral',
  },
  lockstone: {
    source: 'Jade Sanctum, Sunforge Core, Deep Mines (Sub-30+) & High Bounties',
    use: 'Lock 1 favored substat when rerolling Mythic+ gear',
    jumpLabel: 'Boss Trials',
    jumpTarget: 'trials',
  },
  rerollCrystal: {
    source: 'The Deep Mines, Daily Bounties & Overflow EXP',
    use: 'Reroll substats on Legendary & Mythic+ gear',
    jumpLabel: 'The Deep Mines',
    jumpTarget: 'trials',
  },
  fortuneKeys: {
    source: 'Pelagos Stage Clears, Bosses & Patronage Milestones',
    use: 'Open Valenport Fortune Chests in Sanctuary without Gold',
    jumpLabel: 'Fortune Chest',
    jumpTarget: 'sanctuary',
  },
  relicDust: {
    source: 'Duplicate Relic pulls from Vaults & Fortune Chests',
    use: 'Level up Active Relic Loadout Slots & forge unowned Relics',
    jumpLabel: 'Relic Vault',
    jumpTarget: 'sanctuary',
  },
  abyssalPrism: {
    source: 'Erratic Abyssal Maw (Post-Act II Light-Realm Ascension)',
    use: 'Enhance Weapon Gems (+I and above) in the Gear tab',
    jumpLabel: 'Boss Trials',
    jumpTarget: 'trials',
  },
  energy: {
    source: 'Vanguard Manor Hearth Rest & Passive Regen',
    use: 'Enter dungeons, trials & raids',
    jumpLabel: 'Hearth Rest',
    jumpTarget: 'smithy',
  },
};

export function getResourceAmount(state: GameState, kind: ResourceKind): number {
  switch (kind) {
    case 'gold':
      return state.gold;
    case 'wood':
      return state.materials.wood ?? 0;
    case 'stone':
      return state.materials.stone ?? 0;
    case 'starShards':
      return state.starShards;
    case 'prayerSeals':
      return state.prayerSeals;
    case 'specialPrayerSeals':
      return state.specialPrayerSeals ?? 0;
    case 'skillEssence':
      return state.skillEssence;
    case 'ore':
      return state.materials.ore ?? 0;
    case 'refinedOre':
      return state.materials.refinedOre ?? 0;
    case 'astralOre':
      return state.materials.astralOre ?? 0;
    case 'seaGlass':
      return state.materials.seaGlass ?? 0;
    case 'coralAmber':
      return state.materials.coralAmber ?? 0;
    case 'abyssalPearl':
      return state.materials.abyssalPearl ?? 0;
    case 'ochreShard':
      return state.materials.ochreShard ?? 0;
    case 'ironrootAmber':
      return state.materials.ironrootAmber ?? 0;
    case 'slagQuartz':
      return state.materials.slagQuartz ?? 0;
    case 'basaltCore':
      return state.materials.basaltCore ?? 0;
    case 'sunforgeRelic':
      return state.materials.sunforgeRelic ?? 0;
    case 'spiritDew':
      return state.materials.spiritDew ?? 0;
    case 'soulFruit':
      return state.materials.soulFruit ?? 0;
    case 'emberRoot':
      return state.materials.emberRoot ?? 0;
    case 'tideKelp':
      return state.materials.tideKelp ?? 0;
    case 'iceDew':
      return state.materials.iceDew ?? 0;
    case 'lockstone':
      return state.lockTokens ?? 0;
    case 'rerollCrystal':
      return state.rerollTokens ?? 0;
    case 'fortuneKeys':
      return state.fortuneKeys ?? 0;
    case 'relicDust':
      return state.relicDust ?? 0;
    case 'abyssalPrism':
      return state.materials.abyssalPrism ?? 0;
    case 'energy':
      return state.energy;
  }
}

type ResourcePopupListener = (kind: ResourceKind) => void;
const listeners = new Set<ResourcePopupListener>();

export function emitResourcePopup(kind: ResourceKind): void {
  listeners.forEach((fn) => fn(kind));
}

export function subscribeResourcePopup(fn: ResourcePopupListener): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
