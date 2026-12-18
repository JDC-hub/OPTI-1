import {
  ACT2_ASCENSIONS,
  FAMILIARS,
  QUESTS,
  SKILLS,
  STAGES,
  createGearItem,
  createInitialState,
  getTodayDayKey,
} from '../data/gameData';
import { ALL_RELICS } from '../data/relicData';
import { CONTINENTS } from '../data/worldMapData';
import { CATHEDRAL_TOTAL_FLOORS } from '../data/cathedralData';
import { MINES_TOTAL_SUBFLOORS } from '../data/minesData';
import { Act2AscensionId, EquipSlot, GameState, Rarity } from '../types/game';

const POST_ACT2_CODE_MAP: Record<string, Act2AscensionId> = {
  'POST-ACT2': 'knight',
  'POST-ACT2-KNIGHT': 'knight',
  'POST-ACT2-ASSASSIN': 'assassin',
  'POST-ACT2-CLERIC': 'cleric',
  'POST-ACT2-SORCERER': 'sorcerer',
};

export const POST_ACT2_GAME_CODES = Object.keys(POST_ACT2_CODE_MAP);

/**
 * Resolves a short Game Code (e.g. "POST-ACT2", "POST-ACT2-ASSASSIN",
 * "POST-ACT2-CLERIC", "POST-ACT2-SORCERER") into a full post-Act II GameState
 * equipped with Tier 2 Mythic gear and complete Act I + Act II progression.
 */
export function resolveGameCodePreset(rawInput: string): GameState | null {
  const normalized = rawInput.trim().toUpperCase();
  const ascId = POST_ACT2_CODE_MAP[normalized];
  if (!ascId) return null;

  const ascDef = ACT2_ASCENSIONS[ascId];
  const heroClass = ascDef.baseClass;
  const base = createInitialState(heroClass, heroClass === 'mage' ? 'girl' : 'boy');

  const slots: EquipSlot[] = ['weapon', 'offhand', 'helm', 'armor', 'boots'];
  const equipped = {
    weapon: createGearItem('weapon', 'mythic', 75, heroClass, 2, 74),
    offhand: createGearItem('offhand', 'mythic', 75, heroClass, 2, 74),
    helm: createGearItem('helm', 'mythic', 75, heroClass, 2, 74),
    armor: createGearItem('armor', 'mythic', 75, heroClass, 2, 74),
    boots: createGearItem('boots', 'mythic', 75, heroClass, 2, 74),
  };
  const inventory = slots.map((slot) =>
    createGearItem(slot, 'legendary', 75, heroClass, 2, 72)
  );

  // Unlock all skills of the chosen class path + base Act I/II skills
  const eligibleSkills = SKILLS.filter(
    (s) =>
      s.origin === 'Light' &&
      s.classType === heroClass &&
      (!s.ascensionId || s.ascensionId === ascId)
  );
  const unlockedSkills = Array.from(
    new Set([...base.unlockedSkills, ...eligibleSkills.map((s) => s.id)])
  );
  const skillLevels: Record<string, number> = { ...base.skillLevels };
  const skillRarities: Record<string, Rarity> = {
    ...base.skillRarities,
  };
  const skillStars: Record<string, number> = { ...base.skillStars };
  const skillShards: Record<string, number> = { ...base.skillShards };

  for (const sk of eligibleSkills) {
    skillLevels[sk.id] = 40;
    skillRarities[sk.id] = 'mythic';
    skillStars[sk.id] = 5;
    skillShards[sk.id] = 50;
  }

  const equippedNormals = eligibleSkills
    .filter((s) => !s.isUltimate && s.ascensionId === ascId)
    .slice(0, 3)
    .map((s) => s.id);
  const classUlt = eligibleSkills.find((s) => s.isUltimate && s.ascensionId === ascId);

  // Familiars maxed out
  const ownedFamiliars: Record<string, number> = {};
  const familiarStars: Record<string, number> = {};
  for (const fam of FAMILIARS) {
    ownedFamiliars[fam.id] = 75;
    familiarStars[fam.id] = 5;
  }

  // Relics 45/45 unlocked + Mythic/Legendary loadout equipped
  const relics: Record<string, number> = {};
  for (const rel of ALL_RELICS) {
    relics[rel.id] = 1;
  }
  const topRelics = [
    ...ALL_RELICS.filter((r) => r.rarity === 'mythic'),
    ...ALL_RELICS.filter((r) => r.rarity === 'legendary'),
  ]
    .slice(0, 5)
    .map((r) => r.id);

  // Liberate Act I & Act II world map hubs, outposts, shrines, and bridges
  const waterContinent = CONTINENTS.find((c) => c.id === 'water');
  const earthContinent = CONTINENTS.find((c) => c.id === 'earth');
  const allAct12Hubs = [
    ...(waterContinent?.settlements ?? []),
    ...(earthContinent?.settlements ?? []),
  ];
  const settlementLevels: Record<string, number> = {};
  const liberatedNodes: string[] = [];
  const clearedOutposts: string[] = [];
  const activatedShrines: string[] = [];
  for (const hub of allAct12Hubs) {
    if (hub.tier === 'capital' || hub.tier === 'city' || hub.tier === 'settlement') {
      settlementLevels[hub.id] = 5;
    }
    if (hub.tier === 'outpost' || hub.tier === 'megacamp') {
      clearedOutposts.push(hub.id);
    }
    if (hub.tier === 'shrine') {
      activatedShrines.push(hub.id);
    }
    liberatedNodes.push(hub.id);
  }

  const now = Date.now();
  return {
    ...base,
    heroName: `${ascDef.name}`,
    heroClass,
    starterClassChosen: true,
    ascendedClass: ascId,
    terravoraUnlocked: true,
    level: 75,
    exp: 0,
    overflowExp: 250000,
    rankIndex: 14,
    gold: 2500000,
    starShards: 18500,
    prayerSeals: 120,
    specialPrayerSeals: 45,
    specialPrayerTargetClass: ascId,
    skillEssence: 15000,
    energy: 300,
    classBadges: {
      swordsman: 50,
      mage: 50,
    },
    materials: {
      ore: 5000,
      refinedOre: 1200,
      astralOre: 850,
      wood: 2500,
      stone: 2500,
      seaGlass: 500,
      coralAmber: 400,
      abyssalPearl: 300,
      ochreShard: 600,
      ironrootAmber: 500,
      slagQuartz: 450,
      basaltCore: 350,
      sunforgeRelic: 250,
      spiritDew: 450,
      soulFruit: 180,
      emberRoot: 220,
      tideKelp: 220,
      iceDew: 220,
    },
    settlementLevels,
    slotLevels: {
      weapon: 75,
      offhand: 75,
      helm: 75,
      armor: 75,
      boots: 75,
    },
    equipped,
    inventory,
    unlockedSkills,
    equippedSkills: equippedNormals.length > 0 ? equippedNormals : base.equippedSkills,
    equippedUltimate: classUlt?.id ?? base.equippedUltimate,
    skillLevels,
    skillRarities,
    skillStars,
    skillShards,
    familiarUnlocked: true,
    activeFamiliarId: FAMILIARS[0].id,
    ownedFamiliars,
    familiarStars,
    currentStage: STAGES.length,
    highestStage: STAGES.length,
    currentContinentId: 'earth',
    reclaimedContinents: ['water', 'earth'],
    activatedShrines,
    clearedOutposts,
    liberatedNodes,
    smugglerUnlocked: true,
    act1FinaleClaimed: true,
    act1GuideSeen: true,
    frostspireNormalCleared: true,
    frostspireHardCleared: true,
    frostspireCrests: 120,
    cathedralHighestFloor: CATHEDRAL_TOTAL_FLOORS,
    cathedralKeys: 8,
    minesHighestSubFloor: MINES_TOTAL_SUBFLOORS,
    repairedBridges: ['quarry_gorge_span'],
    clearedMaterialDungeons: [91, 94, 95, 92, 93, 96, 17, 23, 34, 43, 56, 201, 202, 203, 204, 205],
    dungeonClears: {
      frostcrown: ['normal', 'hard'],
      sun_pyramid: ['normal', 'hard'],
      jade_fault_sanctum: ['normal', 'hard'],
      obsidian_sunforge_core: ['normal', 'hard'],
    },
    fortuneKeys: 80,
    fortuneChestLevel: 25,
    relics,
    equippedRelics: [
      topRelics[0] ?? null,
      topRelics[1] ?? null,
      topRelics[2] ?? null,
      topRelics[3] ?? null,
      topRelics[4] ?? null,
    ],
    relicSlotLevels: [5, 5, 5, 5, 5],
    relicResonanceFloor: 5,
    relicDust: 4500,
    gemBag: {
      crimson_fury: 1,
      amber_tempo: 1,
      emerald_vital: 1,
      cobalt_pierce: 1,
      violet_ward: 1,
    },
    claimedQuests: QUESTS.map((q) => q.id),
    statsTracker: {
      kills: 2400,
      enhances: 375,
      prayers: 180,
      bosses: 85,
    },
    dailyBountiesDay: getTodayDayKey(),
    materialSweepsDay: getTodayDayKey(),
    lastSavedAt: now,
    lastIdleCollectAt: now,
  };
}
