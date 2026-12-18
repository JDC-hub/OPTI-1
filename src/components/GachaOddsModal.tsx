import React, { useMemo, useState } from 'react';
import {
  Crown,
  Egg,
  Gift,
  ListOrdered,
  Search,
  Sparkles,
  Swords,
  X,
} from 'lucide-react';
import { GameState, SpecialPrayerTargetClass } from '../types/game';
import { hasTerravoraUnlocked } from '../data/gameData';
import {
  GachaBannerId,
  computeFamiliarEggOdds,
  computeFortuneChestOdds,
  computePrayerOdds,
  computeRelicVaultOdds,
  formatOddsPercent,
} from '../utils/gachaOdds';
import { FamiliarSprite } from './GameArt';
import { RelicSprite } from './RelicLogo';
import { ResourceSprite } from './ResourceArt';
import { SkillEmblem } from './SkillEmblem';

interface GachaOddsModalProps {
  open: boolean;
  onClose: () => void;
  state: GameState;
  initialBanner: GachaBannerId;
  specialPrayerTarget?: SpecialPrayerTargetClass;
  initialRelicVault?: 'water' | 'earth';
}

export const GachaOddsModal: React.FC<GachaOddsModalProps> = ({
  open,
  onClose,
  state,
  initialBanner,
  specialPrayerTarget,
  initialRelicVault = 'water',
}) => {
  const act2Unlocked = hasTerravoraUnlocked(state);
  const [banner, setBanner] = useState<GachaBannerId>(initialBanner);
  const [relicVault, setRelicVault] = useState<'water' | 'earth'>(initialRelicVault);
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyMissing, setOnlyMissing] = useState(false);

  // Sync banner & vault when opened from a specific gacha section
  React.useEffect(() => {
    if (open) {
      setBanner(initialBanner);
      setRelicVault(initialRelicVault);
      setSearchQuery('');
      setOnlyMissing(false);
    }
  }, [open, initialBanner, initialRelicVault]);

  const snapshot = useMemo(() => {
    const activeBanner =
      banner === 'special_prayer' && !act2Unlocked ? 'standard_prayer' : banner;
    if (activeBanner === 'standard_prayer') {
      return computePrayerOdds(state, 'standard_prayer');
    }
    if (activeBanner === 'special_prayer') {
      return computePrayerOdds(state, 'special_prayer', specialPrayerTarget);
    }
    if (activeBanner === 'familiar') {
      return computeFamiliarEggOdds(state);
    }
    if (activeBanner === 'chest') {
      return computeFortuneChestOdds(state);
    }
    return computeRelicVaultOdds(
      state,
      relicVault === 'earth' && act2Unlocked ? 'earth' : 'water'
    );
  }, [banner, act2Unlocked, state, specialPrayerTarget, relicVault]);

  const filteredPrizes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return snapshot.prizes.filter((p) => {
      if (onlyMissing && p.owned) return false;
      if (q) {
        return (
          p.name.toLowerCase().includes(q) ||
          p.subLabel.toLowerCase().includes(q) ||
          p.tierLabel.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [snapshot.prizes, searchQuery, onlyMissing]);

  if (!open) return null;

  const bannerTabs: Array<{ id: GachaBannerId; label: string; hidden?: boolean }> = [
    { id: 'standard_prayer', label: 'Prayer' },
    { id: 'special_prayer', label: 'Special Prayer', hidden: !act2Unlocked },
    { id: 'familiar', label: 'Spirit Eggs' },
    { id: 'chest', label: 'Fortune Chest' },
    { id: 'relics', label: 'Relic Vault' },
  ];

  const hasCollectibles = snapshot.prizes.some((p) => typeof p.owned === 'boolean');

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[88dvh] flex flex-col rounded-2xl bg-[#131722] border-2 border-[#0B0E14] shadow-2xl overflow-hidden text-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="shrink-0 px-4 py-3 bg-[#1B202C] border-b border-slate-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-amber-400/15 border border-amber-400/50 flex items-center justify-center text-amber-300 shrink-0">
              <ListOrdered className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-extrabold font-pixel text-amber-200 truncate">
                Gacha Odds &amp; Prize List
              </h3>
              <p className="text-[10px] text-slate-400 truncate">
                Live probabilities calculated dynamically from active prize pools
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Odds List"
            className="w-8 h-8 rounded-lg bg-[#0B0E14] border border-slate-700 text-slate-300 hover:text-white flex items-center justify-center shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Banner Switcher */}
        <div className="shrink-0 px-3 py-2 bg-[#0F131D] border-b border-slate-800/80 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {bannerTabs
            .filter((t) => !t.hidden)
            .map((t) => {
              const active = snapshot.bannerId === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setBanner(t.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold whitespace-nowrap border transition ${
                    active
                      ? 'bg-[#B9D86A] border-[#0B0E14] text-[#0B0E14]'
                      : 'bg-[#181D2B] border-slate-700 text-slate-300 hover:text-white'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-4 space-y-3">
          {/* Active Banner Overview */}
          <div className="rounded-xl bg-[#1A202D] border border-slate-700/80 p-3 space-y-2">
            <div className="flex items-start justify-between gap-2 flex-wrap">
              <div>
                <div className="text-xs sm:text-sm font-extrabold font-pixel text-white flex items-center gap-1.5">
                  {snapshot.bannerId === 'familiar' ? (
                    <Egg className="w-4 h-4 text-emerald-300" />
                  ) : snapshot.bannerId === 'chest' ? (
                    <Gift className="w-4 h-4 text-amber-300" />
                  ) : snapshot.bannerId === 'relics' ? (
                    <Crown className="w-4 h-4 text-rose-300" />
                  ) : (
                    <Sparkles className="w-4 h-4 text-amber-300" />
                  )}
                  <span>{snapshot.title}</span>
                </div>
                <div className="text-[11px] text-slate-300 mt-0.5">{snapshot.subtitle}</div>
              </div>

              {snapshot.bannerId === 'relics' && act2Unlocked && (
                <div className="flex items-center p-0.5 rounded-lg bg-[#0B0E14] border border-slate-700">
                  <button
                    type="button"
                    onClick={() => setRelicVault('water')}
                    className={`px-2 py-1 rounded text-[10px] font-extrabold ${
                      relicVault === 'water'
                        ? 'bg-sky-500 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Pelagos Vault
                  </button>
                  <button
                    type="button"
                    onClick={() => setRelicVault('earth')}
                    className={`px-2 py-1 rounded text-[10px] font-extrabold ${
                      relicVault === 'earth'
                        ? 'bg-amber-400 text-[#0B0E14]'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Terravora Vault
                  </button>
                </div>
              )}
            </div>

            <div className="px-2.5 py-1.5 rounded-lg bg-[#0B0E14]/80 border border-amber-500/35 text-[11px] font-mono-num font-bold text-amber-200">
              {snapshot.pityText}
            </div>

            {/* Tier Summary Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {snapshot.tierSummary.map((tier) => (
                <div
                  key={tier.label}
                  className="rounded-lg bg-[#0E131D] border border-slate-800 px-2.5 py-1.5 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className={`text-[10px] font-extrabold truncate ${tier.colorClass}`}>
                      {tier.label}
                    </div>
                    {tier.detail && (
                      <div className="text-[9px] text-slate-400 truncate">{tier.detail}</div>
                    )}
                  </div>
                  <div className="text-xs font-extrabold font-mono-num text-white shrink-0">
                    {formatOddsPercent(tier.probabilityPct)}
                  </div>
                </div>
              ))}
            </div>

            <ul className="space-y-0.5 text-[10px] text-slate-400 list-disc pl-4">
              {snapshot.notes.map((n, i) => (
                <li key={i}>{n}</li>
              ))}
            </ul>
          </div>

          {/* Filter Bar */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className="relative flex-1 min-w-[160px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Filter ${snapshot.totalPoolCount} possible prizes...`}
                className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-[#0B0E14] border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
              />
            </div>
            {hasCollectibles && (
              <button
                type="button"
                onClick={() => setOnlyMissing((v) => !v)}
                className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-extrabold transition ${
                  onlyMissing
                    ? 'bg-amber-400 border-[#0B0E14] text-[#0B0E14]'
                    : 'bg-[#1B202C] border-slate-700 text-slate-300 hover:text-white'
                }`}
              >
                {onlyMissing ? 'Showing Unowned' : 'Unowned Only'}
              </button>
            )}
          </div>

          {/* Full Itemized Prize List */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase px-1">
              <span>Prize ({filteredPrizes.length})</span>
              <span>Drop Rate / Rule</span>
            </div>

            {filteredPrizes.length === 0 ? (
              <div className="rounded-xl bg-[#0E131D] border border-slate-800 p-4 text-center text-xs text-slate-400">
                No matching prizes in this pool.
              </div>
            ) : (
              filteredPrizes.map((prize) => (
                <div
                  key={prize.id}
                  className="flex items-center justify-between gap-2.5 p-2 rounded-xl bg-[#181D2B] border border-slate-800/90"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {prize.skill ? (
                      <SkillEmblem
                        skill={prize.skill}
                        size={32}
                        unlocked
                        rarity={state.skillRarities?.[prize.skill.id] ?? (prize.skill.requiresAct2 ? 'rare' : 'common')}
                        stars={state.skillStars?.[prize.skill.id] ?? 0}
                      />
                    ) : prize.familiarId ? (
                      <FamiliarSprite familiarId={prize.familiarId} size={32} />
                    ) : prize.relic ? (
                      <RelicSprite relicId={prize.relic.id} size={30} />
                    ) : prize.resourceKind ? (
                      <div className="w-8 h-8 rounded-lg bg-[#0B0E14] border border-slate-700 flex items-center justify-center shrink-0">
                        <ResourceSprite kind={prize.resourceKind} size={20} interactive={false} />
                      </div>
                    ) : (
                      <div className="w-8 h-8 rounded-lg bg-[#0B0E14] border border-slate-700 flex items-center justify-center text-amber-300 shrink-0">
                        <Swords className="w-4 h-4" />
                      </div>
                    )}

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-bold text-white truncate">
                          {prize.name}
                        </span>
                        <span className={`text-[9px] font-extrabold ${prize.tierColorClass}`}>
                          {prize.tierLabel}
                        </span>
                        {prize.badgeText && (
                          <span
                            className={`text-[9px] px-1.5 py-0 rounded border font-mono-num font-bold ${
                              prize.owned
                                ? 'bg-emerald-950/70 border-emerald-500/40 text-emerald-300'
                                : 'bg-amber-950/60 border-amber-400/50 text-amber-200'
                            }`}
                          >
                            {prize.badgeText}
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-400 truncate">
                        {prize.subLabel}
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0 font-mono-num">
                    <span
                      className={`px-2 py-1 rounded-lg border text-[11px] font-extrabold ${
                        prize.isJackpotOnly
                          ? 'bg-fuchsia-950/70 border-fuchsia-400/60 text-fuchsia-200'
                          : 'bg-[#0B0E14] border-slate-700 text-amber-300'
                      }`}
                    >
                      {formatOddsPercent(prize.probabilityPct)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
