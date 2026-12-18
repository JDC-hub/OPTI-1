import { ActiveMercenaryTracker, ContractSealId, GameState, SkillElement, TroopTier, TroopUnitId } from '../types/game';
import { CONTINENTS } from './worldMapData';

export type MercenaryWeaponStyle = 'blade' | 'bow' | 'halberd' | 'dagger' | 'staff';

export function mapWeaponStyleToTroopClass(style: MercenaryWeaponStyle, _troopTypeId?: string): TroopUnitId {
  if (style === 'bow') return 'ranger';
  if (style === 'dagger') return 'assassin';
  if (style === 'staff') return 'mage';
  if (style === 'halberd') return 'cavalry';
  return 'swordsman';
}

export function mapSealToTroopTier(_sealId: ContractSealId): TroopTier {
  // Act 1 Copper Seals I–III strictly follow the Tier 1 Troop Classes line-up
  return 1;
}

export function getMercenaryClassCrestDrop(merc: Pick<MercenaryDef, 'weaponStyle' | 'troopTypeId' | 'sealId' | 'troopClass' | 'troopTier'>): {
  unitId: TroopUnitId;
  count: number;
} {
  const unitId = merc.troopClass ?? mapWeaponStyleToTroopClass(merc.weaponStyle, merc.troopTypeId);
  const tier = merc.troopTier ?? mapSealToTroopTier(merc.sealId);
  return { unitId, count: tier >= 3 ? 2 : 1 };
}

export interface ContractSealMeta {
  id: ContractSealId;
  label: string;
  companyName: string;
  rankIndex: number;
  cpRange: string;
  accentHex: string;
  perkText: string;
  unlockRequirementDesc: string;
}

export interface MercenaryDef {
  id: string;
  troopTypeId: string;
  troopClass?: TroopUnitId;
  troopTier?: TroopTier;
  name: string;
  title: string;
  sealId: ContractSealId;
  rankOrder: number;
  weaponStyle: MercenaryWeaponStyle;
  element: SkillElement;
  enemyLevel: number;
  recommendedCp: number;
  revealStage: number;
  biome: 'meadow' | 'woods' | 'ruins' | 'shrine' | 'spire';
  patrolNodes: string[];
  crestPrimary: string;
  crestAccent: string;
  strengths: string[];
  weakness: string;
  clueHint: string;
  lore: string;
  rewardGold: number;
  rewardShards: number;
  rewardEssence: number;
  rewardExp: number;
}

export interface MercenaryTroopTypeDef {
  id: string;
  act: 'act1' | 'act2' | 'act3';
  sealTierLabel: string;
  troopClass?: TroopUnitId;
  troopTierLabel?: string;
  name: string;
  category: 'regular' | 'boss';
  weaponStyle: MercenaryWeaponStyle;
  element: SkillElement;
  biome: 'meadow' | 'woods' | 'ruins' | 'shrine' | 'spire';
  enemyLevel: number;
  recommendedCp: number;
  lore: string;
  drops: string;
  escortPersonas?: Array<{ name: string; location: string; note?: string; enemyLevel?: number; recommendedCp?: number }>;
}

/**
 * Canonical Mercenary Troop Types across Acts I–III:
 * - Act I (Pelagos · Copper Seals I–III): strictly Tier 1 Troop Classes (Swordsman, Ranger, Mage, Cavalry, Assassin)
 * - Act II (Terravora · Iron Seals I–III): Tier 1 & Tier 2 Troop Class Mixture across all 5 classes
 * - Act III (Aetheris · Silver Seals): reserved endgame companies
 */
export const MERCENARY_TROOP_TYPES: MercenaryTroopTypeDef[] = [
  // ---- ACT I (Tier 1 Troop Classes Only) ----
  {
    id: 'merc_type_sellsword',
    act: 'act1',
    sealTierLabel: 'Guild Escort · T1 Swordsman',
    troopClass: 'swordsman',
    troopTierLabel: 'T1 Swordsman',
    name: 'Guild Sell-Sword',
    category: 'regular',
    weaponStyle: 'blade',
    element: 'Ash',
    biome: 'ruins',
    enemyLevel: 12,
    recommendedCp: 4200,
    lore: 'Hired Tier 1 human swordsmen flanking Copper Seal bounty hunters along Pelagos roads.',
    drops: 'Bounty Gold · Copper Contract Escort Spoils',
    escortPersonas: [
      {
        name: 'Guild Sell-Sword',
        location: 'Pelagos Bounty Contracts & Mercenary Ambushes',
        note: 'Tier 1 Swordsman Escort',
        enemyLevel: 12,
        recommendedCp: 4200,
      },
    ],
  },
  {
    id: 'merc_type_saltblade',
    act: 'act1',
    sealTierLabel: 'Copper Seals I–III · T1 Swordsman',
    troopClass: 'swordsman',
    troopTierLabel: 'T1 Swordsman',
    name: 'Guild Swordsman',
    category: 'boss',
    weaponStyle: 'blade',
    element: 'Blight',
    biome: 'ruins',
    enemyLevel: 12,
    recommendedCp: 4200,
    lore: 'Frontline Tier 1 human swordsmen relying on counter-ripostes, precision parries, and steel pressure.',
    drops: 'Bounty Gold · Star Shards · Prayer Seals · Spirit Dew',
  },
  {
    id: 'merc_type_ash_ranger',
    act: 'act1',
    sealTierLabel: 'Copper Seal I · T1 Ranger',
    troopClass: 'ranger',
    troopTierLabel: 'T1 Ranger',
    name: 'Guild Ranger',
    category: 'boss',
    weaponStyle: 'bow',
    element: 'Ash',
    biome: 'woods',
    enemyLevel: 13,
    recommendedCp: 5300,
    lore: 'Hooded Tier 1 human marksmen firing burn-tipped volleys from woodland roadblocks and cliffside ambushes.',
    drops: 'Bounty Gold · Star Shards · Prayer Seals · Forging Ore',
  },
  {
    id: 'merc_type_halberdier',
    act: 'act1',
    sealTierLabel: 'Copper Seals I–III · T1 Cavalry',
    troopClass: 'cavalry',
    troopTierLabel: 'T1 Cavalry',
    name: 'Mounted Lancer Cavalry',
    category: 'boss',
    weaponStyle: 'halberd',
    element: 'Shadow',
    biome: 'ruins',
    enemyLevel: 14,
    recommendedCp: 6400,
    lore: 'Armored Tier 1 human cavalry riding barded warhorses and breaking vanguard lines with heavy polearms.',
    drops: 'Bounty Gold · Star Shards · Prayer Seals · Spirit Dew',
  },
  {
    id: 'merc_type_assassin',
    act: 'act1',
    sealTierLabel: 'Copper Seals I–II · T1 Assassin',
    troopClass: 'assassin',
    troopTierLabel: 'T1 Assassin',
    name: 'Guild Assassin',
    category: 'boss',
    weaponStyle: 'dagger',
    element: 'Shadow',
    biome: 'ruins',
    enemyLevel: 15,
    recommendedCp: 7600,
    lore: 'Masked Tier 1 twin-dagger guild stalkers striking from dusk roads with critical bleed flurries.',
    drops: 'Bounty Gold · Star Shards · Prayer Seals · Spirit Dew',
  },
  {
    id: 'merc_type_arbalist',
    act: 'act1',
    sealTierLabel: 'Copper Seal II · T1 Ranger',
    troopClass: 'ranger',
    troopTierLabel: 'T1 Ranger',
    name: 'Glass-Eye Ranger',
    category: 'boss',
    weaponStyle: 'bow',
    element: 'Void',
    biome: 'ruins',
    enemyLevel: 18,
    recommendedCp: 10800,
    lore: 'Long-range Tier 1 sharpshooters punching through armor plating with Void-tipped heavy bolts.',
    drops: 'Bounty Gold · Star Shards · Prayer Seals · Refined Ore',
  },
  {
    id: 'merc_type_battlemage',
    act: 'act1',
    sealTierLabel: 'Copper Seals II–III · T1 Mage',
    troopClass: 'mage',
    troopTierLabel: 'T1 Mage',
    name: 'Arcanum Mage',
    category: 'boss',
    weaponStyle: 'staff',
    element: 'Ash',
    biome: 'shrine',
    enemyLevel: 19,
    recommendedCp: 12900,
    lore: 'Renegade Tier 1 human spellcasters chaining cinder barrages, Void resonance chimes, and judgment hexes.',
    drops: 'Bounty Gold · Star Shards · Prayer Seals · Spirit Dew',
  },
  {
    id: 'merc_type_sovereign',
    act: 'act1',
    sealTierLabel: 'Copper Seals II–III · T1 Swordsman Captain',
    troopClass: 'swordsman',
    troopTierLabel: 'T1 Swordsman',
    name: 'Copper Seal Sword-Captain',
    category: 'boss',
    weaponStyle: 'blade',
    element: 'Void',
    biome: 'spire',
    enemyLevel: 23,
    recommendedCp: 20500,
    lore: 'Elite Tier 1 swordsman commanders leading Copper II and Copper III companies with Bastion shields.',
    drops: 'Bounty Gold · Star Shards · Prayer Seals · Soul Fruit',
  },

  // ---- ACT II RESERVE (Iron Seals I–III · Tier 1 & Tier 2 Troop Mixture) ----
  {
    id: 'merc_type_canyon_shieldbearer',
    act: 'act2',
    sealTierLabel: 'Iron Seal I · T1/T2 Swordsman',
    troopClass: 'swordsman',
    troopTierLabel: 'T2 Shieldbearer Captain',
    name: 'Canyon Shieldbearer Captain',
    category: 'boss',
    weaponStyle: 'blade',
    element: 'Earth',
    biome: 'ruins',
    enemyLevel: 36,
    recommendedCp: 65000,
    lore: 'Iron Seal captains commanding Tier 1 Swordsmen and Tier 2 Shieldbearer Captains behind bronze canyon towers.',
    drops: 'Iron Seal Bounty · Refined Ore · Terravora Relics',
  },
  {
    id: 'merc_type_sunlance_charger',
    act: 'act2',
    sealTierLabel: 'Iron Seal I–III · T1/T2 Cavalry',
    troopClass: 'cavalry',
    troopTierLabel: 'T2 Sunlance Charger',
    name: 'Sunlance Outrider',
    category: 'boss',
    weaponStyle: 'halberd',
    element: 'Earth',
    biome: 'meadow',
    enemyLevel: 44,
    recommendedCp: 98000,
    lore: 'Mounted Iron Seal horsemen leading Tier 1 Cavalry and Tier 2 Sunlance Chargers across canyon passes.',
    drops: 'Iron Seal Bounty · Refined Ore · Cavalry Crests',
  },
  {
    id: 'merc_type_sand_skirmisher',
    act: 'act2',
    sealTierLabel: 'Iron Seal II · T1/T2 Assassin',
    troopClass: 'assassin',
    troopTierLabel: 'T2 Shadow Stalker',
    name: 'Sand-Viper Shadow Stalker',
    category: 'boss',
    weaponStyle: 'dagger',
    element: 'Blight',
    biome: 'ruins',
    enemyLevel: 48,
    recommendedCp: 120000,
    lore: 'Cloaked Iron Seal cutthroats blending Tier 1 Assassins with Tier 2 Shadow Stalkers along quarry caravans.',
    drops: 'Iron Seal Bounty · Star Shards · Astral Ore',
  },
  {
    id: 'merc_type_quarry_sapper',
    act: 'act2',
    sealTierLabel: 'Iron Seal II · T1/T2 Ranger',
    troopClass: 'ranger',
    troopTierLabel: 'T2 Arbalist Marksman',
    name: 'Quarry Arbalist Marksman',
    category: 'boss',
    weaponStyle: 'bow',
    element: 'Ash',
    biome: 'shrine',
    enemyLevel: 60,
    recommendedCp: 185000,
    lore: 'Iron Seal siege-archers mixing Tier 1 Rangers and Tier 2 Arbalist Marksmen across Stonevein Gorge.',
    drops: 'Iron Seal Bounty · Refined Ore · Soul Fruit',
  },
  {
    id: 'merc_type_monolith_hexer',
    act: 'act2',
    sealTierLabel: 'Iron Seal III · T1/T2 Mage',
    troopClass: 'mage',
    troopTierLabel: 'T2 Battle-Mage',
    name: 'Monolith Battle-Mage',
    category: 'boss',
    weaponStyle: 'staff',
    element: 'Void',
    biome: 'shrine',
    enemyLevel: 72,
    recommendedCp: 265000,
    lore: 'Exiled Terravora arcane captains mixing Tier 1 Mages and Tier 2 Battle-Mages inside Iron Seal warbands.',
    drops: 'Iron Seal Bounty · Astral Ore · Prayer Seals',
  },

  // ---- ACT III RESERVE (3 Types · Silver Seals I–III) ----
  {
    id: 'merc_type_sky_corsair',
    act: 'act3',
    sealTierLabel: 'Silver Seal I · Sky Duelist',
    name: 'Sky-Skiff Corsair',
    category: 'boss',
    weaponStyle: 'blade',
    element: 'Air',
    biome: 'spire',
    enemyLevel: 78,
    recommendedCp: 375000,
    lore: 'Aetheris privateer bladesmen boarding floating sanctuaries with gale-infused sabers.',
    drops: 'Silver Seal Bounty · Sky Relics',
  },
  {
    id: 'merc_type_gale_windstrider',
    act: 'act3',
    sealTierLabel: 'Silver Seal II · Gale Ranger',
    name: 'Gale Windstrider',
    category: 'boss',
    weaponStyle: 'bow',
    element: 'Air',
    biome: 'spire',
    enemyLevel: 84,
    recommendedCp: 410000,
    lore: 'Longbow sharpshooters riding Aetheris updrafts between shattered sky-atolls.',
    drops: 'Silver Seal Bounty · Sky Relics',
  },
  {
    id: 'merc_type_tempest_archon',
    act: 'act3',
    sealTierLabel: 'Silver Seal III · Tempest Mage',
    name: 'Tempest Bond-Mage',
    category: 'boss',
    weaponStyle: 'staff',
    element: 'Void',
    biome: 'spire',
    enemyLevel: 90,
    recommendedCp: 445000,
    lore: 'Apex Silver Seal contract sorcerers binding storm-cores and Chaos sigils.',
    drops: 'Silver Seal Bounty · Endgame Relics',
  },
];

export const CONTRACT_SEALS: ContractSealMeta[] = [
  {
    id: 'copper_1',
    label: 'Copper Seal I',
    companyName: 'The Ironhounds',
    rankIndex: 1,
    cpRange: 'Lv. 12–16 · 4.2K – 8.8K',
    accentHex: '#D97706',
    perkText: '+10% Bounty Gold from all Mercenary hunts',
    unlockRequirementDesc: 'Open across Pelagos once Valenport is defended',
  },
  {
    id: 'copper_2',
    label: 'Copper Seal II',
    companyName: 'The Bloodsworn',
    rankIndex: 2,
    cpRange: 'Lv. 18–23 · 10.8K – 20.5K',
    accentHex: '#F59E0B',
    perkText: '+15% Exp & +1 Bonus Star Shard per Contract Hunt',
    unlockRequirementDesc: 'Defeat at least 2 Copper Seal I mercenaries or clear Pelagos I-4',
  },
  {
    id: 'copper_3',
    label: 'Copper Seal III',
    companyName: 'The Gilded Blades',
    rankIndex: 3,
    cpRange: 'Lv. 24–30 · 23.5K – 36.5K',
    accentHex: '#FBBF24',
    perkText: '+10% Rare/Epic Gear Drop Luck on Mercenary & Dungeon clears',
    unlockRequirementDesc: 'Defeat at least 2 Copper Seal II mercenaries or clear Pelagos I-8',
  },
];

export const MERCENARIES: MercenaryDef[] = [
  // ================= COPPER SEAL I (5 Tier 1 Class Hunters) =================
  {
    id: 'merc_c1_garrick',
    troopTypeId: 'merc_type_saltblade',
    troopClass: 'swordsman',
    troopTier: 1,
    name: 'Garrick Thorne',
    title: 'The Salt-Blade',
    sealId: 'copper_1',
    rankOrder: 1,
    weaponStyle: 'blade',
    element: 'Blight',
    enemyLevel: 12,
    recommendedCp: 4200,
    revealStage: 14,
    biome: 'ruins',
    patrolNodes: ['mistwatch', 'shellcove', 'valenport'],
    crestPrimary: '#B45309',
    crestAccent: '#38BDF8',
    strengths: ['Quick Counter-Riposte', 'Salt-Poison Edge'],
    weakness: 'Vulnerable to high-tier burst combos',
    clueHint: 'Patrols the southern docks between Valenport and Shellcove.',
    lore: 'A disgraced Pelagos marine officer who now collects privateer blood-writs along the harbor roads.',
    rewardGold: 260,
    rewardShards: 10,
    rewardEssence: 8,
    rewardExp: 440,
  },
  {
    id: 'merc_c1_mira',
    troopTypeId: 'merc_type_ash_ranger',
    troopClass: 'ranger',
    troopTier: 1,
    name: 'Mira Vance',
    title: 'Ash-Quiver',
    sealId: 'copper_1',
    rankOrder: 2,
    weaponStyle: 'bow',
    element: 'Ash',
    enemyLevel: 13,
    recommendedCp: 5300,
    revealStage: 18,
    biome: 'woods',
    patrolNodes: ['shellcove', 'reedford', 'outpost_ashen_fang'],
    crestPrimary: '#9A3412',
    crestAccent: '#FDBA74',
    strengths: ['Burn-Tipped Volley', 'High Evasion Opening'],
    weakness: 'Low armor rating against heavy melee skills',
    clueHint: 'Ambushes supply convoys near Shellcove and Ashen Fang Camp.',
    lore: 'Once a border scout of Astralis, Mira tracks targets by campfire smoke and sells their gear to highest bidders.',
    rewardGold: 320,
    rewardShards: 12,
    rewardEssence: 10,
    rewardExp: 580,
  },
  {
    id: 'merc_c1_tovin',
    troopTypeId: 'merc_type_halberdier',
    troopClass: 'cavalry',
    troopTier: 1,
    name: 'Tovin Halberd',
    title: 'The Dock-Breaker',
    sealId: 'copper_1',
    rankOrder: 3,
    weaponStyle: 'halberd',
    element: 'Shadow',
    enemyLevel: 14,
    recommendedCp: 6400,
    revealStage: 21,
    biome: 'ruins',
    patrolNodes: ['tidehollow', 'reef_trade_city', 'mistwatch'],
    crestPrimary: '#78350F',
    crestAccent: '#94A3B8',
    strengths: ['Mounted War-Charge', 'High HP Pool'],
    weakness: 'Slow speed; weak against sustained Fire/Arcane DoTs',
    clueHint: 'Rides the misty fjord causeways outside Tidehollow.',
    lore: 'A towering ex-dockyard enforcer riding an armored harbor charger clad in salvaged galleon plate.',
    rewardGold: 390,
    rewardShards: 14,
    rewardEssence: 11,
    rewardExp: 740,
  },
  {
    id: 'merc_c1_sera',
    troopTypeId: 'merc_type_assassin',
    troopClass: 'assassin',
    troopTier: 1,
    name: 'Sera Vane',
    title: 'The Lantern-Cut',
    sealId: 'copper_1',
    rankOrder: 4,
    weaponStyle: 'dagger',
    element: 'Shadow',
    enemyLevel: 15,
    recommendedCp: 7600,
    revealStage: 25,
    biome: 'ruins',
    patrolNodes: ['reef_trade_city', 'outpost_dreadreef', 'mistwatch'],
    crestPrimary: '#92400E',
    crestAccent: '#A78BFA',
    strengths: ['Twin Bleed Strikes', 'Crit-Heavy Ambush'],
    weakness: 'Fragile once Aegis or Defense buffs are active',
    clueHint: 'Lurks near Reef Trade City alleys and Dreadreef cliff paths.',
    lore: 'A quiet guild assassin hired by Pelagos black-market syndicates to silence meddlesome adventurers.',
    rewardGold: 460,
    rewardShards: 16,
    rewardEssence: 13,
    rewardExp: 920,
  },
  {
    id: 'merc_c1_hector',
    troopTypeId: 'merc_type_halberdier',
    troopClass: 'cavalry',
    troopTier: 1,
    name: 'Hector Pike',
    title: 'Ironhound Cavalry Captain',
    sealId: 'copper_1',
    rankOrder: 5,
    weaponStyle: 'halberd',
    element: 'Ash',
    enemyLevel: 16,
    recommendedCp: 8800,
    revealStage: 30,
    biome: 'meadow',
    patrolNodes: ['reedford', 'valenport', 'lumenbrook'],
    crestPrimary: '#B45309',
    crestAccent: '#F87171',
    strengths: ['Cavalry Trample', 'Disciplined Guard'],
    weakness: 'Leaves openings immediately after heavy lance charges',
    clueHint: 'Leads Ironhound riders across the central Reedford bridge.',
    lore: 'Mounted leader of the Copper I Ironhounds, Hector treats every contract on Astralis as a cavalry campaign.',
    rewardGold: 550,
    rewardShards: 18,
    rewardEssence: 15,
    rewardExp: 1150,
  },

  // ================= COPPER SEAL II (5 Tier 1 Class Hunters) =================
  {
    id: 'merc_c2_alden',
    troopTypeId: 'merc_type_arbalist',
    troopClass: 'ranger',
    troopTier: 1,
    name: 'Alden Mercer',
    title: 'Glass-Eye Ranger',
    sealId: 'copper_2',
    rankOrder: 6,
    weaponStyle: 'bow',
    element: 'Void',
    enemyLevel: 18,
    recommendedCp: 10800,
    revealStage: 30,
    biome: 'ruins',
    patrolNodes: ['reef_trade_city', 'glass_tide_cathedral', 'tidehollow'],
    crestPrimary: '#D97706',
    crestAccent: '#67E8F9',
    strengths: ['Armor-Piercing Bolts', 'Marked Target Focus'],
    weakness: 'Struggles when rushed by high-SPD duelists',
    clueHint: 'Scouts the rim above Glass-Tide Cathedral with a brass spyglass.',
    lore: 'Replaced his lost eye with polished sea-glass from the Cathedral crater; never misses a bounty mark.',
    rewardGold: 680,
    rewardShards: 22,
    rewardEssence: 17,
    rewardExp: 1450,
  },
  {
    id: 'merc_c2_isolde',
    troopTypeId: 'merc_type_battlemage',
    troopClass: 'mage',
    troopTier: 1,
    name: 'Isolde Vey',
    title: 'Ember-Vein Mage',
    sealId: 'copper_2',
    rankOrder: 7,
    weaponStyle: 'staff',
    element: 'Ash',
    enemyLevel: 19,
    recommendedCp: 12900,
    revealStage: 35,
    biome: 'shrine',
    patrolNodes: ['frostveil_outpost', 'outpost_ashen_fang', 'reedford'],
    crestPrimary: '#EA580C',
    crestAccent: '#FDE047',
    strengths: ['Cinder Barrage', 'Self-Ignite Buffs'],
    weakness: 'Water & Ice skills extinguish her ember shield',
    clueHint: 'Tracks travelers along the mountain passes below Frostveil.',
    lore: 'Expelled from the Valenport Arcanum for illegal cinder dueling, now sells spells to the highest writ.',
    rewardGold: 800,
    rewardShards: 24,
    rewardEssence: 19,
    rewardExp: 1780,
  },
  {
    id: 'merc_c2_bramwell',
    troopTypeId: 'merc_type_halberdier',
    troopClass: 'cavalry',
    troopTier: 1,
    name: 'Bramwell Cross',
    title: 'Mounted Outrider',
    sealId: 'copper_2',
    rankOrder: 8,
    weaponStyle: 'halberd',
    element: 'Blight',
    enemyLevel: 21,
    recommendedCp: 15200,
    revealStage: 38,
    biome: 'meadow',
    patrolNodes: ['lumenbrook', 'reedford', 'amberfin_pier'],
    crestPrimary: '#CA8A04',
    crestAccent: '#A3E635',
    strengths: ['Armored Warhorse', 'Regenerating Tonic'],
    weakness: 'High burst or Armor Break cuts through his plating',
    clueHint: 'Patrols toll roadblocks on horseback near Lumenbrook and Amberfin Pier.',
    lore: 'A gilded highwayman mounted on a heavy dappled steed, collecting war-tariffs across Pelagos roads.',
    rewardGold: 950,
    rewardShards: 27,
    rewardEssence: 22,
    rewardExp: 2180,
  },
  {
    id: 'merc_c2_nyxia',
    troopTypeId: 'merc_type_assassin',
    troopClass: 'assassin',
    troopTier: 1,
    name: 'Nyxia Crow',
    title: 'Night-Bell Assassin',
    sealId: 'copper_2',
    rankOrder: 9,
    weaponStyle: 'dagger',
    element: 'Shadow',
    enemyLevel: 22,
    recommendedCp: 17800,
    revealStage: 41,
    biome: 'woods',
    patrolNodes: ['lumenbrook', 'outpost_gloomwake', 'amberfin_pier'],
    crestPrimary: '#B45309',
    crestAccent: '#F472B6',
    strengths: ['Multi-Hit Shadow Flurry', 'Light-Lock Poison'],
    weakness: 'Thorns and counter-defense punish her rapid hits',
    clueHint: 'Stalks targets on dusk roads around Gloomwake and Lumenbrook.',
    lore: 'Leaves a silver bell beside every fallen mark; rumored to trade intel with Darkness scouts.',
    rewardGold: 1120,
    rewardShards: 30,
    rewardEssence: 24,
    rewardExp: 2650,
  },
  {
    id: 'merc_c2_rowan',
    troopTypeId: 'merc_type_sovereign',
    troopClass: 'swordsman',
    troopTier: 1,
    name: 'Sir Rowan Black',
    title: 'The Oathbreaker',
    sealId: 'copper_2',
    rankOrder: 10,
    weaponStyle: 'blade',
    element: 'Void',
    enemyLevel: 23,
    recommendedCp: 20500,
    revealStage: 43,
    biome: 'spire',
    patrolNodes: ['frostveil_outpost', 'outpost_rimeblight', 'frostcrown_spire'],
    crestPrimary: '#D97706',
    crestAccent: '#C084FC',
    strengths: ['Aegis Bastion', 'Void-Steel Cleave'],
    weakness: 'Class Ultimates shatter his oath-breaker guard',
    clueHint: 'Patrols the alpine snowline between Frostveil and Rimeblight.',
    lore: 'A former Vanguard knight who tore off his crest to captain the Copper II Bloodsworn.',
    rewardGold: 1300,
    rewardShards: 34,
    rewardEssence: 27,
    rewardExp: 3150,
  },

  // ================= COPPER SEAL III (5 Tier 1 Class Hunters) =================
  {
    id: 'merc_c3_cassian',
    troopTypeId: 'merc_type_saltblade',
    troopClass: 'swordsman',
    troopTier: 1,
    name: 'Cassian Bell',
    title: 'Gilded Swordsman',
    sealId: 'copper_3',
    rankOrder: 11,
    weaponStyle: 'blade',
    element: 'Ash',
    enemyLevel: 24,
    recommendedCp: 23500,
    revealStage: 45,
    biome: 'ruins',
    patrolNodes: ['amberfin_pier', 'saltwind_reach', 'valenport'],
    crestPrimary: '#F59E0B',
    crestAccent: '#FEF08A',
    strengths: ['Precision Parry', 'Crit Surge Buff'],
    weakness: 'Sustained elemental pressure wears down his stance',
    clueHint: 'Challenges rising heroes along Amberfin Pier and coastal plazas.',
    lore: 'Flamboyant Pelagos fencing champion whose gilded rapier has ended twenty high-profile bounties.',
    rewardGold: 1520,
    rewardShards: 38,
    rewardEssence: 30,
    rewardExp: 3750,
  },
  {
    id: 'merc_c3_vespera',
    troopTypeId: 'merc_type_battlemage',
    troopClass: 'mage',
    troopTier: 1,
    name: 'Vespera Solis',
    title: 'The Bell-Mage',
    sealId: 'copper_3',
    rankOrder: 12,
    weaponStyle: 'staff',
    element: 'Void',
    enemyLevel: 26,
    recommendedCp: 26500,
    revealStage: 47,
    biome: 'shrine',
    patrolNodes: ['saltwind_reach', 'solstice_harbor', 'tide_shrine_east'],
    crestPrimary: '#EAB308',
    crestAccent: '#38BDF8',
    strengths: ['Arcane Echo Shield', 'Triple Resonance Cast'],
    weakness: 'High-SPD physical rushes interrupt her ritual tempo',
    clueHint: 'Rings corrupted sanctuary bells near Saltwind Reach.',
    lore: 'Scholar of Astralis bell-towers turned hunter, weaving Void resonance into golden chimes.',
    rewardGold: 1750,
    rewardShards: 42,
    rewardEssence: 34,
    rewardExp: 4400,
  },
  {
    id: 'merc_c3_darius',
    troopTypeId: 'merc_type_halberdier',
    troopClass: 'cavalry',
    troopTier: 1,
    name: 'Darius Gale',
    title: 'Tempest Cavalry Lancer',
    sealId: 'copper_3',
    rankOrder: 13,
    weaponStyle: 'halberd',
    element: 'Blight',
    enemyLevel: 27,
    recommendedCp: 29800,
    revealStage: 50,
    biome: 'ruins',
    patrolNodes: ['solstice_harbor', 'outpost_gloomwake', 'saltwind_reach'],
    crestPrimary: '#FBBF24',
    crestAccent: '#34D399',
    strengths: ['Relentless Gallop Charge', 'Armor-Break Lance'],
    weakness: 'Defending with high DEF/Healing stalls his blitz',
    clueHint: 'Gallops along the eastern sea-wall road outside Solstice Harbor.',
    lore: 'Rides a swift war-stallion ahead of guild columns across Pelagos, taking only the richest contracts.',
    rewardGold: 2020,
    rewardShards: 46,
    rewardEssence: 38,
    rewardExp: 5100,
  },
  {
    id: 'merc_c3_morgana',
    troopTypeId: 'merc_type_battlemage',
    troopClass: 'mage',
    troopTier: 1,
    name: 'Lady Morgana Vale',
    title: 'Crimson Arcanist',
    sealId: 'copper_3',
    rankOrder: 14,
    weaponStyle: 'staff',
    element: 'Ash',
    enemyLevel: 29,
    recommendedCp: 33000,
    revealStage: 53,
    biome: 'shrine',
    patrolNodes: ['solstice_harbor', 'megacamp_eclipse', 'frostcrown_spire'],
    crestPrimary: '#F59E0B',
    crestAccent: '#FB7185',
    strengths: ['Pyre Judgment', 'Weaken & Burn Hexes'],
    weakness: 'Class Ultimates purge and overwhelm her hexes',
    clueHint: 'Escorts high-value writs between Solstice Harbor and Eclipse Citadel.',
    lore: 'A cold noble inquisitor who treats Astralis contracts as a purge of rival champions.',
    rewardGold: 2350,
    rewardShards: 52,
    rewardEssence: 42,
    rewardExp: 5900,
  },
  {
    id: 'merc_c3_kaelen',
    troopTypeId: 'merc_type_sovereign',
    troopClass: 'swordsman',
    troopTier: 1,
    name: 'Kaelen Houndmaster',
    title: 'Copper III Sovereign',
    sealId: 'copper_3',
    rankOrder: 15,
    weaponStyle: 'blade',
    element: 'Void',
    enemyLevel: 30,
    recommendedCp: 36500,
    revealStage: 55,
    biome: 'spire',
    patrolNodes: ['megacamp_redhand', 'solstice_harbor', 'valenport'],
    crestPrimary: '#FBBF24',
    crestAccent: '#F43F5E',
    strengths: ['Apex War-Frenzy', 'Tactical Counter & Regen'],
    weakness: 'Requires Class Ultimate & upgraded gear synergy',
    clueHint: 'Roams freely across Pelagos roads hunting top-ranked heroes.',
    lore: 'Undefeated champion of the Copper III Gilded Blades, the supreme Tier 1 sword hunter of Chapter 1.',
    rewardGold: 2800,
    rewardShards: 62,
    rewardEssence: 50,
    rewardExp: 7000,
  },
];

export const FUTURE_SEAL_PREVIEW = [
  { label: 'Iron Seals I–III (Tier 1 & 2 Mix)', regions: 'Act II · Terravora', count: 15 },
  { label: 'Silver Seals I–III (Tier 2 & 3 Mix)', regions: 'Act III · Aetheris', count: 15 },
  { label: 'Crimson & Crown Seals', regions: 'Continents VII–VIII Apex', count: 10 },
];

export const MERC_TRUCE_DURATION_MS = 12 * 60 * 1000;

export function getMercenaryBribeCost(merc: MercenaryDef): number {
  return Math.max(90, Math.round(merc.rewardGold * 0.65));
}

export function getMercenaryScaledRewards(
  merc: MercenaryDef,
  bountyHeat: number,
  huntingCount: number
): {
  multiplier: number;
  gold: number;
  shards: number;
  essence: number;
  exp: number;
  seals: number;
  ore: number;
  refinedOre: number;
  spiritDew: number;
  soulFruit: number;
  lockstones: number;
} {
  const safeHeat = Math.max(0, Math.min(5, Math.round(bountyHeat)));
  const safeHunting = Math.max(0, Math.round(huntingCount));
  const multiplier = Number(
    (1 + Math.max(0, safeHeat - 1) * 0.25 + Math.max(0, safeHunting - 1) * 0.18).toFixed(2)
  );
  const baseSeals = merc.sealId === 'copper_3' ? 3 : merc.sealId === 'copper_2' ? 2 : 1;
  return {
    multiplier,
    gold: Math.round(merc.rewardGold * 2.25 * multiplier),
    shards: Math.round(merc.rewardShards * 2.1 * multiplier),
    essence: Math.round(merc.rewardEssence * 2.1 * multiplier),
    exp: Math.round(merc.rewardExp * 2.0 * multiplier),
    seals: Math.max(2, Math.round(baseSeals * 2 * multiplier)),
    ore: Math.max(6, Math.round((merc.rankOrder * 0.8 + 3) * 2 * multiplier)),
    refinedOre:
      merc.sealId === 'copper_3'
        ? Math.max(3, Math.round(5 * multiplier))
        : merc.sealId === 'copper_2'
        ? Math.max(2, Math.round(3 * multiplier))
        : Math.max(1, Math.round(1 * multiplier)),
    spiritDew:
      merc.revealStage >= 14
        ? Math.max(2, Math.round((merc.sealId === 'copper_3' ? 5 : merc.sealId === 'copper_2' ? 3 : 2) * multiplier))
        : 0,
    soulFruit:
      merc.sealId === 'copper_3'
        ? Math.max(2, Math.round(1.5 * multiplier))
        : merc.sealId === 'copper_2' && merc.rankOrder >= 4
        ? 1
        : 0,
    lockstones: merc.enemyLevel >= 52 ? (merc.enemyLevel >= 66 ? 2 : 1) : 0,
  };
}

export function getMercenaryById(id: string): MercenaryDef | undefined {
  return MERCENARIES.find((m) => m.id === id);
}

export function getMercenarySealPerks(defeatedIds: string[]) {
  const c1Done = MERCENARIES.filter((m) => m.sealId === 'copper_1' && defeatedIds.includes(m.id)).length;
  const c2Done = MERCENARIES.filter((m) => m.sealId === 'copper_2' && defeatedIds.includes(m.id)).length;
  const c3Done = MERCENARIES.filter((m) => m.sealId === 'copper_3' && defeatedIds.includes(m.id)).length;
  return {
    c1Done,
    c2Done,
    c3Done,
    goldBonusPct: c1Done >= 5 ? 10 : c1Done * 2,
    shardBonus: c2Done >= 5 ? 2 : c2Done >= 2 ? 1 : 0,
    lootLuckPct: c3Done >= 5 ? 10 : c3Done * 2,
  };
}

export function isSealUnlocked(sealId: ContractSealId, state: GameState): boolean {
  if (sealId === 'copper_1') return true;
  const defeated = state.defeatedMercenaries ?? [];
  if (sealId === 'copper_2') {
    const c1Count = MERCENARIES.filter(
      (m) => m.sealId === 'copper_1' && defeated.includes(m.id)
    ).length;
    return c1Count >= 2 || state.highestStage >= 24;
  }
  const c2Count = MERCENARIES.filter(
    (m) => m.sealId === 'copper_2' && defeated.includes(m.id)
  ).length;
  return c2Count >= 2 || state.highestStage >= 40;
}

export function isMercenaryRevealed(merc: MercenaryDef, state: GameState): boolean {
  if ((state.discoveredMercenaries ?? []).includes(merc.id)) return true;
  if ((state.defeatedMercenaries ?? []).includes(merc.id)) return true;
  if ((state.highestStage ?? 1) >= merc.revealStage) return true;
  if (merc.sealId === 'copper_1' && state.liberatedNodes.includes('valenport_prologue') && merc.rankOrder === 1) {
    return true;
  }
  if (
    merc.patrolNodes.some(
      (id) => state.liberatedNodes.includes(id) || state.clearedOutposts.includes(id)
    )
  ) {
    return true;
  }
  return false;
}

export function getSettlementCoords(nodeId: string, continentId = 'water'): [number, number] {
  const cont = CONTINENTS.find((c) => c.id === continentId) ?? CONTINENTS[0];
  const found = cont.settlements?.find((s) => s.id === nodeId);
  if (found) return [found.position[0], found.position[1]];
  return [cont.position[0], cont.position[1]];
}

export function getHeroMapTargetCoords(state: GameState): [number, number] {
  const cont = CONTINENTS.find((c) => c.id === state.currentContinentId) ?? CONTINENTS[0];
  if (cont.id === 'water') {
    const liberated = state.liberatedNodes ?? [];
    const latestHub = [...(cont.settlements ?? [])]
      .reverse()
      .find((s) => (s.tier === 'settlement' || s.tier === 'city' ? liberated.includes(s.id) : false));
    if (latestHub) return [latestHub.position[0], latestHub.position[1]];
    return [-58, 48];
  }
  return [cont.position[0], cont.position[1]];
}

export function isMercenaryBribed(mercId: string, state: GameState, now = Date.now()): boolean {
  const until = state.bribedMercenaries?.[mercId] ?? 0;
  return until > now;
}

/**
 * Ensures 0 to 5 mercenaries are active on the World Map at any time, matching bountyHeat (0..5).
 */
export function syncActiveMercenaries(state: GameState, now = Date.now()): ActiveMercenaryTracker[] {
  const targetCount = Math.max(0, Math.min(5, Math.round(state.bountyHeat ?? 1)));
  if (targetCount === 0) return [];

  const defeated = state.defeatedMercenaries ?? [];
  const bribed = state.bribedMercenaries ?? {};
  const existing = (state.activeMercenaries ?? [])
    .filter((t) => MERCENARIES.some((m) => m.id === t.id) && !defeated.includes(t.id))
    .map((t) => {
      const hasTruce = (bribed[t.id] ?? 0) > now;
      if (hasTruce) {
        return { ...t, mode: 'truce' as const, alertLevel: 0 as const };
      }
      if (t.mode === 'truce') {
        return { ...t, mode: 'patrolling' as const, alertLevel: 0 as const };
      }
      return t;
    });

  // Pick undefeated, non-bribed mercenaries ordered near the player's current highest unlocked seal
  const availablePool = MERCENARIES.filter((m) => {
    if (defeated.includes(m.id)) return false;
    if ((bribed[m.id] ?? 0) > now) return false;
    if (existing.some((e) => e.id === m.id)) return false;
    return isSealUnlocked(m.sealId, state);
  });

  const [heroX, heroZ] = getHeroMapTargetCoords(state);
  const next = existing.slice(0, targetCount);
  while (next.length < targetCount && availablePool.length > 0) {
    const idx = Math.floor(Math.random() * Math.min(availablePool.length, 6));
    const chosen = availablePool.splice(idx, 1)[0];
    // Prefer a patrol node farthest from the hero's current hub so hunters don't spawn right on top of you
    const sortedNodes = [...chosen.patrolNodes].sort((a, b) => {
      const [ax, az] = getSettlementCoords(a, 'water');
      const [bx, bz] = getSettlementCoords(b, 'water');
      return Math.hypot(bx - heroX, bz - heroZ) - Math.hypot(ax - heroX, az - heroZ);
    });
    const startNode = sortedNodes[0] ?? 'valenport';
    const [sx, sz] = getSettlementCoords(startNode, 'water');
    const outAngle = Math.atan2(sz - heroZ, sx - heroX) + (next.length - 1) * 0.45;
    next.push({
      id: chosen.id,
      continentId: 'water',
      x: Number((sx + Math.cos(outAngle) * 18).toFixed(2)),
      z: Number((sz + Math.sin(outAngle) * 18).toFixed(2)),
      targetNodeId: chosen.patrolNodes[0] ?? 'valenport',
      mode: next.length === 0 ? 'hunting' : 'patrolling',
      lastMovedAt: now,
      alertLevel: 0,
      lastAlertAt: 0,
    });
  }

  return next;
}

export interface MercenaryProximityAlert {
  level: 1 | 2;
  mercId: string;
  mercName: string;
  dist: number;
}

/**
 * Advances roaming mercenaries across Pelagos / Astralis toward either the player's hub (hunting)
 * or patrol settlements (patrolling / truce), emitting multi-stage proximity alerts before forcing an ambush.
 */
export function stepActiveMercenaries(
  state: GameState,
  now = Date.now(),
  allowAmbush = true
): {
  trackers: ActiveMercenaryTracker[];
  huntingWarningName: string | null;
  alertEvent: MercenaryProximityAlert | null;
  ambushMercId: string | null;
} {
  const synced = syncActiveMercenaries(state, now);
  if (synced.length === 0) {
    return { trackers: [], huntingWarningName: null, alertEvent: null, ambushMercId: null };
  }

  const [heroX, heroZ] = getHeroMapTargetCoords(state);
  const heat = Math.max(0, Math.min(5, Math.round(state.bountyHeat ?? 1)));
  const bribed = state.bribedMercenaries ?? {};
  const inGrace = now < (state.mercAmbushGraceUntil ?? 0);
  const patrolSoldiers = Object.values(state.mapPatrols ?? {}).reduce(
    (s, p) =>
      s +
      Object.values(p.units ?? {}).reduce((us, c) => us + Math.max(0, Number(c) || 0), 0),
    0
  );
  const patrolSlowMult = Math.max(0.35, 1 - Math.min(0.65, patrolSoldiers * 0.035));

  let huntingWarningName: string | null = null;
  let alertEvent: MercenaryProximityAlert | null = null;
  let ambushMercId: string | null = null;

  const maxActiveHunters = heat <= 2 ? 1 : heat <= 4 ? 2 : 3;

  const stepped = synced.map((tracker, idx) => {
    const def = getMercenaryById(tracker.id);
    if (!def) return tracker;

    const hasTruce = (bribed[tracker.id] ?? 0) > now;
    const isHunting = !hasTruce && idx < maxActiveHunters;
    const mode: 'hunting' | 'patrolling' | 'truce' = hasTruce
      ? 'truce'
      : isHunting
      ? 'hunting'
      : 'patrolling';

    const [destX, destZ] = isHunting
      ? [heroX, heroZ]
      : getSettlementCoords(tracker.targetNodeId, tracker.continentId);

    const dx = destX - tracker.x;
    const dz = destZ - tracker.z;
    const dist = Math.hypot(dx, dz);

    let nextX = tracker.x;
    let nextZ = tracker.z;
    let nextTarget = tracker.targetNodeId;
    let nextAlertLevel: 0 | 1 | 2 = hasTruce || inGrace ? 0 : tracker.alertLevel ?? 0;
    let nextAlertAt = tracker.lastAlertAt ?? 0;

    if (mode === 'hunting') {
      const heroDist = Math.hypot(heroX - tracker.x, heroZ - tracker.z);

      if (inGrace) {
        // Keep a wide buffer during grace cooldown and back away if too close
        if (heroDist < 20) {
          const angle = heroDist > 0.1 ? Math.atan2(tracker.z - heroZ, tracker.x - heroX) : idx * 1.3;
          const stepOut = Math.min(2.4, 21 - heroDist);
          nextX = Number((tracker.x + Math.cos(angle) * stepOut).toFixed(2));
          nextZ = Number((tracker.z + Math.sin(angle) * stepOut).toFixed(2));
        }
        nextAlertLevel = 0;
      } else {
        const minStopDist = 2.2;
        if (heroDist > minStopDist) {
          const speed = (heat >= 4 ? 1.15 : 0.85) * patrolSlowMult;
          const step = Math.min(heroDist - minStopDist, speed);
          nextX = Number((tracker.x + ((heroX - tracker.x) / heroDist) * step).toFixed(2));
          nextZ = Number((tracker.z + ((heroZ - tracker.z) / heroDist) * step).toFixed(2));
        }

        const postDist = Math.hypot(heroX - nextX, heroZ - nextZ);

        // Escalating multi-warning system with wider spacing and slower cadence before forced battle
        if (postDist >= 14) {
          nextAlertLevel = 0;
        } else if (postDist < 11.5 && nextAlertLevel < 1) {
          nextAlertLevel = 1;
          nextAlertAt = now;
          if (!alertEvent) {
            alertEvent = { level: 1, mercId: def.id, mercName: def.name, dist: postDist };
          }
          huntingWarningName = def.name;
        } else if (postDist < 7.0 && nextAlertLevel === 1 && now - nextAlertAt >= 15000) {
          nextAlertLevel = 2;
          nextAlertAt = now;
          if (!alertEvent) {
            alertEvent = { level: 2, mercId: def.id, mercName: def.name, dist: postDist };
          }
          huntingWarningName = def.name;
        } else if (
          allowAmbush &&
          !ambushMercId &&
          postDist < 3.4 &&
          nextAlertLevel >= 2 &&
          now - nextAlertAt >= 15000
        ) {
          ambushMercId = def.id;
          // Push hunter far back after ambush trigger so they cannot crowd the player again soon
          const pushAngle =
            postDist > 0.1 ? Math.atan2(nextZ - heroZ, nextX - heroX) : idx * 1.4 + 0.5;
          nextX = Number((heroX + Math.cos(pushAngle) * 24).toFixed(2));
          nextZ = Number((heroZ + Math.sin(pushAngle) * 24).toFixed(2));
          nextAlertLevel = 0;
          nextAlertAt = now;
        }
      }
    } else {
      if (dist < 2.4) {
        const nodes = def.patrolNodes;
        const curIdx = nodes.indexOf(tracker.targetNodeId);
        nextTarget = nodes[(curIdx + 1) % nodes.length] ?? nodes[0];
      } else {
        const speed = 1.0;
        const step = Math.min(dist, speed);
        nextX = Number((tracker.x + (dx / dist) * step).toFixed(2));
        nextZ = Number((tracker.z + (dz / dist) * step).toFixed(2));
      }
    }

    return {
      ...tracker,
      x: nextX,
      z: nextZ,
      targetNodeId: nextTarget,
      mode,
      lastMovedAt: now,
      alertLevel: nextAlertLevel,
      lastAlertAt: nextAlertAt,
    };
  });

  return { trackers: stepped, huntingWarningName, alertEvent, ambushMercId };
}
