import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Clock,
  Crown,
  Flame,
  Hammer,
  Heart,
  PackageCheck,
  RotateCcw,
  Shield,
  Skull,
  Sparkles,
  Swords,
  Trophy,
  Zap,
} from 'lucide-react';
import {
  BattleSpeed,
  ComputedStats,
  GameState,
  GearItem,
  StageDef,
} from '../types/game';
import { RARITY_CONFIG } from '../data/gameData';
import {
  DUNGEON_CONFIGS,
  DUNGEON_RELICS,
  DungeonBuffTotals,
  DungeonDifficulty,
  DungeonId,
  DungeonNodeDef,
  DungeonRelicDef,
  DungeonRolledRewards,
  INITIAL_DUNGEON_BUFFS,
  createDungeonRunNodes,
  evaluateDungeonRank,
  getDungeonBaseStage,
  getDungeonRatingForStage,
  getDungeonRatingTable,
  rollDungeonCompletionRewards,
  rollHighRiskRoomGear,
} from '../data/dungeonData';
import { formatCompact } from '../utils/format';
import { sound } from '../utils/sound';
import { BattleArena, DungeonRoomConfig } from './BattleArena';
import { GearIcon, MonsterSprite } from './GameArt';
import { ResourceSprite } from './ResourceArt';

export interface DungeonCollectPayload {
  dungeonId: DungeonId;
  difficulty: DungeonDifficulty;
  rewards: DungeonRolledRewards;
  defeatedEnemyNames: string[];
}

interface DungeonRunViewProps {
  state: GameState;
  stats: ComputedStats;
  dungeonId?: DungeonId;
  difficulty: DungeonDifficulty;
  onToggleAuto: () => void;
  onToggleAutoAdvance: () => void;
  onSetBattleSpeed: (speed: BattleSpeed) => void;
  onKillCount: () => void;
  onHighRiskGearDrop?: (item: GearItem, nodeTitle: string) => void;
  onCollectRewards: (payload: DungeonCollectPayload) => void;
  onRestartRun: (difficulty: DungeonDifficulty) => void;
  onExitDungeon: () => void;
}

function formatTimer(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

function getNodePos(node: DungeonNodeDef, totalStages: number): { x: number; y: number } {
  const span = Math.max(1, totalStages - 1);
  const x = 6 + (node.stageNum - 1) * (88 / span);
  const y = node.lane === 'top' ? 20 : node.lane === 'bottom' ? 80 : 50;
  return { x, y };
}

function getShortNodeName(node: DungeonNodeDef): string {
  if (node.kind === 'boss') return 'Boss';
  if (node.kind === 'miniboss') return node.stageNum === 4 ? '1st Boss' : '2nd Boss';
  if (node.kind === 'entry') return 'Gate';
  if (node.kind === 'forge') return 'Forge';
  if (node.kind === 'vault') return 'Vault';
  if (node.kind === 'cache') return 'Depot';
  if (node.kind === 'altar') return 'Altar';
  if (node.kind === 'shrine') return node.stageNum >= 5 ? 'Spring' : 'Shrine';
  if (node.kind === 'vanguard') return 'Vanguard';
  if (node.kind === 'elite') return 'Ambush';
  return node.stageNum === 3 ? 'Armory' : 'Gauntlet';
}

export const DungeonRunView: React.FC<DungeonRunViewProps> = ({
  state,
  stats,
  dungeonId = 'frostcrown',
  difficulty,
  onToggleAuto,
  onToggleAutoAdvance,
  onSetBattleSpeed,
  onKillCount,
  onHighRiskGearDrop,
  onCollectRewards,
  onRestartRun,
  onExitDungeon,
}) => {
  const cfg = DUNGEON_CONFIGS[dungeonId];
  const totalStages = cfg.totalStages;
  const diffLabel = difficulty === 'insane' ? 'Insane' : difficulty === 'hard' ? 'Hard' : 'Normal';
  const baseStage: StageDef = useMemo(
    () => getDungeonBaseStage(difficulty, dungeonId),
    [difficulty, dungeonId]
  );
  const nodes = useMemo(
    () => createDungeonRunNodes(difficulty, dungeonId),
    [difficulty, dungeonId]
  );

  const [startedAt] = useState<number>(() => Date.now());
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [finishedElapsedSec, setFinishedElapsedSec] = useState<number | null>(null);

  const [buffs, setBuffs] = useState<DungeonBuffTotals>(INITIAL_DUNGEON_BUFFS);
  const [chosenRelics, setChosenRelics] = useState<DungeonRelicDef[]>([]);
  const [highRiskDrops, setHighRiskDrops] = useState<Array<{ nodeTitle: string; item: GearItem }>>([]);
  const [latestHighRiskDrop, setLatestHighRiskDrop] = useState<{
    nodeTitle: string;
    item: GearItem;
  } | null>(null);

  const effectiveMaxHp = useMemo(
    () => Math.round(stats.maxHp * (1 + buffs.maxHpPct / 100)),
    [stats.maxHp, buffs.maxHpPct]
  );

  const [heroHp, setHeroHp] = useState<number>(() => stats.maxHp);
  const [lightCharge, setLightCharge] = useState<number>(0);
  const [clearedNodeIds, setClearedNodeIds] = useState<string[]>([]);
  const [maxClearedStageNum, setMaxClearedStageNum] = useState<number>(0);
  const [currentStageNum, setCurrentStageNum] = useState<number>(1);
  const [activeNodeId, setActiveNodeId] = useState<string | null>(null);
  const [previewNodeId, setPreviewNodeId] = useState<string>('n1_entry');
  const [routeBonusGold, setRouteBonusGold] = useState<number>(0);
  const [routeBonusEssence, setRouteBonusEssence] = useState<number>(0);
  const [routeBonusShards, setRouteBonusShards] = useState<number>(0);
  const [bossHpScale, setBossHpScale] = useState<number>(1);
  const [revivesCount, setRevivesCount] = useState<number>(0);
  const [defeatedNames, setDefeatedNames] = useState<string[]>([]);

  const [viewMode, setViewMode] = useState<'map' | 'combat' | 'relic' | 'end'>('map');
  const [relicOptions, setRelicOptions] = useState<DungeonRelicDef[]>([]);
  const [showOddsModal, setShowOddsModal] = useState<boolean>(false);
  const [confirmExit, setConfirmExit] = useState<boolean>(false);
  const [endRewards, setEndRewards] = useState<DungeonRolledRewards | null>(null);
  const [rewardsCollected, setRewardsCollected] = useState<boolean>(false);

  useEffect(() => {
    if (viewMode === 'end') return;
    const id = window.setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - startedAt) / 1000));
    }, 1000);
    return () => window.clearInterval(id);
  }, [startedAt, viewMode]);

  const clampedHeroHp = Math.max(1, Math.min(effectiveMaxHp, heroHp));
  const hpPct = Math.round((clampedHeroHp / Math.max(1, effectiveMaxHp)) * 100);

  const currentRatingTier = useMemo(
    () => getDungeonRatingForStage(difficulty, maxClearedStageNum, dungeonId),
    [difficulty, dungeonId, maxClearedStageNum]
  );

  const availableNodeIds = useMemo(() => {
    if (viewMode === 'end') return new Set<string>();
    if (clearedNodeIds.length === 0) return new Set(['n1_entry']);
    const lastId = clearedNodeIds[clearedNodeIds.length - 1];
    const lastNode = nodes.find((n) => n.id === lastId);
    return new Set(lastNode?.nextNodeIds ?? []);
  }, [clearedNodeIds, nodes, viewMode]);

  // Keep previewNodeId pointing to an available node whenever progression advances
  useEffect(() => {
    const firstAvail = Array.from(availableNodeIds)[0];
    if (firstAvail && !availableNodeIds.has(previewNodeId)) {
      setPreviewNodeId(firstAvail);
    }
  }, [availableNodeIds, previewNodeId]);

  const activeNode: DungeonNodeDef | null = useMemo(
    () => nodes.find((n) => n.id === activeNodeId) ?? null,
    [activeNodeId, nodes]
  );

  const previewNode: DungeonNodeDef = useMemo(
    () => nodes.find((n) => n.id === previewNodeId) ?? nodes[0],
    [nodes, previewNodeId]
  );

  const pickThreeRelics = (alreadyOwnedIds: string[]): DungeonRelicDef[] => {
    const unowned = DUNGEON_RELICS.filter((r) => !alreadyOwnedIds.includes(r.id));
    const pool = unowned.length >= 3 ? [...unowned] : [...DUNGEON_RELICS];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool.slice(0, 3);
  };

  const handleEnterNode = (node: DungeonNodeDef) => {
    if (!availableNodeIds.has(node.id)) return;
    sound.playSkill(state.heroClass);

    let nextHp = clampedHeroHp;
    if (node.healPctOnEnter) {
      nextHp = Math.min(
        effectiveMaxHp,
        nextHp + Math.round((effectiveMaxHp * node.healPctOnEnter) / 100)
      );
      setHeroHp(nextHp);
    }
    if (node.lightBonusOnEnter) {
      setLightCharge((c) => Math.min(100, c + node.lightBonusOnEnter!));
    }

    setActiveNodeId(node.id);
    setViewMode('combat');
  };

  const finishDungeonRun = (params: {
    clearedCount: number;
    maxStageNum: number;
    finalHp: number;
    bonusGold: number;
    bonusEssence: number;
    bonusShards: number;
    revives: number;
  }) => {
    const finalSec = Math.max(1, Math.floor((Date.now() - startedAt) / 1000));
    setFinishedElapsedSec(finalSec);
    const finalHpPct = Math.round((params.finalHp / Math.max(1, effectiveMaxHp)) * 100);
    const breakdown = evaluateDungeonRank({
      dungeonId,
      difficulty,
      clearedStages: params.clearedCount,
      maxClearedStageNum: params.maxStageNum,
      elapsedSec: finalSec,
      remainingHpPct: finalHpPct,
      revives: params.revives,
    });
    const rolled = rollDungeonCompletionRewards({
      dungeonId,
      difficulty,
      heroClass: state.heroClass,
      routeBonusGold: params.bonusGold,
      routeBonusEssence: params.bonusEssence,
      routeBonusShards: params.bonusShards,
      breakdown,
    });
    setEndRewards(rolled);
    setRewardsCollected(false);
    setViewMode('end');
  };

  const handleRoomVictory = (result: {
    remainingHp: number;
    remainingLight: number;
    turnsTaken: number;
    revived: boolean;
    defeatedNames: string[];
  }) => {
    if (!activeNode) return;

    const updatedCleared = [...clearedNodeIds, activeNode.id];
    const nextMaxStage = Math.max(maxClearedStageNum, activeNode.stageNum);
    const nextBonusGold = routeBonusGold + activeNode.bonusGold;
    const nextBonusEssence = routeBonusEssence + activeNode.bonusEssence;
    const nextBonusShards = routeBonusShards + activeNode.bonusShards;
    const nextRevives = revivesCount + (result.revived ? 1 : 0);
    const nextDefeated = Array.from(new Set([...defeatedNames, ...result.defeatedNames]));
    const nextBossScale = activeNode.recommendedBossDebuffPct
      ? Math.max(0.75, bossHpScale - activeNode.recommendedBossDebuffPct / 100)
      : bossHpScale;

    setHeroHp(result.remainingHp);
    setLightCharge(result.remainingLight);
    setClearedNodeIds(updatedCleared);
    setMaxClearedStageNum(nextMaxStage);
    setRouteBonusGold(nextBonusGold);
    setRouteBonusEssence(nextBonusEssence);
    setRouteBonusShards(nextBonusShards);
    setRevivesCount(nextRevives);
    setDefeatedNames(nextDefeated);
    setBossHpScale(nextBossScale);
    setActiveNodeId(null);

    if (activeNode.riskLabel === 'High Risk') {
      const hrGear = rollHighRiskRoomGear(difficulty, state.heroClass, dungeonId);
      const dropEntry = { nodeTitle: activeNode.title, item: hrGear };
      setHighRiskDrops((prev) => [...prev, dropEntry]);
      setLatestHighRiskDrop(dropEntry);
      onHighRiskGearDrop?.(hrGear, activeNode.title);
    } else {
      setLatestHighRiskDrop(null);
    }

    if (activeNode.stageNum >= totalStages) {
      finishDungeonRun({
        clearedCount: updatedCleared.length,
        maxStageNum: nextMaxStage,
        finalHp: result.remainingHp,
        bonusGold: nextBonusGold,
        bonusEssence: nextBonusEssence,
        bonusShards: nextBonusShards,
        revives: nextRevives,
      });
      return;
    }

    setCurrentStageNum(activeNode.stageNum + 1);

    if (activeNode.offersRelicChoice) {
      setRelicOptions(pickThreeRelics(chosenRelics.map((r) => r.id)));
      setViewMode('relic');
    } else {
      setViewMode('map');
    }
  };

  const handleSelectRelic = (relic: DungeonRelicDef) => {
    sound.playUpgrade();
    const prevMax = effectiveMaxHp;
    const nextBuffs = relic.apply(buffs);
    const nextMax = Math.round(stats.maxHp * (1 + nextBuffs.maxHpPct / 100));
    const maxDelta = Math.max(0, nextMax - prevMax);
    setBuffs(nextBuffs);
    setChosenRelics((prev) => [...prev, relic]);
    if (maxDelta > 0) {
      setHeroHp((hp) => Math.min(nextMax, hp + maxDelta));
    }
    setViewMode('map');
  };

  const handleCollect = () => {
    if (!endRewards || rewardsCollected) return;
    sound.playUpgrade();
    setRewardsCollected(true);
    onCollectRewards({
      dungeonId,
      difficulty,
      rewards: endRewards,
      defeatedEnemyNames: defeatedNames,
    });
  };

  const dungeonRoomConfig: DungeonRoomConfig | null = useMemo(() => {
    if (viewMode !== 'combat' || !activeNode) return null;
    return {
      roomKey: `${activeNode.id}_${clearedNodeIds.length}`,
      roomLabel: `${activeNode.stageNum}/${totalStages} · ${activeNode.title}`,
      waves: activeNode.waves,
      initialHeroHp: clampedHeroHp,
      initialLightCharge: lightCharge,
      buffs,
      bossHpScale: activeNode.stageNum === totalStages ? bossHpScale : undefined,
      onRoomVictory: handleRoomVictory,
      onRetreat: () => {
        setActiveNodeId(null);
        setViewMode('map');
      },
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeNode, bossHpScale, buffs, clampedHeroHp, clearedNodeIds.length, lightCharge, totalStages, viewMode]);

  const ratingTable = getDungeonRatingTable(dungeonId, difficulty);

  const renderNodeGlyph = (node: DungeonNodeDef, size = 22) => {
    if (node.kind === 'boss') {
      return (
        <MonsterSprite
          biome={baseStage.biome}
          isBoss
          tier="boss"
          archetype={baseStage.bossArchetype}
          element={baseStage.bossElement}
          size={42}
        />
      );
    }
    if (node.kind === 'miniboss') {
      return (
        <MonsterSprite
          biome={baseStage.biome}
          isBoss
          tier="miniboss"
          archetype={baseStage.minibossArchetype}
          element={baseStage.minibossElement}
          size={36}
        />
      );
    }
    if (node.kind === 'forge') return <Hammer style={{ width: size, height: size }} className="text-amber-300" />;
    if (node.kind === 'shrine' || node.kind === 'altar' || node.kind === 'vault' || node.kind === 'cache') {
      return <Sparkles style={{ width: size, height: size }} className="text-cyan-300" />;
    }
    if (node.riskLabel === 'High Risk') {
      return <Skull style={{ width: size, height: size }} className="text-fuchsia-300" />;
    }
    return <Swords style={{ width: size, height: size }} className="text-slate-200" />;
  };

  const renderGearCard = (item: GearItem, label: string) => {
    const rar = RARITY_CONFIG[item.rarity];
    return (
      <div
        key={item.uid}
        className={`rounded-xl p-3 border-2 flex items-center gap-3 bg-[#10141C] ${rar.ring}`}
      >
        <div
          className={`w-14 h-14 rounded-xl flex items-center justify-center shrink-0 border-2 bg-[#0B0E14] ${rar.ring}`}
        >
          <GearIcon slot={item.slot} variant={item.styleVariant} tier={item.tier} name={item.name} size={44} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-[10px] font-mono-num font-bold flex-wrap">
            <span style={{ color: rar.hex }}>{rar.label.toUpperCase()}</span>
            <span className="text-slate-500">·</span>
            <span className="text-slate-300">T{item.tier}</span>
            {item.gearLevel && (
              <>
                <span className="text-slate-500">·</span>
                <span className="text-emerald-300">
                  Lv.{item.gearLevel}
                  {item.levelLocked ? (item.gearLevel === 30 || item.gearLevel === 75 ? ' MAX' : ' LOCKED') : ''}
                </span>
              </>
            )}
            <span className="text-slate-500">·</span>
            <span className="text-amber-300">{label}</span>
          </div>
          <div className="text-xs sm:text-sm font-extrabold font-pixel text-white truncate mt-0.5">
            {item.name}
          </div>
          <div className="text-[11px] font-mono-num text-slate-300 mt-1 flex flex-wrap gap-x-2.5 gap-y-0.5">
            {item.baseAtk > 0 && <span>ATK +{item.baseAtk}</span>}
            {item.baseDef > 0 && <span>DEF +{item.baseDef}</span>}
            {item.baseHp > 0 && <span>HP +{item.baseHp}</span>}
            {item.baseSpd > 0 && <span>SPD +{item.baseSpd}</span>}
          </div>
        </div>
      </div>
    );
  };

  const isPreviewAvailable = availableNodeIds.has(previewNode.id);
  const isPreviewCleared = clearedNodeIds.includes(previewNode.id);

  return (
    <div className="h-full min-h-0 flex flex-col gap-2">
      {/* TOP DUNGEON HUD */}
      <div className="shrink-0 rounded-2xl bg-[#10141C] border-2 border-[#0B0E14] pixel-panel px-4 py-2 text-white flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2.5 min-w-0">
            {!confirmExit ? (
              <button
                type="button"
                onClick={() => (viewMode === 'end' ? onExitDungeon() : setConfirmExit(true))}
                className="px-2.5 py-1.5 rounded-xl bg-[#1C2333] hover:bg-[#273147] border border-slate-700 text-xs font-bold flex items-center gap-1 shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{viewMode === 'end' ? 'Back' : 'Leave'}</span>
              </button>
            ) : (
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={onExitDungeon}
                  className="px-2.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmExit(false)}
                  className="px-2 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold"
                >
                  Stay
                </button>
              </div>
            )}

            <div className="flex items-center gap-2.5 flex-wrap text-xs font-mono-num">
              <span
                className="text-sm font-extrabold font-pixel"
                style={{ color: difficulty === 'insane' ? '#FB7185' : cfg.accentColor }}
              >
                {cfg.shortTitle} · {diffLabel}
              </span>
              <span className="text-slate-400">
                {Math.min(totalStages, viewMode === 'end' ? totalStages : currentStageNum)}/{totalStages}
              </span>
              <span className="inline-flex items-center gap-1 text-slate-200">
                <Clock className="w-3.5 h-3.5 text-cyan-300" />
                {formatTimer(finishedElapsedSec ?? elapsedSec)}
              </span>
              <span style={{ color: currentRatingTier.color }} className="font-bold">
                Rank {currentRatingTier.rank}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {viewMode === 'map' && maxClearedStageNum >= 1 && (
              <button
                type="button"
                onClick={() =>
                  finishDungeonRun({
                    clearedCount: clearedNodeIds.length,
                    maxStageNum: maxClearedStageNum,
                    finalHp: clampedHeroHp,
                    bonusGold: routeBonusGold,
                    bonusEssence: routeBonusEssence,
                    bonusShards: routeBonusShards,
                    revives: revivesCount,
                  })
                }
                className="px-3 py-1.5 rounded-xl bg-emerald-950/90 hover:bg-emerald-900 border border-emerald-500/60 text-xs font-bold text-emerald-200 flex items-center gap-1.5"
              >
                <PackageCheck className="w-3.5 h-3.5" />
                <span>Finish ({currentRatingTier.rank})</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowOddsModal((v) => !v)}
              className="px-3 py-1.5 rounded-xl bg-[#1A2130] hover:bg-[#232D42] border border-slate-700 text-xs font-bold text-amber-300 flex items-center gap-1.5"
            >
              <Trophy className="w-3.5 h-3.5" />
              <span>Ranks</span>
            </button>
          </div>
        </div>

        {/* Vitality Row */}
        <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-800/80 flex-wrap text-[11px] font-mono-num">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <Heart className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <div className="w-24 h-2 rounded-xs bg-[#0B0E14] border border-slate-700 p-[1px] overflow-hidden">
                <div
                  className="h-full bg-emerald-400 transition-all duration-200"
                  style={{ width: `${hpPct}%` }}
                />
              </div>
              <span className="text-emerald-300 font-bold">
                {formatCompact(clampedHeroHp)}/{formatCompact(effectiveMaxHp)}
              </span>
            </div>

            <span className="inline-flex items-center gap-1 text-yellow-300 font-bold">
              <Zap className="w-3.5 h-3.5" />
              {lightCharge}%
            </span>

            {bossHpScale < 1 && (
              <span className="text-rose-300 font-bold">
                Boss -{Math.round((1 - bossHpScale) * 100)}% HP
              </span>
            )}
          </div>

          {chosenRelics.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap text-[10px]">
              {chosenRelics.map((rel, idx) => (
                <span key={`${rel.id}_${idx}`} style={{ color: rel.color }} className="font-extrabold">
                  {rel.name}
                  {idx < chosenRelics.length - 1 ? ' ·' : ''}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* RATING DROP ODDS DRAWER */}
      {showOddsModal && (
        <div className="shrink-0 max-h-[45%] overflow-y-auto rounded-2xl bg-[#151A25] border-2 border-amber-500/40 pixel-panel p-3.5 text-white">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <div className="text-xs font-extrabold font-pixel text-amber-300">
              Drop Rates · {diffLabel} ({cfg.gearHighlight})
            </div>
            <button
              type="button"
              onClick={() => setShowOddsModal(false)}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold"
            >
              Close
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 text-[11px] font-mono-num">
            {ratingTable.map((row) => (
              <div
                key={row.rank}
                className="rounded-xl p-2.5 border bg-[#0E131D]"
                style={{ borderColor: `${row.borderColor}88` }}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-base font-extrabold font-pixel" style={{ color: row.color }}>
                    {row.rank}
                  </span>
                  <span className="text-[10px] text-slate-300 text-right leading-tight">
                    {row.requirementLabel}
                  </span>
                </div>
                <div className="mt-1.5 space-y-0.5">
                  {(row.mythicChance ?? 0) > 0 && (
                    <div className="flex justify-between gap-1 text-rose-300 font-bold">
                      <span className="truncate">
                        {dungeonId === 'jade_fault_sanctum'
                          ? state.heroClass === 'mage'
                            ? 'Astral-Geode'
                            : 'Slag-Monarch'
                          : state.heroClass === 'mage'
                          ? 'Solar-Eclipse'
                          : 'Sunforged Titan'}
                      </span>
                      <span>{Math.round((row.mythicChance ?? 0) * 100)}%</span>
                    </div>
                  )}
                  {row.legendaryChance > 0 && (
                    <div className="flex justify-between gap-1 text-orange-300 font-bold">
                      <span className="truncate">
                        {dungeonId === 'frostcrown'
                          ? state.heroClass === 'mage'
                            ? 'Celestial'
                            : 'Sovereign'
                          : dungeonId === 'sun_pyramid'
                          ? state.heroClass === 'mage'
                            ? 'Sun-Stone Hierophant'
                            : 'Sun-Stone Phalanx'
                          : state.heroClass === 'mage'
                          ? 'Jade-Fault Arcanist'
                          : 'Iron-Bastion Marshal'}
                      </span>
                      <span>{Math.round(row.legendaryChance * 100)}%</span>
                    </div>
                  )}
                  {row.epicChance > 0 && (
                    <div className="flex justify-between gap-1 text-purple-300">
                      <span className="truncate">
                        {dungeonId === 'frostcrown'
                          ? state.heroClass === 'mage'
                            ? 'Astral Spire'
                            : 'Solstice'
                          : 'Ironvein'}
                      </span>
                      <span>{Math.round(row.epicChance * 100)}%</span>
                    </div>
                  )}
                  {row.rareChance > 0 && (
                    <div className="flex justify-between gap-1 text-sky-300">
                      <span className="truncate">Tempest</span>
                      <span>{Math.round(row.rareChance * 100)}%</span>
                    </div>
                  )}
                  {row.crests > 0 ? (
                    <div className="flex justify-between text-amber-200 pt-1 border-t border-slate-800">
                      <span>Crests</span>
                      <span>+{row.crests}</span>
                    </div>
                  ) : (
                    <div className="flex justify-between text-amber-200 pt-1 border-t border-slate-800">
                      <span>Prayer Seal</span>
                      <span>{Math.round(row.sealChance * 100)}%</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VIEW MODE 1: ACTIVE COMBAT */}
      {viewMode === 'combat' && dungeonRoomConfig && (
        <div className="flex-1 min-h-0 flex flex-col">
          <BattleArena
            state={state}
            stats={stats}
            trialStage={baseStage}
            dungeonRoom={dungeonRoomConfig}
            onExitTrial={() => setViewMode('map')}
            onToggleAuto={onToggleAuto}
            onToggleAutoAdvance={onToggleAutoAdvance}
            onSetBattleSpeed={onSetBattleSpeed}
            onSelectStage={() => {}}
            onVictoryRewards={() => {}}
            onKillCount={onKillCount}
          />
        </div>
      )}

      {/* VIEW MODE 2: RELIC SELECTION */}
      {viewMode === 'relic' && (
        <div className="flex-1 min-h-0 overflow-y-auto rounded-2xl bg-[#161B27] border-2 border-cyan-500/60 pixel-panel p-4 text-white">
          <div className="text-center mb-3">
            <h3 className="text-base font-extrabold font-pixel text-cyan-300">
              Choose 1 Relic
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {relicOptions.map((rel) => (
              <button
                key={rel.id}
                type="button"
                onClick={() => handleSelectRelic(rel)}
                className="group rounded-2xl bg-[#10141C] hover:bg-[#1A2130] border-2 border-slate-700 hover:border-amber-400 p-4 text-left flex flex-col justify-between gap-2 transition-all"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono-num font-extrabold" style={{ color: rel.color }}>
                      {rel.tag}
                    </span>
                    <Sparkles className="w-4 h-4 text-amber-300" />
                  </div>
                  <div className="text-sm font-extrabold font-pixel text-white mt-1">
                    {rel.name}
                  </div>
                  <p className="text-xs text-slate-300 mt-1">{rel.desc}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* HIGH-RISK ENCOUNTER SPOILS BANNER (Separate from End Rewards) */}
      {latestHighRiskDrop && (viewMode === 'map' || viewMode === 'relic') && (
        <div
          className="shrink-0 rounded-2xl bg-[#181224] border-2 px-3.5 py-2 text-white flex items-center justify-between gap-3 flex-wrap"
          style={{ borderColor: RARITY_CONFIG[latestHighRiskDrop.item.rarity].hex }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <GearIcon
              slot={latestHighRiskDrop.item.slot}
              variant={latestHighRiskDrop.item.styleVariant}
              tier={latestHighRiskDrop.item.tier}
              size={34}
            />
            <div className="min-w-0">
              <div className="text-[10px] font-mono-num font-bold text-fuchsia-300">
                High-Risk Spoils ({latestHighRiskDrop.nodeTitle}) · Sent to Bag
              </div>
              <div className="text-xs font-extrabold font-pixel text-white truncate">
                <span style={{ color: RARITY_CONFIG[latestHighRiskDrop.item.rarity].hex }}>
                  [{RARITY_CONFIG[latestHighRiskDrop.item.rarity].label}]
                </span>{' '}
                {latestHighRiskDrop.item.name}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setLatestHighRiskDrop(null)}
            className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[10px] font-bold text-slate-300"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* VIEW MODE 3: VISUAL NODE & LINE BRANCHING GRAPH */}
      {viewMode === 'map' && (
        <div className="flex-1 min-h-0 flex flex-col gap-2">
          <div className="flex-1 min-h-0 flex flex-col rounded-2xl bg-[#0C101A] border-2 border-[#0B0E14] pixel-panel overflow-x-auto overflow-y-hidden">
            <div
              className={`relative ${totalStages >= 9 ? 'min-w-[820px]' : 'min-w-[680px]'} flex-1 min-h-[180px] w-full select-none`}
            >
              {/* Pixelated SVG Lines Connecting Stage Shapes */}
              <svg
                viewBox="0 0 220 72"
                preserveAspectRatio="none"
                shapeRendering="crispEdges"
                className="absolute inset-0 w-full h-full pointer-events-none pixelated"
              >
                {nodes.map((node) => {
                  const from = getNodePos(node, totalStages);
                  const fromCleared = clearedNodeIds.includes(node.id);
                  return node.nextNodeIds.map((nextId) => {
                    const target = nodes.find((n) => n.id === nextId);
                    if (!target) return null;
                    const to = getNodePos(target, totalStages);
                    const toCleared = clearedNodeIds.includes(nextId);
                    const toAvail = availableNodeIds.has(nextId);
                    const activePath =
                      (fromCleared && toCleared) || (fromCleared && toAvail);
                    return (
                      <line
                        key={`${node.id}_${nextId}`}
                        x1={Math.round(from.x * 2.2)}
                        y1={Math.round(from.y * 0.72)}
                        x2={Math.round(to.x * 2.2)}
                        y2={Math.round(to.y * 0.72)}
                        stroke={
                          fromCleared && toCleared
                            ? '#34D399'
                            : activePath
                            ? '#22D3EE'
                            : '#334155'
                        }
                        strokeWidth={activePath ? 1.5 : 1}
                        strokeDasharray={activePath ? undefined : '2 2'}
                      />
                    );
                  });
                })}
              </svg>

              {/* Stage Nodes: Circles (Combat/Boss) & Rectangles (Shrine/Forge/Altar/Vault) */}
              {nodes.map((node) => {
                const pos = getNodePos(node, totalStages);
                const isCleared = clearedNodeIds.includes(node.id);
                const isAvailable = availableNodeIds.has(node.id);
                const isSelected = previewNode.id === node.id;
                const stageDone = nodes.some(
                  (n) => n.stageNum === node.stageNum && clearedNodeIds.includes(n.id)
                );
                const isSkipped = stageDone && !isCleared;

                const isRect =
                  node.kind === 'shrine' ||
                  node.kind === 'forge' ||
                  node.kind === 'altar' ||
                  node.kind === 'vault' ||
                  node.kind === 'cache';

                const sizeClass =
                  node.kind === 'boss'
                    ? 'w-14 h-14'
                    : node.kind === 'miniboss'
                    ? 'w-12 h-12'
                    : isRect
                    ? 'w-11 h-10'
                    : 'w-11 h-11';

                const borderClass = isSelected
                  ? 'border-amber-300 ring-2 ring-amber-300/40'
                  : isCleared
                  ? 'border-emerald-400'
                  : isAvailable
                  ? node.kind === 'boss'
                    ? 'border-rose-400 shadow-[0_0_16px_rgba(244,63,94,0.5)]'
                    : node.kind === 'miniboss'
                    ? 'border-amber-400 shadow-[0_0_14px_rgba(251,191,36,0.45)]'
                    : 'border-cyan-400 shadow-[0_0_14px_rgba(34,211,238,0.45)]'
                  : node.riskLabel === 'High Risk'
                  ? 'border-fuchsia-500/40'
                  : 'border-slate-700';

                return (
                  <div
                    key={node.id}
                    style={{
                      left: `${pos.x}%`,
                      top: `${pos.y}%`,
                      transform: 'translate(-50%, -50%)',
                    }}
                    className="absolute flex flex-col items-center"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        if (isAvailable && previewNodeId === node.id) {
                          handleEnterNode(node);
                        } else {
                          setPreviewNodeId(node.id);
                        }
                      }}
                      title={node.title}
                      className={`relative ${sizeClass} ${
                        isRect ? 'rounded-xl' : 'rounded-full'
                      } border-2 bg-[#121726] flex items-center justify-center transition-transform duration-150 ${
                        isAvailable
                          ? 'hover:scale-110 cursor-pointer z-20'
                          : isSkipped
                          ? 'opacity-35 z-10'
                          : 'opacity-80 hover:opacity-100 z-10'
                      } ${borderClass}`}
                    >
                      {renderNodeGlyph(node)}

                      {isCleared && (
                        <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border border-[#0B0E14] flex items-center justify-center">
                          <Check className="w-2.5 h-2.5 text-[#0B0E14]" strokeWidth={3} />
                        </span>
                      )}

                      {!isCleared && node.healPctOnEnter && (
                        <span className="absolute -top-2 -right-2 px-1 rounded bg-emerald-950 border border-emerald-500/60 text-[8px] font-mono-num font-bold text-emerald-300">
                          +{node.healPctOnEnter}%
                        </span>
                      )}
                      {!isCleared && !node.healPctOnEnter && node.offersRelicChoice && (
                        <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-amber-400 border border-[#0B0E14] text-[9px] font-extrabold text-[#0B0E14] flex items-center justify-center">
                          ★
                        </span>
                      )}
                    </button>

                    <span
                      className={`mt-1 text-[10px] font-extrabold font-pixel leading-none whitespace-nowrap ${
                        isSelected
                          ? 'text-amber-300'
                          : isAvailable
                          ? 'text-cyan-300'
                          : isCleared
                          ? 'text-emerald-300'
                          : 'text-slate-500'
                      }`}
                    >
                      {getShortNodeName(node)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 1-Line Selected Stage Strip */}
          <div className="shrink-0 rounded-2xl bg-[#161C28] border-2 border-[#0B0E14] pixel-panel px-4 py-2 text-white flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[#0B0E14] border border-slate-700 flex items-center justify-center shrink-0">
                {renderNodeGlyph(previewNode, 18)}
              </div>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-extrabold font-pixel text-white truncate">
                  {previewNode.stageNum}/{totalStages} · {previewNode.title}
                </div>
                <div className="text-[11px] font-mono-num text-slate-300 flex items-center gap-2 flex-wrap">
                  <span
                    className={
                      previewNode.riskLabel === 'High Risk'
                        ? 'text-fuchsia-300 font-bold'
                        : previewNode.riskLabel === 'Final Boss'
                        ? 'text-rose-300 font-bold'
                        : previewNode.riskLabel === '1st Mini-Boss' ||
                          previewNode.riskLabel === '2nd Mini-Boss'
                        ? 'text-amber-300 font-bold'
                        : 'text-emerald-300 font-bold'
                    }
                  >
                    {previewNode.riskLabel}
                  </span>
                  <span>· {previewNode.waves.length}W</span>
                  {previewNode.healPctOnEnter && (
                    <span className="text-emerald-300">· +{previewNode.healPctOnEnter}% HP</span>
                  )}
                  {previewNode.lightBonusOnEnter && (
                    <span className="text-yellow-300">· +{previewNode.lightBonusOnEnter}% ✦</span>
                  )}
                  {previewNode.offersRelicChoice && (
                    <span className="text-amber-300">· +Relic</span>
                  )}
                  {previewNode.riskLabel === 'High Risk' && (
                    <span className="text-purple-300 font-bold">· +Gear Drop</span>
                  )}
                </div>
              </div>
            </div>

            {isPreviewCleared ? (
              <span className="text-xs font-mono-num font-bold text-emerald-400">Cleared</span>
            ) : isPreviewAvailable ? (
              <button
                type="button"
                onClick={() => handleEnterNode(previewNode)}
                className="pixel-btn px-4 py-2 rounded-xl bg-[#B9D86A] hover:brightness-105 border-2 border-[#0B0E14] text-[#0B0E14] text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap"
              >
                <Swords className="w-3.5 h-3.5" />
                <span>Enter</span>
              </button>
            ) : (
              <span className="text-xs font-mono-num text-slate-500">Locked</span>
            )}
          </div>
        </div>
      )}

      {/* VIEW MODE 4: DUNGEON END SCREEN & REWARD COLLECTOR */}
      {viewMode === 'end' && endRewards && (
        <div className="flex-1 min-h-0 overflow-y-auto rounded-2xl bg-[#131823] border-2 border-amber-400/70 pixel-panel p-4 sm:p-5 text-white flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-3 border-b border-slate-800">
            <div className="text-center sm:text-left">
              <div
                className="text-xs font-mono-num font-bold uppercase"
                style={{ color: difficulty === 'insane' ? '#FB7185' : cfg.accentColor }}
              >
                {cfg.title} · {diffLabel}
              </div>
              <h2 className="text-xl font-extrabold font-pixel text-white mt-0.5">
                {endRewards.breakdown.ratingTier.title}
              </h2>
              <div className="text-xs font-mono-num text-slate-300 mt-1 flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                <span>{formatTimer(endRewards.breakdown.elapsedSec)}</span>
                <span>· HP {endRewards.breakdown.remainingHpPct}%</span>
                <span>· Revives {endRewards.breakdown.revives}</span>
              </div>
            </div>

            <div
              className="w-24 h-24 rounded-2xl border-4 flex flex-col items-center justify-center shrink-0 shadow-xl"
              style={{
                borderColor: endRewards.breakdown.ratingTier.borderColor,
                backgroundColor: endRewards.breakdown.ratingTier.bgColor,
              }}
            >
              <span className="text-[9px] font-mono-num font-bold text-slate-300">RATING</span>
              <span
                className="text-4xl font-extrabold font-pixel leading-none mt-0.5"
                style={{ color: endRewards.breakdown.ratingTier.color }}
              >
                {endRewards.breakdown.rank}
              </span>
              <span className="text-[10px] font-mono-num font-bold text-white mt-0.5">
                {endRewards.breakdown.maxClearedStageNum}/{totalStages} Stages
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl bg-[#0D111A] border border-slate-800 p-3 space-y-1.5 text-xs font-mono-num">
              <div className="flex justify-between">
                <span className="text-slate-400">Clear Milestone</span>
                <span className="text-amber-200 font-bold">{endRewards.breakdown.milestoneLabel}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Stages Cleared</span>
                <span className="text-white font-bold">{endRewards.breakdown.clearedStages}/{totalStages}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Elapsed</span>
                <span className="text-cyan-300 font-bold">{formatTimer(endRewards.breakdown.elapsedSec)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Remaining HP</span>
                <span className="text-emerald-300 font-bold">{endRewards.breakdown.remainingHpPct}%</span>
              </div>
            </div>

            <div className="rounded-xl bg-[#0D111A] border border-slate-800 p-3 space-y-1.5 text-xs font-mono-num">
              {(endRewards.breakdown.ratingTier.mythicChance ?? 0) > 0 && (
                <div className="flex justify-between gap-1 text-rose-300 font-bold">
                  <span>
                    {dungeonId === 'jade_fault_sanctum'
                      ? state.heroClass === 'mage'
                        ? 'Astral-Geode'
                        : 'Slag-Monarch'
                      : state.heroClass === 'mage'
                      ? 'Solar-Eclipse'
                      : 'Sunforged Titan'}
                  </span>
                  <span>{Math.round((endRewards.breakdown.ratingTier.mythicChance ?? 0) * 100)}%</span>
                </div>
              )}
              {endRewards.breakdown.ratingTier.legendaryChance > 0 && (
                <div className="flex justify-between gap-1 text-orange-300 font-bold">
                  <span>
                    {dungeonId === 'frostcrown'
                      ? state.heroClass === 'mage'
                        ? 'Celestial'
                        : 'Sovereign'
                      : dungeonId === 'sun_pyramid'
                      ? state.heroClass === 'mage'
                        ? 'Sun-Stone Hierophant'
                        : 'Sun-Stone Phalanx'
                      : state.heroClass === 'mage'
                      ? 'Jade-Fault Arcanist'
                      : 'Iron-Bastion Marshal'}
                  </span>
                  <span>{Math.round(endRewards.breakdown.ratingTier.legendaryChance * 100)}%</span>
                </div>
              )}
              {endRewards.breakdown.ratingTier.epicChance > 0 && (
                <div className="flex justify-between gap-1 text-purple-300">
                  <span>
                    {dungeonId === 'frostcrown'
                      ? state.heroClass === 'mage'
                        ? 'Astral Spire'
                        : 'Solstice'
                      : 'Ironvein'}
                  </span>
                  <span>{Math.round(endRewards.breakdown.ratingTier.epicChance * 100)}%</span>
                </div>
              )}
              {endRewards.breakdown.ratingTier.rareChance > 0 && (
                <div className="flex justify-between gap-1 text-sky-300">
                  <span>Tempest</span>
                  <span>{Math.round(endRewards.breakdown.ratingTier.rareChance * 100)}%</span>
                </div>
              )}
              <div className="flex justify-between text-amber-200">
                <span>Seal{endRewards.crests > 0 ? ' / Crests' : ''}</span>
                <span>
                  {Math.round(endRewards.breakdown.ratingTier.sealChance * 100)}%
                  {endRewards.crests > 0 ? ` / +${endRewards.crests}` : ''}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs font-extrabold font-pixel text-amber-300">
              <span className="inline-flex items-center gap-1.5">
                <Crown className="w-4 h-4" />
                Rewards
              </span>
              <span className="text-[11px] font-mono-num text-slate-400">
                {rewardsCollected ? 'Collected' : 'Ready'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {renderGearCard(endRewards.primaryGear, 'Vault')}
              {endRewards.bonusGear && renderGearCard(endRewards.bonusGear, 'Bonus')}
            </div>

            {highRiskDrops.length > 0 && (
              <div className="space-y-1.5 pt-2 border-t border-slate-800/80">
                <div className="text-[11px] font-extrabold font-pixel text-fuchsia-300">
                  High-Risk Encounter Gear (Sent to Bag)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {highRiskDrops.map((entry) =>
                    renderGearCard(entry.item, entry.nodeTitle)
                  )}
                </div>
              </div>
            )}

            <div className="rounded-xl bg-[#0D111A] border border-slate-800 p-3 grid grid-cols-3 sm:grid-cols-5 gap-2 text-xs font-mono-num">
              <div className="flex items-center gap-1.5">
                <ResourceSprite kind="gold" size={16} />
                <span className="text-amber-300 font-bold">+{formatCompact(endRewards.gold)}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                <span className="text-sky-200 font-bold">+{formatCompact(endRewards.exp)}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ResourceSprite kind="starShards" size={16} />
                <span className="text-orange-300 font-bold">+{endRewards.shards}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ResourceSprite kind="skillEssence" size={16} />
                <span className="text-emerald-300 font-bold">+{endRewards.essence}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ResourceSprite kind="ore" size={16} />
                <span className="text-slate-200 font-bold">+{endRewards.ore}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ResourceSprite kind="astralOre" size={16} />
                <span className="text-fuchsia-300 font-bold">+{endRewards.astralOre}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ResourceSprite kind="stone" size={16} />
                <span className="text-slate-200 font-bold">+{endRewards.stone}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ResourceSprite kind="spiritDew" size={16} />
                <span className="text-teal-300 font-bold">+{endRewards.spiritDew}</span>
              </div>
              {endRewards.soulFruit > 0 && (
                <div className="flex items-center gap-1.5">
                  <ResourceSprite kind="soulFruit" size={16} />
                  <span className="text-rose-300 font-bold">+{endRewards.soulFruit}</span>
                </div>
              )}
              {endRewards.iceDew > 0 && (
                <div className="flex items-center gap-1.5">
                  <ResourceSprite kind="iceDew" size={16} />
                  <span className="text-cyan-200 font-bold">+{endRewards.iceDew}</span>
                </div>
              )}
              {endRewards.lockstones > 0 && (
                <div className="flex items-center gap-1.5" title="Aether Lockstones">
                  <ResourceSprite kind="lockstone" size={16} />
                  <span className="text-fuchsia-300 font-bold">+{endRewards.lockstones}</span>
                </div>
              )}
              <div className="flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                <span className="text-cyan-300 font-bold">
                  +{endRewards.crests}
                  {endRewards.seals > 0 ? ' +1✦' : ''}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-800 flex-wrap">
            {!rewardsCollected ? (
              <button
                type="button"
                onClick={handleCollect}
                className="pixel-btn w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#B9D86A] hover:brightness-105 border-2 border-[#0B0E14] text-[#0B0E14] text-sm font-extrabold font-pixel flex items-center justify-center gap-2"
              >
                <PackageCheck className="w-4 h-4" />
                <span>Collect Rewards</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onRestartRun(difficulty)}
                  className="pixel-btn px-4 py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 border-2 border-[#0B0E14] text-[#0B0E14] text-xs font-extrabold flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Run Again</span>
                </button>
                <button
                  type="button"
                  onClick={onExitDungeon}
                  className="pixel-btn px-4 py-2 rounded-xl bg-[#1E2536] hover:bg-[#2A334A] border-2 border-[#0B0E14] text-white text-xs font-extrabold flex items-center gap-1.5"
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
