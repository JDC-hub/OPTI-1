import React, { useEffect } from 'react';
import {
  Check,
  Compass,
  Crown,
  Flame,
  Layers,
  Lock,
  Shield,
  Sparkles,
  Swords,
  X,
} from 'lucide-react';
import { Act2UnlockStatus } from '../data/gameData';
import { COMPANION_NAME } from '../data/storyData';
import { formatCompact } from '../utils/format';
import { CompanionSprite } from './GameArt';
import { FactionLogo } from './FactionLogo';
import { ResourceLogo } from './ResourceArt';
import { UnitLogo } from './TroopArt';

interface Act2SneakPeekModalProps {
  onClose: () => void;
  unlockStatus?: Act2UnlockStatus;
}

interface Act2FeatureCard {
  id: string;
  badge: string;
  title: string;
  desc: string;
  accentBorder: string;
  accentText: string;
  icon: React.ReactNode;
}

const ACT2_FEATURE_CARDS: Act2FeatureCard[] = [
  {
    id: 'terravora_continent',
    badge: 'ACT II · FRONTIER',
    title: 'Terravora Canyons',
    desc: 'Cross the eastern storm-wall into sun-baked red-rock mesas, fortified war camps, and the Sunforge frontier.',
    accentBorder: 'border-amber-500/60',
    accentText: 'text-amber-300',
    icon: <FactionLogo factionId="terravora" size={26} />,
  },
  {
    id: 'class_ascension',
    badge: 'HERO · ASCENSION',
    title: 'Class Ascension',
    desc: 'Advance your calling into specialized Ascended Classes with unique combat passives and skills.',
    accentBorder: 'border-cyan-500/60',
    accentText: 'text-cyan-300',
    icon: <Crown className="w-5 h-5 text-cyan-300" />,
  },
  {
    id: 'three_dungeons',
    badge: 'TRIALS · VAULTS',
    title: 'Ancient Strongholds',
    desc: 'Clear Terravora dungeons to earn Mythic Lv.60–75 gear drops, Sunforge Relics, and Post-Act II Weapon Gems.',
    accentBorder: 'border-emerald-500/60',
    accentText: 'text-emerald-300',
    icon: <ResourceLogo kind="sunforgeRelic" size={26} />,
  },
  {
    id: 'mythic_gear',
    badge: 'GEAR · MYTHIC',
    title: 'Mythic Gear & Sets',
    desc: 'Earn Mythic Lv.60 (Astral-Geode / Slag-Monarch) & Lv.75 (Solar-Eclipse / Sunforged Titan) drops from clearing dungeons, with 2pc/4pc set bonuses and Lockstones.',
    accentBorder: 'border-fuchsia-500/60',
    accentText: 'text-fuchsia-300',
    icon: <ResourceLogo kind="lockstone" size={26} />,
  },
  {
    id: 'deep_mines',
    badge: 'ENDURANCE · MINES',
    title: 'The Deep Mines',
    desc: 'Descend floor by floor beneath Terravora for rare ores, Floor Blessings, and deep-earth bosses.',
    accentBorder: 'border-orange-500/60',
    accentText: 'text-orange-300',
    icon: <Layers className="w-5 h-5 text-orange-300" />,
  },
  {
    id: 'tier2_troops',
    badge: 'ARMY · WARBAND',
    title: 'Tier 2 Promotions',
    desc: 'Promote veteran T2 units to hold larger Faction Wars and multiply your real Allied Troop Power.',
    accentBorder: 'border-sky-500/60',
    accentText: 'text-sky-300',
    icon: <UnitLogo unitId="cavalry" size={26} />,
  },
];

export const Act2SneakPeekModal: React.FC<Act2SneakPeekModalProps> = ({
  onClose,
  unlockStatus,
}) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const sealsMet = unlockStatus
    ? [
        unlockStatus.finaleCleared,
        unlockStatus.levelMet && unlockStatus.rankMet,
        unlockStatus.powerMet,
      ].filter(Boolean).length
    : 0;

  return (
    <div
      className="fixed inset-0 z-[85] bg-black/80 flex items-center justify-center p-3"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl bg-[#101522] border-2 border-[#0B0E14] pixel-panel text-white overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Banner — Unified Act Guide Format */}
        <div className="px-4 py-3 bg-gradient-to-r from-[#24160C] via-[#1C1B26] to-[#172133] border-b-2 border-[#0B0E14] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-400/20 border border-amber-400/70 flex items-center justify-center shrink-0">
              <Flame className="w-5 h-5 text-amber-300" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-extrabold font-pixel text-amber-300 uppercase tracking-wider">
                Beyond the Storm-Wall
              </div>
              <h2 className="text-sm sm:text-base font-extrabold font-pixel text-white leading-snug">
                Eastern Horizon · Field Guide
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Eastern Horizon Guide"
            className="w-8 h-8 rounded-lg bg-[#0B0E14] border border-slate-700 flex items-center justify-center text-slate-300 hover:text-white shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Companion Welcome — Same Format as Act I Guide */}
        <div className="px-4 py-2.5 bg-[#0C101A] border-b border-slate-800 flex items-center gap-3 shrink-0">
          <CompanionSprite size={38} lanternTone="amber" />
          <p className="text-xs text-slate-200 leading-relaxed">
            <span className="font-extrabold text-amber-300">{COMPANION_NAME}:</span>{' '}
            “Beyond the eastern storm-wall wait red-rock canyons, fortified mesas, and ancient forges
            buried beneath the stone. Break all three Passage Seals to cross the strait!”
          </p>
        </div>

        {/* Scrollable Body: Feature Cards Grid + Passage Seals */}
        <div className="p-3.5 overflow-y-auto space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {ACT2_FEATURE_CARDS.map((feat) => (
              <div
                key={feat.id}
                className={`rounded-xl bg-[#161C2B] border-2 ${feat.accentBorder} p-3 flex flex-col gap-1.5`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-[#0B0E14] border border-slate-700 flex items-center justify-center shrink-0">
                    {feat.icon}
                  </div>
                  <div className="min-w-0">
                    <div className={`text-[9px] font-extrabold font-pixel ${feat.accentText}`}>
                      {feat.badge}
                    </div>
                    <h3 className="text-xs font-extrabold text-white leading-snug break-words">
                      {feat.title}
                    </h3>
                  </div>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">{feat.desc}</p>
              </div>
            ))}
          </div>

          {unlockStatus && (
            <div className="rounded-xl bg-[#0B0F17] border-2 border-amber-500/45 p-3 space-y-2">
              <div className="flex items-center justify-between gap-2 text-[10px] font-extrabold font-pixel uppercase tracking-wider text-amber-300">
                <span className="inline-flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5" />
                  <span>Passage Seals</span>
                </span>
                <span className="font-mono-num text-slate-300">{sealsMet}/3</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
                <div
                  className={`rounded-lg p-2 border flex items-center justify-between gap-2 ${
                    unlockStatus.finaleCleared
                      ? 'bg-emerald-950/50 border-emerald-500/60 text-emerald-200'
                      : 'bg-[#141925] border-slate-700 text-slate-300'
                  }`}
                >
                  <div>
                    <div className="text-[10px] font-extrabold font-pixel">Pelagos Finale</div>
                    <div className="text-[10px] text-slate-400">Conquer Pelagos</div>
                  </div>
                  {unlockStatus.finaleCleared ? (
                    <Check className="w-4 h-4 text-emerald-300 shrink-0" />
                  ) : (
                    <Swords className="w-4 h-4 text-rose-300 shrink-0" />
                  )}
                </div>

                <div
                  className={`rounded-lg p-2 border flex items-center justify-between gap-2 ${
                    unlockStatus.levelMet && unlockStatus.rankMet
                      ? 'bg-emerald-950/50 border-emerald-500/60 text-emerald-200'
                      : 'bg-[#141925] border-slate-700 text-slate-300'
                  }`}
                >
                  <div>
                    <div className="text-[10px] font-extrabold font-pixel">
                      Lv.{unlockStatus.heroLevel}/{unlockStatus.requiredLevel}
                    </div>
                    <div className="text-[10px] text-slate-400">{unlockStatus.requiredRankName}</div>
                  </div>
                  {unlockStatus.levelMet && unlockStatus.rankMet ? (
                    <Check className="w-4 h-4 text-emerald-300 shrink-0" />
                  ) : (
                    <Crown className="w-4 h-4 text-amber-300 shrink-0" />
                  )}
                </div>

                <div
                  className={`rounded-lg p-2 border space-y-1 ${
                    unlockStatus.powerMet
                      ? 'bg-emerald-950/50 border-emerald-500/60 text-emerald-200'
                      : 'bg-[#141925] border-slate-700 text-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-extrabold font-pixel font-mono-num">
                      {formatCompact(unlockStatus.heroPower)}/{formatCompact(unlockStatus.requiredPower)}
                    </span>
                    {unlockStatus.powerMet ? (
                      <Check className="w-4 h-4 text-emerald-300 shrink-0" />
                    ) : (
                      <Flame className="w-4 h-4 text-amber-300 shrink-0" />
                    )}
                  </div>
                  <div className="h-1.5 rounded bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-amber-400 transition-all"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.round((unlockStatus.heroPower / Math.max(1, unlockStatus.requiredPower)) * 100)
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer — Same Format as Act I Guide */}
        <div className="px-4 py-3 bg-[#141A28] border-t-2 border-[#0B0E14] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-300 font-bold">
            {sealsMet === 3 ? (
              <Sparkles className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
            ) : (
              <Lock className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            )}
            <span>
              {sealsMet === 3 ? 'All seals awakened. Ready to cross!' : 'Awaken all three seals to pierce the Eastern Storm-Wall.'}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="pixel-btn px-4 py-2 rounded-xl bg-amber-400 border-2 border-[#0B0E14] text-[#0B0E14] text-xs font-extrabold font-pixel whitespace-nowrap inline-flex items-center gap-1.5"
          >
            <Shield className="w-3.5 h-3.5" />
            Back
          </button>
        </div>
      </div>
    </div>
  );
};
