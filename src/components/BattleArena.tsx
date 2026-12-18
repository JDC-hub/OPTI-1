import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Crosshair,
  Eye,
  FastForward,
  Filter,
  Info,
  Lock,
  Pause,
  Play,
  RotateCcw,
  Save,
  Shield,
  Sparkles,
  Swords,
  X,
} from 'lucide-react';
import {
  BattleSpeed,
  CombatEffect,
  ComputedStats,
  EnemyArchetype,
  EnemyKitProfile,
  EnemySkillDef,
  EnemyTier,
  GameState,
  GearItem,
  SiegeBuffState,
  SkillDef,
  SkillElement,
  SkillVfxPattern,
  StageDef,
} from '../types/game';
import {
  CHAPTER1_STORY_LOOT_TABLE,
  CONTINENT_POTION_INGREDIENTS,
  ContinentIngredientKey,
  ENEMY_TIER_CONFIG,
  FAMILIARS,
  HERO_CLASSES,
  PELAGOS_PROMO_MATERIALS,
  PROLOGUE_STORY_LOOT_TABLE,
  PelagosPromoMaterialKey,
  SKILLS,
  STAGES,
  HERO_SHIELD_DURATION_SEC,
  COMBAT_TURN_SEC,
  buildEnemyKitProfile,
  createGearItem,
  getActiveAscensionDef,
  getChaosAgentForStage,
  getDefaultSkillsForClass,
  getElementMultiplier,
  getElementWeaknesses,
  getEnemyAttackIntervalSec,
  getEnemyStatsForLevel,
  getHeroAttackIntervalSec,
  getHeroShieldCapPct,
  getLevelDeltaCombatModifiers,
  getMaxFamiliarLevel,
  getSkillCooldownSec,
  getSkillScaling,
  hasTerravoraUnlocked,
  inferEnemyLevelFromPower,
  isPrologueCleared,
  isShieldSkillBlockedByCap,
  resolveStagePotionIngredientKey,
  resolveUnitEnemyLevel,
  rollLootFromTable,
  rollStagePotionIngredient,
  rollStoryPromoMaterial,
  rollTerravoraCampaignGear,
} from '../data/gameData';
import { TERRAVO_CAMPAIGN } from '../data/worldMapData';
import { getCathedralFloorDef, rollCathedralGear } from '../data/cathedralData';
import { getMinesSubFloorDef } from '../data/minesData';
import { DungeonBuffTotals, DungeonEncounterWave } from '../data/dungeonData';
import { FamiliarCombatProfile, getFamiliarCombatProfile } from '../data/familiarData';
import { resolveBattleScene } from '../pixel/pixelBattleScenery';
import { formatCompact } from '../utils/format';
import { sound } from '../utils/sound';
import {
  ActiveElementalStatus,
  BREAK_TYPE_META,
  BreakDamageType,
  STATUS_META,
  getBossWeaknesses,
  getStatusFromBreakType,
  mapSkillToBreakType,
  resolveElementalCombo,
} from '../utils/combatMechanics';
import { getAbyssalAscentSurgeDef, getAscensionCombatPerk } from '../data/actProgressionData';
import { BattleBarkDef, findBattleBarksForUnit } from '../data/storyData';
import { EnemyInspectorModal, InspectableBattleEnemy } from './EnemyInspectorModal';
import { HeroInspectorModal } from './HeroInspectorModal';
import { CombatEffectLogo, EnemySkillLogo } from './EnemyLogos';
import { CompanionSprite, EnemyTierTag, FamiliarSprite, HeroSprite, MonsterSprite } from './GameArt';
import { PowerBadge, getLevelReadinessClass } from './PowerBadge';
import { ResourceKind, ResourceSprite } from './ResourceArt';
import { PixelBattleScenery } from './PixelBattleScenery';
import { SkillEmblem } from './SkillEmblem';
import { ActiveSkillVfx, PixelSlashArc, SkillBattleVfx } from './SkillBattleVfx';
import { MercenarySprite } from './MercenaryLogo';
import { getMercenaryById } from '../data/mercenaryData';
import {
  BattleAnalyticsPanel,
  BattleAnalyticsSnapshot,
  DPS_SOURCE_ORDER,
  DpsAbilityStat,
  DpsSourceKey,
  DpsTimelinePoint,
  createEmptyAnalyticsSnapshot,
} from './BattleAnalyticsPanel';

interface FloatingText {
  id: number;
  text: string;
  isCrit?: boolean;
  isHeal?: boolean;
  isWeak?: boolean;
  kind?: 'normal' | 'crit' | 'heal' | 'weak' | 'combo' | 'skill' | 'parry' | 'stagger';
  xOffset: number;
  yOffset: number;
  side: 'hero' | 'enemy';
  targetUid?: string;
}

type CombatLogCategory = 'damage' | 'status' | 'skill' | 'system';
type CombatLogFilterKey = 'damage' | 'status' | 'skill';
type CombatLogTone = 'damage' | 'crit' | 'heal' | 'status' | 'debuff' | 'skill' | 'ult' | 'system';

interface CombatLogEntry {
  id: number;
  category: CombatLogCategory;
  text: string;
  tone: CombatLogTone;
}

interface CombatLogFilters {
  damage: boolean;
  status: boolean;
  skill: boolean;
}

const MAX_COMBAT_LOG_ENTRIES = 60;

const COMBAT_LOG_FILTER_OPTIONS: Array<{
  key: CombatLogFilterKey;
  label: string;
  shortLabel: string;
  labelClass: string;
  dotClass: string;
}> = [
  {
    key: 'damage',
    label: 'Damage Numbers',
    shortLabel: 'Damage',
    labelClass: 'text-rose-200',
    dotClass: 'bg-rose-400',
  },
  {
    key: 'status',
    label: 'Status Effects',
    shortLabel: 'Status',
    labelClass: 'text-sky-200',
    dotClass: 'bg-sky-400',
  },
  {
    key: 'skill',
    label: 'Skill Triggers',
    shortLabel: 'Skills',
    labelClass: 'text-amber-200',
    dotClass: 'bg-amber-400',
  },
];

const COMBAT_LOG_BADGE_LABEL: Record<CombatLogCategory, string> = {
  damage: 'DMG',
  status: 'STS',
  skill: 'SKL',
  system: 'SYS',
};

const COMBAT_LOG_BADGE_CLASS: Record<CombatLogCategory, string> = {
  damage: 'bg-rose-500/15 border-rose-500/40 text-rose-300',
  status: 'bg-sky-500/15 border-sky-500/40 text-sky-300',
  skill: 'bg-amber-500/15 border-amber-500/40 text-amber-300',
  system: 'bg-slate-600/20 border-slate-600/50 text-slate-300',
};

const COMBAT_LOG_TONE_CLASS: Record<CombatLogTone, string> = {
  damage: 'text-slate-200',
  crit: 'text-rose-300 font-bold',
  heal: 'text-emerald-300',
  status: 'text-sky-300',
  debuff: 'text-fuchsia-300',
  skill: 'text-amber-200',
  ult: 'text-yellow-300 font-bold',
  system: 'text-slate-300',
};

const shortUnitName = (name: string) => name.split(',')[0];

interface EnemyIntentState {
  kind: 'strike' | 'heavy' | 'skill';
  skill?: EnemySkillDef;
}

interface EncounterUnitBlueprint {
  name: string;
  tier: EnemyTier;
  archetype: EnemyArchetype;
  element: SkillElement | 'Chaos';
  hpMult: number;
  atkMult: number;
  isBossUnit?: boolean;
  isChaosIntrusion?: boolean;
  isGeneralBoss?: boolean;
}

interface ActiveEncounterWave {
  eventTag: string;
  isBossReward: boolean;
  isChaosIntrusion?: boolean;
  isGeneralBoss?: boolean;
  units: EncounterUnitBlueprint[];
}

interface BattleEnemyUnit {
  uid: string;
  name: string;
  tier: EnemyTier;
  archetype: EnemyArchetype;
  element: SkillElement | 'Chaos';
  level: number;
  maxHp: number;
  hp: number;
  atk: number;
  def: number;
  atkMult: number;
  maxArmor: number;
  armor: number;
  shieldElement?: SkillElement | 'Chaos';
  maxShield: number;
  shield: number;
  shieldReductionPct: number;
  kit: EnemyKitProfile;
  turnCount: number;
  isBossUnit: boolean;
  isChaosIntrusion?: boolean;
  isGeneralBoss?: boolean;
  effects: CombatEffect[];
  intent: EnemyIntentState;
  chaosTetherTriggered: boolean;
  permafrostTriggered: boolean;
  pos: { x: number; y: number };
  isHit: boolean;
  slashColor: string | null;
  attackPhase: 'idle' | 'windup' | 'lunge';
  attackGlowColor: string | null;
  mercenaryId?: string;
  stagger?: number;
  maxStagger?: number;
  staggeredTurns?: number;
  staggeredSec?: number;
  weaknesses?: BreakDamageType[];
  elemStatuses?: ActiveElementalStatus[];
  attackIntervalSec: number;
  attackTimerSec: number;
  castWindupSec: number;
  castWindupMaxSec: number;
  mechanicTimerSec: number;
  dotTimerSec: number;
}

function pickNextIntentForUnit(
  tier: EnemyTier,
  kit: EnemyKitProfile
): EnemyIntentState {
  const pool = kit.skills;
  const skillChance =
    tier === 'overlord' || tier === 'continent_boss' || tier === 'boss'
      ? 0.85
      : tier === 'miniboss'
      ? 0.78
      : tier === 'elite'
      ? 0.68
      : 0.42;

  if (pool.length > 0 && Math.random() < skillChance) {
    // Weighted pick so Regular buffs/debuffs remain rare while higher tiers use them reliably
    const weighted: EnemySkillDef[] = [];
    pool.forEach((sk) => {
      const hasStatus = Boolean(sk.selfBuff || sk.applyDebuff);
      if (!hasStatus) {
        weighted.push(sk, sk, sk);
      } else {
        const procW = sk.applyDebuff ? kit.debuffProcChance : kit.buffProcChance;
        if (Math.random() < procW) {
          weighted.push(sk, sk);
        } else {
          weighted.push(sk);
        }
      }
    });
    const source = weighted.length > 0 ? weighted : pool;
    const picked = source[Math.floor(Math.random() * source.length)];
    return { kind: 'skill', skill: picked };
  }
  return { kind: tier !== 'regular' && Math.random() < 0.35 ? 'heavy' : 'strike' };
}

function getBlueprintFrontPriority(bp: EncounterUnitBlueprint): number {
  const tierRank =
    bp.tier === 'overlord'
      ? 60
      : bp.tier === 'continent_boss'
      ? 55
      : bp.tier === 'boss'
      ? 50
      : bp.tier === 'miniboss'
      ? 40
      : bp.tier === 'elite'
      ? 25
      : 10;
  const roleBonus =
    bp.archetype === 'general' ||
    bp.archetype === 'harbinger' ||
    bp.archetype === 'overlord'
      ? 8
      : bp.archetype === 'siege' || bp.archetype === 'beast' || bp.archetype === 'golem' || bp.archetype === 'sentinel'
      ? 5
      : 0;
  return tierRank + roleBonus;
}

function getUnitFrontPriority(unit: BattleEnemyUnit): number {
  const tierRank =
    unit.tier === 'overlord'
      ? 60
      : unit.tier === 'continent_boss'
      ? 55
      : unit.tier === 'boss'
      ? 50
      : unit.tier === 'miniboss'
      ? 40
      : unit.tier === 'elite'
      ? 25
      : 10;
  const roleBonus =
    unit.archetype === 'general' ||
    unit.archetype === 'harbinger' ||
    unit.archetype === 'overlord'
      ? 8
      : unit.archetype === 'siege' || unit.archetype === 'beast' || unit.archetype === 'golem' || unit.archetype === 'sentinel'
      ? 5
      : 0;
  return tierRank + roleBonus;
}

/**
 * Staggered Battle Formation:
 * - 1 enemy: center
 * - 2 enemies: staggered diagonal (1 front, 1 back)
 * - 3 enemies: 1 Front Line, 2 Back Line
 * - 4 enemies: 2 Front Line, 2 Back Line
 * - 5 enemies: 2 Front Line (max 2), 3 Back Line (max 3)
 */
function getActionSpawnPos(idx: number, total: number): { x: number; y: number } {
  if (total <= 1) return { x: 75, y: 54 };
  const presets: Record<number, Array<{ x: number; y: number }>> = {
    2: [
      { x: 67, y: 44 },
      { x: 80, y: 66 },
    ],
    3: [
      { x: 66, y: 54 },
      { x: 82, y: 34 },
      { x: 82, y: 74 },
    ],
    4: [
      { x: 65, y: 40 },
      { x: 66, y: 68 },
      { x: 82, y: 33 },
      { x: 83, y: 73 },
    ],
    5: [
      { x: 64, y: 41 },
      { x: 65, y: 67 },
      { x: 82, y: 28 },
      { x: 84, y: 52 },
      { x: 82, y: 76 },
    ],
  };
  const group = presets[Math.min(5, total)] ?? presets[5];
  return group[idx] ?? { x: 75, y: 54 };
}

function buildEncounterQueue(stage: StageDef, isTrialMode: boolean): ActiveEncounterWave[] {
  const baseName = stage.enemyName;
  const baseEl = stage.enemyElement ?? stage.element ?? 'Blight';
  const baseArch = stage.enemyArchetype ?? 'thrall';
  const eliteName = stage.eliteName ?? `${baseName} Specialist`;
  const eliteEl = stage.eliteElement ?? stage.element ?? 'Shadow';
  const eliteArch = stage.eliteArchetype ?? baseArch;

  const altName = stage.enemyAltName;
  const altEl = stage.enemyAltElement ?? baseEl;
  const altArch = stage.enemyAltArchetype ?? 'corsair';
  const eliteAltName = stage.eliteAltName;
  const eliteAltEl = stage.eliteAltElement ?? eliteEl;
  const eliteAltArch = stage.eliteAltArchetype ?? eliteArch;

  const makeRegular = (index: number, hpMult = 0.44, atkMult = 0.5): EncounterUnitBlueprint => {
    const useAlt = index % 2 === 1;
    return {
      name: useAlt
        ? altName ??
          (baseName.toLowerCase().includes('skirmisher')
            ? `${baseName.replace(/skirmisher/i, '').trim()} Raider`
            : `${baseName} Skirmisher`)
        : baseName,
      tier: 'regular',
      archetype: useAlt ? altArch : baseArch,
      element: useAlt ? altEl : baseEl,
      hpMult,
      atkMult,
    };
  };

  const makeElite = (index: number, hpMult = 0.68, atkMult = 0.75): EncounterUnitBlueprint => {
    const useAlt = index % 2 === 1 && Boolean(eliteAltName);
    return {
      name: useAlt ? eliteAltName! : index === 0 ? eliteName : `${eliteName} Guard`,
      tier: 'elite',
      archetype: useAlt ? eliteAltArch : eliteArch,
      element: useAlt ? eliteAltEl : eliteEl,
      hpMult,
      atkMult,
    };
  };

  if (isTrialMode) {
    const resolvedTier: EnemyTier =
      stage.enemyTier ?? stage.bossTier ?? (stage.id >= 18 ? 'boss' : 'miniboss');

    if (resolvedTier === 'regular') {
      const patrolCount = 4;
      return [
        {
          eventTag: 'Patrol Squad',
          isBossReward: false,
          units: Array.from({ length: patrolCount }, (_, i) => makeRegular(i, 0.44, 0.5)),
        },
      ];
    }

    const bossHpMult =
      resolvedTier === 'continent_boss' || resolvedTier === 'overlord'
        ? 2.3
        : resolvedTier === 'boss'
        ? 2.02
        : resolvedTier === 'miniboss'
        ? 1.72
        : 1.18;
    const bossAtkMult =
      resolvedTier === 'continent_boss' || resolvedTier === 'overlord'
        ? 1.28
        : resolvedTier === 'boss'
        ? 1.2
        : resolvedTier === 'miniboss'
        ? 1.1
        : 1.0;
    const guardCount = 3;
    const bossArch = stage.bossArchetype ?? (stage.isGeneralBoss ? 'general' : baseArch);
    const bossEl = stage.bossElement ?? stage.element ?? 'Shadow';

    if (stage.isAbyssalAscent) {
      return [
        {
          eventTag: 'Abyssal Breach Vanguard',
          isBossReward: false,
          isChaosIntrusion: true,
          units: [
            {
              name: 'Abyssal Rift-Reaver',
              tier: 'elite',
              archetype: 'overlord',
              element: 'Chaos',
              hpMult: 0.62,
              atkMult: 0.72,
              isChaosIntrusion: true,
            },
            {
              name: 'Veil Tear-Acolyte',
              tier: 'regular',
              archetype: 'cenotaph',
              element: 'Chaos',
              hpMult: 0.42,
              atkMult: 0.5,
              isChaosIntrusion: true,
            },
            {
              name: 'Veil Tear-Corsair',
              tier: 'regular',
              archetype: 'corsair',
              element: 'Chaos',
              hpMult: 0.42,
              atkMult: 0.5,
              isChaosIntrusion: true,
            },
            {
              name: 'Veil Tear-Thrall',
              tier: 'regular',
              archetype: 'thrall',
              element: 'Chaos',
              hpMult: 0.4,
              atkMult: 0.48,
              isChaosIntrusion: true,
            },
          ],
        },
        {
          eventTag: 'Sovereign Veil Guard',
          isBossReward: false,
          isChaosIntrusion: true,
          units: [
            {
              name: 'Veil-Bound Archon',
              tier: 'miniboss',
              archetype: 'cenotaph',
              element: 'Chaos',
              hpMult: 1.48,
              atkMult: 1.08,
              isBossUnit: true,
              isChaosIntrusion: true,
            },
            {
              name: 'Abyssal Herald',
              tier: 'elite',
              archetype: 'overlord',
              element: 'Chaos',
              hpMult: 0.64,
              atkMult: 0.72,
              isChaosIntrusion: true,
            },
            {
              name: 'Veil Tear-Acolyte',
              tier: 'regular',
              archetype: 'thrall',
              element: 'Chaos',
              hpMult: 0.42,
              atkMult: 0.48,
              isChaosIntrusion: true,
            },
          ],
        },
        {
          eventTag: 'Chaos God Ascension',
          isBossReward: true,
          isChaosIntrusion: true,
          units: [
            {
              name: stage.bossName,
              tier: 'overlord',
              archetype: 'overlord',
              element: 'Chaos',
              hpMult: 2.35,
              atkMult: 1.28,
              isBossUnit: true,
              isChaosIntrusion: true,
            },
            {
              name: 'Veil-Forged Seraph',
              tier: 'elite',
              archetype: 'cenotaph',
              element: 'Chaos',
              hpMult: 0.68,
              atkMult: 0.75,
              isChaosIntrusion: true,
            },
            {
              name: 'Abyssal Rift-Reaver',
              tier: 'elite',
              archetype: 'overlord',
              element: 'Chaos',
              hpMult: 0.64,
              atkMult: 0.72,
              isChaosIntrusion: true,
            },
          ],
        },
      ];
    }

    if (stage.isMultiWaveTrial) {
      return [
        {
          eventTag: 'HQ Outer Vanguard',
          isBossReward: false,
          units: Array.from({ length: 4 }, (_, i) => makeRegular(i, 0.42, 0.48)),
        },
        {
          eventTag: 'HQ Elite Guard',
          isBossReward: false,
          units: [
            {
              name: stage.minibossName ?? `${stage.enemyName} Commander`,
              tier: 'miniboss',
              archetype: eliteArch,
              element: bossEl,
              hpMult: 1.45,
              atkMult: 1.08,
              isBossUnit: true,
            },
            makeElite(0, 0.62, 0.68),
            ...Array.from({ length: 2 }, (_, i) => makeRegular(i, 0.4, 0.46)),
          ],
        },
        {
          eventTag: 'HQ Warlord Summit',
          isBossReward: true,
          isGeneralBoss: stage.isGeneralBoss,
          units: [
            {
              name: stage.bossName,
              tier: resolvedTier,
              archetype: bossArch,
              element: bossEl,
              hpMult: bossHpMult,
              atkMult: bossAtkMult,
              isBossUnit: true,
              isGeneralBoss: stage.isGeneralBoss,
            },
            makeElite(0, 0.64, 0.72),
            ...Array.from({ length: 2 }, (_, i) => makeRegular(i, 0.42, 0.48)),
          ],
        },
      ];
    }

    return [
      {
        eventTag:
          resolvedTier === 'continent_boss'
            ? 'Realm Harbinger'
            : resolvedTier === 'overlord'
            ? 'Overlord Threat'
            : stage.isGeneralBoss
            ? 'Darkness General'
            : 'Command Squad',
        isBossReward: resolvedTier !== 'elite',
        isGeneralBoss: stage.isGeneralBoss,
        units: [
          {
            name: stage.bossName,
            tier: resolvedTier,
            archetype: bossArch,
            element: bossEl,
            hpMult: bossHpMult,
            atkMult: bossAtkMult,
            isBossUnit: true,
            isGeneralBoss: stage.isGeneralBoss,
          },
          makeElite(0, 0.62, 0.68),
          ...Array.from({ length: guardCount - 1 }, (_, i) => makeRegular(i, 0.4, 0.46)),
        ],
      },
    ];
  }

  const preset = stage.wavePreset ?? 'standard';
  const earlyPrologue = stage.id <= 3;

  // WAVE 1 (Every level): Regular vanguard (3-5 enemies)
  const w1Count = earlyPrologue ? 3 : stage.id <= 12 ? 4 : Math.random() < 0.55 ? 5 : 4;
  const w1PerHp = Number((1.62 / w1Count).toFixed(2));
  const wave1: ActiveEncounterWave = {
    eventTag: 'Regular Vanguard',
    isBossReward: false,
    units: Array.from({ length: w1Count }, (_, i) =>
      makeRegular(i, w1PerHp, w1Count >= 5 ? 0.46 : w1Count === 4 ? 0.5 : 0.54)
    ),
  };

  // WAVE 2:
  // - city_end: Mini-Boss (+ escorts)
  // - standard / settlement_end: Elite + Regular mixed squad (or rare Chaos Rift Intrusion)
  let wave2: ActiveEncounterWave;
  if (preset === 'city_end') {
    const miniEscorts = 3;
    wave2 = {
      eventTag: 'Mini-Boss Guard',
      isBossReward: false,
      units: [
        {
          name: stage.minibossName ?? stage.bossName,
          tier: 'miniboss',
          archetype: stage.minibossArchetype ?? 'siege',
          element: stage.minibossElement ?? stage.element ?? 'Shadow',
          hpMult: 1.45,
          atkMult: 1.08,
          isBossUnit: true,
        },
        makeElite(0, 0.6, 0.66),
        ...Array.from({ length: miniEscorts - 1 }, (_, i) => makeRegular(i, 0.38, 0.44)),
      ],
    };
  } else if (stage.id >= 4 && Math.random() < 0.11) {
    const agent = getChaosAgentForStage(stage.id);
    wave2 = {
      eventTag: 'Chaos Rift Intrusion',
      isBossReward: true,
      isChaosIntrusion: true,
      units: [
        {
          name: agent.name,
          tier: agent.tier,
          archetype: agent.archetype,
          element: agent.element,
          hpMult: 1.24,
          atkMult: 1.04,
          isBossUnit: true,
          isChaosIntrusion: true,
        },
        {
          name: 'Chaos Rift-Thrall',
          tier: 'regular',
          archetype: 'thrall',
          element: 'Chaos',
          hpMult: 0.25,
          atkMult: 0.32,
        },
        {
          name: 'Chaos Rift-Corsair',
          tier: 'regular',
          archetype: 'corsair',
          element: 'Chaos',
          hpMult: 0.25,
          atkMult: 0.32,
        },
        {
          name: 'Chaos Rift-Thrall',
          tier: 'regular',
          archetype: 'thrall',
          element: 'Chaos',
          hpMult: 0.25,
          atkMult: 0.32,
        },
      ],
    };
  } else {
    const eliteCount = stage.id >= 18 ? 2 : 1;
    const totalW2 = earlyPrologue ? 4 : Math.random() < 0.5 ? 5 : 4;
    const regCount = Math.max(1, totalW2 - eliteCount);
    wave2 = {
      eventTag: 'Elite & Regular Mix',
      isBossReward: false,
      units: [
        ...Array.from({ length: eliteCount }, (_, i) =>
          makeElite(i, eliteCount === 2 ? 0.6 : 0.74, 0.72)
        ),
        ...Array.from({ length: regCount }, (_, i) => makeRegular(i, 0.38, 0.46)),
      ],
    };
  }

  // WAVE 3 (Mid-late reinforcement wave for 4-wave normal stages & 5-wave chapter finales)
  const midEliteCount = preset === 'city_end' || stage.id >= 24 ? 2 : 1;
  const midRegCount = earlyPrologue ? 2 : 3;
  const waveMid: ActiveEncounterWave = {
    eventTag: preset === 'city_end' ? 'Citadel Inner Guard' : 'Heavy Vanguard',
    isBossReward: false,
    units: [
      ...Array.from({ length: midEliteCount }, (_, i) =>
        makeElite(i, midEliteCount === 2 ? 0.58 : 0.72, 0.7)
      ),
      ...Array.from({ length: midRegCount }, (_, i) => makeRegular(i, 0.38, 0.46)),
    ],
  };

  // WAVE 4 (Extra elite buffer for 5-wave chapter finales; for standard 4-wave levels this skips straight to waveEnd)
  let wavePreBoss: ActiveEncounterWave | null = null;
  if (preset === 'city_end') {
    const miniEscorts = 3;
    wavePreBoss = {
      eventTag: 'Mini-Boss Guard',
      isBossReward: false,
      units: [
        {
          name: stage.minibossName ?? stage.bossName,
          tier: 'miniboss',
          archetype: stage.minibossArchetype ?? 'siege',
          element: stage.minibossElement ?? stage.element ?? 'Shadow',
          hpMult: 1.45,
          atkMult: 1.08,
          isBossUnit: true,
        },
        makeElite(0, 0.6, 0.66),
        ...Array.from({ length: miniEscorts - 1 }, (_, i) => makeRegular(i, 0.38, 0.44)),
      ],
    };
  } else if (preset === 'settlement_end') {
    wavePreBoss = {
      eventTag: 'Commander Vanguard',
      isBossReward: false,
      units: [
        ...Array.from({ length: 2 }, (_, i) => makeElite(i, 0.62, 0.7)),
        ...Array.from({ length: 2 }, (_, i) => makeRegular(i, 0.4, 0.46)),
      ],
    };
  }

  // FINAL WAVE (Wave 4 on standard story levels, Wave 5 on final chapter level):
  let waveEnd: ActiveEncounterWave;
  if (preset === 'city_end') {
    const guards = stage.id >= 30 ? 4 : 3;
    waveEnd = {
      eventTag: stage.isGeneralBoss ? 'Darkness General' : 'City Boss',
      isBossReward: true,
      isGeneralBoss: stage.isGeneralBoss,
      units: [
        {
          name: stage.bossName,
          tier: stage.bossTier ?? 'boss',
          archetype: stage.bossArchetype ?? (stage.isGeneralBoss ? 'general' : 'siege'),
          element: stage.bossElement ?? stage.element ?? 'Ash',
          hpMult: 1.92,
          atkMult: 1.16,
          isBossUnit: true,
          isGeneralBoss: stage.isGeneralBoss,
        },
        makeElite(0, 0.6, 0.66),
        ...Array.from({ length: guards - 1 }, (_, i) => makeRegular(i, 0.38, 0.44)),
      ],
    };
  } else if (preset === 'settlement_end') {
    const guards = stage.id >= 18 ? 3 : 2;
    waveEnd = {
      eventTag: 'Mini-Boss',
      isBossReward: true,
      units: [
        {
          name: stage.minibossName ?? stage.bossName,
          tier: 'miniboss',
          archetype: stage.minibossArchetype ?? 'siege',
          element: stage.minibossElement ?? stage.element ?? 'Shadow',
          hpMult: 1.62,
          atkMult: 1.1,
          isBossUnit: true,
        },
        makeElite(0, 0.58, 0.64),
        ...Array.from({ length: guards - 1 }, (_, i) => makeRegular(i, 0.38, 0.44)),
      ],
    };
  } else {
    const eliteSquadCount = earlyPrologue ? 3 : stage.id >= 18 ? 4 : 3;
    waveEnd = {
      eventTag: 'Elite Squadron',
      isBossReward: true,
      units: Array.from({ length: eliteSquadCount }, (_, i) =>
        makeElite(i, Number((1.88 / eliteSquadCount).toFixed(2)), eliteSquadCount >= 4 ? 0.66 : 0.72)
      ),
    };
  }

  const isEarthStandard = stage.continentId === 'earth' && preset === 'standard';
  const includeMidWave =
    isEarthStandard || preset === 'settlement_end' || preset === 'city_end';

  return wavePreBoss
    ? [wave1, wave2, waveMid, wavePreBoss, waveEnd]
    : includeMidWave
    ? [wave1, wave2, waveMid, waveEnd]
    : [wave1, wave2, waveEnd];
}

function buildWaveUnits(
  stage: StageDef,
  wave: ActiveEncounterWave,
  siegeBuff?: SiegeBuffState | null
): BattleEnemyUnit[] {
  const ordered = [...wave.units]
    .slice(0, 5)
    .sort((a, b) => getBlueprintFrontPriority(b) - getBlueprintFrontPriority(a));
  const total = ordered.length;
  const stageBaseLv = stage.enemyLevel ?? inferEnemyLevelFromPower(stage.recommendedCp);
  return ordered.map((bp, idx) => {
    const unitLevel = resolveUnitEnemyLevel(
      stageBaseLv,
      bp.tier,
      stage.continentId,
      Boolean(stage.allowExceedActCap)
    );
    const tierStats = getEnemyStatsForLevel(unitLevel, bp.tier);
    const earthPressure = stage.continentId === 'earth' ? 1.15 : 1.0;
    const earthDefPressure = stage.continentId === 'earth' ? 1.1 : 1.0;
    const maxHp = Math.max(18, Math.round(stage.enemyHp * bp.hpMult * earthPressure));
    const unitAtk = Math.max(4, Math.round(stage.enemyAtk * bp.atkMult * earthPressure));
    const unitDef = Math.max(
      3,
      Math.round(Math.max(tierStats.def, unitAtk * 0.78) * (0.85 + Math.min(0.4, bp.atkMult * 0.22)) * earthDefPressure)
    );
    const kit = buildEnemyKitProfile({
      name: bp.name,
      tier: bp.tier,
      archetype: bp.archetype,
      element: bp.element,
      stageId: stage.id,
      isGeneralBoss: bp.isGeneralBoss,
      locationId: stage.locationId,
      biome: stage.biome,
    });
    const maxArmor = kit.armorRatio > 0 ? Math.max(10, Math.round(maxHp * kit.armorRatio)) : 0;
    const maxShield =
      kit.shieldRatio && kit.shieldRatio > 0
        ? Math.max(10, Math.round(maxHp * kit.shieldRatio))
        : 0;
    const isSiegeTarget =
      Boolean(siegeBuff) &&
      (bp.tier === 'miniboss' ||
        bp.tier === 'boss' ||
        bp.tier === 'continent_boss' ||
        bp.tier === 'overlord' ||
        Boolean(bp.isBossUnit));
    const startHp = isSiegeTarget && siegeBuff
      ? Math.max(1, Math.round(maxHp * (1 - siegeBuff.bossHpCutPct / 100)))
      : maxHp;
    const startArmor = isSiegeTarget && siegeBuff
      ? Math.max(0, Math.round(maxArmor * (1 - siegeBuff.shieldCutPct / 100)))
      : maxArmor;
    const startShield = isSiegeTarget && siegeBuff
      ? Math.max(0, Math.round(maxShield * (1 - siegeBuff.shieldCutPct / 100)))
      : maxShield;

    const intervalSec = getEnemyAttackIntervalSec(bp.tier, idx);

    return {
      uid: `en_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
      name: bp.name,
      tier: bp.tier,
      archetype: bp.archetype,
      element: bp.element,
      level: unitLevel,
      maxHp,
      hp: startHp,
      atk: unitAtk,
      def: unitDef,
      atkMult: bp.atkMult,
      maxArmor,
      armor: startArmor,
      shieldElement: kit.shieldElement,
      maxShield,
      shield: startShield,
      shieldReductionPct: kit.shieldReductionPct ?? 65,
      kit,
      turnCount: 0,
      isBossUnit: Boolean(bp.isBossUnit),
      isChaosIntrusion: bp.isChaosIntrusion,
      isGeneralBoss: bp.isGeneralBoss,
      effects: [],
      intent: pickNextIntentForUnit(bp.tier, kit),
      chaosTetherTriggered: false,
      permafrostTriggered: false,
      pos: getActionSpawnPos(idx, total),
      isHit: false,
      slashColor: null,
      attackPhase: 'idle',
      attackGlowColor: null,
      mercenaryId:
        stage.mercenaryId && (bp.isBossUnit || bp.tier === 'boss')
          ? stage.mercenaryId
          : undefined,
      maxStagger:
        bp.isBossUnit || bp.tier === 'boss' || bp.tier === 'continent_boss' || bp.tier === 'overlord' || bp.tier === 'miniboss'
          ? 100
          : 0,
      stagger:
        bp.isBossUnit || bp.tier === 'boss' || bp.tier === 'continent_boss' || bp.tier === 'overlord' || bp.tier === 'miniboss'
          ? 100
          : 0,
      staggeredTurns: 0,
      staggeredSec: 0,
      weaknesses:
        bp.isBossUnit || bp.tier === 'boss' || bp.tier === 'continent_boss' || bp.tier === 'overlord' || bp.tier === 'miniboss'
          ? getBossWeaknesses(bp.element)
          : [],
      elemStatuses: [],
      attackIntervalSec: intervalSec,
      attackTimerSec: Number(((idx * 0.48) % (intervalSec * 0.65)).toFixed(2)),
      castWindupSec: 0,
      castWindupMaxSec: 0,
      mechanicTimerSec: 0,
      dotTimerSec: 0,
    };
  });
}

function upsertEffect(list: CombatEffect[], next: CombatEffect): CombatEffect[] {
  const nextRem = next.remainingSec ?? Math.max(1.5, next.turns * COMBAT_TURN_SEC);
  const normalized: CombatEffect = {
    ...next,
    remainingSec: nextRem,
    turns: Math.max(1, Math.ceil(nextRem / COMBAT_TURN_SEC)),
  };
  const existing = list.find((e) => e.id === normalized.id);
  if (existing) {
    return list.map((e) => {
      if (e.id !== normalized.id) return e;
      const mergedRem = Math.max(e.remainingSec ?? e.turns * COMBAT_TURN_SEC, nextRem);
      return {
        ...normalized,
        remainingSec: mergedRem,
        turns: Math.max(1, Math.ceil(mergedRem / COMBAT_TURN_SEC)),
      };
    });
  }
  return [...list.slice(-3), normalized];
}

function tickEffectsByDelta(list: CombatEffect[], dtSec: number): CombatEffect[] {
  if (list.length === 0) return list;
  return list
    .map((e) => {
      const rem = (e.remainingSec ?? e.turns * COMBAT_TURN_SEC) - dtSec;
      return {
        ...e,
        remainingSec: rem,
        turns: Math.max(1, Math.ceil(rem / COMBAT_TURN_SEC)),
      };
    })
    .filter((e) => (e.remainingSec ?? 0) > 0);
}

export interface DungeonRoomConfig {
  roomKey: string;
  roomLabel: string;
  waves: DungeonEncounterWave[];
  initialHeroHp: number;
  initialLightCharge: number;
  buffs: DungeonBuffTotals;
  bossHpScale?: number;
  onRoomVictory: (result: {
    remainingHp: number;
    remainingLight: number;
    turnsTaken: number;
    revived: boolean;
    defeatedNames: string[];
  }) => void;
  onRetreat: () => void;
}

interface BattleArenaProps {
  state: GameState;
  stats: ComputedStats;
  trialStage: StageDef | null;
  dungeonRoom?: DungeonRoomConfig | null;
  onExitTrial: () => void;
  onToggleAuto: () => void;
  onToggleAutoAdvance: () => void;
  onSetBattleSpeed: (speed: BattleSpeed) => void;
  onSelectStage: (stageId: number) => void;
  onVictoryRewards: (rewards: {
    gold: number;
    exp: number;
    shards: number;
    essence?: number;
    ore?: number;
    refinedOre?: number;
    wood?: number;
    stone?: number;
    astralOre?: number;
    abyssalPrism?: number;
    seals?: number;
    spiritDew?: number;
    soulFruit?: number;
    fortuneKeys?: number;
    promoMaterial?: { key: PelagosPromoMaterialKey; count: number };
    potionIngredient?: { key: ContinentIngredientKey; count: number };
    isBoss: boolean;
    stageClearedId?: number;
    cathedralFloorCleared?: number;
    minesSubFloorCleared?: number;
    frostspireDifficulty?: 'normal' | 'hard';
    frostspireCrests?: number;
    lockstones?: number;
    rerollTokens?: number;
    droppedGear?: GearItem;
    isTrial?: boolean;
    defeatedEnemyName?: string;
    defeatedEnemyNames?: string[];
  }) => void;
  onBattleDefeat?: (info: {
    isMercenary: boolean;
    mercenaryId?: string;
    isAmbush?: boolean;
    enemyName: string;
  }) => {
    goldLost: number;
    oreLost: number;
    woodLost: number;
    stoneLost: number;
  } | null | void;
  onKillCount: () => void;
  onOpenDirectory?: () => void;
  onOpenTown?: () => void;
  onSavePreset?: (slotIndex: number) => void;
  onLoadPreset?: (slotIndex: number) => void;
  onRepeatTrial?: () => void;
  onNextTrial?: () => void;
  hasNextTrial?: boolean;
  nextTrialLabel?: string;
}

export const BattleArena: React.FC<BattleArenaProps> = ({
  state,
  stats,
  trialStage,
  dungeonRoom = null,
  onExitTrial,
  onToggleAuto,
  onToggleAutoAdvance,
  onSetBattleSpeed,
  onSelectStage,
  onVictoryRewards,
  onBattleDefeat,
  onKillCount,
  onOpenDirectory,
  onOpenTown,
  onSavePreset,
  onLoadPreset,
  onRepeatTrial,
  onNextTrial,
  hasNextTrial,
  nextTrialLabel,
}) => {
  const activeStage: StageDef =
    trialStage ?? STAGES.find((s) => s.id === state.currentStage) ?? STAGES[0];
  const isStoryReclearStage =
    !trialStage &&
    !dungeonRoom &&
    (activeStage.id < state.highestStage ||
      (activeStage.id === 56 && state.reclaimedContinents.includes('water')) ||
      (activeStage.id === STAGES.length && state.reclaimedContinents.includes('earth')));
  const isReclearOutOfEnergy = isStoryReclearStage && (state.energy ?? 0) < 1;
  const battleSpeed: BattleSpeed = state.battleSpeed ?? 1;
  const waitMs = useCallback(
    (baseMs: number) => Math.max(70, Math.round(baseMs / battleSpeed)),
    [battleSpeed]
  );

  const effectiveStats = useMemo<ComputedStats>(() => {
    const brew = state.activeCauldronBuff;
    const db = dungeonRoom?.buffs;
    if (!brew && !db) return stats;
    const atkPct = (db?.atkPct ?? 0) + (brew?.atkPct ?? 0);
    const defPct = (db?.defPct ?? 0) + (brew?.defPct ?? 0);
    const maxHpPct = (db?.maxHpPct ?? 0) + (brew?.maxHpPct ?? 0);
    const critRate = (db?.critRate ?? 0) + (brew?.critRate ?? 0);
    const critDmg = db?.critDmg ?? 0;
    const lightGainPct = (db?.lightGainPct ?? 0) + (brew?.lightGainPct ?? 0);
    return {
      ...stats,
      atk: Math.round(stats.atk * (1 + atkPct / 100)),
      def: Math.round(stats.def * (1 + defPct / 100)),
      maxHp: Math.round(stats.maxHp * (1 + maxHpPct / 100)),
      critRate: Math.min(95, stats.critRate + critRate),
      critDmg: stats.critDmg + critDmg,
      lightGainBonus: stats.lightGainBonus + lightGainPct,
    };
  }, [dungeonRoom, state.activeCauldronBuff, stats]);

  const buildDungeonWaves = useCallback(
    (room: DungeonRoomConfig): ActiveEncounterWave[] =>
      room.waves.map((w) => ({
        eventTag: w.eventTag,
        isBossReward: w.isBossReward,
        isGeneralBoss: w.isGeneralBoss,
        units: w.units.map((u) => ({
          ...u,
          hpMult:
            u.tier === 'boss' && room.bossHpScale
              ? Number((u.hpMult * room.bossHpScale).toFixed(2))
              : u.hpMult,
        })),
      })),
    []
  );

  const [encounterPlan, setEncounterPlan] = useState<ActiveEncounterWave[]>(() =>
    dungeonRoom
      ? buildDungeonWaves(dungeonRoom)
      : buildEncounterQueue(activeStage, Boolean(trialStage && !trialStage.isStoryTrial))
  );
  const [waveIdx, setWaveIdx] = useState<number>(0);

  const activeWave: ActiveEncounterWave = encounterPlan[waveIdx] ?? encounterPlan[0];
  const totalWaves = encounterPlan.length;
  const isFinalWave = waveIdx >= totalWaves - 1;

  const [enemies, setEnemies] = useState<BattleEnemyUnit[]>(() =>
    buildWaveUnits(activeStage, activeWave, state.siegeBuff)
  );
  const [focusedUid, setFocusedUid] = useState<string | null>(null);
  const [inspectedUid, setInspectedUid] = useState<string | null>(null);
  const [inspectingHero, setInspectingHero] = useState(false);
  const [skillsCollapsed, setSkillsCollapsed] = useState(false);
  const [skillsPopupOpen, setSkillsPopupOpen] = useState(false);
  const [inspectedBattleSkill, setInspectedBattleSkill] = useState<SkillDef | null>(null);

  const [heroHp, setHeroHp] = useState<number>(() =>
    dungeonRoom
      ? Math.max(1, Math.min(effectiveStats.maxHp, dungeonRoom.initialHeroHp))
      : effectiveStats.maxHp
  );
  const [heroShield, setHeroShield] = useState<number>(0);
  const [heroShieldSec, setHeroShieldSec] = useState<number>(0);
  const [cooldowns, setCooldowns] = useState<Record<string, number>>({});
  const [strikeCooldownSec, setStrikeCooldownSec] = useState<number>(0);
  const [guardRemainingSec, setGuardRemainingSec] = useState<number>(0);
  const [guardCooldownSec, setGuardCooldownSec] = useState<number>(0);
  const [heroAttackTimerSec, setHeroAttackTimerSec] = useState<number>(0);
  const [ultChannelSec, setUltChannelSec] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [lightCharge, setLightCharge] = useState<number>(() =>
    dungeonRoom ? Math.max(0, Math.min(100, dungeonRoom.initialLightCharge)) : 0
  );
  const guarding = guardRemainingSec > 0;
  const [heroEffects, setHeroEffects] = useState<CombatEffect[]>([]);

  const [heroAction, setHeroAction] = useState<'idle' | 'windup' | 'attack' | 'hit'>('idle');
  const [heroGlowColor, setHeroGlowColor] = useState<string | null>(null);
  const [familiarTimerSec, setFamiliarTimerSec] = useState<number>(0);
  const [familiarAction, setFamiliarAction] = useState<'idle' | 'windup' | 'attack'>('idle');
  const [familiarCallout, setFamiliarCallout] = useState<{
    id: number;
    name: string;
    skillName: string;
    color: string;
    element: SkillElement;
  } | null>(null);
  const [isUltimateCast, setIsUltimateCast] = useState<boolean>(false);
  const [activeVfx, setActiveVfx] = useState<ActiveSkillVfx | null>(null);
  const [enemySlashVfx, setEnemySlashVfx] = useState<{ id: number; color: string } | null>(null);
  const [arenaShake, setArenaShake] = useState<'none' | 'hit' | 'ult'>('none');
  const [skillCallout, setSkillCallout] = useState<{ id: number; skill: SkillDef } | null>(null);
  const [enemyCallout, setEnemyCallout] = useState<{
    id: number;
    name: string;
    color: string;
    skill: EnemySkillDef;
  } | null>(null);
  const [ultCutIn, setUltCutIn] = useState<{ id: number; skill: SkillDef } | null>(null);
  const [popups, setPopups] = useState<FloatingText[]>([]);
  const [combatLogEntries, setCombatLogEntries] = useState<CombatLogEntry[]>([
    { id: 0, category: 'system', text: 'Ready', tone: 'system' },
  ]);
  const [logFilters, setLogFilters] = useState<CombatLogFilters>({
    damage: true,
    status: true,
    skill: true,
  });
  const [logFilterOpen, setLogFilterOpen] = useState<boolean>(false);
  const [logHistoryOpen, setLogHistoryOpen] = useState<boolean>(false);
  const logCounterRef = useRef<number>(1);
  const logFilterRef = useRef<HTMLDivElement | null>(null);

  const appendCombatLog = useCallback(
    (text: string, category: CombatLogCategory = 'system', tone?: CombatLogTone, reset = false) => {
      const resolvedTone: CombatLogTone =
        tone ??
        (category === 'damage'
          ? 'damage'
          : category === 'status'
          ? 'status'
          : category === 'skill'
          ? 'skill'
          : 'system');
      const entry: CombatLogEntry = {
        id: logCounterRef.current++,
        category,
        text,
        tone: resolvedTone,
      };
      setCombatLogEntries((prev) =>
        reset ? [entry] : [entry, ...prev.slice(0, MAX_COMBAT_LOG_ENTRIES - 1)]
      );
    },
    []
  );

  const appendCombatLogBatch = useCallback(
    (items: Array<{ text: string; category: CombatLogCategory; tone?: CombatLogTone }>) => {
      if (items.length === 0) return;
      setCombatLogEntries((prev) => {
        const nextEntries: CombatLogEntry[] = items
          .slice()
          .reverse()
          .map((item) => ({
            id: logCounterRef.current++,
            category: item.category,
            text: item.text,
            tone:
              item.tone ??
              (item.category === 'damage'
                ? 'damage'
                : item.category === 'status'
                ? 'status'
                : item.category === 'skill'
                ? 'skill'
                : 'system'),
          }));
        return [...nextEntries, ...prev].slice(0, MAX_COMBAT_LOG_ENTRIES);
      });
    },
    []
  );

  useEffect(() => {
    if (!logFilterOpen) return;
    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (logFilterRef.current && target && !logFilterRef.current.contains(target)) {
        setLogFilterOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLogFilterOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [logFilterOpen]);

  const [analyticsOpen, setAnalyticsOpen] = useState<boolean>(false);
  const [dpsSnapshot, setDpsSnapshot] = useState<BattleAnalyticsSnapshot>(() =>
    createEmptyAnalyticsSnapshot()
  );
  const dpsTrackerRef = useRef<{
    elapsedSec: number;
    sampleAccumSec: number;
    totalDamage: number;
    damageTaken: number;
    totalHits: number;
    critHits: number;
    peakDps: number;
    currentDps: number;
    totals: Record<DpsSourceKey, number>;
    pendingBucket: Record<DpsSourceKey, number>;
    recentBuckets: Array<Record<DpsSourceKey, number>>;
    timeline: DpsTimelinePoint[];
    abilities: Map<string, DpsAbilityStat>;
  }>({
    elapsedSec: 0,
    sampleAccumSec: 0,
    totalDamage: 0,
    damageTaken: 0,
    totalHits: 0,
    critHits: 0,
    peakDps: 0,
    currentDps: 0,
    totals: { basic: 0, skill: 0, ultimate: 0, familiar: 0, procs: 0 },
    pendingBucket: { basic: 0, skill: 0, ultimate: 0, familiar: 0, procs: 0 },
    recentBuckets: [],
    timeline: createEmptyAnalyticsSnapshot().timeline,
    abilities: new Map(),
  });

  const recordDamageDealt = useCallback(
    (source: DpsSourceKey, abilityName: string, amount: number, isCrit = false) => {
      const dmg = Math.max(0, Math.round(amount));
      if (dmg <= 0) return;
      const t = dpsTrackerRef.current;
      t.totalDamage += dmg;
      t.totalHits += 1;
      if (isCrit) t.critHits += 1;
      t.totals[source] += dmg;
      t.pendingBucket[source] += dmg;
      const key = `${source}:${abilityName}`;
      const existing = t.abilities.get(key);
      if (existing) {
        existing.damage += dmg;
        existing.hits += 1;
        if (isCrit) existing.crits += 1;
      } else {
        t.abilities.set(key, { name: abilityName, source, damage: dmg, hits: 1, crits: isCrit ? 1 : 0 });
      }
    },
    []
  );

  const flushBattleAnalytics = useCallback((advanceBucket: boolean) => {
    const t = dpsTrackerRef.current;
    if (advanceBucket) {
      t.recentBuckets.push({ ...t.pendingBucket });
      if (t.recentBuckets.length > 4) {
        t.recentBuckets.shift();
      }
      DPS_SOURCE_ORDER.forEach((k) => {
        t.pendingBucket[k] = 0;
      });
      const windowSpan = Math.max(0.5, Math.min(2.0, t.elapsedSec));
      const basic = Math.round(
        t.recentBuckets.reduce((s, b) => s + b.basic, 0) / windowSpan
      );
      const skill = Math.round(
        t.recentBuckets.reduce((s, b) => s + b.skill, 0) / windowSpan
      );
      const ultimate = Math.round(
        t.recentBuckets.reduce((s, b) => s + b.ultimate, 0) / windowSpan
      );
      const familiar = Math.round(
        t.recentBuckets.reduce((s, b) => s + b.familiar, 0) / windowSpan
      );
      const procs = Math.round(
        t.recentBuckets.reduce((s, b) => s + b.procs, 0) / windowSpan
      );
      const total = basic + skill + ultimate + familiar + procs;
      t.currentDps = total;
      if (total > t.peakDps) t.peakDps = total;
      const roundedTime = Math.round(t.elapsedSec * 10) / 10;
      const label = Number.isInteger(roundedTime)
        ? `${roundedTime}s`
        : `${roundedTime.toFixed(1)}s`;
      t.timeline.push({ time: roundedTime, label, basic, skill, ultimate, familiar, procs, total });
      if (t.timeline.length > 60) {
        t.timeline.shift();
      }
    }

    const avgDenom = Math.max(0.5, t.elapsedSec);
    setDpsSnapshot({
      elapsedSec: t.elapsedSec,
      currentDps: t.currentDps,
      avgDps: t.totalDamage > 0 ? Math.round(t.totalDamage / avgDenom) : 0,
      peakDps: t.peakDps,
      totalDamage: t.totalDamage,
      damageTaken: t.damageTaken,
      totalHits: t.totalHits,
      critHits: t.critHits,
      totals: { ...t.totals },
      sourceDps: {
        basic: t.totals.basic > 0 ? Math.round(t.totals.basic / avgDenom) : 0,
        skill: t.totals.skill > 0 ? Math.round(t.totals.skill / avgDenom) : 0,
        ultimate: t.totals.ultimate > 0 ? Math.round(t.totals.ultimate / avgDenom) : 0,
        familiar: t.totals.familiar > 0 ? Math.round(t.totals.familiar / avgDenom) : 0,
        procs: t.totals.procs > 0 ? Math.round(t.totals.procs / avgDenom) : 0,
      },
      timeline: t.timeline.slice(),
      abilities: Array.from(t.abilities.values()).map((a) => ({ ...a })),
    });
  }, []);

  const resetBattleAnalytics = useCallback(() => {
    const empty = createEmptyAnalyticsSnapshot();
    dpsTrackerRef.current = {
      elapsedSec: 0,
      sampleAccumSec: 0,
      totalDamage: 0,
      damageTaken: 0,
      totalHits: 0,
      critHits: 0,
      peakDps: 0,
      currentDps: 0,
      totals: { basic: 0, skill: 0, ultimate: 0, familiar: 0, procs: 0 },
      pendingBucket: { basic: 0, skill: 0, ultimate: 0, familiar: 0, procs: 0 },
      recentBuckets: [],
      timeline: empty.timeline.slice(),
      abilities: new Map(),
    };
    setDpsSnapshot(empty);
  }, []);
  const [defeated, setDefeated] = useState<boolean>(false);
  const [trialVictory, setTrialVictory] = useState<{
    title: string;
    gold: number;
    shards: number;
    essence: number;
    ore: number;
    refinedOre: number;
    astralOre: number;
    wood: number;
    stone: number;
    seals: number;
    spiritDew: number;
    soulFruit: number;
    potionIngredient?: { key: ContinentIngredientKey; count: number };
    crests: number;
    droppedGear?: GearItem;
  } | null>(null);
  const [savingPresetMode, setSavingPresetMode] = useState<boolean>(false);
  const [defeatLossSummary, setDefeatLossSummary] = useState<{
    goldLost: number;
    oreLost: number;
    woodLost: number;
    stoneLost: number;
  } | null>(null);
  const [stagePickerOpen, setStagePickerOpen] = useState<boolean>(false);
  const [showDrops, setShowDrops] = useState<boolean>(false);
  const [battleBark, setBattleBark] = useState<{ id: number; bark: BattleBarkDef } | null>(null);
  const triggeredBarksRef = useRef<Set<string>>(new Set());

  const activeFamiliar = useMemo(
    () =>
      state.familiarUnlocked && state.activeFamiliarId
        ? FAMILIARS.find((f) => f.id === state.activeFamiliarId) ?? null
        : null,
    [state.activeFamiliarId, state.familiarUnlocked]
  );
  const activeFamiliarLevel = activeFamiliar
    ? Math.min(getMaxFamiliarLevel(state), Math.max(1, state.ownedFamiliars[activeFamiliar.id] ?? 1))
    : 0;
  const activeFamiliarStars = activeFamiliar ? state.familiarStars?.[activeFamiliar.id] ?? 1 : 1;
  const familiarProfile = useMemo(
    () =>
      activeFamiliar
        ? getFamiliarCombatProfile(
            activeFamiliar,
            activeFamiliarLevel,
            state.familiarSkillTrees,
            effectiveStats,
            activeFamiliarStars
          )
        : null,
    [activeFamiliar, activeFamiliarLevel, activeFamiliarStars, effectiveStats, state.familiarSkillTrees]
  );

  const defeatReportedRef = useRef(false);
  const popupCounter = useRef(1);
  const vfxCounter = useRef(1);
  const statsRef = useRef(effectiveStats);
  statsRef.current = effectiveStats;
  const heroLevelRef = useRef(state.level);
  heroLevelRef.current = state.level;
  const familiarTimerRef = useRef(0);
  const familiarProfileRef = useRef(familiarProfile);
  familiarProfileRef.current = familiarProfile;
  const heroHpRef = useRef(heroHp);
  heroHpRef.current = heroHp;
  const heroShieldRef = useRef(heroShield);
  heroShieldRef.current = heroShield;
  const heroShieldSecRef = useRef(0);
  const ascendedClassRef = useRef(state.ascendedClass);
  ascendedClassRef.current = state.ascendedClass;
  const lightChargeRef = useRef(lightCharge);
  lightChargeRef.current = lightCharge;
  const cooldownsRef = useRef<Record<string, number>>(cooldowns);
  const strikeCooldownRef = useRef(0);
  const guardRemainingRef = useRef(0);
  const guardCooldownRef = useRef(0);
  const heroAttackTimerRef = useRef(0);
  const ultChannelRef = useRef(0);
  const pendingUltSkillRef = useRef<SkillDef | null>(null);
  const heroDotTimerRef = useRef(0);
  const autoActionDelayRef = useRef(0);
  const roomTurnsRef = useRef(0);
  const roomRevivedRef = useRef(false);
  const roomDefeatedNamesRef = useRef<Set<string>>(new Set());
  const enemiesRef = useRef(enemies);
  enemiesRef.current = enemies;
  const focusedUidRef = useRef(focusedUid);
  focusedUidRef.current = focusedUid;
  const heroEffectsRef = useRef(heroEffects);
  heroEffectsRef.current = heroEffects;
  const victoryLockRef = useRef(false);
  const countedDeadRef = useRef<Set<string>>(new Set());
  const heroAttackIntervalSec = getHeroAttackIntervalSec(effectiveStats.spd);
  const heroAttackIntervalRef = useRef(heroAttackIntervalSec);
  heroAttackIntervalRef.current = heroAttackIntervalSec;

  const aliveEnemies = useMemo(() => enemies.filter((e) => e.hp > 0), [enemies]);

  const focusedEnemy = useMemo(() => {
    const matched = aliveEnemies.find((e) => e.uid === focusedUid);
    return matched ?? aliveEnemies[0] ?? enemies[0];
  }, [aliveEnemies, enemies, focusedUid]);

  const leadAttacker = useMemo(() => {
    if (aliveEnemies.length === 0) return enemies[0];
    return [...aliveEnemies].sort(
      (a, b) => ENEMY_TIER_CONFIG[b.tier].rank - ENEMY_TIER_CONFIG[a.tier].rank
    )[0];
  }, [aliveEnemies, enemies]);

  const sceneInfo = useMemo(
    () =>
      resolveBattleScene({
        continentId: activeStage.continentId ?? 'water',
        locationId: activeStage.locationId,
        biome: activeStage.biome,
        stageName: activeStage.name,
        isChaosEncounter:
          Boolean(activeWave.isChaosIntrusion) ||
          enemies.some((e) => e.tier === 'overlord' || e.isChaosIntrusion),
        isHarbinger: enemies.some((e) => e.tier === 'continent_boss'),
      }),
    [activeStage.biome, activeStage.continentId, activeStage.locationId, activeStage.name, activeWave.isChaosIntrusion, enemies]
  );

  const activeLoadout = useMemo(() => {
    const fallback = getDefaultSkillsForClass(state.heroClass);
    const elemSkills = state.equippedSkills
      .map((id) =>
        SKILLS.find(
          (s) =>
            s.id === id &&
            s.classType === state.heroClass &&
            !s.isUltimate &&
            (!s.ascensionId || s.ascensionId === state.ascendedClass)
        )
      )
      .filter((s): s is SkillDef => Boolean(s))
      .slice(0, 3);
    const resolvedElems =
      elemSkills.length > 0
        ? elemSkills
        : fallback.equippedSkills
            .map((id) => SKILLS.find((s) => s.id === id))
            .filter((s): s is SkillDef => Boolean(s));
    const ult =
      SKILLS.find((s) => s.id === state.equippedUltimate && s.classType === state.heroClass) ??
      SKILLS.find((s) => s.id === fallback.equippedUltimate)!;
    return { elemSkills: resolvedElems, ult };
  }, [state.ascendedClass, state.equippedSkills, state.equippedUltimate, state.heroClass]);

  const spawnWave = useCallback((stageObj: StageDef, wave: ActiveEncounterWave) => {
    const units = buildWaveUnits(stageObj, wave, state.siegeBuff);
    victoryLockRef.current = false;
    countedDeadRef.current = new Set();
    enemiesRef.current = units;
    setEnemies(units);
    setFocusedUid(units[0]?.uid ?? null);
    heroAttackTimerRef.current = 0;
    setHeroAttackTimerSec(0);
  }, [state.siegeBuff]);

  const dungeonRoomKey = dungeonRoom?.roomKey ?? null;

  useEffect(() => {
    const plan = dungeonRoom
      ? buildDungeonWaves(dungeonRoom)
      : buildEncounterQueue(activeStage, Boolean(trialStage && !trialStage.isStoryTrial));
    setEncounterPlan(plan);
    setWaveIdx(0);
    roomTurnsRef.current = 0;
    roomRevivedRef.current = false;
    roomDefeatedNamesRef.current = new Set();
    setHeroHp(
      dungeonRoom
        ? Math.max(1, Math.min(statsRef.current.maxHp, dungeonRoom.initialHeroHp))
        : statsRef.current.maxHp
    );
    heroShieldRef.current = 0;
    setHeroShield(0);
    heroShieldSecRef.current = 0;
    setHeroShieldSec(0);
    setDefeated(false);
    setTrialVictory(null);
    setDefeatLossSummary(null);
    defeatReportedRef.current = false;
    cooldownsRef.current = {};
    setCooldowns({});
    strikeCooldownRef.current = 0;
    setStrikeCooldownSec(0);
    guardRemainingRef.current = 0;
    setGuardRemainingSec(0);
    guardCooldownRef.current = 0;
    setGuardCooldownSec(0);
    heroAttackTimerRef.current = 0;
    setHeroAttackTimerSec(0);
    ultChannelRef.current = 0;
    pendingUltSkillRef.current = null;
    setUltChannelSec(0);
    heroDotTimerRef.current = 0;
    autoActionDelayRef.current = 0.4;
    setLightCharge(
      dungeonRoom ? Math.max(0, Math.min(100, dungeonRoom.initialLightCharge)) : 0
    );
    heroEffectsRef.current = [];
    setHeroEffects([]);
    familiarTimerRef.current = 0;
    setFamiliarTimerSec(0);
    setFamiliarAction('idle');
    setBattleBark(null);
    triggeredBarksRef.current = new Set();
    spawnWave(activeStage, plan[0]);
    const baseLabel = dungeonRoom
      ? dungeonRoom.roomLabel
      : trialStage
      ? `${trialStage.bossName}`
      : `${activeStage.code} · ${activeStage.name}`;
    const energyTag = isStoryReclearStage ? ' · Reclear (-1⚡)' : '';
    resetBattleAnalytics();
    appendCombatLog(
      state.siegeBuff
        ? `${baseLabel} · Vanguard Active (${state.siegeBuff.label})${energyTag}`
        : `${baseLabel}${energyTag}`,
      'system',
      'system',
      true
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeStage, trialStage, dungeonRoomKey, spawnWave]);

  useEffect(() => {
    for (const unit of enemies) {
      if (unit.hp <= 0) continue;
      const barks = findBattleBarksForUnit(unit.name);
      if (barks.length === 0) continue;
      const hpPct = (unit.hp / Math.max(1, unit.maxHp)) * 100;
      for (const bark of barks) {
        if (triggeredBarksRef.current.has(bark.id)) continue;
        if (bark.triggerHpPct === undefined || hpPct <= bark.triggerHpPct) {
          triggeredBarksRef.current.add(bark.id);
          const barkId = Date.now() + Math.floor(Math.random() * 1000);
          setBattleBark({ id: barkId, bark });
          window.setTimeout(() => {
            setBattleBark((cur) => (cur?.id === barkId ? null : cur));
          }, 3400);
          return;
        }
      }
    }
  }, [enemies]);

  useEffect(() => {
    if (!defeated || defeatReportedRef.current) return;
    defeatReportedRef.current = true;
    if (onBattleDefeat) {
      const loss = onBattleDefeat({
        isMercenary: Boolean(activeStage.mercenaryId),
        mercenaryId: activeStage.mercenaryId,
        isAmbush: Boolean(activeStage.isMercenaryAmbush),
        enemyName: activeStage.bossName || activeStage.enemyName,
      });
      if (loss) {
        setDefeatLossSummary(loss);
      }
    }
  }, [
    activeStage.bossName,
    activeStage.enemyName,
    activeStage.isMercenaryAmbush,
    activeStage.mercenaryId,
    defeated,
    onBattleDefeat,
  ]);

  useEffect(() => {
    setHeroHp((prev) => Math.min(prev, effectiveStats.maxHp));
  }, [effectiveStats.maxHp]);

  const addPopup = useCallback(
    (
      text: string,
      side: 'hero' | 'enemy',
      isCrit = false,
      isHeal = false,
      isWeak = false,
      xOffset?: number,
      yOffset?: number,
      targetUid?: string,
      kind?: FloatingText['kind']
    ) => {
      const id = popupCounter.current++;
      const resolvedX = xOffset ?? Math.round((Math.random() - 0.5) * 18);
      const resolvedY = yOffset ?? Math.round((Math.random() - 0.5) * 8);
      const resolvedKind: FloatingText['kind'] =
        kind ?? (isHeal ? 'heal' : isCrit ? 'crit' : isWeak ? 'weak' : 'normal');
      setPopups((prev) => [
        ...prev.slice(-11),
        { id, text, side, isCrit, isHeal, isWeak, kind: resolvedKind, xOffset: resolvedX, yOffset: resolvedY, targetUid },
      ]);
      window.setTimeout(() => {
        setPopups((prev) => prev.filter((p) => p.id !== id));
      }, 880);
    },
    []
  );

  const rollLootDrop = useCallback(
    (isBoss: boolean): GearItem | undefined => {
      const prologueCleared = isPrologueCleared(state);

      if (activeStage.cathedralFloor) {
        return (
          rollCathedralGear(activeStage.cathedralFloor, state.heroClass, false, prologueCleared) ??
          undefined
        );
      }
      const stageEnemyLevel =
        activeStage.enemyLevel ?? inferEnemyLevelFromPower(activeStage.recommendedCp);

      if (activeStage.minesSubFloor) {
        const sub = getMinesSubFloorDef(activeStage.minesSubFloor);
        const dropRate = sub.isBossDepth ? 0.68 : sub.isMiniBossDepth ? 0.48 : 0.24;
        if (Math.random() <= dropRate) {
          return rollTerravoraCampaignGear({
            heroClass: state.heroClass,
            enemyLevel: stageEnemyLevel,
            recommendedCp: activeStage.recommendedCp,
            minesSubFloor: activeStage.minesSubFloor,
            isBoss: sub.isBossDepth || sub.isMiniBossDepth,
          });
        }
        return undefined;
      }
      const slots = ['weapon', 'offhand', 'helm', 'armor', 'boots'] as const;
      const slot = slots[Math.floor(Math.random() * slots.length)];

      // Endgame Act II Abyssal Maw Ascension awards Weapon Gems & Abyssal Prisms only (no gear drops)
      if (activeStage.isAbyssalAscent) {
        return undefined;
      }

      // Frostcrown Spire fallback (normally enters via DungeonRunView)
      if (trialStage?.legendaryDropChance !== undefined) {
        if (!prologueCleared) {
          return rollLootFromTable(PROLOGUE_STORY_LOOT_TABLE, slot, 1, state.heroClass, 0, 12);
        }
        if (Math.random() < trialStage.legendaryDropChance) {
          return createGearItem(slot, 'legendary', 1, state.heroClass, 1, 30);
        }
        return rollLootFromTable(['rare', 'epic'], slot, 1, state.heroClass, 1, 25);
      }

      const chance = trialStage
        ? 0.55
        : !prologueCleared
        ? isBoss
          ? 0.55
          : 0.16
        : isBoss
        ? 0.35
        : 0.1;
      if (Math.random() > chance) return undefined;

      // Act II Terravora (story, towns, cities, outposts, Bramok)
      if (activeStage.continentId === 'earth') {
        const locId = activeStage.liberateOnClearId ?? activeStage.locationId;
        const terraStepIndex = locId
          ? TERRAVO_CAMPAIGN.findIndex((st) => st.id === locId || st.settlementId === locId)
          : -1;
        return rollTerravoraCampaignGear({
          slot,
          heroClass: state.heroClass,
          enemyLevel: stageEnemyLevel,
          recommendedCp: activeStage.recommendedCp,
          terraStepIndex: terraStepIndex >= 0 ? terraStepIndex : undefined,
          isBoss: Boolean(trialStage) || isBoss,
        });
      }

      // Story & Pelagos fights NEVER drop Act I's final rarity (Legendary):
      // Prologue (Stages 1-17, or any trial before clearing Stage 17): T0 Common / Uncommon (Lv.1-15)
      // Chapter 1 (Stage 18+ after Prologue is cleared): T1 Rare / Epic (Lv.12-28)
      const isChapter1 = trialStage
        ? prologueCleared &&
          activeStage.id !== 17 &&
          activeStage.code !== 'PRLG' &&
          activeStage.liberateOnClearId !== 'valenport_prologue' &&
          stageEnemyLevel >= 11
        : prologueCleared && activeStage.id >= 18;
      const table = isChapter1 ? CHAPTER1_STORY_LOOT_TABLE : PROLOGUE_STORY_LOOT_TABLE;
      const tier = isChapter1 ? 1 : 0;
      const targetLvHint = isChapter1
        ? Math.min(28, Math.max(12, Math.round(stageEnemyLevel)))
        : Math.min(15, Math.max(1, Math.round(activeStage.id * 0.85)));
      return rollLootFromTable(table, slot, 1, state.heroClass, tier, targetLvHint);
    },
    [
      activeStage.cathedralFloor,
      activeStage.minesSubFloor,
      activeStage.id,
      activeStage.code,
      activeStage.continentId,
      activeStage.locationId,
      activeStage.liberateOnClearId,
      activeStage.enemyLevel,
      activeStage.recommendedCp,
      state.heroClass,
      state.highestStage,
      trialStage,
    ]
  );

  const handleWaveCleared = useCallback(() => {
    if (victoryLockRef.current) return;
    victoryLockRef.current = true;

    const unitCount = enemiesRef.current.length;
    const packBonus = 1 + Math.min(0.22, Math.max(0, unitCount - 1) * 0.05);
    const isBossClear = Boolean(trialStage) || isFinalWave;
    const isChaosBonus = Boolean(activeWave.isChaosIntrusion);
    const hasElite = enemiesRef.current.some((e) => e.tier === 'elite');
    const bossEnemy = enemiesRef.current.find((e) => e.isBossUnit) ?? enemiesRef.current[0];

    const cathedralDef = activeStage.cathedralFloor
      ? getCathedralFloorDef(activeStage.cathedralFloor)
      : null;
    const minesDef = activeStage.minesSubFloor
      ? getMinesSubFloorDef(activeStage.minesSubFloor)
      : null;
    const minesBadgeCount = (kind: ResourceKind) =>
      minesDef?.rewards.find((r) => r.kind === kind)?.count ?? 0;

    const goldMult =
      (trialStage ? 1.8 : isBossClear ? 1.55 : isChaosBonus ? 1.25 : hasElite ? 0.9 : 0.65) *
      packBonus;
    const expMult =
      (trialStage ? 1.9 : isBossClear ? 1.55 : isChaosBonus ? 1.35 : hasElite ? 0.98 : 0.78) *
      packBonus;

    const abyssalSurge =
      activeStage.isAbyssalAscent && isBossClear
        ? getAbyssalAscentSurgeDef(activeStage.abyssalSurgeTier ?? 1)
        : null;
    const isAbyssalOnly = Boolean(activeStage.isAbyssalAscent);
    const abyssalPrism = abyssalSurge ? abyssalSurge.rewardPrisms : 0;
    const gold = isAbyssalOnly
      ? 0
      : cathedralDef
      ? cathedralDef.goldReward
      : minesDef
      ? activeStage.goldReward
      : Math.round(activeStage.goldReward * goldMult);
    const exp = isAbyssalOnly
      ? 0
      : cathedralDef
      ? cathedralDef.expReward
      : minesDef
      ? activeStage.expReward
      : Math.round(activeStage.expReward * expMult);
    const shards = isAbyssalOnly
      ? 0
      : cathedralDef
      ? cathedralDef.shardReward
      : minesDef
      ? activeStage.shardReward
      : isBossClear
      ? Math.max(1, Math.round(activeStage.shardReward * (trialStage ? 1.2 : 0.7)))
      : isChaosBonus
      ? 3
      : Math.random() < (hasElite ? 0.55 : 0.35)
      ? 1
      : 0;
    const essence = isAbyssalOnly
      ? 0
      : cathedralDef
      ? cathedralDef.essenceReward
      : minesDef
      ? minesDef.isBossDepth
        ? 8 + Math.floor(minesDef.subFloor / 10)
        : 3 + Math.floor(minesDef.subFloor / 18)
      : isBossClear
      ? 2 + Math.ceil(activeStage.id * 0.7)
      : isChaosBonus
      ? 3
      : hasElite
      ? 1
      : Math.random() < 0.65
      ? 1
      : 0;
    const ore = isAbyssalOnly
      ? 0
      : cathedralDef
      ? cathedralDef.oreReward
      : minesDef
      ? minesBadgeCount('ore')
      : isBossClear || isChaosBonus
      ? 1
      : Math.random() < 0.32
      ? 1
      : 0;
    const refinedOre = isAbyssalOnly
      ? 0
      : cathedralDef
      ? cathedralDef.refinedOreReward
      : minesDef
      ? minesBadgeCount('refinedOre')
      : (isBossClear || isChaosBonus) && activeStage.id >= 3 && Math.random() < 0.42
      ? 1
      : 0;
    const astralOre = isAbyssalOnly
      ? 0
      : cathedralDef
      ? cathedralDef.astralOreReward
      : minesDef
      ? minesBadgeCount('astralOre')
      : trialStage?.dungeonDifficulty === 'hard'
      ? 2
      : trialStage?.dungeonDifficulty === 'normal'
      ? 1
      : 0;
    const seals = isAbyssalOnly
      ? 0
      : activeStage.sealReward !== undefined
      ? activeStage.sealReward
      : cathedralDef
      ? cathedralDef.sealReward
      : minesDef
      ? minesDef.isBossDepth
        ? 1
        : 0
      : isBossClear
      ? trialStage
        ? Math.random() < (trialStage.dungeonDifficulty === 'hard' ? 0.55 : 0.25)
          ? 1
          : 0
        : Math.random() < (activeStage.id >= 4 ? 0.12 : 0.08)
        ? 1
        : 0
      : isChaosBonus && Math.random() < 0.22
      ? 1
      : 0;
    const droppedGear = isAbyssalOnly ? undefined : rollLootDrop(isBossClear || isChaosBonus);
    const storyWood =
      !isAbyssalOnly && !trialStage && isFinalWave && activeStage.id >= 18
        ? activeStage.wavePreset === 'city_end' || activeStage.isGeneralBoss
          ? 2
          : 1
        : 0;
    const storyStone =
      !isAbyssalOnly && !trialStage && isFinalWave && activeStage.id >= 18
        ? activeStage.wavePreset === 'city_end' || activeStage.isGeneralBoss
          ? 2
          : 1
        : 0;
    const wood = isAbyssalOnly ? 0 : (isBossClear ? activeStage.woodReward ?? 0 : 0) + storyWood;
    const stone = isAbyssalOnly
      ? 0
      : minesDef
      ? minesBadgeCount('stone')
      : (isBossClear ? activeStage.stoneReward ?? 0 : 0) + storyStone;

    const stageEnemyLevel =
      activeStage.enemyLevel ?? inferEnemyLevelFromPower(activeStage.recommendedCp);
    const prologueCleared = isPrologueCleared(state);
    let spiritDew = 0;
    let soulFruit = 0;
    if (!isAbyssalOnly) {
      if (cathedralDef) {
        spiritDew = cathedralDef.spiritDewReward;
        soulFruit = cathedralDef.soulFruitReward;
      } else if (minesDef) {
        spiritDew = minesDef.isBossDepth ? 3 : 1;
        soulFruit = minesDef.isBossDepth ? 1 : 0;
      } else if (!trialStage && activeStage.id >= 18) {
        if (isBossClear) {
          spiritDew =
            activeStage.wavePreset === 'city_end' || activeStage.isGeneralBoss ? 2 : 1;
          if (
            activeStage.wavePreset === 'city_end' ||
            activeStage.isGeneralBoss ||
            (activeStage.wavePreset === 'settlement_end' && Math.random() < 0.35)
          ) {
            soulFruit = 1;
          }
        } else if (isChaosBonus || (hasElite && Math.random() < 0.45)) {
          spiritDew = 1;
        }
      } else if (trialStage && prologueCleared) {
        if (trialStage.dungeonDifficulty === 'hard' || trialStage.dungeonDifficulty === 'insane') {
          spiritDew = 3;
          soulFruit = 1;
        } else if (trialStage.dungeonDifficulty === 'normal') {
          spiritDew = 2;
          soulFruit = Math.random() < 0.35 ? 1 : 0;
        } else if (activeStage.id >= 91 && activeStage.id <= 96) {
          spiritDew = stageEnemyLevel >= 18 ? 2 : 1;
          soulFruit = stageEnemyLevel >= 21 && Math.random() < 0.3 ? 1 : 0;
        } else if (activeStage.id >= 18) {
          spiritDew = 2;
          soulFruit = Math.random() < 0.45 ? 1 : 0;
        }
      }
    }

    const frostspireDifficulty =
      trialStage?.locationId === 'frostcrown_spire' &&
      (trialStage.dungeonDifficulty === 'normal' || trialStage.dungeonDifficulty === 'hard')
        ? trialStage.dungeonDifficulty
        : undefined;
    const frostspireCrests =
      frostspireDifficulty === 'hard' ? 2 : frostspireDifficulty === 'normal' ? 1 : 0;
    const lockstones = isAbyssalOnly
      ? 0
      : minesDef && minesDef.isBossDepth && minesDef.subFloor >= 35
      ? minesDef.subFloor >= 75
        ? 2
        : 1
      : isBossClear &&
        !trialStage?.mercenaryId &&
        activeStage.continentId === 'earth' &&
        stageEnemyLevel >= 55 &&
        Math.random() < 0.4
      ? 1
      : 0;
    const rerollTokens = isAbyssalOnly ? 0 : minesDef ? minesBadgeCount('rerollCrystal') : 0;
    const promoMaterial =
      !isAbyssalOnly && !trialStage
        ? rollStoryPromoMaterial(
            activeStage.id,
            isFinalWave,
            hasElite,
            stageEnemyLevel,
            activeStage.continentId
          )
        : null;
    const potionIngredient = isAbyssalOnly
      ? null
      : rollStagePotionIngredient({
          stageId: activeStage.id,
          continentId: activeStage.continentId,
          locationId: activeStage.locationId,
          biome: activeStage.biome,
          cathedralFloor: activeStage.cathedralFloor,
          dungeonDifficulty: trialStage?.dungeonDifficulty,
          enemyLevel: stageEnemyLevel,
          recommendedCp: activeStage.recommendedCp,
          isBossClear,
          isFinalWave,
          hasElite,
        });

    enemiesRef.current.forEach((u) => roomDefeatedNamesRef.current.add(u.name));
    const defeatedNamesSnapshot = Array.from(roomDefeatedNamesRef.current);

    const fortuneKeys =
      !isAbyssalOnly &&
      prologueCleared &&
      ((cathedralDef && cathedralDef.floor % 5 === 0) ||
        (isBossClear && activeStage.id >= 18 && Math.random() < (trialStage ? 0.45 : 0.28)))
        ? 1
        : 0;

    onVictoryRewards({
      gold,
      exp,
      shards,
      ore,
      refinedOre,
      astralOre,
      abyssalPrism,
      essence,
      wood,
      stone,
      seals,
      spiritDew,
      soulFruit,
      fortuneKeys,
      promoMaterial: promoMaterial ?? undefined,
      potionIngredient: potionIngredient ?? undefined,
      isBoss: isBossClear || bossEnemy?.tier === 'miniboss',
      stageClearedId: !trialStage && isFinalWave ? activeStage.id : undefined,
      cathedralFloorCleared: activeStage.cathedralFloor,
      minesSubFloorCleared: activeStage.minesSubFloor,
      frostspireDifficulty,
      frostspireCrests,
      lockstones,
      rerollTokens,
      droppedGear,
      isTrial: Boolean(trialStage),
      defeatedEnemyName: bossEnemy?.name,
      defeatedEnemyNames: defeatedNamesSnapshot,
    });

    const lootSummary = [
      gold > 0 ? `+${formatCompact(gold)}G` : null,
      abyssalSurge ? `+${abyssalSurge.gemDrops} Weapon Gem${abyssalSurge.gemDrops > 1 ? 's' : ''}` : null,
      abyssalPrism > 0 ? `+${abyssalPrism} Abyssal Prism` : null,
      wood > 0 ? `+${wood} Wood` : null,
      stone > 0 ? `+${stone} Stone` : null,
      ore > 0 ? `+${ore} Ore` : null,
      refinedOre > 0 ? `+${refinedOre} Ref` : null,
      astralOre > 0 ? `+${astralOre} Astral` : null,
      spiritDew > 0 ? `+${spiritDew} Dew` : null,
      soulFruit > 0 ? `+${soulFruit} Fruit` : null,
      lockstones > 0 ? `+${lockstones} Lock` : null,
      rerollTokens > 0 ? `+${rerollTokens} Cryst` : null,
      potionIngredient
        ? `+${potionIngredient.count} ${CONTINENT_POTION_INGREDIENTS[potionIngredient.key].name}`
        : null,
      promoMaterial
        ? `+${promoMaterial.count} ${PELAGOS_PROMO_MATERIALS[promoMaterial.key].name}`
        : null,
      essence > 0 ? `+${essence} Ess` : null,
      seals > 0 ? `+${seals} Seal` : null,
    ]
      .filter(Boolean)
      .join(' · ');

    const reclearNote = isStoryReclearStage && isFinalWave ? ' · -1⚡' : '';
    appendCombatLog(
      droppedGear
        ? `Drop: [T${droppedGear.tier}] ${droppedGear.name}${wood > 0 ? ` (+${wood}W/${stone}S)` : potionIngredient ? ` (+${potionIngredient.count} ${CONTINENT_POTION_INGREDIENTS[potionIngredient.key].name})` : promoMaterial ? ` (+${promoMaterial.count} ${PELAGOS_PROMO_MATERIALS[promoMaterial.key].name})` : ore > 0 ? ` (+${ore} Ore)` : ''}${reclearNote}`
        : `${lootSummary}${reclearNote}`,
      'system',
      'system'
    );

    if (dungeonRoom) {
      if (!isFinalWave) {
        sound.playClick();
        const nextIdx = waveIdx + 1;
        setWaveIdx(nextIdx);
        spawnWave(activeStage, encounterPlan[nextIdx]);
        return;
      }
      sound.playUpgrade();
      const postHeal =
        dungeonRoom.buffs.postBattleHealPct > 0
          ? Math.round((statsRef.current.maxHp * dungeonRoom.buffs.postBattleHealPct) / 100)
          : 0;
      const finalHp = Math.min(
        statsRef.current.maxHp,
        Math.max(1, heroHpRef.current + postHeal)
      );
      dungeonRoom.onRoomVictory({
        remainingHp: finalHp,
        remainingLight: lightChargeRef.current,
        turnsTaken: roomTurnsRef.current,
        revived: roomRevivedRef.current,
        defeatedNames: Array.from(roomDefeatedNamesRef.current),
      });
      return;
    }

    if (trialStage) {
      sound.playUpgrade();
      if (
        activeStage.cathedralFloor &&
        state.cathedralAutoClimb &&
        activeStage.cathedralFloor < 100
      ) {
        return;
      }
      if (
        activeStage.minesSubFloor &&
        state.minesAutoClimb &&
        activeStage.minesSubFloor < 100
      ) {
        return;
      }
      setTrialVictory({
        title: activeStage.cathedralFloor
          ? `Cathedral F${activeStage.cathedralFloor} Cleared`
          : activeStage.minesSubFloor
          ? `Mines Sub-${activeStage.minesSubFloor} Cleared`
          : `${trialStage.name} Cleared`,
        gold,
        shards,
        essence,
        ore,
        refinedOre,
        astralOre,
        wood,
        stone,
        seals,
        spiritDew,
        soulFruit,
        potionIngredient: potionIngredient ?? undefined,
        crests: frostspireCrests,
        droppedGear,
      });
      return;
    }

    if (isFinalWave) {
      const nextStoryStage = STAGES.find((s) => s.id === activeStage.id + 1);
      const canEnterNextStage =
        Boolean(nextStoryStage) &&
        (nextStoryStage!.continentId !== 'earth' || hasTerravoraUnlocked(state));
      const canAutoAdvanceNext = (state.autoAdvance ?? true) && canEnterNextStage;
      if (canAutoAdvanceNext) {
        sound.playUpgrade();
        return;
      }
      const freshPlan = buildEncounterQueue(activeStage, false);
      roomDefeatedNamesRef.current = new Set();
      setEncounterPlan(freshPlan);
      setWaveIdx(0);
      setHeroEffects([]);
      setHeroHp((hp) =>
        Math.min(statsRef.current.maxHp, hp + Math.round(statsRef.current.maxHp * 0.32))
      );
      spawnWave(activeStage, freshPlan[0]);
    } else {
      const nextIdx = waveIdx + 1;
      setWaveIdx(nextIdx);
      setHeroHp((hp) =>
        Math.min(statsRef.current.maxHp, hp + Math.round(statsRef.current.maxHp * 0.12))
      );
      spawnWave(activeStage, encounterPlan[nextIdx]);
    }
  }, [
    activeStage,
    activeWave.isChaosIntrusion,
    appendCombatLog,
    dungeonRoom,
    encounterPlan,
    isFinalWave,
    onExitTrial,
    onVictoryRewards,
    rollLootDrop,
    spawnWave,
    state.autoAdvance,
    state.cathedralAutoClimb,
    state.minesAutoClimb,
    state.level,
    trialStage,
    waveIdx,
  ]);

  const computeHitAgainstUnit = (
    unit: BattleEnemyUnit,
    multiplier: number,
    flatBonus: number,
    element: SkillDef['element'] | undefined,
    isSkillOrUlt: boolean,
    isUltimate: boolean,
    simShield: number,
    simArmor: number,
    bonusFromDefPct = 0,
    bonusVsStaggeredPct = 0
  ) => {
    const s = statsRef.current;
    const weakened = heroEffectsRef.current.find((e) => e.id === 'weaken');
    const frenzy = heroEffectsRef.current.find((e) => e.id === 'frenzy');
    const heroAtkMult =
      (weakened ? 1 - (weakened.value ?? 20) / 100 : 1) *
      (frenzy ? 1 + (frenzy.value ?? 12) / 100 : 1);

    const isCrit = Math.random() * 100 < s.critRate;
    const critMult = isCrit ? s.critDmg / 100 : 1;
    const elMult = element ? getElementMultiplier(element, unit.element) : 1;
    const isWeak = elMult > 1.05;

    const hasTether = unit.effects.some((e) => e.id === 'chaos_tether');
    const hasAegis = unit.effects.find((e) => e.id === 'aegis');
    const hasChained = unit.effects.some((e) => e.id === 'chained');
    const hasArmorBreak = unit.effects.find((e) => e.id === 'armor_break');
    const hasMarked = unit.effects.find((e) => e.id === 'marked');
    const shatterTether = hasTether && (isUltimate || isWeak);

    // Elemental Shield strongly resists matching element damage
    const isShieldResisted = Boolean(
      simShield > 0 && unit.shieldElement && element && element === unit.shieldElement
    );

    let enemyDrMult = 1;
    if (hasAegis) enemyDrMult *= 1 - (hasAegis.value ?? 25) / 100;
    if (simArmor > 0) enemyDrMult *= 0.58; // Steel Armor mitigates 42% until shattered
    if (isShieldResisted) enemyDrMult *= 1 - unit.shieldReductionPct / 100;
    if (hasTether && !shatterTether) enemyDrMult *= 0.72;
    if (shatterTether) enemyDrMult *= 1.35;
    if (hasMarked) enemyDrMult *= 1 + (hasMarked.value ?? 20) / 100;
    if ((unit.staggeredSec ?? 0) > 0 || (unit.staggeredTurns ?? 0) > 0) {
      const ascPerk = getAscensionCombatPerk(state.ascendedClass);
      const stagMult = 1.25 * (ascPerk?.staggeredDmgMult ?? 1) * (1 + bonusVsStaggeredPct / 100);
      enemyDrMult *= stagMult; // Stagger Break amplifies burst damage (+Assassin & skill bonus!)
    }

    const variance = 0.94 + Math.random() * 0.12;
    const isBossUnit = unit.tier === 'miniboss' || unit.tier === 'boss' || unit.tier === 'continent_boss' || unit.tier === 'overlord';
    const bossSlayerMult = isBossUnit
      ? 1 + ((dungeonRoom?.buffs.bossDmgPct ?? 0) + (s.bossDmgBonus ?? 0)) / 100
      : 1;
    const skillBonusMult = isSkillOrUlt ? 1 + (s.skillDmgBonus ?? 0) / 100 : 1;
    const levelMods = getLevelDeltaCombatModifiers(heroLevelRef.current, unit.level);
    const defScaleBonus = bonusFromDefPct > 0 ? (s.def * bonusFromDefPct) / 100 : 0;
    const baseRaw =
      (flatBonus + defScaleBonus + s.atk * heroAtkMult * multiplier) * bossSlayerMult * skillBonusMult;
    const debuffDefMult =
      (hasChained ? 0.8 : 1) *
      (hasArmorBreak ? 1 - (hasArmorBreak.value ?? 20) / 100 : 1);
    const effectiveUnitDef = Math.max(0, unit.def * debuffDefMult * (1 - (s.defPen ?? 0) / 100));
    const defMitigation = Math.max(0.12, baseRaw / (baseRaw + effectiveUnitDef * 1.65));
    const baseDmg = baseRaw * defMitigation * levelMods.outMult;
    const rawDmg = Math.max(4, Math.round(baseDmg * critMult * elMult * enemyDrMult * variance));

    // Distribute hit into Elemental Shield -> Steel Armor -> HP
    let rem = rawDmg;
    let shieldDmg = 0;
    let armorDmg = 0;
    let hpDmg = 0;
    let brokeShield = false;
    let brokeArmor = false;
    const penShatterBoost = 1 + (s.defPen ?? 0) / 140;

    if (simShield > 0) {
      const shieldBreakMult =
        (isUltimate || isWeak ? 1.65 : isShieldResisted ? 0.45 : 1.15) * penShatterBoost;
      const effectiveShieldHit = Math.max(2, Math.round(rem * shieldBreakMult));
      shieldDmg = Math.min(simShield, effectiveShieldHit);
      if (shieldDmg >= simShield) {
        brokeShield = true;
      }
      rem = Math.max(0, Math.round(rem * 0.35)); // 35% bleeds into Armor/HP while shield holds
    }

    if (rem > 0 && simArmor > 0) {
      const effectiveArmorHit = Math.max(1, Math.round(rem * penShatterBoost));
      armorDmg = Math.min(simArmor, effectiveArmorHit);
      if (armorDmg >= simArmor) {
        brokeArmor = true;
        rem = Math.round(Math.max(0, rem - armorDmg / penShatterBoost) * 1.2);
      } else {
        rem = Math.max(1, Math.round(rem * 0.45));
      }
    }

    hpDmg = Math.max(1, rem);

    return {
      dmg: rawDmg,
      shieldDmg,
      armorDmg,
      hpDmg,
      brokeShield,
      brokeArmor,
      isResisted: isShieldResisted,
      isCrit,
      isWeak,
      shatterTether,
    };
  };

  const applyHeroDamageWithShield = useCallback(
    (incomingDmg: number, allowDefeat = true): { absorbed: number; hpLost: number } => {
      const dmg = Math.max(0, Math.round(incomingDmg));
      if (dmg <= 0) return { absorbed: 0, hpLost: 0 };
      dpsTrackerRef.current.damageTaken += dmg;
      const curShield = heroShieldRef.current;
      const absorbed = Math.min(curShield, dmg);
      if (absorbed > 0) {
        const remShield = Math.max(0, curShield - absorbed);
        heroShieldRef.current = remShield;
        setHeroShield(remShield);
        if (remShield === 0) {
          heroShieldSecRef.current = 0;
          setHeroShieldSec(0);
        }
      }
      const hpDmg = dmg - absorbed;
      if (hpDmg > 0) {
        setHeroHp((prev) => {
          const next = allowDefeat ? prev - hpDmg : Math.max(1, prev - hpDmg);
          if (allowDefeat && next <= 0) {
            setDefeated(true);
            queueMicrotask(() => appendCombatLog('Fallen · Revive to retry', 'system', 'crit'));
            return 0;
          }
          return next;
        });
      }
      return { absorbed, hpLost: hpDmg };
    },
    [appendCombatLog]
  );

  const dealDamageToEnemies = useCallback(
    (
      multiplier: number,
      flatBonus = 0,
      color?: string,
      hits = 1,
      element?: SkillDef['element'],
      isSkill = false,
      isUltimate = false,
      vfxPattern?: SkillVfxPattern,
      skillDebuff?: SkillDef['applyDebuff'],
      bonusFromDefPct = 0,
      bonusVsStaggeredPct = 0,
      sourceName?: string
    ) => {
      if (defeated || victoryLockRef.current) return;

      const currentAlive = enemiesRef.current.filter((e) => e.hp > 0);
      if (currentAlive.length === 0) return;

      const primary =
        currentAlive.find((e) => e.uid === focusedUidRef.current) ?? currentAlive[0];
      const vfxColor = color ?? HERO_CLASSES[state.heroClass].accentColor;
      const hitCount = Math.max(1, hits);

      const unitHpTotals = new Map<string, number>();
      const unitArmorTotals = new Map<string, number>();
      const unitShieldTotals = new Map<string, number>();
      const unitFlags = new Map<
        string,
        { isCrit: boolean; isWeak: boolean; shattered: boolean; brokeArmor: boolean; brokeShield: boolean }
      >();
      const workingHp = new Map<string, number>(currentAlive.map((u) => [u.uid, u.hp]));
      const workingArmor = new Map<string, number>(currentAlive.map((u) => [u.uid, u.armor]));
      const workingShield = new Map<string, number>(currentAlive.map((u) => [u.uid, u.shield]));

      const applySimHit = (
        target: BattleEnemyUnit,
        partMult: number,
        partFlat: number,
        delayMs: number,
        xOff: number,
        yOff: number,
        partDefPct = 0
      ) => {
        const curShield = workingShield.get(target.uid) ?? 0;
        const curArmor = workingArmor.get(target.uid) ?? 0;
        const res = computeHitAgainstUnit(
          target,
          partMult,
          partFlat,
          element,
          isSkill || isUltimate,
          isUltimate,
          curShield,
          curArmor,
          partDefPct,
          bonusVsStaggeredPct
        );
        const curHp = workingHp.get(target.uid) ?? 0;
        workingShield.set(target.uid, Math.max(0, curShield - res.shieldDmg));
        workingArmor.set(target.uid, Math.max(0, curArmor - res.armorDmg));
        workingHp.set(target.uid, Math.max(0, curHp - res.hpDmg));

        unitShieldTotals.set(target.uid, (unitShieldTotals.get(target.uid) ?? 0) + res.shieldDmg);
        unitArmorTotals.set(target.uid, (unitArmorTotals.get(target.uid) ?? 0) + res.armorDmg);
        unitHpTotals.set(target.uid, (unitHpTotals.get(target.uid) ?? 0) + res.hpDmg);

        const prevFlag = unitFlags.get(target.uid);
        unitFlags.set(target.uid, {
          isCrit: Boolean(prevFlag?.isCrit || res.isCrit),
          isWeak: Boolean(prevFlag?.isWeak || res.isWeak),
          shattered: Boolean(prevFlag?.shattered || res.shatterTether),
          brokeArmor: Boolean(prevFlag?.brokeArmor || res.brokeArmor),
          brokeShield: Boolean(prevFlag?.brokeShield || res.brokeShield),
        });

        const spawn = () => {
          sound.playHit(res.isCrit);
          const prefix = res.isResisted
            ? 'RESIST '
            : res.isCrit
            ? 'CRIT '
            : res.isWeak
            ? 'WEAK '
            : '';
          const suffix = res.isCrit || res.isWeak ? '!' : '';
          addPopup(
            `${prefix}${formatCompact(res.hpDmg)}${suffix}`,
            'enemy',
            res.isCrit,
            false,
            res.isWeak,
            xOff,
            yOff,
            target.uid
          );
          const targetLabel = shortUnitName(target.name);
          appendCombatLog(
            `${prefix}${formatCompact(res.hpDmg)}${suffix} → ${targetLabel}`,
            'damage',
            res.isCrit ? 'crit' : 'damage'
          );
          recordDamageDealt(
            isUltimate ? 'ultimate' : isSkill ? 'skill' : 'basic',
            sourceName ?? (isUltimate ? 'Ultimate' : isSkill ? 'Skill' : 'Auto Attack'),
            res.hpDmg,
            res.isCrit
          );
          if (res.brokeShield) {
            addPopup('SHIELD BROKEN!', 'enemy', false, false, true, 0, -16, target.uid);
            appendCombatLog(`Shield Broken: ${targetLabel}`, 'status', 'status');
          }
          if (res.brokeArmor) {
            addPopup('ARMOR SHATTERED!', 'enemy', true, false, false, 0, -24, target.uid);
            appendCombatLog(`Armor Shattered: ${targetLabel}`, 'status', 'status');
          }
          if (res.shatterTether) {
            addPopup('TETHER SHATTERED!', 'enemy', true, false, false, 0, -14, target.uid);
            appendCombatLog(`Chaos Tether Shattered: ${targetLabel}`, 'status', 'status');
          }
        };
        if (delayMs === 0) spawn();
        else window.setTimeout(spawn, delayMs);
      };

      const xStaggers = [-16, 16, -4, 12];

      if (isUltimate) {
        currentAlive.forEach((unit, uIdx) => {
          const perMult = multiplier / hitCount;
          const perFlat = flatBonus / hitCount;
          const perDefPct = bonusFromDefPct / hitCount;
          for (let h = 0; h < hitCount; h++) {
            applySimHit(
              unit,
              perMult,
              perFlat,
              waitMs(h * 140 + uIdx * 45),
              xStaggers[h % xStaggers.length],
              -h * 6,
              perDefPct
            );
          }
        });
      } else if (isSkill) {
        const perMult = multiplier / hitCount;
        const perFlat = flatBonus / hitCount;
        const perDefPct = bonusFromDefPct / hitCount;
        for (let h = 0; h < hitCount; h++) {
          const nextAlive =
            (workingHp.get(primary.uid) ?? 0) > 0
              ? primary
              : currentAlive.find((u) => (workingHp.get(u.uid) ?? 0) > 0) ?? primary;
          applySimHit(
            nextAlive,
            perMult,
            perFlat,
            waitMs(h * 150),
            xStaggers[h % xStaggers.length],
            -h * 7,
            perDefPct
          );
        }
        const others = currentAlive.filter((u) => u.uid !== primary.uid && (workingHp.get(u.uid) ?? 0) > 0);
        others.forEach((other, idx) => {
          applySimHit(
            other,
            multiplier * 0.28,
            flatBonus * 0.28,
            waitMs(120 + idx * 50),
            0,
            -4,
            bonusFromDefPct * 0.28
          );
        });
      } else {
        applySimHit(primary, multiplier, flatBonus, 0, 0, 0, 0);
        const adjacent = currentAlive.find((u) => u.uid !== primary.uid);
        if (adjacent) {
          applySimHit(adjacent, multiplier * 0.25, 0, waitMs(110), 10, -4, 0);
        }
      }

      const anyCrit = Array.from(unitFlags.values()).some((f) => f.isCrit);
      setHeroAction('attack');
      if (isSkill || isUltimate) {
        const vfxId = vfxCounter.current++;
        setHeroGlowColor(vfxColor);
        setIsUltimateCast(isUltimate);
        setActiveVfx({
          id: vfxId,
          color: vfxColor,
          element: element ?? 'Light',
          classType: state.heroClass,
          pattern: vfxPattern,
          hits: hitCount,
          isUltimate,
          isCrit: anyCrit,
        });
        setArenaShake(isUltimate ? 'ult' : 'hit');

        window.setTimeout(() => {
          setHeroGlowColor(null);
          setIsUltimateCast(false);
        }, waitMs(isUltimate ? 760 : 520));
        window.setTimeout(() => {
          setActiveVfx((cur) => (cur?.id === vfxId ? null : cur));
        }, waitMs(isUltimate ? 740 : 540));
        window.setTimeout(() => {
          setArenaShake('none');
        }, waitMs(isUltimate ? 440 : 280));
      } else if (anyCrit) {
        setArenaShake('hit');
        window.setTimeout(() => setArenaShake('none'), waitMs(260));
      }

      window.setTimeout(() => {
        setHeroAction('idle');
      }, waitMs(isUltimate ? 520 : 340));

      const thorns = primary.effects.find((e) => e.id === 'thorns');
      const primaryTotal = unitHpTotals.get(primary.uid) ?? 0;
      if (thorns && primaryTotal > 0) {
        const chip = Math.max(4, Math.round(primaryTotal * 0.08));
        applyHeroDamageWithShield(chip, false);
        addPopup(`-${chip} THORNS`, 'hero');
        appendCombatLog(`Thorns → Hero: -${formatCompact(chip)}`, 'damage', 'damage');
      }

      // Lifesteal only triggers on basic weapon strikes (never on non-healing skills or ultimates)
      const totalDealtHp = Array.from(unitHpTotals.values()).reduce((sum, v) => sum + v, 0);
      const lifestealPct = statsRef.current.lifesteal ?? 0;
      if (!isSkill && !isUltimate && lifestealPct > 0 && totalDealtHp > 0) {
        const lsCap = Math.max(1, Math.round(statsRef.current.maxHp * 0.04));
        const lsHeal = Math.min(lsCap, Math.max(1, Math.round((totalDealtHp * lifestealPct) / 100)));
        setHeroHp((hp) => (hp > 0 ? Math.min(statsRef.current.maxHp, hp + lsHeal) : 0));
        addPopup(`+${formatCompact(lsHeal)} LEECH`, 'hero', false, true, false, -14, -14);
        appendCombatLog(`Hero +${formatCompact(lsHeal)} HP (Leech)`, 'status', 'heal');
      }

      let allDeadAfter = false;
      const newlySlain: string[] = [];

      setEnemies((prev) => {
        const queuedLogs: Array<{ text: string; category: CombatLogCategory; tone?: CombatLogTone }> = [];
        const updated = prev.map((unit) => {
          const dealtHp = unitHpTotals.get(unit.uid) ?? 0;
          const dealtArm = unitArmorTotals.get(unit.uid) ?? 0;
          const dealtSh = unitShieldTotals.get(unit.uid) ?? 0;
          if (dealtHp <= 0 && dealtArm <= 0 && dealtSh <= 0) return unit;

          const flag = unitFlags.get(unit.uid);
          let nextHp = Math.max(0, unit.hp - dealtHp);
          const nextArmor = Math.max(0, unit.armor - dealtArm);
          let nextShield = Math.max(0, unit.shield - dealtSh);
          const unitLabel = shortUnitName(unit.name);

          if (nextHp <= 0 && !countedDeadRef.current.has(unit.uid)) {
            countedDeadRef.current.add(unit.uid);
            newlySlain.push(unit.uid);
          }

          let nextEffects = unit.effects;
          if (flag?.shattered) {
            nextEffects = nextEffects.filter((e) => e.id !== 'chaos_tether');
          }
          let bonusFreezeStagger = 0;
          const debuffChance = skillDebuff?.chance ?? 1;
          const debuffLanded = debuffChance >= 1 || Math.random() <= debuffChance;
          if (nextHp > 0 && skillDebuff && debuffLanded && (isUltimate || unit.uid === primary.uid || dealtHp > 0)) {
            const isFreezeResistant =
              skillDebuff.id === 'frozen' &&
              (unit.tier === 'boss' ||
                unit.tier === 'continent_boss' ||
                unit.tier === 'overlord' ||
                (activeStage.continentId === 'earth' &&
                  (unit.tier === 'elite' || unit.tier === 'miniboss')));
            if (isFreezeResistant) {
              bonusFreezeStagger = 22;
              nextEffects = upsertEffect(nextEffects, {
                id: 'weaken',
                name: 'Frostbite',
                kind: 'debuff',
                turns: skillDebuff.turns,
                value: 15,
                color: '#38BDF8',
                desc: 'Freeze resisted → -15% ATK & +Stagger',
              });
              addPopup('FROSTBITE!', 'enemy', false, false, true, 0, -22, unit.uid);
              queuedLogs.push({ text: `${unitLabel}: Frostbite (-15% ATK)`, category: 'status', tone: 'status' });
            } else {
              nextEffects = upsertEffect(nextEffects, {
                id: skillDebuff.id,
                name: skillDebuff.name,
                kind: 'debuff',
                turns: skillDebuff.turns,
                value: skillDebuff.value,
                color: skillDebuff.color,
                desc: skillDebuff.desc,
              });
              addPopup(
                `${skillDebuff.name.toUpperCase()}!`,
                'enemy',
                false,
                false,
                true,
                0,
                -22,
                unit.uid
              );
              queuedLogs.push({ text: `${unitLabel}: ${skillDebuff.name}`, category: 'status', tone: 'status' });
            }
          }

          let triggeredTether = unit.chaosTetherTriggered;
          if (
            nextHp > 0 &&
            !triggeredTether &&
            unit.tier === 'overlord' &&
            nextHp <= unit.maxHp * 0.55
          ) {
            triggeredTether = true;
            nextEffects = upsertEffect(nextEffects, {
              id: 'chaos_tether',
              name: 'Chaos Tether',
              kind: 'buff',
              turns: 3,
              value: 20,
              color: '#E879F9',
              desc: '+20% ATK & -28% DMG taken (Break with Light/Weak!)',
            });
            addPopup('CHAOS TETHER!', 'enemy', true, false, false, 0, -18, unit.uid);
            queuedLogs.push({ text: `${unitLabel} gained Chaos Tether`, category: 'status', tone: 'debuff' });
          }

          let triggeredPermafrost = unit.permafrostTriggered;
          if (
            nextHp > 0 &&
            !triggeredPermafrost &&
            unit.kit.uniqueMechanic?.id === 'permafrost_ward' &&
            nextHp <= unit.maxHp * 0.55
          ) {
            triggeredPermafrost = true;
            if (unit.maxShield > 0) {
              nextShield = Math.min(unit.maxShield, nextShield + Math.round(unit.maxShield * 0.5));
            }
            nextEffects = upsertEffect(nextEffects, {
              id: 'aegis',
              name: 'Permafrost Ward',
              kind: 'buff',
              turns: 2,
              value: 25,
              color: '#818CF8',
              desc: '-25% damage taken',
            });
            addPopup('PERMAFROST WARD!', 'enemy', false, true, false, 0, -18, unit.uid);
            queuedLogs.push({ text: `${unitLabel} gained Permafrost Ward`, category: 'status', tone: 'debuff' });
          }

          // Elemental Break / Boss Stagger Gauge + Status Combos
          const breakType = mapSkillToBreakType(element, state.heroClass === 'swordsman');
          let nextElemStatuses = [...(unit.elemStatuses ?? [])];
          let nextStagger = unit.stagger ?? 0;
          let nextStaggeredSec = unit.staggeredSec ?? 0;
          let nextStaggeredTurns = unit.staggeredTurns ?? 0;
          let comboStaggerBonus = 0;

          if (nextHp > 0 && (isSkill || isUltimate || dealtHp > 0)) {
            const existingIds = nextElemStatuses.map((st) => st.id);
            const combo = resolveElementalCombo(existingIds, breakType, isUltimate || isSkill);
            if (combo) {
              const ascPerk = getAscensionCombatPerk(state.ascendedClass);
              const isTerravoraHeat = activeStage.continentId === 'earth' && (combo.id === 'vaporize' || combo.id === 'execute' || combo.id === 'overload');
              const heatMult = isTerravoraHeat ? 1.15 : 1.0;
              const ascComboMult = ascPerk?.comboBonusMult ?? 1.0;
              nextElemStatuses = nextElemStatuses.filter((st) => st.id !== combo.consume);
              const bonusDmg = Math.max(
                8,
                Math.round(dealtHp * (combo.bonusMult - 1) * heatMult * ascComboMult)
              );
              nextHp = Math.max(0, nextHp - bonusDmg);
              if (nextHp <= 0 && !countedDeadRef.current.has(unit.uid)) {
                countedDeadRef.current.add(unit.uid);
                newlySlain.push(unit.uid);
              }
              comboStaggerBonus = combo.staggerBonus;
              sound.playComboProc();
              addPopup(
                `${combo.label}${isTerravoraHeat ? ' 🔥' : ''} -${formatCompact(bonusDmg)}`,
                'enemy',
                false,
                false,
                false,
                0,
                -30,
                unit.uid,
                'combo'
              );
              queuedLogs.push({
                text: `${combo.label} → ${unitLabel}: -${formatCompact(bonusDmg)}`,
                category: 'damage',
                tone: 'crit',
              });
              recordDamageDealt('procs', combo.label, bonusDmg, false);
              queuedLogs.push({
                text: `${combo.label} triggered on ${unitLabel}`,
                category: 'status',
                tone: 'status',
              });
            } else {
              const applyId = getStatusFromBreakType(breakType);
              if (applyId && (isSkill || isUltimate || Math.random() < 0.35)) {
                const meta = STATUS_META[applyId];
                const hadStatus = nextElemStatuses.some((st) => st.id === applyId);
                const filtered = nextElemStatuses.filter((st) => st.id !== applyId);
                nextElemStatuses = [...filtered.slice(-2), { id: applyId, label: meta.short, turns: 2, color: meta.color }];
                if (!hadStatus) {
                  queuedLogs.push({ text: `${unitLabel}: ${meta.label}`, category: 'status', tone: 'status' });
                }
              }
            }
          }

          if (nextHp > 0 && (unit.maxStagger ?? 0) > 0) {
            if (nextStaggeredSec > 0 || nextStaggeredTurns > 0) {
              // stay broken during stun window
            } else {
              const isStaggerWeak = Boolean(unit.weaknesses?.includes(breakType));
              const swordsmanStagBonus = state.heroClass === 'swordsman' ? 1.2 : 1.0;
              const baseStagger = isUltimate ? 32 : isSkill ? 20 : 11;
              const totalStaggerHit =
                Math.round(baseStagger * (isStaggerWeak ? 1.75 : 0.9) * swordsmanStagBonus) +
                comboStaggerBonus +
                bonusFreezeStagger;
              nextStagger = Math.max(0, nextStagger - totalStaggerHit);
              if (nextStagger <= 0) {
                nextStaggeredSec = 3.0;
                nextStaggeredTurns = 1;
                sound.playStaggerBreak();
                addPopup('BREAK! +25%', 'enemy', true, false, false, 0, -34, unit.uid, 'stagger');
                queuedLogs.push({ text: `Stagger Break! ${unitLabel} (+25% DMG)`, category: 'status', tone: 'status' });
              }
            }
          }

          return {
            ...unit,
            hp: nextHp,
            armor: nextArmor,
            shield: nextShield,
            effects: nextEffects,
            chaosTetherTriggered: triggeredTether,
            permafrostTriggered: triggeredPermafrost,
            stagger: nextStagger,
            staggeredSec: nextStaggeredSec,
            staggeredTurns: nextStaggeredTurns,
            castWindupSec: nextStaggeredSec > 0 ? 0 : unit.castWindupSec,
            attackPhase: nextStaggeredSec > 0 ? 'idle' : unit.attackPhase,
            elemStatuses: nextElemStatuses,
            isHit: true,
            slashColor: vfxColor,
          };
        });

        allDeadAfter = updated.every((u) => u.hp <= 0);
        enemiesRef.current = updated;
        if (queuedLogs.length > 0) {
          queueMicrotask(() => appendCombatLogBatch(queuedLogs));
        }
        return updated;
      });

      window.setTimeout(() => {
        setEnemies((prev) => prev.map((u) => ({ ...u, isHit: false, slashColor: null })));
      }, waitMs(isUltimate ? 460 : 280));

      window.setTimeout(() => {
        newlySlain.forEach(() => onKillCount());
        if (allDeadAfter) {
          handleWaveCleared();
        } else {
          setFocusedUid((cur) => {
            const curUnit = enemiesRef.current.find((u) => u.uid === cur);
            if (curUnit && curUnit.hp > 0) return cur;
            return enemiesRef.current.find((u) => u.hp > 0)?.uid ?? null;
          });
        }
      }, waitMs(Math.min(340, 120 + (hitCount - 1) * 75)));
    },
    [
      activeStage.continentId,
      addPopup,
      appendCombatLog,
      appendCombatLogBatch,
      applyHeroDamageWithShield,
      defeated,
      handleWaveCleared,
      onKillCount,
      recordDamageDealt,
      state.ascendedClass,
      state.heroClass,
      waitMs,
    ]
  );

  const tryApplyHeroDebuff = useCallback(
    (debuff: CombatEffect, popupLabel?: string) => {
      if (guardRemainingRef.current > 0) return;
      const resPct = statsRef.current.statusResist ?? 0;
      if (resPct > 0 && Math.random() * 100 < resPct) {
        addPopup('RESISTED!', 'hero', false, true, false, 0, -14);
        appendCombatLog(`Hero resisted ${debuff.name}`, 'status', 'status');
        return;
      }
      setHeroEffects((prev) => {
        const next = upsertEffect(prev, debuff);
        heroEffectsRef.current = next;
        return next;
      });
      if (popupLabel) {
        addPopup(popupLabel, 'hero', false, false, false, 0, -12);
      }
      appendCombatLog(`Hero afflicted: ${debuff.name}`, 'status', 'debuff');
    },
    [addPopup, appendCombatLog]
  );

  const resolveEnemyStrike = useCallback(
    (attackerUid: string) => {
      if (defeated || victoryLockRef.current) return;
      const alive = enemiesRef.current.filter((e) => e.hp > 0);
      const attacker = alive.find((e) => e.uid === attackerUid);
      if (!attacker) return;

      const isFrozen =
        attacker.effects.some((e) => e.id === 'frozen') ||
        (attacker.staggeredSec ?? 0) > 0 ||
        (attacker.staggeredTurns ?? 0) > 0;
      if (isFrozen) return;

      const intent = attacker.intent;
      const guardActive = guardRemainingRef.current > 0;
      const leadColor =
        intent.kind === 'skill' && intent.skill
          ? intent.skill.selfBuff?.color ?? intent.skill.applyDebuff?.color ?? '#F43F5E'
          : intent.kind === 'heavy'
          ? '#F97316'
          : '#EF4444';

      const heroArmorBreak = heroEffectsRef.current.find((e) => e.id === 'armor_break');
      const heroMarked = heroEffectsRef.current.find((e) => e.id === 'marked');
      const effectiveDef =
        statsRef.current.def * (heroArmorBreak ? 1 - (heroArmorBreak.value ?? 25) / 100 : 1);
      const markedMult = heroMarked ? 1 + (heroMarked.value ?? 20) / 100 : 1;
      const guardMult = guardActive ? 0.45 : 1;
      const heroAegis = heroEffectsRef.current.find((e) => e.id === 'aegis');
      const heroAegisMult = heroAegis ? 1 - (heroAegis.value ?? 20) / 100 : 1;
      const dmgRedMult = (1 - Math.min(35, statsRef.current.dmgRed ?? 0) / 100) * heroAegisMult;

      const frenzy = attacker.effects.find((e) => e.id === 'frenzy');
      const tether = attacker.effects.find((e) => e.id === 'chaos_tether');
      const attackerChained = attacker.effects.find((e) => e.id === 'chained');
      const attackerWeaken = attacker.effects.find((e) => e.id === 'weaken');
      const eclipseActiveBonus =
        attacker.kit.uniqueMechanic?.id === 'abyssal_eclipse' &&
        attacker.effects.some((e) => e.kind === 'buff')
          ? 15
          : 0;
      const chainPenalty = attackerChained ? Math.max(0.75, 1 - (attackerChained.value ?? 20) / 100) : 1;
      const weakenPenalty = attackerWeaken ? Math.max(0.6, 1 - (attackerWeaken.value ?? 15) / 100) : 1;
      const enemyAtkBuff =
        (1 + ((frenzy?.value ?? 0) + (tether?.value ?? 0) + eclipseActiveBonus) / 100) *
        chainPenalty *
        weakenPenalty;

      const actionMult =
        intent.kind === 'skill' && intent.skill
          ? intent.skill.atkMult
          : intent.kind === 'heavy'
          ? 1.28
          : 1.0;

      let appliedSelfBuff: CombatEffect | null = null;
      if (intent.kind === 'skill' && intent.skill) {
        const sk = intent.skill;
        if (sk.selfBuff) {
          appliedSelfBuff = {
            id: sk.selfBuff.id,
            name: sk.selfBuff.name,
            kind: 'buff',
            turns: sk.selfBuff.turns,
            value: sk.selfBuff.value,
            color: sk.selfBuff.color,
            desc: sk.selfBuff.desc,
          };
          addPopup(`${sk.selfBuff.name.toUpperCase()}!`, 'enemy', false, true, false, 0, -10, attacker.uid);
          appendCombatLog(`${shortUnitName(attacker.name)} gained ${sk.selfBuff.name}`, 'status', 'debuff');
        }
        if (sk.applyDebuff) {
          tryApplyHeroDebuff(
            {
              id: sk.applyDebuff.id,
              name: sk.applyDebuff.name,
              kind: 'debuff',
              turns: sk.applyDebuff.turns,
              value: sk.applyDebuff.value,
              color: sk.applyDebuff.color,
              desc: sk.applyDebuff.desc,
            },
            sk.applyDebuff.name.toUpperCase()
          );
        }
      }

      const aliveCount = alive.length;
      const packScale =
        attacker.isBossUnit || attacker.tier === 'boss' || attacker.tier === 'continent_boss' || attacker.tier === 'overlord'
          ? aliveCount >= 2
            ? 0.86
            : 1.0
          : aliveCount >= 4
          ? 0.62
          : aliveCount === 3
          ? 0.74
          : aliveCount === 2
          ? 0.85
          : 1.0;

      const levelMods = getLevelDeltaCombatModifiers(heroLevelRef.current, attacker.level);
      const leadRaw = attacker.atk * packScale * enemyAtkBuff * actionMult * levelMods.inMult;
      const mitigation = Math.max(0.22, leadRaw / (leadRaw + effectiveDef * 0.78));
      const leadDmg = Math.max(
        3,
        Math.round(
          leadRaw * mitigation * markedMult * guardMult * dmgRedMult * (0.92 + Math.random() * 0.16)
        )
      );

      const slashId = vfxCounter.current++;
      setEnemySlashVfx({ id: slashId, color: leadColor });
      window.setTimeout(() => {
        setEnemySlashVfx((cur) => (cur?.id === slashId ? null : cur));
      }, waitMs(320));

      setHeroAction('hit');
      window.setTimeout(() => setHeroAction('idle'), waitMs(200));

      const isParryTiming = guardActive && (intent.kind === 'heavy' || intent.kind === 'skill');
      let finalDmgTaken = leadDmg;

      if (isParryTiming) {
        sound.playGuardParry();
        finalDmgTaken = Math.max(3, Math.round(leadDmg * 0.25));
        const parryRatio = state.heroClass === 'swordsman' ? 1.12 : 0.95;
        const counterDmg = Math.max(12, Math.round(statsRef.current.atk * parryRatio));
        const parryLight = Math.max(
          4,
          Math.round(12 * (1 + (statsRef.current.lightGainBonus ?? 0) / 100))
        );
        setLightCharge((c) => Math.min(100, c + parryLight));
        addPopup(`PARRY! -${formatCompact(finalDmgTaken)} +${parryLight}%✦`, 'hero', false, false, false, 0, -14, undefined, 'parry');
        addPopup(`COUNTER -${formatCompact(counterDmg)}`, 'enemy', true, false, false, 0, -24, attacker.uid, 'skill');
        appendCombatLog(
          `Parry! Hero -${formatCompact(finalDmgTaken)} · Counter → ${shortUnitName(attacker.name)}: ${formatCompact(counterDmg)}`,
          'damage',
          'crit'
        );
        recordDamageDealt('procs', 'Parry Counter', counterDmg, true);
        appendCombatLog(`Parry! +${parryLight}% Light`, 'status', 'status');
        enemiesRef.current = enemiesRef.current.map((u) => {
          if (u.uid !== attacker.uid) return u;
          const ascPerk = getAscensionCombatPerk(state.ascendedClass);
          const parryStagHit = Math.round(28 * (ascPerk?.parryStaggerMult ?? 1));
          const nextStag = (u.maxStagger ?? 0) > 0 ? Math.max(0, (u.stagger ?? 0) - parryStagHit) : (u.stagger ?? 0);
          const broke = (u.maxStagger ?? 0) > 0 && nextStag <= 0 && (u.staggeredSec ?? 0) <= 0;
          if (broke) {
            sound.playStaggerBreak();
            appendCombatLog(`Stagger Break! ${shortUnitName(u.name)}`, 'status', 'status');
          }
          return {
            ...u,
            hp: Math.max(1, u.hp - counterDmg),
            stagger: nextStag,
            staggeredSec: broke ? 3.0 : u.staggeredSec,
            staggeredTurns: broke ? 1 : u.staggeredTurns,
            isHit: true,
          };
        });
      } else {
        sound.playHit(false);
        addPopup(
          guardActive ? `-${formatCompact(leadDmg)} GUARD` : `-${formatCompact(leadDmg)}`,
          'hero',
          false,
          false,
          false,
          undefined,
          undefined,
          undefined,
          guardActive ? 'parry' : 'normal'
        );
        appendCombatLog(
          `${shortUnitName(attacker.name)} → Hero: -${formatCompact(leadDmg)}${guardActive ? ' (Guard)' : ''}`,
          'damage',
          'damage'
        );
      }

      // Hero Thorns reflection
      const heroThornsBuff = heroEffectsRef.current.find((e) => e.id === 'thorns');
      const ascThorns =
        getActiveAscensionDef(state.heroClass, state.ascendedClass)?.passiveBonuses?.thornsPct ?? 0;
      const totalThornsPct = (heroThornsBuff?.value ?? 0) + ascThorns;
      if (totalThornsPct > 0 && finalDmgTaken > 0) {
        const reflectAmt = Math.max(4, Math.round((finalDmgTaken * totalThornsPct) / 100));
        addPopup(`-${formatCompact(reflectAmt)} THORNS`, 'enemy', false, false, true, 0, -14, attacker.uid);
        appendCombatLog(
          `Thorns → ${shortUnitName(attacker.name)}: ${formatCompact(reflectAmt)}`,
          'damage',
          'damage'
        );
        recordDamageDealt('procs', 'Thorns', reflectAmt, false);
        enemiesRef.current = enemiesRef.current.map((u) =>
          u.uid === attacker.uid ? { ...u, hp: Math.max(1, u.hp - reflectAmt), isHit: true } : u
        );
      }

      // Apply lunge flash, self buff, and refresh next intent
      enemiesRef.current = enemiesRef.current.map((u) =>
        u.uid === attacker.uid
          ? {
              ...u,
              turnCount: u.turnCount + 1,
              effects: appliedSelfBuff ? upsertEffect(u.effects, appliedSelfBuff) : u.effects,
              intent: pickNextIntentForUnit(u.tier, u.kit),
              attackPhase: 'lunge',
              attackGlowColor: leadColor,
              attackTimerSec: 0,
              castWindupSec: 0,
              castWindupMaxSec: 0,
            }
          : u
      );
      setEnemies([...enemiesRef.current]);

      window.setTimeout(() => {
        enemiesRef.current = enemiesRef.current.map((u) =>
          u.uid === attacker.uid ? { ...u, attackPhase: 'idle', attackGlowColor: null, isHit: false } : u
        );
        setEnemies([...enemiesRef.current]);
      }, waitMs(220));

      applyHeroDamageWithShield(finalDmgTaken, true);
    },
    [addPopup, appendCombatLog, applyHeroDamageWithShield, defeated, recordDamageDealt, state.ascendedClass, state.heroClass, tryApplyHeroDebuff, waitMs]
  );

  const performFamiliarAssist = useCallback(
    (profile: FamiliarCombatProfile) => {
      if (defeated || victoryLockRef.current) return;
      const currentAlive = enemiesRef.current.filter((e) => e.hp > 0);
      if (currentAlive.length === 0) return;

      const fam = profile.familiar;
      const primary =
        currentAlive.find((e) => e.uid === focusedUidRef.current) ?? currentAlive[0];
      const targets = fam.assistIsAoe ? currentAlive : [primary];

      setFamiliarAction('windup');
      const callId = vfxCounter.current++;
      setFamiliarCallout({
        id: callId,
        name: fam.name,
        skillName: fam.assistName,
        color: fam.primaryColor,
        element: fam.combatElement,
      });
      window.setTimeout(() => {
        setFamiliarCallout((cur) => (cur?.id === callId ? null : cur));
      }, waitMs(840));

      window.setTimeout(() => {
        if (defeated || victoryLockRef.current) {
          setFamiliarAction('idle');
          return;
        }
        setFamiliarAction('attack');
        sound.playSkill(fam.combatElement === 'Light' ? 'light' : 'mage');

        const s = statsRef.current;
        const unitHpTotals = new Map<string, number>();
        const unitArmorTotals = new Map<string, number>();
        const unitShieldTotals = new Map<string, number>();
        const debuffTargetIds = new Set<string>();

        targets.forEach((unit) => {
          const isCrit = Math.random() * 100 < profile.critRate;
          const critMult = isCrit ? profile.critDmg / 100 : 1;
          const elMult = getElementMultiplier(fam.combatElement, unit.element);
          const isWeak = elMult > 1.05;
          const hasAegis = unit.effects.find((e) => e.id === 'aegis');
          const isShieldResisted = Boolean(
            unit.shield > 0 && unit.shieldElement && fam.combatElement === unit.shieldElement
          );
          let drMult = 1;
          if (hasAegis) drMult *= 1 - (hasAegis.value ?? 25) / 100;
          if (unit.armor > 0) drMult *= 0.6;
          if (isShieldResisted) drMult *= 1 - unit.shieldReductionPct / 100;

          const bossMult =
            unit.tier === 'miniboss' ||
            unit.tier === 'boss' ||
            unit.tier === 'continent_boss' ||
            unit.tier === 'overlord'
              ? 1 + ((dungeonRoom?.buffs.bossDmgPct ?? 0) + (s.bossDmgBonus ?? 0)) / 100
              : 1;
          const levelMods = getLevelDeltaCombatModifiers(heroLevelRef.current, unit.level);
          const rawBase = s.atk * (profile.effectiveAtkPct / 100) * bossMult;
          const effDef = unit.def * (1 - Math.min(75, profile.armorBreakPct) / 100);
          const defMit = Math.max(0.22, rawBase / (rawBase + effDef * 0.95));
          const variance = 0.94 + Math.random() * 0.12;
          const rawDmg = Math.max(4, Math.round(rawBase * defMit * levelMods.outMult * critMult * elMult * drMult * variance));

          let rem = rawDmg;
          let shDmg = 0;
          let armDmg = 0;
          if (unit.shield > 0) {
            shDmg = Math.min(unit.shield, Math.max(2, Math.round(rem * (isWeak ? 1.55 : 1.1))));
            rem = Math.max(0, Math.round(rem * 0.35));
          }
          if (rem > 0 && unit.armor > 0) {
            armDmg = Math.min(unit.armor, rem);
            rem = armDmg >= unit.armor ? Math.round((rem - armDmg) * 1.15) : Math.max(1, Math.round(rem * 0.45));
          }
          const hpDmg = Math.max(1, rem);

          unitShieldTotals.set(unit.uid, shDmg);
          unitArmorTotals.set(unit.uid, armDmg);
          unitHpTotals.set(unit.uid, hpDmg);
          debuffTargetIds.add(unit.uid);

          addPopup(
            `${isCrit ? 'FAM CRIT ' : 'FAM '}${formatCompact(hpDmg)}${isCrit ? '!' : ''}`,
            'enemy',
            isCrit,
            false,
            isWeak,
            0,
            -10,
            unit.uid
          );
          appendCombatLog(
            `${fam.name}: ${isCrit ? 'CRIT ' : ''}${formatCompact(hpDmg)}${isCrit ? '!' : ''} → ${shortUnitName(unit.name)}`,
            'damage',
            isCrit ? 'crit' : 'damage'
          );
          recordDamageDealt('familiar', fam.name, hpDmg, isCrit);
        });

        const totalFamHpDmg = Array.from(unitHpTotals.values()).reduce((sum, n) => sum + n, 0);
        const rawFamLeech =
          profile.bonusLifestealPct > 0 && totalFamHpDmg > 0
            ? Math.max(1, Math.round((totalFamHpDmg * profile.bonusLifestealPct) / 100))
            : 0;
        const assistLifestealAmt = Math.min(Math.max(1, Math.round(s.maxHp * 0.03)), rawFamLeech);

        if (profile.lightGain > 0) {
          const famLight = Math.max(2, Math.round(profile.lightGain * 0.55));
          setLightCharge((c) => Math.min(100, c + famLight));
          addPopup(`+${famLight}% ✦`, 'hero', false, true, false, -10, -8);
        }
        const baseHealAmt =
          profile.healPct > 0 ? Math.max(4, Math.round((s.maxHp * profile.healPct) / 100)) : 0;
        const totalFamHeal = baseHealAmt + assistLifestealAmt;
        if (totalFamHeal > 0) {
          setHeroHp((hp) => Math.min(s.maxHp, hp + totalFamHeal));
          addPopup(`+${formatCompact(totalFamHeal)}`, 'hero', false, true, false, 10, -12);
          appendCombatLog(`Hero +${formatCompact(totalFamHeal)} HP (${fam.name})`, 'status', 'heal');
        }
        if (fam.assistSelfBuff && state.ascendedClass !== 'sorcerer') {
          setHeroEffects((prev) => {
            const next = upsertEffect(prev, {
              id: fam.assistSelfBuff!.id,
              name: fam.assistSelfBuff!.name,
              kind: 'buff',
              turns: fam.assistSelfBuff!.turns + profile.bonusDebuffTurns,
              value: fam.assistSelfBuff!.value,
              color: fam.assistSelfBuff!.color,
              desc: fam.assistSelfBuff!.desc,
            });
            heroEffectsRef.current = next;
            return next;
          });
          addPopup(fam.assistSelfBuff.name.toUpperCase(), 'hero', false, true);
          appendCombatLog(`Hero gained ${fam.assistSelfBuff.name}`, 'status', 'status');
        }

        let allDeadAfter = false;
        const newlySlain: string[] = [];

        setEnemies((prev) => {
          const updated = prev.map((unit) => {
            const dHp = unitHpTotals.get(unit.uid) ?? 0;
            const dArm = unitArmorTotals.get(unit.uid) ?? 0;
            const dSh = unitShieldTotals.get(unit.uid) ?? 0;
            if (dHp <= 0 && dArm <= 0 && dSh <= 0) return unit;

            const nextHp = Math.max(0, unit.hp - dHp);
            const nextArmor = Math.max(0, unit.armor - dArm);
            const nextShield = Math.max(0, unit.shield - dSh);

            if (nextHp <= 0 && !countedDeadRef.current.has(unit.uid)) {
              countedDeadRef.current.add(unit.uid);
              newlySlain.push(unit.uid);
            }

            let nextEffects = unit.effects;
            if (nextHp > 0 && fam.assistApplyDebuff && debuffTargetIds.has(unit.uid)) {
              nextEffects = upsertEffect(nextEffects, {
                id: fam.assistApplyDebuff.id,
                name: fam.assistApplyDebuff.name,
                kind: 'debuff',
                turns: fam.assistApplyDebuff.turns + profile.bonusDebuffTurns,
                value: fam.assistApplyDebuff.value,
                color: fam.assistApplyDebuff.color,
                desc: fam.assistApplyDebuff.desc,
              });
              const unitLabel = shortUnitName(unit.name);
              const debuffName = fam.assistApplyDebuff.name;
              queueMicrotask(() => appendCombatLog(`${unitLabel}: ${debuffName}`, 'status', 'status'));
            }

            return {
              ...unit,
              hp: nextHp,
              armor: nextArmor,
              shield: nextShield,
              effects: nextEffects,
              isHit: true,
              slashColor: fam.primaryColor,
            };
          });
          allDeadAfter = updated.every((u) => u.hp <= 0);
          enemiesRef.current = updated;
          return updated;
        });

        appendCombatLog(`${fam.name}: ${fam.assistName}`, 'skill', 'skill');

        window.setTimeout(() => {
          setFamiliarAction('idle');
          setEnemies((prev) => {
            const next = prev.map((u) => ({ ...u, isHit: false, slashColor: null }));
            enemiesRef.current = next;
            return next;
          });
        }, waitMs(240));

        window.setTimeout(() => {
          newlySlain.forEach(() => onKillCount());
          if (allDeadAfter) {
            handleWaveCleared();
          }
        }, waitMs(280));
      }, waitMs(150));
    },
    [addPopup, appendCombatLog, defeated, dungeonRoom, handleWaveCleared, onKillCount, recordDamageDealt, state.ascendedClass, waitMs]
  );

  const chargeGain = useCallback((base: number) => {
    const slowed = heroEffectsRef.current.find((e) => e.id === 'light_lock');
    const slowMult = slowed ? 1 - (slowed.value ?? 35) / 100 : 1;
    return Math.max(
      1,
      Math.round(base * (1 + (statsRef.current.lightGainBonus ?? 0) / 100) * slowMult)
    );
  }, []);

  const executeAutoBasicAttack = useCallback(() => {
    if (defeated || trialVictory || isReclearOutOfEnergy || victoryLockRef.current || ultChannelRef.current > 0) return;
    roomTurnsRef.current += 1;
    setHeroAction('windup');
    window.setTimeout(() => {
      if (defeated || victoryLockRef.current) return;
      dealDamageToEnemies(
        0.55,
        0,
        HERO_CLASSES[state.heroClass].accentColor,
        1,
        undefined,
        false,
        false,
        undefined,
        undefined,
        0,
        0,
        'Auto Attack'
      );
      const gain = chargeGain(5);
      setLightCharge((c) => Math.min(100, c + gain));
    }, waitMs(90));
  }, [chargeGain, dealDamageToEnemies, defeated, isReclearOutOfEnergy, state.heroClass, trialVictory, waitMs]);

  const handleBasicStrike = useCallback(() => {
    if (
      defeated ||
      trialVictory ||
      isReclearOutOfEnergy ||
      victoryLockRef.current ||
      strikeCooldownRef.current > 0 ||
      ultChannelRef.current > 0
    ) {
      return;
    }
    strikeCooldownRef.current = 1.8;
    setStrikeCooldownSec(1.8);
    roomTurnsRef.current += 1;
    setHeroAction('windup');
    window.setTimeout(() => {
      if (defeated || victoryLockRef.current) return;
      dealDamageToEnemies(
        0.75,
        0,
        HERO_CLASSES[state.heroClass].accentColor,
        1,
        undefined,
        false,
        false,
        undefined,
        undefined,
        0,
        0,
        'Quick Strike'
      );
      const gain = chargeGain(7);
      setLightCharge((c) => Math.min(100, c + gain));
      appendCombatLog(`Quick Strike (+${gain}% Light)`, 'skill', 'skill');
    }, waitMs(110));
  }, [appendCombatLog, chargeGain, dealDamageToEnemies, defeated, isReclearOutOfEnergy, state.heroClass, trialVictory, waitMs]);

  const handleGuard = useCallback(() => {
    if (
      defeated ||
      trialVictory ||
      isReclearOutOfEnergy ||
      victoryLockRef.current ||
      guardCooldownRef.current > 0
    ) {
      return;
    }
    sound.playClick();
    guardRemainingRef.current = 1.6;
    setGuardRemainingSec(1.6);
    guardCooldownRef.current = 4.2;
    setGuardCooldownSec(4.2);
    let cleansedMsg = '';
    if (heroEffectsRef.current.length > 0) {
      const removed = heroEffectsRef.current[0];
      const nextEff = heroEffectsRef.current.slice(1);
      heroEffectsRef.current = nextEff;
      setHeroEffects(nextEff);
      cleansedMsg = ` · Cleansed ${removed.name}`;
    }
    const ascPerk = getAscensionCombatPerk(state.ascendedClass);
    if (ascPerk && ascPerk.guardHealPct > 0) {
      const healAmt = Math.max(8, Math.round((effectiveStats.maxHp * ascPerk.guardHealPct) / 100));
      setHeroHp((h) => Math.min(effectiveStats.maxHp, h + healAmt));
      sound.playHeal();
      addPopup(`+${formatCompact(healAmt)}`, 'hero', false, true, false, 12, -16, undefined, 'heal');
      appendCombatLog(`Hero +${formatCompact(healAmt)} HP (Guard)`, 'status', 'heal');
    }
    const gain = chargeGain(9 + Math.round((ascPerk?.guardLightBonus ?? 0) * 0.6));
    setLightCharge((c) => Math.min(100, c + gain));
    addPopup(`GUARD 1.6s +${gain}% ✦`, 'hero', false, true);
    appendCombatLog(`Guard Stance (1.6s · -55% DMG · Parry Ready${cleansedMsg})`, 'skill', 'skill');
    appendCombatLog(`Hero: Guard Stance${cleansedMsg}`, 'status', 'status');
  }, [
    addPopup,
    appendCombatLog,
    chargeGain,
    defeated,
    effectiveStats.maxHp,
    isReclearOutOfEnergy,
    state.ascendedClass,
    trialVictory,
  ]);

  const executeSkillPayload = useCallback(
    (skill: SkillDef) => {
      if (defeated || victoryLockRef.current) return;
      const lv = state.skillLevels[skill.id] ?? 1;
      const rarity = state.skillRarities?.[skill.id] ?? (skill.requiresAct2 ? 'rare' : 'common');
      const stars = state.skillStars?.[skill.id] ?? 0;
      const scaled = getSkillScaling(skill, lv, rarity, stars);
      const ascDef = getActiveAscensionDef(state.heroClass, state.ascendedClass);

      if (skill.isUltimate) {
        sound.playSkill('light');
        const calloutId = vfxCounter.current++;
        setUltCutIn({ id: calloutId, skill });
        window.setTimeout(() => {
          setUltCutIn((cur) => (cur?.id === calloutId ? null : cur));
        }, waitMs(820));
        appendCombatLog(`ULT: ${skill.name}!`, 'skill', 'ult');
      }

      if (skill.cleanseCount && skill.cleanseCount > 0 && heroEffectsRef.current.length > 0) {
        let removed = 0;
        const filtered = heroEffectsRef.current.filter((eff) => {
          const isDeb =
            eff.kind === 'debuff' ||
            eff.id === 'poison' ||
            eff.id === 'burn' ||
            eff.id === 'weaken' ||
            eff.id === 'armor_break' ||
            eff.id === 'marked' ||
            eff.id === 'light_lock';
          if (isDeb && removed < (skill.cleanseCount ?? 0)) {
            removed += 1;
            return false;
          }
          return true;
        });
        if (removed > 0) {
          heroEffectsRef.current = filtered;
          setHeroEffects(filtered);
          addPopup(`CLEANSE ×${removed}`, 'hero', false, true, false, -8, -22);
          appendCombatLog(`Hero cleansed ×${removed} debuff${removed > 1 ? 's' : ''}`, 'status', 'status');
        }
      }

      if (scaled.shieldPercent && scaled.shieldPercent > 0) {
        const shieldCapPct = getHeroShieldCapPct(state.ascendedClass);
        const shieldCap = Math.round(statsRef.current.maxHp * shieldCapPct);
        if (shieldCap > 0) {
          const shieldGrant = Math.max(10, Math.round((statsRef.current.maxHp * scaled.shieldPercent) / 100));
          const prevShield = heroShieldRef.current;
          // Non-stacking barrier: keeps the stronger shield up to class cap and refreshes its duration
          const nextShield = Math.min(shieldCap, Math.max(prevShield, shieldGrant));
          const gained = Math.max(0, nextShield - prevShield);
          heroShieldRef.current = nextShield;
          setHeroShield(nextShield);
          heroShieldSecRef.current = HERO_SHIELD_DURATION_SEC;
          setHeroShieldSec(HERO_SHIELD_DURATION_SEC);
          sound.playHeal();
          if (gained > 0) {
            addPopup(`+${formatCompact(gained)} SHIELD`, 'hero', false, true, false, 6, -18);
            appendCombatLog(
              `Hero +${formatCompact(gained)} Shield (${formatCompact(nextShield)}/${formatCompact(shieldCap)})`,
              'status',
              'status'
            );
          } else {
            addPopup('SHIELD REFRESH', 'hero', false, true, false, 6, -18);
            appendCombatLog(`Hero Shield refreshed (${HERO_SHIELD_DURATION_SEC}s)`, 'status', 'status');
          }
        }
      }

      if (scaled.healPercent) {
        const healBoost = 1 + (ascDef?.passiveBonuses?.healPotencyPct ?? 0) / 100;
        const healAmt = Math.round(((statsRef.current.maxHp * scaled.healPercent) / 100) * healBoost);
        setHeroHp((hp) => Math.min(statsRef.current.maxHp, hp + healAmt));
        sound.playHeal();
        if (heroEffectsRef.current.some((e) => e.id === 'poison' || e.id === 'burn')) {
          setHeroEffects((prev) => {
            const next = prev.filter((e) => e.id !== 'poison' && e.id !== 'burn');
            heroEffectsRef.current = next;
            return next;
          });
          addPopup(`+${formatCompact(healAmt)} CLEANSE`, 'hero', false, true);
          appendCombatLog(`Hero +${formatCompact(healAmt)} HP · Cleansed`, 'status', 'heal');
        } else {
          addPopup(`+${formatCompact(healAmt)}`, 'hero', false, true);
          appendCombatLog(`Hero +${formatCompact(healAmt)} HP`, 'status', 'heal');
        }
      }

      if (skill.lightGain && skill.lightGain > 0) {
        const gain = chargeGain(skill.lightGain);
        setLightCharge((c) => Math.min(100, c + gain));
        addPopup(`+${gain}% ✦`, 'hero', false, true, false, -14, -12);
      }

      if (skill.bonusCdrSec && skill.bonusCdrSec > 0) {
        const cdr = skill.bonusCdrSec;
        const nextCds: Record<string, number> = {};
        let reducedAny = false;
        Object.entries(cooldownsRef.current).forEach(([k, val]) => {
          const targetSkill = SKILLS.find((s) => s.id === k);
          if (
            k === skill.id ||
            !targetSkill ||
            targetSkill.isUltimate ||
            (targetSkill.bonusCdrSec ?? 0) > 0
          ) {
            nextCds[k] = val;
            return;
          }
          const minRem = Number((getSkillCooldownSec(targetSkill) * 0.55).toFixed(2));
          const rem = Math.max(minRem, Number((val - cdr).toFixed(2)));
          if (rem > 0.05) nextCds[k] = rem;
          if (rem < val - 0.01) reducedAny = true;
        });
        if (reducedAny) {
          cooldownsRef.current = nextCds;
          setCooldowns(nextCds);
          addPopup(`-${cdr}s CD`, 'hero', false, true, false, 14, -12);
        }
      }

      if (skill.applySelfBuff && state.ascendedClass !== 'sorcerer') {
        const sb = skill.applySelfBuff;
        setHeroEffects((prev) => {
          const next = upsertEffect(prev, {
            id: sb.id,
            name: sb.name,
            kind: 'buff',
            turns: sb.turns,
            value: sb.value,
            color: sb.color,
            desc: sb.desc,
          });
          heroEffectsRef.current = next;
          return next;
        });
        addPopup(sb.name.toUpperCase(), 'hero', false, true);
        appendCombatLog(`Hero gained ${sb.name}`, 'status', 'status');
      }

      const isPureSupport = skill.hits === 0 && scaled.atkPercent === 0 && scaled.flatAtk === 0;
      if (isPureSupport) {
        const vfxId = vfxCounter.current++;
        setHeroAction('attack');
        setHeroGlowColor(skill.color);
        setIsUltimateCast(Boolean(skill.isUltimate));
        setActiveVfx({
          id: vfxId,
          color: skill.color,
          element: skill.element ?? 'Light',
          classType: state.heroClass,
          pattern: skill.vfxPattern,
          hits: 1,
          isUltimate: Boolean(skill.isUltimate),
          isCrit: false,
        });
        window.setTimeout(() => {
          setHeroAction('idle');
          setHeroGlowColor(null);
          setIsUltimateCast(false);
        }, waitMs(skill.isUltimate ? 640 : 420));
        window.setTimeout(() => {
          setActiveVfx((cur) => (cur?.id === vfxId ? null : cur));
        }, waitMs(skill.isUltimate ? 660 : 480));
        return;
      }

      dealDamageToEnemies(
        scaled.atkPercent / 100,
        scaled.flatAtk,
        skill.color,
        skill.hits,
        skill.element,
        true,
        skill.isUltimate,
        skill.vfxPattern,
        skill.applyDebuff,
        skill.bonusFromDefPct ?? 0,
        skill.bonusVsStaggeredPct ?? 0,
        skill.name
      );
    },
    [
      addPopup,
      appendCombatLog,
      chargeGain,
      dealDamageToEnemies,
      defeated,
      state.ascendedClass,
      state.heroClass,
      state.skillLevels,
      state.skillRarities,
      state.skillStars,
      waitMs,
    ]
  );

  const castSkill = useCallback(
    (skill: SkillDef) => {
      if (
        defeated ||
        trialVictory ||
        isReclearOutOfEnergy ||
        victoryLockRef.current ||
        ultChannelRef.current > 0
      ) {
        return;
      }

      if (skill.isUltimate) {
        if (lightChargeRef.current < 100 || (cooldownsRef.current[skill.id] ?? 0) > 0) return;
        roomTurnsRef.current += 1;
        lightChargeRef.current = 0;
        setLightCharge(0);
        const cdrScale = 1 - Math.min(40, statsRef.current.skillCdrPct ?? 0) / 100;
        const ultCd = Number(Math.max(1.5, getSkillCooldownSec(skill) * cdrScale).toFixed(2));
        cooldownsRef.current = { ...cooldownsRef.current, [skill.id]: ultCd };
        setCooldowns(cooldownsRef.current);
        ultChannelRef.current = 1.1;
        pendingUltSkillRef.current = skill;
        setUltChannelSec(1.1);
        setHeroAction('windup');
        setHeroGlowColor(skill.color);
        setIsUltimateCast(true);
        sound.playClick();
        appendCombatLog(`Channeling ${skill.name} (1.1s)...`, 'skill', 'ult');
        return;
      }

      if ((cooldownsRef.current[skill.id] ?? 0) > 0) {
        return;
      }

      const shieldCap = Math.round(
        statsRef.current.maxHp * getHeroShieldCapPct(state.ascendedClass)
      );
      if (isShieldSkillBlockedByCap(skill, heroShieldRef.current, shieldCap)) {
        return;
      }

      roomTurnsRef.current += 1;
      setHeroAction('windup');
      setHeroGlowColor(skill.color);
      sound.playSkill(skill.classType);

      const calloutId = vfxCounter.current++;
      setSkillCallout({ id: calloutId, skill });
      window.setTimeout(() => {
        setSkillCallout((cur) => (cur?.id === calloutId ? null : cur));
      }, waitMs(780));

      const cdrScale = 1 - Math.min(40, statsRef.current.skillCdrPct ?? 0) / 100;
      const cdSec = Number(Math.max(1.0, getSkillCooldownSec(skill) * cdrScale).toFixed(2));
      cooldownsRef.current = { ...cooldownsRef.current, [skill.id]: cdSec };
      setCooldowns(cooldownsRef.current);
      setLightCharge((c) => Math.min(100, c + chargeGain(8)));
      appendCombatLog(skill.name, 'skill', 'skill');

      window.setTimeout(() => {
        executeSkillPayload(skill);
      }, waitMs(160));
    },
    [
      appendCombatLog,
      chargeGain,
      defeated,
      executeSkillPayload,
      isReclearOutOfEnergy,
      state.ascendedClass,
      trialVictory,
      waitMs,
    ]
  );

  const castSkillRef = useRef(castSkill);
  castSkillRef.current = castSkill;
  const executeSkillPayloadRef = useRef(executeSkillPayload);
  executeSkillPayloadRef.current = executeSkillPayload;
  const executeAutoBasicAttackRef = useRef(executeAutoBasicAttack);
  executeAutoBasicAttackRef.current = executeAutoBasicAttack;
  const handleBasicStrikeRef = useRef(handleBasicStrike);
  handleBasicStrikeRef.current = handleBasicStrike;
  const performFamiliarAssistRef = useRef(performFamiliarAssist);
  performFamiliarAssistRef.current = performFamiliarAssist;
  const resolveEnemyStrikeRef = useRef(resolveEnemyStrike);
  resolveEnemyStrikeRef.current = resolveEnemyStrike;
  const activeLoadoutRef = useRef(activeLoadout);
  activeLoadoutRef.current = activeLoadout;
  const autoBattleRef = useRef(state.autoBattle);
  autoBattleRef.current = state.autoBattle;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;
      if (trialVictory || defeated || isReclearOutOfEnergy) return;
      if (e.key === '1' || e.key === '2' || e.key === '3') {
        const sk = activeLoadout.elemSkills[Number(e.key) - 1];
        if (sk) castSkill(sk);
      } else if (e.key === '4') {
        castSkill(activeLoadout.ult);
      } else if (e.key === ' ') {
        e.preventDefault();
        setIsPaused((p) => !p);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeLoadout, castSkill, defeated, isReclearOutOfEnergy, trialVictory]);

  // Continuous Real-Time Combat Simulation Loop (50ms tick scaled by battleSpeed)
  useEffect(() => {
    const isSimulationBlocked =
      isPaused ||
      defeated ||
      Boolean(trialVictory) ||
      isReclearOutOfEnergy ||
      inspectedUid !== null ||
      inspectingHero ||
      Boolean(inspectedBattleSkill) ||
      stagePickerOpen ||
      Boolean(ultCutIn);

    if (isSimulationBlocked) return;

    const timer = window.setInterval(() => {
      if (victoryLockRef.current) return;
      const aliveCheck = enemiesRef.current.some((e) => e.hp > 0);
      if (!aliveCheck) return;

      const dtSec = 0.05 * battleSpeed;

      // 0. Advance real-time battle analytics clock & sample every 0.5s of combat time
      dpsTrackerRef.current.elapsedSec += dtSec;
      dpsTrackerRef.current.sampleAccumSec += dtSec;
      if (dpsTrackerRef.current.sampleAccumSec >= 0.5) {
        dpsTrackerRef.current.sampleAccumSec -= 0.5;
        flushBattleAnalytics(true);
      }

      // 1. Tick hero cooldowns & guard stance
      if (strikeCooldownRef.current > 0) {
        strikeCooldownRef.current = Math.max(0, strikeCooldownRef.current - dtSec);
        setStrikeCooldownSec(Number(strikeCooldownRef.current.toFixed(1)));
      }
      if (guardRemainingRef.current > 0) {
        guardRemainingRef.current = Math.max(0, guardRemainingRef.current - dtSec);
        setGuardRemainingSec(Number(guardRemainingRef.current.toFixed(1)));
      }
      if (guardCooldownRef.current > 0) {
        guardCooldownRef.current = Math.max(0, guardCooldownRef.current - dtSec);
        setGuardCooldownSec(Number(guardCooldownRef.current.toFixed(1)));
      }
      if (heroShieldRef.current > 0 && heroShieldSecRef.current > 0) {
        heroShieldSecRef.current = Math.max(0, heroShieldSecRef.current - dtSec);
        if (heroShieldSecRef.current <= 0) {
          heroShieldRef.current = 0;
          setHeroShield(0);
          setHeroShieldSec(0);
          appendCombatLog('Hero Shield faded', 'status', 'status');
        } else {
          setHeroShieldSec(Number(heroShieldSecRef.current.toFixed(1)));
        }
      }

      const prevCds = cooldownsRef.current;
      const cdKeys = Object.keys(prevCds);
      if (cdKeys.length > 0) {
        let changed = false;
        const nextCds: Record<string, number> = {};
        cdKeys.forEach((k) => {
          const val = prevCds[k] - dtSec;
          if (val > 0.01) {
            nextCds[k] = Number(val.toFixed(2));
          }
          changed = true;
        });
        if (changed) {
          cooldownsRef.current = nextCds;
          setCooldowns(nextCds);
        }
      }

      // 2. Tick Hero active buffs/debuffs & periodic DOT/Regen (every 1.6s)
      if (heroEffectsRef.current.length > 0) {
        const nextHeroEff = tickEffectsByDelta(heroEffectsRef.current, dtSec);
        heroEffectsRef.current = nextHeroEff;
        setHeroEffects(nextHeroEff);
      }

      heroDotTimerRef.current += dtSec;
      if (heroDotTimerRef.current >= 1.6) {
        heroDotTimerRef.current -= 1.6;
        let dotTotal = 0;
        heroEffectsRef.current.forEach((eff) => {
          if (eff.id === 'poison' || eff.id === 'burn') {
            dotTotal += Math.max(3, Math.round((statsRef.current.maxHp * (eff.value ?? 5)) / 100));
          }
        });
        if (dotTotal > 0) {
          addPopup(`-${formatCompact(dotTotal)} DOT`, 'hero', false, false, false, -14, 10);
          appendCombatLog(`DOT → Hero: -${formatCompact(dotTotal)}`, 'damage', 'debuff');
          applyHeroDamageWithShield(dotTotal, true);
        }
        const heroRegen = heroEffectsRef.current.find((e) => e.id === 'regen');
        if (heroRegen) {
          const healAmt = Math.max(5, Math.round((statsRef.current.maxHp * (heroRegen.value ?? 6)) / 100));
          setHeroHp((prev) => (prev > 0 ? Math.min(statsRef.current.maxHp, prev + healAmt) : 0));
          addPopup(`+${formatCompact(healAmt)}`, 'hero', false, true, false, 12, -16);
          appendCombatLog(`Hero +${formatCompact(healAmt)} HP (Regen)`, 'status', 'heal');
        }
      }

      // 3. Ultimate Cast Channel + Continuous Hero Auto-Attack Timer (SPD-scaled)
      if (ultChannelRef.current > 0) {
        ultChannelRef.current = Math.max(0, ultChannelRef.current - dtSec);
        setUltChannelSec(Number(ultChannelRef.current.toFixed(2)));
        if (ultChannelRef.current === 0) {
          const channeled = pendingUltSkillRef.current;
          pendingUltSkillRef.current = null;
          setIsUltimateCast(false);
          if (channeled) {
            executeSkillPayloadRef.current(channeled);
          }
        }
      } else {
        heroAttackTimerRef.current += dtSec;
        if (heroAttackTimerRef.current >= heroAttackIntervalRef.current) {
          heroAttackTimerRef.current = 0;
          executeAutoBasicAttackRef.current();
        }
        setHeroAttackTimerSec(Number(heroAttackTimerRef.current.toFixed(2)));

        // 4. Auto-Battle Skill & Ultimate Weaving
        if (autoBattleRef.current) {
          autoActionDelayRef.current = Math.max(0, autoActionDelayRef.current - dtSec);
          if (autoActionDelayRef.current <= 0) {
            const ultSkill = activeLoadoutRef.current.ult;
            const ultCd = cooldownsRef.current[ultSkill.id] ?? 0;
            if (lightChargeRef.current >= 100 && ultCd <= 0) {
              castSkillRef.current(ultSkill);
              autoActionDelayRef.current = 0.7;
            } else {
              const autoShieldCap = Math.round(
                statsRef.current.maxHp * getHeroShieldCapPct(ascendedClassRef.current)
              );
              const ready = activeLoadoutRef.current.elemSkills.find(
                (s) =>
                  (cooldownsRef.current[s.id] ?? 0) <= 0 &&
                  !isShieldSkillBlockedByCap(s, heroShieldRef.current, autoShieldCap)
              );
              if (ready) {
                castSkillRef.current(ready);
                autoActionDelayRef.current = 0.6;
              } else if (strikeCooldownRef.current <= 0) {
                handleBasicStrikeRef.current();
                autoActionDelayRef.current = 0.55;
              }
            }
          }
        }
      }

      // 5. Continuous Familiar Timer
      const famProf = familiarProfileRef.current;
      if (famProf) {
        familiarTimerRef.current += dtSec;
        if (familiarTimerRef.current >= famProf.cooldownSec) {
          familiarTimerRef.current = 0;
          performFamiliarAssistRef.current(famProf);
        }
        setFamiliarTimerSec(Number(familiarTimerRef.current.toFixed(2)));
      }

      // 6. Independent Enemy Timers, Cast Windups, DOTs & Boss Mechanics
      const strikeUids: string[] = [];
      const pendingCallouts: Array<{ name: string; color: string; skill: EnemySkillDef }> = [];

      const updatedEnemies = enemiesRef.current.map((unit) => {
        if (unit.hp <= 0) return unit;

        let nextEff = tickEffectsByDelta(unit.effects, dtSec);
        let nextHp = unit.hp;
        let nextStaggeredSec = unit.staggeredSec ?? 0;
        let nextStagger = unit.stagger ?? 0;
        let nextStaggeredTurns = unit.staggeredTurns ?? 0;

        if (nextStaggeredSec > 0) {
          nextStaggeredSec = Math.max(0, nextStaggeredSec - dtSec);
          nextStaggeredTurns = nextStaggeredSec > 0 ? Math.ceil(nextStaggeredSec / COMBAT_TURN_SEC) : 0;
          if (nextStaggeredSec === 0) {
            nextStagger = unit.maxStagger ?? 100;
          }
        }

        // Periodic enemy DOT / Regen every 1.6s
        let nextDotTimer = unit.dotTimerSec + dtSec;
        if (nextDotTimer >= 1.6) {
          nextDotTimer -= 1.6;
          const regenBuff = nextEff.find((e) => e.id === 'regen');
          if (regenBuff) {
            const healAmt = Math.max(5, Math.round((unit.maxHp * (regenBuff.value ?? 5)) / 100));
            nextHp = Math.min(unit.maxHp, nextHp + healAmt);
            addPopup(`+${formatCompact(healAmt)}`, 'enemy', false, true, false, 0, -10, unit.uid);
            appendCombatLog(`${shortUnitName(unit.name)} +${formatCompact(healAmt)} HP (Regen)`, 'status', 'debuff');
          }
          const dotDebuffs = nextEff.filter((e) => e.id === 'burn' || e.id === 'poison');
          if (dotDebuffs.length > 0 && nextHp > 1) {
            const isBossScale =
              unit.isBossUnit ||
              unit.tier === 'miniboss' ||
              unit.tier === 'boss' ||
              unit.tier === 'continent_boss' ||
              unit.tier === 'overlord';
            let dotAmt = 0;
            dotDebuffs.forEach((d) => {
              const rawDot = Math.max(4, Math.round((unit.maxHp * (d.value ?? 5)) / 100));
              const bossCap = Math.max(12, Math.round(statsRef.current.atk * 0.65));
              dotAmt += isBossScale ? Math.min(rawDot, bossCap) : rawDot;
            });
            nextHp = Math.max(1, nextHp - dotAmt);
            addPopup(`-${formatCompact(dotAmt)} BURN`, 'enemy', false, false, true, 0, -12, unit.uid);
            appendCombatLog(`Burn → ${shortUnitName(unit.name)}: ${formatCompact(dotAmt)}`, 'damage', 'damage');
            recordDamageDealt('procs', 'Burn / Poison', dotAmt, false);
          }
        }

        // Boss Unique Mechanics cadence (every 4.6s)
        let nextMechTimer = unit.mechanicTimerSec + dtSec;
        const mechId = unit.kit.uniqueMechanic?.id;
        if (mechId && nextMechTimer >= 4.6) {
          nextMechTimer -= 4.6;
          if (mechId === 'tidal_undertow') {
            setLightCharge((c) => Math.max(0, c - 10));
            addPopup('TIDAL UNDERTOW (-10% ✦)', 'hero', false, false, false, 0, -14);
            appendCombatLog(`${shortUnitName(unit.name)}: Tidal Undertow (-10% Light)`, 'status', 'debuff');
            if (nextHp < unit.maxHp * 0.6) {
              const heal = Math.max(8, Math.round(unit.maxHp * 0.04));
              nextHp = Math.min(unit.maxHp, nextHp + heal);
              addPopup(`+${formatCompact(heal)}`, 'enemy', false, true, false, 0, -14, unit.uid);
            }
          } else if (mechId === 'liturgical_choir' && (unit.maxArmor === 0 || unit.armor > 0)) {
            const heal = Math.max(6, Math.round(unit.maxHp * 0.03));
            nextHp = Math.min(unit.maxHp, nextHp + heal);
            addPopup('CHOIR HYMN', 'enemy', false, true, false, 0, -16, unit.uid);
          } else if (mechId === 'warlord_bastion' && unit.armor > 0) {
            nextEff = upsertEffect(nextEff, {
              id: 'thorns',
              name: 'Warlord Spikes',
              kind: 'buff',
              turns: 2,
              value: 10,
              color: '#F97316',
              desc: 'Reflects chip damage',
            });
            addPopup('WARLORD STANCE!', 'enemy', false, true, false, 0, -14, unit.uid);
            appendCombatLog(`${shortUnitName(unit.name)} gained Warlord Spikes`, 'status', 'debuff');
          } else if (mechId === 'abyssal_eclipse') {
            tryApplyHeroDebuff(
              {
                id: 'marked',
                name: 'Eclipse Mark',
                kind: 'debuff',
                turns: 2,
                value: 20,
                color: '#F43F5E',
                desc: '+20% damage taken',
              },
              'ECLIPSE MARK'
            );
          } else if (mechId === 'commanders_banner' && nextHp <= unit.maxHp * 0.5) {
            nextEff = upsertEffect(nextEff, {
              id: 'aegis',
              name: 'Banner Guard',
              turns: 2,
              kind: 'buff',
              value: 20,
              color: '#FBBF24',
              desc: '-20% damage taken',
            });
            addPopup('BANNER GUARD!', 'enemy', false, true, false, 0, -14, unit.uid);
            appendCombatLog(`${shortUnitName(unit.name)} gained Banner Guard`, 'status', 'debuff');
          } else if (mechId === 'split_mesa_cataclysm') {
            nextEff = upsertEffect(nextEff, {
              id: 'aegis',
              name: 'Split-Mesa Bastion',
              kind: 'buff',
              turns: 2,
              value: 22,
              color: '#F59E0B',
              desc: '-22% damage taken',
            });
            if (nextHp <= unit.maxHp * 0.55) {
              nextEff = upsertEffect(nextEff, {
                id: 'frenzy',
                name: 'Mesa Fury',
                kind: 'buff',
                turns: 2,
                value: 20,
                color: '#F97316',
                desc: '+20% ATK',
              });
            }
            tryApplyHeroDebuff(
              {
                id: 'armor_break',
                name: 'Tectonic Fracture',
                kind: 'debuff',
                turns: 2,
                value: 25,
                color: '#F59E0B',
                desc: '-25% DEF',
              },
              'TECTONIC FRACTURE'
            );
            addPopup('SPLIT-MESA BASTION!', 'enemy', false, true, false, 0, -14, unit.uid);
            appendCombatLog(`${shortUnitName(unit.name)} gained Split-Mesa Bastion`, 'status', 'debuff');
          } else if (mechId === 'tectonic_bulwark' && unit.armor > 0) {
            nextEff = upsertEffect(nextEff, {
              id: 'aegis',
              name: 'Tectonic Bulwark',
              kind: 'buff',
              turns: 2,
              value: 22,
              color: '#D97706',
              desc: '-22% damage taken',
            });
            nextEff = upsertEffect(nextEff, {
              id: 'thorns',
              name: 'Stone Spikes',
              kind: 'buff',
              turns: 2,
              value: 10,
              color: '#FB7185',
              desc: 'Reflects chip damage',
            });
            addPopup('TECTONIC BULWARK!', 'enemy', false, true, false, 0, -14, unit.uid);
            appendCombatLog(`${shortUnitName(unit.name)} gained Tectonic Bulwark`, 'status', 'debuff');
          } else if (mechId === 'void_fault' && nextHp <= unit.maxHp * 0.65) {
            setLightCharge((c) => Math.max(0, c - 10));
            addPopup('VOID FAULT (-10% ✦)', 'hero', false, false, false, 0, -14);
            appendCombatLog(`${shortUnitName(unit.name)}: Void Fault (-10% Light)`, 'status', 'debuff');
            tryApplyHeroDebuff({
              id: 'marked',
              name: 'Fault Mark',
              kind: 'debuff',
              turns: 2,
              value: 20,
              color: '#A855F7',
              desc: '+20% damage taken',
            });
          } else if (mechId === 'solar_crucible') {
            nextEff = upsertEffect(nextEff, {
              id: 'frenzy',
              name: 'Solar Crucible',
              kind: 'buff',
              turns: 2,
              value: 20,
              color: '#F97316',
              desc: '+20% ATK',
            });
            addPopup('SOLAR CRUCIBLE!', 'enemy', false, true, false, 0, -14, unit.uid);
            appendCombatLog(`${shortUnitName(unit.name)} gained Solar Crucible`, 'status', 'debuff');
            tryApplyHeroDebuff({
              id: 'burn',
              name: 'Crucible Burn',
              kind: 'debuff',
              turns: 2,
              value: 5,
              color: '#F97316',
              desc: '5% max HP burn per tick',
            });
          } else if (mechId === 'canyon_ambush') {
            tryApplyHeroDebuff(
              {
                id: 'marked',
                name: 'Ambush Mark',
                kind: 'debuff',
                turns: 2,
                value: 20,
                color: '#818CF8',
                desc: '+20% damage taken',
              },
              'AMBUSH MARK'
            );
            nextEff = upsertEffect(nextEff, {
              id: 'frenzy',
              name: 'Shadow Ambush',
              kind: 'buff',
              turns: 2,
              value: 15,
              color: '#6366F1',
              desc: '+15% ATK',
            });
          }
        }

        const frozen = nextEff.some((e) => e.id === 'frozen');
        const stunned = nextStaggeredSec > 0 || frozen;
        let nextAttackTimer = unit.attackTimerSec;
        let nextCastWindup = unit.castWindupSec;
        let nextCastWindupMax = unit.castWindupMaxSec;
        let nextAttackPhase = unit.attackPhase;
        let nextGlow = unit.attackGlowColor;

        if (!stunned) {
          if (nextCastWindup > 0) {
            nextCastWindup = Math.max(0, nextCastWindup - dtSec);
            if (nextCastWindup === 0) {
              strikeUids.push(unit.uid);
            }
          } else {
            nextAttackTimer += dtSec;
            if (nextAttackTimer >= unit.attackIntervalSec) {
              nextAttackTimer = unit.attackIntervalSec;
              const isSpecial = unit.intent.kind === 'heavy' || unit.intent.kind === 'skill';
              const windupDuration = isSpecial ? 1.15 : 0.35;
              const intentColor =
                unit.intent.kind === 'skill' && unit.intent.skill
                  ? unit.intent.skill.selfBuff?.color ?? unit.intent.skill.applyDebuff?.color ?? '#F43F5E'
                  : unit.intent.kind === 'heavy'
                  ? '#F97316'
                  : '#EF4444';
              nextCastWindup = windupDuration;
              nextCastWindupMax = windupDuration;
              nextAttackPhase = 'windup';
              nextGlow = intentColor;
              if (unit.intent.kind === 'skill' && unit.intent.skill) {
                pendingCallouts.push({
                  name: `${unit.name.split(',')[0]}: ${unit.intent.skill.name}`,
                  color: intentColor,
                  skill: unit.intent.skill,
                });
              }
            }
          }
        }

        return {
          ...unit,
          hp: nextHp,
          effects: nextEff,
          stagger: nextStagger,
          staggeredSec: nextStaggeredSec,
          staggeredTurns: nextStaggeredTurns,
          dotTimerSec: nextDotTimer,
          mechanicTimerSec: nextMechTimer,
          attackTimerSec: nextAttackTimer,
          castWindupSec: nextCastWindup,
          castWindupMaxSec: nextCastWindupMax,
          attackPhase: nextAttackPhase,
          attackGlowColor: nextGlow,
        };
      });

      enemiesRef.current = updatedEnemies;
      setEnemies(updatedEnemies);

      if (pendingCallouts.length > 0) {
        const callId = vfxCounter.current++;
        const firstCallout = pendingCallouts[0];
        setEnemyCallout({ id: callId, ...firstCallout });
        pendingCallouts.forEach((callout) => {
          appendCombatLog(callout.name, 'skill', 'debuff');
        });
        window.setTimeout(() => {
          setEnemyCallout((cur) => (cur?.id === callId ? null : cur));
        }, waitMs(860));
      }

      strikeUids.forEach((uid) => {
        resolveEnemyStrikeRef.current(uid);
      });
    }, 50);

    return () => window.clearInterval(timer);
  }, [
    addPopup,
    appendCombatLog,
    applyHeroDamageWithShield,
    battleSpeed,
    defeated,
    flushBattleAnalytics,
    inspectedBattleSkill,
    inspectingHero,
    inspectedUid,
    isPaused,
    isReclearOutOfEnergy,
    recordDamageDealt,
    stagePickerOpen,
    trialVictory,
    tryApplyHeroDebuff,
    ultCutIn,
    waitMs,
  ]);

  const handleRevive = () => {
    defeatReportedRef.current = false;
    setDefeatLossSummary(null);
    cooldownsRef.current = {};
    setCooldowns({});
    strikeCooldownRef.current = 0;
    setStrikeCooldownSec(0);
    guardRemainingRef.current = 0;
    setGuardRemainingSec(0);
    guardCooldownRef.current = 0;
    setGuardCooldownSec(0);
    heroAttackTimerRef.current = 0;
    setHeroAttackTimerSec(0);
    ultChannelRef.current = 0;
    pendingUltSkillRef.current = null;
    setUltChannelSec(0);
    heroDotTimerRef.current = 0;
    if (dungeonRoom) {
      roomRevivedRef.current = true;
      const plan = buildDungeonWaves(dungeonRoom);
      setEncounterPlan(plan);
      setWaveIdx(0);
      setHeroHp(effectiveStats.maxHp);
      heroShieldRef.current = 0;
      setHeroShield(0);
      heroShieldSecRef.current = 0;
      setHeroShieldSec(0);
      setDefeated(false);
      heroEffectsRef.current = [];
      setHeroEffects([]);
      spawnWave(activeStage, plan[0]);
      resetBattleAnalytics();
      appendCombatLog('Restored (-Score)', 'system', 'system', true);
      return;
    }
    const plan = buildEncounterQueue(activeStage, Boolean(trialStage && !trialStage.isStoryTrial));
    setEncounterPlan(plan);
    setWaveIdx(0);
    setHeroHp(effectiveStats.maxHp);
    heroShieldRef.current = 0;
    setHeroShield(0);
    heroShieldSecRef.current = 0;
    setHeroShieldSec(0);
    setDefeated(false);
    heroEffectsRef.current = [];
    setHeroEffects([]);
    familiarTimerRef.current = 0;
    setFamiliarTimerSec(0);
    setFamiliarAction('idle');
    spawnWave(activeStage, plan[0]);
    resetBattleAnalytics();
    appendCombatLog('Restored', 'system', 'system', true);
  };

  const allLogFiltersEnabled = logFilters.damage && logFilters.status && logFilters.skill;
  const enabledLogFilterKeys = COMBAT_LOG_FILTER_OPTIONS.filter((opt) => logFilters[opt.key]);
  const anyLogFilterEnabled = enabledLogFilterKeys.length > 0;
  const logFilterLabel = allLogFiltersEnabled
    ? 'All'
    : enabledLogFilterKeys.length === 0
    ? 'None'
    : enabledLogFilterKeys.length === 1
    ? enabledLogFilterKeys[0].shortLabel
    : `${enabledLogFilterKeys.length}/3`;

  const filteredCombatLog = useMemo(
    () =>
      combatLogEntries.filter((entry) =>
        entry.category === 'system' ? allLogFiltersEnabled : logFilters[entry.category]
      ),
    [allLogFiltersEnabled, combatLogEntries, logFilters]
  );
  const latestCombatLog = filteredCombatLog[0] ?? null;

  const heroHpPct = Math.max(0, Math.min(100, (heroHp / effectiveStats.maxHp) * 100));
  const isTurnReady = !defeated && !trialVictory && !isReclearOutOfEnergy;

  const previewRewards = useMemo(() => {
    if (dungeonRoom) return null;
    const cathedralDef = activeStage.cathedralFloor
      ? getCathedralFloorDef(activeStage.cathedralFloor)
      : null;
    const minesDef = activeStage.minesSubFloor
      ? getMinesSubFloorDef(activeStage.minesSubFloor)
      : null;
    const minesCount = (kind: ResourceKind) =>
      minesDef?.rewards.find((r) => r.kind === kind)?.count ?? 0;
    const isBossClear = Boolean(trialStage) || isFinalWave;
    const goldMult = trialStage ? 1.8 : isBossClear ? 1.55 : 0.95;
    const gold = cathedralDef
      ? cathedralDef.goldReward
      : minesDef
      ? activeStage.goldReward
      : Math.round(activeStage.goldReward * goldMult);
    const shards = cathedralDef
      ? cathedralDef.shardReward
      : minesDef
      ? activeStage.shardReward
      : isBossClear
      ? Math.max(1, Math.round(activeStage.shardReward * (trialStage ? 1.2 : 0.7)))
      : 1;
    const essence = cathedralDef
      ? cathedralDef.essenceReward
      : minesDef
      ? minesDef.isBossDepth
        ? 8 + Math.floor(minesDef.subFloor / 10)
        : 3 + Math.floor(minesDef.subFloor / 18)
      : 2 + Math.ceil(activeStage.id * 0.7);
    const ore = cathedralDef
      ? cathedralDef.oreReward
      : minesDef
      ? minesCount('ore')
      : isBossClear
      ? 1
      : 0;
    const refinedOre = cathedralDef
      ? cathedralDef.refinedOreReward
      : minesDef
      ? minesCount('refinedOre')
      : 0;
    const astralOre = cathedralDef
      ? cathedralDef.astralOreReward
      : minesDef
      ? minesCount('astralOre')
      : trialStage?.dungeonDifficulty === 'hard'
      ? 2
      : trialStage?.dungeonDifficulty === 'normal'
      ? 1
      : 0;
    const seals =
      activeStage.sealReward !== undefined
        ? activeStage.sealReward
        : cathedralDef
        ? cathedralDef.sealReward
        : minesDef
        ? minesDef.isBossDepth
          ? 1
          : 0
        : 0;
    const wood =
      (isBossClear ? activeStage.woodReward ?? 0 : 0) +
      (!trialStage && activeStage.id >= 18
        ? activeStage.wavePreset === 'city_end' || activeStage.isGeneralBoss
          ? 2
          : 1
        : 0);
    const stone = minesDef
      ? minesCount('stone')
      : (isBossClear ? activeStage.stoneReward ?? 0 : 0) +
        (!trialStage && activeStage.id >= 18
          ? activeStage.wavePreset === 'city_end' || activeStage.isGeneralBoss
            ? 2
            : 1
          : 0);
    const prologueCleared = isPrologueCleared(state);
    let spiritDew = 0;
    let soulFruit = 0;
    if (cathedralDef) {
      spiritDew = cathedralDef.spiritDewReward;
      soulFruit = cathedralDef.soulFruitReward;
    } else if (minesDef) {
      spiritDew = minesDef.isBossDepth ? 3 : 1;
      soulFruit = minesDef.isBossDepth ? 1 : 0;
    } else if (!trialStage && activeStage.id >= 18) {
      spiritDew = activeStage.wavePreset === 'city_end' || activeStage.isGeneralBoss ? 2 : 1;
      soulFruit = activeStage.wavePreset === 'city_end' || activeStage.isGeneralBoss ? 1 : 0;
    } else if (trialStage && prologueCleared) {
      const stageEnemyLv =
        activeStage.enemyLevel ?? inferEnemyLevelFromPower(activeStage.recommendedCp);
      if (trialStage.dungeonDifficulty === 'hard' || trialStage.dungeonDifficulty === 'insane') {
        spiritDew = 3;
        soulFruit = 1;
      } else if (trialStage.dungeonDifficulty === 'normal') {
        spiritDew = 2;
      } else if (activeStage.id >= 91 && activeStage.id <= 96) {
        spiritDew = stageEnemyLv >= 18 ? 2 : 1;
      } else if (activeStage.id >= 18) {
        spiritDew = 2;
      }
    }

    const items: Array<{ kind: ResourceKind; label: string; title: string }> = [
      { kind: 'gold', label: formatCompact(gold), title: 'Gold reward' },
    ];
    if (shards > 0) items.push({ kind: 'starShards', label: `${shards}`, title: 'Star Shards' });
    if (essence > 0) items.push({ kind: 'skillEssence', label: `${essence}`, title: 'Skill Essence' });
    if (seals > 0) items.push({ kind: 'prayerSeals', label: `${seals}`, title: 'Prayer Seals' });
    if (ore > 0) items.push({ kind: 'ore', label: `${ore}`, title: 'Iron Ore' });
    if (refinedOre > 0) items.push({ kind: 'refinedOre', label: `${refinedOre}`, title: 'Refined Ore' });
    if (astralOre > 0) items.push({ kind: 'astralOre', label: `${astralOre}`, title: 'Astral Ore' });
    if (wood > 0) items.push({ kind: 'wood', label: `${wood}`, title: 'Timber Wood' });
    if (stone > 0) items.push({ kind: 'stone', label: `${stone}`, title: 'Quarry Stone' });
    if (spiritDew > 0) items.push({ kind: 'spiritDew', label: `${spiritDew}`, title: 'Spirit Dew' });
    if (soulFruit > 0) items.push({ kind: 'soulFruit', label: `${soulFruit}`, title: 'Soul Fruit' });
    if (minesDef) {
      const minesCrystals = minesCount('rerollCrystal');
      if (minesCrystals > 0) {
        items.push({ kind: 'rerollCrystal', label: `${minesCrystals}`, title: 'Reroll Crystal' });
      }
      if (minesDef.isBossDepth && minesDef.subFloor >= 35) {
        items.push({
          kind: 'lockstone',
          label: `${minesDef.subFloor >= 75 ? 2 : 1}`,
          title: 'Aether Lockstone',
        });
      }
    }
    if (!trialStage && activeStage.id >= 18) {
      const promoKind: ResourceKind =
        activeStage.id >= 30 ? 'abyssalPearl' : activeStage.id >= 24 ? 'coralAmber' : 'seaGlass';
      items.push({ kind: promoKind, label: '1', title: 'Pelagos Promotion Drop' });
    }
    const ingKind = resolveStagePotionIngredientKey({
      stageId: activeStage.id,
      locationId: activeStage.locationId,
      biome: activeStage.biome,
      cathedralFloor: activeStage.cathedralFloor,
      dungeonDifficulty: trialStage?.dungeonDifficulty,
      enemyLevel: activeStage.enemyLevel ?? inferEnemyLevelFromPower(activeStage.recommendedCp),
      recommendedCp: activeStage.recommendedCp,
    });
    const ingCount =
      trialStage?.dungeonDifficulty === 'hard'
        ? 3
        : trialStage?.dungeonDifficulty === 'normal'
        ? 2
        : activeStage.cathedralFloor && activeStage.cathedralFloor >= 40
        ? 2
        : 1;
    items.push({
      kind: ingKind,
      label: `${ingCount}`,
      title: `${CONTINENT_POTION_INGREDIENTS[ingKind].name} (Potion Ingredient)`,
    });

    const hasGear = Boolean(
      cathedralDef ||
        trialStage?.legendaryDropChance !== undefined ||
        trialStage ||
        isBossClear
    );
    const crestCount =
      trialStage?.dungeonDifficulty === 'hard'
        ? 2
        : trialStage?.dungeonDifficulty === 'normal'
        ? 1
        : 0;

    return { items: items.slice(0, 9), hasGear, crestCount };
  }, [activeStage, dungeonRoom, isFinalWave, state, trialStage]);

  const leadIntent = leadAttacker?.intent ?? { kind: 'strike' as const };
  const leadWeaknesses = useMemo(
    () => getElementWeaknesses(leadAttacker?.element, leadAttacker?.shieldElement),
    [leadAttacker?.element, leadAttacker?.shieldElement]
  );
  const intentText =
    leadIntent.kind === 'skill' && leadIntent.skill
      ? `${leadIntent.skill.name}${
          leadIntent.skill.applyDebuff
            ? ` (${leadIntent.skill.applyDebuff.name})`
            : leadIntent.skill.selfBuff
            ? ` (${leadIntent.skill.selfBuff.name})`
            : ''
        }`
      : leadIntent.kind === 'heavy'
      ? 'Heavy Strike'
      : 'Strike';

  // Split alive enemies into staggered Turn-Based rows:
  // Max 2 Front Line (Boss / Mini-Boss / Siege / Beast priority) & Max 3 Back Line
  const sortedAliveEnemies = useMemo(
    () => [...aliveEnemies].sort((a, b) => getUnitFrontPriority(b) - getUnitFrontPriority(a)),
    [aliveEnemies]
  );
  const frontLimit =
    sortedAliveEnemies.length <= 2
      ? sortedAliveEnemies.length
      : sortedAliveEnemies.length === 3
      ? 1
      : 2;
  const frontRowEnemies = sortedAliveEnemies.slice(0, frontLimit);
  const backRowEnemies = sortedAliveEnemies.slice(frontLimit, frontLimit + 3);

  const [stagePickerAct, setStagePickerAct] = useState<'prologue' | 'act1' | 'act2'>(() =>
    activeStage.continentId === 'earth'
      ? 'act2'
      : activeStage.id >= 18
      ? 'act1'
      : 'prologue'
  );
  useEffect(() => {
    setStagePickerAct(
      activeStage.continentId === 'earth'
        ? 'act2'
        : activeStage.id >= 18
        ? 'act1'
        : 'prologue'
    );
  }, [activeStage.id, activeStage.continentId]);

  const storyChapters = useMemo(() => {
    const groups: Array<{
      chapterTitle: string;
      actLabel: string;
      actKey: 'prologue' | 'act1' | 'act2';
      name: string;
      stages: StageDef[];
    }> = [];
    STAGES.forEach((st) => {
      const title = st.chapterTitle ?? st.code;
      const actKey: 'prologue' | 'act1' | 'act2' =
        st.continentId === 'earth' ? 'act2' : st.id >= 18 ? 'act1' : 'prologue';
      const existing = groups.find((g) => g.chapterTitle === title);
      if (existing) {
        existing.stages.push(st);
      } else {
        groups.push({
          chapterTitle: title,
          actLabel: st.actLabel ?? 'Pelagos',
          actKey,
          name: st.name,
          stages: [st],
        });
      }
    });
    return groups;
  }, []);

  const inspectedEnemyData: InspectableBattleEnemy | null = useMemo(() => {
    if (!inspectedUid) return null;
    const unit = enemies.find((u) => u.uid === inspectedUid);
    if (!unit) return null;
    return {
      uid: unit.uid,
      name: unit.name,
      tier: unit.tier,
      archetype: unit.archetype,
      element: unit.element,
      level: unit.level,
      maxHp: unit.maxHp,
      hp: unit.hp,
      atk: unit.atk,
      def: unit.def,
      maxArmor: unit.maxArmor,
      armor: unit.armor,
      shieldElement: unit.shieldElement,
      maxShield: unit.maxShield,
      shield: unit.shield,
      shieldReductionPct: unit.shieldReductionPct,
      effects: unit.effects,
      kit: unit.kit,
      isBossUnit: unit.isBossUnit,
    };
  }, [enemies, inspectedUid]);

  const renderTurnUnitCard = (unit: BattleEnemyUnit) => {
    const isFocused = focusedEnemy?.uid === unit.uid;
    const hpPct = Math.max(0, Math.min(100, (unit.hp / unit.maxHp) * 100));
    const armorPct = unit.maxArmor > 0 ? Math.max(0, Math.min(100, (unit.armor / unit.maxArmor) * 100)) : 0;
    const shieldPct = unit.maxShield > 0 ? Math.max(0, Math.min(100, (unit.shield / unit.maxShield) * 100)) : 0;
    const count = aliveEnemies.length;
    const spriteSize =
      count === 1
        ? unit.isBossUnit
          ? 122
          : 102
        : count <= 3
        ? unit.isBossUnit
          ? 80
          : 64
        : count === 4
        ? unit.isBossUnit
          ? 68
          : 54
        : unit.isBossUnit
        ? 64
        : 48;

    return (
      <div key={unit.uid} className="relative flex flex-col items-center group">
        {/* Per-unit Damage Popups */}
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 pointer-events-none z-30 flex flex-col items-center">
          {popups
            .filter((p) => p.side === 'enemy' && p.targetUid === unit.uid)
            .map((p) => (
              <div
                key={p.id}
                style={{ transform: `translate(${p.xOffset}px, ${p.yOffset}px)` }}
              >
                <span
                  className={`animate-damage-pop pixel-dmg-text font-pixel block font-extrabold whitespace-nowrap ${
                    p.kind === 'stagger'
                      ? 'text-amber-200 text-base sm:text-lg tracking-wider'
                      : p.kind === 'combo'
                      ? 'text-fuchsia-300 text-xs sm:text-sm tracking-wide'
                      : p.kind === 'skill'
                      ? 'text-violet-300 text-xs sm:text-sm'
                      : p.kind === 'parry'
                      ? 'text-sky-300 text-xs sm:text-sm'
                      : p.isCrit
                      ? 'text-amber-300 text-base sm:text-lg'
                      : p.isWeak
                      ? 'text-cyan-300 text-xs sm:text-sm'
                      : 'text-white text-xs sm:text-sm'
                  }`}
                >
                  {p.text}
                </span>
              </div>
            ))}
        </div>

        {/* Slash VFX on hit */}
        {unit.slashColor && !activeVfx && (
          <div className="absolute inset-0 m-auto flex items-center justify-center pointer-events-none z-20">
            <PixelSlashArc
              color={unit.slashColor}
              size={Math.round(spriteSize * 0.9)}
            />
          </div>
        )}

        {/* Focus Reticle + Quick Inspect Button */}
        {isFocused && aliveEnemies.length > 1 && (
          <span
            aria-hidden="true"
            className="absolute -top-2 right-5 z-20 text-amber-300 drop-shadow pointer-events-none"
          >
            <Crosshair className="w-3.5 h-3.5" />
          </span>
        )}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setFocusedUid(unit.uid);
            setInspectedUid(unit.uid);
          }}
          title={`Inspect ${unit.name}`}
          aria-label={`Inspect ${unit.name}`}
          className="absolute -top-2 right-0 z-25 w-5 h-5 rounded-md bg-[#0B0E14]/90 border border-slate-600 hover:border-amber-300 text-slate-200 hover:text-amber-300 flex items-center justify-center"
        >
          <Eye className="w-3 h-3" />
        </button>

        {/* Main Enemy Click Target (Targets first; clicking focused or sole enemy opens Inspector) */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (isFocused || aliveEnemies.length <= 1) {
              setFocusedUid(unit.uid);
              setInspectedUid(unit.uid);
            } else {
              setFocusedUid(unit.uid);
            }
          }}
          className={`flex flex-col items-center focus-visible:outline-none transition-transform ${
            isFocused ? 'scale-[1.04]' : 'opacity-90 hover:opacity-100'
          }`}
          title={`Click to ${isFocused || aliveEnemies.length <= 1 ? 'inspect' : 'target'} ${unit.name}`}
        >
          {/* Per-Unit Tier & General Badge */}
          {(unit.tier !== 'regular' || unit.isGeneralBoss) && (
            <div className="mb-0.5 flex items-center justify-center gap-1 pointer-events-none">
              <EnemyTierTag tier={unit.tier} compact />
              {unit.isGeneralBoss && (
                <span className="px-1 py-0.5 rounded bg-rose-950/90 border border-rose-500/60 text-rose-200 text-[8px] font-extrabold font-pixel leading-none">
                  GENERAL
                </span>
              )}
            </div>
          )}

          <div className="relative inline-flex items-center justify-center">
            {(() => {
              const merc = unit.mercenaryId ? getMercenaryById(unit.mercenaryId) : undefined;
              if (merc) {
                const isMounted = merc.troopClass === 'cavalry' || merc.weaponStyle === 'halberd';
                return (
                  <MercenarySprite
                    merc={merc}
                    discovered
                    facingLeft
                    isHit={unit.isHit}
                    hitColor={unit.slashColor}
                    attackPhase={unit.attackPhase}
                    attackGlowColor={unit.attackGlowColor}
                    size={Math.round(spriteSize * (isMounted ? 1.18 : 1.05))}
                  />
                );
              }
              return (
                <MonsterSprite
                  biome={activeStage.biome}
                  isBoss={unit.isBossUnit || unit.tier !== 'regular'}
                  tier={unit.tier}
                  archetype={unit.archetype}
                  element={unit.element}
                  isHit={unit.isHit}
                  hitColor={unit.slashColor}
                  attackPhase={unit.attackPhase}
                  attackGlowColor={unit.attackGlowColor}
                  size={spriteSize}
                />
              );
            })()}

            {/* Target-Bound Pixel Status Overlays Directly on Enemy */}
            {unit.effects.some((e) => e.id === 'frozen') && (
              <svg
                width={spriteSize}
                height={spriteSize}
                viewBox="0 0 32 32"
                shapeRendering="crispEdges"
                className="pixelated absolute inset-0 m-auto pointer-events-none z-15 animate-pulse"
                style={{ filter: 'drop-shadow(0 0 6px #38BDF8)' }}
              >
                {/* Translucent Pixel Ice Crystal Encasing Enemy */}
                <rect x="7" y="4" width="18" height="24" fill="#38BDF8" opacity="0.28" />
                <rect x="9" y="2" width="14" height="4" fill="#BAE6FD" opacity="0.65" />
                <rect x="5" y="10" width="3" height="14" fill="#7DD3FC" opacity="0.72" />
                <rect x="24" y="10" width="3" height="14" fill="#7DD3FC" opacity="0.72" />
                <rect x="5" y="25" width="22" height="4" fill="#E0F2FE" opacity="0.82" />
                <rect x="11" y="7" width="2" height="6" fill="#FFFFFF" opacity="0.85" />
                <rect x="19" y="14" width="2" height="5" fill="#FFFFFF" opacity="0.8" />
                <rect x="8" y="4" width="16" height="1" fill="#E0F2FE" />
                <rect x="7" y="5" width="1" height="20" fill="#BAE6FD" />
                <rect x="24" y="5" width="1" height="20" fill="#BAE6FD" />
              </svg>
            )}

            {unit.effects.some((e) => e.id === 'chained') && (
              <svg
                width={spriteSize}
                height={spriteSize}
                viewBox="0 0 32 32"
                shapeRendering="crispEdges"
                className="pixelated absolute inset-0 m-auto pointer-events-none z-15"
                style={{ filter: 'drop-shadow(0 0 4px #F59E0B)' }}
              >
                {/* Pixel Iron Chains Draped Across Enemy & Ground Stakes */}
                <rect x="2" y="24" width="4" height="6" fill="#475569" />
                <rect x="26" y="24" width="4" height="6" fill="#475569" />
                {[
                  [5, 22],
                  [8, 19],
                  [11, 16],
                  [14, 13],
                  [18, 13],
                  [21, 16],
                  [24, 19],
                  [6, 13],
                  [9, 15],
                  [12, 17],
                  [15, 19],
                  [18, 21],
                  [21, 22],
                  [24, 24],
                ].map(([cx, cy], idx) => (
                  <g key={idx}>
                    <rect x={cx} y={cy} width="3" height="3" fill="#0B0E14" />
                    <rect x={cx} y={cy} width="2" height="2" fill={idx % 2 === 0 ? '#E2E8F0' : '#94A3B8'} />
                  </g>
                ))}
                {/* Center Glowing Shackle Lock */}
                <rect x="13" y="15" width="6" height="5" fill="#0B0E14" />
                <rect x="14" y="16" width="4" height="3" fill="#F59E0B" />
                <rect x="15" y="17" width="2" height="1" fill="#FEF08A" />
              </svg>
            )}

            {unit.effects.some((e) => e.id === 'burn') && (
              <svg
                width={spriteSize}
                height={spriteSize}
                viewBox="0 0 32 32"
                shapeRendering="crispEdges"
                className="pixelated absolute inset-0 m-auto pointer-events-none z-14 animate-pulse"
              >
                <rect x="5" y="23" width="4" height="6" fill="#F97316" opacity="0.85" />
                <rect x="6" y="24" width="2" height="4" fill="#FDE047" />
                <rect x="23" y="22" width="4" height="7" fill="#EA580C" opacity="0.85" />
                <rect x="24" y="24" width="2" height="4" fill="#FEF08A" />
                <rect x="13" y="5" width="3" height="4" fill="#FB923C" opacity="0.75" />
              </svg>
            )}

            {unit.effects.some((e) => e.id === 'poison') && (
              <svg
                width={spriteSize}
                height={spriteSize}
                viewBox="0 0 32 32"
                shapeRendering="crispEdges"
                className="pixelated absolute inset-0 m-auto pointer-events-none z-14 animate-pulse"
              >
                <rect x="6" y="8" width="3" height="3" fill="#84CC16" />
                <rect x="23" y="12" width="3" height="3" fill="#A3E635" />
                <rect x="10" y="24" width="4" height="4" fill="#65A30D" opacity="0.85" />
                <rect x="11" y="25" width="2" height="2" fill="#ECFCCB" />
              </svg>
            )}

            {unit.effects.some((e) => e.id === 'armor_break') && (
              <svg
                width={spriteSize}
                height={spriteSize}
                viewBox="0 0 32 32"
                shapeRendering="crispEdges"
                className="pixelated absolute inset-0 m-auto pointer-events-none z-14"
              >
                <rect x="15" y="9" width="2" height="4" fill="#FEF08A" />
                <rect x="13" y="13" width="2" height="4" fill="#F59E0B" />
                <rect x="15" y="17" width="2" height="4" fill="#FEF08A" />
              </svg>
            )}

            {unit.effects.some((e) => e.id === 'marked') && (
              <svg
                width={spriteSize}
                height={spriteSize}
                viewBox="0 0 32 32"
                shapeRendering="crispEdges"
                className="pixelated absolute inset-0 m-auto pointer-events-none z-14"
              >
                <rect x="4" y="4" width="5" height="2" fill="#F43F5E" />
                <rect x="4" y="4" width="2" height="5" fill="#F43F5E" />
                <rect x="23" y="4" width="5" height="2" fill="#F43F5E" />
                <rect x="26" y="4" width="2" height="5" fill="#F43F5E" />
                <rect x="4" y="26" width="5" height="2" fill="#F43F5E" />
                <rect x="4" y="23" width="2" height="5" fill="#F43F5E" />
                <rect x="23" y="26" width="5" height="2" fill="#F43F5E" />
                <rect x="26" y="23" width="2" height="5" fill="#F43F5E" />
              </svg>
            )}
          </div>

          <div className={count >= 4 ? 'w-20 sm:w-24 mt-0.5' : count >= 2 ? 'w-24 sm:w-28 mt-0.5' : 'w-40 mt-1'}>
            <div className="flex items-center text-[9px] sm:text-[10px] font-bold text-slate-100 font-mono-num drop-shadow">
              <span className="truncate">{unit.name.split(',')[0]}</span>
            </div>

            {/* Elemental Shield Bar */}
            {unit.shield > 0 && (
              <div
                className="h-1.5 rounded-xs bg-[#0B0E14] border border-cyan-500/70 p-[1px] overflow-hidden mb-0.5"
                title={`${unit.shieldElement} Shield (${unit.shield}/${unit.maxShield})`}
              >
                <div
                  className="h-full bg-cyan-400 transition-all duration-200"
                  style={{ width: `${shieldPct}%` }}
                />
              </div>
            )}

            {/* Steel Armor Bar */}
            {unit.armor > 0 && (
              <div
                className="h-1.5 rounded-xs bg-[#0B0E14] border border-slate-400/70 p-[1px] overflow-hidden mb-0.5"
                title={`Steel Armor (${unit.armor}/${unit.maxArmor})`}
              >
                <div
                  className="h-full bg-slate-300 transition-all duration-200"
                  style={{ width: `${armorPct}%` }}
                />
              </div>
            )}

            {/* HP Bar */}
            <div
              className={`h-2 rounded-xs bg-[#0B0E14] border p-[1px] overflow-hidden ${
                isFocused ? 'border-amber-400' : 'border-slate-700'
              }`}
            >
              <div
                className={`h-full transition-all duration-200 ${
                  unit.tier === 'overlord'
                    ? 'bg-fuchsia-500'
                    : unit.tier === 'boss' || unit.tier === 'continent_boss'
                    ? 'bg-orange-500'
                    : unit.tier === 'miniboss'
                    ? 'bg-amber-400'
                    : unit.tier === 'elite'
                    ? 'bg-emerald-400'
                    : 'bg-rose-500'
                }`}
                style={{ width: `${hpPct}%` }}
              />
            </div>

            {/* Per-Enemy Attack / Cast Windup Timer Bar */}
            {(() => {
              const isFrozen = unit.effects.some((e) => e.id === 'frozen');
              const isStunned = (unit.staggeredSec ?? 0) > 0 || (unit.staggeredTurns ?? 0) > 0 || isFrozen;
              const isWindingUp = unit.castWindupSec > 0;
              const isTelegraphed = isWindingUp && (unit.intent.kind === 'heavy' || unit.intent.kind === 'skill');
              const barPct = isWindingUp
                ? unit.castWindupMaxSec > 0
                  ? Math.max(0, Math.min(100, ((unit.castWindupMaxSec - unit.castWindupSec) / unit.castWindupMaxSec) * 100))
                  : 100
                : unit.attackIntervalSec > 0
                ? Math.max(0, Math.min(100, (unit.attackTimerSec / unit.attackIntervalSec) * 100))
                : 0;
              const secLeft = isWindingUp
                ? unit.castWindupSec
                : Math.max(0, unit.attackIntervalSec - unit.attackTimerSec);

              return (
                <div className="mt-0.5">
                  <div className="flex items-center gap-1" title={isWindingUp ? 'Enemy attack windup' : 'Enemy attack timer'}>
                    <div
                      className={`flex-1 h-1 rounded-xs bg-[#0B0E14] border overflow-hidden ${
                        isTelegraphed
                          ? 'border-amber-400'
                          : isWindingUp
                          ? 'border-rose-400/80'
                          : isStunned
                          ? 'border-cyan-400/70'
                          : 'border-slate-700'
                      }`}
                    >
                      <div
                        className={`h-full transition-all duration-75 ${
                          isStunned
                            ? 'bg-cyan-400/60'
                            : isTelegraphed
                            ? 'bg-amber-400 animate-pulse'
                            : isWindingUp
                            ? 'bg-rose-400'
                            : 'bg-amber-300/75'
                        }`}
                        style={{ width: `${barPct}%` }}
                      />
                    </div>
                    <span
                      className={`text-[7px] font-mono-num font-bold leading-none ${
                        isStunned
                          ? 'text-cyan-300'
                          : isTelegraphed
                          ? 'text-amber-300'
                          : isWindingUp
                          ? 'text-rose-300'
                          : 'text-slate-400'
                      }`}
                    >
                      {isStunned ? 'STUN' : `${secLeft.toFixed(1)}s`}
                    </span>
                  </div>
                  {isTelegraphed && (
                    <div className="mt-0.5 text-center text-[8px] font-pixel font-extrabold text-amber-300 tracking-wider animate-pulse">
                      ⚠ PARRY ({unit.castWindupSec.toFixed(1)}s)
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Sleek Boss Stagger Gauge */}
            {(unit.maxStagger ?? 0) > 0 && (
              <div className="mt-0.5 flex items-center gap-1" title="Elemental Break Stagger Gauge">
                <div className="flex-1 h-1 rounded-xs bg-[#0B0E14] border border-amber-500/50 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-200 ${
                      (unit.staggeredSec ?? 0) > 0 || (unit.staggeredTurns ?? 0) > 0
                        ? 'bg-cyan-300 animate-pulse'
                        : 'bg-amber-400'
                    }`}
                    style={{
                      width: `${Math.max(
                        0,
                        Math.min(100, ((unit.stagger ?? 0) / (unit.maxStagger || 100)) * 100)
                      )}%`,
                    }}
                  />
                </div>
                {(unit.staggeredSec ?? 0) > 0 || (unit.staggeredTurns ?? 0) > 0 ? (
                  <span className="text-[7px] font-pixel text-cyan-300 font-bold">
                    BRK {(unit.staggeredSec ?? 0) > 0 ? `${unit.staggeredSec?.toFixed(1)}s` : ''}
                  </span>
                ) : (
                  <span className="flex items-center gap-0.5">
                    {(unit.weaknesses ?? []).slice(0, 2).map((w) => (
                      <span
                        key={w}
                        className="text-[7px] font-pixel font-bold px-0.5 rounded bg-[#0B0E14]/90 border"
                        style={{
                          color: BREAK_TYPE_META[w].color,
                          borderColor: `${BREAK_TYPE_META[w].color}88`,
                        }}
                      >
                        {BREAK_TYPE_META[w].short}
                      </span>
                    ))}
                  </span>
                )}
              </div>
            )}

            {/* Compact Elemental Status Badges */}
            {(unit.elemStatuses?.length ?? 0) > 0 && (
              <div className="mt-0.5 flex flex-wrap justify-end gap-0.5">
                {unit.elemStatuses?.map((st) => (
                  <span
                    key={st.id}
                    className="px-1 py-0 rounded text-[7px] font-pixel font-bold border"
                    style={{
                      color: st.color,
                      borderColor: `${st.color}88`,
                      backgroundColor: '#0B0E14DD',
                    }}
                  >
                    {st.label}
                  </span>
                ))}
              </div>
            )}

            {unit.effects.length > 0 && (
              <div className="mt-0.5 flex flex-wrap justify-end gap-0.5">
                {unit.effects.map((ef) => {
                  const durLabel =
                    ef.remainingSec !== undefined ? `${ef.remainingSec.toFixed(1)}s` : `${ef.turns}T`;
                  return (
                    <span
                      key={ef.id}
                      title={`${ef.name} (${durLabel}) · ${ef.desc}`}
                      className="inline-flex items-center gap-0.5 px-1 py-0.5 rounded bg-[#0B0E14]/90 border text-[8px] font-bold font-mono-num"
                      style={{ borderColor: ef.color, color: ef.color }}
                    >
                      <CombatEffectLogo effectId={ef.id} color={ef.color} size={11} framed={false} />
                      <span>
                        {ef.name} {durLabel}
                      </span>
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        </button>
      </div>
    );
  };

  return (
    <div className="h-full min-h-0 flex flex-col bg-[#1B202C] rounded-2xl border-2 border-[#0B0E14] pixel-panel overflow-y-auto overflow-x-hidden">
      {/* Header Bar with Continent & Location + Combat Mode Switch */}
      <div className="flex items-center justify-between gap-2 px-3 py-1.5 bg-[#10141C] border-b border-slate-800 text-white flex-wrap shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          {dungeonRoom ? (
            <button
              type="button"
              onClick={dungeonRoom.onRetreat}
              className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold whitespace-nowrap"
            >
              Map
            </button>
          ) : trialStage ? (
            <button
              type="button"
              onClick={onExitTrial}
              className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold whitespace-nowrap"
            >
              Exit
            </button>
          ) : (
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={state.currentStage <= 1}
                onClick={() => onSelectStage(state.currentStage - 1)}
                className="w-7 h-7 rounded-lg bg-[#1D2330] border border-slate-700 hover:border-slate-500 disabled:opacity-35 flex items-center justify-center"
                aria-label="Previous stage"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={
                  state.currentStage >=
                  Math.min(
                    state.highestStage,
                    hasTerravoraUnlocked(state) ? STAGES.length : 56
                  )
                }
                onClick={() => onSelectStage(state.currentStage + 1)}
                className="w-7 h-7 rounded-lg bg-[#1D2330] border border-slate-700 hover:border-slate-500 disabled:opacity-35 flex items-center justify-center"
                aria-label="Next stage"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="relative min-w-0">
            {dungeonRoom ? (
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-bold truncate font-pixel text-cyan-200">
                  {dungeonRoom.roomLabel}
                </div>
                <div className="text-[10px] text-slate-400 font-mono-num truncate">
                  Wave {waveIdx + 1}/{totalWaves} · {activeWave.eventTag}
                </div>
              </div>
            ) : trialStage ? (
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs sm:text-sm font-bold truncate font-pixel text-white">
                    {trialStage.code} · {trialStage.name}
                  </span>
                  {trialStage.isMercenaryAmbush && (
                    <span className="px-1.5 py-0.5 rounded bg-rose-600/90 border border-rose-300 text-[9px] font-extrabold font-pixel text-white shrink-0">
                      AMBUSH!
                    </span>
                  )}
                </div>
                <div className="text-[10px] text-slate-400 font-mono-num truncate">
                  {totalWaves > 1
                    ? `Wave ${waveIdx + 1}/${totalWaves} · ${trialStage.bossName}`
                    : trialStage.bossName}
                </div>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setStagePickerOpen((prev) => !prev)}
                  className="text-left group flex items-center gap-1.5 min-w-0 focus-visible:outline-none"
                  title="Select chapter or level"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1 text-xs sm:text-sm font-bold truncate font-pixel text-white group-hover:text-amber-200 transition-colors">
                      <span className="truncate">
                        {activeStage.code} - {activeStage.name}
                      </span>
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono-num truncate">
                      {activeStage.chapterTitle ?? sceneInfo.locationLabel} · Wave {waveIdx + 1}/{totalWaves}
                      {activeWave.isChaosIntrusion ? ` · ${activeWave.eventTag}` : ''}
                    </div>
                  </div>
                </button>

                {stagePickerOpen && (
                  <div className="absolute left-0 top-full mt-2 z-40 w-[min(90vw,375px)] max-h-[60dvh] overflow-y-auto rounded-xl bg-[#111622] border-2 border-slate-700 shadow-2xl p-2.5 space-y-2.5">
                    <div className="sticky top-0 z-10 bg-[#111622] pb-2 border-b border-slate-800 flex items-center gap-1">
                      {(
                        [
                          { id: 'prologue', label: 'Prologue' },
                          { id: 'act1', label: 'Act I · Pelagos' },
                          { id: 'act2', label: 'Act II · Terravora' },
                        ] as const
                      ).map((tab) => {
                        const lockedTab = tab.id === 'act2' && !hasTerravoraUnlocked(state);
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            disabled={lockedTab}
                            onClick={() => setStagePickerAct(tab.id)}
                            className={`flex-1 px-2 py-1 rounded text-[10px] font-bold font-pixel whitespace-nowrap transition-colors ${
                              stagePickerAct === tab.id
                                ? tab.id === 'act2'
                                  ? 'bg-amber-400 text-[#0B0E14]'
                                  : 'bg-sky-400 text-[#0B0E14]'
                                : lockedTab
                                ? 'bg-[#0B0E14] text-slate-600 cursor-not-allowed'
                                : 'bg-[#171C28] text-slate-300 hover:bg-slate-800'
                            }`}
                          >
                            {tab.label}{lockedTab ? ' 🔒' : ''}
                          </button>
                        );
                      })}
                    </div>
                    {storyChapters
                      .filter((ch) => ch.actKey === stagePickerAct)
                      .map((ch) => {
                        const isCurrentChapter = ch.stages.some((s) => s.id === activeStage.id);
                        const firstLv = ch.stages[0]?.enemyLevel ?? 1;
                        const lastStage = ch.stages[ch.stages.length - 1];
                        const lastLv = lastStage?.enemyLevel ?? firstLv;
                        const chapterPower = lastStage?.recommendedCp ?? 250;
                        return (
                          <div
                            key={ch.chapterTitle}
                            className={`rounded-lg p-2 border ${
                              isCurrentChapter
                                ? 'bg-[#1D2537] border-amber-400/60'
                                : 'bg-[#171C28] border-slate-800'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2 mb-1.5">
                              <span className="text-[10px] font-bold text-amber-200 font-pixel flex items-center gap-1.5 flex-wrap">
                                <span>{ch.chapterTitle}</span>
                                <span
                                  className={`font-mono-num text-[9px] px-1 py-0.5 rounded border ${getLevelReadinessClass(
                                    state.level,
                                    lastLv
                                  )}`}
                                >
                                  {firstLv === lastLv ? `Lv.${firstLv}` : `Lv.${firstLv}–${lastLv}`}
                                </span>
                              </span>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <PowerBadge
                                  power={chapterPower}
                                  heroPower={effectiveStats.combatPower}
                                  iconSize={11}
                                  className="text-[10px]"
                                  label="Recommended Power"
                                />
                                <span className="text-[10px] text-slate-400 truncate max-w-[90px]">
                                  {ch.name}
                                </span>
                              </div>
                            </div>
                            <div className="flex flex-wrap gap-1">
                              {ch.stages.map((st) => {
                                const unlocked =
                                  st.id <= state.highestStage &&
                                  (st.continentId !== 'earth' || hasTerravoraUnlocked(state));
                                const isCurrent = st.id === activeStage.id;
                                return (
                                  <button
                                    key={st.id}
                                    type="button"
                                    disabled={!unlocked}
                                    onClick={() => {
                                      onSelectStage(st.id);
                                      setStagePickerOpen(false);
                                    }}
                                    className={`px-2 py-1 rounded text-[10px] font-mono-num font-bold transition-colors ${
                                      isCurrent
                                        ? 'bg-amber-400 text-[#0B0E14]'
                                        : unlocked
                                        ? 'bg-[#252D40] text-slate-100 hover:bg-sky-600'
                                        : 'bg-[#0F131C] text-slate-600 cursor-not-allowed'
                                    }`}
                                  >
                                    {st.code}
                                    {!unlocked && st.levelInChapter === 1 ? ' 🔒' : ''}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Speed, Auto & Advance */}
        <div className="flex items-center gap-1.5 shrink-0">
          <span
            title={
              isStoryReclearStage
                ? `Energy: ${state.energy}/300 · Reclearing cleared story stages costs 1⚡ per clear (+1⚡ every 5m)`
                : `Energy: ${state.energy}/300 · 1⚡ to reclear cleared story stages (new stages are free) · +1⚡ every 5m`
            }
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#0B0E14] border text-[10px] font-mono-num font-extrabold whitespace-nowrap ${
              isReclearOutOfEnergy
                ? 'border-rose-500/70 text-rose-300'
                : 'border-sky-500/45 text-sky-300'
            }`}
          >
            <ResourceSprite kind="energy" size={12} interactive={false} />
            <span>{state.energy}/300</span>
          </span>
          {state.activeCauldronBuff && state.activeCauldronBuff.battlesRemaining > 0 && (
            <span
              title={`${state.activeCauldronBuff.name} (${state.activeCauldronBuff.battlesRemaining} wins left)`}
              className="px-2 py-1 rounded-lg bg-amber-950/80 border border-amber-500/60 text-amber-200 text-[10px] font-bold font-mono-num whitespace-nowrap"
            >
              {state.activeCauldronBuff.name.split(' ')[0]} · {state.activeCauldronBuff.battlesRemaining}
            </span>
          )}
          <button
            type="button"
            onClick={() => onSetBattleSpeed(battleSpeed === 1 ? 2 : battleSpeed === 2 ? 3 : 1)}
            title="Cycle Battle Speed (1x → 2x → 3x)"
            className="pixel-btn px-2.5 py-1.5 rounded-lg bg-[#0B0E14] hover:bg-[#192030] border border-amber-400/70 text-amber-300 text-[10px] font-mono-num font-extrabold whitespace-nowrap"
          >
            {battleSpeed}x
          </button>

          <button
            type="button"
            onClick={onToggleAuto}
            className={`pixel-btn flex items-center gap-1 px-2.5 py-1.5 rounded-lg border-2 border-[#0B0E14] text-[11px] font-extrabold whitespace-nowrap ${
              state.autoBattle
                ? 'bg-[#B9D86A] text-[#0B0E14]'
                : 'bg-[#252B3B] text-white hover:bg-[#2F374B]'
            }`}
          >
            {state.autoBattle ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            <span>AUTO</span>
          </button>

          {!trialStage && (
            <button
              type="button"
              onClick={onToggleAutoAdvance}
              title="Automatically proceed to the next level/chapter once cleared"
              className={`pixel-btn flex items-center gap-1 px-2 py-1.5 rounded-lg border-2 border-[#0B0E14] text-[10px] font-extrabold whitespace-nowrap ${
                state.autoAdvance ?? true
                  ? 'bg-sky-400 text-[#0B0E14]'
                  : 'bg-[#252B3B] text-slate-300 hover:bg-[#2F374B]'
              }`}
            >
              <FastForward className="w-3 h-3" />
              <span>{(state.autoAdvance ?? true) ? 'NEXT' : 'FARM'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Combat Canvas with Pixel Continent & Location Scenery */}
      <div
        className={`relative flex-1 min-h-[180px] sm:min-h-[210px] bg-[#0B0E14] px-2 pt-1.5 pb-2 sm:px-3 sm:pt-2 sm:pb-3 flex flex-col justify-between overflow-hidden ${
          arenaShake === 'ult'
            ? 'animate-arena-mega-shake'
            : arenaShake === 'hit'
            ? 'animate-arena-shake'
            : ''
        }`}
      >
        <PixelBattleScenery
          theme={sceneInfo.theme}
          chaosRiftOverlay={sceneInfo.chaosRiftOverlay}
        />

        {/* Spotlight Dim during Ultimate Cut-In */}
        {ultCutIn && (
          <div className="absolute inset-0 bg-[#050811]/60 pointer-events-none z-25 transition-opacity" />
        )}

        <div className="relative z-20 flex items-center justify-between gap-1.5 flex-wrap">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              title="Pause / Resume Combat Timers (Space)"
              className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-[10px] font-mono-num font-extrabold transition-colors ${
                isPaused
                  ? 'bg-amber-950/90 border-amber-400 text-amber-200'
                  : 'bg-[#0B0E14]/85 border-emerald-500/50 text-emerald-200 hover:border-emerald-400'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isPaused ? 'bg-amber-400' : 'bg-emerald-400 animate-pulse'
                }`}
              />
              {isPaused ? <Play className="w-2.5 h-2.5" /> : <Pause className="w-2.5 h-2.5" />}
              <span>{isPaused ? 'PAUSED' : 'LIVE'}</span>
            </button>
            {focusedEnemy && (
              <button
                type="button"
                onClick={() => setInspectedUid(focusedEnemy.uid)}
                className="px-2 py-0.5 rounded-md bg-[#0B0E14]/85 border border-slate-600 hover:border-amber-300 text-[10px] font-bold text-amber-200 flex items-center gap-1"
              >
                <Eye className="w-3 h-3" />
                <span>Inspect</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                const next = !analyticsOpen;
                setAnalyticsOpen(next);
                if (next) flushBattleAnalytics(false);
              }}
              aria-expanded={analyticsOpen}
              title="Toggle Battle Analytics & Real-Time DPS Chart"
              className={`px-2 py-0.5 rounded-md border text-[10px] font-bold font-mono-num flex items-center gap-1 transition-colors ${
                analyticsOpen
                  ? 'bg-[#B9D86A] border-[#0B0E14] text-[#0B0E14]'
                  : 'bg-[#0B0E14]/85 border-slate-600 hover:border-[#B9D86A] text-slate-200'
              }`}
            >
              <BarChart3 className="w-3 h-3" />
              <span>
                DPS{dpsSnapshot.totalDamage > 0 ? ` ${formatCompact(dpsSnapshot.currentDps)}` : ''}
              </span>
            </button>
          </div>

          {previewRewards && !dungeonRoom && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowDrops((v) => !v)}
                className="px-2 py-0.5 rounded-md bg-[#0B0E14]/85 border border-slate-700 hover:border-amber-400/70 text-[10px] font-bold text-amber-200 inline-flex items-center gap-1"
              >
                <ResourceSprite kind="gold" size={12} interactive={false} />
                <span>Spoils {showDrops ? '▴' : '▾'}</span>
              </button>
              {showDrops && (
                <div className="mt-1 flex items-center gap-1 flex-wrap px-2 py-1 rounded-lg bg-[#0B0E14]/95 border border-slate-700 shadow-xl">
                  {previewRewards.items.map((rw) => (
                    <span
                      key={rw.kind}
                      title={`${rw.title} (tap icon for source)`}
                      className="inline-flex items-center gap-0.5 px-1 py-0.5 rounded bg-slate-900/90 text-[9px] font-mono-num font-bold text-slate-200"
                    >
                      <ResourceSprite kind={rw.kind} size={13} />
                      <span>{rw.label}</span>
                    </span>
                  ))}
                  {previewRewards.crestCount > 0 && (
                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-cyan-950/80 border border-cyan-500/40 text-[9px] font-mono-num font-bold text-cyan-200 pointer-events-none">
                      ❄ {previewRewards.crestCount}
                    </span>
                  )}
                  {previewRewards.hasGear && (
                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-950/75 border border-amber-500/40 text-[9px] font-bold text-amber-200 pointer-events-none">
                      ⚔ Gear
                    </span>
                  )}
                </div>
              )}
            </div>
          )}

          <div className="flex items-center gap-1.5 text-[10px] font-bold font-mono-num text-amber-200 max-w-[300px] drop-shadow pointer-events-none">
            {leadIntent.kind === 'skill' && leadIntent.skill && (
              <EnemySkillLogo skill={leadIntent.skill} size={18} />
            )}
            <span className="truncate">
              Lead: {intentText}
            </span>
            <span className="px-1.5 py-0.5 rounded bg-[#0B0E14]/85 border border-cyan-400/50 text-[9px] font-extrabold text-cyan-200 whitespace-nowrap">
              Weak: {leadWeaknesses.join('/')}
              {leadAttacker && leadAttacker.shield > 0 && leadAttacker.shieldElement
                ? ` · 🛡${leadAttacker.shieldElement}`
                : ''}
            </span>
          </div>
        </div>

        {/* Enemy Skill Callout */}
        {enemyCallout && !ultCutIn && (
          <div
            key={enemyCallout.id}
            className="absolute top-12 right-4 z-30 pointer-events-none"
          >
            <div
              className="animate-skill-callout px-2.5 py-1 rounded-xl bg-[#0B0E14]/90 border-2 flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wide whitespace-nowrap shadow-lg"
              style={{
                borderColor: enemyCallout.color,
                color: enemyCallout.color,
                boxShadow: `0 0 14px ${enemyCallout.color}66`,
              }}
            >
              <EnemySkillLogo skill={enemyCallout.skill} size={22} />
              <span>{enemyCallout.name}</span>
            </div>
          </div>
        )}

        {/* In-Battle Story Micro-Bark (Non-Blocking) */}
        {battleBark && !ultCutIn && (
          <div
            key={battleBark.id}
            className="absolute top-10 left-3 z-25 pointer-events-none max-w-[78%]"
          >
            <div
              className={`animate-skill-callout px-2.5 py-1.5 rounded-lg bg-[#080B13]/92 border-2 flex items-center gap-2 shadow-xl ${
                battleBark.bark.speaker === 'boss'
                  ? 'border-rose-400/80'
                  : battleBark.bark.lanternTone === 'violet'
                  ? 'border-fuchsia-400/80'
                  : 'border-sky-400/80'
              }`}
            >
              {battleBark.bark.speaker === 'vesper' && (
                <div className="shrink-0 -my-1">
                  <CompanionSprite size={26} lanternTone={battleBark.bark.lanternTone} />
                </div>
              )}
              <div className="min-w-0 text-[11px] leading-tight">
                <span
                  className={`font-extrabold font-pixel mr-1.5 ${
                    battleBark.bark.speaker === 'boss'
                      ? 'text-rose-300'
                      : battleBark.bark.lanternTone === 'violet'
                      ? 'text-fuchsia-300'
                      : 'text-amber-300'
                  }`}
                >
                  {battleBark.bark.name}:
                </span>
                <span className="text-slate-100 font-semibold">
                  {battleBark.bark.text}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Standard Skill Callout Pop-up */}
        {skillCallout && !ultCutIn && (
          <div
            key={skillCallout.id}
            className="absolute top-10 left-1/2 -translate-x-1/2 z-30 pointer-events-none"
          >
            <div
              className="animate-skill-callout px-3 py-1.5 rounded-xl bg-[#0B0E14]/90 border-2 flex items-center gap-2 shadow-xl whitespace-nowrap"
              style={{
                borderColor: skillCallout.skill.color,
                boxShadow: `0 0 16px ${skillCallout.skill.color}88`,
              }}
            >
              <SkillEmblem
                skill={skillCallout.skill}
                size={22}
                rarity={state.skillRarities?.[skillCallout.skill.id] ?? 'common'}
                stars={state.skillStars?.[skillCallout.skill.id] ?? 0}
              />
              <span
                className="pixel-dmg-text text-xs sm:text-sm font-extrabold uppercase tracking-wide"
                style={{ color: skillCallout.skill.color }}
              >
                {skillCallout.skill.name}
              </span>
            </div>
          </div>
        )}

        {/* SAO-Style Ultimate Cut-In Banner */}
        {ultCutIn && (
          <div
            key={ultCutIn.id}
            className="absolute inset-x-0 top-1/2 -translate-y-1/2 z-35 pointer-events-none px-2"
          >
            <div
              className="animate-ult-cutin relative overflow-hidden rounded-xl border-y-4 border-x-2 py-2 px-4 flex items-center justify-between gap-3 bg-[#080C17]/95"
              style={{
                borderColor: ultCutIn.skill.color,
                boxShadow: `0 0 28px ${ultCutIn.skill.color}`,
              }}
            >
              <div
                className="absolute inset-0 opacity-25 animate-speed-lines"
                style={{
                  backgroundImage: `repeating-linear-gradient(90deg, transparent 0px, transparent 18px, ${ultCutIn.skill.color} 18px, ${ultCutIn.skill.color} 22px)`,
                }}
              />
              <div className="relative z-10 flex items-center gap-3 min-w-0">
                <div className="shrink-0 -my-3">
                  <HeroSprite
                    heroClass={state.heroClass}
                    gender={state.heroGender}
                    ascendedClass={state.ascendedClass}
                    outfitId={state.outfitId}
                    equipped={state.equipped}
                    action="attack"
                    skillGlowColor={ultCutIn.skill.color}
                    isUltimateCast
                    size={68}
                  />
                </div>
                <div className="min-w-0">
                  <div className="text-[9px] sm:text-[10px] font-pixel font-extrabold text-amber-200 tracking-widest uppercase">
                    ✦ Class Ultimate ✦
                  </div>
                  <div className="pixel-dmg-text text-base sm:text-xl font-extrabold text-white truncate">
                    {ultCutIn.skill.name.toUpperCase()}
                  </div>
                </div>
              </div>
              <div className="relative z-10 shrink-0">
                <SkillEmblem
                  skill={ultCutIn.skill}
                  size={42}
                  rarity={state.skillRarities?.[ultCutIn.skill.id] ?? 'common'}
                  stars={state.skillStars?.[ultCutIn.skill.id] ?? 0}
                />
              </div>
            </div>
          </div>
        )}

        {/* Pixel Skill VFX Overlay */}
        {activeVfx && (
          <SkillBattleVfx
            vfx={activeVfx}
            heroAnchor={{ x: 18, y: 78 }}
            enemyAnchor={{ x: 76, y: 66 }}
          />
        )}

        {/* Turn-Based Fighters Stage */}
        <div className="relative z-10 flex items-end justify-between px-1 sm:px-4 pt-1 pb-1 gap-2 mt-auto">
            {/* Hero Side */}
            <div className="relative flex flex-col items-center shrink-0">
              {enemySlashVfx && (
                <div
                  key={enemySlashVfx.id}
                  className="absolute inset-0 m-auto flex items-center justify-center pointer-events-none z-25"
                >
                  <PixelSlashArc
                    color={enemySlashVfx.color}
                    size={92}
                    mirror
                  />
                </div>
              )}

              <div className="absolute -top-8 left-1/2 -translate-x-1/2 pointer-events-none z-30 flex flex-col items-center">
                {popups
                  .filter((p) => p.side === 'hero')
                  .map((p) => (
                    <div
                      key={p.id}
                      style={{ transform: `translate(${p.xOffset}px, ${p.yOffset}px)` }}
                    >
                      <span
                        className={`animate-damage-pop pixel-dmg-text font-pixel block font-extrabold text-sm whitespace-nowrap ${
                          p.kind === 'parry'
                            ? 'text-sky-300'
                            : p.isHeal
                            ? 'text-emerald-300'
                            : 'text-rose-400'
                        }`}
                      >
                        {p.text}
                      </span>
                    </div>
                  ))}
              </div>

              {familiarCallout && (
                <div
                  key={familiarCallout.id}
                  className="animate-skill-callout absolute -top-11 left-0 z-30 pointer-events-none"
                >
                  <div
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0B0E14]/95 border-2 shadow-xl whitespace-nowrap"
                    style={{
                      borderColor: familiarCallout.color,
                      boxShadow: `0 0 12px ${familiarCallout.color}66`,
                    }}
                  >
                    <Sparkles className="w-3 h-3 shrink-0" style={{ color: familiarCallout.color }} />
                    <span className="text-[10px] font-extrabold font-pixel text-white">
                      {familiarCallout.name} · {familiarCallout.skillName}
                    </span>
                  </div>
                </div>
              )}

              <div className="flex items-end">
                {activeFamiliar && familiarProfile && (
                  <div className="-mr-4 mb-1 flex flex-col items-center">
                    <div
                      className={`transition-transform duration-150 ${
                        familiarAction === 'windup'
                          ? '-translate-x-1 scale-105'
                          : familiarAction === 'attack'
                          ? 'translate-x-6 -translate-y-2 scale-115'
                          : ''
                      }`}
                      style={
                        familiarAction === 'attack'
                          ? { filter: `drop-shadow(0 0 10px ${activeFamiliar.primaryColor})` }
                          : undefined
                      }
                    >
                      <FamiliarSprite familiarId={activeFamiliar.id} size={42} />
                    </div>
                    <div
                      className="w-11 mt-0.5 flex flex-col items-center gap-0.5"
                      title={`${activeFamiliar.name} Assist (${Math.max(0, familiarProfile.cooldownSec - familiarTimerSec).toFixed(1)}s)`}
                    >
                      <div className="w-full h-1.5 rounded-xs bg-[#0B0E14] border border-slate-700/90 overflow-hidden">
                        <div
                          className="h-full transition-all duration-75"
                          style={{
                            width: `${Math.max(
                              0,
                              Math.min(100, (familiarTimerSec / familiarProfile.cooldownSec) * 100)
                            )}%`,
                            backgroundColor: activeFamiliar.primaryColor,
                          }}
                        />
                      </div>
                      <span className="text-[7px] font-mono-num font-bold text-slate-300 leading-none">
                        {Math.max(0, familiarProfile.cooldownSec - familiarTimerSec).toFixed(1)}s
                      </span>
                    </div>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setInspectingHero(true);
                  }}
                  title="Inspect Hero"
                  aria-label="Inspect Hero"
                  className="relative group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-xl"
                >
                  <HeroSprite
                    heroClass={state.heroClass}
                    gender={state.heroGender}
                    ascendedClass={state.ascendedClass}
                    outfitId={state.outfitId}
                    equipped={state.equipped}
                    action={heroAction}
                    skillGlowColor={heroGlowColor}
                    isUltimateCast={isUltimateCast}
                    size={80}
                  />
                  <span className="absolute -top-1 -right-1 w-5 h-5 rounded-md bg-[#0B0E14]/90 border border-amber-400/70 flex items-center justify-center text-amber-300 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Eye className="w-3 h-3" />
                  </span>
                </button>
              </div>

              <div className="w-32 sm:w-36 mt-1">
                <div className="flex justify-between text-[10px] font-bold text-slate-100 font-mono-num drop-shadow">
                  <span>{state.heroName}{guarding ? ' 🛡' : ''}</span>
                  <span>
                    {formatCompact(heroHp)}
                    {heroShield > 0 && (
                      <span className="text-cyan-300">
                        {' '}+{formatCompact(heroShield)}
                        {heroShieldSec > 0 ? ` (${heroShieldSec.toFixed(1)}s)` : ''}
                      </span>
                    )}
                  </span>
                </div>
                <div className="h-2.5 rounded-xs bg-[#0B0E14] border border-slate-700 p-[1px] overflow-hidden">
                  <div
                    className="h-full bg-emerald-400 transition-all duration-200"
                    style={{ width: `${heroHpPct}%` }}
                  />
                </div>
                {heroShield > 0 && (() => {
                  const shieldCap = Math.max(
                    1,
                    Math.round(effectiveStats.maxHp * getHeroShieldCapPct(state.ascendedClass))
                  );
                  return (
                    <div
                      className="h-1.5 mt-0.5 rounded-xs bg-[#0B0E14] border border-cyan-500/60 p-[1px] overflow-hidden"
                      title={`Shield: ${formatCompact(heroShield)} / ${formatCompact(shieldCap)} HP${heroShieldSec > 0 ? ` (${heroShieldSec.toFixed(1)}s left)` : ''}`}
                    >
                      <div
                        className="h-full bg-cyan-400 transition-all duration-200"
                        style={{
                          width: `${Math.max(4, Math.min(100, (heroShield / shieldCap) * 100))}%`,
                        }}
                      />
                    </div>
                  );
                })()}
                {/* Hero Auto-Attack Timer Bar */}
                <div
                  className="mt-0.5 flex items-center gap-1"
                  title={`Auto-Attack every ${heroAttackIntervalSec.toFixed(2)}s (SPD ${effectiveStats.spd})`}
                >
                  <div className="flex-1 h-1 rounded-xs bg-[#0B0E14] border border-slate-700 overflow-hidden">
                    <div
                      className="h-full bg-amber-300 transition-all duration-75"
                      style={{
                        width: `${Math.max(
                          0,
                          Math.min(100, (heroAttackTimerSec / heroAttackIntervalSec) * 100)
                        )}%`,
                      }}
                    />
                  </div>
                  <span className="text-[7px] font-mono-num font-bold text-amber-200 leading-none">
                    ATK {heroAttackIntervalSec.toFixed(1)}s
                  </span>
                </div>
                {/* Ultimate Channel Bar */}
                {ultChannelSec > 0 && (
                  <div className="mt-0.5 space-y-0.5">
                    <div className="flex items-center justify-between text-[7px] font-mono-num font-extrabold text-yellow-200 leading-none">
                      <span className="animate-pulse">✦ CASTING ULT</span>
                      <span>{ultChannelSec.toFixed(1)}s</span>
                    </div>
                    <div className="h-1.5 rounded-xs bg-[#0B0E14] border border-yellow-400/90 overflow-hidden">
                      <div
                        className="h-full bg-yellow-400 transition-all duration-75"
                        style={{
                          width: `${Math.max(0, Math.min(100, ((1.1 - ultChannelSec) / 1.1) * 100))}%`,
                        }}
                      />
                    </div>
                  </div>
                )}
                {/* Guard / Parry Stance Active Indicator */}
                {guarding && (
                  <div className="mt-0.5 flex items-center gap-1 px-1.5 py-0.5 rounded bg-sky-950/90 border border-sky-400/80 text-[8px] font-mono-num font-extrabold text-sky-200">
                    <span>🛡 GUARD {guardRemainingSec.toFixed(1)}s</span>
                  </div>
                )}
                {heroEffects.length > 0 && (
                  <div className="mt-1 flex flex-wrap gap-1">
                    {heroEffects.map((ef) => {
                      const durLabel =
                        ef.remainingSec !== undefined ? `${ef.remainingSec.toFixed(1)}s` : `${ef.turns}T`;
                      return (
                        <span
                          key={ef.id}
                          title={`${ef.name} (${durLabel}) · ${ef.desc}`}
                          className="inline-flex items-center gap-1 px-1 py-0.5 rounded bg-[#0B0E14]/90 border text-[8px] font-bold font-mono-num"
                          style={{ borderColor: ef.color, color: ef.color }}
                        >
                          <CombatEffectLogo effectId={ef.id} color={ef.color} size={12} framed={false} />
                          <span>
                            {ef.name} {durLabel}
                          </span>
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Enemy Pack Formation: Staggered 2-Row (Max 3 Back Line, Max 2 Front Line) */}
            <div className="flex flex-col items-end justify-end gap-0.5 flex-1 min-w-0">
              {backRowEnemies.length > 0 && (
                <div className="flex items-end justify-center gap-1.5 sm:gap-3 pl-3 sm:pl-8 pr-1 -mb-2 opacity-95">
                  {backRowEnemies.map(renderTurnUnitCard)}
                </div>
              )}
              <div className="flex items-end justify-center gap-2 sm:gap-3.5 pr-2 sm:pr-6 relative z-10">
                {frontRowEnemies.map(renderTurnUnitCard)}
              </div>
            </div>
          </div>

        {defeated && (
          <div className="absolute inset-0 z-30 bg-[#0B0E14]/88 flex flex-col items-center justify-center p-4 text-white text-center">
            <div className="text-base font-extrabold font-pixel text-rose-400">Defeated</div>
            {defeatLossSummary &&
              (defeatLossSummary.goldLost > 0 ||
                defeatLossSummary.oreLost > 0 ||
                defeatLossSummary.woodLost > 0 ||
                defeatLossSummary.stoneLost > 0) && (
                <div className="mt-1.5 px-3 py-1 rounded-lg bg-rose-950/75 border border-rose-500/60 text-[11px] font-mono-num text-rose-200">
                  Plundered:{' '}
                  {[
                    defeatLossSummary.goldLost > 0 ? `-${defeatLossSummary.goldLost}G` : null,
                    defeatLossSummary.oreLost > 0 ? `-${defeatLossSummary.oreLost} Ore` : null,
                    defeatLossSummary.woodLost > 0 ? `-${defeatLossSummary.woodLost} Wood` : null,
                    defeatLossSummary.stoneLost > 0 ? `-${defeatLossSummary.stoneLost} Stone` : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </div>
              )}
            <div className="mt-3 flex items-center gap-2">
              {trialStage && (
                <button
                  type="button"
                  onClick={onExitTrial}
                  className="pixel-btn flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1D2434] border-2 border-[#0B0E14] text-slate-200 hover:text-white text-xs font-extrabold"
                >
                  <span>Retreat</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleRevive}
                className="pixel-btn flex items-center gap-2 px-4 py-2 rounded-xl bg-[#B9D86A] border-2 border-[#0B0E14] text-[#0B0E14] text-xs font-extrabold"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Revive</span>
              </button>
            </div>
          </div>
        )}

        {trialVictory && (
          <div className="absolute inset-0 z-30 bg-[#0B0E14]/90 flex flex-col items-center justify-center p-4 text-white text-center">
            <div className="text-sm sm:text-base font-extrabold font-pixel text-[#D8F274]">
              {trialVictory.title}
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5 max-w-md">
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#161C2A] border border-amber-500/40 text-xs font-mono-num font-bold text-amber-200">
                <ResourceSprite kind="gold" size={15} />
                <span>+{formatCompact(trialVictory.gold)}</span>
              </span>
              {trialVictory.shards > 0 && (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#161C2A] border border-orange-500/40 text-xs font-mono-num font-bold text-orange-200">
                  <ResourceSprite kind="starShards" size={15} />
                  <span>+{trialVictory.shards}</span>
                </span>
              )}
              {trialVictory.essence > 0 && (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#161C2A] border border-emerald-500/40 text-xs font-mono-num font-bold text-emerald-200">
                  <ResourceSprite kind="skillEssence" size={15} />
                  <span>+{trialVictory.essence}</span>
                </span>
              )}
              {trialVictory.ore > 0 && (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#161C2A] border border-slate-500/50 text-xs font-mono-num font-bold text-slate-200">
                  <ResourceSprite kind="ore" size={15} />
                  <span>+{trialVictory.ore}</span>
                </span>
              )}
              {trialVictory.refinedOre > 0 && (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#161C2A] border border-sky-500/40 text-xs font-mono-num font-bold text-sky-200">
                  <ResourceSprite kind="refinedOre" size={15} />
                  <span>+{trialVictory.refinedOre}</span>
                </span>
              )}
              {trialVictory.astralOre > 0 && (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#161C2A] border border-purple-500/40 text-xs font-mono-num font-bold text-purple-200">
                  <ResourceSprite kind="astralOre" size={15} />
                  <span>+{trialVictory.astralOre}</span>
                </span>
              )}
              {trialVictory.wood > 0 && (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#161C2A] border border-amber-700/50 text-xs font-mono-num font-bold text-amber-300">
                  <ResourceSprite kind="wood" size={15} />
                  <span>+{trialVictory.wood}</span>
                </span>
              )}
              {trialVictory.stone > 0 && (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#161C2A] border border-slate-500/50 text-xs font-mono-num font-bold text-slate-300">
                  <ResourceSprite kind="stone" size={15} />
                  <span>+{trialVictory.stone}</span>
                </span>
              )}
              {trialVictory.seals > 0 && (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#161C2A] border border-sky-400/50 text-xs font-mono-num font-bold text-sky-200">
                  <ResourceSprite kind="prayerSeals" size={15} />
                  <span>+{trialVictory.seals}</span>
                </span>
              )}
              {trialVictory.spiritDew > 0 && (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#161C2A] border border-cyan-500/40 text-xs font-mono-num font-bold text-cyan-200">
                  <ResourceSprite kind="spiritDew" size={15} />
                  <span>+{trialVictory.spiritDew}</span>
                </span>
              )}
              {trialVictory.soulFruit > 0 && (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#161C2A] border border-fuchsia-500/40 text-xs font-mono-num font-bold text-fuchsia-200">
                  <ResourceSprite kind="soulFruit" size={15} />
                  <span>+{trialVictory.soulFruit}</span>
                </span>
              )}
              {trialVictory.potionIngredient && (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#161C2A] border border-teal-500/40 text-xs font-mono-num font-bold text-teal-200">
                  <ResourceSprite kind={trialVictory.potionIngredient.key} size={15} />
                  <span>+{trialVictory.potionIngredient.count}</span>
                </span>
              )}
              {trialVictory.crests > 0 && (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-cyan-950/80 border border-cyan-400/50 text-xs font-mono-num font-bold text-cyan-200">
                  ❄ +{trialVictory.crests} Crest
                </span>
              )}
              {trialVictory.droppedGear && (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-950/80 border border-amber-400/50 text-xs font-bold text-amber-200">
                  ⚔ [T{trialVictory.droppedGear.tier}] {trialVictory.droppedGear.name}
                </span>
              )}
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={onExitTrial}
                className="pixel-btn px-3.5 py-2 rounded-xl bg-[#1D2434] border-2 border-[#0B0E14] text-slate-200 hover:text-white text-xs font-extrabold"
              >
                Return
              </button>
              {onRepeatTrial && (
                <button
                  type="button"
                  onClick={() => {
                    setTrialVictory(null);
                    onRepeatTrial();
                  }}
                  className="pixel-btn flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-400 border-2 border-[#0B0E14] text-[#0B0E14] text-xs font-extrabold"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Repeat</span>
                </button>
              )}
              {hasNextTrial && onNextTrial && (
                <button
                  type="button"
                  onClick={() => {
                    setTrialVictory(null);
                    onNextTrial();
                  }}
                  className="pixel-btn flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#B9D86A] border-2 border-[#0B0E14] text-[#0B0E14] text-xs font-extrabold"
                >
                  <FastForward className="w-3.5 h-3.5" />
                  <span>{nextTrialLabel ?? 'Next'}</span>
                </button>
              )}
            </div>
          </div>
        )}

        {isReclearOutOfEnergy && !defeated && !trialVictory && (
          <div className="absolute inset-0 z-30 bg-[#0B0E14]/90 flex flex-col items-center justify-center p-4 text-white text-center">
            <div className="flex items-center gap-2 text-sm sm:text-base font-extrabold font-pixel text-sky-300">
              <ResourceSprite kind="energy" size={18} />
              <span>Out of Energy (0 / 300)</span>
            </div>
            <p className="mt-1.5 text-xs text-slate-300 max-w-sm">
              Reclearing cleared story stages costs 1⚡ per clear. Pushing new stages, Trials, and Dungeons is free.
            </p>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              {state.currentStage < state.highestStage && (
                <button
                  type="button"
                  onClick={() => onSelectStage(state.highestStage)}
                  className="pixel-btn flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#B9D86A] border-2 border-[#0B0E14] text-[#0B0E14] text-xs font-extrabold"
                >
                  <FastForward className="w-3.5 h-3.5" />
                  <span>
                    Push Stage {STAGES.find((s) => s.id === state.highestStage)?.code ?? state.highestStage} (Free)
                  </span>
                </button>
              )}
              {onOpenTown && (
                <button
                  type="button"
                  onClick={onOpenTown}
                  className="pixel-btn flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-500 border-2 border-[#0B0E14] text-white text-xs font-extrabold"
                >
                  <span>Rest in Town (300⚡)</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {analyticsOpen && (
        <BattleAnalyticsPanel
          snapshot={dpsSnapshot}
          battleSpeed={battleSpeed}
          isPaused={isPaused}
          onReset={resetBattleAnalytics}
          onClose={() => setAnalyticsOpen(false)}
        />
      )}

      {/* Mode Controls Strip + Light Meter + 2-Slot Loadout Presets */}
      <div className="relative z-20 px-2.5 py-1 bg-[#141822] border-t border-slate-800 flex items-center justify-between gap-1.5 flex-wrap shrink-0">
        <div className="relative flex items-center gap-1.5 min-w-[210px] flex-1">
          <button
            type="button"
            onClick={() => {
              setLogHistoryOpen((prev) => !prev);
              setLogFilterOpen(false);
            }}
            aria-expanded={logHistoryOpen}
            title={logHistoryOpen ? 'Collapse combat log' : 'Expand combat log history'}
            className="flex items-center gap-1.5 min-w-0 flex-1 text-left rounded-md px-1 py-0.5 -mx-1 hover:bg-[#1D2434]/80 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span
              className={`text-[11px] font-medium truncate ${
                latestCombatLog ? COMBAT_LOG_TONE_CLASS[latestCombatLog.tone] : 'text-slate-500'
              }`}
            >
              {latestCombatLog
                ? latestCombatLog.text
                : !anyLogFilterEnabled
                ? 'Combat log muted'
                : 'No matching events'}
            </span>
            <ChevronUp
              className={`w-3 h-3 shrink-0 transition-transform ${
                logHistoryOpen ? 'rotate-180 text-amber-300' : 'text-slate-500'
              }`}
            />
          </button>

          <div className="relative shrink-0" ref={logFilterRef}>
            <button
              type="button"
              onClick={() => setLogFilterOpen((prev) => !prev)}
              aria-haspopup="menu"
              aria-expanded={logFilterOpen}
              aria-label="Filter combat log"
              title="Filter combat log: damage numbers, status effects, skill triggers"
              className={`px-1.5 py-0.5 rounded-lg border text-[10px] font-bold flex items-center gap-1 transition-colors ${
                !allLogFiltersEnabled || logFilterOpen
                  ? 'bg-[#1D2434] border-amber-400/70 text-amber-200'
                  : 'bg-[#0B0E14] border-slate-700 text-slate-300 hover:border-slate-500 hover:text-white'
              }`}
            >
              <Filter className="w-2.5 h-2.5 shrink-0" />
              <span>{logFilterLabel}</span>
              <ChevronDown
                className={`w-2.5 h-2.5 shrink-0 transition-transform ${
                  logFilterOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {logFilterOpen && (
              <div
                role="menu"
                aria-label="Combat log filter options"
                className="absolute right-0 bottom-full mb-1.5 z-50 w-52 rounded-xl bg-[#141925]/98 border border-slate-700 shadow-2xl p-1.5 space-y-0.5"
              >
                <div className="flex items-center justify-between px-1.5 py-1 border-b border-slate-800 mb-0.5">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                    Log Filter
                  </span>
                  <button
                    type="button"
                    onClick={() => setLogFilters({ damage: true, status: true, skill: true })}
                    disabled={allLogFiltersEnabled}
                    className="text-[10px] font-bold text-[#B9D86A] hover:underline disabled:opacity-40 disabled:no-underline"
                  >
                    Show All
                  </button>
                </div>
                {COMBAT_LOG_FILTER_OPTIONS.map((opt) => {
                  const checked = logFilters[opt.key];
                  return (
                    <div
                      key={opt.key}
                      className="flex items-center justify-between gap-1 rounded-lg hover:bg-[#1D2434] pr-1 transition-colors"
                    >
                      <button
                        type="button"
                        role="menuitemcheckbox"
                        aria-checked={checked}
                        onClick={() =>
                          setLogFilters((prev) => ({ ...prev, [opt.key]: !prev[opt.key] }))
                        }
                        className="flex items-center gap-2 flex-1 min-w-0 px-1.5 py-1 text-left"
                      >
                        <span
                          className={`w-3.5 h-3.5 rounded flex items-center justify-center border shrink-0 transition-colors ${
                            checked
                              ? 'bg-[#B9D86A] border-[#B9D86A] text-[#0B0E14]'
                              : 'bg-[#0B0E14] border-slate-600 text-transparent'
                          }`}
                        >
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </span>
                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${checked ? opt.dotClass : 'bg-slate-600'}`} />
                        <span
                          className={`text-[11px] font-semibold truncate ${
                            checked ? opt.labelClass : 'text-slate-500'
                          }`}
                        >
                          {opt.label}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setLogFilters({
                            damage: opt.key === 'damage',
                            status: opt.key === 'status',
                            skill: opt.key === 'skill',
                          })
                        }
                        className="px-1 py-0.5 rounded text-[9px] font-bold text-slate-400 hover:text-white hover:bg-slate-700/80 shrink-0"
                        title={`Show only ${opt.label.toLowerCase()}`}
                      >
                        Only
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {logHistoryOpen && (
            <div className="absolute left-0 bottom-full mb-1.5 z-40 w-[min(94vw,400px)] rounded-xl bg-[#10141E]/98 border border-slate-700 shadow-2xl overflow-hidden">
              <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 bg-[#141925] border-b border-slate-800">
                <div className="flex items-center gap-1.5 min-w-0">
                  <Sparkles className="w-3 h-3 text-amber-300 shrink-0" />
                  <span className="text-[10px] font-extrabold font-pixel text-slate-100 truncate">
                    Combat Log
                  </span>
                  <span className="text-[10px] font-mono-num text-slate-400 shrink-0">
                    ({filteredCombatLog.length})
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setCombatLogEntries([])}
                    className="px-1.5 py-0.5 rounded bg-[#1B202C] border border-slate-700 text-[10px] font-bold text-slate-300 hover:text-white hover:border-slate-500"
                  >
                    Clear
                  </button>
                  <button
                    type="button"
                    onClick={() => setLogHistoryOpen(false)}
                    className="p-0.5 rounded bg-[#1B202C] border border-slate-700 text-slate-300 hover:text-white"
                    aria-label="Close combat log"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              </div>
              <div className="max-h-44 overflow-y-auto px-2 py-1.5 space-y-1 font-mono-num">
                {filteredCombatLog.length === 0 ? (
                  <div className="py-4 text-center text-[11px] text-slate-500 font-sans">
                    {!anyLogFilterEnabled
                      ? 'All log filters are off. Enable a category to view events.'
                      : 'No matching combat events yet.'}
                  </div>
                ) : (
                  filteredCombatLog.map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-start gap-1.5 text-[11px] leading-snug"
                    >
                      <span
                        className={`mt-0.5 px-1 rounded text-[9px] font-extrabold uppercase shrink-0 border ${COMBAT_LOG_BADGE_CLASS[entry.category]}`}
                      >
                        {COMBAT_LOG_BADGE_LABEL[entry.category]}
                      </span>
                      <span className={COMBAT_LOG_TONE_CLASS[entry.tone]}>{entry.text}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
          {onLoadPreset && onSavePreset && (
            <div className="flex items-center gap-1 rounded-lg bg-[#0B0E14] border border-slate-700 p-0.5">
              <button
                type="button"
                onClick={() => setSavingPresetMode((prev) => !prev)}
                title="Toggle Save mode to overwrite Preset 1 or 2 with current loadout"
                className={`px-1.5 py-0.5 rounded text-[10px] font-bold flex items-center gap-0.5 transition-colors ${
                  savingPresetMode
                    ? 'bg-amber-400 text-[#0B0E14]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Save className="w-3 h-3" />
              </button>
              {[0, 1].map((slotIdx) => {
                const preset = state.loadoutPresets?.[slotIdx];
                const isMatched =
                  preset &&
                  preset.heroClass === state.heroClass &&
                  preset.equippedUltimate === state.equippedUltimate &&
                  preset.equippedSkills.join(',') === state.equippedSkills.join(',');
                return (
                  <button
                    key={slotIdx}
                    type="button"
                    disabled={!isTurnReady && !savingPresetMode}
                    onClick={() => {
                      if (savingPresetMode || !preset) {
                        onSavePreset(slotIdx);
                        setSavingPresetMode(false);
                      } else {
                        onLoadPreset(slotIdx);
                      }
                    }}
                    title={
                      savingPresetMode
                        ? `Save current loadout to P${slotIdx + 1}`
                        : preset
                        ? `Switch to P${slotIdx + 1} (${preset.name})`
                        : `Save current loadout as P${slotIdx + 1}`
                    }
                    className={`px-1.5 py-0.5 rounded text-[10px] font-mono-num font-extrabold transition-colors ${
                      savingPresetMode
                        ? 'bg-amber-500/25 border border-amber-400 text-amber-200 hover:bg-amber-400 hover:text-[#0B0E14]'
                        : isMatched
                        ? 'bg-[#B9D86A] text-[#0B0E14]'
                        : preset
                        ? 'bg-[#1D2434] text-slate-200 hover:bg-slate-700'
                        : 'text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    P{slotIdx + 1}
                  </button>
                );
              })}
            </div>
          )}

          <span className="text-[10px] font-bold font-mono-num text-yellow-300">
            Light {lightCharge}%
          </span>
          <button
            type="button"
            disabled={!isTurnReady || strikeCooldownSec > 0}
            onClick={handleBasicStrike}
            title="Quick Strike (0.75× ATK, 1.8s CD · Auto-attacks also fire continuously)"
            className="px-2 py-1 rounded-lg bg-[#252B3B] border border-slate-600 hover:border-amber-300 text-[11px] font-extrabold text-white flex items-center gap-1 disabled:opacity-40 font-mono-num"
          >
            <Swords className="w-3 h-3 text-amber-300" />
            <span>{strikeCooldownSec > 0 ? `${strikeCooldownSec.toFixed(1)}s` : 'Strike'}</span>
          </button>
          <button
            type="button"
            disabled={!isTurnReady || guardCooldownSec > 0}
            onClick={handleGuard}
            title="Guard / Parry Stance for 1.6s (4.2s CD · Parries telegraphed attacks!)"
            className={`px-2 py-1 rounded-lg border text-[11px] font-extrabold flex items-center gap-1 font-mono-num transition-colors ${
              guarding
                ? 'bg-sky-900/90 border-sky-400 text-sky-200'
                : 'bg-[#252B3B] border-slate-600 hover:border-sky-300 text-white disabled:opacity-40'
            }`}
          >
            <Shield className="w-3 h-3 text-sky-300" />
            <span>
              {guarding
                ? `Guard ${guardRemainingSec.toFixed(1)}s`
                : guardCooldownSec > 0
                ? `${guardCooldownSec.toFixed(1)}s`
                : 'Guard'}
            </span>
          </button>

          {skillsCollapsed && (
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setSkillsPopupOpen((v) => !v);
              }}
              title="Open Skills Pop-up"
              className={`px-2 py-1 rounded-lg border text-[11px] font-extrabold flex items-center gap-1 font-mono-num transition-colors ${
                skillsPopupOpen
                  ? 'bg-[#B9D86A] border-[#0B0E14] text-[#0B0E14]'
                  : lightCharge >= 100 && (cooldowns[activeLoadout.ult.id] ?? 0) <= 0
                  ? 'bg-[#2D2514] border-yellow-400 text-yellow-200 animate-pulse'
                  : 'bg-[#252B3B] border-amber-400/60 hover:border-amber-300 text-amber-200'
              }`}
            >
              <Sparkles className="w-3 h-3" />
              <span>Skills</span>
              <ChevronUp className={`w-3 h-3 transition-transform ${skillsPopupOpen ? 'rotate-180' : ''}`} />
            </button>
          )}
        </div>
      </div>

      {/* Collapsed Skills Pop-up Deck */}
      {skillsCollapsed && skillsPopupOpen && (
        <div className="relative z-30">
          <div className="fixed inset-0 z-30" onClick={() => setSkillsPopupOpen(false)} />
          <div className="absolute right-2 bottom-2 z-40 w-[min(94vw,430px)] rounded-2xl bg-[#141925]/98 border-2 border-amber-400/60 shadow-2xl p-2.5 space-y-2">
            <div className="flex items-center justify-between gap-2 px-0.5">
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span className="text-[11px] font-extrabold font-pixel text-white">
                  Combat Skills
                </span>
                <span className="text-[10px] font-mono-num font-bold text-yellow-300">
                  · Light {lightCharge}%
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setSkillsCollapsed(false);
                    setSkillsPopupOpen(false);
                  }}
                  className="px-2 py-0.5 rounded-md bg-[#1F2738] border border-slate-600 hover:border-[#B9D86A] text-[10px] font-bold text-[#B9D86A] flex items-center gap-1"
                >
                  <ChevronUp className="w-3 h-3" />
                  <span>Pin Bar</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSkillsPopupOpen(false)}
                  className="p-1 rounded-md bg-[#1B202C] border border-slate-700 text-slate-300 hover:text-white"
                  aria-label="Close skills popup"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {[0, 1, 2].map((index) => {
                const skill = activeLoadout.elemSkills[index];
                if (!skill) {
                  return (
                    <div
                      key={`popup_empty_${index}`}
                      className="flex items-center gap-2 px-2 py-1.5 rounded-xl border border-dashed border-slate-700 bg-[#0F131C] opacity-70"
                    >
                      <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      <span className="text-[10px] font-bold text-slate-500">Slot {index + 1} · Pray</span>
                    </div>
                  );
                }
                const cd = cooldowns[skill.id] ?? 0;
                const lv = state.skillLevels[skill.id] ?? 1;
                const rarity = state.skillRarities?.[skill.id] ?? (skill.requiresAct2 ? 'rare' : 'common');
                const stars = state.skillStars?.[skill.id] ?? 0;
                const cdSec = getSkillCooldownSec(skill);
                const shieldCap = Math.round(
                  effectiveStats.maxHp * getHeroShieldCapPct(state.ascendedClass)
                );
                const shieldBlocked = isShieldSkillBlockedByCap(skill, heroShield, shieldCap);
                const ready = cd <= 0 && !shieldBlocked && !defeated && !isReclearOutOfEnergy;

                return (
                  <div
                    key={`popup_${skill.id}`}
                    className={`relative flex items-center gap-1.5 px-2 py-1.5 rounded-xl border-2 transition-colors ${
                      ready
                        ? 'bg-[#212838] border-[#0B0E14] hover:border-slate-500'
                        : 'bg-[#121621] border-[#0B0E14] opacity-75'
                    }`}
                  >
                    <button
                      type="button"
                      disabled={!ready}
                      onClick={() => {
                        castSkill(skill);
                        setSkillsPopupOpen(false);
                      }}
                      className="flex items-center gap-2 min-w-0 flex-1 text-left disabled:cursor-not-allowed"
                    >
                      <SkillEmblem
                        skill={skill}
                        size={26}
                        level={lv}
                        rarity={rarity}
                        stars={stars}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-bold text-white truncate">
                          {skill.name}
                        </div>
                        <div className="text-[9px] font-mono-num text-slate-400">
                          [{index + 1}]{' '}
                          {cd > 0 ? (
                            <span className="text-amber-300 font-bold">{cd.toFixed(1)}s</span>
                          ) : shieldBlocked ? (
                            <span className="text-cyan-300 font-bold">SHIELD CAP</span>
                          ) : (
                            `${cdSec}s CD`
                          )}
                        </div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setInspectedBattleSkill(skill);
                      }}
                      title="Skill Details"
                      className="p-1 rounded-md bg-[#0B0E14]/80 border border-slate-700 text-slate-300 hover:text-amber-200 hover:border-amber-400 shrink-0"
                    >
                      <Info className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}

              {(() => {
                const ult = activeLoadout.ult;
                const ultCd = cooldowns[ult.id] ?? 0;
                const ultCdSec = getSkillCooldownSec(ult);
                const ultReady =
                  lightCharge >= 100 && ultCd <= 0 && ultChannelSec <= 0 && !defeated && !isReclearOutOfEnergy;
                return (
                  <div
                    key={`popup_${ult.id}`}
                    className={`relative flex items-center gap-1.5 px-2 py-1.5 rounded-xl border-2 transition-colors ${
                      ultReady
                        ? 'bg-[#2D2514] border-yellow-400'
                        : 'bg-[#151822] border-[#0B0E14] opacity-80'
                    }`}
                  >
                    <button
                      type="button"
                      disabled={!ultReady}
                      onClick={() => {
                        castSkill(ult);
                        setSkillsPopupOpen(false);
                      }}
                      className="flex items-center gap-2 min-w-0 flex-1 text-left disabled:cursor-not-allowed"
                    >
                      <SkillEmblem
                        skill={ult}
                        size={26}
                        level={state.skillLevels[ult.id] ?? 1}
                        rarity={state.skillRarities?.[ult.id] ?? (ult.requiresAct2 ? 'rare' : 'common')}
                        stars={state.skillStars?.[ult.id] ?? 0}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-bold text-yellow-200 truncate">
                          {ult.name}
                        </div>
                        <div className="text-[9px] font-mono-num text-yellow-300/90">
                          [4] {ultChannelSec > 0 ? `CAST ${ultChannelSec.toFixed(1)}s` : ultCd > 0 ? `${ultCd.toFixed(1)}s` : lightCharge < 100 ? `${lightCharge}%` : `READY · ${ultCdSec}s`}
                        </div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setInspectedBattleSkill(ult);
                      }}
                      title="Ultimate Details"
                      className="p-1 rounded-md bg-[#0B0E14]/80 border border-yellow-500/40 text-yellow-200 hover:border-yellow-300 shrink-0"
                    >
                      <Info className="w-3 h-3" />
                    </button>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {/* Minimized 3 Class Skills + 1 Class Ultimate + Collapse Button */}
      {!skillsCollapsed && (
        <div className="px-2 py-1.5 bg-[#1B202C] border-t border-slate-800 flex items-stretch gap-1.5 shrink-0">
          <div className="grid grid-cols-4 gap-1.5 flex-1 min-w-0">
            {[0, 1, 2].map((index) => {
              const skill = activeLoadout.elemSkills[index];
              if (!skill) {
                return (
                  <div
                    key={`empty_${index}`}
                    className="relative flex items-center justify-center gap-1 px-1.5 py-1 rounded-lg border border-dashed border-slate-700 bg-[#131722]/70 opacity-75"
                  >
                    <Lock className="w-3 h-3 text-slate-500 shrink-0" />
                    <span className="text-[10px] font-bold text-slate-500 truncate">Pray</span>
                  </div>
                );
              }

              const cd = cooldowns[skill.id] ?? 0;
              const lv = state.skillLevels[skill.id] ?? 1;
              const rarity = state.skillRarities?.[skill.id] ?? (skill.requiresAct2 ? 'rare' : 'common');
              const stars = state.skillStars?.[skill.id] ?? 0;
              const scaled = getSkillScaling(skill, lv, rarity, stars);
              const cdSec = getSkillCooldownSec(skill);
              const cdLabel = `${cdSec}s`;
              const shieldCap = Math.round(
                effectiveStats.maxHp * getHeroShieldCapPct(state.ascendedClass)
              );
              const shieldBlocked = isShieldSkillBlockedByCap(skill, heroShield, shieldCap);
              const ready = cd <= 0 && !shieldBlocked && !defeated && !isReclearOutOfEnergy;

              return (
                <div
                  key={skill.id}
                  className={`pixel-btn relative flex items-center gap-1 rounded-lg border-2 transition-all overflow-hidden ${
                    ready
                      ? 'bg-[#252B3B] border-[#0B0E14] hover:border-slate-500'
                      : 'bg-[#141822] border-[#0B0E14] opacity-70'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => castSkill(skill)}
                    disabled={!ready}
                    title={
                      shieldBlocked
                        ? `${skill.name} · Shield at cap (${formatCompact(shieldCap)} HP)`
                        : `${skill.name} · ${scaled.flatAtk} + ${scaled.atkPercent}% ATK · ${cdLabel} CD`
                    }
                    className="flex items-center gap-1.5 px-1.5 py-1 min-w-0 flex-1 text-left disabled:cursor-not-allowed"
                  >
                    <div className="shrink-0">
                      <SkillEmblem
                        skill={skill}
                        size={22}
                        level={lv}
                        rarity={rarity}
                        stars={stars}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] font-bold text-slate-100 leading-tight truncate">
                        {skill.name}
                      </div>
                      <div className="text-[8px] font-mono-num text-slate-400 leading-tight">
                        {index + 1} · {shieldBlocked && cd <= 0 ? <span className="text-cyan-300 font-bold">CAP</span> : cdLabel}
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setInspectedBattleSkill(skill);
                    }}
                    title={`Inspect ${skill.name}`}
                    className="flex items-center justify-center px-1 sm:pr-1.5 sm:pl-0.5 py-1.5 text-slate-400 hover:text-amber-200 shrink-0"
                  >
                    <Info className="w-3 h-3" />
                  </button>
                  {cd > 0 && (
                    <div className="pointer-events-none absolute inset-0 bg-[#0B0E14]/80 flex items-center justify-center text-amber-300 font-mono-num font-extrabold text-xs">
                      {cd.toFixed(1)}s
                    </div>
                  )}
                </div>
              );
            })}

            {/* Class Ultimate (Slot 4) */}
            {(() => {
              const ult = activeLoadout.ult;
              const ultCd = cooldowns[ult.id] ?? 0;
              const ultCdSec = getSkillCooldownSec(ult);
              const ultReady =
                lightCharge >= 100 && ultCd <= 0 && ultChannelSec <= 0 && !defeated && !isReclearOutOfEnergy;
              return (
                <div
                  key={ult.id}
                  className={`pixel-btn relative flex items-center gap-1 rounded-lg border-2 transition-all overflow-hidden ${
                    ultChannelSec > 0
                      ? 'bg-[#3A2B12] border-yellow-300 animate-pulse'
                      : ultReady
                      ? 'bg-[#2D2514] border-yellow-400 hover:brightness-110'
                      : 'bg-[#141822] border-[#0B0E14] opacity-75'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => castSkill(ult)}
                    disabled={!ultReady}
                    title={`${ult.name} · 100% Light + 1.1s Cast · ${ultCdSec}s CD`}
                    className="flex items-center gap-1.5 px-1.5 py-1 min-w-0 flex-1 text-left disabled:cursor-not-allowed"
                  >
                    <div className="shrink-0">
                      <SkillEmblem
                        skill={ult}
                        size={22}
                        level={state.skillLevels[ult.id] ?? 1}
                        rarity={state.skillRarities?.[ult.id] ?? (ult.requiresAct2 ? 'rare' : 'common')}
                        stars={state.skillStars?.[ult.id] ?? 0}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] font-bold text-yellow-200 leading-tight truncate">
                        {ult.name}
                      </div>
                      <div className="text-[8px] font-mono-num text-yellow-300/85 leading-tight">
                        4 · {ultCdSec}s
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setInspectedBattleSkill(ult);
                    }}
                    title={`Inspect ${ult.name}`}
                    className="flex items-center justify-center px-1 sm:pr-1.5 sm:pl-0.5 py-1.5 text-yellow-300/75 hover:text-yellow-200 shrink-0"
                  >
                    <Info className="w-3 h-3" />
                  </button>
                  {ultChannelSec > 0 ? (
                    <div className="pointer-events-none absolute inset-0 bg-[#0B0E14]/80 flex items-center justify-center text-yellow-300 font-mono-num font-extrabold text-[11px]">
                      CAST {ultChannelSec.toFixed(1)}s
                    </div>
                  ) : ultCd > 0 ? (
                    <div className="pointer-events-none absolute inset-0 bg-[#0B0E14]/80 flex items-center justify-center text-amber-300 font-mono-num font-extrabold text-[11px]">
                      {ultCd.toFixed(1)}s{lightCharge < 100 ? ` · ${lightCharge}%` : ''}
                    </div>
                  ) : lightCharge < 100 ? (
                    <div className="pointer-events-none absolute inset-0 bg-[#0B0E14]/75 flex items-center justify-center text-yellow-300 font-mono-num font-extrabold text-[11px]">
                      {lightCharge}%
                    </div>
                  ) : null}
                </div>
              );
            })()}
          </div>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setSkillsCollapsed(true);
              setSkillsPopupOpen(false);
            }}
            title="Collapse skill bar to maximize battle view"
            aria-label="Collapse skill bar"
            className="px-2 rounded-lg bg-[#141822] hover:bg-[#22293A] border border-slate-700 text-slate-300 hover:text-white flex items-center justify-center shrink-0 transition-colors"
          >
            <ChevronDown className="w-4 h-4" />
          </button>
        </div>
      )}

      {inspectedBattleSkill && (() => {
        const sk = inspectedBattleSkill;
        const lv = state.skillLevels[sk.id] ?? 1;
        const rarity = state.skillRarities?.[sk.id] ?? (sk.requiresAct2 ? 'rare' : 'common');
        const stars = state.skillStars?.[sk.id] ?? 0;
        const scaled = getSkillScaling(sk, lv, rarity, stars);
        const cdSec = getSkillCooldownSec(sk);
        return (
          <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onClick={() => setInspectedBattleSkill(null)}>
            <div
              className="w-full max-w-sm rounded-2xl bg-[#181E2B] border-2 border-[#B9D86A]/70 shadow-2xl p-4 text-white space-y-3"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <SkillEmblem skill={sk} size={40} level={lv} rarity={rarity} stars={stars} />
                  <div className="min-w-0">
                    <div className="text-sm font-extrabold font-pixel text-white truncate">
                      {sk.name}
                    </div>
                    <div className="text-[10px] font-mono-num text-slate-300">
                      {sk.element} · Lv.{lv} · {sk.isUltimate ? `Ultimate · 100% Light · 1.1s Cast · ${cdSec}s CD` : `${cdSec}s Cooldown`}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setInspectedBattleSkill(null)}
                  className="p-1 rounded-lg bg-[#0B0E14] border border-slate-700 text-slate-300 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {(scaled.shieldPercent || scaled.healPercent || sk.cleanseCount || sk.lightGain || sk.bonusCdrSec || sk.bonusFromDefPct || sk.bonusVsStaggeredPct || sk.applyDebuff || sk.applySelfBuff) && (
                <div className="space-y-1.5 text-xs text-slate-200 bg-[#0F131C] border border-slate-800 rounded-xl p-2.5">
                  {scaled.shieldPercent ? (
                    <div className="text-cyan-300 font-semibold">
                      Grants a {scaled.shieldPercent}% Max HP Shield (non-stacking, {HERO_SHIELD_DURATION_SEC}s duration, {Math.round(getHeroShieldCapPct(state.ascendedClass) * 100)}% class cap).
                    </div>
                  ) : null}
                  {scaled.healPercent ? (
                    <div className="text-emerald-300 font-semibold">
                      Restores {scaled.healPercent}% Max HP on cast.
                    </div>
                  ) : null}
                  {sk.cleanseCount ? (
                    <div className="text-teal-300 font-semibold">
                      Cleanses up to {sk.cleanseCount} debuff{sk.cleanseCount > 1 ? 's' : ''}.
                    </div>
                  ) : null}
                  {sk.lightGain ? (
                    <div className="text-amber-300 font-semibold">
                      Generates +{sk.lightGain}% bonus Light Charge.
                    </div>
                  ) : null}
                  {sk.bonusCdrSec ? (
                    <div className="text-violet-300 font-semibold">
                      Reduces other non-CDR normal skill cooldowns by {sk.bonusCdrSec}s (min 55% CD).
                    </div>
                  ) : null}
                  {sk.bonusFromDefPct ? (
                    <div className="text-sky-300 font-semibold">
                      Adds +{sk.bonusFromDefPct}% Hero DEF to strike power.
                    </div>
                  ) : null}
                  {sk.bonusVsStaggeredPct ? (
                    <div className="text-rose-300 font-semibold">
                      +{sk.bonusVsStaggeredPct}% bonus damage vs Staggered targets.
                    </div>
                  ) : null}
                  {sk.applyDebuff && (
                    <div>
                      <span className="font-bold" style={{ color: sk.applyDebuff.color }}>
                        {sk.applyDebuff.name}:
                      </span>{' '}
                      {sk.applyDebuff.desc}
                    </div>
                  )}
                  {sk.applySelfBuff && (
                    <div>
                      <span className="font-bold" style={{ color: sk.applySelfBuff.color }}>
                        {sk.applySelfBuff.name}:
                      </span>{' '}
                      {sk.applySelfBuff.desc}
                    </div>
                  )}
                </div>
              )}
              <div className="grid grid-cols-3 gap-1.5 text-center font-mono-num text-[11px]">
                <div className="p-2 rounded-lg bg-[#10141E] border border-slate-800">
                  <div className="text-[9px] text-slate-400">ATK %</div>
                  <div className="font-extrabold text-[#B9D86A]">{scaled.atkPercent}%</div>
                </div>
                <div className="p-2 rounded-lg bg-[#10141E] border border-slate-800">
                  <div className="text-[9px] text-slate-400">Flat DMG</div>
                  <div className="font-extrabold text-amber-300">+{scaled.flatAtk}</div>
                </div>
                <div className="p-2 rounded-lg bg-[#10141E] border border-slate-800">
                  <div className="text-[9px] text-slate-400">Hits</div>
                  <div className="font-extrabold text-sky-300">{sk.hits}×</div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {inspectedEnemyData && (
        <EnemyInspectorModal
          enemy={inspectedEnemyData}
          biome={activeStage.biome}
          isFocused={focusedEnemy?.uid === inspectedEnemyData.uid}
          onFocusTarget={() => setFocusedUid(inspectedEnemyData.uid)}
          onClose={() => setInspectedUid(null)}
        />
      )}
      {inspectingHero && (
        <HeroInspectorModal
          state={state}
          stats={effectiveStats}
          heroHp={heroHp}
          lightCharge={lightCharge}
          effects={heroEffects}
          onClose={() => setInspectingHero(false)}
        />
      )}
    </div>
  );
};
