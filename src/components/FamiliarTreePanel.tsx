import React, { useEffect, useState } from 'react';
import { Check, Egg, Lock, Shield, Sparkles, Swords, Zap } from 'lucide-react';
import { FamiliarSkillNodeId, GameState } from '../types/game';
import {
  FAMILIARS,
  computeHeroStats,
  getContinentFamiliarCap,
  getMaxFamiliarLevel,
} from '../data/gameData';
import {
  computeFamiliarHeroBonuses,
  getFamiliarCombatProfile,
  getFamiliarNodeEffectiveSummary,
  getFamiliarNodeRank,
  getFamiliarPart1Progress,
  getFamiliarSkillCost,
  getFamiliarSkillNodesForPage,
  getFamiliarTrainCost,
  isFamiliarMilestoneUnlocked,
  isFamiliarNodeUnlocked,
} from '../data/familiarData';
import { formatCompact } from '../utils/format';
import { FamiliarSprite } from './GameArt';
import { ResourceSprite } from './ResourceArt';

interface FamiliarTreePanelProps {
  state: GameState;
  onSelectFamiliar: (id: string) => void;
  onHatchFamiliar?: (id: string) => void;
  onTrainFamiliar: (id: string) => void;
  onQuickTrainFamiliar?: (id: string) => void;
  onUpgradeFamiliarSkill?: (familiarId: string, nodeId: FamiliarSkillNodeId) => void;
}

const NODE_COORDS: Record<string, { x: number; y: number }> = {
  // Part 1
  root: { x: 50, y: 12 },
  fam_1: { x: 18, y: 36 },
  tac_1: { x: 50, y: 36 },
  hero_1: { x: 82, y: 36 },
  fam_2: { x: 18, y: 63 },
  tac_2: { x: 50, y: 63 },
  hero_2: { x: 82, y: 63 },
  capstone: { x: 50, y: 88 },
  // Part 2
  p2_root: { x: 50, y: 12 },
  p2_fam_1: { x: 18, y: 36 },
  p2_tac_1: { x: 50, y: 36 },
  p2_hero_1: { x: 82, y: 36 },
  p2_fam_2: { x: 18, y: 63 },
  p2_tac_2: { x: 50, y: 63 },
  p2_hero_2: { x: 82, y: 63 },
  p2_capstone: { x: 50, y: 88 },
};

const PAGE1_EDGES: Array<[string, string]> = [
  ['root', 'fam_1'],
  ['root', 'tac_1'],
  ['root', 'hero_1'],
  ['fam_1', 'fam_2'],
  ['tac_1', 'tac_2'],
  ['hero_1', 'hero_2'],
  ['fam_2', 'capstone'],
  ['tac_2', 'capstone'],
  ['hero_2', 'capstone'],
];

const PAGE2_EDGES: Array<[string, string]> = [
  ['p2_root', 'p2_fam_1'],
  ['p2_root', 'p2_tac_1'],
  ['p2_root', 'p2_hero_1'],
  ['p2_fam_1', 'p2_fam_2'],
  ['p2_tac_1', 'p2_tac_2'],
  ['p2_hero_1', 'p2_hero_2'],
  ['p2_fam_2', 'p2_capstone'],
  ['p2_tac_2', 'p2_capstone'],
  ['p2_hero_2', 'p2_capstone'],
];

const BRANCH_META: Record<
  'core' | 'familiar' | 'tactical' | 'hero' | 'capstone',
  { label: string; color: string }
> = {
  core: { label: 'CORE', color: '#38BDF8' },
  familiar: { label: 'ASSIST', color: '#F59E0B' },
  tactical: { label: 'TACTICAL', color: '#22D3EE' },
  hero: { label: 'HERO BOND', color: '#10B981' },
  capstone: { label: 'CAPSTONE', color: '#E879F9' },
};

export const FamiliarTreePanel: React.FC<FamiliarTreePanelProps> = ({
  state,
  onSelectFamiliar,
  onHatchFamiliar,
  onTrainFamiliar,
  onQuickTrainFamiliar,
  onUpgradeFamiliarSkill,
}) => {
  const [selectedFamId, setSelectedFamId] = useState<string>(
    state.activeFamiliarId ?? FAMILIARS[0].id
  );
  const [treePage, setTreePage] = useState<1 | 2>(1);
  const [selectedNodeId, setSelectedNodeId] = useState<FamiliarSkillNodeId>('root');

  useEffect(() => {
    if (state.activeFamiliarId && !selectedFamId) {
      setSelectedFamId(state.activeFamiliarId);
    }
  }, [selectedFamId, state.activeFamiliarId]);

  const spiritDew = state.materials.spiritDew ?? 0;
  const soulFruit = state.materials.soulFruit ?? 0;

  if (!state.familiarUnlocked) {
    return (
      <div className="rounded-2xl bg-[#131722] border-2 border-[#0B0E14] p-6 text-center flex flex-col items-center gap-3">
        <div className="w-14 h-14 rounded-2xl bg-[#1B202C] border border-slate-700 flex items-center justify-center text-slate-400">
          <Lock className="w-6 h-6" />
        </div>
        <div>
          <div className="text-sm font-extrabold font-pixel text-emerald-300">
            Break the Siege of Valenport
          </div>
          <p className="text-xs text-slate-400 mt-1.5 max-w-xs leading-relaxed">
            <span className="text-white font-bold">Lift the Siege of Valenport</span> to hatch
            Lumihorn, unlock Spirit Dew &amp; Soul Fruit drops, and awaken Familiar Skill Trees.
          </p>
        </div>
      </div>
    );
  }

  const continentFamiliarCap = getContinentFamiliarCap(state);
  const maxFamiliarLv = getMaxFamiliarLevel(state);
  const cappedByPlayerLevel = maxFamiliarLv < continentFamiliarCap;
  const selectedFam = FAMILIARS.find((f) => f.id === selectedFamId) ?? FAMILIARS[0];
  const famLv = Math.min(maxFamiliarLv, state.ownedFamiliars[selectedFam.id] ?? 0);
  const isOwned = famLv > 0;
  const isActive = state.activeFamiliarId === selectedFam.id;
  const milestoneReady = isFamiliarMilestoneUnlocked(selectedFam, state);
  const isFamMax = famLv >= maxFamiliarLv;
  const trainCost = getFamiliarTrainCost(Math.max(1, famLv));
  const canTrain =
    isOwned && !isFamMax && state.gold >= trainCost.gold && spiritDew >= trainCost.spiritDew;
  let quickTrainLevels = 0;
  if (isOwned && !isFamMax) {
    let simGold = state.gold;
    let simDew = spiritDew;
    let simLv = famLv;
    while (simLv < maxFamiliarLv) {
      const c = getFamiliarTrainCost(simLv);
      if (simGold < c.gold || simDew < c.spiritDew) break;
      simGold -= c.gold;
      simDew -= c.spiritDew;
      simLv += 1;
      quickTrainLevels += 1;
    }
  }

  const canHatch =
    !isOwned &&
    milestoneReady &&
    spiritDew >= selectedFam.hatchCost.spiritDew &&
    soulFruit >= selectedFam.hatchCost.soulFruit &&
    state.gold >= selectedFam.hatchCost.gold;

  const heroStats = computeHeroStats(state);
  const famStars = Math.max(1, Math.min(5, state.familiarStars?.[selectedFam.id] ?? 1));
  const famProfile = getFamiliarCombatProfile(
    selectedFam,
    Math.max(1, famLv || 1),
    state.familiarSkillTrees,
    heroStats,
    famStars
  );
  const heroBonds = computeFamiliarHeroBonuses(
    {
      familiarUnlocked: state.familiarUnlocked,
      activeFamiliarId: selectedFam.id,
      ownedFamiliars: {
        ...state.ownedFamiliars,
        [selectedFam.id]: Math.max(1, famLv),
      },
      familiarSkillTrees: state.familiarSkillTrees,
    },
    FAMILIARS
  );

  const part1Progress = getFamiliarPart1Progress(selectedFam.id, state.familiarSkillTrees);
  const part2Nodes = getFamiliarSkillNodesForPage(selectedFam.id, 2);
  const part2MaxRanks = part2Nodes.reduce((sum, n) => sum + n.maxRank, 0);
  const part2CurRanks = part2Nodes.reduce(
    (sum, n) => sum + Math.min(n.maxRank, getFamiliarNodeRank(state.familiarSkillTrees, selectedFam.id, n.id)),
    0
  );

  const visibleNodes = getFamiliarSkillNodesForPage(selectedFam.id, treePage);
  const visibleEdges = treePage === 1 ? PAGE1_EDGES : PAGE2_EDGES;
  const selectedNode =
    visibleNodes.find((n) => n.id === selectedNodeId) ?? visibleNodes[0];
  const nodeRank = getFamiliarNodeRank(
    state.familiarSkillTrees,
    selectedFam.id,
    selectedNode.id
  );
  const nodeUnlocked =
    isOwned && isFamiliarNodeUnlocked(selectedFam.id, selectedNode, state.familiarSkillTrees);
  const nodeMaxed = nodeRank >= selectedNode.maxRank;
  const nodeCost = getFamiliarSkillCost(selectedNode, nodeRank);
  const canUpgradeNode =
    Boolean(onUpgradeFamiliarSkill) &&
    isOwned &&
    nodeUnlocked &&
    !nodeMaxed &&
    spiritDew >= nodeCost.spiritDew &&
    soulFruit >= nodeCost.soulFruit &&
    state.starShards >= nodeCost.starShards;

  const switchTreePage = (nextPage: 1 | 2) => {
    setTreePage(nextPage);
    setSelectedNodeId(nextPage === 1 ? 'root' : 'p2_root');
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Familiar Materials Strip */}
      <div className="rounded-xl bg-[#0B0E14] border border-slate-800 px-3 py-2 flex items-center justify-between gap-2 flex-wrap text-xs font-mono-num">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-cyan-300 font-bold">
            <ResourceSprite kind="spiritDew" size={16} />
            <span>{formatCompact(spiritDew)} Spirit Dew</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-fuchsia-300 font-bold">
            <ResourceSprite kind="soulFruit" size={16} />
            <span>{formatCompact(soulFruit)} Soul Fruit</span>
          </span>
        </div>
        <div className="flex items-center gap-3 text-slate-300">
          <span className="inline-flex items-center gap-1 font-bold text-orange-300">
            <ResourceSprite kind="starShards" size={14} />
            <span>{formatCompact(state.starShards)}</span>
          </span>
          <span className="inline-flex items-center gap-1 font-bold text-amber-300">
            <ResourceSprite kind="gold" size={14} />
            <span>{formatCompact(state.gold)}</span>
          </span>
        </div>
      </div>

      {/* Companion Selector Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {FAMILIARS.map((fam) => {
          const lv = Math.min(maxFamiliarLv, state.ownedFamiliars[fam.id] ?? 0);
          const owned = lv > 0;
          const active = state.activeFamiliarId === fam.id;
          const selected = selectedFam.id === fam.id;
          const unlocked = isFamiliarMilestoneUnlocked(fam, state);
          const p1Done = getFamiliarPart1Progress(fam.id, state.familiarSkillTrees).completed;
          return (
            <button
              key={fam.id}
              type="button"
              onClick={() => {
                setSelectedFamId(fam.id);
              }}
              className={`rounded-xl border-2 p-2 text-left transition flex items-center gap-2 ${
                selected
                  ? 'bg-[#222838] border-amber-400'
                  : active
                  ? 'bg-[#192130] border-[#B9D86A]/70'
                  : 'bg-[#131722] border-slate-800 hover:border-slate-600'
              }`}
            >
              <div
                className={`w-10 h-10 rounded-lg bg-[#0B0E14] border border-slate-700 flex items-center justify-center shrink-0 ${
                  owned ? '' : unlocked ? 'opacity-80' : 'grayscale opacity-45'
                }`}
              >
                <FamiliarSprite familiarId={fam.id} size={34} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-extrabold font-pixel text-white truncate flex items-center gap-1">
                  <span className="truncate">{fam.name}</span>
                  {owned && (
                    <span className="text-[9px] font-mono-num text-amber-300 shrink-0">
                      {'★'.repeat(Math.max(1, Math.min(5, state.familiarStars?.[fam.id] ?? 1)))}
                    </span>
                  )}
                  {p1Done && (
                    <span className="text-[9px] font-mono-num text-fuchsia-300 shrink-0">P2</span>
                  )}
                </div>
                <div className="text-[10px] font-mono-num truncate">
                  {active ? (
                    <span className="text-[#B9D86A] font-bold">
                      Active · Lv.{lv}/{maxFamiliarLv}
                    </span>
                  ) : owned ? (
                    <span className="text-cyan-300">
                      Lv.{lv}/{maxFamiliarLv}
                    </span>
                  ) : unlocked ? (
                    <span className="text-amber-300 font-bold">Ready to Hatch</span>
                  ) : (
                    <span className="text-slate-500">Locked</span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Familiar Overview + Train / Hatch / Deploy */}
      <div className="rounded-2xl bg-[#131722] border-2 border-slate-700/80 p-3 flex flex-col gap-3">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-14 h-14 rounded-xl bg-[#0B0E14] border-2 flex items-center justify-center shrink-0"
              style={{ borderColor: selectedFam.primaryColor }}
            >
              <FamiliarSprite familiarId={selectedFam.id} size={48} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-extrabold font-pixel text-white">
                  {selectedFam.name}
                </span>
                <span
                  className="px-1.5 py-0.5 rounded text-[10px] font-extrabold border"
                  style={{
                    borderColor: selectedFam.primaryColor,
                    color: selectedFam.accentColor,
                  }}
                >
                  {selectedFam.element} · {selectedFam.combatElement}
                </span>
                {isOwned && (
                  <>
                    <span className="text-xs font-extrabold font-mono-num text-violet-300">
                      Lv.{famLv}/{maxFamiliarLv}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-amber-950/80 border border-amber-400/50 text-[10px] font-extrabold text-amber-300">
                      {famStars}★ (+{(famStars - 1) * 8}%)
                    </span>
                  </>
                )}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">{selectedFam.title}</div>
              <div className="text-[11px] font-mono-num text-emerald-300 mt-1 flex flex-wrap gap-x-2 gap-y-0.5">
                <span>
                  +{heroBonds.heroAtkPct}% ATK · +{heroBonds.heroDefPct}% DEF · +{heroBonds.heroHpPct}% HP · +{heroBonds.heroSpdPct}% SPD
                </span>
                {heroBonds.heroCritRate > 0 && <span>+{heroBonds.heroCritRate}% Crit</span>}
                {heroBonds.heroCritDmg > 0 && <span>+{heroBonds.heroCritDmg}% CritDMG</span>}
                {heroBonds.heroLightGain > 0 && <span>+{heroBonds.heroLightGain}% Light</span>}
                {heroBonds.heroDefPen > 0 && <span className="text-cyan-300">+{heroBonds.heroDefPen}% Pen</span>}
                {heroBonds.heroSkillDmg > 0 && <span className="text-cyan-300">+{heroBonds.heroSkillDmg}% SkillDMG</span>}
                {heroBonds.heroDmgRed > 0 && <span className="text-cyan-300">+{heroBonds.heroDmgRed}% DR</span>}
                {heroBonds.heroLifesteal > 0 && <span className="text-cyan-300">+{heroBonds.heroLifesteal}% Leach</span>}
                {heroBonds.heroStatusResist > 0 && <span className="text-cyan-300">+{heroBonds.heroStatusResist}% Res</span>}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            {isOwned ? (
              <>
                {!isFamMax ? (
                  <>
                    <button
                      type="button"
                      disabled={!canTrain}
                      onClick={() => onTrainFamiliar(selectedFam.id)}
                      className="pixel-btn px-3 py-1.5 rounded-xl bg-[#B9D86A] border-2 border-[#0B0E14] text-[#0B0E14] text-[11px] font-extrabold font-mono-num inline-flex items-center gap-1.5 disabled:opacity-40"
                    >
                      <span>Train</span>
                      <ResourceSprite kind="spiritDew" size={13} />
                      <span>{trainCost.spiritDew}</span>
                      <ResourceSprite kind="gold" size={13} />
                      <span>{formatCompact(trainCost.gold)}</span>
                    </button>
                    {onQuickTrainFamiliar && (
                      <button
                        type="button"
                        disabled={quickTrainLevels <= 0}
                        onClick={() => onQuickTrainFamiliar(selectedFam.id)}
                        title="Quick Train up to max affordable levels"
                        className="pixel-btn px-2.5 py-1.5 rounded-xl bg-amber-400 border-2 border-[#0B0E14] text-[#0B0E14] text-[11px] font-extrabold font-mono-num inline-flex items-center gap-1 disabled:opacity-40"
                      >
                        <Zap className="w-3.5 h-3.5" />
                        <span>{quickTrainLevels > 1 ? `Quick +${quickTrainLevels}` : 'Quick'}</span>
                      </button>
                    )}
                  </>
                ) : (
                  <span
                    title={
                      cappedByPlayerLevel
                        ? `Familiar level follows your Hero Level (Lv.${state.level}) up to the continent cap (Lv.${continentFamiliarCap}). Level up your hero to train further.`
                        : `Maximum continent familiar level reached (Lv.${continentFamiliarCap})`
                    }
                    className="px-2.5 py-1.5 rounded-xl bg-slate-800 text-amber-300 text-[11px] font-extrabold font-mono-num"
                  >
                    {cappedByPlayerLevel
                      ? `Cap Lv.${maxFamiliarLv} (Hero Lv.${state.level})`
                      : `MAX Lv.${maxFamiliarLv}`}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => onSelectFamiliar(selectedFam.id)}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold border-2 border-[#0B0E14] flex items-center gap-1 ${
                    isActive
                      ? 'bg-sky-500 text-white'
                      : 'bg-[#1D2436] text-slate-200 hover:border-sky-400'
                  }`}
                >
                  {isActive && <Check className="w-3.5 h-3.5" />}
                  <span>{isActive ? 'Deployed' : 'Deploy'}</span>
                </button>
              </>
            ) : milestoneReady && onHatchFamiliar ? (
              <button
                type="button"
                disabled={!canHatch}
                onClick={() => onHatchFamiliar(selectedFam.id)}
                className="pixel-btn px-3 py-1.5 rounded-xl bg-amber-400 border-2 border-[#0B0E14] text-[#0B0E14] text-[11px] font-extrabold font-mono-num inline-flex items-center gap-1.5 disabled:opacity-40"
              >
                <Egg className="w-3.5 h-3.5" />
                <span>Hatch</span>
                {selectedFam.hatchCost.spiritDew > 0 && (
                  <span className="inline-flex items-center gap-0.5">
                    <ResourceSprite kind="spiritDew" size={12} />
                    {selectedFam.hatchCost.spiritDew}
                  </span>
                )}
                {selectedFam.hatchCost.soulFruit > 0 && (
                  <span className="inline-flex items-center gap-0.5">
                    <ResourceSprite kind="soulFruit" size={12} />
                    {selectedFam.hatchCost.soulFruit}
                  </span>
                )}
                {selectedFam.hatchCost.gold > 0 && (
                  <span className="inline-flex items-center gap-0.5">
                    <ResourceSprite kind="gold" size={12} />
                    {selectedFam.hatchCost.gold}
                  </span>
                )}
              </button>
            ) : (
              <span className="px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-[11px] font-bold text-slate-400 flex items-center gap-1">
                <Lock className="w-3 h-3" />
                <span>{selectedFam.unlockLabel}</span>
              </span>
            )}
          </div>
        </div>

        {/* Companion Battle Assist Card */}
        <div className="rounded-xl bg-[#0B0E14] border border-slate-800 p-2.5 flex items-center justify-between gap-3 flex-wrap">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-200">
              <Swords className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span>
                Battle Assist: {selectedFam.assistName} (Every {famProfile.cooldownSec}s)
              </span>
            </div>
            <div className="text-[11px] text-slate-300 mt-0.5">{selectedFam.assistDesc}</div>
          </div>
          <div className="text-[11px] font-mono-num text-right shrink-0">
            <div className="font-extrabold text-cyan-300">
              {famProfile.effectiveAtkPct}% ATK ({formatCompact(famProfile.effectiveAtk)})
            </div>
            <div className="text-slate-400">
              Crit {famProfile.critRate}% / {famProfile.critDmg}%
              {famProfile.healPct > 0 ? ` · +${famProfile.healPct}% Heal` : ''}
              {famProfile.armorBreakPct > 0 ? ` · ${famProfile.armorBreakPct}% Pen` : ''}
              {famProfile.bonusLifestealPct > 0 ? ` · ${famProfile.bonusLifestealPct}% Leach` : ''}
            </div>
          </div>
        </div>
      </div>

      {/* Multi-Branch Skill & Stat Tree (Part 1 + Part 2) */}
      <div className="rounded-2xl bg-[#131722] border-2 border-slate-700/80 p-3 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-cyan-300" />
            <span className="text-xs font-extrabold font-pixel text-white">
              {selectedFam.name} Skill &amp; Stat Tree
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => switchTreePage(1)}
              className={`px-2.5 py-1 rounded-lg border text-[11px] font-extrabold font-mono-num transition ${
                treePage === 1
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                  : 'bg-[#0B0E14] border-slate-700 text-slate-400 hover:text-white'
              }`}
            >
              Part 1 · {part1Progress.currentRanks}/{part1Progress.maxRanks}
            </button>
            <button
              type="button"
              onClick={() => switchTreePage(2)}
              className={`px-2.5 py-1 rounded-lg border text-[11px] font-extrabold font-mono-num inline-flex items-center gap-1 transition ${
                treePage === 2
                  ? 'bg-fuchsia-500/20 border-fuchsia-400 text-fuchsia-200'
                  : part1Progress.completed
                  ? 'bg-[#0B0E14] border-fuchsia-500/50 text-fuchsia-300 hover:border-fuchsia-400'
                  : 'bg-[#0B0E14] border-slate-800 text-slate-500 hover:text-slate-300'
              }`}
            >
              {!part1Progress.completed && <Lock className="w-3 h-3" />}
              <span>
                Part 2 · {part2CurRanks}/{part2MaxRanks}
              </span>
            </button>
          </div>
        </div>

        {treePage === 2 && !part1Progress.completed && (
          <div className="rounded-xl bg-fuchsia-950/30 border border-fuchsia-500/40 px-3 py-2 flex items-center justify-between gap-2 text-[11px]">
            <span className="text-fuchsia-200 font-semibold">
              Max all Part 1 nodes ({part1Progress.currentRanks}/{part1Progress.maxRanks}) to unlock Part 2 Ascended Covenant.
            </span>
            <button
              type="button"
              onClick={() => switchTreePage(1)}
              className="px-2 py-1 rounded-md bg-fuchsia-500/25 border border-fuchsia-400/50 text-fuchsia-100 font-bold shrink-0"
            >
              Return to Part 1
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-3 items-stretch">
          {/* 3-Branch Tree Graph Canvas */}
          <div className="lg:col-span-3 relative h-[300px] rounded-xl bg-[#0B0E14] border border-slate-800 overflow-hidden">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" shapeRendering="crispEdges" className="absolute inset-0 w-full h-full pixelated">
              {visibleEdges.map(([fromId, toId]) => {
                const a = NODE_COORDS[fromId];
                const b = NODE_COORDS[toId];
                const fromRank = getFamiliarNodeRank(state.familiarSkillTrees, selectedFam.id, fromId);
                const toRank = getFamiliarNodeRank(state.familiarSkillTrees, selectedFam.id, toId);
                const lit = fromRank > 0 && toRank > 0;
                const avail = fromRank > 0;
                return (
                  <line
                    key={`${fromId}-${toId}`}
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke={lit ? selectedFam.primaryColor : avail ? '#64748B' : '#1E293B'}
                    strokeWidth={lit ? '1.6' : '1.1'}
                    strokeDasharray={lit ? undefined : '2 1.5'}
                  />
                );
              })}
            </svg>

            {visibleNodes.map((node) => {
              const pos = NODE_COORDS[node.id] ?? { x: 50, y: 50 };
              const rank = getFamiliarNodeRank(state.familiarSkillTrees, selectedFam.id, node.id);
              const unlocked =
                isOwned && isFamiliarNodeUnlocked(selectedFam.id, node, state.familiarSkillTrees);
              const isSelected = selectedNode.id === node.id;
              const branchMeta = BRANCH_META[node.branch];

              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setSelectedNodeId(node.id)}
                  style={{
                    left: `${pos.x}%`,
                    top: `${pos.y}%`,
                    transform: 'translate(-50%, -50%)',
                    borderColor: isSelected
                      ? '#FFFFFF'
                      : rank >= node.maxRank
                      ? '#B9D86A'
                      : rank > 0
                      ? branchMeta.color
                      : unlocked
                      ? '#64748B'
                      : '#1E293B',
                  }}
                  className={`absolute px-1.5 py-1 rounded-lg border-2 w-[92px] sm:w-[104px] text-center transition ${
                    rank > 0
                      ? 'bg-[#172133]'
                      : unlocked
                      ? 'bg-[#121723]'
                      : 'bg-[#090C12] opacity-60'
                  }`}
                >
                  <div
                    className="text-[8px] font-extrabold truncate"
                    style={{ color: rank > 0 || unlocked ? branchMeta.color : '#64748B' }}
                  >
                    {branchMeta.label}
                  </div>
                  <div className="text-[10px] font-bold text-white truncate leading-tight">
                    {node.name}
                  </div>
                  <div className="text-[9px] font-mono-num text-slate-300">
                    {rank}/{node.maxRank}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Node Inspector */}
          <div className="lg:col-span-2 rounded-xl bg-[#0B0E14] border border-slate-800 p-3 flex flex-col justify-between gap-2.5">
            <div>
              <div className="flex items-center justify-between gap-1">
                <span className="text-[10px] font-extrabold" style={{ color: BRANCH_META[selectedNode.branch].color }}>
                  PART {selectedNode.page} · {BRANCH_META[selectedNode.branch].label}
                </span>
                <span className="text-[11px] font-mono-num font-bold text-cyan-300">
                  {nodeRank}/{selectedNode.maxRank}
                </span>
              </div>
              <div className="text-xs font-extrabold font-pixel text-white mt-0.5">
                {selectedNode.name}
              </div>
              <p className="text-[11px] text-slate-300 mt-1.5 leading-relaxed">
                {getFamiliarNodeEffectiveSummary(selectedNode)}
              </p>
              <div className="mt-2 pt-2 border-t border-slate-800/80 text-[10px] text-slate-400">
                Roster Resonance: benched hatched familiars share{' '}
                <span className="text-emerald-300 font-bold">{heroBonds.resonanceSharePct}%</span>{' '}
                of their Hero &amp; Tactical tree stats.
              </div>
            </div>

            {!isOwned ? (
              <div className="px-2.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-[11px] text-slate-400 text-center font-semibold">
                Hatch {selectedFam.name} to upgrade nodes
              </div>
            ) : nodeMaxed ? (
              <div className="px-2.5 py-2 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-[11px] text-emerald-300 text-center font-extrabold">
                Node Mastered
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono-num">
                  <span
                    className={`inline-flex items-center gap-1 font-bold ${
                      spiritDew >= nodeCost.spiritDew ? 'text-cyan-300' : 'text-rose-400'
                    }`}
                  >
                    <ResourceSprite kind="spiritDew" size={14} />
                    <span>{nodeCost.spiritDew}</span>
                  </span>
                  {nodeCost.soulFruit > 0 && (
                    <span
                      className={`inline-flex items-center gap-1 font-bold ${
                        soulFruit >= nodeCost.soulFruit ? 'text-fuchsia-300' : 'text-rose-400'
                      }`}
                    >
                      <ResourceSprite kind="soulFruit" size={14} />
                      <span>{nodeCost.soulFruit}</span>
                    </span>
                  )}
                  {nodeCost.starShards > 0 && (
                    <span
                      className={`inline-flex items-center gap-1 font-bold ${
                        state.starShards >= nodeCost.starShards ? 'text-orange-300' : 'text-rose-400'
                      }`}
                    >
                      <ResourceSprite kind="starShards" size={14} />
                      <span>{nodeCost.starShards}</span>
                    </span>
                  )}
                </div>

                {onUpgradeFamiliarSkill && (
                  <button
                    type="button"
                    disabled={!canUpgradeNode}
                    onClick={() => onUpgradeFamiliarSkill(selectedFam.id, selectedNode.id)}
                    className="pixel-btn w-full py-2 px-3 rounded-xl bg-cyan-400 border-2 border-[#0B0E14] text-[#0B0E14] text-xs font-extrabold disabled:opacity-35 flex items-center justify-center gap-1.5"
                  >
                    {!nodeUnlocked ? (
                      <>
                        <Lock className="w-3.5 h-3.5" />
                        <span>
                          {selectedNode.page === 2 && !part1Progress.completed
                            ? 'Complete Part 1 First'
                            : 'Unlock Prior Node'}
                        </span>
                      </>
                    ) : (
                      <>
                        <Shield className="w-3.5 h-3.5" />
                        <span>Upgrade Rank {nodeRank + 1}</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
