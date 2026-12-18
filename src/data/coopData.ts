/**
 * Shared Co-op Multiplayer & Class Synergy definitions.
 * Kept self-contained (no enums, no extensionless runtime imports) so both
 * Vite/React on the client and Node.js (`node server.ts` / `tsx server.ts`)
 * can import it directly, and so each table maps cleanly to future server-side
 * scripting (e.g., Roblox ModuleScripts + RemoteEvents).
 */

export type CoopHeroClass = 'swordsman' | 'mage';
export type CoopAscensionId = 'knight' | 'assassin' | 'cleric' | 'sorcerer';
export type CoopRoleId = CoopAscensionId | CoopHeroClass;
export type CoopBossId = 'pelagos_valkor' | 'terravora_bramok' | 'terravora_abyssal';
export type CoopElement =
  | 'Earth'
  | 'Fire'
  | 'Water'
  | 'Air'
  | 'Light'
  | 'Void'
  | 'Shadow'
  | 'Blight'
  | 'Ash'
  | 'Chaos';

export interface ClassSynergyProfile {
  id: CoopRoleId;
  name: string;
  roleTitle: string;
  shortTag: string;
  accentColor: string;
  strength: string;
  weakness: string;
  teamJob: string;
  bestWith: string[];
}

export const CLASS_SYNERGY_PROFILES: Record<CoopRoleId, ClassSynergyProfile> = {
  knight: {
    id: 'knight',
    name: 'Knight',
    roleTitle: 'Vanguard / Tank',
    shortTag: 'TANK',
    accentColor: '#F59E0B',
    strength: 'Highest DEF, exclusive capped shield (38% HP), Taunt, and ally damage intercept.',
    weakness: 'Very low DPS; cannot clear boss enrage timers alone.',
    teamJob: 'Hold boss aggro, soak Tank Busters, and intercept 35% of party AoE damage.',
    bestWith: ['Cleric', 'Sorcerer', 'Assassin'],
  },
  cleric: {
    id: 'cleric',
    name: 'Cleric',
    roleTitle: 'Support / Healer',
    shortTag: 'HEAL',
    accentColor: '#34D399',
    strength: 'Party heals, debuff cleanses, Regen, Light Charge regen, and fallen-ally Revive.',
    weakness: 'Low direct DPS and no shields; fragile under focused boss strikes.',
    teamJob: 'Keep the Knight topped off, cleanse boss corruption, fuel ultimates, and revive downed allies.',
    bestWith: ['Knight', 'Sorcerer', 'Assassin'],
  },
  assassin: {
    id: 'assassin',
    name: 'Assassin',
    roleTitle: 'Striker / Enabler',
    shortTag: 'BREAK',
    accentColor: '#FB7185',
    strength: 'Fast self-buffs, high single-target DPS, heavy Stagger break, Armor Break, and Marked.',
    weakness: 'Low HP/DEF and no shields; falls quickly without aggro control.',
    teamJob: 'Shred boss DEF, apply Marked (+20–26% damage taken), and trigger Stagger Expose (+35% party damage).',
    bestWith: ['Sorcerer', 'Knight', 'Cleric'],
  },
  sorcerer: {
    id: 'sorcerer',
    name: 'Sorcerer',
    roleTitle: 'Artillery / Finisher',
    shortTag: 'BURST',
    accentColor: '#818CF8',
    strength: 'Highest burst DPS and Resonance Detonations (+22% bonus dmg + party Light Charge).',
    weakness: 'Zero shields, zero self-buffs, zero damage reduction, lowest DEF.',
    teamJob: 'Detonate boss debuffs placed by allies and melt the boss during Stagger windows.',
    bestWith: ['Knight', 'Assassin', 'Cleric'],
  },
  swordsman: {
    id: 'swordsman',
    name: 'Swordsman',
    roleTitle: 'Frontline Bruiser',
    shortTag: 'VAN',
    accentColor: '#38BDF8',
    strength: 'Balanced melee strikes and early Armor Break with light threat generation.',
    weakness: 'No dedicated party shield or sustain until Act II ascension.',
    teamJob: 'Help hold front-line pressure and shred boss armor.',
    bestWith: ['Cleric', 'Mage'],
  },
  mage: {
    id: 'mage',
    name: 'Mage',
    roleTitle: 'Arcane Caster',
    shortTag: 'DPS',
    accentColor: '#A78BFA',
    strength: 'Elemental multi-hit spells that detonate debuffs for bonus squad damage.',
    weakness: 'Low HP/DEF until supported by a dedicated tank and healer.',
    teamJob: 'Chain elemental bursts onto debuffed enemies.',
    bestWith: ['Knight', 'Swordsman'],
  },
};

export interface TeamSynergyBonus {
  id: 'iron_and_faith' | 'shadow_and_flame' | 'vanguard_line' | 'sanctified_surge' | 'full_quartet';
  name: string;
  requirement: string;
  summary: string;
  accentColor: string;
  healReceivedPct?: number;
  tauntBonusSec?: number;
  debuffedDmgPct?: number;
  interceptPct?: number;
  healLightBonus?: number;
  allHpPct?: number;
  allDmgPct?: number;
  allLightGainPct?: number;
  allStaggerPct?: number;
}

export const TEAM_SYNERGY_BONUSES: TeamSynergyBonus[] = [
  {
    id: 'iron_and_faith',
    name: 'Iron & Faith',
    requirement: 'Knight + Cleric',
    summary: '+12% party healing received & Knight Taunt/Intercept lasts +1.5s.',
    accentColor: '#34D399',
    healReceivedPct: 12,
    tauntBonusSec: 1.5,
  },
  {
    id: 'shadow_and_flame',
    name: 'Shadow & Flame',
    requirement: 'Assassin + Sorcerer',
    summary: '+18% damage against bosses afflicted by Marked or Armor Break.',
    accentColor: '#FB7185',
    debuffedDmgPct: 18,
  },
  {
    id: 'vanguard_line',
    name: 'Vanguard Line',
    requirement: 'Knight + Assassin or Sorcerer',
    summary: 'Knight skills intercept 35% of incoming AoE damage aimed at allies.',
    accentColor: '#F59E0B',
    interceptPct: 35,
  },
  {
    id: 'sanctified_surge',
    name: 'Sanctified Surge',
    requirement: 'Cleric + Sorcerer',
    summary: 'Cleric heals also grant +8% Light Charge to all living allies.',
    accentColor: '#818CF8',
    healLightBonus: 8,
  },
  {
    id: 'full_quartet',
    name: 'Full Vanguard Quartet',
    requirement: 'Knight + Cleric + Assassin + Sorcerer',
    summary: '+10% Max HP, +10% All Damage, +10% Light Gain & +15% Boss Stagger.',
    accentColor: '#B9D86A',
    allHpPct: 10,
    allDmgPct: 10,
    allLightGainPct: 10,
    allStaggerPct: 15,
  },
];

export function computeActiveTeamSynergies(roles: CoopRoleId[]): TeamSynergyBonus[] {
  const set = new Set<CoopRoleId>(roles);
  const hasKnight = set.has('knight');
  const hasCleric = set.has('cleric');
  const hasAssassin = set.has('assassin');
  const hasSorcerer = set.has('sorcerer');

  const active: TeamSynergyBonus[] = [];
  if (hasKnight && hasCleric) active.push(TEAM_SYNERGY_BONUSES[0]);
  if (hasAssassin && hasSorcerer) active.push(TEAM_SYNERGY_BONUSES[1]);
  if (hasKnight && (hasAssassin || hasSorcerer)) active.push(TEAM_SYNERGY_BONUSES[2]);
  if (hasCleric && hasSorcerer) active.push(TEAM_SYNERGY_BONUSES[3]);
  if (hasKnight && hasCleric && hasAssassin && hasSorcerer) active.push(TEAM_SYNERGY_BONUSES[4]);
  return active;
}

export function getMissingRoleSuggestions(roles: CoopRoleId[]): string[] {
  const set = new Set<CoopRoleId>(roles);
  const tips: string[] = [];
  if (!set.has('knight') && !set.has('swordsman')) {
    tips.push('Add a Knight to hold boss Taunt and intercept AoE bursts.');
  }
  if (!set.has('cleric')) {
    tips.push('Add a Cleric for party heals, cleanses, and fallen-ally Revive.');
  }
  if (!set.has('assassin')) {
    tips.push('Add an Assassin for Armor Break, Marked, and fast Stagger breaks.');
  }
  if (!set.has('sorcerer') && !set.has('mage')) {
    tips.push('Add a Sorcerer for Resonance Detonations and top burst DPS.');
  }
  return tips;
}

export interface CoopBossDef {
  id: CoopBossId;
  name: string;
  title: string;
  actLabel: string;
  element: CoopElement;
  archetype: 'general' | 'harbinger' | 'golem';
  level: number;
  recommendedCp: number;
  baseHp: number;
  baseAtk: number;
  baseDef: number;
  attackIntervalSec: number;
  enrageSec: number;
  rewards: {
    gold: number;
    skillEssence: number;
    starShards: number;
    astralOre: number;
  };
}

export const COOP_BOSSES: CoopBossDef[] = [
  {
    id: 'pelagos_valkor',
    name: 'Valkor',
    title: 'Frostcrown Warden',
    actLabel: 'Act I · Pelagos',
    element: 'Water',
    archetype: 'general',
    level: 45,
    recommendedCp: 45000,
    baseHp: 240000,
    baseAtk: 4800,
    baseDef: 3600,
    attackIntervalSec: 3.4,
    enrageSec: 180,
    rewards: { gold: 4200, skillEssence: 180, starShards: 12, astralOre: 4 },
  },
  {
    id: 'terravora_bramok',
    name: 'Bramok',
    title: 'Titan of the Split Mesa',
    actLabel: 'Act II · Terravora',
    element: 'Earth',
    archetype: 'harbinger',
    level: 75,
    recommendedCp: 280000,
    baseHp: 1550000,
    baseAtk: 34000,
    baseDef: 34000,
    attackIntervalSec: 3.1,
    enrageSec: 195,
    rewards: { gold: 12500, skillEssence: 460, starShards: 28, astralOre: 12 },
  },
  {
    id: 'terravora_abyssal',
    name: 'Obsidian Harbinger',
    title: 'Mythic Rift Sovereign',
    actLabel: 'Post-Act II · Mythic Raid',
    element: 'Void',
    archetype: 'harbinger',
    level: 80,
    recommendedCp: 350000,
    baseHp: 2250000,
    baseAtk: 42000,
    baseDef: 40000,
    attackIntervalSec: 2.85,
    enrageSec: 210,
    rewards: { gold: 22000, skillEssence: 780, starShards: 48, astralOre: 22 },
  },
];

export const COOP_BOSS_MAP: Record<CoopBossId, CoopBossDef> = {
  pelagos_valkor: COOP_BOSSES[0],
  terravora_bramok: COOP_BOSSES[1],
  terravora_abyssal: COOP_BOSSES[2],
};

export function getScaledBossHp(boss: CoopBossDef, partySize: number): number {
  const mults = [1, 1.0, 1.75, 2.45, 3.1];
  const clamped = Math.max(1, Math.min(4, Math.round(partySize)));
  return Math.round(boss.baseHp * mults[clamped]);
}

export function getScaledBossAtk(boss: CoopBossDef, partySize: number): number {
  const mults = [1, 1.0, 1.08, 1.15, 1.22];
  const clamped = Math.max(1, Math.min(4, Math.round(partySize)));
  return Math.round(boss.baseAtk * mults[clamped]);
}

export interface CoopSkillDebuff {
  id: 'armor_break' | 'marked' | 'chained' | 'weaken' | 'burn' | 'poison' | 'frozen';
  value: number;
  durationSec: number;
  chance: number;
}

export interface CoopSkillBuff {
  id: 'aegis' | 'thorns' | 'frenzy' | 'regen';
  value: number;
  durationSec: number;
}

export interface CoopSkillSpec {
  id: string;
  name: string;
  element: CoopElement;
  isUltimate: boolean;
  cooldownSec: number;
  atkPercent: number;
  flatAtk: number;
  hits: number;
  bonusFromDefPct?: number;
  bonusVsStaggeredPct?: number;
  shieldPercent?: number;
  healPercent?: number;
  cleanseCount?: number;
  lightGain?: number;
  bonusCdrSec?: number;
  debuff?: CoopSkillDebuff;
  selfBuff?: CoopSkillBuff;
  stagger: number;
  threatMult?: number;
  tauntSec?: number;
  interceptSec?: number;
  partyHeal?: boolean;
  partyCleanse?: boolean;
  partyRegen?: boolean;
  partyLightGain?: number;
  reviveAlly?: boolean;
}

const s = (spec: CoopSkillSpec): CoopSkillSpec => spec;

export const COOP_SKILL_SPECS: CoopSkillSpec[] = [
  // Act I Swordsman
  s({ id: 'sw_earth_cleave', name: 'Bastion Cleave', element: 'Earth', isUltimate: false, cooldownSec: 8, atkPercent: 122, flatAtk: 64, hits: 2, debuff: { id: 'armor_break', value: 20, durationSec: 6, chance: 0.6 }, stagger: 12, threatMult: 1.6, tauntSec: 3 }),
  s({ id: 'sw_fire_edge', name: 'Cinder Edge', element: 'Fire', isUltimate: false, cooldownSec: 4.5, atkPercent: 114, flatAtk: 54, hits: 2, debuff: { id: 'burn', value: 4, durationSec: 6, chance: 0.45 }, stagger: 8 }),
  s({ id: 'sw_water_surge', name: 'Tidecutter', element: 'Water', isUltimate: false, cooldownSec: 5.5, atkPercent: 112, flatAtk: 50, hits: 2, stagger: 9 }),
  s({ id: 'sw_air_flurry', name: 'Gale Flurry', element: 'Air', isUltimate: false, cooldownSec: 6.5, atkPercent: 122, flatAtk: 56, hits: 3, stagger: 10 }),

  // Knight (Tank / Aggro / Intercept / Capped Shield)
  s({ id: 'sw_knight_chains', name: 'Bastion Chains', element: 'Earth', isUltimate: false, cooldownSec: 9, atkPercent: 72, flatAtk: 34, hits: 2, debuff: { id: 'chained', value: 16, durationSec: 6, chance: 0.95 }, selfBuff: { id: 'aegis', value: 12, durationSec: 5.5 }, stagger: 14, threatMult: 2.8, tauntSec: 4.5, interceptSec: 4 }),
  s({ id: 'sw_knight_phalanx', name: 'Iron Phalanx', element: 'Light', isUltimate: false, cooldownSec: 7.5, atkPercent: 76, flatAtk: 36, hits: 2, selfBuff: { id: 'thorns', value: 14, durationSec: 6 }, stagger: 11, threatMult: 2.4, interceptSec: 4.5 }),
  s({ id: 'sw_kn_shield_bash', name: 'Seismic Shield Bash', element: 'Earth', isUltimate: false, cooldownSec: 6, atkPercent: 80, flatAtk: 38, hits: 2, shieldPercent: 8, debuff: { id: 'weaken', value: 18, durationSec: 6, chance: 0.9 }, stagger: 16, threatMult: 2.6, tauntSec: 3.5 }),
  s({ id: 'sw_kn_fault_cleave', name: 'Faultline Cleave', element: 'Earth', isUltimate: false, cooldownSec: 6.5, atkPercent: 86, flatAtk: 40, hits: 2, debuff: { id: 'armor_break', value: 20, durationSec: 6, chance: 0.85 }, stagger: 12, threatMult: 2.0 }),
  s({ id: 'sw_kn_vanguard_thrust', name: 'Bastion Lance', element: 'Light', isUltimate: false, cooldownSec: 7, atkPercent: 78, flatAtk: 38, hits: 2, bonusFromDefPct: 26, stagger: 12, threatMult: 2.4, tauntSec: 3 }),
  s({ id: 'sw_kn_retribution', name: 'Sun-Oath Counter', element: 'Fire', isUltimate: false, cooldownSec: 8, atkPercent: 84, flatAtk: 40, hits: 3, selfBuff: { id: 'thorns', value: 18, durationSec: 6 }, stagger: 11, threatMult: 2.2 }),
  s({ id: 'sw_kn_bastion_wall', name: 'Bulwark of Stone', element: 'Earth', isUltimate: false, cooldownSec: 10.5, atkPercent: 0, flatAtk: 0, hits: 0, shieldPercent: 26, cleanseCount: 1, selfBuff: { id: 'aegis', value: 16, durationSec: 6 }, stagger: 0, threatMult: 3.0, tauntSec: 5, interceptSec: 6 }),
  s({ id: 'sw_kn_war_banner', name: "Warlord's Standard", element: 'Light', isUltimate: false, cooldownSec: 11.5, atkPercent: 0, flatAtk: 0, hits: 0, shieldPercent: 18, lightGain: 15, selfBuff: { id: 'aegis', value: 12, durationSec: 6 }, stagger: 0, threatMult: 2.6, interceptSec: 5.5, partyLightGain: 10 }),
  s({ id: 'sw_knight_ult', name: 'Citadel Unbroken', element: 'Light', isUltimate: true, cooldownSec: 17, atkPercent: 112, flatAtk: 56, hits: 3, shieldPercent: 22, bonusFromDefPct: 32, selfBuff: { id: 'aegis', value: 14, durationSec: 6.5 }, stagger: 24, threatMult: 3.5, tauntSec: 6, interceptSec: 7 }),

  // Assassin (Striker / Debuff / Stagger Enabler)
  s({ id: 'sw_assassin_chains', name: 'Shadow Shackles', element: 'Air', isUltimate: false, cooldownSec: 7.5, atkPercent: 112, flatAtk: 52, hits: 3, debuff: { id: 'armor_break', value: 22, durationSec: 7, chance: 0.9 }, stagger: 18, threatMult: 0.85 }),
  s({ id: 'sw_assassin_blink', name: 'Nightstep Sever', element: 'Fire', isUltimate: false, cooldownSec: 6, atkPercent: 122, flatAtk: 58, hits: 4, debuff: { id: 'marked', value: 20, durationSec: 7, chance: 0.85 }, stagger: 15, threatMult: 0.85 }),
  s({ id: 'sw_as_twin_fang', name: 'Twin Viper Fang', element: 'Air', isUltimate: false, cooldownSec: 4.5, atkPercent: 124, flatAtk: 58, hits: 4, debuff: { id: 'poison', value: 5, durationSec: 6, chance: 0.85 }, stagger: 14, threatMult: 0.85 }),
  s({ id: 'sw_as_artery_slice', name: 'Rift Artery Slice', element: 'Fire', isUltimate: false, cooldownSec: 5.5, atkPercent: 128, flatAtk: 60, hits: 3, debuff: { id: 'armor_break', value: 24, durationSec: 7, chance: 0.9 }, stagger: 16, threatMult: 0.85 }),
  s({ id: 'sw_as_gorge_step', name: 'Canyon Gale Step', element: 'Air', isUltimate: false, cooldownSec: 7, atkPercent: 132, flatAtk: 62, hits: 3, selfBuff: { id: 'frenzy', value: 22, durationSec: 6 }, stagger: 14, threatMult: 0.85 }),
  s({ id: 'sw_as_guillotine', name: 'Fault Guillotine', element: 'Earth', isUltimate: false, cooldownSec: 8.5, atkPercent: 146, flatAtk: 68, hits: 2, bonusVsStaggeredPct: 40, debuff: { id: 'marked', value: 24, durationSec: 7, chance: 0.85 }, stagger: 20, threatMult: 0.9 }),
  s({ id: 'sw_as_smoke_veil', name: 'Ashveil Mirage', element: 'Air', isUltimate: false, cooldownSec: 9, atkPercent: 0, flatAtk: 0, hits: 0, cleanseCount: 1, lightGain: 12, bonusCdrSec: 1, selfBuff: { id: 'frenzy', value: 20, durationSec: 6 }, stagger: 0, threatMult: 0.4 }),
  s({ id: 'sw_as_blood_frenzy', name: 'Crimson Adrenaline', element: 'Fire', isUltimate: false, cooldownSec: 10, atkPercent: 0, flatAtk: 0, hits: 0, lightGain: 15, bonusCdrSec: 1, selfBuff: { id: 'frenzy', value: 28, durationSec: 6 }, stagger: 0, threatMult: 0.5 }),
  s({ id: 'sw_assassin_ult', name: 'Phantom Eclipse', element: 'Fire', isUltimate: true, cooldownSec: 15.5, atkPercent: 176, flatAtk: 88, hits: 5, bonusVsStaggeredPct: 45, debuff: { id: 'marked', value: 26, durationSec: 8, chance: 1 }, stagger: 30, threatMult: 0.95 }),

  // Swordsman Main & Act II Neutral Ultimates
  s({ id: 'sw_light_ult', name: 'Dawnbreaker', element: 'Light', isUltimate: true, cooldownSec: 14, atkPercent: 168, flatAtk: 86, hits: 3, stagger: 22 }),
  s({ id: 'sw_act2_ult', name: 'Tectonic Sovereign', element: 'Earth', isUltimate: true, cooldownSec: 16.5, atkPercent: 162, flatAtk: 80, hits: 4, debuff: { id: 'armor_break', value: 26, durationSec: 7, chance: 1 }, stagger: 26 }),

  // Act I Mage
  s({ id: 'mg_earth_spire', name: 'Monolith Spire', element: 'Earth', isUltimate: false, cooldownSec: 6, atkPercent: 116, flatAtk: 60, hits: 2, stagger: 10 }),
  s({ id: 'mg_fire_orb', name: 'Solar Pyre', element: 'Fire', isUltimate: false, cooldownSec: 4.5, atkPercent: 110, flatAtk: 52, hits: 1, debuff: { id: 'burn', value: 4, durationSec: 6, chance: 0.45 }, stagger: 7 }),
  s({ id: 'mg_water_lance', name: 'Glacial Lance', element: 'Water', isUltimate: false, cooldownSec: 8.5, atkPercent: 104, flatAtk: 48, hits: 2, debuff: { id: 'frozen', value: 1, durationSec: 3, chance: 0.42 }, stagger: 12 }),
  s({ id: 'mg_air_vortex', name: 'Tempest Vortex', element: 'Air', isUltimate: false, cooldownSec: 7, atkPercent: 122, flatAtk: 56, hits: 3, stagger: 9 }),

  // Cleric (Party Heal / Cleanse / Regen / Light Fuel / Revive)
  s({ id: 'mg_cleric_sanctuary', name: 'Radiant Sanctuary', element: 'Light', isUltimate: false, cooldownSec: 9, atkPercent: 64, flatAtk: 30, hits: 2, healPercent: 9, selfBuff: { id: 'regen', value: 3, durationSec: 6 }, stagger: 8, threatMult: 0.7, partyHeal: true, partyRegen: true }),
  s({ id: 'mg_cleric_chains', name: 'Penance Chains', element: 'Earth', isUltimate: false, cooldownSec: 7, atkPercent: 70, flatAtk: 32, hits: 2, debuff: { id: 'chained', value: 16, durationSec: 6, chance: 0.95 }, stagger: 11, threatMult: 0.75 }),
  s({ id: 'mg_cl_searing_hymn', name: 'Searing Hymn', element: 'Light', isUltimate: false, cooldownSec: 5, atkPercent: 74, flatAtk: 34, hits: 2, debuff: { id: 'burn', value: 4, durationSec: 6, chance: 0.8 }, stagger: 8, threatMult: 0.75 }),
  s({ id: 'mg_cl_judgement_mace', name: 'Solar Judgement', element: 'Earth', isUltimate: false, cooldownSec: 6.5, atkPercent: 76, flatAtk: 36, hits: 2, debuff: { id: 'weaken', value: 22, durationSec: 6, chance: 0.9 }, stagger: 10, threatMult: 0.75 }),
  s({ id: 'mg_cl_radiant_lance', name: 'Dawnlight Lance', element: 'Light', isUltimate: false, cooldownSec: 8.5, atkPercent: 78, flatAtk: 36, hits: 2, healPercent: 6, lightGain: 12, selfBuff: { id: 'frenzy', value: 16, durationSec: 6 }, stagger: 9, threatMult: 0.75, partyHeal: true, partyLightGain: 8 }),
  s({ id: 'mg_cl_sunfire_purge', name: 'Sunfire Absolution', element: 'Fire', isUltimate: false, cooldownSec: 7.5, atkPercent: 72, flatAtk: 34, hits: 2, cleanseCount: 1, debuff: { id: 'armor_break', value: 20, durationSec: 6, chance: 0.85 }, stagger: 9, threatMult: 0.75, partyCleanse: true }),
  s({ id: 'mg_cl_dawn_aegis', name: 'Benediction of Dawn', element: 'Light', isUltimate: false, cooldownSec: 10.5, atkPercent: 0, flatAtk: 0, hits: 0, healPercent: 14, cleanseCount: 2, selfBuff: { id: 'aegis', value: 18, durationSec: 6 }, stagger: 0, threatMult: 0.6, partyHeal: true, partyCleanse: true }),
  s({ id: 'mg_cl_sanctified_prayer', name: 'Sanctified Choir', element: 'Water', isUltimate: false, cooldownSec: 12, atkPercent: 0, flatAtk: 0, hits: 0, healPercent: 15, lightGain: 18, selfBuff: { id: 'regen', value: 4, durationSec: 8 }, stagger: 0, threatMult: 0.6, partyHeal: true, partyRegen: true, partyLightGain: 14 }),
  s({ id: 'mg_cleric_ult', name: 'Cathedral of Light', element: 'Light', isUltimate: true, cooldownSec: 18, atkPercent: 102, flatAtk: 50, hits: 3, healPercent: 20, cleanseCount: 2, selfBuff: { id: 'regen', value: 4, durationSec: 8 }, stagger: 16, threatMult: 0.7, partyHeal: true, partyCleanse: true, partyRegen: true, partyLightGain: 12, reviveAlly: true }),

  // Sorcerer (Pure Glass-Cannon Burst / Resonance Detonation)
  s({ id: 'mg_sorcerer_freeze', name: 'Permafrost Prison', element: 'Water', isUltimate: false, cooldownSec: 9.5, atkPercent: 132, flatAtk: 64, hits: 3, debuff: { id: 'frozen', value: 1, durationSec: 3, chance: 0.75 }, stagger: 14, threatMult: 0.9 }),
  s({ id: 'mg_sorcerer_meteor', name: 'Crimson Cataclysm', element: 'Fire', isUltimate: false, cooldownSec: 7.5, atkPercent: 144, flatAtk: 68, hits: 4, debuff: { id: 'burn', value: 5, durationSec: 6, chance: 0.85 }, stagger: 12, threatMult: 0.95 }),
  s({ id: 'mg_sr_magma_barrage', name: 'Magma Salvo', element: 'Fire', isUltimate: false, cooldownSec: 5.5, atkPercent: 148, flatAtk: 70, hits: 4, debuff: { id: 'burn', value: 6, durationSec: 6, chance: 0.85 }, stagger: 11, threatMult: 0.95 }),
  s({ id: 'mg_sr_shatterstorm', name: 'Glacial Shatterstorm', element: 'Water', isUltimate: false, cooldownSec: 8.5, atkPercent: 152, flatAtk: 72, hits: 3, debuff: { id: 'frozen', value: 1, durationSec: 3, chance: 0.65 }, stagger: 14, threatMult: 0.9 }),
  s({ id: 'mg_sr_tectonic_rupture', name: 'Tectonic Rupture', element: 'Earth', isUltimate: false, cooldownSec: 9, atkPercent: 162, flatAtk: 76, hits: 2, bonusVsStaggeredPct: 35, debuff: { id: 'armor_break', value: 26, durationSec: 6, chance: 0.9 }, stagger: 16, threatMult: 0.95 }),
  s({ id: 'mg_sr_void_bolt', name: 'Astral Gale Bolt', element: 'Air', isUltimate: false, cooldownSec: 5, atkPercent: 146, flatAtk: 68, hits: 3, debuff: { id: 'marked', value: 22, durationSec: 6, chance: 0.85 }, stagger: 10, threatMult: 0.9 }),
  s({ id: 'mg_sr_mana_ward', name: 'Arcane Prism Lance', element: 'Water', isUltimate: false, cooldownSec: 6.5, atkPercent: 150, flatAtk: 70, hits: 3, stagger: 10, threatMult: 0.95 }),
  s({ id: 'mg_sr_overcharge', name: 'Leyline Supernova', element: 'Fire', isUltimate: false, cooldownSec: 11, atkPercent: 172, flatAtk: 82, hits: 4, stagger: 14, threatMult: 1.0 }),
  s({ id: 'mg_sorcerer_ult', name: 'Sunforge Cataclysm', element: 'Fire', isUltimate: true, cooldownSec: 19, atkPercent: 204, flatAtk: 102, hits: 5, debuff: { id: 'burn', value: 7, durationSec: 6, chance: 1 }, stagger: 24, threatMult: 1.0 }),

  // Mage Main & Act II Neutral Ultimates
  s({ id: 'mg_light_ult', name: 'Astral Nova', element: 'Light', isUltimate: true, cooldownSec: 14, atkPercent: 160, flatAtk: 82, hits: 3, stagger: 20 }),
  s({ id: 'mg_act2_ult', name: 'Astral Convergence', element: 'Earth', isUltimate: true, cooldownSec: 18, atkPercent: 164, flatAtk: 80, hits: 4, debuff: { id: 'weaken', value: 18, durationSec: 6, chance: 1 }, stagger: 24 }),
];

export const COOP_SKILL_MAP: Record<string, CoopSkillSpec> = Object.fromEntries(
  COOP_SKILL_SPECS.map((spec) => [spec.id, spec])
);

export const COOP_RARITY_MULT: Record<string, number> = {
  common: 1.0,
  uncommon: 1.06,
  rare: 1.12,
  epic: 1.19,
  legendary: 1.27,
  mythic: 1.35,
  ancient: 1.4,
  divine: 1.45,
  immortal: 1.48,
};

export function getCoopSkillMult(level: number, rarity: string, stars: number): number {
  const lv = Math.max(1, Math.min(60, Math.round(level)));
  const st = Math.max(0, Math.min(5, Math.round(stars)));
  const rarBase = COOP_RARITY_MULT[rarity] ?? 1.0;
  const ascMult = rarBase + st * 0.025;
  return 1 + (lv - 1) * 0.012 + (ascMult - 1);
}

export function getCoopShieldCapPct(role: CoopRoleId): number {
  if (role === 'knight') return 0.38;
  if (role === 'cleric' || role === 'assassin' || role === 'sorcerer') return 0;
  return 0.2;
}

export const COOP_SHIELD_DURATION_SEC = 5.5;
export const COOP_SHIELD_LOCK_RATIO = 0.85;
export const COOP_TAUNT_COOLDOWN_SEC = 10.0;
export const COOP_REVIVE_COOLDOWN_SEC = 24.0;
export const COOP_GUARD_COOLDOWN_SEC = 6.0;
export const COOP_GUARD_DURATION_SEC = 2.6;

export interface CoopHeroLoadoutPayload {
  clientId: string;
  uid?: string | null;
  displayName: string;
  heroClass: CoopHeroClass;
  heroGender: 'boy' | 'girl';
  ascendedClass: CoopAscensionId | null;
  outfitId: string;
  level: number;
  combatPower: number;
  stats: {
    maxHp: number;
    atk: number;
    def: number;
    spd: number;
    critRate: number;
    critDmg: number;
    defPen: number;
    skillDmgBonus: number;
    dmgRed: number;
    lightGainBonus: number;
  };
  skills: Array<{ id: string; level: number; rarity: string; stars: number }>;
  ultimate: { id: string; level: number; rarity: string; stars: number };
}

export interface CoopActiveEffect {
  id: string;
  label: string;
  value: number;
  remainingSec: number;
  kind: 'buff' | 'debuff';
  color: string;
}

export interface CoopPlayerSnapshot {
  id: string;
  displayName: string;
  heroClass: CoopHeroClass;
  heroGender: 'boy' | 'girl';
  ascendedClass: CoopAscensionId | null;
  role: CoopRoleId;
  outfitId: string;
  level: number;
  combatPower: number;
  ready: boolean;
  isHost: boolean;
  connected: boolean;
  alive: boolean;
  hp: number;
  maxHp: number;
  shield: number;
  shieldCap: number;
  shieldSec: number;
  lightGauge: number;
  threat: number;
  guardSec: number;
  guardCdSec: number;
  interceptSec: number;
  tauntCdSec: number;
  reviveCdSec: number;
  skillIds: string[];
  skillCds: number[];
  effects: CoopActiveEffect[];
  stats: {
    damageDealt: number;
    healingDone: number;
    damageBlocked: number;
    synergiesTriggered: number;
  };
}

export interface CoopBossTelegraph {
  kind: 'strike' | 'tank_buster' | 'seismic_slam' | 'corruption';
  label: string;
  targetPlayerId: string | null;
  targetName: string | null;
  remainingSec: number;
  totalSec: number;
}

export interface CoopBossSnapshot {
  id: CoopBossId;
  name: string;
  title: string;
  element: CoopElement;
  archetype: 'general' | 'harbinger' | 'golem';
  level: number;
  hp: number;
  maxHp: number;
  stagger: number;
  maxStagger: number;
  staggeredSec: number;
  tauntTargetId: string | null;
  tauntTargetName: string | null;
  tauntSec: number;
  enraged: boolean;
  enrageRemainingSec: number;
  telegraph: CoopBossTelegraph | null;
  effects: CoopActiveEffect[];
}

export interface CoopCombatEvent {
  id: string;
  text: string;
  kind: 'damage' | 'heal' | 'shield' | 'synergy' | 'status' | 'boss' | 'system';
  color: string;
  ts: number;
}

export interface CoopChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  role: CoopRoleId;
  text: string;
  ts: number;
}

export interface CoopPublicRoomSummary {
  code: string;
  hostName: string;
  bossId: CoopBossId;
  playerCount: number;
  maxPlayers: number;
  status: 'lobby' | 'active' | 'victory' | 'defeat';
  roles: CoopRoleId[];
}

export interface CoopRoomSnapshot {
  code: string;
  hostId: string;
  isPublic: boolean;
  status: 'lobby' | 'active' | 'victory' | 'defeat';
  bossId: CoopBossId;
  elapsedSec: number;
  clearId: string | null;
  players: CoopPlayerSnapshot[];
  boss: CoopBossSnapshot | null;
  activeSynergies: TeamSynergyBonus[];
  recentEvents: CoopCombatEvent[];
  chat: CoopChatMessage[];
}

export type ClientToServerMessage =
  | { type: 'room:list' }
  | { type: 'room:create'; bossId: CoopBossId; isPublic: boolean; player: CoopHeroLoadoutPayload }
  | { type: 'room:join'; roomCode: string; player: CoopHeroLoadoutPayload }
  | { type: 'room:leave' }
  | { type: 'room:ready'; ready: boolean }
  | { type: 'room:setBoss'; bossId: CoopBossId }
  | { type: 'room:start' }
  | { type: 'room:returnLobby' }
  | { type: 'room:chat'; text: string }
  | { type: 'combat:cast'; skillIndex: 0 | 1 | 2 | 3 }
  | { type: 'combat:guard' }
  | { type: 'combat:taunt' }
  | { type: 'combat:revive'; targetPlayerId: string };

export type ServerToClientMessage =
  | { type: 'room:list:update'; rooms: CoopPublicRoomSummary[] }
  | { type: 'room:state'; room: CoopRoomSnapshot }
  | { type: 'room:left' }
  | { type: 'room:chat:append'; message: CoopChatMessage }
  | { type: 'room:error'; message: string };
