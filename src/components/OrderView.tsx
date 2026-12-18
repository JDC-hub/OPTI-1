import React, { useMemo, useState } from 'react';
import { Lock, MapPin, Swords } from 'lucide-react';
import { GameState } from '../types/game';
import {
  ALL_ORDER_NODES,
  CHAOS_HARBINGER_NODES,
  DARKNESS_GENERAL_NODES,
  OrderNodeDef,
  OrderRevealStatus,
  getOrderNodeProgress,
} from '../data/orderData';
import { BossPortrait } from './GameArt';

interface OrderViewProps {
  state: GameState;
  onHuntOrderNode: (node: OrderNodeDef) => void;
  onShowOnMap: (node: OrderNodeDef) => void;
}

type OrderFilterMode = 'all' | 'known' | 'eliminated';

interface NodeCoord {
  x: number;
  y: number;
  sizePx: number;
  shape: 'crown' | 'diamond' | 'octagon';
}

const NODE_COORDS: Record<string, NodeCoord> = {
  // Chaos Hierarchy — 3 Chaos Gods along the top (Upper Left, Upper Middle above top General, Upper Right)
  god_nyxor: { x: 15, y: 11, sizePx: 46, shape: 'crown' },
  god_aetherion: { x: 50, y: 11, sizePx: 46, shape: 'crown' },
  god_khaos_vorn: { x: 85, y: 11, sizePx: 46, shape: 'crown' },

  // Darkness Hierarchy — Demon King & 8 Generals in the Center
  demon_king_sovereign: { x: 50, y: 61, sizePx: 58, shape: 'octagon' },
  gen_2: { x: 50, y: 34, sizePx: 40, shape: 'diamond' }, // General atop Demon King, below upper-middle Chaos God
  gen_3: { x: 62, y: 42, sizePx: 40, shape: 'diamond' },
  gen_4: { x: 65, y: 61, sizePx: 40, shape: 'diamond' },
  gen_5: { x: 62, y: 80, sizePx: 36, shape: 'diamond' },
  gen_6: { x: 50, y: 89, sizePx: 36, shape: 'diamond' },
  gen_7: { x: 38, y: 80, sizePx: 36, shape: 'diamond' },
  gen_8: { x: 35, y: 61, sizePx: 36, shape: 'diamond' },
  gen_pyra: { x: 38, y: 42, sizePx: 40, shape: 'diamond' },

  // Left Wing — 6 Chaos Harbingers (4 under Nyxor + 2 inner-lower under Aetherion)
  harb_thalassa: { x: 9, y: 35, sizePx: 40, shape: 'octagon' },
  harb_malakor: { x: 22, y: 35, sizePx: 40, shape: 'octagon' },
  harb_bramok: { x: 9, y: 59, sizePx: 40, shape: 'octagon' },
  harb_zephyria: { x: 9, y: 83, sizePx: 40, shape: 'octagon' },
  harb_5: { x: 22, y: 59, sizePx: 36, shape: 'octagon' },
  harb_6: { x: 22, y: 83, sizePx: 36, shape: 'octagon' },

  // Right Wing — 6 Chaos Harbingers (2 inner under Aetherion + 4 under Khaos-Vorn)
  harb_7: { x: 78, y: 35, sizePx: 36, shape: 'octagon' },
  harb_8: { x: 78, y: 59, sizePx: 36, shape: 'octagon' },
  harb_9: { x: 91, y: 35, sizePx: 36, shape: 'octagon' },
  harb_10: { x: 91, y: 59, sizePx: 36, shape: 'octagon' },
  harb_11: { x: 78, y: 83, sizePx: 36, shape: 'octagon' },
  harb_12: { x: 91, y: 83, sizePx: 36, shape: 'octagon' },
};

type EdgeTone = 'darkness' | 'chaos';

// ONLY two disconnected hierarchies:
// 1) Demon King <-> 8 Generals
// 2) 3 Chaos Gods <-> their assigned Agents
const ORDER_EDGES: Array<{ from: string; to: string; tone: EdgeTone }> = [
  ...DARKNESS_GENERAL_NODES.map((gen) => ({
    from: 'demon_king_sovereign',
    to: gen.id,
    tone: 'darkness' as const,
  })),
  ...CHAOS_HARBINGER_NODES.filter((agent) => Boolean(agent.parentGodId)).map((agent) => ({
    from: agent.parentGodId!,
    to: agent.id,
    tone: 'chaos' as const,
  })),
];

const PIXEL_OCTAGON_CLIP =
  'polygon(22% 0%, 78% 0%, 100% 22%, 100% 78%, 78% 100%, 22% 100%, 0% 78%, 0% 22%)';
const PIXEL_DIAMOND_CLIP = 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)';

const EliminatedPixelSymbol: React.FC<{ size?: number }> = ({ size = 14 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 12 12"
    shapeRendering="crispEdges"
    className="pixelated"
    aria-hidden="true"
  >
    <rect x="0" y="0" width="12" height="12" fill="#7F1D1D" />
    <rect x="1" y="1" width="10" height="10" fill="#1F080C" />
    <rect x="2" y="2" width="2" height="2" fill="#FB7185" />
    <rect x="8" y="2" width="2" height="2" fill="#FB7185" />
    <rect x="4" y="4" width="4" height="4" fill="#F43F5E" />
    <rect x="5" y="5" width="2" height="2" fill="#FFE4E6" />
    <rect x="2" y="8" width="2" height="2" fill="#FB7185" />
    <rect x="8" y="8" width="2" height="2" fill="#FB7185" />
  </svg>
);

const EscapedPixelSymbol: React.FC<{ size?: number }> = ({ size = 14 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 12 12"
    shapeRendering="crispEdges"
    className="pixelated"
    aria-hidden="true"
  >
    <rect x="0" y="0" width="12" height="12" fill="#86198F" />
    <rect x="1" y="1" width="10" height="10" fill="#1C0826" />
    {/* Pixel double-chevron rift escape mark */}
    <rect x="2" y="3" width="2" height="2" fill="#F472B6" />
    <rect x="3" y="5" width="2" height="2" fill="#FBCFE8" />
    <rect x="2" y="7" width="2" height="2" fill="#F472B6" />
    <rect x="6" y="3" width="2" height="2" fill="#FDE047" />
    <rect x="8" y="5" width="2" height="2" fill="#FEF08A" />
    <rect x="6" y="7" width="2" height="2" fill="#FDE047" />
  </svg>
);

const OccultNodeSigil: React.FC<{
  node: OrderNodeDef;
  status: OrderRevealStatus;
  size: number;
}> = ({ node, status, size }) => {
  const unmasked = status === 'revealed' || status === 'defeated' || status === 'escaped';
  const defeated = status === 'defeated';
  const escaped = status === 'escaped';
  const sneakPeek = status === 'sneak_peek';

  const accent = defeated
    ? '#F43F5E'
    : escaped
    ? '#F472B6'
    : sneakPeek
    ? '#E879F9'
    : unmasked
    ? node.branch === 'chaos_god'
      ? '#C084FC'
      : node.branch === 'demon_king'
      ? '#F43F5E'
      : node.branch === 'chaos_harbinger'
      ? '#38BDF8'
      : '#FB923C'
    : '#475569';

  if (unmasked && !escaped && node.bossPortraitId) {
    return (
      <div
        className={`overflow-hidden flex items-center justify-center pixelated ${
          defeated ? 'grayscale opacity-55' : ''
        }`}
        style={{ width: size - 10, height: size - 10 }}
      >
        <BossPortrait bossId={node.bossPortraitId} size={size - 10} />
      </div>
    );
  }

  return (
    <svg
      width={size - 10}
      height={size - 10}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={`pixelated ${defeated ? 'opacity-60' : ''}`}
      aria-hidden="true"
    >
      {escaped ? (
        <g>
          <rect x="7" y="1" width="2" height="4" fill="#F472B6" />
          <rect x="5" y="5" width="4" height="2" fill="#E879F9" />
          <rect x="7" y="7" width="4" height="2" fill="#F43F5E" />
          <rect x="6" y="9" width="2" height="5" fill="#F472B6" />
          <rect x="3" y="4" width="1" height="2" fill="#FBCFE8" />
          <rect x="12" y="10" width="1" height="2" fill="#FBCFE8" />
        </g>
      ) : sneakPeek ? (
        <g>
          <rect x="2" y="6" width="12" height="4" fill="#3B0764" />
          <rect x="3" y="5" width="10" height="1" fill="#E879F9" />
          <rect x="3" y="10" width="10" height="1" fill="#E879F9" />
          <rect x="5" y="6" width="6" height="4" fill="#C026D3" />
          <rect x="7" y="6" width="2" height="4" fill="#0B0E14" />
          <rect x="7" y="7" width="1" height="2" fill="#FDE047" />
        </g>
      ) : unmasked ? (
        node.branch === 'demon_king' ? (
          <g>
            <rect x="3" y="2" width="2" height="3" fill={accent} />
            <rect x="7" y="1" width="2" height="4" fill={accent} />
            <rect x="11" y="2" width="2" height="3" fill={accent} />
            <rect x="3" y="5" width="10" height="4" fill={accent} />
            <rect x="5" y="9" width="6" height="4" fill={accent} opacity="0.85" />
            <rect x="5" y="7" width="2" height="2" fill="#0B0E14" />
            <rect x="9" y="7" width="2" height="2" fill="#0B0E14" />
          </g>
        ) : (
          <g>
            <rect x="6" y="2" width="4" height="2" fill={accent} />
            <rect x="4" y="4" width="8" height="4" fill={accent} />
            <rect x="3" y="8" width="10" height="3" fill={accent} opacity="0.85" />
            <rect x="5" y="11" width="6" height="3" fill={accent} opacity="0.65" />
            <rect x="7" y="6" width="2" height="4" fill="#0B0E14" />
          </g>
        )
      ) : (
        <g>
          <rect x="5" y="3" width="6" height="2" fill="#334155" />
          <rect x="4" y="5" width="8" height="6" fill="#1E293B" />
          <rect x="5" y="11" width="6" height="2" fill="#0F172A" />
          <rect x="6" y="7" width="4" height="1" fill="#64748B" opacity="0.7" />
          <rect x="7" y="6" width="2" height="4" fill="#64748B" opacity="0.35" />
        </g>
      )}
    </svg>
  );
};

function getShortOrderLabel(node: OrderNodeDef, status: OrderRevealStatus): string {
  if (status === 'escaped') return `${node.revealedName} · Escaped`;
  if (status === 'sneak_peek') return 'Unseen Eye';
  if (status === 'revealed' || status === 'defeated') {
    if (node.id === 'demon_king_sovereign') return 'Demon King';
    return node.revealedName;
  }
  return 'Veiled';
}

export const OrderView: React.FC<OrderViewProps> = ({
  state,
  onHuntOrderNode,
  onShowOnMap,
}) => {
  const [selectedId, setSelectedId] = useState<string>('gen_pyra');
  const [filterMode, setFilterMode] = useState<OrderFilterMode>('all');

  const progressMap = useMemo(() => {
    const out: Record<string, ReturnType<typeof getOrderNodeProgress>> = {};
    ALL_ORDER_NODES.forEach((n) => {
      out[n.id] = getOrderNodeProgress(n, state);
    });
    return out;
  }, [state]);

  const knownCount = ALL_ORDER_NODES.filter((n) => {
    const p = progressMap[n.id];
    return p?.isUnmasked || p?.isSneakPeek;
  }).length;
  const eliminatedCount = ALL_ORDER_NODES.filter(
    (n) => progressMap[n.id]?.status === 'defeated'
  ).length;
  const escapedCount = ALL_ORDER_NODES.filter(
    (n) => progressMap[n.id]?.status === 'escaped'
  ).length;

  const selectedNode =
    ALL_ORDER_NODES.find((n) => n.id === selectedId) ?? DARKNESS_GENERAL_NODES[0];
  const selProg = progressMap[selectedNode.id];

  const isNodeDimmed = (node: OrderNodeDef) => {
    const p = progressMap[node.id];
    if (filterMode === 'all') return false;
    if (filterMode === 'known') return !(p?.isUnmasked || p?.isSneakPeek);
    return p?.status !== 'defeated';
  };

  return (
    <div className="h-full min-h-0 flex flex-col gap-2">
      {/* Header Strip */}
      <div className="shrink-0 rounded-lg bg-[#0D1018] border-2 border-[#0B0E14] pixel-panel px-4 py-2 text-white flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 flex-wrap">
          <h2 className="text-sm sm:text-base font-extrabold font-pixel text-fuchsia-300">
            The Order
          </h2>
          <span className="text-[11px] text-slate-400">
            Command Hierarchy
          </span>
        </div>

        <div className="flex items-center gap-3 text-[11px] font-mono-num text-slate-300 flex-wrap">
          <span className="text-amber-300 font-bold">
            Known {knownCount}
          </span>
          <span className="text-slate-700" aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1.5 text-rose-300 font-bold">
            <EliminatedPixelSymbol size={12} />
            <span>Eliminated {eliminatedCount}</span>
          </span>
          <span className="text-slate-700" aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1.5 text-pink-300 font-bold">
            <EscapedPixelSymbol size={12} />
            <span>Escaped {escapedCount}</span>
          </span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="shrink-0 flex items-center justify-between gap-2 flex-wrap">
        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#0E121B] border border-slate-800">
          {(
            [
              { id: 'all', label: 'All Targets' },
              { id: 'known', label: 'Known / Unmasked' },
              { id: 'eliminated', label: 'Eliminated' },
            ] as Array<{ id: OrderFilterMode; label: string }>
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterMode(tab.id)}
              className={`px-2.5 py-1 rounded text-[11px] font-extrabold transition-colors whitespace-nowrap ${
                filterMode === tab.id
                  ? 'bg-fuchsia-500/25 text-fuchsia-200 border border-fuchsia-400/50'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="text-[11px] text-slate-400">
          Only targets crossed in battle or story reveal their identities.
        </div>
      </div>

      {/* Symmetrical Hierarchy Board (6 Left Harbingers | Demon King & 8 Generals Center | 6 Right Harbingers, 3 Chaos Gods Top) */}
      <div className="flex-1 min-h-0 flex flex-col rounded-lg bg-[#080A11] border-2 border-[#0B0E14] pixel-panel overflow-x-auto overflow-y-hidden">
        <div
          className="relative min-w-[820px] flex-1 min-h-[260px] w-full select-none"
          style={{
            background:
              'radial-gradient(circle at 50% 60%, rgba(190,18,60,0.13) 0%, transparent 32%), radial-gradient(circle at 15% 42%, rgba(147,51,234,0.12) 0%, transparent 32%), radial-gradient(circle at 85% 42%, rgba(147,51,234,0.12) 0%, transparent 32%), #07090F',
          }}
        >
          {/* Wing & Center Region Headers */}
          <div className="absolute bottom-2 left-3 z-10 pointer-events-none">
            <span className="text-[9px] font-bold font-pixel text-fuchsia-300/75 uppercase tracking-wider">
              Harbingers · West (6)
            </span>
          </div>
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
            <span className="text-[9px] font-bold font-pixel text-rose-300/75 uppercase tracking-wider">
              Darkness Command · Sovereign & 8 Generals
            </span>
          </div>
          <div className="absolute bottom-2 right-3 z-10 pointer-events-none">
            <span className="text-[9px] font-bold font-pixel text-fuchsia-300/75 uppercase tracking-wider">
              Harbingers · East (6)
            </span>
          </div>

          <svg
            viewBox="0 0 1000 580"
            preserveAspectRatio="none"
            shapeRendering="crispEdges"
            className="absolute inset-0 w-full h-full pointer-events-none pixelated"
          >
            {/* Subtle Left/Center and Center/Right Wing Dividers */}
            <line
              x1="286"
              y1="26"
              x2="286"
              y2="546"
              stroke="rgba(148,163,184,0.14)"
              strokeWidth="2"
              strokeDasharray="6 6"
            />
            <line
              x1="714"
              y1="26"
              x2="714"
              y2="546"
              stroke="rgba(148,163,184,0.14)"
              strokeWidth="2"
              strokeDasharray="6 6"
            />

            {ORDER_EDGES.map((edge, idx) => {
              const a = NODE_COORDS[edge.from];
              const b = NODE_COORDS[edge.to];
              if (!a || !b) return null;

              const fromNode = ALL_ORDER_NODES.find((n) => n.id === edge.from);
              const toNode = ALL_ORDER_NODES.find((n) => n.id === edge.to);
              const isHighlighted = selectedId === edge.from || selectedId === edge.to;

              const dimmed =
                filterMode !== 'all' &&
                fromNode &&
                toNode &&
                isNodeDimmed(fromNode) &&
                isNodeDimmed(toNode);

              const fromKnown =
                progressMap[edge.from]?.isUnmasked || progressMap[edge.from]?.isSneakPeek;
              const toKnown =
                progressMap[edge.to]?.isUnmasked || progressMap[edge.to]?.isSneakPeek;
              const activeKnownLink = fromKnown || toKnown;

              const toEscaped = progressMap[edge.to]?.status === 'escaped';

              const stroke = isHighlighted
                ? '#FBBF24'
                : toEscaped
                ? '#F472B6'
                : !activeKnownLink
                ? 'rgba(100,116,139,0.24)'
                : edge.tone === 'chaos'
                ? 'rgba(192,132,252,0.58)'
                : 'rgba(251,146,60,0.52)';

              const x1 = Math.round(a.x * 10);
              const y1 = Math.round(a.y * 5.8);
              const x2 = Math.round(b.x * 10);
              const y2 = Math.round(b.y * 5.8);

              // Route Chaos God edges along clean lanes so no line passes through node icons
              let points = `${x1},${y1} ${x2},${y2}`;
              if (edge.from === 'god_aetherion') {
                const laneX = b.x < 50 ? 276 : 724;
                points = `${x1},${y1} ${x1},118 ${laneX},118 ${laneX},${y2} ${x2},${y2}`;
              } else if (edge.from === 'god_nyxor') {
                const spineX = 155;
                points = `${x1},${y1} ${x1},122 ${spineX},122 ${spineX},${y2} ${x2},${y2}`;
              } else if (edge.from === 'god_khaos_vorn') {
                const spineX = 845;
                points = `${x1},${y1} ${x1},122 ${spineX},122 ${spineX},${y2} ${x2},${y2}`;
              }

              return (
                <polyline
                  key={`${edge.from}_${edge.to}_${idx}`}
                  fill="none"
                  points={points}
                  stroke={stroke}
                  strokeOpacity={dimmed ? 0.2 : 1}
                  strokeWidth={isHighlighted ? 3 : toEscaped ? 2.5 : 1.75}
                  strokeDasharray={
                    toEscaped ? '6 5' : !activeKnownLink ? '4 6' : undefined
                  }
                />
              );
            })}
          </svg>

          {ALL_ORDER_NODES.map((node) => {
            const coord = NODE_COORDS[node.id];
            if (!coord) return null;
            const prog = progressMap[node.id];
            const isSel = selectedNode.id === node.id;
            const isDef = prog.status === 'defeated';
            const isEsc = prog.status === 'escaped';
            const isSneak = prog.status === 'sneak_peek';
            const isRev = prog.isUnmasked;
            const dimmed = isNodeDimmed(node);

            const ringColor = isSel
              ? '#FBBF24'
              : isDef
              ? '#E11D48'
              : isEsc
              ? '#F472B6'
              : isSneak
              ? '#E879F9'
              : isRev
              ? '#FB923C'
              : '#475569';

            const clipPath =
              coord.shape === 'diamond' ? PIXEL_DIAMOND_CLIP : PIXEL_OCTAGON_CLIP;

            return (
              <div
                key={node.id}
                style={{
                  left: `${coord.x}%`,
                  top: `${coord.y}%`,
                  transform: 'translate(-50%, -50%)',
                }}
                className={`absolute flex flex-col items-center transition-opacity duration-150 ${
                  dimmed ? 'opacity-25' : 'opacity-100'
                }`}
              >
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setSelectedId(node.id)}
                    title={
                      isRev
                        ? node.revealedName
                        : isSneak
                        ? 'Unseen Eye'
                        : 'Veiled'
                    }
                    style={{
                      width: coord.sizePx,
                      height: coord.sizePx,
                      clipPath,
                      backgroundColor: ringColor,
                      padding: '2px',
                      filter: isSel
                        ? 'drop-shadow(0 0 8px rgba(251,191,36,0.7))'
                        : isEsc
                        ? 'drop-shadow(0 0 7px rgba(244,114,182,0.55))'
                        : isSneak
                        ? 'drop-shadow(0 0 8px rgba(232,121,249,0.55))'
                        : 'drop-shadow(2px 3px 0 #04060A)',
                    }}
                    className={`relative flex items-center justify-center transition-transform duration-150 hover:scale-110 ${
                      isSel ? 'scale-110 z-20' : 'z-10'
                    }`}
                  >
                    <div
                      style={{ clipPath }}
                      className="w-full h-full bg-[#0C101B] flex items-center justify-center"
                    >
                      <OccultNodeSigil
                        node={node}
                        status={prog.status}
                        size={coord.sizePx}
                      />
                    </div>
                  </button>

                  {isDef && (
                    <span
                      title="Eliminated"
                      className="absolute -top-1 -right-1 z-30 border border-[#0B0E14] shadow-[1px_1px_0_#000] pointer-events-none"
                    >
                      <EliminatedPixelSymbol size={15} />
                    </span>
                  )}

                  {isEsc && (
                    <span
                      title="Escaped"
                      className="absolute -top-1 -right-1 z-30 border border-[#0B0E14] shadow-[1px_1px_0_#000] pointer-events-none"
                    >
                      <EscapedPixelSymbol size={15} />
                    </span>
                  )}
                </div>

                <span
                  className={`mt-1 text-[9px] sm:text-[10px] font-bold font-pixel leading-none whitespace-nowrap px-1.5 py-0.5 ${
                    isSel
                      ? 'text-amber-300 bg-[#07090F]/95'
                      : isEsc
                      ? 'text-pink-300 bg-[#07090F]/95'
                      : isSneak
                      ? 'text-fuchsia-300 bg-[#07090F]/95'
                      : isDef
                      ? 'text-rose-300 bg-[#07090F]/90 line-through decoration-rose-400/70'
                      : isRev
                      ? 'text-white bg-[#07090F]/90'
                      : 'text-slate-500 bg-[#07090F]/75'
                  }`}
                >
                  {getShortOrderLabel(node, prog.status)}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Order Target Dossier */}
      <div className="shrink-0 rounded-lg bg-[#121723] border-2 border-[#0B0E14] pixel-panel px-3.5 py-2 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <div
            style={{ clipPath: PIXEL_OCTAGON_CLIP }}
            className={`w-12 h-12 flex items-center justify-center shrink-0 p-[2px] ${
              selProg.status === 'defeated'
                ? 'bg-rose-500'
                : selProg.status === 'escaped'
                ? 'bg-pink-400'
                : selProg.status === 'sneak_peek'
                ? 'bg-fuchsia-400'
                : selProg.isUnmasked
                ? 'bg-amber-400'
                : 'bg-slate-600'
            }`}
          >
            <div
              style={{ clipPath: PIXEL_OCTAGON_CLIP }}
              className="w-full h-full bg-[#0A0D15] flex items-center justify-center"
            >
              <OccultNodeSigil
                node={selectedNode}
                status={selProg.status}
                size={44}
              />
            </div>
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-extrabold font-pixel text-white">
                {selProg.isUnmasked
                  ? selectedNode.revealedName
                  : selProg.isSneakPeek
                  ? 'The Unseen Eye'
                  : 'Veiled'}
              </span>
              <span className="text-[11px] text-slate-400">
                {selProg.isUnmasked
                  ? `${selectedNode.title} · ${selectedNode.regionLabel}`
                  : selProg.isSneakPeek
                  ? 'Glimpsed Beyond the Frost'
                  : '???'}
              </span>
              {selProg.status === 'escaped' && (
                <span className="inline-flex items-center gap-1 text-[10px] font-extrabold font-pixel text-pink-300">
                  <EscapedPixelSymbol size={12} />
                  <span>Escaped East</span>
                </span>
              )}
              {selProg.status === 'defeated' && (
                <span className="inline-flex items-center gap-1 text-[10px] font-extrabold font-pixel text-rose-400">
                  <EliminatedPixelSymbol size={12} />
                  <span>Eliminated</span>
                </span>
              )}
              {selProg.status === 'sneak_peek' && (
                <span className="text-[10px] font-extrabold font-pixel text-fuchsia-300">
                  · Veil Stirring
                </span>
              )}
            </div>

            <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">
              {selProg.status === 'escaped' && selectedNode.loreEscaped
                ? selectedNode.loreEscaped
                : selProg.isUnmasked
                ? selectedNode.loreRevealed
                : selProg.isSneakPeek && selectedNode.loreSneakPeek
                ? selectedNode.loreSneakPeek
                : selectedNode.loreMasked}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          {selProg.isUnmasked && selectedNode.mapTargetId && (
            <button
              type="button"
              onClick={() => onShowOnMap(selectedNode)}
              className="pixel-btn px-3 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 border-2 border-[#0B0E14] text-white text-xs font-extrabold font-pixel flex items-center gap-1.5 whitespace-nowrap"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>Show on Map</span>
            </button>
          )}

          {selProg.isUnmasked && selectedNode.playableInCh1 && selectedNode.huntActionKind ? (
            <button
              type="button"
              onClick={() => onHuntOrderNode(selectedNode)}
              className={`pixel-btn px-4 py-2 rounded-lg border-2 border-[#0B0E14] text-xs font-extrabold font-pixel flex items-center gap-1.5 whitespace-nowrap ${
                selProg.status === 'defeated'
                  ? 'bg-rose-400 text-[#0B0E14]'
                  : selProg.status === 'escaped'
                  ? 'bg-pink-400 text-[#0B0E14]'
                  : 'bg-[#B9D86A] text-[#0B0E14]'
              }`}
            >
              <Swords className="w-3.5 h-3.5" />
              <span>
                {selProg.status === 'defeated'
                  ? 'Rematch'
                  : selProg.status === 'escaped'
                  ? 'Track Trail'
                  : 'Challenge'}
              </span>
            </button>
          ) : (
            <div className="px-3 py-2 rounded-lg bg-[#1B2232] border-2 border-slate-700 text-slate-300 text-xs font-bold font-pixel flex items-center gap-1.5 whitespace-nowrap">
              <Lock className="w-3.5 h-3.5 text-slate-400" />
              <span>{selProg.isUnmasked ? 'Beyond Reach' : 'Veiled Target'}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
