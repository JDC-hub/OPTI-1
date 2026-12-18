import type { OfflineExpeditionReport } from '../types/game';

/**
 * Endless Abyss is intentionally held back for later Acts beyond Pelagos (Act I)
 * and Terravora (Act II).
 */
export const ENDLESS_ABYSS_ENABLED = false;

// ============================================================
// Dungeon & Deep Mines Floor Blessings (Pick 1 of 3 between floors)
// ============================================================
export interface FloorBlessingDef {
  id: string;
  name: string;
  shortEffect: string;
  color: string;
  atkPct?: number;
  bossDmgPct?: number;
  defPct?: number;
  healPct?: number;
  critRate?: number;
  goldPct?: number;
}

export const FLOOR_BLESSINGS: FloorBlessingDef[] = [
  {
    id: 'sunforge_edge',
    name: 'Sunforge Edge',
    shortEffect: '+14% ATK this run',
    color: '#F59E0B',
    atkPct: 14,
  },
  {
    id: 'breaker_sigil',
    name: 'Breaker Sigil',
    shortEffect: '+20% Boss & Stagger DMG',
    color: '#FB7185',
    bossDmgPct: 20,
  },
  {
    id: 'pelagic_aegis',
    name: 'Pelagic Aegis',
    shortEffect: '+18% DEF & +12% Heal',
    color: '#38BDF8',
    defPct: 18,
    healPct: 12,
  },
  {
    id: 'hawk_eye',
    name: 'Hawk-Eye Rune',
    shortEffect: '+10% Crit Rate',
    color: '#FACC15',
    critRate: 10,
  },
  {
    id: 'prospector_charm',
    name: "Prospector's Charm",
    shortEffect: '+25% Gold & Ore drops',
    color: '#34D399',
    goldPct: 25,
  },
  {
    id: 'amber_vitality',
    name: 'Amber Vitality',
    shortEffect: 'Restore 30% HP & +8% ATK',
    color: '#4ADE80',
    healPct: 30,
    atkPct: 8,
  },
];

export function rollThreeFloorBlessings(): FloorBlessingDef[] {
  const pool = [...FLOOR_BLESSINGS];
  const picks: FloorBlessingDef[] = [];
  while (picks.length < 3 && pool.length > 0) {
    const idx = Math.floor(Math.random() * pool.length);
    picks.push(pool.splice(idx, 1)[0]);
  }
  return picks;
}

// ============================================================
// Codex Kill Milestone Rewards (Permanent micro-bonuses per family)
// ============================================================
export const CODEX_MILESTONE_TIERS = [
  { kills: 10, label: 'Scout', bonusLabel: '+1% ATK', atkPct: 1, hpPct: 0, defPct: 0 },
  { kills: 25, label: 'Hunter', bonusLabel: '+2% HP', atkPct: 0, hpPct: 2, defPct: 0 },
  { kills: 50, label: 'Slayer', bonusLabel: '+2% ATK', atkPct: 2, hpPct: 0, defPct: 0 },
  { kills: 100, label: 'Warden', bonusLabel: '+3% DEF', atkPct: 0, hpPct: 0, defPct: 3 },
] as const;

export function computeCodexMilestoneBonuses(
  claimed: Record<string, number[]> | undefined
) {
  let atkPct = 0;
  let hpPct = 0;
  let defPct = 0;
  Object.values(claimed ?? {}).forEach((tiers) => {
    tiers.forEach((killCount) => {
      const def = CODEX_MILESTONE_TIERS.find((t) => t.kills === killCount);
      if (def) {
        atkPct += def.atkPct;
        hpPct += def.hpPct;
        defPct += def.defPct;
      }
    });
  });
  return { atkPct, hpPct, defPct };
}

// ============================================================
// Offline Expedition Report
// ============================================================
export function calculateOfflineExpeditionReport(
  lastSavedAt: number | undefined,
  liberatedTownsCount: number,
  now = Date.now()
): OfflineExpeditionReport | null {
  if (!lastSavedAt || lastSavedAt <= 0) return null;
  const elapsedSec = Math.floor((now - lastSavedAt) / 1000);
  if (elapsedSec < 300) return null; // Only show if away at least 5 minutes
  const cappedSec = Math.min(elapsedSec, 8 * 3600); // Cap at 8 hours
  const hours = cappedSec / 3600;
  const townMult = Math.max(1, liberatedTownsCount);

  return {
    secondsAway: cappedSec,
    gold: Math.round(hours * 420 * townMult),
    exp: Math.round(hours * 260 * townMult),
    ore: Math.max(1, Math.round(hours * 8 * townMult)),
    keys: cappedSec >= 3600 ? Math.max(1, Math.floor(hours / 2)) : 0,
    dust: Math.max(2, Math.round(hours * 14 * townMult)),
    townsCount: townMult,
  };
}
