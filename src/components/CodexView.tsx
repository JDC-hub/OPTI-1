import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronDown,
  Compass,
  Crown,
  FlaskConical,
  Gem,
  Lock,
  RotateCcw,
  Search,
  Shield,
  Skull,
  SlidersHorizontal,
  Sparkles,
  Swords,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { EquipSlot, GameState, GearClassVariant, Rarity } from '../types/game';
import {
  FAMILIARS,
  LEGENDARY_PLUS_RARITIES,
  MYTHIC_PLUS_RARITIES,
  RARITY_CONFIG,
  RARITY_ORDER,
  SUBSTAT_POOL,
  getGearStats,
  getSubstatSlotSpec,
  getSubstatThemeProfile,
  hasTerravoraUnlocked,
} from '../data/gameData';
import { isAct1FullyLiberated } from '../data/troopData';
import {
  CODEX_BREWS,
  CODEX_CHRONICLES,
  CODEX_ENEMIES,
  CODEX_GEAR,
  CODEX_RELICS,
  CodexEnemyActId,
  CodexEnemyCategory,
  CodexEnemyEntry,
  CodexEnemyRoute,
  CodexGearEntry,
  collectDiscoveredEnemyIds,
  collectDiscoveredGearTokens,
  getCodexEnemyAvailability,
  isCodexPersonaEncountered,
} from '../data/codexData';
import { formatCompact } from '../utils/format';
import { BossPortrait, EnemyTierTag, FamiliarSprite, GearIcon, MonsterSprite } from './GameArt';
import {
  CODEX_ENEMY_FACTIONS,
  FACTION_META,
  FactionLogo,
  GameFactionId,
} from './FactionLogo';
import { MERCENARIES } from '../data/mercenaryData';
import { MercenarySprite } from './MercenaryLogo';
import { RESOURCE_META, ResourceLogo } from './ResourceArt';
import { ALL_RELICS, RELIC_SETS, getSetUnlockProgress } from '../data/relicData';
import { RELIC_RARITY_STYLE, RelicSprite } from './RelicLogo';
import { CodexMilestoneTrackerCard } from './Phase5Modals';

type CodexSection = 'gear' | 'enemies' | 'more';
type CodexActFilter = CodexEnemyActId | 'all';
type UnlockFilter = 'all' | 'unlocked' | 'locked';
type VolumeTab = 'brews' | 'relics' | 'chronicles';

const ACT_BADGE_META: Record<CodexEnemyActId, { label: string; badgeClass: string }> = {
  act1: {
    label: 'Pelagos Isles',
    badgeClass: 'bg-sky-950/80 text-sky-200 border-sky-500/40',
  },
  act2: {
    label: 'Terravora Canyons',
    badgeClass: 'bg-amber-950/80 text-amber-200 border-amber-500/40',
  },
  eclipse: {
    label: 'Eclipse Order',
    badgeClass: 'bg-fuchsia-950/80 text-fuchsia-200 border-fuchsia-500/40',
  },
};

const SLOT_LABELS: Record<'all' | EquipSlot, string> = {
  all: 'All Slots',
  weapon: 'Weapon',
  offhand: 'Offhand',
  helm: 'Helm',
  armor: 'Armor',
  boots: 'Boots',
};

const CLASS_LABELS: Record<'all' | GearClassVariant, string> = {
  all: 'All Classes',
  neutral: 'Neutral',
  swordsman: 'Swordsman',
  mage: 'Mage',
};

const ENEMY_CATEGORY_LABELS: Record<'all' | CodexEnemyCategory, string> = {
  all: 'All Tiers',
  regular: 'Regular',
  elite: 'Elite',
  miniboss: 'Mini-Boss',
  boss: 'Boss',
  continent_boss: 'Continent Boss',
  overlord: 'Overlord',
};

const ELEMENT_COLORS: Record<string, string> = {
  Water: 'text-sky-300 border-sky-500/40 bg-sky-950/50',
  Earth: 'text-amber-300 border-amber-500/40 bg-amber-950/50',
  Air: 'text-emerald-300 border-emerald-500/40 bg-emerald-950/50',
  Fire: 'text-orange-300 border-orange-500/40 bg-orange-950/50',
  Blight: 'text-lime-300 border-lime-500/40 bg-lime-950/50',
  Shadow: 'text-indigo-300 border-indigo-500/40 bg-indigo-950/50',
  Ash: 'text-orange-300 border-orange-500/40 bg-orange-950/50',
  Void: 'text-purple-300 border-purple-500/40 bg-purple-950/50',
  Light: 'text-yellow-200 border-yellow-400/40 bg-yellow-950/50',
  Chaos: 'text-fuchsia-300 border-fuchsia-500/50 bg-fuchsia-950/60',
};

function formatEnemyLocationLines(raw: string): string[] {
  const parts = raw
    .split(/\s+\/\s+|\s+·\s+|\/(?![^()]*\))/)
    .map((s) => s.trim())
    .filter(Boolean);
  return parts.length > 0 ? parts : [raw];
}

export const CodexView: React.FC<{
  state: GameState;
  initialSection?: CodexSection;
  onNavigateToEnemySource?: (route: CodexEnemyRoute) => void;
  onClaimCodexMilestone?: (kills: number) => void;
}> = ({ state, initialSection = 'gear', onNavigateToEnemySource, onClaimCodexMilestone }) => {
  const [actFilter, setActFilter] = useState<CodexActFilter>(() =>
    state.currentContinentId === 'earth' ? 'act2' : 'act1'
  );
  const [section, setSection] = useState<CodexSection>(initialSection);
  const [unlockFilter, setUnlockFilter] = useState<UnlockFilter>('all');
  const [tierFilter, setTierFilter] = useState<'all' | 0 | 1 | 2>('all');
  const [slotFilter, setSlotFilter] = useState<'all' | EquipSlot>('all');
  const [classFilter, setClassFilter] = useState<'all' | GearClassVariant>('all');
  const [rarityFilter, setRarityFilter] = useState<'all' | Rarity>('all');
  const [enemyCategoryFilter, setEnemyCategoryFilter] = useState<'all' | CodexEnemyCategory>('all');
  const [enemyFactionFilter, setEnemyFactionFilter] = useState<'all' | GameFactionId>('all');
  const [query, setQuery] = useState<string>('');

  const [selectedGear, setSelectedGear] = useState<CodexGearEntry | null>(null);
  const [previewGearLv, setPreviewGearLv] = useState<number>(1);
  const [previewSlotLv, setPreviewSlotLv] = useState<number>(1);
  const [selectedEnemy, setSelectedEnemy] = useState<CodexEnemyEntry | null>(null);
  const [volumeTab, setVolumeTab] = useState<VolumeTab>('brews');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [gearFilterTab, setGearFilterTab] = useState<'tier' | 'slot' | 'rarity' | 'class'>('tier');
  const [enemyFilterTab, setEnemyFilterTab] = useState<'tier' | 'faction'>('tier');

  const openGearInspector = (entry: CodexGearEntry) => {
    setSelectedGear(entry);
    setPreviewGearLv(entry.lockedGearLevel ?? entry.minGearLevel);
    setPreviewSlotLv(Math.max(1, state.slotLevels?.[entry.slot] ?? 1));
  };

  const terraUnlocked = hasTerravoraUnlocked(state);
  const effectiveActFilter: CodexActFilter =
    !terraUnlocked && actFilter === 'act2' ? 'act1' : actFilter;

  const discoveredGear = useMemo(() => collectDiscoveredGearTokens(state), [state]);
  const discoveredEnemies = useMemo(() => collectDiscoveredEnemyIds(state), [state]);

  const visibleCodexGear = useMemo(
    () => (terraUnlocked ? CODEX_GEAR : CODEX_GEAR.filter((e) => e.act !== 'act2')),
    [terraUnlocked]
  );

  const visibleCodexEnemies = useMemo(
    () => (terraUnlocked ? CODEX_ENEMIES : CODEX_ENEMIES.filter((e) => e.act !== 'act2')),
    [terraUnlocked]
  );

  const actGearPool = useMemo(
    () =>
      effectiveActFilter === 'all'
        ? visibleCodexGear
        : visibleCodexGear.filter((e) => e.act === effectiveActFilter),
    [effectiveActFilter, visibleCodexGear]
  );

  const actEnemyPool = useMemo(
    () =>
      effectiveActFilter === 'all'
        ? visibleCodexEnemies
        : visibleCodexEnemies.filter((e) => e.act === effectiveActFilter),
    [effectiveActFilter, visibleCodexEnemies]
  );

  const act1Progress = useMemo(() => {
    const gearItems = CODEX_GEAR.filter((e) => e.act === 'act1');
    const enemyItems = CODEX_ENEMIES.filter((e) => e.act === 'act1');
    const unlocked =
      gearItems.filter((e) => discoveredGear.has(e.id)).length +
      enemyItems.filter((e) => discoveredEnemies.has(e.id)).length;
    return { unlocked, total: gearItems.length + enemyItems.length };
  }, [discoveredEnemies, discoveredGear]);

  const eclipseProgress = useMemo(() => {
    const enemyItems = CODEX_ENEMIES.filter((e) => e.act === 'eclipse');
    const unlocked = enemyItems.filter((e) => discoveredEnemies.has(e.id)).length;
    return { unlocked, total: enemyItems.length };
  }, [discoveredEnemies]);

  const act2Progress = useMemo(() => {
    const gearItems = CODEX_GEAR.filter((e) => e.act === 'act2');
    const enemyItems = CODEX_ENEMIES.filter((e) => e.act === 'act2');
    const unlocked =
      gearItems.filter((e) => discoveredGear.has(e.id)).length +
      enemyItems.filter((e) => discoveredEnemies.has(e.id)).length;
    return { unlocked, total: gearItems.length + enemyItems.length };
  }, [discoveredEnemies, discoveredGear]);

  const unlockedGearCount = useMemo(
    () => actGearPool.filter((entry) => discoveredGear.has(entry.id)).length,
    [actGearPool, discoveredGear]
  );

  const unlockedEnemiesCount = useMemo(
    () => actEnemyPool.filter((entry) => discoveredEnemies.has(entry.id)).length,
    [actEnemyPool, discoveredEnemies]
  );

  const filteredGear = useMemo(() => {
    const q = query.trim().toLowerCase();
    return actGearPool.filter((entry) => {
      const isUnlocked = discoveredGear.has(entry.id);
      if (unlockFilter === 'unlocked' && !isUnlocked) return false;
      if (unlockFilter === 'locked' && isUnlocked) return false;
      if (tierFilter !== 'all' && entry.tier !== tierFilter) return false;
      if (slotFilter !== 'all' && entry.slot !== slotFilter) return false;
      if (classFilter !== 'all' && entry.classVariant !== classFilter) return false;
      if (rarityFilter !== 'all' && entry.rarity !== rarityFilter) return false;
      if (q && !entry.name.toLowerCase().includes(q) && !entry.lore.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [actGearPool, classFilter, discoveredGear, query, rarityFilter, slotFilter, tierFilter, unlockFilter]);

  const availableEnemyCategories = useMemo(() => {
    const cats = new Set(actEnemyPool.map((e) => e.category));
    return (['all', 'regular', 'elite', 'miniboss', 'boss', 'continent_boss', 'overlord'] as const).filter(
      (cat) => cat === 'all' || cats.has(cat)
    );
  }, [actEnemyPool]);

  const availableEnemyFactions = useMemo(() => {
    const facs = new Set(actEnemyPool.map((e) => e.faction));
    return CODEX_ENEMY_FACTIONS.filter((fid) => facs.has(fid));
  }, [actEnemyPool]);

  const filteredEnemies = useMemo(() => {
    const q = query.trim().toLowerCase();
    return actEnemyPool.filter((entry) => {
      const isUnlocked = discoveredEnemies.has(entry.id);
      if (unlockFilter === 'unlocked' && !isUnlocked) return false;
      if (unlockFilter === 'locked' && isUnlocked) return false;
      if (enemyCategoryFilter !== 'all' && entry.category !== enemyCategoryFilter) return false;
      if (enemyFactionFilter !== 'all' && entry.faction !== enemyFactionFilter) return false;
      if (q) {
        const factionMeta = FACTION_META[entry.faction];
        const matchesPersona =
          entry.personas?.some(
            (p) =>
              p.name.toLowerCase().includes(q) ||
              p.location.toLowerCase().includes(q) ||
              (p.note?.toLowerCase().includes(q) ?? false)
          ) ?? false;
        const matchesQuery =
          entry.name.toLowerCase().includes(q) ||
          entry.location.toLowerCase().includes(q) ||
          matchesPersona ||
          (entry.factionNote?.toLowerCase().includes(q) ?? false) ||
          (entry.species?.toLowerCase().includes(q) ?? false) ||
          factionMeta.name.toLowerCase().includes(q) ||
          factionMeta.shortName.toLowerCase().includes(q);
        if (!matchesQuery) return false;
      }
      return true;
    });
  }, [
    actEnemyPool,
    discoveredEnemies,
    enemyCategoryFilter,
    enemyFactionFilter,
    query,
    unlockFilter,
  ]);

  const gearFilterCounts = useMemo(() => {
    const tiers: Record<'all' | number, number> = { all: actGearPool.length, 0: 0, 1: 0, 2: 0 };
    const slots: Record<'all' | EquipSlot, number> = {
      all: actGearPool.length,
      weapon: 0,
      offhand: 0,
      helm: 0,
      armor: 0,
      boots: 0,
    };
    const classes: Record<'all' | GearClassVariant, number> = {
      all: actGearPool.length,
      neutral: 0,
      swordsman: 0,
      mage: 0,
    };
    const rarities: Partial<Record<'all' | Rarity, number>> = {
      all: actGearPool.length,
    };
    for (const r of RARITY_ORDER) {
      rarities[r] = 0;
    }
    for (const item of actGearPool) {
      tiers[item.tier] = (tiers[item.tier] ?? 0) + 1;
      slots[item.slot] = (slots[item.slot] ?? 0) + 1;
      classes[item.classVariant] = (classes[item.classVariant] ?? 0) + 1;
      rarities[item.rarity] = (rarities[item.rarity] ?? 0) + 1;
    }
    return { tiers, slots, classes, rarities };
  }, [actGearPool]);

  const enemyFilterCounts = useMemo(() => {
    const categories: Partial<Record<'all' | CodexEnemyCategory, number>> = {
      all: actEnemyPool.length,
    };
    const factions: Partial<Record<'all' | GameFactionId, number>> = {
      all: actEnemyPool.length,
    };
    for (const enemy of actEnemyPool) {
      categories[enemy.category] = (categories[enemy.category] ?? 0) + 1;
      factions[enemy.faction] = (factions[enemy.faction] ?? 0) + 1;
    }
    return { categories, factions };
  }, [actEnemyPool]);

  const filteredBrews = useMemo(() => {
    const base = terraUnlocked ? CODEX_BREWS : CODEX_BREWS.filter((b) => b.act !== 'act2');
    return effectiveActFilter === 'all' ? base : base.filter((b) => b.act === effectiveActFilter);
  }, [effectiveActFilter, terraUnlocked]);

  const filteredRelics = useMemo(() => {
    const base = terraUnlocked ? CODEX_RELICS : CODEX_RELICS.filter((r) => r.act !== 'act2');
    return effectiveActFilter === 'all' ? base : base.filter((r) => r.act === effectiveActFilter);
  }, [effectiveActFilter, terraUnlocked]);

  const filteredChronicles = useMemo(() => {
    const base = terraUnlocked ? CODEX_CHRONICLES : CODEX_CHRONICLES.filter((ch) => ch.act !== 'act2');
    return effectiveActFilter === 'all' ? base : base.filter((ch) => ch.act === effectiveActFilter);
  }, [effectiveActFilter, terraUnlocked]);

  const handleSelectAct = (nextAct: CodexActFilter) => {
    if (!terraUnlocked && nextAct === 'act2') return;
    setActFilter(nextAct);
    setEnemyCategoryFilter('all');
    setEnemyFactionFilter('all');
    if (nextAct === 'eclipse') {
      setSection('enemies');
    }
  };

  const totalDiscoverable = actGearPool.length + actEnemyPool.length;
  const totalDiscovered = unlockedGearCount + unlockedEnemiesCount;
  const overallPct = Math.round((totalDiscovered / Math.max(1, totalDiscoverable)) * 100);
  const activeActHeading =
    effectiveActFilter === 'act1'
      ? 'Pelagos Isles'
      : effectiveActFilter === 'act2'
      ? 'Terravora Canyons'
      : effectiveActFilter === 'eclipse'
      ? 'Eclipse Order · Hidden Threat'
      : 'All Horizons';

  return (
    <div className="flex-1 min-h-0 flex flex-col gap-1.5">
      {/* Compact Codex Banner & Progress */}
      <div className="shrink-0 pixel-panel rounded-2xl px-3 py-2 bg-gradient-to-br from-[#161D2B] via-[#121722] to-[#0E131D] border-2 border-[#2B3345]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#1F293D] border border-[#B9D86A]/60 flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4 text-[#B9D86A]" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold font-pixel text-white leading-tight">
                Vanguard Codex
              </h2>
              <div className="text-[10px] font-bold text-slate-400">
                {activeActHeading}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 font-mono-num text-[10px]">
            <div className="px-2.5 py-1 rounded-lg bg-[#0B0E14] border border-slate-700/80 flex items-center gap-1.5">
              <span className="text-[9px] text-slate-400 uppercase font-bold">Gear</span>
              <span className="font-extrabold text-[#B9D86A]">
                {unlockedGearCount}/{actGearPool.length}
              </span>
            </div>
            <div className="px-2.5 py-1 rounded-lg bg-[#0B0E14] border border-slate-700/80 flex items-center gap-1.5">
              <span className="text-[9px] text-slate-400 uppercase font-bold">Bestiary</span>
              <span className="font-extrabold text-sky-300">
                {unlockedEnemiesCount}/{actEnemyPool.length}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-1.5 flex items-center gap-2">
          <div className="flex-1 h-1.5 rounded-full bg-[#0B0E14] border border-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#B9D86A] via-sky-400 to-amber-300 transition-all duration-300"
              style={{ width: `${overallPct}%` }}
            />
          </div>
          <span className="text-[9px] font-mono-num font-bold text-[#B9D86A] shrink-0">
            {totalDiscovered}/{totalDiscoverable} ({overallPct}%)
          </span>
        </div>
      </div>

      {/* Compact Act Switcher */}
      <div className={`shrink-0 grid ${terraUnlocked ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3'} gap-1.5`}>
        <button
          type="button"
          onClick={() => handleSelectAct('act1')}
          className={`px-2.5 py-1.5 rounded-xl border-2 text-left transition-colors ${
            effectiveActFilter === 'act1'
              ? 'bg-sky-950/75 border-sky-400 text-white'
              : 'bg-[#141925] border-slate-700/80 text-slate-300 hover:border-slate-500'
          }`}
        >
          <div className="text-[10px] font-extrabold font-pixel text-sky-300 truncate">
            Pelagos Isles
          </div>
          <div className="text-[9px] font-mono-num text-slate-300">
            {act1Progress.unlocked}/{act1Progress.total} Cataloged
          </div>
        </button>

        {terraUnlocked && (
          <button
            type="button"
            onClick={() => handleSelectAct('act2')}
            className={`px-2.5 py-1.5 rounded-xl border-2 text-left transition-colors ${
              effectiveActFilter === 'act2'
                ? 'bg-amber-950/75 border-amber-400 text-white'
                : 'bg-[#141925] border-slate-700/80 text-slate-300 hover:border-slate-500'
            }`}
          >
            <div className="text-[10px] font-extrabold font-pixel text-amber-300 truncate">
              Terravora Canyons
            </div>
            <div className="text-[9px] font-mono-num text-slate-300">
              {act2Progress.unlocked}/{act2Progress.total} Cataloged
            </div>
          </button>
        )}

        <button
          type="button"
          onClick={() => handleSelectAct('eclipse')}
          className={`px-2.5 py-1.5 rounded-xl border-2 text-left transition-colors ${
            effectiveActFilter === 'eclipse'
              ? 'bg-fuchsia-950/75 border-fuchsia-400 text-white'
              : 'bg-[#141925] border-slate-700/80 text-slate-300 hover:border-slate-500'
          }`}
        >
          <div className="text-[10px] font-extrabold font-pixel text-fuchsia-300 truncate">
            Eclipse Order
          </div>
          <div className="text-[9px] font-mono-num text-slate-300">
            {eclipseProgress.unlocked}/{eclipseProgress.total} Overlords
          </div>
        </button>

        <button
          type="button"
          onClick={() => handleSelectAct('all')}
          className={`px-2.5 py-1.5 rounded-xl border-2 text-left transition-colors ${
            effectiveActFilter === 'all'
              ? 'bg-[#222B3B] border-[#B9D86A] text-white'
              : 'bg-[#141925] border-slate-700/80 text-slate-300 hover:border-slate-500'
          }`}
        >
          <div className="text-[10px] font-extrabold font-pixel text-[#B9D86A] truncate">
            All Acts
          </div>
          <div className="text-[9px] font-mono-num text-slate-300 truncate">
            {terraUnlocked ? 'Pelagos + Terravora' : 'Pelagos + Eclipse'}
          </div>
        </button>
      </div>

      {/* Compact Volume Switcher */}
      <div className="shrink-0 grid grid-cols-3 gap-1.5">
        <button
          type="button"
          onClick={() => setSection('gear')}
          className={`px-2.5 py-1.5 rounded-xl border-2 text-[11px] font-extrabold font-pixel flex items-center justify-center gap-1.5 transition-colors ${
            section === 'gear'
              ? 'bg-[#B9D86A] border-[#0B0E14] text-[#0B0E14]'
              : 'bg-[#161B26] border-slate-700/80 text-slate-300 hover:border-slate-500'
          }`}
        >
          <Swords className="w-3.5 h-3.5 shrink-0" />
          <span>Gear ({actGearPool.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setSection('enemies')}
          className={`px-2.5 py-1.5 rounded-xl border-2 text-[11px] font-extrabold font-pixel flex items-center justify-center gap-1.5 transition-colors ${
            section === 'enemies'
              ? 'bg-sky-400 border-[#0B0E14] text-[#0B0E14]'
              : 'bg-[#161B26] border-slate-700/80 text-slate-300 hover:border-slate-500'
          }`}
        >
          <Skull className="w-3.5 h-3.5 shrink-0" />
          <span>Enemies ({actEnemyPool.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setSection('more')}
          className={`px-2.5 py-1.5 rounded-xl border-2 text-[11px] font-extrabold font-pixel flex items-center justify-center gap-1.5 transition-colors ${
            section === 'more'
              ? 'bg-amber-300 border-[#0B0E14] text-[#0B0E14]'
              : 'bg-[#161B26] border-slate-700/80 text-slate-300 hover:border-slate-500'
          }`}
        >
          <Compass className="w-3.5 h-3.5 shrink-0" />
          <span>More</span>
        </button>
      </div>

      {/* Collapsible Filter Accordion & Clean Tabbed List for Gear & Enemies */}
      {section !== 'more' && (() => {
        const activeFilterCount =
          section === 'gear'
            ? (tierFilter !== 'all' ? 1 : 0) +
              (slotFilter !== 'all' ? 1 : 0) +
              (rarityFilter !== 'all' ? 1 : 0) +
              (classFilter !== 'all' ? 1 : 0)
            : (enemyCategoryFilter !== 'all' ? 1 : 0) +
              (enemyFactionFilter !== 'all' ? 1 : 0);
        const hasAnyFilter =
          activeFilterCount > 0 || unlockFilter !== 'all' || query.trim().length > 0;

        const resetAllFilters = () => {
          setTierFilter('all');
          setSlotFilter('all');
          setClassFilter('all');
          setRarityFilter('all');
          setEnemyCategoryFilter('all');
          setEnemyFactionFilter('all');
          setUnlockFilter('all');
          setQuery('');
        };

        return (
          <div className="shrink-0 pixel-panel rounded-2xl p-2 bg-[#151A25] border border-slate-700/80 flex flex-col gap-2">
            {/* Compact Top Control Row */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 bg-[#0B0E14] p-1 rounded-xl border border-slate-800 shrink-0">
                {(['all', 'unlocked', 'locked'] as UnlockFilter[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setUnlockFilter(mode)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold font-pixel capitalize ${
                      unlockFilter === mode
                        ? 'bg-[#B9D86A] text-[#0B0E14]'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>

              <div className="relative flex-1 min-w-[140px]">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={section === 'gear' ? 'Search gear...' : 'Search enemy...'}
                  className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-[#0B0E14] border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#B9D86A]"
                />
              </div>

              <button
                type="button"
                aria-expanded={filtersOpen}
                onClick={() => setFiltersOpen((o) => !o)}
                className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-bold flex items-center gap-1.5 transition-colors shrink-0 ${
                  filtersOpen || activeFilterCount > 0
                    ? 'bg-[#1D2738] border-[#B9D86A]/70 text-[#B9D86A]'
                    : 'bg-[#0B0E14] border-slate-700 text-slate-300 hover:border-slate-500'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Filters</span>
                {activeFilterCount > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full bg-[#B9D86A] text-[#0B0E14] text-[9px] font-mono-num font-extrabold">
                    {activeFilterCount}
                  </span>
                )}
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    filtersOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </div>

            {/* Active Filter Summary Strip (only when filters are set) */}
            {hasAnyFilter && (
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                {section === 'gear' && tierFilter !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setTierFilter('all')}
                    className="px-2 py-0.5 rounded-lg bg-[#0B0E14] border border-[#B9D86A]/60 text-[10px] font-bold text-[#B9D86A] inline-flex items-center gap-1"
                  >
                    <span>T{tierFilter}</span>
                    <X className="w-2.5 h-2.5" />
                  </button>
                )}
                {section === 'gear' && slotFilter !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setSlotFilter('all')}
                    className="px-2 py-0.5 rounded-lg bg-[#0B0E14] border border-sky-400/60 text-[10px] font-bold text-sky-200 inline-flex items-center gap-1"
                  >
                    <span>{SLOT_LABELS[slotFilter]}</span>
                    <X className="w-2.5 h-2.5" />
                  </button>
                )}
                {section === 'gear' && rarityFilter !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setRarityFilter('all')}
                    className={`px-2 py-0.5 rounded-lg bg-[#0B0E14] border text-[10px] font-bold inline-flex items-center gap-1 ${RARITY_CONFIG[rarityFilter].ring} ${RARITY_CONFIG[rarityFilter].text}`}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: RARITY_CONFIG[rarityFilter].hex }}
                    />
                    <span>{RARITY_CONFIG[rarityFilter].label}</span>
                    <X className="w-2.5 h-2.5" />
                  </button>
                )}
                {section === 'gear' && classFilter !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setClassFilter('all')}
                    className="px-2 py-0.5 rounded-lg bg-[#0B0E14] border border-amber-400/60 text-[10px] font-bold text-amber-200 inline-flex items-center gap-1"
                  >
                    <span>{CLASS_LABELS[classFilter]}</span>
                    <X className="w-2.5 h-2.5" />
                  </button>
                )}
                {section === 'enemies' && enemyCategoryFilter !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setEnemyCategoryFilter('all')}
                    className="px-2 py-0.5 rounded-lg bg-[#0B0E14] border border-sky-400/60 text-[10px] font-bold text-sky-200 inline-flex items-center gap-1"
                  >
                    <span>{ENEMY_CATEGORY_LABELS[enemyCategoryFilter]}</span>
                    <X className="w-2.5 h-2.5" />
                  </button>
                )}
                {section === 'enemies' && enemyFactionFilter !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setEnemyFactionFilter('all')}
                    className="px-2 py-0.5 rounded-lg bg-[#0B0E14] border border-[#B9D86A]/60 text-[10px] font-bold text-[#B9D86A] inline-flex items-center gap-1"
                  >
                    <span>{FACTION_META[enemyFactionFilter].shortName}</span>
                    <X className="w-2.5 h-2.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="ml-auto px-2 py-0.5 rounded-lg text-[10px] font-bold text-slate-400 hover:text-white border border-slate-800 bg-[#0B0E14] inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-2.5 h-2.5" />
                  <span>Reset</span>
                </button>
              </div>
            )}

            {/* Collapsible Accordion Body with Clean Tabbed List */}
            {filtersOpen && (
              <div className="rounded-xl bg-[#0D1119] border border-slate-800 overflow-hidden max-h-40 overflow-y-auto">
                {section === 'gear' ? (
                  <>
                    {/* Clean Category Tabs: Tiers | Slots | Rarities | Class */}
                    <div className="grid grid-cols-4 border-b border-slate-800 bg-[#090C12]">
                      {(
                        [
                          { id: 'tier', label: 'Tiers', active: tierFilter !== 'all' },
                          { id: 'slot', label: 'Slots', active: slotFilter !== 'all' },
                          { id: 'rarity', label: 'Rarities', active: rarityFilter !== 'all' },
                          { id: 'class', label: 'Class', active: classFilter !== 'all' },
                        ] as const
                      ).map((tab) => {
                        const isTabSelected = gearFilterTab === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setGearFilterTab(tab.id)}
                            className={`py-2 px-2 text-[11px] font-extrabold font-pixel border-b-2 transition-colors flex items-center justify-center gap-1.5 ${
                              isTabSelected
                                ? 'border-[#B9D86A] text-white bg-[#131924]'
                                : 'border-transparent text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            <span>{tab.label}</span>
                            {tab.active && (
                              <span className="w-1.5 h-1.5 rounded-full bg-[#B9D86A] shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Tabbed List Content */}
                    <div className="p-2">
                      {gearFilterTab === 'tier' && (
                        <div className={`grid grid-cols-2 ${terraUnlocked ? 'sm:grid-cols-4' : 'sm:grid-cols-3'} gap-1.5`}>
                          {(
                            [
                              { value: 'all' as const, label: 'All Tiers' },
                              { value: 0 as const, label: 'T0 · Prologue' },
                              { value: 1 as const, label: 'T1 · Pelagos' },
                              ...(terraUnlocked
                                ? [{ value: 2 as const, label: 'T2 · Terravora' }]
                                : []),
                            ]
                          ).map((opt) => {
                            const selected = tierFilter === opt.value;
                            return (
                              <button
                                key={String(opt.value)}
                                type="button"
                                onClick={() => setTierFilter(opt.value)}
                                className={`px-2.5 py-2 rounded-lg border text-left text-[11px] font-bold flex items-center justify-between gap-2 transition-colors ${
                                  selected
                                    ? 'bg-[#1D283A] border-[#B9D86A] text-white'
                                    : 'bg-[#111622] border-slate-800 text-slate-300 hover:border-slate-600'
                                }`}
                              >
                                <span className="truncate">{opt.label}</span>
                                <span className="text-[10px] font-mono-num text-slate-400 shrink-0">
                                  {gearFilterCounts.tiers[opt.value]}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {gearFilterTab === 'slot' && (
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                          {(['all', 'weapon', 'offhand', 'helm', 'armor', 'boots'] as const).map(
                            (slot) => {
                              const selected = slotFilter === slot;
                              return (
                                <button
                                  key={slot}
                                  type="button"
                                  onClick={() => setSlotFilter(slot)}
                                  className={`px-2.5 py-2 rounded-lg border text-left text-[11px] font-bold flex items-center justify-between gap-2 transition-colors ${
                                    selected
                                      ? 'bg-[#172536] border-sky-400 text-white'
                                      : 'bg-[#111622] border-slate-800 text-slate-300 hover:border-slate-600'
                                  }`}
                                >
                                  <span className="truncate">{SLOT_LABELS[slot]}</span>
                                  <span className="text-[10px] font-mono-num text-slate-400 shrink-0">
                                    {gearFilterCounts.slots[slot]}
                                  </span>
                                </button>
                              );
                            }
                          )}
                        </div>
                      )}

                      {gearFilterTab === 'rarity' && (
                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                          <button
                            type="button"
                            onClick={() => setRarityFilter('all')}
                            className={`px-2.5 py-2 rounded-lg border text-left text-[11px] font-bold flex items-center justify-between gap-2 transition-colors ${
                              rarityFilter === 'all'
                                ? 'bg-[#1D283A] border-[#B9D86A] text-white'
                                : 'bg-[#111622] border-slate-800 text-slate-300 hover:border-slate-600'
                            }`}
                          >
                            <span className="truncate">All Rarities</span>
                            <span className="text-[10px] font-mono-num text-slate-400 shrink-0">
                              {gearFilterCounts.rarities.all}
                            </span>
                          </button>
                          {RARITY_ORDER.filter(
                            (r) => terraUnlocked || !MYTHIC_PLUS_RARITIES.includes(r)
                          ).map((r) => {
                            const rCfg = RARITY_CONFIG[r];
                            const selected = rarityFilter === r;
                            return (
                              <button
                                key={r}
                                type="button"
                                onClick={() => setRarityFilter(r)}
                                className={`px-2.5 py-2 rounded-lg border text-left text-[11px] font-bold flex items-center justify-between gap-2 transition-colors ${
                                  selected
                                    ? `bg-[#182030] ${rCfg.ring}`
                                    : 'bg-[#111622] border-slate-800 hover:border-slate-600'
                                }`}
                              >
                                <span className={`inline-flex items-center gap-1.5 min-w-0 ${rCfg.text}`}>
                                  <span
                                    className="w-2 h-2 rounded-full shrink-0"
                                    style={{ backgroundColor: rCfg.hex }}
                                  />
                                  <span className="truncate">{rCfg.label}</span>
                                </span>
                                <span className="text-[10px] font-mono-num text-slate-400 shrink-0">
                                  {gearFilterCounts.rarities[r]}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {gearFilterTab === 'class' && (
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                          {(['all', 'neutral', 'swordsman', 'mage'] as const).map((cls) => {
                            const selected = classFilter === cls;
                            return (
                              <button
                                key={cls}
                                type="button"
                                onClick={() => setClassFilter(cls)}
                                className={`px-2.5 py-2 rounded-lg border text-left text-[11px] font-bold flex items-center justify-between gap-2 transition-colors ${
                                  selected
                                    ? 'bg-[#251E15] border-amber-400 text-white'
                                    : 'bg-[#111622] border-slate-800 text-slate-300 hover:border-slate-600'
                                }`}
                              >
                                <span className="truncate">{CLASS_LABELS[cls]}</span>
                                <span className="text-[10px] font-mono-num text-slate-400 shrink-0">
                                  {gearFilterCounts.classes[cls]}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <>
                    {/* Clean Enemy Filter Tabs: Tiers | Factions */}
                    <div className="grid grid-cols-2 border-b border-slate-800 bg-[#090C12]">
                      {(
                        [
                          { id: 'tier', label: 'Tiers', active: enemyCategoryFilter !== 'all' },
                          { id: 'faction', label: 'Factions', active: enemyFactionFilter !== 'all' },
                        ] as const
                      ).map((tab) => {
                        const isTabSelected = enemyFilterTab === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setEnemyFilterTab(tab.id)}
                            className={`py-2 px-2 text-[11px] font-extrabold font-pixel border-b-2 transition-colors flex items-center justify-center gap-1.5 ${
                              isTabSelected
                                ? 'border-sky-400 text-white bg-[#131924]'
                                : 'border-transparent text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            <span>{tab.label}</span>
                            {tab.active && (
                              <span className="w-1.5 h-1.5 rounded-full bg-sky-400 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    <div className="p-2">
                      {enemyFilterTab === 'tier' && (
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                          {availableEnemyCategories.map((cat) => {
                            const selected = enemyCategoryFilter === cat;
                            return (
                              <button
                                key={cat}
                                type="button"
                                onClick={() => setEnemyCategoryFilter(cat)}
                                className={`px-2.5 py-2 rounded-lg border text-left text-[11px] font-bold flex items-center justify-between gap-2 transition-colors ${
                                  selected
                                    ? 'bg-[#172536] border-sky-400 text-white'
                                    : 'bg-[#111622] border-slate-800 text-slate-300 hover:border-slate-600'
                                }`}
                              >
                                <span className="truncate">{ENEMY_CATEGORY_LABELS[cat]}</span>
                                <span className="text-[10px] font-mono-num text-slate-400 shrink-0">
                                  {enemyFilterCounts.categories[cat] ?? 0}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {enemyFilterTab === 'faction' && (
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEnemyFactionFilter('all')}
                            className={`px-2.5 py-2 rounded-lg border text-left text-[11px] font-bold flex items-center justify-between gap-2 transition-colors ${
                              enemyFactionFilter === 'all'
                                ? 'bg-[#1D283A] border-[#B9D86A] text-white'
                                : 'bg-[#111622] border-slate-800 text-slate-300 hover:border-slate-600'
                            }`}
                          >
                            <span className="truncate">All Factions</span>
                            <span className="text-[10px] font-mono-num text-slate-400 shrink-0">
                              {enemyFilterCounts.factions.all ?? 0}
                            </span>
                          </button>
                          {availableEnemyFactions.map((fId) => {
                            const selected = enemyFactionFilter === fId;
                            return (
                              <button
                                key={fId}
                                type="button"
                                onClick={() => setEnemyFactionFilter(fId)}
                                className={`px-2.5 py-2 rounded-lg border text-left text-[11px] font-bold flex items-center justify-between gap-2 transition-colors ${
                                  selected
                                    ? 'bg-[#1D283A] border-[#B9D86A] text-white'
                                    : 'bg-[#111622] border-slate-800 text-slate-300 hover:border-slate-600'
                                }`}
                              >
                                <span className="inline-flex items-center gap-1.5 min-w-0">
                                  <FactionLogo factionId={fId} size={14} framed={false} />
                                  <span className="truncate">{FACTION_META[fId].shortName}</span>
                                </span>
                                <span className="text-[10px] font-mono-num text-slate-400 shrink-0">
                                  {enemyFilterCounts.factions[fId] ?? 0}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        );
      })()}

      <div className="flex-1 min-h-0 overflow-y-auto pr-1 flex flex-col gap-2.5 pb-2">
        {/* GEAR GRID */}
        {section === 'gear' && (
        <>
          {actFilter === 'eclipse' ? (
            <div className="pixel-panel rounded-2xl p-6 bg-[#151A25] border border-amber-500/35 text-center space-y-2.5">
              <div className="text-xs font-extrabold font-pixel text-amber-300">
                Eclipse Order Vault
              </div>
              <p className="text-xs text-slate-300 max-w-md mx-auto leading-relaxed">
                {terraUnlocked
                  ? 'Eclipse Overlords currently have Bestiary entries only. Switch to Enemies or Pelagos / Terravora to browse gear.'
                  : 'Eclipse Overlords currently have Bestiary entries only. Switch to Enemies or Pelagos Isles to browse gear.'}
              </p>
              <button
                type="button"
                onClick={() => setSection('enemies')}
                className="pixel-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-400 border-2 border-[#0B0E14] text-[#0B0E14] text-xs font-extrabold"
              >
                <Skull className="w-3.5 h-3.5" />
                <span>View Eclipse Overlords</span>
              </button>
            </div>
          ) : filteredGear.length === 0 ? (
            <div className="pixel-panel rounded-2xl p-8 bg-[#151A25] border border-slate-800 text-center text-xs text-slate-400">
              No gear entries match the current filters.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {filteredGear.map((entry) => {
                const isUnlocked = discoveredGear.has(entry.id);
                const rarConf = RARITY_CONFIG[entry.rarity];
                const sampleBase = entry.sampleItem;
                const statTypes = [
                  sampleBase.baseAtk > 0 ? 'ATK' : null,
                  sampleBase.baseDef > 0 ? 'DEF' : null,
                  sampleBase.baseHp > 0 ? 'HP' : null,
                  sampleBase.baseSpd > 0 ? 'SPD' : null,
                ]
                  .filter(Boolean)
                  .join(' · ');
                const lvRangeLabel =
                  typeof entry.lockedGearLevel === 'number'
                    ? `Fixed Lv.${entry.lockedGearLevel}`
                    : entry.minGearLevel === entry.maxGearLevel
                    ? `Drop Lv.${entry.minGearLevel}`
                    : `Drop Lv.${entry.minGearLevel}–${entry.maxGearLevel}`;

                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => openGearInspector(entry)}
                    className={`text-left rounded-2xl p-3 border-2 transition-transform hover:-translate-y-0.5 flex items-center gap-3 ${
                      isUnlocked
                        ? 'bg-[#19202E] border-slate-600/80 hover:border-[#B9D86A]'
                        : 'bg-[#11151E] border-slate-800/90 hover:border-slate-600'
                    }`}
                  >
                    <div
                      className={`relative w-14 h-14 rounded-xl border-2 flex items-center justify-center shrink-0 bg-[#0B0E14] ${
                        isUnlocked ? rarConf.ring : 'border-slate-800'
                      }`}
                    >
                      <GearIcon
                        slot={entry.slot}
                        variant={entry.styleVariant}
                        tier={entry.tier}
                        name={entry.name}
                        size={40}
                        locked={!isUnlocked}
                      />
                      {!isUnlocked && (
                        <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-md bg-slate-900 border border-slate-600 flex items-center justify-center">
                          <Lock className="w-3 h-3 text-slate-400" />
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-xs font-extrabold truncate ${
                            isUnlocked ? 'text-white' : 'text-slate-400'
                          }`}
                        >
                          {entry.name}
                        </span>
                        {isUnlocked && (
                          <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 mt-0.5 text-[10px] text-slate-400 flex-wrap">
                        <span className={`font-extrabold ${rarConf.text}`}>{rarConf.label}</span>
                        <span>·</span>
                        <span className="capitalize font-bold text-slate-300">{entry.slot}</span>
                        <span>·</span>
                        <span
                          className={
                            entry.classVariant === 'swordsman'
                              ? 'text-rose-300 font-bold'
                              : entry.classVariant === 'mage'
                              ? 'text-sky-300 font-bold'
                              : 'text-slate-300 font-bold'
                          }
                        >
                          {CLASS_LABELS[entry.classVariant]}
                        </span>
                      </div>

                      <div className="mt-1 flex items-center gap-1.5 text-[10px] font-mono-num text-slate-400 truncate">
                        <span className="text-amber-300 font-bold">{lvRangeLabel}</span>
                        <span>·</span>
                        <span className="truncate">Scales: {statTypes || 'Power'}</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* ENEMIES GRID */}
      {section === 'enemies' && (
        <>
          {filteredEnemies.length === 0 ? (
            <div className="pixel-panel rounded-2xl p-8 bg-[#151A25] border border-slate-800 text-center text-xs text-slate-400">
              No bestiary entries match the current filters.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {filteredEnemies.map((enemy) => {
                const isUnlocked = discoveredEnemies.has(enemy.id);
                const elStyle =
                  ELEMENT_COLORS[enemy.element] ?? 'text-slate-300 border-slate-600 bg-slate-900';
                const factionMeta = FACTION_META[enemy.faction];
                const merc = enemy.mercenaryId
                  ? MERCENARIES.find((m) => m.id === enemy.mercenaryId)
                  : undefined;
                const personaCount = enemy.personas?.length ?? 0;
                const encounteredPersonas = enemy.personas
                  ? enemy.personas.filter((p) =>
                      isCodexPersonaEncountered(p, enemy, state, discoveredEnemies)
                    ).length
                  : 0;

                return (
                  <button
                    key={enemy.id}
                    type="button"
                    onClick={() => setSelectedEnemy(enemy)}
                    className={`text-left rounded-2xl p-3 border-2 transition-transform hover:-translate-y-0.5 flex items-center gap-3 ${
                      isUnlocked
                        ? 'bg-[#19202E] border-slate-600/80 hover:border-sky-400'
                        : 'bg-[#11151E] border-slate-800/90 hover:border-slate-600'
                    }`}
                  >
                    <div
                      className={`relative w-14 h-14 rounded-xl border-2 flex items-center justify-center shrink-0 bg-[#0B0E14] overflow-hidden ${
                        isUnlocked ? 'border-slate-600' : 'border-slate-800'
                      }`}
                    >
                      <div
                        className={
                          isUnlocked
                            ? ''
                            : 'brightness-[0.28] contrast-125 grayscale opacity-75'
                        }
                      >
                        {merc ? (
                          <MercenarySprite merc={merc} discovered={true} size={46} />
                        ) : enemy.bossPortraitId ? (
                          <BossPortrait bossId={enemy.bossPortraitId} size={46} />
                        ) : (
                          <MonsterSprite
                            biome={enemy.biome}
                            isBoss={enemy.tier !== 'regular'}
                            tier={enemy.tier}
                            archetype={enemy.archetype}
                            element={enemy.element}
                            size={46}
                          />
                        )}
                      </div>
                      {!isUnlocked && (
                        <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-md bg-slate-900 border border-slate-600 flex items-center justify-center">
                          <Lock className="w-3 h-3 text-slate-400" />
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <FactionLogo
                            factionId={enemy.faction}
                            sealId={merc?.sealId}
                            size={18}
                          />
                          <span
                            className={`text-xs font-extrabold truncate ${
                              isUnlocked ? 'text-white' : 'text-slate-400'
                            }`}
                          >
                            {enemy.name}
                          </span>
                        </div>
                        {isUnlocked && (
                          <Check className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                        )}
                      </div>

                      <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
                        {enemy.tier === 'regular' ? (
                          <span className="px-1.5 py-0.5 rounded border text-[9px] font-bold bg-slate-800 text-slate-400 border-slate-700">
                            Regular
                          </span>
                        ) : (
                          <EnemyTierTag tier={enemy.tier} compact />
                        )}
                        <span
                          className={`px-1.5 py-0.5 rounded border text-[9px] font-bold ${factionMeta.badgeClass}`}
                        >
                          {factionMeta.shortName}
                        </span>
                        {enemy.species === 'Human' && (
                          <span className="px-1.5 py-0.5 rounded border text-[9px] font-bold bg-amber-950/60 text-amber-200 border-amber-500/40">
                            Human
                          </span>
                        )}
                        <span className={`px-1.5 py-0.5 rounded border text-[9px] font-bold ${elStyle}`}>
                          {enemy.element}
                        </span>
                        {personaCount > 1 && (
                          <span className="px-1.5 py-0.5 rounded border text-[9px] font-bold bg-indigo-950/75 text-indigo-200 border-indigo-400/45 inline-flex items-center gap-1">
                            <Users className="w-2.5 h-2.5" />
                            <span>
                              {encounteredPersonas}/{personaCount} Personas
                            </span>
                          </span>
                        )}
                        {actFilter === 'all' && (
                          <span
                            className={`px-1.5 py-0.5 rounded border text-[9px] font-bold ${
                              ACT_BADGE_META[enemy.act].badgeClass
                            }`}
                          >
                            {ACT_BADGE_META[enemy.act].label}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* MORE / TROPHIES & FUTURE VOLUMES */}
      {section === 'more' && (
        <div className="flex flex-col gap-3">
          {onClaimCodexMilestone && (
            <CodexMilestoneTrackerCard
              totalKills={state.statsTracker?.kills ?? 0}
              claimedTiers={state.codexClaimedMilestones?.['all'] ?? []}
              onClaimTier={onClaimCodexMilestone}
            />
          )}
          {/* Act I: Pelagos Triumph & Cathedral Trophies */}
          {(actFilter === 'act1' || actFilter === 'all') && (
          <div className="pixel-panel rounded-2xl p-4 bg-[#161C29] border border-sky-400/40">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <Trophy className="w-4 h-4 text-sky-300" />
                <h3 className="text-xs font-extrabold font-pixel text-white">
                  Pelagos Triumph &amp; Cathedral Trophies
                </h3>
              </div>
              <span className="px-2 py-0.5 rounded bg-sky-950/70 border border-sky-400/50 text-sky-200 text-[9px] font-bold font-pixel">
                PELAGOS ISLES
              </span>
            </div>

            {(() => {
              const act1Cleared = isAct1FullyLiberated(state);
              const catFloor = state.cathedralHighestFloor ?? 0;
              const trophies = [
                {
                  id: 'act1_liberator',
                  title: 'Pelagos Liberator Crest',
                  subtitle: '+10% HP & +10% ATK Blessing',
                  req: 'Defeat Malakor + Clear Both Faction HQs',
                  unlocked: act1Cleared,
                  tone: 'border-cyan-400/70 bg-cyan-950/30 text-cyan-200',
                },
                {
                  id: 'cat_25',
                  title: 'Sunlit Nave Seal',
                  subtitle: 'Cathedral 25F Trophy',
                  req: 'Clear Glass-Tide Cathedral F25',
                  unlocked: catFloor >= 25,
                  tone: 'border-emerald-400/60 bg-emerald-950/25 text-emerald-200',
                },
                {
                  id: 'cat_50',
                  title: 'Tide-Vault Banner',
                  subtitle: 'Cathedral 50F Trophy',
                  req: 'Clear Glass-Tide Cathedral F50',
                  unlocked: catFloor >= 50,
                  tone: 'border-sky-400/60 bg-sky-950/25 text-sky-200',
                },
                {
                  id: 'cat_75',
                  title: 'Abyssal Chancel Emblem',
                  subtitle: 'Cathedral 75F Trophy',
                  req: 'Clear Glass-Tide Cathedral F75',
                  unlocked: catFloor >= 75,
                  tone: 'border-purple-400/60 bg-purple-950/25 text-purple-200',
                },
                {
                  id: 'cat_100',
                  title: 'Celestial Spire Crown',
                  subtitle: 'Cathedral 100F Apex',
                  req: 'Clear Glass-Tide Cathedral F100',
                  unlocked: catFloor >= 100,
                  tone: 'border-amber-400/80 bg-amber-950/35 text-amber-200',
                },
              ];

              return (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {trophies.map((tr) => (
                    <div
                      key={tr.id}
                      className={`rounded-xl p-2.5 border flex items-center gap-2.5 ${
                        tr.unlocked ? tr.tone : 'bg-[#10141D] border-slate-800 opacity-70'
                      }`}
                    >
                      <div
                        className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${
                          tr.unlocked
                            ? 'bg-[#0B0E14] border-amber-400/60 text-amber-300'
                            : 'bg-[#0B0E14] border-slate-700 text-slate-500'
                        }`}
                      >
                        {tr.unlocked ? <Crown className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-extrabold text-white truncate">
                            {tr.title}
                          </span>
                          <span className="text-[9px] font-mono-num font-bold shrink-0">
                            {tr.unlocked ? 'UNLOCKED' : 'LOCKED'}
                          </span>
                        </div>
                        <div className="text-[10px] font-semibold text-slate-300 truncate">
                          {tr.unlocked ? tr.subtitle : tr.req}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>
          )}

          {/* Act II: Terravora Triumph & Deep Mines Trophies (Hidden until Act II) */}
          {terraUnlocked && (effectiveActFilter === 'act2' || effectiveActFilter === 'all') && (
            <div className="pixel-panel rounded-2xl p-4 bg-[#161C29] border border-amber-400/40">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-amber-300" />
                  <h3 className="text-xs font-extrabold font-pixel text-white">
                    Terravora Triumph &amp; Deep Mines Trophies
                  </h3>
                </div>
                <span className="px-2 py-0.5 rounded bg-amber-950/70 border border-amber-400/50 text-amber-200 text-[9px] font-bold font-pixel">
                  TERRAVORA CANYONS
                </span>
              </div>

              {(() => {
                const earthCleared =
                  state.reclaimedContinents.includes('earth') ||
                  state.liberatedNodes.includes('earth_harbinger') ||
                  state.liberatedNodes.includes('split_mesa_crag');
                const bastionCleared =
                  earthCleared ||
                  state.liberatedNodes.includes('ironroot_bastion_8') ||
                  state.liberatedNodes.includes('ironroot_bastion');
                const minesDepth = state.minesHighestSubFloor ?? 0;
                const terraTrophies = [
                  {
                    id: 'act2_liberator',
                    title: 'Terravora Titan Crest',
                    subtitle: 'Split Mesa Crag Liberated',
                    req: 'Defeat Harbinger Bramok (II-25)',
                    unlocked: earthCleared,
                    tone: 'border-amber-400/80 bg-amber-950/35 text-amber-200',
                  },
                  {
                    id: 'act2_iron_bastion',
                    title: 'Iron Bastion Vanguard Seal',
                    subtitle: 'Royal Earth Palace Cleared',
                    req: 'Liberate Iron Bastion (II-15)',
                    unlocked: bastionCleared,
                    tone: 'border-emerald-400/60 bg-emerald-950/25 text-emerald-200',
                  },
                  {
                    id: 'mines_25',
                    title: 'Ochre Seam Seal',
                    subtitle: 'Deep Mines Sub-25 Trophy',
                    req: 'Clear The Deep Mines Sub-25',
                    unlocked: minesDepth >= 25,
                    tone: 'border-orange-400/60 bg-orange-950/25 text-orange-200',
                  },
                  {
                    id: 'mines_50',
                    title: 'Basalt Pillar Banner',
                    subtitle: 'Deep Mines Sub-50 Trophy',
                    req: 'Clear The Deep Mines Sub-50',
                    unlocked: minesDepth >= 50,
                    tone: 'border-violet-400/60 bg-violet-950/25 text-violet-200',
                  },
                  {
                    id: 'mines_75',
                    title: 'Obsidian Rift Emblem',
                    subtitle: 'Deep Mines Sub-75 Trophy',
                    req: 'Clear The Deep Mines Sub-75',
                    unlocked: minesDepth >= 75,
                    tone: 'border-purple-400/60 bg-purple-950/25 text-purple-200',
                  },
                  {
                    id: 'mines_100',
                    title: 'Earth Core Crown',
                    subtitle: 'Deep Mines Sub-100 Apex',
                    req: 'Clear The Deep Mines Sub-100',
                    unlocked: minesDepth >= 100,
                    tone: 'border-yellow-400/80 bg-yellow-950/35 text-yellow-200',
                  },
                ];

                return (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {terraTrophies.map((tr) => (
                      <div
                        key={tr.id}
                        className={`rounded-xl p-2.5 border flex items-center gap-2.5 ${
                          tr.unlocked ? tr.tone : 'bg-[#10141D] border-slate-800 opacity-70'
                        }`}
                      >
                        <div
                          className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${
                            tr.unlocked
                              ? 'bg-[#0B0E14] border-amber-400/60 text-amber-300'
                              : 'bg-[#0B0E14] border-slate-700 text-slate-500'
                          }`}
                        >
                          {tr.unlocked ? <Crown className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-extrabold text-white truncate">
                              {tr.title}
                            </span>
                            <span className="text-[9px] font-mono-num font-bold shrink-0">
                              {tr.unlocked ? 'UNLOCKED' : 'LOCKED'}
                            </span>
                          </div>
                          <div className="text-[10px] font-semibold text-slate-300 truncate">
                            {tr.unlocked ? tr.subtitle : tr.req}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>
          )}

          {/* Spirit Companions Current Roster Preview (Act I Sanctuary Archive) */}
          {(actFilter === 'act1' || actFilter === 'all') && (
          <div className="pixel-panel rounded-2xl p-4 bg-[#161C29] border border-slate-700/80">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-300" />
                <h3 className="text-xs font-extrabold font-pixel text-white">
                  Spirit Companions (
                  {state.familiarUnlocked
                    ? FAMILIARS.filter((fam) => (state.ownedFamiliars[fam.id] ?? 0) > 0).length
                    : 0}
                  /{FAMILIARS.length})
                </h3>
              </div>
              <span className="px-2 py-0.5 rounded bg-emerald-950/70 border border-emerald-500/40 text-emerald-300 text-[9px] font-bold font-pixel">
                SANCTUARY ARCHIVE
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {FAMILIARS.map((fam) => {
                const ownedLv = state.familiarUnlocked ? state.ownedFamiliars[fam.id] ?? 0 : 0;
                const isUnlocked = state.familiarUnlocked && ownedLv > 0;
                return (
                  <div
                    key={fam.id}
                    className={`rounded-xl p-2.5 border flex items-center gap-2.5 ${
                      isUnlocked
                        ? 'bg-[#1D2434] border-slate-600'
                        : 'bg-[#10141D] border-slate-800'
                    }`}
                  >
                    <div
                      className={`w-11 h-11 rounded-lg bg-[#0B0E14] border border-slate-700 flex items-center justify-center shrink-0 ${
                        isUnlocked ? '' : 'brightness-[0.3] grayscale opacity-75'
                      }`}
                    >
                      <FamiliarSprite
                        familiarId={fam.id}
                        size={36}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-extrabold text-white truncate">
                          {fam.name}
                        </span>
                        <span className="text-[9px] font-mono-num font-bold text-emerald-300">
                          {isUnlocked ? `Lv.${ownedLv}` : 'Locked'}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400 truncate">
                        {fam.title} · {fam.element}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          )}

          {/* Factions of Astralis Emblem Directory */}
          <div className="pixel-panel rounded-2xl p-4 bg-[#161C29] border border-slate-700/80">
            <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-[#B9D86A]" />
                <h3 className="text-xs font-extrabold font-pixel text-white">
                  Factions of Astralis
                </h3>
              </div>
              <span className="text-[10px] font-bold text-slate-400">
                Click any enemy faction to filter Bestiary
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {(['vanguard', ...CODEX_ENEMY_FACTIONS] as GameFactionId[])
                .filter((fid) => terraUnlocked || fid !== 'terravora')
                .map((fid) => {
                const meta = FACTION_META[fid];
                const facEnemies = visibleCodexEnemies.filter((e) => e.faction === fid);
                const facUnlocked = facEnemies.filter((e) => discoveredEnemies.has(e.id)).length;
                const isAllied = fid === 'vanguard';
                return (
                  <button
                    key={fid}
                    type="button"
                    disabled={isAllied}
                    onClick={() => {
                      if (isAllied) return;
                      setActFilter('all');
                      setEnemyCategoryFilter('all');
                      setEnemyFactionFilter(fid);
                      setSection('enemies');
                    }}
                    className={`rounded-xl p-2.5 border text-left flex items-center gap-2.5 transition-colors ${
                      isAllied
                        ? 'bg-[#121D1A] border-[#B9D86A]/45 cursor-default'
                        : 'bg-[#10141D] border-slate-800 hover:border-slate-500'
                    }`}
                  >
                    <FactionLogo factionId={fid} size={34} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-xs font-extrabold text-white truncate">
                          {meta.name}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded border text-[9px] font-mono-num font-bold shrink-0 ${meta.badgeClass}`}
                        >
                          {isAllied ? 'Allied' : `${facUnlocked}/${facEnemies.length}`}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400 truncate mt-0.5">
                        {meta.subtitle}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Completed Codex Volumes: Alchemy, Relics & Chronicles */}
          <div className="pixel-panel rounded-2xl p-4 bg-[#141923] border border-slate-700/80">
            <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
              <div className="flex items-center gap-2">
                <Compass className="w-4 h-4 text-amber-300" />
                <h3 className="text-xs font-extrabold font-pixel text-white">
                  Compendium Volumes
                </h3>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setVolumeTab('brews')}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 ${
                    volumeTab === 'brews'
                      ? 'bg-emerald-400 text-[#0B0E14]'
                      : 'bg-[#0E121B] text-slate-300 hover:text-white'
                  }`}
                >
                  <FlaskConical className="w-3 h-3" />
                  <span>Alchemy</span>
                </button>
                <button
                  type="button"
                  onClick={() => setVolumeTab('relics')}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 ${
                    volumeTab === 'relics'
                      ? 'bg-purple-400 text-[#0B0E14]'
                      : 'bg-[#0E121B] text-slate-300 hover:text-white'
                  }`}
                >
                  <Gem className="w-3 h-3" />
                  <span>Relics</span>
                </button>
                <button
                  type="button"
                  onClick={() => setVolumeTab('chronicles')}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 ${
                    volumeTab === 'chronicles'
                      ? 'bg-amber-400 text-[#0B0E14]'
                      : 'bg-[#0E121B] text-slate-300 hover:text-white'
                  }`}
                >
                  <Crown className="w-3 h-3" />
                  <span>Chronicles</span>
                </button>
              </div>
            </div>

            {volumeTab === 'brews' && (
              filteredBrews.length === 0 ? (
                <div className="rounded-xl p-5 bg-[#0E121B] border border-amber-500/30 text-center space-y-2">
                  <div className="text-xs font-extrabold font-pixel text-amber-300">
                    Terravora Alchemy
                  </div>
                  <p className="text-[11px] text-slate-300">
                    No Terravora cauldron recipes have been cataloged here yet. All current brews belong to Pelagos Isles.
                  </p>
                </div>
              ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {filteredBrews.map((b) => (
                  <div
                    key={b.id}
                    className="rounded-xl p-3 bg-[#0E121B] border border-slate-800 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold font-pixel" style={{ color: b.color }}>
                        {b.name}
                      </span>
                      <span className="text-[10px] font-mono-num text-slate-400">
                        {b.battles} wins
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-[10px] font-bold text-slate-400">
                      <span>{b.continentTag}</span>
                      {actFilter === 'all' && (
                        <span className={`px-1.5 py-0.5 rounded border text-[9px] ${ACT_BADGE_META[b.act].badgeClass}`}>
                          {ACT_BADGE_META[b.act].label}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-200">{b.desc}</p>
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      {b.ingredients.map((ing) => {
                        const owned =
                          ing.kind === 'gold'
                            ? state.gold
                            : state.materials[ing.kind] ?? 0;
                        const missing = Math.max(0, ing.amount - owned);
                        const meta = RESOURCE_META[ing.kind];
                        return (
                          <div
                            key={ing.kind}
                            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border text-[10px] font-mono-num ${
                              missing === 0
                                ? 'bg-emerald-950/35 border-emerald-500/45 text-emerald-200'
                                : 'bg-[#090C12] border-rose-500/35 text-slate-200'
                            }`}
                          >
                            <ResourceLogo kind={ing.kind} size={18} />
                            <span>
                              {owned}/{ing.amount} {meta.shortLabel}
                            </span>
                            {missing > 0 && (
                              <span className="text-rose-300 font-bold">(-{missing})</span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
              )
            )}

            {volumeTab === 'relics' && (
              <div className="space-y-4">
                {/* Continent Relic Sets & Sprites (Act I & Act II) */}
                {(actFilter === 'all' || actFilter === 'act1' || actFilter === 'act2') && (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-xs font-extrabold font-pixel text-rose-300">
                        Continent Relic Vaults &amp; Sets
                      </span>
                      <span className="text-[10px] font-mono-num text-slate-400">
                        {Object.values(state.relics ?? {}).filter((v) => v > 0).length}/
                        {ALL_RELICS.length} Relics Unlocked
                      </span>
                    </div>
                    {RELIC_SETS.filter((setDef) =>
                      (setDef.continentId !== 'earth' || terraUnlocked) &&
                      (actFilter === 'act1'
                        ? setDef.continentId === 'water'
                        : actFilter === 'act2'
                        ? setDef.continentId === 'earth'
                        : true)
                    ).map((setDef) => {
                      const { members, unlockedCount } = getSetUnlockProgress(setDef, state.relics);
                      return (
                        <div
                          key={setDef.id}
                          className="rounded-xl p-3 bg-[#0E121B] border border-slate-800 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <span className="text-xs font-extrabold font-pixel text-amber-200">
                              {setDef.name}
                            </span>
                            <span className="text-[10px] font-mono-num font-bold text-slate-300">
                              {setDef.continentId === 'water' ? 'Pelagos' : 'Terravora'} ·{' '}
                              {unlockedCount}/{members.length}
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-400 font-mono-num">
                            {setDef.tiers.map((t) => `${t.requiredCount}pc: ${t.label}`).join(' · ')}
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                            {members.map((rel) => {
                              const lv = state.relics?.[rel.id] ?? 0;
                              const sty = RELIC_RARITY_STYLE[rel.rarity];
                              return (
                                <div
                                  key={rel.id}
                                  className={`p-2 rounded-lg border flex flex-col items-center text-center gap-1 ${
                                    lv > 0
                                      ? `${sty.borderClass} bg-[#141B29]`
                                      : 'border-slate-800 bg-[#0A0E16] opacity-65'
                                  }`}
                                >
                                  <RelicSprite relicId={rel.id} size={30} locked={lv <= 0} />
                                  <div className="text-[10px] font-bold text-white leading-tight line-clamp-2">
                                    {rel.name}
                                  </div>
                                  <div className={`text-[9px] font-extrabold ${sty.textClass}`}>
                                    {sty.label} {lv > 0 ? `Lv.${lv}` : ''}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Dungeon & World Chronicle Relics */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {filteredRelics.map((r) => (
                    <div
                      key={r.id}
                      className="rounded-xl p-3 bg-[#0E121B] border border-slate-800 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold font-pixel" style={{ color: r.color }}>
                          {r.name}
                        </span>
                        <span className="text-[10px] font-mono-num text-slate-400">{r.tag}</span>
                      </div>
                      <p className="text-[11px] text-slate-200">{r.desc}</p>
                      <div className="flex items-center justify-between gap-2 text-[10px] font-mono-num">
                        <span className="text-cyan-300">Source: {r.source}</span>
                        {actFilter === 'all' && (
                          <span className={`px-1.5 py-0.5 rounded border text-[9px] font-bold ${ACT_BADGE_META[r.act].badgeClass}`}>
                            {ACT_BADGE_META[r.act].label}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {volumeTab === 'chronicles' && (
              <div className="space-y-2.5">
                {filteredChronicles.map((ch) => {
                  const unlocked = ch.checkUnlocked(state);
                  return (
                    <div
                      key={ch.id}
                      className={`rounded-xl p-3 border ${
                        unlocked
                          ? ch.act === 'act2'
                            ? 'bg-[#171622] border-amber-500/45'
                            : 'bg-[#121926] border-sky-500/40'
                          : 'bg-[#0E121B] border-slate-800 opacity-75'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-xs font-extrabold font-pixel text-amber-200">
                          {ch.title}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {actFilter === 'all' && (
                            <span className={`px-1.5 py-0.5 rounded border text-[9px] font-bold ${ACT_BADGE_META[ch.act].badgeClass}`}>
                              {ACT_BADGE_META[ch.act].label}
                            </span>
                          )}
                          <span className="text-[10px] font-mono-num text-slate-400">{ch.era}</span>
                        </div>
                      </div>
                      {unlocked ? (
                        <p className="text-[11px] text-slate-200 leading-relaxed mt-1">
                          {ch.summary}
                        </p>
                      ) : (
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mt-1">
                          <Lock className="w-3 h-3 shrink-0" />
                          <span>{ch.unlockHint}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
      </div>

      {/* GEAR INSPECTOR MODAL */}
      {selectedGear && (() => {
        const rar = RARITY_CONFIG[selectedGear.rarity];
        const isLockedLv = typeof selectedGear.lockedGearLevel === 'number';
        const effectiveGearLv = isLockedLv
          ? (selectedGear.lockedGearLevel as number)
          : Math.max(selectedGear.minGearLevel, Math.min(selectedGear.maxGearLevel, previewGearLv));
        const maxSlotPreview = selectedGear.tier >= 2 ? 75 : 30;
        const effectiveSlotLv = Math.max(1, Math.min(maxSlotPreview, previewSlotLv));
        const previewStats = getGearStats(
          { ...selectedGear.sampleItem, gearLevel: effectiveGearLv },
          effectiveSlotLv
        );
        const isUnlocked = discoveredGear.has(selectedGear.id);
        const setId = selectedGear.sampleItem.setId;
        const slotSpec = getSubstatSlotSpec(selectedGear.rarity, setId);
        const themeProfile = getSubstatThemeProfile(
          selectedGear.rarity,
          setId,
          selectedGear.classVariant
        );
        const substatBadgeLabel =
          slotSpec.min <= 0
            ? null
            : slotSpec.min === slotSpec.max
            ? `+${slotSpec.min} Substat Slot${slotSpec.min > 1 ? 's' : ''}`
            : `${slotSpec.min}–${slotSpec.max} Substats (${Math.round(slotSpec.highChance * 100)}% ${slotSpec.max}-line)`;

        const statRows = [
          previewStats.atk > 0 ? { label: 'ATK', val: previewStats.atk } : null,
          previewStats.def > 0 ? { label: 'DEF', val: previewStats.def } : null,
          previewStats.hp > 0 ? { label: 'HP', val: previewStats.hp } : null,
          previewStats.spd > 0 ? { label: 'SPD', val: previewStats.spd } : null,
        ].filter((r): r is { label: string; val: number } => Boolean(r));

        return (
          <div className="fixed inset-0 z-50 bg-black/75 flex items-end sm:items-center justify-center p-0 sm:p-4">
            <div className="w-full sm:max-w-lg bg-[#1B202C] rounded-t-3xl sm:rounded-2xl border-2 border-[#0B0E14] shadow-2xl max-h-[88vh] flex flex-col overflow-hidden text-white">
              <div className="flex items-center justify-between px-5 py-3.5 bg-[#10141C] border-b border-slate-800">
                <div className="flex items-center gap-2 min-w-0">
                  <Shield className="w-4 h-4 text-[#B9D86A] shrink-0" />
                  <h3 className="text-sm font-extrabold font-pixel truncate">
                    {selectedGear.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedGear(null)}
                  className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center"
                  aria-label="Close gear codex details"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 overflow-y-auto flex-1 flex flex-col gap-3">
                {/* Preview Hero Header */}
                <div className="rounded-2xl bg-[#131722] border border-slate-700 p-4 flex items-center gap-4">
                  <div
                    className={`w-20 h-20 rounded-2xl border-[3px] bg-[#0B0E14] flex items-center justify-center shrink-0 ${
                      isUnlocked ? rar.ring : 'border-slate-700'
                    }`}
                  >
                    <GearIcon
                      slot={selectedGear.slot}
                      variant={selectedGear.styleVariant}
                      tier={selectedGear.tier}
                      name={selectedGear.name}
                      size={56}
                      locked={!isUnlocked}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-xs font-extrabold ${rar.text}`}>{rar.label}</span>
                      <span className="text-[11px] font-mono-num text-amber-300 font-bold">
                        · T{selectedGear.tier} ({selectedGear.tier === 0 ? 'Prologue' : selectedGear.tier === 1 ? 'Pelagos' : 'Terravora'})
                      </span>
                      <span className="text-[11px] text-slate-400 capitalize">
                        · {selectedGear.slot} · {CLASS_LABELS[selectedGear.classVariant]}
                      </span>
                    </div>
                    <div className="text-sm font-extrabold text-white mt-0.5">
                      {selectedGear.name}
                    </div>
                    <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold border inline-flex items-center gap-1 ${
                          isUnlocked
                            ? 'bg-emerald-950/70 text-emerald-300 border-emerald-500/40'
                            : 'bg-slate-900 text-slate-400 border-slate-700'
                        }`}
                      >
                        {isUnlocked ? (
                          <>
                            <Check className="w-3 h-3" /> Unlocked
                          </>
                        ) : (
                          <>
                            <Lock className="w-3 h-3" /> Locked
                          </>
                        )}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-amber-950/60 border border-amber-500/40 text-amber-200 text-[10px] font-bold font-mono-num">
                        {isLockedLv
                          ? `Fixed Drop Lv.${selectedGear.lockedGearLevel}`
                          : `Drop Range Lv.${selectedGear.minGearLevel}–${selectedGear.maxGearLevel}`}
                      </span>
                      {substatBadgeLabel && (
                        <span className="px-2 py-0.5 rounded bg-orange-950/60 border border-orange-500/40 text-orange-300 text-[10px] font-bold">
                          {substatBadgeLabel}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Level-Scaled Stat Preview (stats depend on Drop Lv. & Slot Lv.) */}
                <div className="rounded-xl bg-[#131722] border border-slate-700/80 p-3 flex flex-col gap-2.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="text-[10px] font-bold text-slate-300">
                      Stat Scaling Preview ({rar.label} · T{selectedGear.tier})
                    </div>
                    <span className="text-[10px] text-slate-400">
                      Scales with Drop Lv. &amp; Slot Lv.
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[10px] font-mono-num">
                    <div className="p-2 rounded-lg bg-[#0B0E14] border border-slate-800">
                      <div className="flex items-center justify-between text-slate-400 mb-1">
                        <span>Gear Level</span>
                        <span className="text-amber-300 font-extrabold">Lv.{effectiveGearLv}</span>
                      </div>
                      {isLockedLv || selectedGear.minGearLevel === selectedGear.maxGearLevel ? (
                        <div className="text-[10px] text-slate-500">
                          Locked at Lv.{effectiveGearLv}
                        </div>
                      ) : (
                        <input
                          type="range"
                          min={selectedGear.minGearLevel}
                          max={selectedGear.maxGearLevel}
                          value={effectiveGearLv}
                          onChange={(e) => setPreviewGearLv(Number(e.target.value))}
                          className="w-full accent-amber-400 cursor-pointer"
                          aria-label="Preview gear drop level"
                        />
                      )}
                    </div>
                    <div className="p-2 rounded-lg bg-[#0B0E14] border border-slate-800">
                      <div className="flex items-center justify-between text-slate-400 mb-1">
                        <span>Slot Upgrade Level</span>
                        <span className="text-sky-300 font-extrabold">Slot Lv.{effectiveSlotLv}</span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={maxSlotPreview}
                        value={effectiveSlotLv}
                        onChange={(e) => setPreviewSlotLv(Number(e.target.value))}
                        className="w-full accent-sky-400 cursor-pointer"
                        aria-label="Preview equipment slot level"
                      />
                    </div>
                  </div>

                  <div
                    className={`grid gap-2 text-center font-mono-num ${
                      statRows.length <= 2 ? 'grid-cols-2' : 'grid-cols-4'
                    }`}
                  >
                    {statRows.map((row) => (
                      <div key={row.label} className="p-2 rounded-lg bg-[#0B0E14] border border-slate-800">
                        <div className="text-[10px] font-bold text-slate-400">{row.label}</div>
                        <div className="text-xs font-extrabold text-white">
                          +{formatCompact(row.val)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Economy, Lore & Acquisition */}
                <div className="grid grid-cols-2 gap-2 text-[11px] font-mono-num">
                  <div className="p-2.5 rounded-xl bg-[#131722] border border-slate-800">
                    <div className="text-[10px] text-slate-400">Sell Value</div>
                    <div className="font-extrabold text-amber-300 mt-0.5">{rar.sellGold}G</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#131722] border border-slate-800">
                    <div className="text-[10px] text-slate-400">Salvage Yield</div>
                    <div className="font-extrabold text-sky-300 mt-0.5">
                      {rar.salvageOre} Ore
                      {rar.salvageRefinedOre > 0 ? ` · ${rar.salvageRefinedOre} Ref` : ''} ·{' '}
                      {rar.salvageShards}✦
                    </div>
                  </div>
                </div>

                {themeProfile && MYTHIC_PLUS_RARITIES.includes(selectedGear.rarity) && (
                  <div className="p-3 rounded-xl bg-fuchsia-950/25 border border-fuchsia-500/35 text-xs text-slate-200 space-y-2">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-[10px] font-extrabold font-pixel text-fuchsia-300">
                        Dungeon Theme Affinity · {themeProfile.title}
                      </span>
                      <span className="text-[10px] font-mono-num text-amber-300 font-bold">
                        {slotSpec.min === slotSpec.max
                          ? `${slotSpec.min} lines`
                          : `${slotSpec.min}–${slotSpec.max} lines (${Math.round(slotSpec.highChance * 100)}% max)`}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-snug">
                      {themeProfile.summary}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {themeProfile.themePool.map((subId) => {
                        const def = SUBSTAT_POOL.find((s) => s.id === subId);
                        return (
                          <span
                            key={subId}
                            className="px-2 py-0.5 rounded bg-[#0B0E14] border border-fuchsia-500/40 text-fuchsia-200 text-[10px] font-bold font-mono-num"
                          >
                            {def?.label ?? subId}
                          </span>
                        );
                      })}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      Remaining slots roll without duplicates from the 11-stat Mythic+ pool.
                    </div>
                  </div>
                )}

                <div className="p-3 rounded-xl bg-[#131722] border border-slate-800 text-xs text-slate-300 leading-relaxed">
                  <div className="text-[10px] font-extrabold font-pixel text-slate-400 mb-1">
                    Lore &amp; Source
                  </div>
                  <p>{selectedGear.lore}</p>
                  <p className="text-[11px] text-[#B9D86A] font-bold mt-2">
                    Found in: {selectedGear.dropSource}
                  </p>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ENEMY INSPECTOR MODAL */}
      {selectedEnemy && (() => {
        const isUnlocked = discoveredEnemies.has(selectedEnemy.id);
        const elStyle =
          ELEMENT_COLORS[selectedEnemy.element] ?? 'text-slate-300 border-slate-600 bg-slate-900';
        const factionMeta = FACTION_META[selectedEnemy.faction];
        const merc = selectedEnemy.mercenaryId
          ? MERCENARIES.find((m) => m.id === selectedEnemy.mercenaryId)
          : undefined;
        const availability = getCodexEnemyAvailability(selectedEnemy, state);
        const personas = selectedEnemy.personas ?? [];
        const encounteredCount = personas.filter((p) =>
          isCodexPersonaEncountered(p, selectedEnemy, state, discoveredEnemies)
        ).length;

        return (
          <div className="fixed inset-0 z-50 bg-black/75 flex items-end sm:items-center justify-center p-0 sm:p-4">
            <div className="w-full sm:max-w-md bg-[#1B202C] rounded-t-3xl sm:rounded-2xl border-2 border-[#0B0E14] shadow-2xl max-h-[88vh] flex flex-col overflow-hidden text-white">
              <div className="flex items-center justify-between px-5 py-3.5 bg-[#10141C] border-b border-slate-800">
                <div className="flex items-center gap-2 min-w-0">
                  <FactionLogo
                    factionId={selectedEnemy.faction}
                    sealId={merc?.sealId}
                    size={22}
                  />
                  <h3 className="text-sm font-extrabold font-pixel truncate">
                    {selectedEnemy.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedEnemy(null)}
                  className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center"
                  aria-label="Close enemy codex details"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 overflow-y-auto flex flex-col gap-3">
                <div className="rounded-2xl bg-[#131722] border border-slate-700 p-4 flex items-center gap-4">
                  <div className="w-20 h-20 rounded-2xl border-2 border-slate-600 bg-[#0B0E14] flex items-center justify-center shrink-0">
                    <div
                      className={
                        isUnlocked
                          ? ''
                          : 'brightness-[0.28] contrast-125 grayscale opacity-75'
                      }
                    >
                      {merc ? (
                        <MercenarySprite merc={merc} discovered={true} size={64} />
                      ) : selectedEnemy.bossPortraitId ? (
                        <BossPortrait bossId={selectedEnemy.bossPortraitId} size={64} />
                      ) : (
                        <MonsterSprite
                          biome={selectedEnemy.biome}
                          isBoss={selectedEnemy.tier !== 'regular'}
                          tier={selectedEnemy.tier}
                          archetype={selectedEnemy.archetype}
                          element={selectedEnemy.element}
                          size={64}
                        />
                      )}
                    </div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {selectedEnemy.tier === 'regular' ? (
                        <span className="px-2 py-0.5 rounded border text-[9px] font-bold bg-slate-800 text-slate-300 border-slate-600">
                          Regular
                        </span>
                      ) : (
                        <EnemyTierTag tier={selectedEnemy.tier} />
                      )}
                      <span
                        className={`px-2 py-0.5 rounded border text-[9px] font-bold inline-flex items-center gap-1 ${factionMeta.badgeClass}`}
                      >
                        <FactionLogo
                          factionId={selectedEnemy.faction}
                          sealId={merc?.sealId}
                          size={12}
                          framed={false}
                        />
                        <span>{factionMeta.name}</span>
                      </span>
                      {selectedEnemy.species && (
                        <span className="px-2 py-0.5 rounded border text-[9px] font-bold bg-slate-900 text-slate-200 border-slate-600">
                          {selectedEnemy.species}
                        </span>
                      )}
                      <span className={`px-2 py-0.5 rounded border text-[9px] font-bold ${elStyle}`}>
                        {selectedEnemy.element}
                      </span>
                    </div>
                    <div className="text-sm font-extrabold text-white mt-1">
                      {selectedEnemy.name}
                    </div>
                  </div>
                </div>

                {/* Stacked Location List */}
                <div className="rounded-xl bg-[#131722] border border-slate-800 px-3 py-2.5">
                  <div className="text-[10px] font-extrabold font-pixel text-slate-400 mb-1">
                    Can be found at:
                  </div>
                  <div className="space-y-0.5 text-[11px] font-semibold text-slate-200">
                    {formatEnemyLocationLines(selectedEnemy.location).map((loc, idx) => (
                      <div key={idx} className="leading-snug">
                        {loc}
                      </div>
                    ))}
                  </div>
                </div>

                {personas.length > 0 && (
                  <div className="p-3 rounded-xl bg-[#131722] border border-indigo-500/35 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-[10px] font-extrabold font-pixel text-indigo-200 flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-indigo-300" />
                        <span>
                          {personas.length > 1
                            ? 'Named Personas & Where Found'
                            : 'Known Identity & Where Found'}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono-num font-bold text-indigo-300">
                        {encounteredCount}/{personas.length} Encountered
                      </span>
                    </div>
                    <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                      {personas.map((p) => {
                        const fought = isCodexPersonaEncountered(
                          p,
                          selectedEnemy,
                          state,
                          discoveredEnemies
                        );
                        return (
                          <div
                            key={`${selectedEnemy.id}_${p.name}`}
                            className={`rounded-lg px-2.5 py-2 border flex items-start justify-between gap-2 ${
                              fought
                                ? 'bg-emerald-950/25 border-emerald-500/40'
                                : 'bg-[#0C1018] border-slate-800'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-extrabold text-white truncate">
                                {p.name}
                              </div>
                              <div className="space-y-0.5 text-[10px] text-slate-300 mt-0.5">
                                {formatEnemyLocationLines(p.location).map((loc, idx) => (
                                  <div key={idx} className="truncate">
                                    {loc}
                                  </div>
                                ))}
                              </div>
                              {p.note && (
                                <div className="text-[9px] text-slate-400 truncate mt-0.5">
                                  {p.note}
                                </div>
                              )}
                            </div>
                            <span
                              className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold shrink-0 border ${
                                fought
                                  ? 'bg-emerald-950/70 text-emerald-300 border-emerald-500/45'
                                  : 'bg-slate-900 text-slate-400 border-slate-700'
                              }`}
                            >
                              {fought ? 'Fought' : 'Unfought'}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div
                  className={`p-3 rounded-xl border space-y-2 ${
                    availability.available
                      ? 'bg-emerald-950/20 border-emerald-500/40'
                      : 'bg-[#12151E] border-rose-500/35'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-[10px] font-extrabold font-pixel text-slate-300 flex items-center gap-1.5">
                      <Compass className="w-3.5 h-3.5 text-sky-300" />
                      <span>Where To Unlock</span>
                    </div>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold font-pixel border ${
                        availability.available
                          ? 'bg-emerald-950/75 text-emerald-300 border-emerald-500/50'
                          : 'bg-rose-950/70 text-rose-300 border-rose-500/45'
                      }`}
                    >
                      {availability.available ? 'UNLOCKABLE NOW' : 'LOCKED'}
                    </span>
                  </div>

                  {onNavigateToEnemySource && (
                    <button
                      type="button"
                      disabled={!availability.available}
                      onClick={() => {
                        if (!availability.available) return;
                        onNavigateToEnemySource(availability.route);
                        setSelectedEnemy(null);
                      }}
                      className={`w-full px-3 py-2 rounded-xl text-xs font-extrabold flex items-center justify-between gap-2 transition-all ${
                        availability.available
                          ? 'pixel-btn bg-[#B9D86A] hover:brightness-105 border-2 border-[#0B0E14] text-[#0B0E14]'
                          : 'bg-[#0B0E14] border border-slate-700 text-slate-500 cursor-not-allowed opacity-75'
                      }`}
                    >
                      <span className="truncate">{availability.actionLabel}</span>
                      {availability.available ? (
                        <ArrowUpRight className="w-4 h-4 shrink-0" />
                      ) : (
                        <Lock className="w-3.5 h-3.5 shrink-0" />
                      )}
                    </button>
                  )}

                  {!availability.available && availability.lockReason && (
                    <div className="text-[10px] text-rose-200/90 flex items-center gap-1.5">
                      <Lock className="w-3 h-3 shrink-0 text-rose-300" />
                      <span>{availability.lockReason}</span>
                    </div>
                  )}
                </div>

                <div className="p-3 rounded-xl bg-[#131722] border border-slate-800 text-xs text-slate-300 leading-relaxed">
                  <div className="text-[10px] font-extrabold font-pixel text-slate-400 mb-1">
                    Field Notes
                  </div>
                  <p>{selectedEnemy.lore}</p>
                  <p className="text-[11px] text-sky-300 font-bold mt-2">
                    Notable Spoils: {selectedEnemy.drops}
                  </p>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
