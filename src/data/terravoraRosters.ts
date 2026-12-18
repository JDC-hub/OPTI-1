import { EnemyArchetype, EnemyTier, SkillElement } from '../types/game';

// =====================================================================
// TERRAVORA STORYLINE MONSTERS (32 Monsters: 14 Regulars, 8 Elites, 6 Mini-Bosses, 4 Bosses)
// Split: 11 Earth (1/3), 11 Void (1/3), 10 Discretion [Ash, Blight, Shadow] (1/3)
// =====================================================================

export interface TerravoraMonsterDef {
  id: string;
  name: string;
  tier: 'regular' | 'elite' | 'miniboss' | 'boss';
  element: SkillElement;
  archetype: EnemyArchetype;
  recommendedCp: number;
  location: string;
  lore: string;
  unlockNodes: string[];
}

/**
 * NOTE — ACT II+ ENEMY REUSE & CODEX EXCLUSION RULE:
 * Non-continent-themed Chaos, Darkness, Wilds, and Bandits enemies can be reused
 * across other Acts (including future Dungeons/Stages) instead of inventing redundant
 * variants. Reused enemies from prior Acts MUST NOT be re-added to the Codex in
 * another Act (each enemy keeps only its original single Codex entry).
 */
export const TERRAVO_STORY_MONSTERS: TerravoraMonsterDef[] = [
  // ---- 14 REGULARS (5 Earth, 5 Void, 4 Discretion) ----
  {
    id: 'terra_reg_sandstone_skirmisher',
    name: 'Sandstone Skirmisher',
    tier: 'regular',
    element: 'Earth',
    archetype: 'corsair',
    recommendedCp: 40000,
    location: 'Sandstone Crossing (II-1) / Red-Clay Drift (II-2A)',
    lore: 'Nimble desert-canyon scout wielding serrated flint sabers along Terravora’s western strait landings.',
    unlockNodes: ['sandstone_crossing', 'terra_ii_2a'],
  },
  {
    id: 'terra_reg_clay_shield_militia',
    name: 'Clay-Shield Militia',
    tier: 'regular',
    element: 'Earth',
    archetype: 'sentinel',
    recommendedCp: 44000,
    location: 'Terracotta Landing (II-2) / Canyon Ward (II-3) / Ochre Terrace (II-7)',
    lore: 'Conscripted canyon infantry braced behind kiln-fired terracotta bucklers and bronze spears.',
    unlockNodes: ['terracotta_landing', 'terra_ii_2b', 'canyon_ward', 'ochre_terrace', 'ironroot_bastion_4', 'mossforge_hollow'],
  },
  {
    id: 'terra_reg_bastion_stone_pikeman',
    name: 'Bastion Stone-Pikeman',
    tier: 'regular',
    element: 'Earth',
    archetype: 'sentinel',
    recommendedCp: 112000,
    location: 'Iron Bastion Walls & Rings (II-8 to II-15)',
    lore: 'Disciplined garrison pikemen manning Iron Bastion’s concentric stone walls and ring checkpoints.',
    unlockNodes: ['ironroot_bastion_1', 'ironroot_bastion_2', 'ironroot_bastion_3', 'ironroot_bastion_7', 'ironroot_bastion_8'],
  },
  {
    id: 'terra_reg_quarry_crag_hewer',
    name: 'Quarry Crag-Hewer',
    tier: 'regular',
    element: 'Earth',
    archetype: 'siege',
    recommendedCp: 74000,
    location: 'Redrock Crossing (II-5) / Iron Bastion Artisan Ring (II-13) / Coppervein Hold (II-18)',
    lore: 'Broad-shouldered quarry breaker swinging ironstone sledge-picks forged in canyon strip mines.',
    unlockNodes: ['redrock_crossing', 'terra_ii_7a', 'ironroot_bastion_6', 'coppervein_hold'],
  },
  {
    id: 'terra_reg_basalt_pillar_guard',
    name: 'Basalt Pillar-Guard',
    tier: 'regular',
    element: 'Earth',
    archetype: 'golem',
    recommendedCp: 126000,
    location: 'Iron Bastion Gatehouse & Middle Wall (II-9, II-12, II-15) / Granite Spire (II-20) / Basalt Reach (II-23)',
    lore: 'Animated hexagonal basalt sentry carved by Earth Wardens and twisted into silent gatekeepers.',
    unlockNodes: ['ironroot_bastion_2', 'ironroot_bastion_5', 'ironroot_bastion_8', 'granite_spire', 'basalt_reach', 'earth_harbinger', 'split_mesa_crag'],
  },
  {
    id: 'terra_reg_void_dust_stalker',
    name: 'Void-Dust Stalker',
    tier: 'regular',
    element: 'Void',
    archetype: 'corsair',
    recommendedCp: 42000,
    location: 'Sandstone Crossing (II-1) / Gorgewatch Keep (II-4) / Iron Bastion Outer Wall (II-8)',
    lore: 'Sand-cloaked ambusher infused with drifting abyssal dust that blurs its silhouette in canyon winds.',
    unlockNodes: ['sandstone_crossing', 'terra_ii_2b', 'outpost_gorgewatch', 'ironroot_bastion_1'],
  },
  {
    id: 'terra_reg_rift_fissure_acolyte',
    name: 'Rift-Fissure Acolyte',
    tier: 'regular',
    element: 'Void',
    archetype: 'geomancer',
    recommendedCp: 62000,
    location: 'Gorgewatch Keep (II-4) / Iron Bastion Upper Ring (II-14) / Basalt Reach (II-23)',
    lore: 'Channeler of subterranean Void fractures who destabilizes bedrock beneath advancing squads.',
    unlockNodes: ['outpost_gorgewatch', 'ironroot_bastion_7', 'basalt_reach'],
  },
  {
    id: 'terra_reg_null_quartz_thrall',
    name: 'Null-Quartz Thrall',
    tier: 'regular',
    element: 'Void',
    archetype: 'thrall',
    recommendedCp: 98000,
    location: 'Ochre Terrace (II-7) / Iron Bastion Middle Wall (II-12) / Amber Quarry (II-19)',
    lore: 'Quarry laborer crystallized by purple Void-quartz growths pulsing along the spine.',
    unlockNodes: ['ochre_terrace', 'ironroot_bastion_5', 'amber_quarry'],
  },
  {
    id: 'terra_reg_abyssal_shale_hound',
    name: 'Abyssal Shale-Hound',
    tier: 'regular',
    element: 'Void',
    archetype: 'beast',
    recommendedCp: 260000,
    location: 'Amber Quarry (II-19) / Cragspire City (II-21) / Ironmaw Bastion (II-22)',
    lore: 'Quadruped pack-predator plated in jagged obsidian shale plates that hunts across eastern mesas.',
    unlockNodes: ['terra_ii_15a', 'amber_quarry', 'cragspire_city', 'outpost_ironmaw'],
  },
  {
    id: 'terra_reg_eclipse_shard_bearer',
    name: 'Eclipse Shard-Bearer',
    tier: 'regular',
    element: 'Void',
    archetype: 'rime',
    recommendedCp: 140000,
    location: 'Iron Bastion Ramparts (II-10) / Granite Spire (II-20) / Cragspire City (II-21)',
    lore: 'Rift sentinel hoisting floating Void monolith shards that chill Light energy on impact.',
    unlockNodes: ['ironroot_bastion_3', 'granite_spire', 'cragspire_city', 'earth_harbinger', 'split_mesa_crag'],
  },
  {
    id: 'terra_reg_slag_cinder_raider',
    name: 'Slag-Cinder Raider',
    tier: 'regular',
    element: 'Ash',
    archetype: 'corsair',
    recommendedCp: 74000,
    location: 'Redrock Crossing (II-5) / Slaghammer Watch (II-6) / Coppervein Hold (II-18) / Sunforge Citadel (II-24)',
    lore: 'Forge-brigand armed with white-hot cleavers tempered in Terravora’s smelter trenches.',
    unlockNodes: ['redrock_crossing', 'outpost_slaghammer', 'coppervein_hold', 'outpost_ironmaw', 'sunforge_citadel'],
  },
  {
    id: 'terra_reg_furnace_spark_slinger',
    name: 'Furnace Spark-Slinger',
    tier: 'regular',
    element: 'Ash',
    archetype: 'geomancer',
    recommendedCp: 86000,
    location: 'Slaghammer Watch (II-6) / Iron Bastion Artisan Ring (II-13) / Sunforge Citadel (II-24)',
    lore: 'Foundry pyromancer hurling crucible cinders and molten slag canisters from ridge perches.',
    unlockNodes: ['outpost_slaghammer', 'terra_ii_7a', 'ironroot_bastion_6', 'sunforge_citadel'],
  },
  {
    id: 'terra_reg_moss_rot_crawler',
    name: 'Moss-Rot Crawler',
    tier: 'regular',
    element: 'Blight',
    archetype: 'beast',
    recommendedCp: 154000,
    location: 'Iron Bastion Agrarian Ring (II-11) / Mossforge Hollow (II-16) / Mudjaw Redoubt (II-17)',
    lore: 'Spore-crusted subterranean burrower infesting flooded mineral springs and terraced farmlands.',
    unlockNodes: ['ironroot_bastion_4', 'terra_ii_15a', 'mossforge_hollow', 'outpost_mudjaw'],
  },
  {
    id: 'terra_reg_canyon_shade_footpad',
    name: 'Canyon Shade-Footpad',
    tier: 'regular',
    element: 'Shadow',
    archetype: 'corsair',
    recommendedCp: 48000,
    location: 'Terracotta Landing (II-2) / Canyon Ward (II-3) / Mudjaw Redoubt (II-17)',
    lore: 'Strait-runner assassin slipping silently between narrow sandstone defiles and supply bridges.',
    unlockNodes: ['terracotta_landing', 'terra_ii_2a', 'canyon_ward', 'outpost_mudjaw'],
  },

  // ---- 8 ELITES (3 Earth, 3 Void, 2 Discretion) ----
  {
    id: 'terra_elite_terracotta_halberdier',
    name: 'Terracotta Halberdier',
    tier: 'elite',
    element: 'Earth',
    archetype: 'sentinel',
    recommendedCp: 48000,
    location: 'Western Canyon & Iron Bastion Outer Rings (II-1 to II-10)',
    lore: 'Armored vanguard polearm champion clad in kiln-hardened jade-and-terracotta plate.',
    unlockNodes: ['sandstone_crossing', 'terracotta_landing', 'terra_ii_2a', 'canyon_ward', 'outpost_slaghammer', 'ironroot_bastion_1', 'ironroot_bastion_3'],
  },
  {
    id: 'terra_elite_jade_plate_enforcer',
    name: 'Jade-Plate Enforcer',
    tier: 'elite',
    element: 'Earth',
    archetype: 'sentinel',
    recommendedCp: 168000,
    location: 'Iron Bastion Inner Rings (II-9 to II-15) / Basalt Reach (II-23)',
    lore: 'Royal Earth Palace shock-warden carrying heavy greenstone shields and seismic poleaxes.',
    unlockNodes: ['ochre_terrace', 'ironroot_bastion_2', 'ironroot_bastion_4', 'ironroot_bastion_5', 'ironroot_bastion_7', 'ironroot_bastion_8', 'mossforge_hollow', 'basalt_reach'],
  },
  {
    id: 'terra_elite_granite_siege_drummer',
    name: 'Granite Siege-Drummer',
    tier: 'elite',
    element: 'Earth',
    archetype: 'golem',
    recommendedCp: 126000,
    location: 'Redrock Crossing (II-5) / Iron Bastion (II-8, II-9, II-13, II-15) / Granite Spire (II-20)',
    lore: 'Living stone colossus hammering resonant basalt drums that rattle walls and empower allies.',
    unlockNodes: ['redrock_crossing', 'terra_ii_7a', 'ironroot_bastion_1', 'ironroot_bastion_2', 'ironroot_bastion_6', 'ironroot_bastion_8', 'coppervein_hold', 'granite_spire', 'sunforge_citadel', 'earth_harbinger', 'split_mesa_crag'],
  },
  {
    id: 'terra_elite_void_seam_spellblade',
    name: 'Void-Seam Spellblade',
    tier: 'elite',
    element: 'Void',
    archetype: 'geomancer',
    recommendedCp: 98000,
    location: 'Canyon Ward (II-3) / Ochre Terrace (II-7) / Upper Bastion (II-14) / Amber Quarry (II-19)',
    lore: 'Dusk-robed duelists weaving razor faultlines of Void energy along obsidian rapier blades.',
    unlockNodes: ['canyon_ward', 'ochre_terrace', 'ironroot_bastion_7', 'outpost_mudjaw', 'amber_quarry', 'basalt_reach'],
  },
  {
    id: 'terra_elite_obsidian_rift_cenotaph',
    name: 'Obsidian Rift-Cenotaph',
    tier: 'elite',
    element: 'Void',
    archetype: 'cenotaph',
    recommendedCp: 168000,
    location: 'Gorgewatch Keep (II-4) / Middle Wall (II-12) / Amber Quarry (II-19) / Cragspire City (II-21)',
    lore: 'Towering monolith-knight forged from volcanic glass and bound around a humming Void reliquary.',
    unlockNodes: ['outpost_gorgewatch', 'ironroot_bastion_5', 'amber_quarry', 'cragspire_city', 'outpost_ironmaw', 'earth_harbinger', 'split_mesa_crag'],
  },
  {
    id: 'terra_elite_null_core_arbalist',
    name: 'Null-Core Arbalist',
    tier: 'elite',
    element: 'Void',
    archetype: 'rime',
    recommendedCp: 62000,
    location: 'Gorgewatch Keep (II-4) / Wall Ramparts (II-10) / Granite Spire (II-20) / Cragspire City (II-21)',
    lore: 'Heavy siege crossbowman firing stasis bolts tipped with condensed abyssal crystals.',
    unlockNodes: ['sandstone_crossing', 'terra_ii_2b', 'outpost_gorgewatch', 'ironroot_bastion_3', 'granite_spire', 'cragspire_city'],
  },
  {
    id: 'terra_elite_smelter_forgemaster',
    name: 'Smelter Forgemaster',
    tier: 'elite',
    element: 'Ash',
    archetype: 'siege',
    recommendedCp: 86000,
    location: 'Slaghammer Watch (II-6) / Artisan Ring (II-13) / Coppervein Hold (II-18) / Sunforge Citadel (II-24)',
    lore: 'Crucible-armored siege smith wielding glowing slag mauls and scorching apron shields.',
    unlockNodes: ['redrock_crossing', 'outpost_slaghammer', 'ironroot_bastion_6', 'coppervein_hold', 'outpost_ironmaw', 'sunforge_citadel'],
  },
  {
    id: 'terra_elite_mire_jade_lasher',
    name: 'Mire-Jade Lasher',
    tier: 'elite',
    element: 'Blight',
    archetype: 'beast',
    recommendedCp: 154000,
    location: 'Agrarian Ring (II-11) / Mossforge Hollow (II-16) / Mudjaw Redoubt (II-17)',
    lore: 'Armored mineral-bog drake lashing intruders with corrosive jade tendrils.',
    unlockNodes: ['terracotta_landing', 'ironroot_bastion_4', 'terra_ii_15a', 'mossforge_hollow', 'outpost_mudjaw'],
  },

  // ---- 6 MINI-BOSSES (2 Earth, 2 Void, 2 Discretion) ----
  {
    id: 'terra_mini_dune_reaver_kroll',
    name: 'Dune-Reaver',
    tier: 'miniboss',
    element: 'Earth',
    archetype: 'siege',
    recommendedCp: 40000,
    location: 'Sandstone Crossing (II-1) & Canyon Ward Guard (II-3)',
    lore: 'Ruthless canyon war-captain guarding Terravora’s western ferry docks with granite tower-cleavers.',
    unlockNodes: ['sandstone_crossing', 'canyon_ward'],
  },
  {
    id: 'terra_mini_gatehouse_colossus',
    name: 'Gatehouse Colossus',
    tier: 'miniboss',
    element: 'Earth',
    archetype: 'golem',
    recommendedCp: 126000,
    location: 'Iron Bastion - Great Gatehouse (II-9) & Royal Palace Vanguard (II-15)',
    lore: 'Ancient colossal door-warden awakening within Iron Bastion’s Outer Gatehouse when breaches occur.',
    unlockNodes: ['ironroot_bastion_2', 'ironroot_bastion_8', 'earth_harbinger', 'split_mesa_crag'],
  },
  {
    id: 'terra_mini_warden_cragjaw',
    name: 'Gorge Warden',
    tier: 'miniboss',
    element: 'Void',
    archetype: 'siege',
    recommendedCp: 62000,
    location: 'Gorgewatch Keep (II-4)',
    lore: 'Obsidian-jawed garrison warden commanding cliffside Void beacons above Stonevein Gorge.',
    unlockNodes: ['outpost_gorgewatch'],
  },
  {
    id: 'terra_mini_quarry_lord_malgrim',
    name: 'Quarry Lord',
    tier: 'miniboss',
    element: 'Void',
    archetype: 'cenotaph',
    recommendedCp: 274000,
    location: 'Amber Quarry (II-19) & Cragspire Guard (II-21)',
    lore: 'Armored Void-seam overlord enslaving excavation cranes and rift crystal pits across Amber Quarry.',
    unlockNodes: ['amber_quarry', 'cragspire_city'],
  },
  {
    id: 'terra_mini_commander_slaghammer',
    name: 'Smelter Commander',
    tier: 'miniboss',
    element: 'Ash',
    archetype: 'siege',
    recommendedCp: 86000,
    location: 'Slaghammer Watch (II-6) & Sunforge Vanguard (II-24)',
    lore: 'Belligerent forge-captain raining molten mortar volleys from the northern canyon cliffs.',
    unlockNodes: ['outpost_slaghammer', 'sunforge_citadel'],
  },
  {
    id: 'terra_mini_blight_root_colossal',
    name: 'Blight-Root Colossal',
    tier: 'miniboss',
    element: 'Blight',
    archetype: 'golem',
    recommendedCp: 232000,
    location: 'Mossforge Hollow (II-16)',
    lore: 'Towering stone-and-root juggernaut corrupted by poisoned mineral springs in the Jade Basin.',
    unlockNodes: ['mossforge_hollow'],
  },

  // ---- 4 BOSSES (1 Earth, 1 Void, 2 Discretion) ----
  {
    id: 'terra_boss_strait_breaker_golg',
    name: 'Strait Breaker',
    tier: 'boss',
    element: 'Shadow',
    archetype: 'general',
    recommendedCp: 52000,
    location: 'Canyon Ward (II-3)',
    lore: 'Shadow-veiled siege general holding Terravora’s northwestern sea-gate against Pelagos fleets.',
    unlockNodes: ['canyon_ward'],
  },
  {
    id: 'terra_boss_stone_marshal_crag',
    name: 'Stone Marshal',
    tier: 'boss',
    element: 'Earth',
    archetype: 'general',
    recommendedCp: 216000,
    location: 'Iron Bastion - Royal Earth Palace (II-15)',
    lore: 'Grand Marshal of Iron Bastion’s inner citadel, wielding impenetrable tectonic wards and royal greenstone armor.',
    unlockNodes: ['ironroot_bastion_8', 'ironroot_bastion'],
  },
  {
    id: 'terra_boss_ironvein_warden_tharok',
    name: 'Ironvein Warden',
    tier: 'boss',
    element: 'Void',
    archetype: 'general',
    recommendedCp: 302000,
    location: 'Cragspire City (II-21)',
    lore: 'Abyssal fault-commander ruling the cliffside foundry spires through Void-crystal resonance.',
    unlockNodes: ['cragspire_city'],
  },
  {
    id: 'terra_boss_sunforge_archon_vex',
    name: 'Sunforge Archon',
    tier: 'boss',
    element: 'Ash',
    archetype: 'general',
    recommendedCp: 338000,
    location: 'Sunforge Citadel (II-24)',
    lore: 'Crucible archon commanding the eastern basalt citadel before Harbinger Bramok’s Split Mesa throne.',
    unlockNodes: ['sunforge_citadel'],
  },
];

export interface TerravoraStoryRoster {
  wavePreset: 'standard' | 'settlement_end' | 'city_end';
  enemyName: string;
  enemyElement: SkillElement;
  enemyArchetype: EnemyArchetype;
  enemyAltName: string;
  enemyAltElement: SkillElement;
  enemyAltArchetype: EnemyArchetype;
  eliteName: string;
  eliteElement: SkillElement;
  eliteArchetype: EnemyArchetype;
  eliteAltName: string;
  eliteAltElement: SkillElement;
  eliteAltArchetype: EnemyArchetype;
  minibossName?: string;
  minibossElement?: SkillElement;
  minibossArchetype?: EnemyArchetype;
  bossName: string;
  bossElement: SkillElement;
  bossArchetype: EnemyArchetype;
  bossTier: EnemyTier;
}

const TERRA_BY_NAME = new Map<string, TerravoraMonsterDef>(
  TERRAVO_STORY_MONSTERS.map((m) => [m.name, m])
);

function makeTerraRoster(cfg: {
  wavePreset: 'standard' | 'settlement_end' | 'city_end';
  reg1: string;
  reg2: string;
  elite1: string;
  elite2: string;
  mini?: string;
  boss?: string;
}): TerravoraStoryRoster {
  const r1 = TERRA_BY_NAME.get(cfg.reg1)!;
  const r2 = TERRA_BY_NAME.get(cfg.reg2)!;
  const e1 = TERRA_BY_NAME.get(cfg.elite1)!;
  const e2 = TERRA_BY_NAME.get(cfg.elite2)!;
  const mini = cfg.mini ? TERRA_BY_NAME.get(cfg.mini) : undefined;
  const boss = cfg.boss ? TERRA_BY_NAME.get(cfg.boss) : undefined;
  const endUnit = boss ?? mini ?? e1;
  return {
    wavePreset: cfg.wavePreset,
    enemyName: r1.name,
    enemyElement: r1.element,
    enemyArchetype: r1.archetype,
    enemyAltName: r2.name,
    enemyAltElement: r2.element,
    enemyAltArchetype: r2.archetype,
    eliteName: e1.name,
    eliteElement: e1.element,
    eliteArchetype: e1.archetype,
    eliteAltName: e2.name,
    eliteAltElement: e2.element,
    eliteAltArchetype: e2.archetype,
    minibossName: mini?.name,
    minibossElement: mini?.element,
    minibossArchetype: mini?.archetype,
    bossName: endUnit.name,
    bossElement: endUnit.element,
    bossArchetype: endUnit.archetype,
    bossTier: boss ? 'boss' : mini ? 'miniboss' : 'elite',
  };
}

export const TERRAVO_STORY_ROSTERS: Record<string, TerravoraStoryRoster> = {
  // II-1 Sandstone Crossing (Mini-Boss 1/6: Dune-Reaver)
  sandstone_crossing: makeTerraRoster({
    wavePreset: 'settlement_end',
    reg1: 'Sandstone Skirmisher',
    reg2: 'Void-Dust Stalker',
    elite1: 'Terracotta Halberdier',
    elite2: 'Null-Core Arbalist',
    mini: 'Dune-Reaver',
  }),
  // II-2 Terracotta Landing
  terracotta_landing: makeTerraRoster({
    wavePreset: 'standard',
    reg1: 'Clay-Shield Militia',
    reg2: 'Canyon Shade-Footpad',
    elite1: 'Terracotta Halberdier',
    elite2: 'Mire-Jade Lasher',
  }),
  // Optional Branches (II-2A, II-2B)
  terra_ii_2a: makeTerraRoster({
    wavePreset: 'standard',
    reg1: 'Sandstone Skirmisher',
    reg2: 'Canyon Shade-Footpad',
    elite1: 'Terracotta Halberdier',
    elite2: 'Void-Seam Spellblade',
  }),
  terra_ii_2b: makeTerraRoster({
    wavePreset: 'standard',
    reg1: 'Void-Dust Stalker',
    reg2: 'Clay-Shield Militia',
    elite1: 'Null-Core Arbalist',
    elite2: 'Terracotta Halberdier',
  }),
  // II-3 Canyon Ward (Boss 1/4: Strait Breaker)
  canyon_ward: makeTerraRoster({
    wavePreset: 'city_end',
    reg1: 'Canyon Shade-Footpad',
    reg2: 'Clay-Shield Militia',
    elite1: 'Void-Seam Spellblade',
    elite2: 'Terracotta Halberdier',
    mini: 'Dune-Reaver',
    boss: 'Strait Breaker',
  }),
  // II-4 Gorgewatch Keep (Mini-Boss 2/6: Gorge Warden)
  outpost_gorgewatch: makeTerraRoster({
    wavePreset: 'settlement_end',
    reg1: 'Void-Dust Stalker',
    reg2: 'Rift-Fissure Acolyte',
    elite1: 'Obsidian Rift-Cenotaph',
    elite2: 'Null-Core Arbalist',
    mini: 'Gorge Warden',
  }),
  // II-5 Redrock Crossing
  redrock_crossing: makeTerraRoster({
    wavePreset: 'standard',
    reg1: 'Quarry Crag-Hewer',
    reg2: 'Slag-Cinder Raider',
    elite1: 'Smelter Forgemaster',
    elite2: 'Granite Siege-Drummer',
  }),
  // II-6 Slaghammer Watch (Mini-Boss 3/6: Smelter Commander)
  outpost_slaghammer: makeTerraRoster({
    wavePreset: 'settlement_end',
    reg1: 'Slag-Cinder Raider',
    reg2: 'Furnace Spark-Slinger',
    elite1: 'Smelter Forgemaster',
    elite2: 'Terracotta Halberdier',
    mini: 'Smelter Commander',
  }),
  // II-7 Ochre Terrace & II-7A Sunstone Ridge Pass
  ochre_terrace: makeTerraRoster({
    wavePreset: 'standard',
    reg1: 'Clay-Shield Militia',
    reg2: 'Null-Quartz Thrall',
    elite1: 'Void-Seam Spellblade',
    elite2: 'Jade-Plate Enforcer',
  }),
  terra_ii_7a: makeTerraRoster({
    wavePreset: 'standard',
    reg1: 'Quarry Crag-Hewer',
    reg2: 'Furnace Spark-Slinger',
    elite1: 'Granite Siege-Drummer',
    elite2: 'Smelter Forgemaster',
  }),
  // II-8 to II-15 Iron Bastion (Ba Sing Se 3-Ring Capital)
  ironroot_bastion_1: makeTerraRoster({
    wavePreset: 'standard',
    reg1: 'Bastion Stone-Pikeman',
    reg2: 'Void-Dust Stalker',
    elite1: 'Terracotta Halberdier',
    elite2: 'Granite Siege-Drummer',
  }),
  // II-9 Great Gatehouse (Mini-Boss 4/6: Gatehouse Colossus)
  ironroot_bastion_2: makeTerraRoster({
    wavePreset: 'settlement_end',
    reg1: 'Basalt Pillar-Guard',
    reg2: 'Bastion Stone-Pikeman',
    elite1: 'Granite Siege-Drummer',
    elite2: 'Jade-Plate Enforcer',
    mini: 'Gatehouse Colossus',
  }),
  ironroot_bastion_3: makeTerraRoster({
    wavePreset: 'standard',
    reg1: 'Bastion Stone-Pikeman',
    reg2: 'Eclipse Shard-Bearer',
    elite1: 'Null-Core Arbalist',
    elite2: 'Terracotta Halberdier',
  }),
  ironroot_bastion_4: makeTerraRoster({
    wavePreset: 'standard',
    reg1: 'Clay-Shield Militia',
    reg2: 'Moss-Rot Crawler',
    elite1: 'Mire-Jade Lasher',
    elite2: 'Jade-Plate Enforcer',
  }),
  ironroot_bastion_5: makeTerraRoster({
    wavePreset: 'standard',
    reg1: 'Basalt Pillar-Guard',
    reg2: 'Null-Quartz Thrall',
    elite1: 'Jade-Plate Enforcer',
    elite2: 'Obsidian Rift-Cenotaph',
  }),
  ironroot_bastion_6: makeTerraRoster({
    wavePreset: 'standard',
    reg1: 'Quarry Crag-Hewer',
    reg2: 'Furnace Spark-Slinger',
    elite1: 'Smelter Forgemaster',
    elite2: 'Granite Siege-Drummer',
  }),
  ironroot_bastion_7: makeTerraRoster({
    wavePreset: 'standard',
    reg1: 'Bastion Stone-Pikeman',
    reg2: 'Rift-Fissure Acolyte',
    elite1: 'Jade-Plate Enforcer',
    elite2: 'Void-Seam Spellblade',
  }),
  // II-15 Iron Bastion - Royal Earth Palace (Boss 2/4: Stone Marshal)
  ironroot_bastion_8: makeTerraRoster({
    wavePreset: 'city_end',
    reg1: 'Basalt Pillar-Guard',
    reg2: 'Bastion Stone-Pikeman',
    elite1: 'Jade-Plate Enforcer',
    elite2: 'Granite Siege-Drummer',
    mini: 'Gatehouse Colossus',
    boss: 'Stone Marshal',
  }),
  // II-15A Jade Basin Watch
  terra_ii_15a: makeTerraRoster({
    wavePreset: 'standard',
    reg1: 'Moss-Rot Crawler',
    reg2: 'Abyssal Shale-Hound',
    elite1: 'Mire-Jade Lasher',
    elite2: 'Jade-Plate Enforcer',
  }),
  // II-16 Mossforge Hollow (Mini-Boss 5/6: Blight-Root Colossal)
  mossforge_hollow: makeTerraRoster({
    wavePreset: 'settlement_end',
    reg1: 'Moss-Rot Crawler',
    reg2: 'Clay-Shield Militia',
    elite1: 'Mire-Jade Lasher',
    elite2: 'Jade-Plate Enforcer',
    mini: 'Blight-Root Colossal',
  }),
  // II-17 Mudjaw Redoubt
  outpost_mudjaw: makeTerraRoster({
    wavePreset: 'standard',
    reg1: 'Moss-Rot Crawler',
    reg2: 'Canyon Shade-Footpad',
    elite1: 'Mire-Jade Lasher',
    elite2: 'Void-Seam Spellblade',
  }),
  // II-18 Coppervein Hold
  coppervein_hold: makeTerraRoster({
    wavePreset: 'standard',
    reg1: 'Quarry Crag-Hewer',
    reg2: 'Slag-Cinder Raider',
    elite1: 'Smelter Forgemaster',
    elite2: 'Granite Siege-Drummer',
  }),
  // II-19 Amber Quarry (Mini-Boss 6/6: Quarry Lord)
  amber_quarry: makeTerraRoster({
    wavePreset: 'settlement_end',
    reg1: 'Null-Quartz Thrall',
    reg2: 'Abyssal Shale-Hound',
    elite1: 'Obsidian Rift-Cenotaph',
    elite2: 'Void-Seam Spellblade',
    mini: 'Quarry Lord',
  }),
  // II-20 Granite Spire
  granite_spire: makeTerraRoster({
    wavePreset: 'standard',
    reg1: 'Basalt Pillar-Guard',
    reg2: 'Eclipse Shard-Bearer',
    elite1: 'Granite Siege-Drummer',
    elite2: 'Null-Core Arbalist',
  }),
  // II-21 Cragspire City (Boss 3/4: Ironvein Warden)
  cragspire_city: makeTerraRoster({
    wavePreset: 'city_end',
    reg1: 'Abyssal Shale-Hound',
    reg2: 'Eclipse Shard-Bearer',
    elite1: 'Obsidian Rift-Cenotaph',
    elite2: 'Null-Core Arbalist',
    mini: 'Quarry Lord',
    boss: 'Ironvein Warden',
  }),
  // II-22 Ironmaw Bastion
  outpost_ironmaw: makeTerraRoster({
    wavePreset: 'standard',
    reg1: 'Slag-Cinder Raider',
    reg2: 'Abyssal Shale-Hound',
    elite1: 'Smelter Forgemaster',
    elite2: 'Obsidian Rift-Cenotaph',
  }),
  // II-23 Basalt Reach
  basalt_reach: makeTerraRoster({
    wavePreset: 'standard',
    reg1: 'Basalt Pillar-Guard',
    reg2: 'Rift-Fissure Acolyte',
    elite1: 'Jade-Plate Enforcer',
    elite2: 'Void-Seam Spellblade',
  }),
  // II-24 Sunforge Citadel (Boss 4/4: Sunforge Archon)
  sunforge_citadel: makeTerraRoster({
    wavePreset: 'city_end',
    reg1: 'Furnace Spark-Slinger',
    reg2: 'Slag-Cinder Raider',
    elite1: 'Smelter Forgemaster',
    elite2: 'Granite Siege-Drummer',
    mini: 'Smelter Commander',
    boss: 'Sunforge Archon',
  }),
  // II-25 Split Mesa Crag (Harbinger Bramok Continent Finale)
  earth_harbinger: {
    ...makeTerraRoster({
      wavePreset: 'city_end',
      reg1: 'Basalt Pillar-Guard',
      reg2: 'Eclipse Shard-Bearer',
      elite1: 'Obsidian Rift-Cenotaph',
      elite2: 'Granite Siege-Drummer',
      mini: 'Gatehouse Colossus',
    }),
    bossName: 'Bramok, Titan of the Split Mesa',
    bossElement: 'Earth',
    bossArchetype: 'harbinger',
    bossTier: 'continent_boss',
  },
};

export function getTerravoraStoryRoster(nodeId: string): TerravoraStoryRoster | undefined {
  return TERRAVO_STORY_ROSTERS[nodeId];
}
