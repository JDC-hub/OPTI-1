import React from 'react';
import {
  ArrowUp,
  BookOpen,
  Lock,
  Music,
  Plus,
  Search,
  Shirt,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ComputedStats, EquipSlot, GameState } from '../types/game';
import {
  FAMILIARS,
  RARITY_CONFIG,
  RANK_TIERS,
  SKILLS,
  canAffordGearUpgrade,
  getEffectiveHeroClassLabel,
  getClassPathAccentColor,
  getExpForNextLevel,
  getMaxHeroLevel,
  getMaxRankIndex,
  getMaxSlotLevel,
  getSlotUpgradeCost,
} from '../data/gameData';
import { formatCompact } from '../utils/format';
import { getGemDef, getWeaponGemSocketCount } from '../data/phase2Systems';
import { isGemsSystemUnlocked } from '../data/actProgressionData';
import { FamiliarSprite, GearIcon, HeroSprite } from './GameArt';
import { ClassLogo } from './ClassLogo';
import { PowerBadge } from './PowerBadge';
import { ResourceSprite } from './ResourceArt';

interface CharacterStageProps {
  state: GameState;
  stats: ComputedStats;
  onSelectSlot: (slot: EquipSlot) => void;
  onOpenSkill: () => void;
  onOpenClass: () => void;
  onOpenFamiliar: () => void;
  onOpenRelics?: () => void;
  onOpenOutfit: () => void;
  onOpenStatsDetail: () => void;
  onOpenPowerBreakdown?: () => void;
  onOpenProfile: () => void;
  onOpenRank: () => void;
  onAutoEquip: () => void;
  onQuickUpgradeGear?: () => void;
  onToggleSound: () => void;
  onToggleMusic?: () => void;
  onOpenChronicle?: () => void;
  canUpgradeAnySkill: boolean;
  canUpgradeFamiliar: boolean;
}

const LEFT_ARMOR_SLOTS: EquipSlot[] = ['helm', 'armor', 'boots'];
const RIGHT_ARMS_SLOTS: EquipSlot[] = ['weapon', 'offhand'];

const SLOT_SHORT_LABELS: Record<EquipSlot, string> = {
  weapon: 'WPN',
  offhand: 'OFF',
  helm: 'HLM',
  armor: 'ARM',
  boots: 'BTS',
};

export const CharacterStage: React.FC<CharacterStageProps> = ({
  state,
  stats,
  onSelectSlot,
  onOpenSkill,
  onOpenClass,
  onOpenFamiliar,
  onOpenRelics,
  onOpenOutfit,
  onOpenStatsDetail,
  onOpenPowerBreakdown,
  onOpenProfile,
  onOpenRank,
  onAutoEquip,
  onQuickUpgradeGear,
  onToggleSound,
  onToggleMusic,
  onOpenChronicle,
  canUpgradeAnySkill,
  canUpgradeFamiliar,
}) => {
  const maxRankIdx = getMaxRankIndex(state);
  const maxSlotLv = getMaxSlotLevel(state);
  const maxHeroLv = getMaxHeroLevel(state);
  const rank = RANK_TIERS[Math.min(state.rankIndex, maxRankIdx)];
  const expNeeded = getExpForNextLevel(state.level);
  const isAtRankCap = state.level >= rank.cap;
  const isMaxRank = state.rankIndex >= maxRankIdx;
  const bankedOverflow = state.overflowExp ?? 0;
  const hasOverflow = (isAtRankCap && state.exp > 0) || (isMaxRank && bankedOverflow > 0);
  const displayOverflow = isMaxRank ? bankedOverflow : state.exp;
  const expPct = hasOverflow ? 100 : Math.min(100, Math.round((state.exp / expNeeded) * 100));
  const activeFamiliar =
    state.familiarUnlocked && state.activeFamiliarId
      ? FAMILIARS.find((f) => f.id === state.activeFamiliarId) ?? null
      : null;
  const canPromote = isAtRankCap && !isMaxRank;
  const classLabel = getEffectiveHeroClassLabel(state.heroClass, state.ascendedClass);
  const classColor = getClassPathAccentColor(state.ascendedClass ?? state.heroClass);

  const equippedSkillDefs = (state.equippedSkills ?? [])
    .slice(0, 3)
    .map((id) => SKILLS.find((s) => s.id === id))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  const equippedRelicCount = (state.equippedRelics ?? []).filter(Boolean).length;
  const unlockedRelicCount = Object.keys(state.relics ?? {}).length;

  const renderSlotButton = (slot: EquipSlot) => {
    const item = state.equipped[slot];
    const slotLv = Math.min(maxSlotLv, state.slotLevels?.[slot] ?? 1);
    const isSlotMax = slotLv >= maxSlotLv;
    const upgradeCost = getSlotUpgradeCost(slotLv);
    const canEnhance = !isSlotMax && canAffordGearUpgrade(upgradeCost, state.materials, state.gold);

    if (!item) {
      const hasBagSpare = state.inventory.some(
        (g) => g.slot === slot && (g.classVariant === 'neutral' || g.classVariant === state.heroClass)
      );
      return (
        <button
          key={slot}
          type="button"
          onClick={() => onSelectSlot(slot)}
          aria-label={`${slot}: Empty +${slotLv}`}
          className={`pixel-btn group relative h-[44px] sm:h-[48px] w-full rounded-xl border-2 border-dashed ${
            hasBagSpare ? 'border-[#B9D86A]/85 bg-[#1B241E]/90' : 'border-slate-600/80 bg-[#101520]/90'
          } flex flex-col items-center justify-center hover:border-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400`}
        >
          <Plus className={`w-3.5 h-3.5 ${hasBagSpare ? 'text-[#B9D86A]' : 'text-slate-500'}`} />
          <span className="text-[8px] font-bold font-mono-num text-slate-400 mt-0.5">
            {SLOT_SHORT_LABELS[slot]}
          </span>
          <span className="absolute -bottom-1 -right-1 px-1 py-0 rounded bg-[#0B0E14] text-amber-200 text-[8px] font-bold font-mono-num leading-tight border border-slate-600">
            {isSlotMax ? 'MAX' : `+${slotLv}`}
          </span>
          {canEnhance && (
            <span
              aria-hidden="true"
              className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded bg-sky-500 border border-[#0B0E14] flex items-center justify-center"
            >
              <ArrowUp className="w-2 h-2 text-white stroke-[3]" />
            </span>
          )}
        </button>
      );
    }

    const rarityRing = RARITY_CONFIG[item.rarity].ring;
    const weaponSocketCap =
      slot === 'weapon' && isGemsSystemUnlocked(state)
        ? getWeaponGemSocketCount(item.rarity)
        : 0;

    return (
      <button
        key={slot}
        type="button"
        onClick={() => onSelectSlot(slot)}
        aria-label={`${slot}: ${item.name} (${RARITY_CONFIG[item.rarity].label}) Lv.${item.gearLevel ?? '?'} +${slotLv}`}
        title={`${item.name} (${RARITY_CONFIG[item.rarity].label})`}
        className={`pixel-btn group relative h-[44px] sm:h-[48px] w-full rounded-xl border-2 bg-[#121622]/95 flex flex-col items-center justify-center hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${rarityRing}`}
      >
        <GearIcon slot={slot} variant={item.styleVariant} tier={item.tier ?? 0} name={item.name} size={26} />
        <span className="text-[7px] font-bold font-mono-num text-slate-400 leading-none mt-0.5">
          {SLOT_SHORT_LABELS[slot]}
        </span>
        {typeof item.gearLevel === 'number' && (
          <span className="absolute -top-1 -left-1 px-1 py-0 rounded bg-[#0B0E14] text-cyan-200 text-[8px] font-bold font-mono-num leading-tight border border-cyan-500/40">
            {item.gearLevel}
          </span>
        )}
        {weaponSocketCap > 0 && (
          <span
            className="absolute -bottom-1 -left-1 px-1 py-0.5 rounded bg-[#0B0E14] border border-slate-600 flex items-center gap-0.5"
            title="Weapon Gem Sockets"
          >
            {Array.from({ length: weaponSocketCap }).map((_, idx) => {
              const g = getGemDef(item.gems?.[idx]);
              return (
                <span
                  key={idx}
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: g ? g.color : '#334155' }}
                />
              );
            })}
          </span>
        )}
        <span className="absolute -bottom-1 -right-1 px-1 py-0 rounded bg-[#0B0E14] text-amber-200 text-[8px] font-bold font-mono-num leading-tight border border-slate-600">
          {isSlotMax ? 'MAX' : `+${slotLv}`}
        </span>
        {canEnhance && (
          <span
            aria-hidden="true"
            className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded bg-sky-500 border border-[#0B0E14] flex items-center justify-center"
          >
            <ArrowUp className="w-2 h-2 text-white stroke-[3]" />
          </span>
        )}
      </button>
    );
  };

  return (
    <div className="relative h-full min-h-0 flex flex-col bg-[#1B202C] rounded-xl lg:rounded-2xl overflow-y-auto no-scrollbar border-2 border-[#0B0E14] pixel-panel">
      {/* 1. Valenport Outpost Paper-Doll Stage (Armor Left · Hero Center · Arms & Forge Right) */}
      <div className="relative flex-1 min-h-[252px] sm:min-h-[276px] flex flex-col justify-between gap-1.5 pt-2 pb-2 px-2 sm:px-4 bg-gradient-to-b from-[#0E1526] via-[#18223A] to-[#171E2B] overflow-hidden">
        {/* Crisp Dark-Fantasy Bastion Backdrop */}
        <svg
          viewBox="0 0 160 90"
          preserveAspectRatio="none"
          shapeRendering="crispEdges"
          className="pixelated absolute inset-0 w-full h-full pointer-events-none select-none opacity-95"
        >
          {/* Night sky stars & crescent moon */}
          <rect x="14" y="9" width="1" height="1" fill="#E2E8F0" />
          <rect x="38" y="6" width="1" height="1" fill="#FDE68A" />
          <rect x="74" y="10" width="1" height="1" fill="#93C5FD" />
          <rect x="108" y="7" width="1" height="1" fill="#E2E8F0" />
          <rect x="142" y="12" width="1" height="1" fill="#FDE68A" />
          <rect x="54" y="16" width="1" height="1" fill="#CBD5E1" />
          <rect x="122" y="18" width="1" height="1" fill="#93C5FD" />
          <rect x="129" y="8" width="6" height="6" fill="#FEF08A" />
          <rect x="131" y="9" width="5" height="4" fill="#0E1526" />

          {/* Distant bastion towers & battlement wall */}
          <rect x="0" y="34" width="18" height="26" fill="#131B2E" />
          <rect x="2" y="31" width="4" height="3" fill="#1B253E" />
          <rect x="10" y="31" width="4" height="3" fill="#1B253E" />
          <rect x="7" y="42" width="3" height="5" fill="#F59E0B" opacity="0.7" />

          <rect x="140" y="30" width="20" height="30" fill="#131B2E" />
          <rect x="142" y="27" width="5" height="3" fill="#1B253E" />
          <rect x="151" y="27" width="5" height="3" fill="#1B253E" />
          <rect x="147" y="39" width="3" height="5" fill="#EA580C" opacity="0.7" />

          {/* Mid-ground parapet ridges */}
          <rect x="18" y="46" width="122" height="14" fill="#162134" />
          <rect x="24" y="43" width="10" height="3" fill="#1E2C44" />
          <rect x="44" y="43" width="10" height="3" fill="#1E2C44" />
          <rect x="104" y="43" width="10" height="3" fill="#1E2C44" />
          <rect x="124" y="43" width="10" height="3" fill="#1E2C44" />

          {/* Cobble courtyard terrace */}
          <rect x="0" y="60" width="160" height="30" fill="#1A2433" />
          <rect x="0" y="60" width="160" height="2" fill="#2B394F" />
          <rect x="0" y="62" width="160" height="14" fill="#1E2D36" />
          {/* Torchlight / Brazier warm floor glow under center dais */}
          <rect x="52" y="64" width="56" height="14" fill="#263638" />
          <rect x="58" y="70" width="44" height="8" fill="#1A252E" />
          {/* Carved stone hero dais */}
          <rect x="54" y="75" width="52" height="4" fill="#334155" />
          <rect x="56" y="74" width="48" height="2" fill="#475569" />
          <rect x="50" y="79" width="60" height="11" fill="#18202D" />
          {/* Flanking iron braziers beside dais */}
          <rect x="47" y="72" width="5" height="6" fill="#334155" />
          <rect x="48" y="69" width="3" height="3" fill="#F97316" />
          <rect x="49" y="68" width="1" height="2" fill="#FDE047" />
          <rect x="108" y="72" width="5" height="6" fill="#334155" />
          <rect x="109" y="69" width="3" height="3" fill="#F97316" />
          <rect x="110" y="68" width="1" height="2" fill="#FDE047" />
        </svg>

        {/* Top HUD Bar */}
        <div className="relative z-20 flex items-start justify-between gap-2 shrink-0 pb-1">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onOpenProfile}
              className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#272F42] border-2 border-[#0B0E14] shadow-sm shrink-0 overflow-visible hover:brightness-110 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              title="Hero Profile"
            >
              <div className="w-full h-full rounded-lg overflow-hidden flex items-center justify-center pt-1">
                <HeroSprite
                  heroClass={state.heroClass}
                  gender={state.heroGender}
                  ascendedClass={state.ascendedClass}
                  outfitId={state.outfitId}
                  equipped={state.equipped}
                  size={44}
                />
              </div>
              <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-1.5 py-0 rounded bg-[#0B0E14] text-amber-200 text-[8px] font-bold font-mono-num whitespace-nowrap border border-slate-600">
                Lv.{state.level}
              </span>
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-1 sm:gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={onOpenProfile}
                  className="text-left text-xs font-bold font-pixel text-white leading-tight truncate max-w-[100px] sm:max-w-[125px] hover:text-amber-300"
                >
                  {state.heroName}
                </button>
                <span
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#0B0E14]/90 border text-[8px] font-pixel font-bold uppercase whitespace-nowrap"
                  style={{ borderColor: `${classColor}88`, color: classColor }}
                >
                  <ClassLogo classId={state.ascendedClass ?? state.heroClass} size={11} framed={false} />
                  <span>{classLabel}</span>
                </span>
              </div>
              <div className="w-24 h-1.5 mt-1 rounded-xs bg-[#0B0E14] p-[1px] overflow-hidden border border-slate-700">
                <div
                  className={`h-full transition-all duration-300 ${
                    hasOverflow ? 'bg-violet-400' : 'bg-[#B9D86A]'
                  }`}
                  style={{ width: `${expPct}%` }}
                />
              </div>
              <div className="mt-1 flex items-center gap-2 text-[10px] font-bold font-mono-num">
                <PowerBadge
                  power={stats.combatPower}
                  label="Hero Power"
                  iconSize={12}
                  onClick={onOpenPowerBreakdown ?? onOpenStatsDetail}
                />
                <span
                  className="inline-flex items-center gap-0.5 text-sky-300"
                  title="Energy: 1 to reclear cleared stages · 30 Realm Sweeps · 20 instant-gather"
                >
                  <ResourceSprite kind="energy" size={12} />
                  <span>{state.energy}</span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {onOpenChronicle && (
              <button
                type="button"
                onClick={onOpenChronicle}
                aria-label="Open War Chronicle"
                title="War Chronicle"
                className="w-8 h-8 sm:w-7 sm:h-7 rounded-lg bg-[#0B0E14]/85 border border-slate-700 flex items-center justify-center text-amber-300 hover:border-amber-400 transition-colors"
              >
                <BookOpen className="w-3.5 h-3.5" />
              </button>
            )}
            {onToggleMusic && (
              <button
                type="button"
                onClick={onToggleMusic}
                aria-label={state.musicEnabled !== false ? 'Mute music' : 'Enable music'}
                title={state.musicEnabled !== false ? 'Music On' : 'Music Off'}
                className="w-8 h-8 sm:w-7 sm:h-7 rounded-lg bg-[#0B0E14]/85 border border-slate-700 flex items-center justify-center text-slate-200 hover:border-slate-500 transition-colors"
              >
                <Music className={`w-3.5 h-3.5 ${state.musicEnabled !== false ? 'text-sky-300' : 'text-slate-500 opacity-50'}`} />
              </button>
            )}
            <button
              type="button"
              onClick={onToggleSound}
              aria-label={state.soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
              className="w-8 h-8 sm:w-7 sm:h-7 rounded-lg bg-[#0B0E14]/85 border border-slate-700 flex items-center justify-center text-slate-200 hover:border-slate-500 transition-colors"
            >
              {state.soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5 text-slate-500" />}
            </button>
            <button
              type="button"
              onClick={onOpenOutfit}
              aria-label="Customize Outfit"
              className="w-8 h-8 sm:w-7 sm:h-7 rounded-lg bg-[#0B0E14]/85 border border-slate-700 flex items-center justify-center text-slate-200 hover:border-slate-500 transition-colors"
              title="Outfits & Appearance"
            >
              <Shirt className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Flanking RPG Paper-Doll Grid: Armor Left | Hero + Familiar Center | Arms & Forge Right */}
        <div className="relative z-10 flex-1 min-h-[174px] sm:min-h-[196px] flex items-center justify-between gap-1.5 sm:gap-4 pt-1 pb-1">
          {/* LEFT FLANK: Helm · Armor · Boots */}
          <div className="w-[62px] sm:w-[74px] shrink-0 flex flex-col gap-1 sm:gap-1.5 bg-[#0A0E17]/70 border border-slate-700/75 rounded-xl p-1 sm:p-1.5 shadow-lg">
            <span className="text-[7px] font-pixel font-bold text-slate-400 text-center tracking-wider uppercase">
              Armor
            </span>
            {LEFT_ARMOR_SLOTS.map((slot) => renderSlotButton(slot))}
          </div>

          {/* CENTER: Hero on Bastion Dais + Active Familiar + Loadout Strip */}
          <div className="flex-1 min-w-0 self-stretch flex flex-col items-center justify-end pb-1 gap-1.5">
            <div className="flex items-end justify-center gap-2 sm:gap-3">
              {activeFamiliar && (
                <button
                  type="button"
                  onClick={onOpenFamiliar}
                  title={`Inspect ${activeFamiliar.name}`}
                  className="relative z-10 cursor-pointer shrink-0 hover:scale-105 transition-transform focus-visible:outline-none mb-1"
                >
                  <FamiliarSprite
                    familiarId={activeFamiliar.id}
                    size={44}
                    bubbleText={activeFamiliar.bubbleText}
                  />
                </button>
              )}

              <button
                type="button"
                onClick={onOpenOutfit}
                title="Inspect Hero & Outfits"
                className="relative z-10 shrink-0 group cursor-pointer focus-visible:outline-none"
              >
                <div className="hidden sm:block transition-transform group-hover:scale-[1.03]">
                  <HeroSprite
                    heroClass={state.heroClass}
                    gender={state.heroGender}
                    ascendedClass={state.ascendedClass}
                    outfitId={state.outfitId}
                    equipped={state.equipped}
                    size={106}
                  />
                </div>
                <div className="sm:hidden transition-transform group-hover:scale-[1.03]">
                  <HeroSprite
                    heroClass={state.heroClass}
                    gender={state.heroGender}
                    ascendedClass={state.ascendedClass}
                    outfitId={state.outfitId}
                    equipped={state.equipped}
                    size={88}
                  />
                </div>
              </button>
            </div>

            {/* Active Combat Skills Pill Strip under Hero Dais */}
            <button
              type="button"
              onClick={onOpenSkill}
              title="Manage Equipped Skills"
              className="px-2 py-1 rounded-lg bg-[#0A0E17]/85 hover:bg-[#12192A] border border-slate-700/80 flex items-center gap-1.5 max-w-full transition"
            >
              <Sparkles className="w-3 h-3 text-[#B9D86A] shrink-0" />
              {equippedSkillDefs.length > 0 ? (
                <div className="flex items-center gap-1 flex-wrap justify-center">
                  {equippedSkillDefs.map((sk) => (
                    <span
                      key={sk.id}
                      className="px-1.5 py-0.5 rounded bg-[#141B29] border text-[8px] font-bold truncate max-w-[78px]"
                      style={{ borderColor: `${sk.color}66`, color: sk.color }}
                    >
                      {sk.name}
                    </span>
                  ))}
                </div>
              ) : (
                <span className="text-[9px] font-bold text-slate-400">
                  Equip Active Skills
                </span>
              )}
            </button>
          </div>

          {/* RIGHT FLANK: Weapon · Offhand · Quick / Equip */}
          <div className="w-[62px] sm:w-[74px] shrink-0 flex flex-col gap-1 sm:gap-1.5 bg-[#0A0E17]/70 border border-slate-700/75 rounded-xl p-1 sm:p-1.5 shadow-lg">
            <span className="text-[7px] font-pixel font-bold text-slate-400 text-center tracking-wider uppercase">
              Arms
            </span>
            {RIGHT_ARMS_SLOTS.map((slot) => renderSlotButton(slot))}
            <div className="h-[44px] sm:h-[48px] flex flex-col gap-1">
              {onQuickUpgradeGear && (
                <button
                  type="button"
                  onClick={onQuickUpgradeGear}
                  title="Upgrade lowest-level gear slots equally"
                  className="pixel-btn flex-1 rounded-lg bg-sky-500 border border-[#0B0E14] text-white text-[9px] font-extrabold whitespace-nowrap inline-flex items-center justify-center gap-0.5"
                >
                  <ArrowUp className="w-2.5 h-2.5 stroke-[3]" />
                  <span>Quick</span>
                </button>
              )}
              <button
                type="button"
                onClick={onAutoEquip}
                title="Auto-equip strongest gear from bag"
                className="pixel-btn flex-1 rounded-lg bg-[#B9D86A] border border-[#0B0E14] text-[#0B0E14] text-[9px] font-extrabold whitespace-nowrap inline-flex items-center justify-center"
              >
                Equip
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Clean Lower Command Deck (No Cramped Gear Row) */}
      <div className="shrink-0 bg-[#1B202C] px-2.5 sm:px-3 pt-2 pb-2 space-y-1.5 border-t border-slate-800">
        {/* Action Row: Skill · Class · Pet · Relics */}
        <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onOpenSkill}
            className="pixel-btn relative h-9 sm:h-10 rounded-xl bg-[#27322A] border-2 border-[#B9D86A] flex items-center justify-center gap-1 sm:gap-1.5 hover:brightness-110 focus-visible:outline-none"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" shapeRendering="crispEdges" className="pixelated shrink-0">
              <rect x="4" y="3" width="8" height="2" fill="#B9D86A" />
              <rect x="3" y="5" width="2" height="6" fill="#B9D86A" />
              <rect x="11" y="5" width="2" height="6" fill="#B9D86A" />
              <rect x="4" y="11" width="8" height="2" fill="#B9D86A" />
              <rect x="7" y="7" width="2" height="2" fill="#FDE047" />
            </svg>
            <span className="text-[9px] font-bold font-pixel text-slate-100">Skill</span>
            {canUpgradeAnySkill && (
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded bg-sky-500 border border-[#0B0E14] flex items-center justify-center">
                <ArrowUp className="w-2 h-2 text-white stroke-[3]" />
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenClass}
            className="pixel-btn relative h-9 sm:h-10 rounded-xl bg-[#2E2D22] border-2 border-[#FBBF24] flex items-center justify-center gap-1 sm:gap-1.5 hover:brightness-110 focus-visible:outline-none"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" shapeRendering="crispEdges" className="pixelated shrink-0">
              <rect x="2" y="4" width="5" height="8" fill="#FDE047" />
              <rect x="9" y="4" width="5" height="8" fill="#FBBF24" />
              <rect x="7" y="5" width="2" height="7" fill="#B45309" />
            </svg>
            <span className="text-[9px] font-bold font-pixel text-slate-100">Class</span>
          </button>

          <button
            type="button"
            onClick={onOpenFamiliar}
            className={`pixel-btn relative h-9 sm:h-10 rounded-xl flex items-center justify-center gap-1 sm:gap-1.5 border-2 hover:brightness-110 focus-visible:outline-none ${
              state.familiarUnlocked
                ? 'bg-[#27322A] border-[#4ADE80]'
                : 'bg-[#1C212E] border-slate-600 opacity-75'
            }`}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" shapeRendering="crispEdges" className="pixelated shrink-0">
              <rect x="3" y="3" width="3" height="3" fill={state.familiarUnlocked ? '#4ADE80' : '#64748B'} />
              <rect x="10" y="3" width="3" height="3" fill={state.familiarUnlocked ? '#4ADE80' : '#64748B'} />
              <rect x="3" y="5" width="10" height="8" fill={state.familiarUnlocked ? '#86EFAC' : '#475569'} />
              <rect x="5" y="8" width="2" height="2" fill="#0B0E14" />
              <rect x="9" y="8" width="2" height="2" fill="#0B0E14" />
              <rect x="7" y="11" width="2" height="1" fill="#0B0E14" />
            </svg>
            <span className="text-[9px] font-bold font-pixel text-slate-100 truncate">
              {state.familiarUnlocked ? 'Pet' : 'Lock'}
            </span>
            {!state.familiarUnlocked ? (
              <Lock className="w-2.5 h-2.5 text-slate-300 shrink-0" />
            ) : (
              canUpgradeFamiliar && (
                <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded bg-sky-500 border border-[#0B0E14] flex items-center justify-center">
                  <ArrowUp className="w-2 h-2 text-white stroke-[3]" />
                </span>
              )
            )}
          </button>

          {onOpenRelics && (
            <button
              type="button"
              onClick={onOpenRelics}
              className="pixel-btn relative h-9 sm:h-10 rounded-xl bg-[#2B1F2E] border-2 border-[#F43F5E]/80 flex items-center justify-center gap-1 sm:gap-1.5 hover:brightness-110 focus-visible:outline-none"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" shapeRendering="crispEdges" className="pixelated shrink-0">
                <rect x={6} y={2} width={4} height={2} fill="#FDE047" />
                <rect x={4} y={4} width={8} height={8} fill="#F43F5E" />
                <rect x={5} y={5} width={6} height={6} fill="#FB7185" />
                <rect x={6} y={6} width={4} height={4} fill="#FEF08A" />
                <rect x={5} y={12} width={6} height={2} fill="#D97706" />
              </svg>
              <span className="text-[9px] font-bold font-pixel text-slate-100">Relics</span>
              {unlockedRelicCount > 0 && (
                <span className="absolute -top-1 -right-1 px-1 py-0 rounded bg-[#0B0E14] border border-amber-400/70 text-[8px] font-mono-num font-extrabold text-amber-300 leading-tight">
                  {equippedRelicCount}/{unlockedRelicCount}
                </span>
              )}
            </button>
          )}
        </div>

        {/* Level & Rank Row */}
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex-1 min-w-0">
            <div className="flex items-baseline justify-between gap-2">
              <div className="flex items-baseline gap-1">
                <span className="text-[10px] font-semibold text-slate-400 font-pixel">LV</span>
                <span className="text-lg font-extrabold text-white font-mono-num leading-none">
                  {state.level}
                </span>
                <span className="text-[11px] font-bold text-slate-400 font-mono-num">/{rank.cap}</span>
              </div>
              <span
                className={`text-[10px] font-semibold font-mono-num ${
                  hasOverflow ? 'text-violet-300' : 'text-slate-400'
                }`}
              >
                {hasOverflow
                  ? isMaxRank
                    ? `${formatCompact(displayOverflow)} Banked`
                    : `+${formatCompact(displayOverflow)} Overflow`
                  : `${formatCompact(state.exp)}/${formatCompact(expNeeded)}`}
              </span>
            </div>
            <div className="mt-1 h-2 w-full rounded-sm bg-[#0E121A] border border-slate-700 overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  hasOverflow
                    ? 'bg-gradient-to-r from-violet-400 to-fuchsia-300'
                    : 'bg-gradient-to-r from-amber-400 to-yellow-300'
                }`}
                style={{ width: `${expPct}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenRank}
            className={`pixel-btn shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border-2 transition-colors ${
              canPromote
                ? 'bg-violet-600 text-white border-violet-300'
                : 'bg-[#252B3B] text-white border-[#0B0E14] hover:border-slate-500'
            }`}
            title={
              canPromote
                ? 'Rank Promotion Ready'
                : isMaxRank
                ? `Max Rank (Lv.${maxHeroLv})`
                : 'View Rank Promotion'
            }
          >
            <div
              className="w-6 h-6 rounded-md flex items-center justify-center text-white font-bold text-[10px] border border-black/30"
              style={{ backgroundColor: rank.badgeColor }}
            >
              ⚔
            </div>
            <div className="text-left leading-tight">
              <div className="text-[10px] font-bold font-pixel whitespace-nowrap">
                {canPromote ? 'Promote!' : isMaxRank ? `${rank.name} MAX` : rank.name}
              </div>
              <div className={`text-[9px] font-mono-num ${canPromote ? 'text-violet-100' : 'text-slate-400'}`}>
                ×{rank.bonusMult.toFixed(2)}
              </div>
            </div>
          </button>
        </div>

        {/* Combat Stats Card */}
        <button
          type="button"
          onClick={onOpenStatsDetail}
          className="w-full text-left rounded-xl bg-[#232938] border-2 border-[#0B0E14] overflow-hidden hover:border-slate-500 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          <div className="flex items-center justify-between px-2.5 py-0.5 sm:py-1 bg-[#191E29] border-b border-slate-700/80">
            <div className="flex items-center gap-1 text-[10px] font-bold font-pixel text-slate-200">
              <Search className="w-3 h-3 text-sky-400" />
              <span>Stats</span>
            </div>
            <span className="text-[10px] font-semibold text-amber-300 font-mono-num">
              Crit {stats.critRate}% · {stats.critDmg}% DMG
            </span>
          </div>
          <div className="grid grid-cols-4 divide-x divide-slate-700/80 py-1 sm:py-1.5 text-center">
            <div>
              <div className="text-[9px] font-bold text-slate-400 font-pixel">ATK</div>
              <div className="text-sm font-extrabold text-white font-mono-num">
                {formatCompact(stats.atk)}
              </div>
            </div>
            <div>
              <div className="text-[9px] font-bold text-slate-400 font-pixel">DEF</div>
              <div className="text-sm font-extrabold text-white font-mono-num">
                {formatCompact(stats.def)}
              </div>
            </div>
            <div>
              <div className="text-[9px] font-bold text-slate-400 font-pixel">HP</div>
              <div className="text-sm font-extrabold text-white font-mono-num">
                {formatCompact(stats.maxHp)}
              </div>
            </div>
            <div>
              <div className="text-[9px] font-bold text-slate-400 font-pixel">SPD</div>
              <div className="text-sm font-extrabold text-white font-mono-num">
                {formatCompact(stats.spd)}
              </div>
            </div>
          </div>
        </button>
      </div>
    </div>
  );
};
