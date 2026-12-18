import React, { useMemo, useState } from 'react';
import {
  Ban,
  Coins,
  Crosshair,
  Flame,
  Handshake,
  Lock,
  MapPin,
  ShieldAlert,
  Swords,
} from 'lucide-react';
import { ComputedStats, ContractSealId, GameState } from '../types/game';
import {
  CONTRACT_SEALS,
  MERCENARIES,
  MERCENARY_TROOP_TYPES,
  MercenaryDef,
  getMercenaryBribeCost,
  getMercenaryScaledRewards,
  isMercenaryBribed,
  isMercenaryRevealed,
  isSealUnlocked,
  syncActiveMercenaries,
} from '../data/mercenaryData';
import { formatCompact } from '../utils/format';
import { FactionLogo } from './FactionLogo';
import { MercenaryLogo, MercenarySprite } from './MercenaryLogo';
import { PowerBadge, getLevelReadinessClass } from './PowerBadge';
import { ResourceSprite } from './ResourceArt';

interface MercenariesViewProps {
  state: GameState;
  stats: ComputedStats;
  onHuntMercenary: (merc: MercenaryDef) => void;
  onTrackOnMap: (mercId: string) => void;
  onPayOffBounty: () => void;
  onProvokeBounty: () => void;
  onBribeMercenary: (merc: MercenaryDef) => void;
}

const HELMET_NUMS = [1, 2, 3, 4, 5];

export const MercenariesView: React.FC<MercenariesViewProps> = ({
  state,
  stats,
  onHuntMercenary,
  onTrackOnMap,
  onPayOffBounty,
  onProvokeBounty,
  onBribeMercenary,
}) => {
  const [selectedSeal, setSelectedSeal] = useState<ContractSealId>('copper_1');
  const [selectedMercId, setSelectedMercId] = useState<string>(MERCENARIES[0].id);

  const now = Date.now();
  const heat = Math.max(0, Math.min(5, Math.round(state.bountyHeat ?? 1)));
  const activeList = useMemo(() => syncActiveMercenaries(state, now), [state, now]);
  const huntingCount = activeList.filter((t) => t.mode === 'hunting').length;
  const defeatedIds = state.defeatedMercenaries ?? [];
  const sealMeta = CONTRACT_SEALS.find((s) => s.id === selectedSeal) ?? CONTRACT_SEALS[0];
  const sealMercs = useMemo(
    () => MERCENARIES.filter((m) => m.sealId === selectedSeal),
    [selectedSeal]
  );

  const selectedMerc =
    MERCENARIES.find((m) => m.id === selectedMercId) ?? sealMercs[0];
  const isSelDiscovered = isMercenaryRevealed(selectedMerc, state);
  const isSelDefeated = defeatedIds.includes(selectedMerc.id);
  const selTracker = activeList.find((a) => a.id === selectedMerc.id);
  const isSelActive = Boolean(selTracker);
  const isSelBribed = isMercenaryBribed(selectedMerc.id, state, now);
  const selBribeRemainingMin = isSelBribed
    ? Math.max(1, Math.ceil(((state.bribedMercenaries?.[selectedMerc.id] ?? now) - now) / 60000))
    : 0;
  const selBribeCost = getMercenaryBribeCost(selectedMerc);
  const selTroopType = MERCENARY_TROOP_TYPES.find(
    (t) => t.id === selectedMerc.troopTypeId
  );
  const selTroopClassLabel = selectedMerc.troopClass
    ? selectedMerc.troopClass.charAt(0).toUpperCase() + selectedMerc.troopClass.slice(1)
    : selTroopType?.troopTierLabel ?? 'Tier 1';
  const scaledRewards = getMercenaryScaledRewards(selectedMerc, heat, huntingCount);

  const payoffCost = Math.max(0, heat * 110);

  return (
    <div className="h-full min-h-0 flex flex-col gap-2">
      {/* Compact Header & Bounty Heat */}
      <div className="shrink-0 rounded-2xl bg-[#10141C] border-2 border-[#0B0E14] pixel-panel px-4 py-2 text-white flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <FactionLogo factionId="mercenaries" size={24} />
            <h2 className="text-sm sm:text-base font-extrabold font-pixel text-amber-300">
              Mercenaries
            </h2>
            <span className="px-2 py-0.5 rounded-md bg-amber-950/80 border border-amber-500/40 text-amber-200 text-[10px] font-bold">
              Copper Seals · T1 Classes
            </span>
          </div>
          <div className="flex items-center gap-1">
            {HELMET_NUMS.map((lv) => (
              <ShieldAlert
                key={lv}
                className={`w-4 h-4 ${lv <= heat ? 'text-rose-400' : 'text-slate-700'}`}
              />
            ))}
            <span className="ml-1 text-[11px] font-mono-num font-extrabold text-rose-300">
              {activeList.length}/5
            </span>
          </div>
          {scaledRewards.multiplier > 1 && (
            <span className="px-2 py-0.5 rounded-lg bg-amber-500/20 border border-amber-400/50 text-amber-200 text-[10px] font-mono-num font-extrabold">
              ×{scaledRewards.multiplier.toFixed(2)} Bounty
            </span>
          )}
          {heat < 5 && (
            <button
              type="button"
              onClick={onProvokeBounty}
              className="pixel-btn px-2 py-1 rounded-lg bg-rose-950/90 hover:bg-rose-900 border border-rose-500/60 text-rose-200 text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap"
            >
              <Flame className="w-3 h-3" />
              <span>+1 Heat</span>
            </button>
          )}
          {heat > 0 && (
            <button
              type="button"
              disabled={state.gold < payoffCost}
              onClick={onPayOffBounty}
              className="pixel-btn px-2 py-1 rounded-lg bg-[#182032] hover:bg-[#24304B] border border-amber-500/50 text-amber-200 text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap disabled:opacity-40"
            >
              <Coins className="w-3 h-3 text-amber-300" />
              <span>Clear All ({payoffCost}G)</span>
            </button>
          )}
        </div>

        {/* Active Map Logos */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {activeList.length === 0 ? (
            <span className="text-[10px] text-emerald-300 font-bold">
              No active hunters targeting you
            </span>
          ) : (
            activeList.map((tracker) => {
              const m = MERCENARIES.find((item) => item.id === tracker.id);
              if (!m) return null;
              const isDisc = isMercenaryRevealed(m, state);
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setSelectedSeal(m.sealId);
                    setSelectedMercId(m.id);
                  }}
                  title={isDisc ? m.name : '? Hunter'}
                  className={`px-2 py-1 rounded-lg border text-[10px] font-bold flex items-center gap-1 transition-colors ${
                    selectedMerc.id === m.id
                      ? 'bg-[#1D2538] border-rose-400 text-white'
                      : tracker.mode === 'truce'
                      ? 'bg-[#12221D] border-emerald-600/60 text-emerald-200'
                      : 'bg-[#141A26] border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  <MercenaryLogo
                    sealId={m.sealId}
                    weaponStyle={m.weaponStyle}
                    crestPrimary={m.crestPrimary}
                    crestAccent={m.crestAccent}
                    discovered={isDisc}
                    isHunting={tracker.mode === 'hunting'}
                    size={16}
                  />
                  <span>{isDisc ? m.name.split(' ')[0] : '?'}</span>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Contract Seal Selector (Copper I–III) */}
      <div className="shrink-0 grid grid-cols-3 gap-2">
        {CONTRACT_SEALS.map((seal) => {
          const unlocked = isSealUnlocked(seal.id, state);
          const sealCount = MERCENARIES.filter((m) => m.sealId === seal.id).length;
          const sealCleared = MERCENARIES.filter(
            (m) => m.sealId === seal.id && defeatedIds.includes(m.id)
          ).length;
          const isSelected = selectedSeal === seal.id;
          return (
            <button
              key={seal.id}
              type="button"
              onClick={() => {
                setSelectedSeal(seal.id);
                const firstInSeal = MERCENARIES.find((m) => m.sealId === seal.id);
                if (firstInSeal) setSelectedMercId(firstInSeal.id);
              }}
              className={`px-3 py-1.5 rounded-xl border-2 text-left transition-colors flex items-center justify-between gap-2 ${
                isSelected
                  ? 'bg-[#211A14] border-amber-400 text-white'
                  : 'bg-[#151A25] border-slate-800 text-slate-300 hover:border-slate-600'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <FactionLogo factionId="mercenaries" sealId={seal.id} size={22} />
                <div className="min-w-0">
                  <div
                    className="text-xs font-extrabold font-pixel truncate"
                    style={{ color: seal.accentHex }}
                  >
                    {seal.label}
                  </div>
                  <div className="text-[10px] font-mono-num text-slate-400">
                    {sealCleared}/{sealCount}
                  </div>
                </div>
              </div>
              {!unlocked && <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />}
            </button>
          );
        })}
      </div>

      {/* 5 Human Mercenary Sprites */}
      <div className="flex-1 min-h-0 overflow-y-auto pr-0.5 grid grid-cols-2 sm:grid-cols-5 gap-2">
        {sealMercs.map((merc) => {
          const isDisc = isMercenaryRevealed(merc, state);
          const isDefeated = defeatedIds.includes(merc.id);
          const isBribed = isMercenaryBribed(merc.id, state, now);
          const tracker = activeList.find((a) => a.id === merc.id);
          const isSelected = selectedMerc.id === merc.id;

          return (
            <button
              key={merc.id}
              type="button"
              onClick={() => setSelectedMercId(merc.id)}
              className={`relative overflow-hidden rounded-2xl border-2 p-2 flex flex-col items-center justify-between gap-1.5 transition-all pixel-panel ${
                isSelected
                  ? 'bg-[#1E2638] border-amber-400 scale-[1.02]'
                  : isDefeated
                  ? 'bg-[#171217] border-rose-800/70 opacity-85'
                  : isBribed
                  ? 'bg-[#101E1A] border-emerald-500/60'
                  : tracker
                  ? 'bg-[#20141C] border-rose-500/70 hover:border-rose-400'
                  : 'bg-[#141923] border-[#0B0E14] hover:border-slate-600'
              }`}
            >
              {/* Top Corner Status Dot */}
              <div className="w-full flex items-center justify-between text-[10px] font-mono-num">
                <span className="text-slate-500 font-bold">#{merc.rankOrder}</span>
                {isDefeated ? (
                  <Ban className="w-3.5 h-3.5 text-rose-400" strokeWidth={2.8} />
                ) : isBribed ? (
                  <Handshake className="w-3.5 h-3.5 text-emerald-400" />
                ) : tracker ? (
                  <Crosshair className="w-3.5 h-3.5 text-rose-400" />
                ) : (
                  <span className="w-2 h-2" />
                )}
              </div>

              {/* Human Sprite (? silhouette until revealed, then actual human sprite + X if defeated) */}
              <div className="relative py-0.5 flex items-center justify-center">
                <MercenarySprite
                  merc={merc}
                  discovered={isDisc}
                  isHunting={tracker?.mode === 'hunting'}
                  defeated={isDefeated}
                  size={72}
                />
                {isDefeated && (
                  <span className="absolute -bottom-0.5 px-2 py-0.5 rounded bg-rose-950/95 border border-rose-500 text-rose-200 text-[9px] font-extrabold font-pixel tracking-wider -rotate-3 shadow">
                    ELIMINATED
                  </span>
                )}
              </div>

              {/* Minimal Label */}
              <div className="w-full text-center">
                <div className="text-xs font-extrabold font-pixel text-white truncate">
                  {isDisc ? merc.name.split(' ')[0] : '?'}
                </div>
                <div className="text-[9px] font-bold text-indigo-300/90 truncate">
                  T{merc.troopTier ?? 1} · {merc.troopClass ? merc.troopClass.charAt(0).toUpperCase() + merc.troopClass.slice(1) : 'Troop'}
                </div>
                <div className="mt-0.5 flex items-center justify-center gap-1 text-[10px] font-mono-num">
                  <span
                    className={`px-1 py-0.2 rounded border text-[9px] font-extrabold leading-tight ${getLevelReadinessClass(
                      state.level,
                      merc.enemyLevel
                    )}`}
                  >
                    Lv.{merc.enemyLevel}
                  </span>
                  <PowerBadge
                    power={merc.recommendedCp}
                    heroPower={stats.combatPower}
                    iconSize={11}
                    label="Recommended Power"
                  />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Mercenary Bar */}
      <div className="shrink-0 rounded-2xl bg-[#161C28] border-2 border-[#0B0E14] pixel-panel px-4 py-2.5 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="relative w-16 h-16 rounded-xl bg-[#0B0E14] border border-slate-700 flex items-center justify-center shrink-0 overflow-hidden">
            <MercenarySprite
              merc={selectedMerc}
              discovered={isSelDiscovered}
              isHunting={selTracker?.mode === 'hunting'}
              defeated={isSelDefeated}
              size={58}
            />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-extrabold font-pixel text-white">
                {isSelDiscovered ? selectedMerc.name : '???'}
              </span>
              <span className="text-[11px] font-bold" style={{ color: sealMeta.accentHex }}>
                {isSelDiscovered ? selectedMerc.title : sealMeta.label}
              </span>
              <span
                className={`px-1.5 py-0.5 rounded border text-[10px] font-extrabold font-mono-num ${getLevelReadinessClass(
                  state.level,
                  selectedMerc.enemyLevel
                )}`}
              >
                Lv.{selectedMerc.enemyLevel}
              </span>
              <PowerBadge
                power={selectedMerc.recommendedCp}
                heroPower={stats.combatPower}
                iconSize={12}
                className="text-[11px]"
                label="Recommended Power"
              />
              {isSelDefeated && (
                <span className="px-1.5 py-0.5 rounded bg-rose-950 border border-rose-500/80 text-rose-200 text-[9px] font-extrabold font-pixel">
                  ELIMINATED
                </span>
              )}
              {isSelBribed && (
                <span className="px-1.5 py-0.5 rounded bg-emerald-950 border border-emerald-500/70 text-emerald-200 text-[9px] font-extrabold">
                  Truce ({selBribeRemainingMin}m)
                </span>
              )}
            </div>

            <div className="text-[11px] text-slate-300 truncate mt-0.5">
              <span className="inline-block mr-1.5 px-1.5 py-0.2 rounded bg-indigo-950/90 border border-indigo-400/50 text-indigo-200 text-[10px] font-extrabold">
                T{selectedMerc.troopTier ?? 1} {selTroopClassLabel}
              </span>
              {selTroopType ? (
                <span className="text-indigo-300 font-bold">{selTroopType.name} · </span>
              ) : null}
              {isSelDiscovered
                ? `${selectedMerc.element} · ${selectedMerc.weakness}`
                : selectedMerc.clueHint}
            </div>

            <div className="flex items-center gap-3 mt-1 text-[11px] font-mono-num flex-wrap">
              <span className="inline-flex items-center gap-1 text-amber-300 font-bold">
                <ResourceSprite kind="gold" size={13} />
                {scaledRewards.gold}
              </span>
              <span className="inline-flex items-center gap-1 text-orange-300 font-bold">
                <ResourceSprite kind="starShards" size={13} />
                {scaledRewards.shards}
              </span>
              <span className="inline-flex items-center gap-1 text-yellow-300 font-bold">
                <ResourceSprite kind="prayerSeals" size={13} />
                {scaledRewards.seals}
              </span>
              <span className="inline-flex items-center gap-1 text-emerald-300 font-bold">
                <ResourceSprite kind="skillEssence" size={13} />
                {scaledRewards.essence}
              </span>
              <span className="inline-flex items-center gap-1 text-sky-300 font-bold">
                <ResourceSprite kind="ore" size={13} />
                {scaledRewards.ore}
              </span>
              {scaledRewards.refinedOre > 0 && (
                <span className="inline-flex items-center gap-1 text-cyan-300 font-bold">
                  <ResourceSprite kind="refinedOre" size={13} />
                  {scaledRewards.refinedOre}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          {!isSelDefeated && (isSelDiscovered || isSelActive) && !isSelBribed && (
            <button
              type="button"
              disabled={state.gold < selBribeCost}
              onClick={() => onBribeMercenary(selectedMerc)}
              className="pixel-btn px-3 py-2 rounded-xl bg-[#192334] hover:bg-[#23324B] border border-emerald-500/60 text-emerald-200 text-xs font-extrabold flex items-center gap-1.5 disabled:opacity-35 whitespace-nowrap"
            >
              <Handshake className="w-3.5 h-3.5" />
              <span>Pay Off ({selBribeCost}G)</span>
            </button>
          )}

          {isSelDiscovered && !isSelDefeated && (
            <button
              type="button"
              onClick={() => onTrackOnMap(selectedMerc.id)}
              className="pixel-btn px-3 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-white text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>Show on Map</span>
            </button>
          )}

          <button
            type="button"
            disabled={!isSealUnlocked(selectedMerc.sealId, state) || (!isSelDiscovered && !isSelActive)}
            onClick={() => onHuntMercenary(selectedMerc)}
            className="pixel-btn px-4 py-2 rounded-xl bg-[#B9D86A] hover:brightness-105 border-2 border-[#0B0E14] text-[#0B0E14] text-xs font-extrabold flex items-center gap-1.5 disabled:opacity-35 whitespace-nowrap"
          >
            <Swords className="w-3.5 h-3.5" />
            <span>{isSelDefeated ? 'Rematch' : 'Hunt'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
