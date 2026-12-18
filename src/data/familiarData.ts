import {
  ComputedStats,
  FamiliarDef,
  FamiliarSkillNodeDef,
  FamiliarSkillNodeId,
  GameState,
} from '../types/game';

/**
 * Familiar Skill & Stat Trees — Overhauled Multi-Branch Architecture (Part 1 + Part 2)
 *
 * Each Familiar has 16 interconnected nodes split across 2 Parts (8 nodes per Part):
 * - Part 1 (Awakening Bond):
 *   - Core (`root`) -> 3 specialized branches:
 *     1. Left (`familiar`): Familiar Assist DMG, Crit Rate/DMG, & Cooldown reduction.
 *     2. Center (`tactical`): Combat Substats & Assist utility (Armor Break, Lifesteal, Status Resist).
 *     3. Right (`hero`): Primary Hero ATK/DEF/HP/SPD, Crit & Light Charge bonuses.
 *   - Converges into Part 1 Capstone (`capstone`).
 * - Part 2 (Ascended Covenant — unlocks once ALL Part 1 nodes for that Familiar reach max rank):
 *   - Ascended Core (`p2_root`) -> 3 Ascended branches (`p2_fam_*`, `p2_tac_*`, `p2_hero_*`) -> Transcendent Capstone (`p2_capstone`).
 *
 * Non-active hatched Familiars also contribute passive Roster Resonance (base 10%, up to 15% with Part 2)
 * of their scaled Hero Bond & Tactical stat-tree bonuses.
 */
export const FAMILIAR_TREE_HERO_STAT_SCALE = 0.35;
export const FAMILIAR_TREE_ASSIST_POWER_SCALE = 0.3;
export const FAMILIAR_TREE_RESONANCE_BASE = 0.1;
export const FAMILIAR_TREE_RESONANCE_CAP = 0.15;
export const FAMILIAR_TREE_RESONANCE_BONUS_SCALE = 0.5;

export const FAMILIAR_SKILL_TREES: Record<string, FamiliarSkillNodeDef[]> = {
  lumihorn: [
    // ================= PART 1 =================
    {
      id: 'root',
      page: 1,
      name: 'Astral Attunement',
      branch: 'core',
      maxRank: 3,
      costDewBase: 2,
      costDewStep: 1,
      summary: 'Familiar +10% Assist DMG & +2 Light · Hero +2% ATK & +2% SPD per rank',
      famPowerPctPerRank: 10,
      famBonusLightPerRank: 2,
      heroAtkPctPerRank: 2,
      heroSpdPctPerRank: 2,
    },
    {
      id: 'fam_1',
      page: 1,
      name: 'Prism Pulse',
      branch: 'familiar',
      maxRank: 3,
      requires: [{ nodeId: 'root', minRank: 1 }],
      costDewBase: 3,
      costDewStep: 1,
      summary: 'Familiar +14% Assist DMG & +6% Familiar Crit Rate per rank',
      famPowerPctPerRank: 14,
      famCritRatePerRank: 6,
    },
    {
      id: 'tac_1',
      page: 1,
      name: 'Refracted Focus',
      branch: 'tactical',
      maxRank: 3,
      requires: [{ nodeId: 'root', minRank: 1 }],
      costDewBase: 3,
      costDewStep: 2,
      summary: 'Hero +2.5% Skill DMG & +2% DEF Pen · Familiar ignores 4% DEF per rank',
      heroSkillDmgPerRank: 2.5,
      heroDefPenPerRank: 2,
      famArmorBreakPctPerRank: 4,
    },
    {
      id: 'hero_1',
      page: 1,
      name: 'Twilight Conduit',
      branch: 'hero',
      maxRank: 3,
      requires: [{ nodeId: 'root', minRank: 1 }],
      costDewBase: 3,
      costDewStep: 1,
      summary: 'Hero +3% ATK & +5% Light Charge Gain per rank',
      heroAtkPctPerRank: 3,
      heroLightGainPerRank: 5,
    },
    {
      id: 'fam_2',
      page: 1,
      name: 'Starlight Resonance',
      branch: 'familiar',
      maxRank: 2,
      requires: [{ nodeId: 'fam_1', minRank: 1 }],
      costDewBase: 4,
      costDewStep: 3,
      costFruitBase: 1,
      costFruitStep: 1,
      summary: '+20% Familiar Crit DMG & +3 Assist Light per rank (Max: -1 Assist Turn)',
      famCritDmgPerRank: 20,
      famBonusLightPerRank: 3,
      famCooldownReduceAtMax: 1,
    },
    {
      id: 'tac_2',
      page: 1,
      name: 'Luminous Siphon',
      branch: 'tactical',
      maxRank: 2,
      requires: [{ nodeId: 'tac_1', minRank: 1 }],
      costDewBase: 4,
      costDewStep: 2,
      costFruitBase: 1,
      costFruitStep: 1,
      summary: 'Hero +3% Status Resist · Familiar Assist heals Hero for 8% of DMG dealt per rank',
      heroStatusResistPerRank: 3,
      famBonusLifestealPctPerRank: 8,
    },
    {
      id: 'hero_2',
      page: 1,
      name: 'Moonlit Precision',
      branch: 'hero',
      maxRank: 3,
      requires: [{ nodeId: 'hero_1', minRank: 1 }],
      costDewBase: 4,
      costDewStep: 2,
      costFruitBase: 1,
      costFruitStep: 1,
      summary: 'Hero +2% Crit Rate & +7% Crit DMG per rank',
      heroCritRatePerRank: 2,
      heroCritDmgPerRank: 7,
    },
    {
      id: 'capstone',
      page: 1,
      name: 'Synchronized Eclipse',
      branch: 'capstone',
      maxRank: 2,
      requires: [
        { nodeId: 'fam_2', minRank: 1 },
        { nodeId: 'tac_2', minRank: 1 },
        { nodeId: 'hero_2', minRank: 1 },
      ],
      costDewBase: 6,
      costDewStep: 3,
      costFruitBase: 2,
      costFruitStep: 1,
      costShardsBase: 4,
      summary: 'Familiar +20% Assist DMG · Hero +3% All Stats & +3% Skill DMG per rank',
      famPowerPctPerRank: 20,
      heroAtkPctPerRank: 3,
      heroDefPctPerRank: 3,
      heroHpPctPerRank: 3,
      heroSpdPctPerRank: 3,
      heroSkillDmgPerRank: 3,
    },

    // ================= PART 2 (UNLOCKED AFTER PART 1 COMPLETE) =================
    {
      id: 'p2_root',
      page: 2,
      name: 'Celestial Crown',
      branch: 'core',
      maxRank: 3,
      requiresPart1Complete: true,
      costDewBase: 7,
      costDewStep: 2,
      costFruitBase: 2,
      costFruitStep: 1,
      summary: 'Familiar +14% Assist DMG & +3 Light · Hero +3% ATK, +3% SPD & +2% Skill DMG per rank',
      famPowerPctPerRank: 14,
      famBonusLightPerRank: 3,
      heroAtkPctPerRank: 3,
      heroSpdPctPerRank: 3,
      heroSkillDmgPerRank: 2,
    },
    {
      id: 'p2_fam_1',
      page: 2,
      name: 'Nova Prism',
      branch: 'familiar',
      maxRank: 3,
      requires: [{ nodeId: 'p2_root', minRank: 1 }],
      costDewBase: 8,
      costDewStep: 3,
      costFruitBase: 2,
      costFruitStep: 1,
      summary: 'Familiar +18% Assist DMG & +6% Familiar Crit Rate per rank',
      famPowerPctPerRank: 18,
      famCritRatePerRank: 6,
    },
    {
      id: 'p2_tac_1',
      page: 2,
      name: 'Astral Piercing',
      branch: 'tactical',
      maxRank: 3,
      requires: [{ nodeId: 'p2_root', minRank: 1 }],
      costDewBase: 8,
      costDewStep: 3,
      costFruitBase: 2,
      costFruitStep: 1,
      summary: 'Hero +2.5% DEF Pen & +3% Skill DMG · Familiar ignores +6% DEF per rank',
      heroDefPenPerRank: 2.5,
      heroSkillDmgPerRank: 3,
      famArmorBreakPctPerRank: 6,
    },
    {
      id: 'p2_hero_1',
      page: 2,
      name: 'Sovereign Radiance',
      branch: 'hero',
      maxRank: 3,
      requires: [{ nodeId: 'p2_root', minRank: 1 }],
      costDewBase: 8,
      costDewStep: 3,
      costFruitBase: 2,
      costFruitStep: 1,
      summary: 'Hero +4% ATK, +3% HP & +5% Light Charge Gain per rank',
      heroAtkPctPerRank: 4,
      heroHpPctPerRank: 3,
      heroLightGainPerRank: 5,
    },
    {
      id: 'p2_fam_2',
      page: 2,
      name: 'Halo Surge',
      branch: 'familiar',
      maxRank: 2,
      requires: [{ nodeId: 'p2_fam_1', minRank: 1 }],
      costDewBase: 10,
      costDewStep: 4,
      costFruitBase: 3,
      costFruitStep: 2,
      costShardsBase: 6,
      summary: '+25% Familiar Crit DMG, +4 Assist Light & +2% Hero Heal per rank',
      famCritDmgPerRank: 25,
      famBonusLightPerRank: 4,
      famBonusHealPctPerRank: 2,
    },
    {
      id: 'p2_tac_2',
      page: 2,
      name: 'Harmonic Veil',
      branch: 'tactical',
      maxRank: 2,
      requires: [{ nodeId: 'p2_tac_1', minRank: 1 }],
      costDewBase: 10,
      costDewStep: 4,
      costFruitBase: 3,
      costFruitStep: 2,
      costShardsBase: 6,
      summary: 'Hero +2.5% DMG Red & +4% Status Resist per rank (Max: +5% Roster Resonance)',
      heroDmgRedPerRank: 2.5,
      heroStatusResistPerRank: 4,
      rosterResonanceBonusAtMax: 0.05,
    },
    {
      id: 'p2_hero_2',
      page: 2,
      name: 'Eclipse Mastery',
      branch: 'hero',
      maxRank: 3,
      requires: [{ nodeId: 'p2_hero_1', minRank: 1 }],
      costDewBase: 10,
      costDewStep: 3,
      costFruitBase: 3,
      costFruitStep: 1,
      summary: 'Hero +2% Crit Rate, +8% Crit DMG & +2% Lifesteal per rank',
      heroCritRatePerRank: 2,
      heroCritDmgPerRank: 8,
      heroLifestealPerRank: 2,
    },
    {
      id: 'p2_capstone',
      page: 2,
      name: 'Astral Convergence',
      branch: 'capstone',
      maxRank: 2,
      requires: [
        { nodeId: 'p2_fam_2', minRank: 1 },
        { nodeId: 'p2_tac_2', minRank: 1 },
        { nodeId: 'p2_hero_2', minRank: 1 },
      ],
      costDewBase: 14,
      costDewStep: 5,
      costFruitBase: 4,
      costFruitStep: 2,
      costShardsBase: 10,
      summary: 'Familiar +28% Assist DMG & +10% Assist Lifesteal · Hero +4% All Stats & +4% Skill DMG per rank',
      famPowerPctPerRank: 28,
      famBonusLifestealPctPerRank: 10,
      heroAtkPctPerRank: 4,
      heroDefPctPerRank: 4,
      heroHpPctPerRank: 4,
      heroSpdPctPerRank: 4,
      heroSkillDmgPerRank: 4,
    },
  ],

  emberkit: [
    // ================= PART 1 =================
    {
      id: 'root',
      page: 1,
      name: 'Kindled Fang',
      branch: 'core',
      maxRank: 3,
      costDewBase: 2,
      costDewStep: 1,
      summary: 'Familiar +12% Assist DMG · Hero +3% ATK & +1.5% Crit Rate per rank',
      famPowerPctPerRank: 12,
      heroAtkPctPerRank: 3,
      heroCritRatePerRank: 1.5,
    },
    {
      id: 'fam_1',
      page: 1,
      name: 'Wildfire Claw',
      branch: 'familiar',
      maxRank: 3,
      requires: [{ nodeId: 'root', minRank: 1 }],
      costDewBase: 3,
      costDewStep: 1,
      summary: 'Familiar +16% Assist DMG & +7% Familiar Crit Rate per rank',
      famPowerPctPerRank: 16,
      famCritRatePerRank: 7,
    },
    {
      id: 'tac_1',
      page: 1,
      name: 'Searing Rend',
      branch: 'tactical',
      maxRank: 3,
      requires: [{ nodeId: 'root', minRank: 1 }],
      costDewBase: 3,
      costDewStep: 2,
      summary: 'Hero +2.5% DEF Pen · Familiar ignores +5% DEF per rank',
      heroDefPenPerRank: 2.5,
      famArmorBreakPctPerRank: 5,
    },
    {
      id: 'hero_1',
      page: 1,
      name: 'Blazing Pact',
      branch: 'hero',
      maxRank: 3,
      requires: [{ nodeId: 'root', minRank: 1 }],
      costDewBase: 3,
      costDewStep: 1,
      summary: 'Hero +4% ATK & +8% Crit DMG per rank',
      heroAtkPctPerRank: 4,
      heroCritDmgPerRank: 8,
    },
    {
      id: 'fam_2',
      page: 1,
      name: 'Solar Blitz',
      branch: 'familiar',
      maxRank: 2,
      requires: [{ nodeId: 'fam_1', minRank: 1 }],
      costDewBase: 4,
      costDewStep: 3,
      costFruitBase: 1,
      costFruitStep: 1,
      summary: '+24% Familiar Crit DMG per rank (Max: -1 Assist Turn)',
      famCritDmgPerRank: 24,
      famCooldownReduceAtMax: 1,
    },
    {
      id: 'tac_2',
      page: 1,
      name: 'Smoldering Brand',
      branch: 'tactical',
      maxRank: 2,
      requires: [{ nodeId: 'tac_1', minRank: 1 }],
      costDewBase: 4,
      costDewStep: 2,
      costFruitBase: 1,
      costFruitStep: 1,
      summary: 'Hero +2% Lifesteal per rank (Max: Assist Burn lasts +1 Turn)',
      heroLifestealPerRank: 2,
      famBonusDebuffTurnsAtMax: 1,
    },
    {
      id: 'hero_2',
      page: 1,
      name: 'Scorched Tempo',
      branch: 'hero',
      maxRank: 3,
      requires: [{ nodeId: 'hero_1', minRank: 1 }],
      costDewBase: 4,
      costDewStep: 2,
      costFruitBase: 1,
      costFruitStep: 1,
      summary: 'Hero +2.5% Crit Rate & +3% SPD per rank',
      heroCritRatePerRank: 2.5,
      heroSpdPctPerRank: 3,
    },
    {
      id: 'capstone',
      page: 1,
      name: 'Sunflare Synchronization',
      branch: 'capstone',
      maxRank: 2,
      requires: [
        { nodeId: 'fam_2', minRank: 1 },
        { nodeId: 'tac_2', minRank: 1 },
        { nodeId: 'hero_2', minRank: 1 },
      ],
      costDewBase: 6,
      costDewStep: 3,
      costFruitBase: 2,
      costFruitStep: 1,
      costShardsBase: 4,
      summary: 'Familiar +22% Assist DMG · Hero +4% ATK, +3% DEF/HP & +8% Crit DMG per rank',
      famPowerPctPerRank: 22,
      heroAtkPctPerRank: 4,
      heroDefPctPerRank: 3,
      heroHpPctPerRank: 3,
      heroCritDmgPerRank: 8,
    },

    // ================= PART 2 =================
    {
      id: 'p2_root',
      page: 2,
      name: 'Inferno Mantle',
      branch: 'core',
      maxRank: 3,
      requiresPart1Complete: true,
      costDewBase: 7,
      costDewStep: 2,
      costFruitBase: 2,
      costFruitStep: 1,
      summary: 'Familiar +15% Assist DMG · Hero +4% ATK & +2.5% Skill DMG per rank',
      famPowerPctPerRank: 15,
      heroAtkPctPerRank: 4,
      heroSkillDmgPerRank: 2.5,
    },
    {
      id: 'p2_fam_1',
      page: 2,
      name: 'Cinder Fang',
      branch: 'familiar',
      maxRank: 3,
      requires: [{ nodeId: 'p2_root', minRank: 1 }],
      costDewBase: 8,
      costDewStep: 3,
      costFruitBase: 2,
      costFruitStep: 1,
      summary: 'Familiar +20% Assist DMG & +6% Familiar Crit Rate per rank',
      famPowerPctPerRank: 20,
      famCritRatePerRank: 6,
    },
    {
      id: 'p2_tac_1',
      page: 2,
      name: 'Crucible Bite',
      branch: 'tactical',
      maxRank: 3,
      requires: [{ nodeId: 'p2_root', minRank: 1 }],
      costDewBase: 8,
      costDewStep: 3,
      costFruitBase: 2,
      costFruitStep: 1,
      summary: 'Hero +3% DEF Pen & +2% Crit Rate · Familiar ignores +6% DEF per rank',
      heroDefPenPerRank: 3,
      heroCritRatePerRank: 2,
      famArmorBreakPctPerRank: 6,
    },
    {
      id: 'p2_hero_1',
      page: 2,
      name: 'Pyreheart Pact',
      branch: 'hero',
      maxRank: 3,
      requires: [{ nodeId: 'p2_root', minRank: 1 }],
      costDewBase: 8,
      costDewStep: 3,
      costFruitBase: 2,
      costFruitStep: 1,
      summary: 'Hero +5% ATK & +3% SPD per rank',
      heroAtkPctPerRank: 5,
      heroSpdPctPerRank: 3,
    },
    {
      id: 'p2_fam_2',
      page: 2,
      name: 'Meteor Pounce',
      branch: 'familiar',
      maxRank: 2,
      requires: [{ nodeId: 'p2_fam_1', minRank: 1 }],
      costDewBase: 10,
      costDewStep: 4,
      costFruitBase: 3,
      costFruitStep: 2,
      costShardsBase: 6,
      summary: '+28% Familiar Crit DMG & +10% Assist Lifesteal per rank',
      famCritDmgPerRank: 28,
      famBonusLifestealPctPerRank: 10,
    },
    {
      id: 'p2_tac_2',
      page: 2,
      name: 'Crimson Leech',
      branch: 'tactical',
      maxRank: 2,
      requires: [{ nodeId: 'p2_tac_1', minRank: 1 }],
      costDewBase: 10,
      costDewStep: 4,
      costFruitBase: 3,
      costFruitStep: 2,
      costShardsBase: 6,
      summary: 'Hero +2.5% Lifesteal & +3% Skill DMG per rank (Max: +5% Roster Resonance)',
      heroLifestealPerRank: 2.5,
      heroSkillDmgPerRank: 3,
      rosterResonanceBonusAtMax: 0.05,
    },
    {
      id: 'p2_hero_2',
      page: 2,
      name: 'Sunstroke Fury',
      branch: 'hero',
      maxRank: 3,
      requires: [{ nodeId: 'p2_hero_1', minRank: 1 }],
      costDewBase: 10,
      costDewStep: 3,
      costFruitBase: 3,
      costFruitStep: 1,
      summary: 'Hero +2.5% Crit Rate & +10% Crit DMG per rank',
      heroCritRatePerRank: 2.5,
      heroCritDmgPerRank: 10,
    },
    {
      id: 'p2_capstone',
      page: 2,
      name: 'Solar Cataclysm',
      branch: 'capstone',
      maxRank: 2,
      requires: [
        { nodeId: 'p2_fam_2', minRank: 1 },
        { nodeId: 'p2_tac_2', minRank: 1 },
        { nodeId: 'p2_hero_2', minRank: 1 },
      ],
      costDewBase: 14,
      costDewStep: 5,
      costFruitBase: 4,
      costFruitStep: 2,
      costShardsBase: 10,
      summary: 'Familiar +32% Assist DMG · Hero +5% ATK, +3% DEF/HP, +10% Crit DMG & +3% DEF Pen per rank',
      famPowerPctPerRank: 32,
      heroAtkPctPerRank: 5,
      heroDefPctPerRank: 3,
      heroHpPctPerRank: 3,
      heroCritDmgPerRank: 10,
      heroDefPenPerRank: 3,
    },
  ],

  mossbear: [
    // ================= PART 1 =================
    {
      id: 'root',
      page: 1,
      name: 'Earthen Fur',
      branch: 'core',
      maxRank: 3,
      costDewBase: 2,
      costDewStep: 1,
      summary: 'Familiar +10% Assist DMG & +2% Heal · Hero +3% DEF & +3% Max HP per rank',
      famPowerPctPerRank: 10,
      famBonusHealPctPerRank: 2,
      heroDefPctPerRank: 3,
      heroHpPctPerRank: 3,
    },
    {
      id: 'fam_1',
      page: 1,
      name: 'Bramble Slam',
      branch: 'familiar',
      maxRank: 3,
      requires: [{ nodeId: 'root', minRank: 1 }],
      costDewBase: 3,
      costDewStep: 1,
      summary: 'Familiar +14% Assist DMG & +2% Hero Heal per rank',
      famPowerPctPerRank: 14,
      famBonusHealPctPerRank: 2,
    },
    {
      id: 'tac_1',
      page: 1,
      name: 'Briar Ward',
      branch: 'tactical',
      maxRank: 3,
      requires: [{ nodeId: 'root', minRank: 1 }],
      costDewBase: 3,
      costDewStep: 2,
      summary: 'Hero +2% DMG Reduction & +3% Status Resist per rank',
      heroDmgRedPerRank: 2,
      heroStatusResistPerRank: 3,
    },
    {
      id: 'hero_1',
      page: 1,
      name: 'Bulwark Bond',
      branch: 'hero',
      maxRank: 3,
      requires: [{ nodeId: 'root', minRank: 1 }],
      costDewBase: 3,
      costDewStep: 1,
      summary: 'Hero +5% DEF & +4% Max HP per rank',
      heroDefPctPerRank: 5,
      heroHpPctPerRank: 4,
    },
    {
      id: 'fam_2',
      page: 1,
      name: 'Verdant Shelter',
      branch: 'familiar',
      maxRank: 2,
      requires: [{ nodeId: 'fam_1', minRank: 1 }],
      costDewBase: 4,
      costDewStep: 3,
      costFruitBase: 1,
      costFruitStep: 1,
      summary: '+20% Familiar Crit DMG & +3% Hero Heal per rank (Max: -1 Assist Turn)',
      famCritDmgPerRank: 20,
      famBonusHealPctPerRank: 3,
      famCooldownReduceAtMax: 1,
    },
    {
      id: 'tac_2',
      page: 1,
      name: 'Thorncrown Sap',
      branch: 'tactical',
      maxRank: 2,
      requires: [{ nodeId: 'tac_1', minRank: 1 }],
      costDewBase: 4,
      costDewStep: 2,
      costFruitBase: 1,
      costFruitStep: 1,
      summary: 'Hero +2% Lifesteal per rank (Max: Assist Weaken lasts +1 Turn)',
      heroLifestealPerRank: 2,
      famBonusDebuffTurnsAtMax: 1,
    },
    {
      id: 'hero_2',
      page: 1,
      name: 'Living Root',
      branch: 'hero',
      maxRank: 3,
      requires: [{ nodeId: 'hero_1', minRank: 1 }],
      costDewBase: 4,
      costDewStep: 2,
      costFruitBase: 1,
      costFruitStep: 1,
      summary: 'Hero +3% ATK & +4% Light Charge Gain per rank',
      heroAtkPctPerRank: 3,
      heroLightGainPerRank: 4,
    },
    {
      id: 'capstone',
      page: 1,
      name: 'Grove Bastion',
      branch: 'capstone',
      maxRank: 2,
      requires: [
        { nodeId: 'fam_2', minRank: 1 },
        { nodeId: 'tac_2', minRank: 1 },
        { nodeId: 'hero_2', minRank: 1 },
      ],
      costDewBase: 6,
      costDewStep: 3,
      costFruitBase: 2,
      costFruitStep: 1,
      costShardsBase: 4,
      summary: 'Familiar +18% DMG & +3% Heal · Hero +3% All Stats & +2% DMG Red per rank',
      famPowerPctPerRank: 18,
      famBonusHealPctPerRank: 3,
      heroAtkPctPerRank: 3,
      heroDefPctPerRank: 3,
      heroHpPctPerRank: 3,
      heroSpdPctPerRank: 3,
      heroDmgRedPerRank: 2,
    },

    // ================= PART 2 =================
    {
      id: 'p2_root',
      page: 2,
      name: 'Heartwood Shell',
      branch: 'core',
      maxRank: 3,
      requiresPart1Complete: true,
      costDewBase: 7,
      costDewStep: 2,
      costFruitBase: 2,
      costFruitStep: 1,
      summary: 'Familiar +14% DMG & +2% Heal · Hero +4% DEF, +4% HP & +1.5% DMG Red per rank',
      famPowerPctPerRank: 14,
      famBonusHealPctPerRank: 2,
      heroDefPctPerRank: 4,
      heroHpPctPerRank: 4,
      heroDmgRedPerRank: 1.5,
    },
    {
      id: 'p2_fam_1',
      page: 2,
      name: 'Titan Maul',
      branch: 'familiar',
      maxRank: 3,
      requires: [{ nodeId: 'p2_root', minRank: 1 }],
      costDewBase: 8,
      costDewStep: 3,
      costFruitBase: 2,
      costFruitStep: 1,
      summary: 'Familiar +18% Assist DMG & +5% Familiar Crit Rate per rank',
      famPowerPctPerRank: 18,
      famCritRatePerRank: 5,
    },
    {
      id: 'p2_tac_1',
      page: 2,
      name: 'Deepstone Carapace',
      branch: 'tactical',
      maxRank: 3,
      requires: [{ nodeId: 'p2_root', minRank: 1 }],
      costDewBase: 8,
      costDewStep: 3,
      costFruitBase: 2,
      costFruitStep: 1,
      summary: 'Hero +2% DMG Red & +4% Status Resist · Familiar ignores +4% DEF per rank',
      heroDmgRedPerRank: 2,
      heroStatusResistPerRank: 4,
      famArmorBreakPctPerRank: 4,
    },
    {
      id: 'p2_hero_1',
      page: 2,
      name: 'Ancient Bark',
      branch: 'hero',
      maxRank: 3,
      requires: [{ nodeId: 'p2_root', minRank: 1 }],
      costDewBase: 8,
      costDewStep: 3,
      costFruitBase: 2,
      costFruitStep: 1,
      summary: 'Hero +5% DEF & +5% Max HP per rank',
      heroDefPctPerRank: 5,
      heroHpPctPerRank: 5,
    },
    {
      id: 'p2_fam_2',
      page: 2,
      name: 'Springtide Mend',
      branch: 'familiar',
      maxRank: 2,
      requires: [{ nodeId: 'p2_fam_1', minRank: 1 }],
      costDewBase: 10,
      costDewStep: 4,
      costFruitBase: 3,
      costFruitStep: 2,
      costShardsBase: 6,
      summary: '+24% Familiar Crit DMG, +3% Hero Heal & +3 Assist Light per rank',
      famCritDmgPerRank: 24,
      famBonusHealPctPerRank: 3,
      famBonusLightPerRank: 3,
    },
    {
      id: 'p2_tac_2',
      page: 2,
      name: 'Vital Canopy',
      branch: 'tactical',
      maxRank: 2,
      requires: [{ nodeId: 'p2_tac_1', minRank: 1 }],
      costDewBase: 10,
      costDewStep: 4,
      costFruitBase: 3,
      costFruitStep: 2,
      costShardsBase: 6,
      summary: 'Hero +3% Lifesteal & +3% Skill DMG per rank (Max: +5% Roster Resonance)',
      heroLifestealPerRank: 3,
      heroSkillDmgPerRank: 3,
      rosterResonanceBonusAtMax: 0.05,
    },
    {
      id: 'p2_hero_2',
      page: 2,
      name: 'Unyielding Roots',
      branch: 'hero',
      maxRank: 3,
      requires: [{ nodeId: 'p2_hero_1', minRank: 1 }],
      costDewBase: 10,
      costDewStep: 3,
      costFruitBase: 3,
      costFruitStep: 1,
      summary: 'Hero +3% ATK, +5% Light Gain & +6% Crit DMG per rank',
      heroAtkPctPerRank: 3,
      heroLightGainPerRank: 5,
      heroCritDmgPerRank: 6,
    },
    {
      id: 'p2_capstone',
      page: 2,
      name: 'Worldtree Sanctuary',
      branch: 'capstone',
      maxRank: 2,
      requires: [
        { nodeId: 'p2_fam_2', minRank: 1 },
        { nodeId: 'p2_tac_2', minRank: 1 },
        { nodeId: 'p2_hero_2', minRank: 1 },
      ],
      costDewBase: 14,
      costDewStep: 5,
      costFruitBase: 4,
      costFruitStep: 2,
      costShardsBase: 10,
      summary: 'Familiar +25% DMG & +4% Heal · Hero +4% All Stats & +3% DMG Red per rank',
      famPowerPctPerRank: 25,
      famBonusHealPctPerRank: 4,
      heroAtkPctPerRank: 4,
      heroDefPctPerRank: 4,
      heroHpPctPerRank: 4,
      heroSpdPctPerRank: 4,
      heroDmgRedPerRank: 3,
    },
  ],

  zephyrowl: [
    // ================= PART 1 =================
    {
      id: 'root',
      page: 1,
      name: 'Gale Feather',
      branch: 'core',
      maxRank: 3,
      costDewBase: 2,
      costDewStep: 1,
      summary: 'Familiar +10% Assist DMG & +2 Light · Hero +4% SPD & +2% ATK per rank',
      famPowerPctPerRank: 10,
      famBonusLightPerRank: 2,
      heroSpdPctPerRank: 4,
      heroAtkPctPerRank: 2,
    },
    {
      id: 'fam_1',
      page: 1,
      name: 'Tempest Swoop',
      branch: 'familiar',
      maxRank: 3,
      requires: [{ nodeId: 'root', minRank: 1 }],
      costDewBase: 3,
      costDewStep: 1,
      summary: 'Familiar +15% AoE DMG & +6% Familiar Crit Rate per rank',
      famPowerPctPerRank: 15,
      famCritRatePerRank: 6,
    },
    {
      id: 'tac_1',
      page: 1,
      name: 'Shear Wind',
      branch: 'tactical',
      maxRank: 3,
      requires: [{ nodeId: 'root', minRank: 1 }],
      costDewBase: 3,
      costDewStep: 2,
      summary: 'Hero +2% Skill DMG & +2% DEF Pen · Familiar ignores +4% DEF per rank',
      heroSkillDmgPerRank: 2,
      heroDefPenPerRank: 2,
      famArmorBreakPctPerRank: 4,
    },
    {
      id: 'hero_1',
      page: 1,
      name: 'Tailwind Stride',
      branch: 'hero',
      maxRank: 3,
      requires: [{ nodeId: 'root', minRank: 1 }],
      costDewBase: 3,
      costDewStep: 1,
      summary: 'Hero +5% SPD & +4% Light Charge Gain per rank',
      heroSpdPctPerRank: 5,
      heroLightGainPerRank: 4,
    },
    {
      id: 'fam_2',
      page: 1,
      name: 'Cyclone Cadence',
      branch: 'familiar',
      maxRank: 2,
      requires: [{ nodeId: 'fam_1', minRank: 1 }],
      costDewBase: 4,
      costDewStep: 3,
      costFruitBase: 1,
      costFruitStep: 1,
      summary: '+20% Familiar Crit DMG & +3 Assist Light per rank (Max: -1 Assist Turn)',
      famCritDmgPerRank: 20,
      famBonusLightPerRank: 3,
      famCooldownReduceAtMax: 1,
    },
    {
      id: 'tac_2',
      page: 1,
      name: 'Jetstream Rhythm',
      branch: 'tactical',
      maxRank: 2,
      requires: [{ nodeId: 'tac_1', minRank: 1 }],
      costDewBase: 4,
      costDewStep: 2,
      costFruitBase: 1,
      costFruitStep: 1,
      summary: 'Hero +3% Status Resist per rank (Max: Assist Frenzy lasts +1 Turn)',
      heroStatusResistPerRank: 3,
      famBonusDebuffTurnsAtMax: 1,
    },
    {
      id: 'hero_2',
      page: 1,
      name: 'Keen Talons',
      branch: 'hero',
      maxRank: 3,
      requires: [{ nodeId: 'hero_1', minRank: 1 }],
      costDewBase: 4,
      costDewStep: 2,
      costFruitBase: 1,
      costFruitStep: 1,
      summary: 'Hero +3% ATK & +7% Crit DMG per rank',
      heroAtkPctPerRank: 3,
      heroCritDmgPerRank: 7,
    },
    {
      id: 'capstone',
      page: 1,
      name: 'Skycrest Covenant',
      branch: 'capstone',
      maxRank: 2,
      requires: [
        { nodeId: 'fam_2', minRank: 1 },
        { nodeId: 'tac_2', minRank: 1 },
        { nodeId: 'hero_2', minRank: 1 },
      ],
      costDewBase: 6,
      costDewStep: 3,
      costFruitBase: 2,
      costFruitStep: 1,
      costShardsBase: 4,
      summary: 'Familiar +20% AoE DMG · Hero +3% All Stats & +2% Crit Rate per rank',
      famPowerPctPerRank: 20,
      heroAtkPctPerRank: 3,
      heroDefPctPerRank: 3,
      heroHpPctPerRank: 3,
      heroSpdPctPerRank: 3,
      heroCritRatePerRank: 2,
    },

    // ================= PART 2 =================
    {
      id: 'p2_root',
      page: 2,
      name: 'Stratosphere Plume',
      branch: 'core',
      maxRank: 3,
      requiresPart1Complete: true,
      costDewBase: 7,
      costDewStep: 2,
      costFruitBase: 2,
      costFruitStep: 1,
      summary: 'Familiar +14% AoE DMG & +3 Light · Hero +5% SPD & +3% ATK per rank',
      famPowerPctPerRank: 14,
      famBonusLightPerRank: 3,
      heroSpdPctPerRank: 5,
      heroAtkPctPerRank: 3,
    },
    {
      id: 'p2_fam_1',
      page: 2,
      name: 'Typhoon Dive',
      branch: 'familiar',
      maxRank: 3,
      requires: [{ nodeId: 'p2_root', minRank: 1 }],
      costDewBase: 8,
      costDewStep: 3,
      costFruitBase: 2,
      costFruitStep: 1,
      summary: 'Familiar +18% AoE DMG & +6% Familiar Crit Rate per rank',
      famPowerPctPerRank: 18,
      famCritRatePerRank: 6,
    },
    {
      id: 'p2_tac_1',
      page: 2,
      name: 'Razor Squall',
      branch: 'tactical',
      maxRank: 3,
      requires: [{ nodeId: 'p2_root', minRank: 1 }],
      costDewBase: 8,
      costDewStep: 3,
      costFruitBase: 2,
      costFruitStep: 1,
      summary: 'Hero +2.5% DEF Pen & +3% Skill DMG · Familiar ignores +5% DEF per rank',
      heroDefPenPerRank: 2.5,
      heroSkillDmgPerRank: 3,
      famArmorBreakPctPerRank: 5,
    },
    {
      id: 'p2_hero_1',
      page: 2,
      name: 'Zephyr Sovereignty',
      branch: 'hero',
      maxRank: 3,
      requires: [{ nodeId: 'p2_root', minRank: 1 }],
      costDewBase: 8,
      costDewStep: 3,
      costFruitBase: 2,
      costFruitStep: 1,
      summary: 'Hero +5% SPD, +3% ATK & +5% Light Charge Gain per rank',
      heroSpdPctPerRank: 5,
      heroAtkPctPerRank: 3,
      heroLightGainPerRank: 5,
    },
    {
      id: 'p2_fam_2',
      page: 2,
      name: 'Vortex Gust',
      branch: 'familiar',
      maxRank: 2,
      requires: [{ nodeId: 'p2_fam_1', minRank: 1 }],
      costDewBase: 10,
      costDewStep: 4,
      costFruitBase: 3,
      costFruitStep: 2,
      costShardsBase: 6,
      summary: '+25% Familiar Crit DMG, +3 Assist Light & +8% Assist Lifesteal per rank',
      famCritDmgPerRank: 25,
      famBonusLightPerRank: 3,
      famBonusLifestealPctPerRank: 8,
    },
    {
      id: 'p2_tac_2',
      page: 2,
      name: 'Cloudstep Instinct',
      branch: 'tactical',
      maxRank: 2,
      requires: [{ nodeId: 'p2_tac_1', minRank: 1 }],
      costDewBase: 10,
      costDewStep: 4,
      costFruitBase: 3,
      costFruitStep: 2,
      costShardsBase: 6,
      summary: 'Hero +2% DMG Red & +4% Status Resist per rank (Max: +5% Roster Resonance)',
      heroDmgRedPerRank: 2,
      heroStatusResistPerRank: 4,
      rosterResonanceBonusAtMax: 0.05,
    },
    {
      id: 'p2_hero_2',
      page: 2,
      name: 'Aether Dive',
      branch: 'hero',
      maxRank: 3,
      requires: [{ nodeId: 'p2_hero_1', minRank: 1 }],
      costDewBase: 10,
      costDewStep: 3,
      costFruitBase: 3,
      costFruitStep: 1,
      summary: 'Hero +2.5% Crit Rate & +8% Crit DMG per rank',
      heroCritRatePerRank: 2.5,
      heroCritDmgPerRank: 8,
    },
    {
      id: 'p2_capstone',
      page: 2,
      name: 'Tempest Sovereign',
      branch: 'capstone',
      maxRank: 2,
      requires: [
        { nodeId: 'p2_fam_2', minRank: 1 },
        { nodeId: 'p2_tac_2', minRank: 1 },
        { nodeId: 'p2_hero_2', minRank: 1 },
      ],
      costDewBase: 14,
      costDewStep: 5,
      costFruitBase: 4,
      costFruitStep: 2,
      costShardsBase: 10,
      summary: 'Familiar +28% AoE DMG · Hero +4% All Stats, +3% Crit Rate & +4% Skill DMG per rank',
      famPowerPctPerRank: 28,
      heroAtkPctPerRank: 4,
      heroDefPctPerRank: 4,
      heroHpPctPerRank: 4,
      heroSpdPctPerRank: 4,
      heroCritRatePerRank: 3,
      heroSkillDmgPerRank: 4,
    },
  ],
};

export function getFamiliarSkillTree(familiarId: string): FamiliarSkillNodeDef[] {
  return FAMILIAR_SKILL_TREES[familiarId] ?? FAMILIAR_SKILL_TREES.lumihorn;
}

export function getFamiliarSkillNodesForPage(
  familiarId: string,
  page: 1 | 2
): FamiliarSkillNodeDef[] {
  return getFamiliarSkillTree(familiarId).filter((n) => n.page === page);
}

export function getFamiliarNodeRank(
  trees: GameState['familiarSkillTrees'] | undefined,
  familiarId: string,
  nodeId: FamiliarSkillNodeId
): number {
  return Math.max(0, trees?.[familiarId]?.[nodeId] ?? 0);
}

export function getFamiliarPart1Progress(
  familiarId: string,
  trees: GameState['familiarSkillTrees'] | undefined
): { currentRanks: number; maxRanks: number; completed: boolean } {
  const part1Nodes = getFamiliarSkillNodesForPage(familiarId, 1);
  let currentRanks = 0;
  let maxRanks = 0;
  for (const node of part1Nodes) {
    maxRanks += node.maxRank;
    currentRanks += Math.min(node.maxRank, getFamiliarNodeRank(trees, familiarId, node.id));
  }
  return {
    currentRanks,
    maxRanks,
    completed: maxRanks > 0 && currentRanks >= maxRanks,
  };
}

export function isFamiliarPart1Complete(
  familiarId: string,
  trees: GameState['familiarSkillTrees'] | undefined
): boolean {
  return getFamiliarPart1Progress(familiarId, trees).completed;
}

export function isFamiliarNodeUnlocked(
  familiarId: string,
  nodeDef: FamiliarSkillNodeDef,
  trees: GameState['familiarSkillTrees'] | undefined
): boolean {
  if ((nodeDef.requiresPart1Complete || nodeDef.page === 2) && !isFamiliarPart1Complete(familiarId, trees)) {
    return false;
  }
  if (!nodeDef.requires || nodeDef.requires.length === 0) return true;
  return nodeDef.requires.every(
    (req) => getFamiliarNodeRank(trees, familiarId, req.nodeId) >= req.minRank
  );
}

export function getFamiliarSkillCost(
  nodeDef: FamiliarSkillNodeDef,
  currentRank: number
): { spiritDew: number; soulFruit: number; starShards: number } {
  const rank = Math.max(0, Math.floor(currentRank));
  return {
    spiritDew: nodeDef.costDewBase + rank * nodeDef.costDewStep,
    soulFruit: nodeDef.costFruitBase
      ? nodeDef.costFruitBase + rank * (nodeDef.costFruitStep ?? 0)
      : 0,
    starShards: nodeDef.costShardsBase ? nodeDef.costShardsBase * (rank + 1) : 0,
  };
}

/**
 * Familiar Level Scaling — Calibrated for Act I Cap (Lv.30) and Act II Cap (Lv.75)
 * Lv.1 -> 1.00x | Lv.30 -> 1.348x | Lv.75 -> 1.798x
 */
export function getFamiliarLevelScale(level: number): number {
  const lv = Math.max(1, Math.floor(level));
  if (lv <= 30) {
    return 1 + (lv - 1) * 0.012;
  }
  return 1 + 29 * 0.012 + (lv - 30) * 0.01;
}

export function getFamiliarTrainCost(currentLevel: number): {
  gold: number;
  spiritDew: number;
} {
  const lv = Math.max(1, Math.floor(currentLevel));
  if (lv <= 30) {
    return {
      gold: 100 + Math.round(lv * 45),
      spiritDew: Math.max(1, Math.floor((lv + 3) / 5)),
    };
  }
  return {
    gold: 1450 + Math.round((lv - 30) * 140),
    spiritDew: 6 + Math.floor((lv - 26) / 6),
  };
}

export function isFamiliarMilestoneUnlocked(
  fam: FamiliarDef,
  state: Pick<GameState, 'familiarUnlocked' | 'highestStage' | 'liberatedNodes'>
): boolean {
  if (!state.familiarUnlocked && (state.highestStage ?? 1) < 18) return false;
  if (fam.unlockStage <= 18) return true;
  if ((state.highestStage ?? 1) >= fam.unlockStage) return true;
  if (fam.id === 'emberkit' && state.liberatedNodes.includes('tidehollow')) return true;
  if (fam.id === 'mossbear' && state.liberatedNodes.includes('reef_trade_city')) return true;
  if (fam.id === 'zephyrowl' && state.liberatedNodes.includes('amberfin_pier')) return true;
  return false;
}

export interface FamiliarTreeSummary {
  famPowerPct: number;
  famCritRate: number;
  famCritDmg: number;
  famCooldownReduce: number;
  famBonusLight: number;
  famBonusHealPct: number;
  famArmorBreakPct: number;
  famBonusDebuffTurns: number;
  famBonusLifestealPct: number;
  rosterResonanceBonus: number;
  heroAtkPct: number;
  heroDefPct: number;
  heroHpPct: number;
  heroSpdPct: number;
  heroCritRate: number;
  heroCritDmg: number;
  heroLightGain: number;
  heroDefPen: number;
  heroSkillDmg: number;
  heroDmgRed: number;
  heroLifesteal: number;
  heroStatusResist: number;
}

export function summarizeFamiliarTree(
  familiarId: string,
  trees: GameState['familiarSkillTrees'] | undefined
): FamiliarTreeSummary {
  const nodes = getFamiliarSkillTree(familiarId);
  const out: FamiliarTreeSummary = {
    famPowerPct: 0,
    famCritRate: 0,
    famCritDmg: 0,
    famCooldownReduce: 0,
    famBonusLight: 0,
    famBonusHealPct: 0,
    famArmorBreakPct: 0,
    famBonusDebuffTurns: 0,
    famBonusLifestealPct: 0,
    rosterResonanceBonus: 0,
    heroAtkPct: 0,
    heroDefPct: 0,
    heroHpPct: 0,
    heroSpdPct: 0,
    heroCritRate: 0,
    heroCritDmg: 0,
    heroLightGain: 0,
    heroDefPen: 0,
    heroSkillDmg: 0,
    heroDmgRed: 0,
    heroLifesteal: 0,
    heroStatusResist: 0,
  };

  nodes.forEach((node) => {
    const rank = Math.min(node.maxRank, getFamiliarNodeRank(trees, familiarId, node.id));
    if (rank <= 0) return;
    out.famPowerPct += (node.famPowerPctPerRank ?? 0) * FAMILIAR_TREE_ASSIST_POWER_SCALE * rank;
    out.famCritRate += (node.famCritRatePerRank ?? 0) * FAMILIAR_TREE_HERO_STAT_SCALE * rank;
    out.famCritDmg += (node.famCritDmgPerRank ?? 0) * FAMILIAR_TREE_HERO_STAT_SCALE * rank;
    if (node.famCooldownReduceAtMax && rank >= node.maxRank) {
      out.famCooldownReduce += node.famCooldownReduceAtMax;
    }
    out.famBonusLight += (node.famBonusLightPerRank ?? 0) * 0.5 * rank;
    out.famBonusHealPct += (node.famBonusHealPctPerRank ?? 0) * 0.5 * rank;
    out.famArmorBreakPct += (node.famArmorBreakPctPerRank ?? 0) * 0.4 * rank;
    if (node.famBonusDebuffTurnsAtMax && rank >= node.maxRank) {
      out.famBonusDebuffTurns += node.famBonusDebuffTurnsAtMax;
    }
    out.famBonusLifestealPct += (node.famBonusLifestealPctPerRank ?? 0) * 0.5 * rank;
    if (node.rosterResonanceBonusAtMax && rank >= node.maxRank) {
      out.rosterResonanceBonus += node.rosterResonanceBonusAtMax * FAMILIAR_TREE_RESONANCE_BONUS_SCALE;
    }

    out.heroAtkPct += (node.heroAtkPctPerRank ?? 0) * FAMILIAR_TREE_HERO_STAT_SCALE * rank;
    out.heroDefPct += (node.heroDefPctPerRank ?? 0) * FAMILIAR_TREE_HERO_STAT_SCALE * rank;
    out.heroHpPct += (node.heroHpPctPerRank ?? 0) * FAMILIAR_TREE_HERO_STAT_SCALE * rank;
    out.heroSpdPct += (node.heroSpdPctPerRank ?? 0) * FAMILIAR_TREE_HERO_STAT_SCALE * rank;
    out.heroCritRate += (node.heroCritRatePerRank ?? 0) * FAMILIAR_TREE_HERO_STAT_SCALE * rank;
    out.heroCritDmg += (node.heroCritDmgPerRank ?? 0) * FAMILIAR_TREE_HERO_STAT_SCALE * rank;
    out.heroLightGain += (node.heroLightGainPerRank ?? 0) * FAMILIAR_TREE_HERO_STAT_SCALE * rank;
    out.heroDefPen += (node.heroDefPenPerRank ?? 0) * FAMILIAR_TREE_HERO_STAT_SCALE * rank;
    out.heroSkillDmg += (node.heroSkillDmgPerRank ?? 0) * FAMILIAR_TREE_HERO_STAT_SCALE * rank;
    out.heroDmgRed += (node.heroDmgRedPerRank ?? 0) * FAMILIAR_TREE_HERO_STAT_SCALE * rank;
    out.heroLifesteal += (node.heroLifestealPerRank ?? 0) * FAMILIAR_TREE_HERO_STAT_SCALE * rank;
    out.heroStatusResist += (node.heroStatusResistPerRank ?? 0) * FAMILIAR_TREE_HERO_STAT_SCALE * rank;
  });

  return out;
}

function fmtNodeVal(val: number): string {
  const rounded = Math.round(val * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

export function getFamiliarNodeEffectiveSummary(node: FamiliarSkillNodeDef): string {
  const famParts: string[] = [];
  const heroParts: string[] = [];
  const maxParts: string[] = [];

  if (node.famPowerPctPerRank) famParts.push(`+${fmtNodeVal(node.famPowerPctPerRank * FAMILIAR_TREE_ASSIST_POWER_SCALE)}% Assist DMG`);
  if (node.famCritRatePerRank) famParts.push(`+${fmtNodeVal(node.famCritRatePerRank * FAMILIAR_TREE_HERO_STAT_SCALE)}% Crit`);
  if (node.famCritDmgPerRank) famParts.push(`+${fmtNodeVal(node.famCritDmgPerRank * FAMILIAR_TREE_HERO_STAT_SCALE)}% Crit DMG`);
  if (node.famBonusLightPerRank) famParts.push(`+${fmtNodeVal(node.famBonusLightPerRank * 0.5)} Light`);
  if (node.famBonusHealPctPerRank) famParts.push(`+${fmtNodeVal(node.famBonusHealPctPerRank * 0.5)}% Heal`);
  if (node.famArmorBreakPctPerRank) famParts.push(`+${fmtNodeVal(node.famArmorBreakPctPerRank * 0.4)}% DEF Ignore`);
  if (node.famBonusLifestealPctPerRank) famParts.push(`+${fmtNodeVal(node.famBonusLifestealPctPerRank * 0.5)}% Leech`);

  if (node.heroAtkPctPerRank) heroParts.push(`+${fmtNodeVal(node.heroAtkPctPerRank * FAMILIAR_TREE_HERO_STAT_SCALE)}% ATK`);
  if (node.heroDefPctPerRank) heroParts.push(`+${fmtNodeVal(node.heroDefPctPerRank * FAMILIAR_TREE_HERO_STAT_SCALE)}% DEF`);
  if (node.heroHpPctPerRank) heroParts.push(`+${fmtNodeVal(node.heroHpPctPerRank * FAMILIAR_TREE_HERO_STAT_SCALE)}% HP`);
  if (node.heroSpdPctPerRank) heroParts.push(`+${fmtNodeVal(node.heroSpdPctPerRank * FAMILIAR_TREE_HERO_STAT_SCALE)}% SPD`);
  if (node.heroCritRatePerRank) heroParts.push(`+${fmtNodeVal(node.heroCritRatePerRank * FAMILIAR_TREE_HERO_STAT_SCALE)}% Crit`);
  if (node.heroCritDmgPerRank) heroParts.push(`+${fmtNodeVal(node.heroCritDmgPerRank * FAMILIAR_TREE_HERO_STAT_SCALE)}% Crit DMG`);
  if (node.heroLightGainPerRank) heroParts.push(`+${fmtNodeVal(node.heroLightGainPerRank * FAMILIAR_TREE_HERO_STAT_SCALE)}% Light Gain`);
  if (node.heroDefPenPerRank) heroParts.push(`+${fmtNodeVal(node.heroDefPenPerRank * FAMILIAR_TREE_HERO_STAT_SCALE)}% DEF Pen`);
  if (node.heroSkillDmgPerRank) heroParts.push(`+${fmtNodeVal(node.heroSkillDmgPerRank * FAMILIAR_TREE_HERO_STAT_SCALE)}% Skill DMG`);
  if (node.heroDmgRedPerRank) heroParts.push(`+${fmtNodeVal(node.heroDmgRedPerRank * FAMILIAR_TREE_HERO_STAT_SCALE)}% DMG Red`);
  if (node.heroLifestealPerRank) heroParts.push(`+${fmtNodeVal(node.heroLifestealPerRank * FAMILIAR_TREE_HERO_STAT_SCALE)}% Lifesteal`);
  if (node.heroStatusResistPerRank) heroParts.push(`+${fmtNodeVal(node.heroStatusResistPerRank * FAMILIAR_TREE_HERO_STAT_SCALE)}% Status Res`);

  if (node.famCooldownReduceAtMax) maxParts.push(`-${node.famCooldownReduceAtMax}T Assist CD`);
  if (node.famBonusDebuffTurnsAtMax) maxParts.push(`+${node.famBonusDebuffTurnsAtMax}T Debuff`);
  if (node.rosterResonanceBonusAtMax) {
    maxParts.push(`+${fmtNodeVal(node.rosterResonanceBonusAtMax * FAMILIAR_TREE_RESONANCE_BONUS_SCALE * 100)}% Roster Resonance`);
  }

  const chunks: string[] = [];
  if (famParts.length > 0) chunks.push(`Familiar ${famParts.join(' & ')} / rank`);
  if (heroParts.length > 0) chunks.push(`Hero ${heroParts.join(' & ')} / rank`);
  if (maxParts.length > 0) chunks.push(`Max rank: ${maxParts.join(' & ')}`);
  return chunks.length > 0 ? chunks.join(' · ') : node.summary;
}

export interface ComputedFamiliarHeroBonuses {
  heroAtkPct: number;
  heroDefPct: number;
  heroHpPct: number;
  heroSpdPct: number;
  heroCritRate: number;
  heroCritDmg: number;
  heroLightGain: number;
  heroDefPen: number;
  heroSkillDmg: number;
  heroDmgRed: number;
  heroLifesteal: number;
  heroStatusResist: number;
  resonanceCount: number;
  resonanceSharePct: number;
  activeTree: FamiliarTreeSummary;
}

export function computeFamiliarHeroBonuses(
  state: Pick<
    GameState,
    'familiarUnlocked' | 'activeFamiliarId' | 'ownedFamiliars' | 'familiarSkillTrees' | 'familiarStars'
  >,
  familiars: FamiliarDef[]
): ComputedFamiliarHeroBonuses {
  const emptyTree = summarizeFamiliarTree('lumihorn', undefined);
  if (!state.familiarUnlocked) {
    return {
      heroAtkPct: 0,
      heroDefPct: 0,
      heroHpPct: 0,
      heroSpdPct: 0,
      heroCritRate: 0,
      heroCritDmg: 0,
      heroLightGain: 0,
      heroDefPen: 0,
      heroSkillDmg: 0,
      heroDmgRed: 0,
      heroLifesteal: 0,
      heroStatusResist: 0,
      resonanceCount: 0,
      resonanceSharePct: Math.round(FAMILIAR_TREE_RESONANCE_BASE * 100),
      activeTree: emptyTree,
    };
  }

  const activeFam = state.activeFamiliarId
    ? familiars.find((f) => f.id === state.activeFamiliarId) ?? null
    : null;
  const activeLv = activeFam ? Math.max(1, state.ownedFamiliars[activeFam.id] ?? 1) : 0;
  const activeStars = activeFam ? Math.max(1, Math.min(5, state.familiarStars?.[activeFam.id] ?? 1)) : 1;
  const starMult = 1 + (activeStars - 1) * 0.04;
  const activeScale = activeFam ? getFamiliarLevelScale(activeLv) * starMult : 0;
  const activeTree = activeFam
    ? summarizeFamiliarTree(activeFam.id, state.familiarSkillTrees)
    : emptyTree;

  let heroAtkPct = activeFam ? activeFam.atkBonusPct * activeScale + activeTree.heroAtkPct : 0;
  let heroDefPct = activeFam ? activeFam.defBonusPct * activeScale + activeTree.heroDefPct : 0;
  let heroHpPct = activeFam ? activeFam.hpBonusPct * activeScale + activeTree.heroHpPct : 0;
  let heroSpdPct = activeFam ? activeFam.spdBonusPct * activeScale + activeTree.heroSpdPct : 0;
  let heroCritRate = activeFam
    ? activeFam.critBonusPct * activeScale * 0.4 + activeTree.heroCritRate
    : 0;
  let heroCritDmg = activeFam ? activeTree.heroCritDmg : 0;
  let heroLightGain = activeFam ? activeTree.heroLightGain : 0;
  let heroDefPen = activeFam ? activeTree.heroDefPen : 0;
  let heroSkillDmg = activeFam ? activeTree.heroSkillDmg : 0;
  let heroDmgRed = activeFam ? activeTree.heroDmgRed : 0;
  let heroLifesteal = activeFam ? activeTree.heroLifesteal : 0;
  let heroStatusResist = activeFam ? activeTree.heroStatusResist : 0;

  const resonanceShare = Math.min(
    FAMILIAR_TREE_RESONANCE_CAP,
    FAMILIAR_TREE_RESONANCE_BASE + activeTree.rosterResonanceBonus
  );

  // Passive Roster Resonance: benched hatched familiars share 25%–35% of their Skill & Stat Tree bonuses
  let resonanceCount = 0;
  familiars.forEach((fam) => {
    if (fam.id === activeFam?.id) return;
    if ((state.ownedFamiliars[fam.id] ?? 0) <= 0) return;
    resonanceCount += 1;
    const t = summarizeFamiliarTree(fam.id, state.familiarSkillTrees);
    heroAtkPct += t.heroAtkPct * resonanceShare;
    heroDefPct += t.heroDefPct * resonanceShare;
    heroHpPct += t.heroHpPct * resonanceShare;
    heroSpdPct += t.heroSpdPct * resonanceShare;
    heroCritRate += t.heroCritRate * resonanceShare;
    heroCritDmg += t.heroCritDmg * resonanceShare;
    heroLightGain += t.heroLightGain * resonanceShare;
    heroDefPen += t.heroDefPen * resonanceShare;
    heroSkillDmg += t.heroSkillDmg * resonanceShare;
    heroDmgRed += t.heroDmgRed * resonanceShare;
    heroLifesteal += t.heroLifesteal * resonanceShare;
    heroStatusResist += t.heroStatusResist * resonanceShare;
  });

  return {
    heroAtkPct: Number(heroAtkPct.toFixed(1)),
    heroDefPct: Number(heroDefPct.toFixed(1)),
    heroHpPct: Number(heroHpPct.toFixed(1)),
    heroSpdPct: Number(heroSpdPct.toFixed(1)),
    heroCritRate: Number(heroCritRate.toFixed(1)),
    heroCritDmg: Math.round(heroCritDmg),
    heroLightGain: Math.round(heroLightGain),
    heroDefPen: Number(heroDefPen.toFixed(1)),
    heroSkillDmg: Number(heroSkillDmg.toFixed(1)),
    heroDmgRed: Number(heroDmgRed.toFixed(1)),
    heroLifesteal: Number(heroLifesteal.toFixed(1)),
    heroStatusResist: Number(heroStatusResist.toFixed(1)),
    resonanceCount,
    resonanceSharePct: Math.round(resonanceShare * 100),
    activeTree,
  };
}

export interface FamiliarCombatProfile {
  familiar: FamiliarDef;
  level: number;
  powerMult: number;
  cooldownTurns: number;
  cooldownSec: number;
  effectiveAtkPct: number;
  effectiveAtk: number;
  critRate: number;
  critDmg: number;
  lightGain: number;
  healPct: number;
  armorBreakPct: number;
  bonusDebuffTurns: number;
  bonusLifestealPct: number;
  tree: FamiliarTreeSummary;
}

export function getFamiliarCombatProfile(
  fam: FamiliarDef,
  level: number,
  trees: GameState['familiarSkillTrees'] | undefined,
  heroStats: Pick<ComputedStats, 'atk' | 'critRate' | 'critDmg'>,
  stars = 1
): FamiliarCombatProfile {
  const safeLv = Math.max(1, level);
  const safeStars = Math.max(1, Math.min(5, stars));
  const starMult = 1 + (safeStars - 1) * 0.04;
  const tree = summarizeFamiliarTree(fam.id, trees);
  const levelScale = getFamiliarLevelScale(safeLv);
  const powerMult = Number((levelScale + (starMult - 1) + tree.famPowerPct / 100).toFixed(3));
  const cooldownTurns = Math.max(2, fam.assistCooldownTurns - tree.famCooldownReduce);
  const cooldownSec = Number((cooldownTurns * 3.0).toFixed(1));
  const effectiveAtkPct = Math.round(fam.assistAtkPct * powerMult);
  const effectiveAtk = Math.max(8, Math.round((heroStats.atk * effectiveAtkPct) / 100));
  const critRate = Math.min(55, Math.round(10 + fam.critBonusPct + tree.famCritRate));
  const critDmg = Math.round(140 + tree.famCritDmg);
  const lightGain = Math.round((fam.assistLightGain ?? 0) + tree.famBonusLight);
  const healPct = Number(((fam.assistHealPct ?? 0) + tree.famBonusHealPct).toFixed(1));

  return {
    familiar: fam,
    level: safeLv,
    powerMult,
    cooldownTurns,
    cooldownSec,
    effectiveAtkPct,
    effectiveAtk,
    critRate,
    critDmg,
    lightGain,
    healPct,
    armorBreakPct: Math.min(30, Number(tree.famArmorBreakPct.toFixed(1))),
    bonusDebuffTurns: tree.famBonusDebuffTurns,
    bonusLifestealPct: Number(tree.famBonusLifestealPct.toFixed(1)),
    tree,
  };
}
