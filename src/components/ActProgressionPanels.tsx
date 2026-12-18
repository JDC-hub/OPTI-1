import React from 'react';
import { Award, CheckCircle2, Coins, Gem, Lock, Shield, Sparkles } from 'lucide-react';
import type { Act2AscensionId, EquipSlot, GameState, GearItem, MaterialBag } from '../types/game';
import { isPrologueCleared } from '../data/gameData';
import {
  ACT2_CHAPTER_GATES,
  ALL_CONTINENT_REPS,
  ASCENSION_COMBAT_PERKS,
  HARBOUR_TRADE_OFFERS,
  REP_MILESTONES,
  getContinentRepPoints,
  getRepDiscountPct,
  isAct2ChapterUnlocked,
  isGemsSystemUnlocked,
  type HarbourTradeOffer,
} from '../data/actProgressionData';
import { MythicSetsAndGemsPanel } from './Phase2LoadoutAndGems';
import { ClassLogo } from './ClassLogo';

// ============================================================
// Separate Tab 1: Continent Reputation View (Strictly Progression-Gated)
// ============================================================
export const ReputationView: React.FC<{
  state: GameState;
  onClaimRepMilestone: (continentId: string, points: number) => void;
}> = ({ state, onClaimRepMilestone }) => {
  const prologueDone = isPrologueCleared(state);
  const terraUnlocked = Boolean(state.terravoraUnlocked);

  // Only show regions the player has actually reached or unlocked
  const discoveredContinents = ALL_CONTINENT_REPS.filter((c) => {
    if (!prologueDone) return false;
    if (c.id === 'water') return true;
    if (c.id === 'earth') return terraUnlocked;
    return false;
  });

  return (
    <div className="flex-1 min-h-0 flex flex-col gap-3 overflow-y-auto p-3 rounded-2xl bg-[#161B26] border-2 border-[#0B0E14] text-white">
      <div className="flex items-center gap-2 border-b border-slate-700/80 pb-2">
        <Award className="w-5 h-5 text-amber-300" />
        <div>
          <h2 className="text-sm font-pixel font-bold text-amber-200 uppercase">
            Regional Reputation
          </h2>
          <p className="text-[11px] text-slate-400">
            Earn standing by liberating towns, clearing ambushes, and repelling raids.
          </p>
        </div>
      </div>

      {!prologueDone ? (
        <div className="p-4 rounded-xl bg-[#121620] border border-slate-700/80 flex items-center gap-3 text-xs text-slate-300">
          <Lock className="w-5 h-5 text-amber-300 shrink-0" />
          <div>
            <div className="font-pixel font-bold text-amber-200 mb-0.5">
              Valenport Sea-Gates Barred
            </div>
            <p className="text-slate-400 leading-relaxed">
              Valenport is still cut off by the Siegebreaker&apos;s blockade. Break the siege at the docks to restore regional trade and standing across the coast.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {discoveredContinents.map((c) => {
            const pts = getContinentRepPoints(state, c.id);
            const pct = Math.min(100, Math.round((pts / 1000) * 100));
            const claimed = state.continentRepClaimed?.[c.id] ?? [];
            return (
              <div
                key={c.id}
                className="p-3 rounded-xl border-2 space-y-2 bg-[#1D2332] border-slate-700"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-pixel font-bold flex items-center gap-1.5" style={{ color: c.color }}>
                    {c.name}
                  </span>
                  <span className="text-xs font-mono-num text-slate-200">{pts} / 1000</span>
                </div>

                <div className="h-2.5 rounded-sm bg-[#0B0E14] border border-slate-700 overflow-hidden">
                  <div
                    className="h-full transition-all duration-300"
                    style={{ width: `${pct}%`, backgroundColor: c.color }}
                  />
                </div>

                <div className="text-[10px] text-slate-300">{c.perkSummary}</div>

                <div className="grid grid-cols-3 gap-1.5 pt-1">
                  {REP_MILESTONES.map((m) => {
                    const isClaimed = claimed.includes(m.points);
                    const ready = !isClaimed && pts >= m.points;
                    return (
                      <button
                        key={m.points}
                        type="button"
                        disabled={!ready}
                        onClick={() => onClaimRepMilestone(c.id, m.points)}
                        title={`${m.label} (${m.points} Rep): ${m.bonusLabel}`}
                        className={`py-1.5 px-1.5 rounded-lg text-[10px] font-bold border transition ${
                          isClaimed
                            ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                            : ready
                            ? 'bg-amber-500/25 border-amber-400 text-amber-200 hover:bg-amber-500/35 animate-pulse'
                            : 'bg-[#0F131B] border-slate-800 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        <div>{isClaimed ? '✓ ' : ''}{m.label}</div>
                        <div className="text-[8px] font-mono-num opacity-80">{m.points}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

// ============================================================
// Separate Tab 2: Harbour Trade, Gems & Class Ascension View
// ============================================================
export const HarbourView: React.FC<{
  state: GameState;
  equipped: Record<EquipSlot, GearItem | null>;
  materials: MaterialBag;
  onBuyHarbourOffer: (offer: HarbourTradeOffer) => void;
  onSocketGem?: (slot: EquipSlot, gemId: string) => void;
  onOpenWeaponGems?: () => void;
  onSelectAscension: (id: Act2AscensionId) => void;
  onClaimAct1Readiness?: () => void;
}> = ({
  state,
  equipped,
  materials,
  onBuyHarbourOffer,
  onSocketGem,
  onOpenWeaponGems,
  onSelectAscension,
  onClaimAct1Readiness,
}) => {
  const prologueDone = isPrologueCleared(state);
  const terraUnlocked = Boolean(state.terravoraUnlocked);
  const today = new Date().toISOString().slice(0, 10);
  const boughtToday = state.harbourTradesDay === today ? (state.harbourTradesBought ?? []) : [];
  const pelagosDiscount = prologueDone ? getRepDiscountPct(state, 'water') : 0;
  const gemsUnlocked = isGemsSystemUnlocked(state);
  const canAscend = terraUnlocked;

  return (
    <div className="flex-1 min-h-0 flex flex-col gap-3 overflow-y-auto p-3 rounded-2xl bg-[#161B26] border-2 border-[#0B0E14] text-white">
      {/* Valenport Harbour Trade */}
      <div className="space-y-2">
        <div className="flex items-center justify-between border-b border-slate-700/80 pb-2">
          <div className="flex items-center gap-2">
            <Coins className="w-5 h-5 text-sky-300" />
            <div>
              <h2 className="text-sm font-pixel font-bold text-sky-200 uppercase">
                Valenport Harbour Trade
              </h2>
              <p className="text-[11px] text-slate-400">
                Daily rotating supply exchange at Valenport Docks.
              </p>
            </div>
          </div>
          {pelagosDiscount > 0 && (
            <span className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/50 text-[10px] font-bold text-emerald-300">
              -{pelagosDiscount}% Rep Discount
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
          {HARBOUR_TRADE_OFFERS.filter((offer) => !offer.requiresAct2 || terraUnlocked).map((offer) => {
            const cost = Math.round(offer.goldCost * (1 - pelagosDiscount / 100));
            const sold = boughtToday.includes(offer.id);
            const afford = state.gold >= cost;
            return (
              <button
                key={offer.id}
                type="button"
                disabled={sold || !afford}
                onClick={() => onBuyHarbourOffer(offer)}
                className={`min-h-[48px] p-3 rounded-xl border-2 text-left transition ${
                  sold
                    ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300'
                    : afford
                    ? 'bg-[#1D2332] border-slate-600 hover:border-amber-400 text-white'
                    : 'bg-[#121620] border-slate-800 text-slate-500 cursor-not-allowed'
                }`}
              >
                <div className="text-xs font-bold" style={{ color: sold ? undefined : offer.color }}>
                  {offer.label}
                </div>
                <div className="text-[10px] font-mono-num text-amber-200 mt-1">
                  {sold ? 'Purchased Today' : `${cost.toLocaleString()} Gold`}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Blockaded in Prologue: Do NOT reveal Pelagos routes, Terravora, Gems, or Class Ascension */}
      {!prologueDone && (
        <div className="p-3.5 rounded-xl bg-[#121620] border border-slate-700/80 flex items-center gap-3 text-xs text-slate-300">
          <Lock className="w-4 h-4 text-amber-300 shrink-0" />
          <span>
            The outer harbor chain is locked while Valenport is under siege. Drive the Siegebreaker from the docks to open sea voyages.
          </span>
        </div>
      )}

      {/* Pelagos Fleet Readiness (Visible after Prologue, hides future continent internals) */}
      {prologueDone && (
        <div className="p-3 rounded-xl bg-[#1D2332] border border-amber-500/40 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-pixel font-bold text-amber-300">
              {terraUnlocked ? 'Eastern Sea Route · Opened' : 'Eastern Fleet Readiness'}
            </span>
            {terraUnlocked && onClaimAct1Readiness && !state.act1ReadinessClaimed && (
              <button
                type="button"
                onClick={onClaimAct1Readiness}
                className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#121620] text-[10px] font-bold"
              >
                Claim Prep Cache
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] font-mono-num">
            <div className={state.level >= 30 ? 'text-emerald-300' : 'text-slate-400'}>
              {state.level >= 30 ? '✓' : '·'} Lv.{state.level}/30
            </div>
            <div className={state.reclaimedContinents.includes('water') ? 'text-emerald-300' : 'text-slate-400'}>
              {state.reclaimedContinents.includes('water') ? '✓' : '·'} Pelagos Coastline
            </div>
            {terraUnlocked && (
              <div className={state.ascendedClass ? 'text-emerald-300' : 'text-slate-400'}>
                {state.ascendedClass ? '✓' : '·'} Ascension
              </div>
            )}
          </div>
        </div>
      )}

      {/* Terravora Chapters, Gems & Class Ascension (Strictly hidden until Storm-Wall breaks) */}
      {terraUnlocked && (
        <>
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-pixel font-bold text-cyan-300 uppercase">
              <Gem className="w-4 h-4" />
              <span>Weapon Gems (Post-Act II · Sunforge Core)</span>
            </div>
            {!gemsUnlocked ? (
              <div className="p-3 rounded-xl bg-[#1D2332] border border-slate-700 text-xs text-slate-300">
                Weapon Gems unlock at <b>Sunforge Core (Terravora Ch.4 · Lv.50 / Stage 126 / Post-Act II)</b> and
                socket exclusively in your <b>Weapon</b> inside the Gear tab.
              </div>
            ) : (
              <MythicSetsAndGemsPanel
                state={state}
                equipped={equipped}
                materials={materials}
                onSocketGem={onSocketGem}
                onOpenWeaponGems={onOpenWeaponGems}
              />
            )}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {ACT2_CHAPTER_GATES.map((g) => {
                const unlocked = isAct2ChapterUnlocked(state, g.chapter);
                return (
                  <div
                    key={g.chapter}
                    className={`p-2 rounded-lg border text-[10px] ${
                      unlocked
                        ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-100'
                        : 'bg-[#121620] border-slate-800 text-slate-400'
                    }`}
                  >
                    <div className="font-bold flex items-center gap-1">
                      {unlocked ? (
                        <CheckCircle2 className="w-3 h-3 text-emerald-300 shrink-0" />
                      ) : (
                        <Lock className="w-3 h-3 shrink-0" />
                      )}
                      <span className="truncate">{g.title}</span>
                    </div>
                    <div className="text-[9px] opacity-80 mt-0.5">{g.features.join(' · ')}</div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs font-pixel font-bold text-purple-300 flex items-center gap-1.5 uppercase">
                <Sparkles className="w-4 h-4" /> Vanguard Class Ascension
              </span>
              {state.ascendedClass && (
                <span className="text-[10px] font-bold text-amber-300 inline-flex items-center gap-1">
                  <Lock className="w-3 h-3" /> Permanent Choice
                </span>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {(['knight', 'assassin', 'cleric', 'sorcerer'] as Act2AscensionId[]).map((id) => {
                const perk = ASCENSION_COMBAT_PERKS[id];
                const isSelected = state.ascendedClass === id;
                const matchesHeroClass =
                  (state.heroClass === 'swordsman' && (id === 'knight' || id === 'assassin')) ||
                  (state.heroClass === 'mage' && (id === 'cleric' || id === 'sorcerer'));
                const lockedByChoice = Boolean(state.ascendedClass && state.ascendedClass !== id);
                const disabled = !canAscend || !matchesHeroClass || Boolean(state.ascendedClass);
                return (
                  <button
                    key={id}
                    type="button"
                    disabled={disabled}
                    onClick={() => onSelectAscension(id)}
                    className={`min-h-[64px] p-2.5 rounded-xl border-2 text-left transition ${
                      isSelected
                        ? 'bg-amber-500/20 border-amber-400 text-white'
                        : lockedByChoice || !matchesHeroClass
                        ? 'bg-[#10141C] border-slate-800/80 text-slate-500 opacity-60 cursor-not-allowed'
                        : 'bg-[#1D2332] border-slate-700 hover:border-amber-400 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 text-[11px] font-bold">
                      <span className="inline-flex items-center gap-1.5 min-w-0">
                        <ClassLogo classId={id} size={18} />
                        <span style={{ color: isSelected || (!lockedByChoice && matchesHeroClass) ? perk.color : undefined }}>
                          {perk.name}
                        </span>
                      </span>
                      <span className="text-[8px] px-1.5 py-0.5 rounded bg-[#0B0E14] text-slate-300 inline-flex items-center gap-0.5 shrink-0">
                        {(lockedByChoice || !matchesHeroClass) && <Lock className="w-2.5 h-2.5" />}
                        <span>
                          {isSelected
                            ? 'ACTIVE'
                            : lockedByChoice
                            ? 'LOCKED'
                            : !matchesHeroClass
                            ? 'OTHER CLASS'
                            : perk.badge}
                        </span>
                      </span>
                    </div>
                    <div className="text-[10px] font-bold text-white mt-1 flex items-center gap-1">
                      <Shield className="w-3 h-3" style={{ color: perk.color }} />
                      {perk.perkTitle}
                    </div>
                    <div className="text-[9px] text-slate-400 leading-snug mt-0.5">{perk.perkDesc}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
