import {
  FAMILIARS,
  FAMILIAR_EGG_PITY_CAP,
  HERO_CLASSES,
  ACT2_ASCENSIONS,
  SKILLS,
  hasTerravoraUnlocked,
} from '../data/gameData';
import {
  ALL_RELICS,
  RELIC_GACHA_RATES,
  RELIC_PITY_EPIC,
  RELIC_PITY_MYTHIC,
  RELIC_PITY_RARE,
  RELIC_VAULTS,
  RelicDef,
  RelicRarity,
} from '../data/relicData';
import { GameState, SkillDef, SpecialPrayerTargetClass } from '../types/game';
import { ResourceKind } from '../components/ResourceArt';

/**
 * ============================================================================
 * GACHA ODDS & PRIZE POOL SINGLE SOURCE OF TRUTH
 * ============================================================================
 * NOTE FOR MAINTAINERS:
 * Every Gacha UI "Odds List" modal reads directly from these helpers and data
 * registries. Whenever new prizes are added:
 *   1. New Light Skills added to `SKILLS` (src/data/gameData.ts) automatically
 *      enter `getStandardPrayerPool` / `getSpecialPrayerPool` and update
 *      Standard & Special Prayer odds live.
 *   2. New Familiars added to `FAMILIARS` (src/data/gameData.ts) automatically
 *      update Familiar Spirit Egg drop rates live.
 *   3. New Relics added to `ALL_RELICS` (src/data/relicData.ts) automatically
 *      update Relic Vault & Fortune Chest drop rates live.
 *   4. Update `FAMILIAR_EGG_RATES` or `FORTUNE_CHEST_RATES` below if you add
 *      new non-unit drop buckets or adjust drop probabilities — both App.tsx
 *      pulls and the Odds List popup share these exact constants.
 * ============================================================================
 */

export type GachaBannerId = 'standard_prayer' | 'special_prayer' | 'familiar' | 'chest' | 'relics';

export interface PrayerPoolConfig {
  pityCap: number;
  act2Weight: number;
  newSkillChanceAct1: number;
  newSkillChanceAct2: number;
}

export const PRAYER_CONFIG: {
  standard: PrayerPoolConfig;
  special: Omit<PrayerPoolConfig, 'newSkillChanceAct1' | 'newSkillChanceAct2'> & {
    newSkillChance: number;
  };
} = {
  standard: {
    pityCap: 50,
    act2Weight: 0.72,
    newSkillChanceAct1: 0.22,
    newSkillChanceAct2: 0.25,
  },
  special: {
    pityCap: 25,
    act2Weight: 0.7,
    newSkillChance: 0.35,
  },
};

/**
 * NOTE: Standard Prayer only pulls Light skills matching the hero's active
 * base class (`state.heroClass`). In Act I, Act II & Ascension skills are excluded.
 */
export function getStandardPrayerPool(state: GameState, act2Unlocked: boolean): SkillDef[] {
  return SKILLS.filter(
    (s) =>
      s.origin === 'Light' &&
      s.classType === state.heroClass &&
      (act2Unlocked ? true : !s.requiresAct2 && !s.ascensionId)
  );
}

/**
 * NOTE: Special Prayer (Act II+) pulls strictly from the selected base class
 * (Swordsman/Mage base Act I & II skills) or strictly from the chosen sub-class.
 */
export function getSpecialPrayerPool(target: SpecialPrayerTargetClass): SkillDef[] {
  return SKILLS.filter((s) => {
    if (s.origin !== 'Light') return false;
    if (target === 'swordsman' || target === 'mage') {
      return s.classType === target && !s.ascensionId;
    }
    return s.ascensionId === target;
  });
}

/**
 * NOTE: Shared Spirit Egg Gacha rates used by `handlePullFamiliarEgg` in App.tsx
 * and `computeFamiliarEggOdds` below. Adding new Familiars to `FAMILIARS` or new
 * entries to `nonFamiliarDrops` automatically updates the Odds List popup.
 */
export const FAMILIAR_EGG_RATES = {
  familiarChance: 0.2,
  upgradableBias: 0.72,
  pityCap: FAMILIAR_EGG_PITY_CAP,
  nonFamiliarDrops: [
    {
      id: 'egg_drop_soulFruit',
      kind: 'soulFruit' as const,
      resourceKind: 'soulFruit' as ResourceKind,
      label: '+1 Soul Fruit',
      subLabel: 'Skill Tree Catalyst',
      weightWithinNonFamiliar: 0.28,
    },
    {
      id: 'egg_drop_starShards',
      kind: 'starShards' as const,
      resourceKind: 'starShards' as ResourceKind,
      label: '+8–14 Star Shards',
      subLabel: 'Grove Blessing',
      weightWithinNonFamiliar: 0.28,
    },
    {
      id: 'egg_drop_gold',
      kind: 'gold' as const,
      resourceKind: 'gold' as ResourceKind,
      label: '+180–340 Gold',
      subLabel: 'Fey Treasure',
      weightWithinNonFamiliar: 0.28,
    },
    {
      id: 'egg_drop_spiritDew',
      kind: 'spiritDew' as const,
      resourceKind: 'spiritDew' as ResourceKind,
      label: '+2–3 Spirit Dew',
      subLabel: 'Dew Spring Echo (Refund)',
      weightWithinNonFamiliar: 0.16,
    },
  ],
};

/**
 * NOTE: Shared Fortune Chest Gacha rates used by `handleOpenFortuneChest` in App.tsx
 * and `computeFortuneChestOdds` below. Adjust weights or add new drop entries here
 * to keep chest rewards and the Odds List 100% synchronized.
 */
export const FORTUNE_CHEST_RATES = {
  jackpotInterval: 25,
  jackpotUnownedRelicChance: 0.45,
  relicChance: 0.12,
  gearChance: 0.2,
  gearRareChance: 0.3,
  oreChance: 0.18,
  refinedOreSplitChance: 0.45,
  dewChance: 0.16,
  shardsChance: 0.16,
  essenceChance: 0.12,
  tokenChance: 0.06,
  prayerSealSplitChance: 0.55,
};

export interface GachaOddsPrizeItem {
  id: string;
  name: string;
  subLabel: string;
  tierLabel: string;
  tierColorClass: string;
  probabilityPct: number;
  owned?: boolean;
  isMaxed?: boolean;
  badgeText?: string;
  skill?: SkillDef;
  familiarId?: string;
  relic?: RelicDef;
  resourceKind?: ResourceKind;
  isJackpotOnly?: boolean;
}

export interface GachaOddsSummaryTier {
  label: string;
  probabilityPct: number;
  colorClass: string;
  detail?: string;
}

export interface GachaOddsSnapshot {
  bannerId: GachaBannerId;
  title: string;
  subtitle: string;
  pityText: string;
  totalPoolCount: number;
  notes: string[];
  tierSummary: GachaOddsSummaryTier[];
  prizes: GachaOddsPrizeItem[];
}

function computeBucketProbability(
  skill: SkillDef,
  bucket: SkillDef[],
  act2Weight: number
): number {
  if (bucket.length === 0) return 0;
  const act2 = bucket.filter((s) => Boolean(s.requiresAct2 || s.ascensionId));
  const act1 = bucket.filter((s) => !s.requiresAct2 && !s.ascensionId);
  if (act2.length > 0 && act1.length > 0) {
    const isAct2Skill = Boolean(skill.requiresAct2 || skill.ascensionId);
    return isAct2Skill ? act2Weight / act2.length : (1 - act2Weight) / act1.length;
  }
  return 1 / bucket.length;
}

export function computePrayerOdds(
  state: GameState,
  mode: 'standard_prayer' | 'special_prayer',
  explicitTarget?: SpecialPrayerTargetClass
): GachaOddsSnapshot {
  const act2Unlocked = hasTerravoraUnlocked(state);
  const isSpecial = mode === 'special_prayer';
  const target: SpecialPrayerTargetClass =
    explicitTarget ?? state.specialPrayerTargetClass ?? state.heroClass;

  const pool = isSpecial
    ? getSpecialPrayerPool(target)
    : getStandardPrayerPool(state, act2Unlocked);

  const act2Weight = isSpecial
    ? PRAYER_CONFIG.special.act2Weight
    : PRAYER_CONFIG.standard.act2Weight;
  const newChance = isSpecial
    ? PRAYER_CONFIG.special.newSkillChance
    : act2Unlocked
    ? PRAYER_CONFIG.standard.newSkillChanceAct2
    : PRAYER_CONFIG.standard.newSkillChanceAct1;

  const pityCap = isSpecial ? PRAYER_CONFIG.special.pityCap : PRAYER_CONFIG.standard.pityCap;
  const pityCur = isSpecial ? state.specialPrayerPity ?? 0 : state.prayerPity ?? 0;

  const unlockedSet = new Set(state.unlockedSkills);
  const lockedPool = pool.filter((s) => !unlockedSet.has(s.id));

  const prizes: GachaOddsPrizeItem[] = pool.map((sk) => {
    const owned = unlockedSet.has(sk.id);
    const inLocked = lockedPool.some((ls) => ls.id === sk.id);
    const pFromLocked = inLocked ? computeBucketProbability(sk, lockedPool, act2Weight) : 0;
    const pFromAll = computeBucketProbability(sk, pool, act2Weight);
    const exactProb =
      lockedPool.length > 0
        ? newChance * pFromLocked + (1 - newChance) * pFromAll
        : pFromAll;

    const ascMeta = sk.ascensionId ? ACT2_ASCENSIONS[sk.ascensionId] : null;
    const classTitle = ascMeta ? ascMeta.name : HERO_CLASSES[sk.classType].name;
    const isAct2 = Boolean(sk.requiresAct2 || sk.ascensionId);

    return {
      id: sk.id,
      name: sk.name,
      subLabel: `${classTitle} · ${sk.element}${sk.isUltimate ? ' · Ultimate' : ''}`,
      tierLabel: isAct2 ? 'Act II (Rare 0★)' : 'Act I (Common 0★)',
      tierColorClass: isAct2 ? 'text-sky-300' : 'text-emerald-300',
      probabilityPct: exactProb * 100,
      owned,
      badgeText: owned ? 'Owned (Shards on Dupe)' : 'New Unlock',
      skill: sk,
    };
  });

  prizes.sort((a, b) => {
    if (b.probabilityPct !== a.probabilityPct) return b.probabilityPct - a.probabilityPct;
    return a.name.localeCompare(b.name);
  });

  const act2Sum = prizes
    .filter((p) => Boolean(p.skill?.requiresAct2 || p.skill?.ascensionId))
    .reduce((acc, p) => acc + p.probabilityPct, 0);
  const act1Sum = Math.max(0, 100 - act2Sum);

  const newSkillEffectivePct = prizes
    .filter((p) => !p.owned)
    .reduce((acc, p) => acc + p.probabilityPct, 0);

  const tierSummary: GachaOddsSummaryTier[] = [];
  if (act2Sum > 0.01) {
    tierSummary.push({
      label: 'Act II Skills',
      probabilityPct: act2Sum,
      colorClass: 'text-sky-300',
      detail: 'Start Rare 0★',
    });
  }
  if (act1Sum > 0.01) {
    tierSummary.push({
      label: 'Act I Skills',
      probabilityPct: act1Sum,
      colorClass: 'text-emerald-300',
      detail: 'Start Common 0★',
    });
  }
  tierSummary.push({
    label: lockedPool.length > 0 ? 'Unowned Skill Hit' : 'Duplicate Shards',
    probabilityPct: lockedPool.length > 0 ? newSkillEffectivePct : 100,
    colorClass: 'text-amber-300',
    detail: lockedPool.length > 0 ? `${lockedPool.length} missing` : 'All skills unlocked',
  });

  const targetTitle = isSpecial
    ? target === 'swordsman' || target === 'mage'
      ? HERO_CLASSES[target].name
      : ACT2_ASCENSIONS[target].name
    : HERO_CLASSES[state.heroClass].name;

  return {
    bannerId: mode,
    title: isSpecial ? `Special Prayer · ${targetTitle}` : `Standard Prayer · ${targetTitle}`,
    subtitle: isSpecial
      ? `Strictly pulls ${targetTitle} skills using Special Seals`
      : act2Unlocked
      ? `Pulls ${targetTitle} Act I & Act II skills (Act II prioritized)`
      : `Pulls ${targetTitle} Act I skills only`,
    pityText: `Pity ${pityCur}/${pityCap} (${Math.max(0, pityCap - pityCur)} pulls to guaranteed skill)`,
    totalPoolCount: prizes.length,
    notes: [
      `Active Pool Size: ${prizes.length} skills (${prizes.length - lockedPool.length} owned, ${lockedPool.length} unowned).`,
      'Probabilities reflect your live collection: missing skills receive an unowned boost until collected.',
      isSpecial
        ? 'Duplicate pulls award 3× Shards (65%) or 4× Shards (35%), and 5× Shards on pity.'
        : act2Unlocked
        ? 'Act II duplicates award 2×–3× Shards (4× on pity); Act I duplicates award 1×–2× Shards (3× on pity).'
        : 'Duplicate Act I skills award 1×–2× Shards (3× on pity).',
    ],
    tierSummary,
    prizes,
  };
}

export function computeFamiliarEggOdds(state: GameState): GachaOddsSnapshot {
  const { familiarChance, upgradableBias, pityCap, nonFamiliarDrops } = FAMILIAR_EGG_RATES;
  const eggPity = state.familiarHatchPity ?? 0;
  const ownedMap = state.ownedFamiliars ?? {};
  const starMap = state.familiarStars ?? {};

  const upgradable = FAMILIARS.filter(
    (f) => (ownedMap[f.id] ?? 0) <= 0 || (starMap[f.id] ?? 1) < 5
  );

  const familiarPrizes: GachaOddsPrizeItem[] = FAMILIARS.map((fam) => {
    const curLv = ownedMap[fam.id] ?? 0;
    const curStar = curLv > 0 ? starMap[fam.id] ?? 1 : 0;
    const isUpgradable = curLv <= 0 || curStar < 5;

    let probWithinFam = 1 / Math.max(1, FAMILIARS.length);
    if (upgradable.length > 0) {
      probWithinFam =
        (isUpgradable ? upgradableBias / upgradable.length : 0) +
        (1 - upgradableBias) / FAMILIARS.length;
    }

    return {
      id: `fam_${fam.id}`,
      name: fam.name,
      subLabel: `${fam.title} · ${fam.element} · ${fam.assistName}`,
      tierLabel: curLv <= 0 ? 'Familiar (New 1★)' : curStar < 5 ? `Familiar (${curStar}★ → ${curStar + 1}★)` : 'Familiar (5★ Max → +12 Shards)',
      tierColorClass: 'text-emerald-300',
      probabilityPct: familiarChance * probWithinFam * 100,
      owned: curLv > 0,
      isMaxed: curStar >= 5,
      badgeText: curLv <= 0 ? 'Unowned' : `${curStar}★`,
      familiarId: fam.id,
    };
  });

  const nonFamChance = 1 - familiarChance;
  const resourcePrizes: GachaOddsPrizeItem[] = nonFamiliarDrops.map((d) => ({
    id: d.id,
    name: d.label,
    subLabel: d.subLabel,
    tierLabel: 'Sanctuary Supply',
    tierColorClass: 'text-sky-300',
    probabilityPct: nonFamChance * d.weightWithinNonFamiliar * 100,
    resourceKind: d.resourceKind,
  }));

  const prizes = [...familiarPrizes, ...resourcePrizes].sort(
    (a, b) => b.probabilityPct - a.probabilityPct
  );

  return {
    bannerId: 'familiar',
    title: 'Spirit Egg Hatchery',
    subtitle: 'Hatch Familiars up to 5★ or gather Grove & Skill Tree resources',
    pityText: `Egg Pity ${eggPity}/${pityCap} (${Math.max(0, pityCap - eggPity)} pulls to guaranteed Familiar)`,
    totalPoolCount: prizes.length,
    notes: [
      `Guaranteed Familiar every ${pityCap} pulls (${Math.round(upgradableBias * 100)}% weighted toward familiars below 5★).`,
      'Duplicate pulls for 5★ Max Familiars automatically grant +12 Star Shards.',
    ],
    tierSummary: [
      {
        label: 'All Familiars',
        probabilityPct: familiarChance * 100,
        colorClass: 'text-emerald-300',
        detail: `${FAMILIARS.length} companions`,
      },
      {
        label: 'Soul Fruit',
        probabilityPct: nonFamChance * nonFamiliarDrops[0].weightWithinNonFamiliar * 100,
        colorClass: 'text-lime-300',
      },
      {
        label: 'Star Shards / Gold',
        probabilityPct:
          nonFamChance *
          (nonFamiliarDrops[1].weightWithinNonFamiliar + nonFamiliarDrops[2].weightWithinNonFamiliar) *
          100,
        colorClass: 'text-amber-300',
      },
      {
        label: 'Dew Refund',
        probabilityPct: nonFamChance * nonFamiliarDrops[3].weightWithinNonFamiliar * 100,
        colorClass: 'text-cyan-300',
      },
    ],
    prizes,
  };
}

export function computeFortuneChestOdds(state: GameState): GachaOddsSnapshot {
  const terraOpen = hasTerravoraUnlocked(state);
  const ownedRelics = state.relics ?? {};
  const pulls = state.fortuneChestPulls ?? 0;
  const jackpotIn = FORTUNE_CHEST_RATES.jackpotInterval - (pulls % FORTUNE_CHEST_RATES.jackpotInterval);

  const chestRelicPool = ALL_RELICS.filter(
    (r) => r.rarity !== 'mythic' && (r.continentId === 'water' || (terraOpen && r.continentId === 'earth'))
  );
  const commonRollPool = chestRelicPool.filter(
    (r) => r.rarity === 'common' || r.rarity === 'uncommon' || r.rarity === 'rare'
  );
  const activeCommonRelics = commonRollPool.length > 0 ? commonRollPool : chestRelicPool;

  const jackpotOnlyRelics = chestRelicPool.filter(
    (r) => r.rarity === 'epic' || r.rarity === 'legendary'
  );

  const relicPrizes: GachaOddsPrizeItem[] = activeCommonRelics.map((rel) => {
    const owned = (ownedRelics[rel.id] ?? 0) > 0;
    return {
      id: `chest_rel_${rel.id}`,
      name: rel.name,
      subLabel: `${rel.continentId === 'earth' ? 'Terravora' : 'Pelagos'} · ${rel.desc}`,
      tierLabel: `${rel.rarity.toUpperCase()} Relic`,
      tierColorClass:
        rel.rarity === 'rare'
          ? 'text-sky-300'
          : rel.rarity === 'uncommon'
          ? 'text-emerald-300'
          : 'text-slate-300',
      probabilityPct: (FORTUNE_CHEST_RATES.relicChance / Math.max(1, activeCommonRelics.length)) * 100,
      owned,
      badgeText: owned ? 'Owned → Dust' : 'Relic',
      relic: rel,
    };
  });

  const jackpotPrizes: GachaOddsPrizeItem[] = jackpotOnlyRelics.map((rel) => {
    const owned = (ownedRelics[rel.id] ?? 0) > 0;
    return {
      id: `chest_jp_rel_${rel.id}`,
      name: rel.name,
      subLabel: `Every 25th Pull Jackpot · ${rel.desc}`,
      tierLabel: `${rel.rarity.toUpperCase()} Jackpot Relic`,
      tierColorClass: rel.rarity === 'legendary' ? 'text-amber-300' : 'text-fuchsia-300',
      probabilityPct: 0,
      isJackpotOnly: true,
      owned,
      badgeText: owned ? 'Owned' : '25th Jackpot',
      relic: rel,
    };
  });

  const materialPrizes: GachaOddsPrizeItem[] = [
    {
      id: 'chest_gear_uncommon',
      name: 'T1 Uncommon Gear (Any Slot)',
      subLabel: 'Weapon / Offhand / Helm / Armor / Boots',
      tierLabel: 'Equipment',
      tierColorClass: 'text-emerald-300',
      probabilityPct:
        FORTUNE_CHEST_RATES.gearChance * (1 - FORTUNE_CHEST_RATES.gearRareChance) * 100,
    },
    {
      id: 'chest_gear_rare',
      name: 'T1 Rare Gear (Any Slot)',
      subLabel: 'Weapon / Offhand / Helm / Armor / Boots',
      tierLabel: 'Rare Equipment',
      tierColorClass: 'text-sky-300',
      probabilityPct: FORTUNE_CHEST_RATES.gearChance * FORTUNE_CHEST_RATES.gearRareChance * 100,
    },
    {
      id: 'chest_ore_iron',
      name: '+8–14 Iron Ore',
      subLabel: 'Smithy Forging Ore',
      tierLabel: 'Material',
      tierColorClass: 'text-slate-300',
      probabilityPct:
        FORTUNE_CHEST_RATES.oreChance * (1 - FORTUNE_CHEST_RATES.refinedOreSplitChance) * 100,
      resourceKind: 'ore',
    },
    {
      id: 'chest_ore_refined',
      name: '+2–3 Refined Ore',
      subLabel: 'Slot Forging Material',
      tierLabel: 'Rare Material',
      tierColorClass: 'text-sky-300',
      probabilityPct:
        FORTUNE_CHEST_RATES.oreChance * FORTUNE_CHEST_RATES.refinedOreSplitChance * 100,
      resourceKind: 'refinedOre',
    },
    {
      id: 'chest_dew',
      name: '+3–5 Spirit Dew',
      subLabel: 'Spirit Egg Hatching',
      tierLabel: 'Material',
      tierColorClass: 'text-cyan-300',
      probabilityPct: FORTUNE_CHEST_RATES.dewChance * 100,
      resourceKind: 'spiritDew',
    },
    {
      id: 'chest_shards',
      name: '+10–18 Star Shards',
      subLabel: 'Seal & Tree Catalyst',
      tierLabel: 'Material',
      tierColorClass: 'text-amber-200',
      probabilityPct: FORTUNE_CHEST_RATES.shardsChance * 100,
      resourceKind: 'starShards',
    },
    {
      id: 'chest_essence',
      name: '+2–4 Skill Essence',
      subLabel: 'Skill Training Material',
      tierLabel: 'Material',
      tierColorClass: 'text-lime-300',
      probabilityPct: FORTUNE_CHEST_RATES.essenceChance * 100,
      resourceKind: 'skillEssence',
    },
    {
      id: 'chest_seal',
      name: '+1 Prayer Seal',
      subLabel: 'Altar Summon Seal',
      tierLabel: 'Special',
      tierColorClass: 'text-sky-300',
      probabilityPct:
        FORTUNE_CHEST_RATES.tokenChance * FORTUNE_CHEST_RATES.prayerSealSplitChance * 100,
      resourceKind: 'prayerSeals',
    },
    {
      id: 'chest_key',
      name: '+1 Fortune Key',
      subLabel: 'Bonus Harbor Chest Key',
      tierLabel: 'Special',
      tierColorClass: 'text-amber-300',
      probabilityPct:
        FORTUNE_CHEST_RATES.tokenChance * (1 - FORTUNE_CHEST_RATES.prayerSealSplitChance) * 100,
      resourceKind: 'fortuneKeys',
    },
    {
      id: 'chest_jackpot_epic_gear',
      name: 'T1 Epic Gear (Guaranteed Jackpot)',
      subLabel: 'Every 25th pull · 55% or fallback when Relics owned',
      tierLabel: 'Jackpot Gear',
      tierColorClass: 'text-fuchsia-300',
      probabilityPct: 0,
      isJackpotOnly: true,
      badgeText: '25th Jackpot',
    },
  ];

  const prizes = [...materialPrizes, ...relicPrizes, ...jackpotPrizes].sort((a, b) => {
    if (Boolean(a.isJackpotOnly) !== Boolean(b.isJackpotOnly)) {
      return a.isJackpotOnly ? 1 : -1;
    }
    return b.probabilityPct - a.probabilityPct;
  });

  return {
    bannerId: 'chest',
    title: 'Valenport Fortune Chest',
    subtitle: terraOpen
      ? 'Includes Pelagos & Terravora Relics, Gear, and Materials'
      : 'Includes Pelagos Relics, Gear, and Sanctuary Materials',
    pityText: `${jackpotIn} pull${jackpotIn === 1 ? '' : 's'} until Guaranteed Epic+ Jackpot (every 25th pull)`,
    totalPoolCount: prizes.length,
    notes: [
      'Every 25th pull guarantees an Epic+ Jackpot: 45% unowned Rare/Epic/Legendary Relic or 55% T1 Epic Gear.',
      'Chest Relic pool automatically expands when Terravora (Act II) is unlocked.',
    ],
    tierSummary: [
      { label: 'Equipment', probabilityPct: FORTUNE_CHEST_RATES.gearChance * 100, colorClass: 'text-emerald-300' },
      { label: 'Ore / Materials', probabilityPct: (FORTUNE_CHEST_RATES.oreChance + FORTUNE_CHEST_RATES.dewChance + FORTUNE_CHEST_RATES.shardsChance + FORTUNE_CHEST_RATES.essenceChance) * 100, colorClass: 'text-sky-300' },
      { label: 'Relic Drop', probabilityPct: FORTUNE_CHEST_RATES.relicChance * 100, colorClass: 'text-amber-300', detail: `${activeCommonRelics.length} relics` },
      { label: 'Seals / Keys', probabilityPct: FORTUNE_CHEST_RATES.tokenChance * 100, colorClass: 'text-fuchsia-300' },
    ],
    prizes,
  };
}

const RELIC_RARITY_ORDER: RelicRarity[] = [
  'mythic',
  'legendary',
  'epic',
  'rare',
  'uncommon',
  'common',
];

const RELIC_RARITY_LABEL: Record<RelicRarity, { label: string; color: string }> = {
  common: { label: 'Common', color: 'text-slate-300' },
  uncommon: { label: 'Uncommon', color: 'text-emerald-300' },
  rare: { label: 'Rare', color: 'text-sky-300' },
  epic: { label: 'Epic', color: 'text-fuchsia-300' },
  legendary: { label: 'Legendary', color: 'text-amber-300' },
  mythic: { label: 'Mythic', color: 'text-rose-300' },
};

export function computeRelicVaultOdds(
  state: GameState,
  vaultId: 'water' | 'earth'
): GachaOddsSnapshot {
  const vaultMeta = RELIC_VAULTS.find((v) => v.continentId === vaultId);
  const vaultPool = ALL_RELICS.filter((r) => r.continentId === vaultId);
  const ownedRelics = state.relics ?? {};

  const countByRarity: Record<RelicRarity, number> = {
    common: 0,
    uncommon: 0,
    rare: 0,
    epic: 0,
    legendary: 0,
    mythic: 0,
  };
  for (const r of vaultPool) {
    countByRarity[r.rarity] += 1;
  }

  const rarityIdx = (rar: RelicRarity) => RELIC_RARITY_ORDER.indexOf(rar);

  const prizes: GachaOddsPrizeItem[] = [...vaultPool]
    .sort((a, b) => {
      const diff = rarityIdx(a.rarity) - rarityIdx(b.rarity);
      if (diff !== 0) return diff;
      return a.name.localeCompare(b.name);
    })
    .map((rel) => {
      const owned = (ownedRelics[rel.id] ?? 0) > 0;
      const tierPct = RELIC_GACHA_RATES[rel.rarity] ?? 0;
      const countInTier = Math.max(1, countByRarity[rel.rarity]);
      return {
        id: rel.id,
        name: rel.name,
        subLabel: rel.desc,
        tierLabel: RELIC_RARITY_LABEL[rel.rarity].label,
        tierColorClass: RELIC_RARITY_LABEL[rel.rarity].color,
        probabilityPct: tierPct / countInTier,
        owned,
        badgeText: owned ? 'Owned → Dust' : 'Missing',
        relic: rel,
      };
    });

  const pityRare = state.relicPityRare ?? 0;
  const pityEpic = state.relicPityEpic ?? 0;
  const pityMythic = state.relicPityMythic ?? 0;

  return {
    bannerId: 'relics',
    title: vaultMeta?.name ?? 'Relic Vault',
    subtitle: `${vaultPool.length} collectible Relics (${vaultPool.filter((r) => (ownedRelics[r.id] ?? 0) > 0).length} owned)`,
    pityText: `Pity: Rare ${pityRare}/${RELIC_PITY_RARE} · Epic ${pityEpic}/${RELIC_PITY_EPIC} · Mythic ${pityMythic}/${RELIC_PITY_MYTHIC}`,
    totalPoolCount: prizes.length,
    notes: [
      `Guarantees Rare+ every ${RELIC_PITY_RARE} pulls, Epic+ every ${RELIC_PITY_EPIC} pulls, and Mythic every ${RELIC_PITY_MYTHIC} pulls.`,
      'Duplicate relics automatically convert into Relic Dust for Slot Upgrades and Relic Forging.',
    ],
    tierSummary: RELIC_RARITY_ORDER.filter((r) => countByRarity[r] > 0).map((r) => ({
      label: `${RELIC_RARITY_LABEL[r].label} (${countByRarity[r]})`,
      probabilityPct: RELIC_GACHA_RATES[r],
      colorClass: RELIC_RARITY_LABEL[r].color,
      detail: `${(RELIC_GACHA_RATES[r] / countByRarity[r]).toFixed(2)}% ea`,
    })),
    prizes,
  };
}

export function formatOddsPercent(pct: number): string {
  if (pct <= 0) return 'Jackpot';
  if (pct >= 10) return `${pct.toFixed(1)}%`;
  if (pct >= 1) return `${pct.toFixed(2)}%`;
  return `${pct.toFixed(3)}%`;
}
