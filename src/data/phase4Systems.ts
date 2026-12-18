import type { MaterialBag, OutpostDispatchMission } from '../types/game';

/**
 * Upside-Down realm and map flip interactions are intentionally disabled
 * since that realm is not part of the current Act I–II campaign.
 */
export const UPSIDE_DOWN_ENABLED = false;

// ============================================================
// Roving Map Encounters & Supply Convoys (Pelagos & Terravora)
// ============================================================
export interface RovingEncounterDef {
  id: string;
  title: string;
  region: 'pelagos' | 'terravora';
  kind: 'corsair' | 'shipwreck' | 'caravan';
  rewardGold: number;
  rewardOre: number;
  rewardDust: number;
  rewardKeys: number;
  description: string;
}

export const ROVING_ENCOUNTERS: RovingEncounterDef[] = [
  {
    id: 'pelagos_corsair_skiff',
    title: 'Corsair Supply Skiff',
    region: 'pelagos',
    kind: 'corsair',
    rewardGold: 420,
    rewardOre: 12,
    rewardDust: 18,
    rewardKeys: 1,
    description: 'Intercept a smuggler vessel drifting off Valenport shoals.',
  },
  {
    id: 'pelagos_sunken_wreck',
    title: 'Gilded Shipwreck Salvage',
    region: 'pelagos',
    kind: 'shipwreck',
    rewardGold: 360,
    rewardOre: 18,
    rewardDust: 24,
    rewardKeys: 1,
    description: 'Dive a tide-exposed hull before the next squall seals it.',
  },
  {
    id: 'terravora_sand_caravan',
    title: 'Sand-Caravan Ambush',
    region: 'terravora',
    kind: 'caravan',
    rewardGold: 780,
    rewardOre: 28,
    rewardDust: 36,
    rewardKeys: 2,
    description: 'Escort a Terravora ore wagon through Sunforge canyon raiders.',
  },
];

// ============================================================
// Outpost Dispatch Missions (Idle Mercenaries, Troops & Familiars)
// ============================================================
export interface OutpostDispatchTemplate {
  id: string;
  townId: string;
  title: string;
  durationSec: number;
  rewardGold: number;
  rewardDust: number;
  rewardReroll: number;
  rewardMineral?: keyof MaterialBag;
  rewardMineralAmt?: number;
  mineralLabel?: string;
}

export const OUTPOST_DISPATCH_TEMPLATES: OutpostDispatchTemplate[] = [
  {
    id: 'valenport_reef_run',
    townId: 'valenport',
    title: 'Pelagos Reef Sweep',
    durationSec: 120,
    rewardGold: 480,
    rewardDust: 20,
    rewardReroll: 1,
    rewardMineral: 'seaGlass',
    rewardMineralAmt: 3,
    mineralLabel: 'Sea Glass',
  },
  {
    id: 'terravora_ochre_patrol',
    townId: 'terravora',
    title: 'Ochre Canyon Convoy',
    durationSec: 180,
    rewardGold: 850,
    rewardDust: 35,
    rewardReroll: 2,
    rewardMineral: 'ochreShard',
    rewardMineralAmt: 3,
    mineralLabel: 'Ochre Shard',
  },
  {
    id: 'terravora_slag_expedition',
    townId: 'terravora',
    title: 'Slag Vein Survey',
    durationSec: 240,
    rewardGold: 1120,
    rewardDust: 48,
    rewardReroll: 2,
    rewardMineral: 'slagQuartz',
    rewardMineralAmt: 2,
    mineralLabel: 'Slag Quartz',
  },
];

export function createOutpostDispatch(
  template: OutpostDispatchTemplate,
  assignedLabel: string,
  now = Date.now()
): OutpostDispatchMission {
  return {
    id: `disp_${template.id}_${now}`,
    townId: template.townId,
    title: template.title,
    durationSec: template.durationSec,
    startedAt: now,
    completesAt: now + template.durationSec * 1000,
    rewardGold: template.rewardGold,
    rewardDust: template.rewardDust,
    rewardReroll: template.rewardReroll,
    rewardMineral: template.rewardMineral,
    rewardMineralAmt: template.rewardMineralAmt,
    assignedLabel,
  };
}

// ============================================================
// Town Siege / Caravan Defense Regional Passive Bonus
// ============================================================
export function getTownSiegeBonusPct(wins: number): number {
  return Math.min(25, Math.max(0, wins) * 3);
}
