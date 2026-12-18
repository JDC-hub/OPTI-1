import React, { useState } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Hammer,
  Music,
  ShoppingBag,
  Users,
  VolumeX,
  X,
} from 'lucide-react';
import { GameState } from '../types/game';
import { hasTerravoraUnlocked, isPrologueCleared } from '../data/gameData';
import { isAbyssalMawErratic } from '../data/actProgressionData';
import { formatCompact } from '../utils/format';
import { OreLogo, RESOURCE_META, ResourceKind, ResourceLogo, ResourceSprite } from './ResourceArt';

interface ResourceHeaderBarProps {
  state: GameState;
  onToggleMusic?: () => void;
  onSmeltRefinedOre?: () => void;
  onBuyOre?: () => void;
  onOpenCoop?: () => void;
  isCoopActive?: boolean;
}

const PROLOGUE_BAR_RESOURCES: ResourceKind[] = ['gold', 'ore', 'skillEssence', 'starShards'];
const ACT1_BAR_RESOURCES: ResourceKind[] = [
  'gold',
  'wood',
  'stone',
  'ore',
  'skillEssence',
  'starShards',
];

const MAIN_VAULT_RESOURCES: ResourceKind[] = [
  'gold',
  'wood',
  'stone',
  'spiritDew',
  'soulFruit',
  'skillEssence',
  'fortuneKeys',
  'relicDust',
  'rerollCrystal',
  'lockstone',
  'specialPrayerSeals',
  'abyssalPrism',
  'starShards',
  'energy',
];

const ACT1_PELAGOS_LOOT: ResourceKind[] = [
  'seaGlass',
  'coralAmber',
  'abyssalPearl',
  'emberRoot',
  'tideKelp',
  'iceDew',
];

const ACT2_TERRAVORA_LOOT: ResourceKind[] = [
  'ochreShard',
  'ironrootAmber',
  'slagQuartz',
  'basaltCore',
  'sunforgeRelic',
];

export const ResourceHeaderBar: React.FC<ResourceHeaderBarProps> = ({
  state,
  onToggleMusic,
  onSmeltRefinedOre,
  onBuyOre,
  onOpenCoop,
  isCoopActive = false,
}) => {
  const [orePopoverOpen, setOrePopoverOpen] = useState(false);
  const [vaultOresExpanded, setVaultOresExpanded] = useState(false);
  const [vaultOpen, setVaultOpen] = useState(false);
  const [vaultView, setVaultView] = useState<'main' | 'pelagos' | 'terravora'>('main');
  const [showVaultedPelagos, setShowVaultedPelagos] = useState(false);

  const prologueCleared = isPrologueCleared(state);
  const terraUnlocked = hasTerravoraUnlocked(state);
  const musicOn = state.musicEnabled !== false;

  const upperResources = prologueCleared ? ACT1_BAR_RESOURCES : PROLOGUE_BAR_RESOURCES;
  const visibleMainResources = MAIN_VAULT_RESOURCES.filter((kind) => {
    if ((kind === 'lockstone' || kind === 'specialPrayerSeals') && !terraUnlocked) return false;
    if (
      kind === 'abyssalPrism' &&
      (state.materials.abyssalPrism ?? 0) <= 0 &&
      !isAbyssalMawErratic(state)
    ) {
      return false;
    }
    if (
      !prologueCleared &&
      (kind === 'wood' ||
        kind === 'stone' ||
        kind === 'spiritDew' ||
        kind === 'soulFruit' ||
        kind === 'fortuneKeys' ||
        kind === 'relicDust' ||
        kind === 'rerollCrystal')
    ) {
      return false;
    }
    return true;
  });

  const closeVault = () => {
    setVaultOpen(false);
    setVaultView('main');
  };

  const amounts: Record<Exclude<ResourceKind, 'prayerSeals'>, number> = {
    gold: state.gold,
    wood: state.materials.wood ?? 0,
    stone: state.materials.stone ?? 0,
    starShards: state.starShards,
    specialPrayerSeals: state.specialPrayerSeals ?? 0,
    skillEssence: state.skillEssence,
    ore: state.materials.ore,
    refinedOre: state.materials.refinedOre,
    astralOre: state.materials.astralOre,
    spiritDew: state.materials.spiritDew ?? 0,
    soulFruit: state.materials.soulFruit ?? 0,
    emberRoot: state.materials.emberRoot ?? 0,
    tideKelp: state.materials.tideKelp ?? 0,
    iceDew: state.materials.iceDew ?? 0,
    seaGlass: state.materials.seaGlass ?? 0,
    coralAmber: state.materials.coralAmber ?? 0,
    abyssalPearl: state.materials.abyssalPearl ?? 0,
    ochreShard: state.materials.ochreShard ?? 0,
    ironrootAmber: state.materials.ironrootAmber ?? 0,
    slagQuartz: state.materials.slagQuartz ?? 0,
    basaltCore: state.materials.basaltCore ?? 0,
    sunforgeRelic: state.materials.sunforgeRelic ?? 0,
    lockstone: state.lockTokens ?? 0,
    rerollCrystal: state.rerollTokens ?? 0,
    fortuneKeys: state.fortuneKeys ?? 0,
    relicDust: state.relicDust ?? 0,
    abyssalPrism: state.materials.abyssalPrism ?? 0,
    energy: state.energy,
  };

  const activeContinentLoot =
    vaultView === 'terravora' ? ACT2_TERRAVORA_LOOT : ACT1_PELAGOS_LOOT;
  const showAstralOre = terraUnlocked || amounts.astralOre > 0;
  const totalOresValue = amounts.ore + amounts.refinedOre + amounts.astralOre;

  return (
    <>
      <div className="relative bg-[#0F131B]/95 border-b border-slate-800/90">
        <div className="max-w-5xl mx-auto px-3 lg:px-6 py-1 flex items-center justify-between gap-2">
          <div className="flex items-center sm:flex-wrap gap-x-2.5 sm:gap-x-4 gap-y-1 flex-1 min-w-0 overflow-x-auto no-scrollbar touch-pan-x">
            {upperResources.map((kind, idx) => {
              const meta = RESOURCE_META[kind];
              const val = amounts[kind as Exclude<ResourceKind, 'prayerSeals'>];
              const isOre = kind === 'ore';
              const showOnMobile =
                kind === 'gold' ||
                kind === 'ore' ||
                kind === 'skillEssence' ||
                kind === 'starShards' ||
                (prologueCleared && (kind === 'wood' || kind === 'stone'));

              return (
                <button
                  key={kind}
                  type="button"
                  onClick={() => {
                    if (isOre) {
                      setOrePopoverOpen((v) => !v);
                    } else {
                      setOrePopoverOpen(false);
                      setVaultView('main');
                      setVaultOpen(true);
                    }
                  }}
                  title={
                    isOre
                      ? `Ore: ${val.toLocaleString()} (Click for Refined & Astral Ore)`
                      : `${meta.label}: ${val.toLocaleString()}`
                  }
                  className={`${
                    showOnMobile ? 'inline-flex' : 'hidden sm:inline-flex'
                  } items-center gap-1.5 text-xs font-bold font-mono-num hover:brightness-125 transition focus-visible:outline-none shrink-0 ${
                    isOre
                      ? `px-1.5 py-0.5 rounded-md border ${
                          orePopoverOpen
                            ? 'bg-amber-950/70 border-amber-400/70'
                            : 'border-slate-700/70 bg-[#141A25]'
                        }`
                      : ''
                  } ${
                    prologueCleared && idx === upperResources.length - 2
                      ? 'sm:pl-3 sm:border-l sm:border-slate-800'
                      : ''
                  }`}
                >
                  <ResourceSprite kind={kind} size={15} interactive={false} />
                  <span className={meta.accentClass}>{formatCompact(val)}</span>
                  {isOre && (
                    <ChevronDown
                      className={`w-3 h-3 text-amber-300/80 transition-transform ${
                        orePopoverOpen ? 'rotate-180' : ''
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {onOpenCoop && (
              <button
                type="button"
                onClick={onOpenCoop}
                className={`lg:hidden shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-bold transition whitespace-nowrap ${
                  isCoopActive
                    ? 'bg-[#B9D86A]/20 border-[#B9D86A]/60 text-[#B9D86A]'
                    : 'bg-[#161C28] border-slate-700 text-slate-200 hover:text-white'
                }`}
                title="Co-op Raids"
                aria-label="Open Co-op Raids"
              >
                <Users className="w-3.5 h-3.5" />
                <span>Co-op</span>
              </button>
            )}
            {onToggleMusic && (
              <button
                type="button"
                onClick={onToggleMusic}
                className={`shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-bold transition whitespace-nowrap ${
                  musicOn
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200 hover:bg-emerald-500/25'
                    : 'bg-[#161C28] border-slate-700 text-slate-400 hover:text-white'
                }`}
                title={musicOn ? 'Mute Soundtrack' : 'Enable Soundtrack'}
                aria-label={musicOn ? 'Mute Soundtrack' : 'Enable Soundtrack'}
              >
                {musicOn ? (
                  <Music className="w-3.5 h-3.5 text-emerald-300" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                )}
                <span className="hidden xs:inline sm:inline">{musicOn ? 'Music' : 'Muted'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setOrePopoverOpen(false);
                if (vaultOpen) {
                  closeVault();
                } else {
                  setVaultView('main');
                  setVaultOpen(true);
                }
              }}
              className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#161C28] sm:bg-transparent text-[11px] font-bold text-slate-300 sm:text-slate-400 hover:text-white transition whitespace-nowrap"
              title="Resource Vault"
            >
              <span>Vault</span>
              {vaultOpen ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* Click-Ore Popover: Displays Refined Ore, Astral Ore & Quick Refinery */}
        {orePopoverOpen && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setOrePopoverOpen(false)}
              aria-hidden="true"
            />
            <div className="absolute left-1/2 -translate-x-1/2 sm:left-auto sm:right-24 sm:translate-x-0 top-full mt-1.5 z-50 w-[min(92vw,320px)] rounded-2xl bg-[#141A26] border-2 border-[#0B0E14] pixel-panel shadow-2xl p-3 text-white">
              <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-slate-800">
                <span className="text-[11px] font-extrabold font-pixel text-amber-200">
                  Forge Ore Vault
                </span>
                <button
                  type="button"
                  onClick={() => setOrePopoverOpen(false)}
                  className="p-0.5 rounded text-slate-400 hover:text-white"
                  aria-label="Close Ore Vault"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-1.5 mb-2.5 text-center font-mono-num">
                <div className="p-2 rounded-xl bg-[#0D111A] border border-amber-700/50 flex flex-col items-center gap-1">
                  <OreLogo tier="ore" size={28} />
                  <span className="text-[9px] text-amber-200 font-bold">Ore</span>
                  <span className="text-xs font-extrabold text-white">
                    {amounts.ore.toLocaleString()}
                  </span>
                </div>
                <div className="p-2 rounded-xl bg-[#0D111A] border border-sky-700/50 flex flex-col items-center gap-1">
                  <OreLogo tier="refinedOre" size={28} />
                  <span className="text-[9px] text-sky-300 font-bold">Refined</span>
                  <span className="text-xs font-extrabold text-white">
                    {amounts.refinedOre.toLocaleString()}
                  </span>
                </div>
                <div
                  className={`p-2 rounded-xl bg-[#0D111A] border flex flex-col items-center gap-1 ${
                    showAstralOre
                      ? 'border-purple-700/50'
                      : 'border-slate-800 opacity-50'
                  }`}
                >
                  <OreLogo tier="astralOre" size={28} />
                  <span className="text-[9px] text-purple-300 font-bold">Astral</span>
                  <span className="text-xs font-extrabold text-white">
                    {showAstralOre ? amounts.astralOre.toLocaleString() : 'Sealed'}
                  </span>
                </div>
              </div>

              {(onSmeltRefinedOre || onBuyOre) && (
                <div className="grid grid-cols-2 gap-1.5 text-[10px] font-extrabold font-mono-num">
                  {onSmeltRefinedOre && (
                    <button
                      type="button"
                      disabled={amounts.ore < 8 || amounts.gold < 90}
                      onClick={onSmeltRefinedOre}
                      className="pixel-btn py-1.5 px-2 rounded-xl bg-sky-500 border border-[#0B0E14] text-white flex items-center justify-center gap-1 disabled:opacity-40"
                    >
                      <Hammer className="w-3 h-3" />
                      <span>+1 Ref (8 Ore·90G)</span>
                    </button>
                  )}
                  {onBuyOre && (
                    <button
                      type="button"
                      disabled={amounts.gold < 120}
                      onClick={onBuyOre}
                      className="pixel-btn py-1.5 px-2 rounded-xl bg-amber-400 border border-[#0B0E14] text-[#0B0E14] flex items-center justify-center gap-1 disabled:opacity-40"
                    >
                      <ShoppingBag className="w-3 h-3" />
                      <span>+2 Ore (120G)</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Resource Vault: Main Resources first, Ores grouped cleanly, Continent Loot in cards */}
      {vaultOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-start justify-center pt-14 px-3"
          onClick={closeVault}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-[#161B26] border-2 border-[#0B0E14] shadow-2xl overflow-hidden text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 bg-[#10141C] border-b border-slate-800 gap-2">
              <div className="flex items-center gap-2 min-w-0">
                {vaultView !== 'main' && (
                  <button
                    type="button"
                    onClick={() => setVaultView('main')}
                    className="px-2 py-1 rounded-lg bg-[#1A2233] hover:bg-[#253047] border border-slate-700 text-[11px] font-bold inline-flex items-center gap-1 shrink-0"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Vault</span>
                  </button>
                )}
                <h3 className="text-xs sm:text-sm font-extrabold font-pixel text-amber-200 truncate">
                  {vaultView === 'main'
                    ? 'Resource Vault'
                    : vaultView === 'pelagos'
                    ? 'Pelagos Loot'
                    : 'Terravora Loot'}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeVault}
                className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0"
                aria-label="Close Resource Vault"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {vaultView === 'main' ? (
              <div className="p-3.5 space-y-3 max-h-[75vh] overflow-y-auto">
                <div>
                  <div className="text-[10px] font-extrabold font-pixel text-slate-400 uppercase tracking-wide mb-2">
                    Main Resources
                  </div>

                  {/* Click-to-Expand Ores Row */}
                  <div className="mb-2">
                    <button
                      type="button"
                      onClick={() => setVaultOresExpanded((v) => !v)}
                      className="w-full flex items-center justify-between gap-2.5 p-2.5 rounded-xl bg-[#10141C] hover:bg-[#141B29] border border-amber-500/35 text-left transition"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <ResourceLogo kind="ore" size={36} interactive={false} />
                        <div>
                          <div className="text-xs font-extrabold text-white">
                            Forge Ores
                          </div>
                          <div className="text-[10px] text-slate-400">
                            Tap to inspect Normal, Refined &amp; Astral Ore
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-xs font-extrabold font-mono-num text-amber-200">
                          {amounts.ore.toLocaleString()}
                          <span className="text-slate-500 font-normal">
                            {' '}
                            ({totalOresValue} tot)
                          </span>
                        </span>
                        {vaultOresExpanded ? (
                          <ChevronUp className="w-4 h-4 text-slate-400" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-slate-400" />
                        )}
                      </div>
                    </button>

                    {vaultOresExpanded && (
                      <div className="mt-1.5 grid grid-cols-3 gap-2">
                        {(['ore', 'refinedOre', 'astralOre'] as const).map((oreKind) => {
                          const meta = RESOURCE_META[oreKind];
                          const val = amounts[oreKind];
                          const lockedAstral = oreKind === 'astralOre' && !showAstralOre;
                          return (
                            <div
                              key={oreKind}
                              className={`p-2 rounded-xl bg-[#0C1018] border border-slate-800 flex flex-col items-center text-center gap-1 ${
                                lockedAstral ? 'opacity-50' : ''
                              }`}
                            >
                              <ResourceLogo kind={oreKind} size={30} />
                              <span className="text-[10px] font-bold text-slate-200">
                                {meta.shortLabel}
                              </span>
                              <span className={`text-xs font-extrabold font-mono-num ${meta.accentClass}`}>
                                {lockedAstral ? 'Sealed' : val.toLocaleString()}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {visibleMainResources.map((kind) => {
                      const meta = RESOURCE_META[kind];
                      const val = amounts[kind as Exclude<ResourceKind, 'prayerSeals'>];
                      return (
                        <div
                          key={kind}
                          className="flex items-center justify-between gap-2.5 p-2.5 rounded-xl bg-[#10141C] border border-slate-800"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <ResourceLogo kind={kind} size={36} />
                            <span className="text-xs font-extrabold text-white truncate">
                              {meta.label}
                            </span>
                          </div>
                          <span className={`text-xs font-extrabold font-mono-num shrink-0 ${meta.accentClass}`}>
                            {kind === 'energy' ? `${val}/300` : val.toLocaleString()}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Continent / Act Loot Cards */}
                {prologueCleared && (
                  <div className="pt-2 border-t border-slate-800/90 space-y-2">
                    <div className="text-[10px] font-extrabold font-pixel text-slate-400 uppercase tracking-wide">
                      Regional Loot
                    </div>
                    <div className="grid grid-cols-1 gap-2">
                      {terraUnlocked ? (
                        <button
                          type="button"
                          onClick={() => setVaultView('terravora')}
                          className="group rounded-xl bg-[#1C140E] hover:bg-[#281C13] border border-amber-500/45 hover:border-amber-400 p-2.5 flex items-center justify-between gap-2 text-left transition"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <div className="w-9 h-9 rounded-lg bg-[#120C08] border border-amber-500/40 flex items-center justify-center shrink-0">
                              <ResourceSprite kind="sunforgeRelic" size={22} interactive={false} />
                            </div>
                            <div className="min-w-0">
                              <div className="text-[11px] font-extrabold font-pixel text-amber-200 truncate">
                                Terravora
                              </div>
                              <div className="text-[10px] text-slate-400">
                                Regional Relics &amp; Cores
                              </div>
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-amber-300 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setVaultView('pelagos')}
                          className="group rounded-xl bg-[#0F1726] hover:bg-[#152036] border border-sky-500/45 hover:border-sky-400 p-2.5 flex items-center justify-between gap-2 text-left transition"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <div className="w-9 h-9 rounded-lg bg-[#090F1A] border border-sky-500/40 flex items-center justify-center shrink-0">
                              <ResourceSprite kind="abyssalPearl" size={22} interactive={false} />
                            </div>
                            <div className="min-w-0">
                              <div className="text-[11px] font-extrabold font-pixel text-sky-200 truncate">
                                Pelagos Isles
                              </div>
                              <div className="text-[10px] text-slate-400">
                                Regional Drops &amp; Herbs
                              </div>
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-sky-300 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                        </button>
                      )}
                    </div>

                    {terraUnlocked && (
                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={() => setShowVaultedPelagos((v) => !v)}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-[#0D1119] hover:bg-[#131926] border border-slate-800 text-[10px] font-bold text-slate-400 hover:text-slate-200 flex items-center justify-between"
                        >
                          <span>Vaulted · Pelagos Loot</span>
                          {showVaultedPelagos ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </button>
                        {showVaultedPelagos && (
                          <button
                            type="button"
                            onClick={() => setVaultView('pelagos')}
                            className="mt-1.5 w-full group rounded-xl bg-[#0F1726] hover:bg-[#152036] border border-sky-500/35 hover:border-sky-400 p-2.5 flex items-center justify-between gap-2 text-left transition"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <div className="w-8 h-8 rounded-lg bg-[#090F1A] border border-sky-500/40 flex items-center justify-center shrink-0">
                                <ResourceSprite kind="abyssalPearl" size={18} interactive={false} />
                              </div>
                              <div className="min-w-0">
                                <div className="text-[11px] font-extrabold font-pixel text-sky-200 truncate">
                                  Pelagos Isles
                                </div>
                                <div className="text-[10px] text-slate-400">
                                  Vaulted Pelagos Drops &amp; Herbs
                                </div>
                              </div>
                            </div>
                            <ChevronRight className="w-4 h-4 text-sky-300 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[75vh] overflow-y-auto">
                {activeContinentLoot.map((kind) => {
                  const meta = RESOURCE_META[kind];
                  const val = amounts[kind as Exclude<ResourceKind, 'prayerSeals'>];
                  return (
                    <div
                      key={kind}
                      className="flex items-center justify-between gap-2.5 p-2.5 rounded-xl bg-[#10141C] border border-slate-800"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <ResourceLogo kind={kind} size={36} />
                        <span className="text-xs font-extrabold text-white truncate">
                          {meta.label}
                        </span>
                      </div>
                      <span className={`text-xs font-extrabold font-mono-num shrink-0 ${meta.accentClass}`}>
                        {val.toLocaleString()}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
