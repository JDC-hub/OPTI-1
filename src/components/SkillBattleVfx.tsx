import React, { useEffect, useRef } from 'react';
import { HeroClassId, SkillDef, SkillVfxPattern } from '../types/game';

export interface ActiveSkillVfx {
  id: number;
  color: string;
  element: SkillDef['element'];
  classType: HeroClassId;
  pattern?: SkillVfxPattern;
  hits: number;
  isUltimate: boolean;
  isCrit: boolean;
}

interface SkillBattleVfxProps {
  vfx: ActiveSkillVfx;
  heroAnchor: { x: number; y: number };
  enemyAnchor: { x: number; y: number };
}

const PW = 320;
const PH = 180;

function resolvePattern(vfx: ActiveSkillVfx): SkillVfxPattern {
  if (vfx.pattern) return vfx.pattern;
  if (vfx.isUltimate) return 'nova_cataclysm';
  if (vfx.element === 'Water') return 'glacial_prison';
  if (vfx.element === 'Fire') return 'ember_sweep';
  if (vfx.element === 'Earth') return 'monolith_eruption';
  if (vfx.element === 'Air') return 'tempest_vortex';
  if (vfx.element === 'Light') return 'holy_halo';
  return vfx.classType === 'mage' ? 'meteor_rain' : 'blade_arc';
}

function px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  if (w <= 0 || h <= 0) return;
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function pxDot(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, size = 1) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), size, size);
}

/**
 * Draw crisp flat-perspective or vertical foreshortened pixel ellipse outline
 * with optional thickness for bold 16-bit visibility
 */
function drawPixelEllipse(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string,
  outline?: string,
  thickness = 1
) {
  if (rx <= 0 || ry <= 0) return;
  const steps = Math.max(28, Math.round((rx + ry) * 3.6));
  const off = Math.floor(thickness / 2);
  if (outline) {
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const x = Math.round(cx + Math.cos(a) * rx);
      const y = Math.round(cy + Math.sin(a) * ry);
      px(ctx, x - off - 1, y - off - 1, thickness + 2, thickness + 2, outline);
    }
  }
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const x = Math.round(cx + Math.cos(a) * rx);
    const y = Math.round(cy + Math.sin(a) * ry);
    px(ctx, x - off, y - off, thickness, thickness, color);
  }
}

/**
 * Draw a filled pixel ellipse (for thick pools, shockwaves, explosion cores, storm caps)
 */
function fillPixelEllipse(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string,
  outline?: string
) {
  if (rx < 1 || ry < 1) return;
  const iry = Math.round(ry);
  for (let dy = -iry; dy <= iry; dy++) {
    const ratio = dy / iry;
    const span = Math.round(rx * Math.sqrt(Math.max(0, 1 - ratio * ratio)));
    if (span <= 0) continue;
    if (outline) {
      px(ctx, cx - span - 1, cy + dy - 1, span * 2 + 2, 3, outline);
    }
    px(ctx, cx - span, cy + dy, span * 2, 1, color);
  }
}

/**
 * Crisp integer Bresenham line plotter with adjustable thickness
 */
function drawPixelLine(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  color: string,
  outline?: string,
  thickness = 1
) {
  let ix0 = Math.round(x0);
  let iy0 = Math.round(y0);
  const ix1 = Math.round(x1);
  const iy1 = Math.round(y1);
  const dx = Math.abs(ix1 - ix0);
  const dy = Math.abs(iy1 - iy0);
  const sx = ix0 < ix1 ? 1 : -1;
  const sy = iy0 < iy1 ? 1 : -1;
  let err = dx - dy;
  const off = Math.floor(thickness / 2);

  while (true) {
    if (outline) {
      px(ctx, ix0 - off - 1, iy0 - off - 1, thickness + 2, thickness + 2, outline);
    }
    px(ctx, ix0 - off, iy0 - off, thickness, thickness, color);
    if (ix0 === ix1 && iy0 === iy1) break;
    const e2 = 2 * err;
    if (e2 > -dy) {
      err -= dy;
      ix0 += sx;
    }
    if (e2 < dx) {
      err += dx;
      iy0 += sy;
    }
  }
}

/**
 * Draw an inscribed rotating polygon on a vertical foreshortened ellipse (ry > rx)
 */
function drawVerticalPolygon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  sides: number,
  angleOffset: number,
  color: string,
  outline?: string,
  thickness = 1
) {
  const pts: Array<[number, number]> = [];
  for (let i = 0; i < sides; i++) {
    const a = angleOffset + (i / sides) * Math.PI * 2;
    pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
  }
  for (let i = 0; i < sides; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[(i + 1) % sides];
    drawPixelLine(ctx, x0, y0, x1, y1, color, outline, thickness);
  }
}

/**
 * Draw a bold, thick curved, razor-tapered pixel sword/magic slash arc across progress [0..1]
 */
function drawCurvedSlashArc(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  startAngle: number,
  endAngle: number,
  sweepHead: number,
  sweepTail: number,
  color: string,
  flipY = false,
  bellyScale = 1
) {
  const segs = 44;
  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    if (u < sweepTail || u > sweepHead) continue;
    const a = startAngle + (endAngle - startAngle) * u;
    const rel = (u - sweepTail) / Math.max(0.05, sweepHead - sweepTail);
    const baseT = rel > 0.88 ? 2 : rel > 0.65 ? 5 : rel > 0.35 ? 4 : rel > 0.15 ? 3 : 2;
    const thickness = Math.max(1, Math.round(baseT * bellyScale));
    const sx = cx + Math.cos(a) * radius;
    const sy = cy + (flipY ? -1 : 1) * Math.sin(a) * (radius * 0.76);
    const off = Math.floor(thickness / 2);

    // Crisp 1px dark silhouette around blade
    px(ctx, sx - off - 1, sy - off - 1, thickness + 2, thickness + 2, '#0B0E14');
    // Main colored edge
    px(ctx, sx - off, sy - off, thickness, thickness, color);
    // White hot inner cutting core
    if (rel > 0.35 && thickness >= 3) {
      const core = Math.max(1, thickness - 2);
      const coff = Math.floor(core / 2);
      px(ctx, sx - coff, sy - coff, core, core, '#FFFFFF');
    }
  }
}

/**
 * Draw a crisp 4-point pixel sparkle star
 */
function drawPixelStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  arm: number,
  color: string,
  thick = 1
) {
  const off = Math.floor(thick / 2);
  px(ctx, cx - arm - 1, cy - off - 1, arm * 2 + 3, thick + 2, '#0B0E14');
  px(ctx, cx - off - 1, cy - arm - 1, thick + 2, arm * 2 + 3, '#0B0E14');
  px(ctx, cx - arm, cy - off, arm * 2 + 1, thick, color);
  px(ctx, cx - off, cy - arm, thick, arm * 2 + 1, color);
  px(ctx, cx - off, cy - off, thick, thick, '#FFFFFF');
}

/**
 * Draw a chunky outlined tapered spire (ice crystal, earth monolith, flame tongue)
 */
function drawTaperedSpire(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  halfW: number,
  height: number,
  color: string,
  highlight: string,
  shadow?: string
) {
  if (height <= 2) return;
  for (let row = 0; row < height; row++) {
    const frac = 1 - row / height;
    const w = Math.max(1, Math.round(halfW * 2 * frac));
    const x = Math.round(cx - w / 2);
    const y = Math.round(baseY - row);
    px(ctx, x - 1, y, w + 2, 1, '#0B0E14');
    px(ctx, x, y, w, 1, color);
    if (w >= 4) {
      px(ctx, x, y, Math.max(1, Math.floor(w * 0.3)), 1, highlight);
      if (shadow) {
        px(ctx, x + w - Math.max(1, Math.floor(w * 0.3)), y, Math.max(1, Math.floor(w * 0.3)), 1, shadow);
      }
    } else if (w >= 2) {
      pxDot(ctx, x, y, highlight, 1);
    }
  }
}

/**
 * Animated 60fps 16-bit Pixel-Art Battle Skill VFX Canvas
 */
export const SkillBattleVfx: React.FC<SkillBattleVfxProps> = ({
  vfx,
  heroAnchor,
  enemyAnchor,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const totalMs = vfx.isUltimate ? 700 : 520;
    const startTs = performance.now();
    const pattern = resolvePattern(vfx);
    const c = vfx.color;

    const hx = (heroAnchor.x / 100) * PW;
    const hy = (heroAnchor.y / 100) * PH;
    const ex = (enemyAnchor.x / 100) * PW;
    const ey = (enemyAnchor.y / 100) * PH;

    let rafId = 0;

    const render = (now: number) => {
      const elapsed = now - startTs;
      const p = Math.min(1, elapsed / totalMs);
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, PW, PH);

      const fp = Math.floor(p * 18) / 18;

      // 0. Ultimate Dramatic Pixel Screen Tint
      if (vfx.isUltimate && p < 0.76) {
        const env = p < 0.18 ? p / 0.18 : Math.max(0, 1 - (p - 0.18) / 0.58);
        ctx.fillStyle = `rgba(6, 8, 16, ${0.52 * env})`;
        ctx.fillRect(0, 0, PW, PH);
      }

      // Vertical casting circle floating cleanly in front of hero, facing the enemy on the right
      const castX = hx + (vfx.isUltimate ? 20 : 15);
      const castY = hy - (vfx.isUltimate ? 20 : 16);

      // 1. CASTER PHASE: Vertical Foreshortened Enemy-Facing Pixel Magic Circle
      const castDuration = vfx.isUltimate ? 0.78 : 0.56;
      if (p < castDuration) {
        const openT = Math.min(1, p / 0.16);
        const fadeOut = p > castDuration - 0.14 ? (castDuration - p) / 0.14 : 1;
        const scale = openT * (0.86 + 0.14 * fadeOut);
        const spin = fp * Math.PI * (vfx.isUltimate ? 3.2 : 2.4);

        if (vfx.isUltimate) {
          // === MASSIVE MULTI-RING ULTIMATE VERTICAL MAGIC ARRAY ("OA") ===
          const ry1 = Math.max(4, Math.round(44 * scale));
          const rx1 = Math.max(2, Math.round(17 * scale));
          const ry2 = Math.max(3, Math.round(32 * scale));
          const rx2 = Math.max(2, Math.round(12 * scale));
          const ry3 = Math.max(2, Math.round(19 * scale));
          const rx3 = Math.max(1, Math.round(7 * scale));

          // Thick Outer Celestial Ring + Radiant Trim
          drawPixelEllipse(ctx, castX, castY, rx1, ry1, c, '#0B0E14', 2);
          drawPixelEllipse(ctx, castX, castY, rx1 - 2, ry1 - 2, '#FEF08A', undefined, 1);

          // 8 Rotating Crest Teeth Along Perimeter
          for (let tooth = 0; tooth < 8; tooth++) {
            const ta = spin + (tooth / 8) * Math.PI * 2;
            const tx = castX + Math.cos(ta) * (rx1 + 2);
            const ty = castY + Math.sin(ta) * (ry1 + 2);
            px(ctx, tx - 2, ty - 2, 4, 4, '#0B0E14');
            px(ctx, tx - 1, ty - 1, 2, 2, tooth % 2 === 0 ? '#FFFFFF' : '#FEF08A');
          }

          // Middle Sacred Hexagram Star (Dual Counter-Rotating Triangles)
          drawPixelEllipse(ctx, castX, castY, rx2, ry2, '#FFFFFF', '#0B0E14', 1);
          drawVerticalPolygon(ctx, castX, castY, rx2, ry2, 3, spin, c, '#0B0E14', 2);
          drawVerticalPolygon(ctx, castX, castY, rx2, ry2, 3, spin + Math.PI, '#FEF08A', undefined, 1);

          // Inner Core Sigil + Crosshair Star
          drawPixelEllipse(ctx, castX, castY, rx3, ry3, c, '#0B0E14', 2);
          drawVerticalPolygon(ctx, castX, castY, rx3, ry3, 4, -spin * 1.4, '#FFFFFF', undefined, 1);
          drawPixelStar(ctx, castX, castY, Math.round(5 + 5 * openT), '#FEF08A', 2);

          // Dual Vertical Satellite Sub-Circles
          const satPositions = [
            [castX - 13, castY - 30],
            [castX - 13, castY + 26],
          ];
          satPositions.forEach(([sx, sy], idx) => {
            const srx = Math.max(1, Math.round(5 * scale));
            const sry = Math.max(2, Math.round(12 * scale));
            drawPixelEllipse(ctx, sx, sy, srx, sry, idx === 0 ? '#FEF08A' : c, '#0B0E14', 2);
            drawVerticalPolygon(ctx, sx, sy, srx, sry, 4, -spin * 2 + idx, '#FFFFFF', undefined, 1);
          });

          // Forward Accelerator Gate Rings Expanding Toward Enemy
          if (p > 0.14) {
            for (let g = 0; g < 2; g++) {
              const gX = castX + 16 + g * 18;
              const gScale = Math.min(1, (p - 0.14) * 3.2);
              const grx = Math.max(1, Math.round((8.5 - g * 2) * gScale));
              const gry = Math.max(2, Math.round((21 - g * 5) * gScale));
              drawPixelEllipse(ctx, gX, castY, grx, gry, g === 0 ? '#FFFFFF' : c, '#0B0E14', 2);
            }
          }

          // Rising Arcane Sparks
          for (let m = 0; m < 12; m++) {
            const mx = castX - 20 + ((m * 11) % 40);
            const my = castY + 36 - ((fp * 56 + m * 9) % 72);
            pxDot(ctx, mx, my, m % 2 === 0 ? '#FEF08A' : '#FFFFFF', m % 3 === 0 ? 2 : 1);
          }
        } else {
          // === STANDARD SKILL THICK VERTICAL ENEMY-FACING CASTING CIRCLE ===
          const ry = Math.max(3, Math.round(22 * scale));
          const rx = Math.max(2, Math.round(9 * scale));
          drawPixelEllipse(ctx, castX, castY, rx, ry, c, '#0B0E14', 2);
          drawPixelEllipse(ctx, castX, castY, rx * 0.65, ry * 0.65, '#FFFFFF', undefined, 1);
          drawVerticalPolygon(ctx, castX, castY, rx * 0.85, ry * 0.85, 4, spin, '#FEF08A', '#0B0E14', 1);

          for (let orb = 0; orb < 4; orb++) {
            const ang = spin + (orb * Math.PI) / 2;
            const ox = castX + Math.cos(ang) * rx;
            const oy = castY + Math.sin(ang) * ry;
            px(ctx, ox - 2, oy - 2, 4, 4, '#0B0E14');
            px(ctx, ox - 1, oy - 1, 2, 2, orb % 2 === 0 ? '#FFFFFF' : '#FEF08A');
          }

          for (let m = 0; m < 6; m++) {
            const mx = castX - 10 + ((m * 7) % 21);
            const my = castY + 18 - ((fp * 32 + m * 6) % 36);
            pxDot(ctx, mx, my, m % 2 === 0 ? c : '#FFFFFF', 2);
          }
        }
      }

      // 2. PROJECTILE / BEAM LAUNCH FROM VERTICAL CIRCLE FACE TO ENEMY
      if (p >= 0.12 && p <= (vfx.isUltimate ? 0.58 : 0.44)) {
        const travelEnd = vfx.isUltimate ? 0.40 : 0.30;
        const travel = Math.max(0, Math.min(1, (p - 0.12) / travelEnd));
        const launchX = castX + 4;
        const launchY = castY;
        const targetY = ey - 10;

        if (vfx.isUltimate) {
          // Massive Full-Blast Pixel Beam Fired Straight Through Vertical Ult Mandala
          const beamTipX = launchX + (ex - launchX) * Math.min(1, travel * 1.35);
          const beamH = p > 0.42 ? Math.max(4, Math.round(16 * (1 - (p - 0.42) / 0.16))) : 16;
          const beamMidY = launchY + (targetY - launchY) * 0.5;
          px(ctx, launchX, beamMidY - beamH / 2 - 2, beamTipX - launchX, beamH + 4, '#0B0E14');
          px(ctx, launchX, beamMidY - beamH / 2, beamTipX - launchX, beamH, c);
          px(ctx, launchX, beamMidY - Math.max(2, beamH / 3), beamTipX - launchX, Math.max(4, (beamH * 2) / 3), '#FEF08A');
          px(ctx, launchX, beamMidY - Math.max(1, beamH / 6), beamTipX - launchX, Math.max(2, beamH / 3), '#FFFFFF');
          for (let r = 0; r < 8; r++) {
            const rxPos = launchX + ((beamTipX - launchX) * r) / 7;
            const wave = Math.sin(fp * 18 + r) * 9;
            px(ctx, rxPos - 1, beamMidY + wave - 1, 3, 3, '#FEF08A');
          }
        } else if (pattern === 'blade_arc' || pattern === 'shadow_blink') {
          for (let s = 0; s < 3; s++) {
            const sy = launchY - 9 + s * 7;
            const len = 20 + (s % 2) * 10;
            const sx = launchX + (ex - launchX - 16) * travel;
            px(ctx, sx - 1, sy - 1, len + 2, 4, '#0B0E14');
            px(ctx, sx, sy, len, 2, s === 1 ? '#FFFFFF' : c);
          }
        } else {
          // Chunky Elemental Bolt / Gale Sphere Launched Through Vertical Circle
          const pxX = launchX + (ex - launchX) * travel;
          const arcLift = Math.sin(travel * Math.PI) * (pattern === 'meteor_rain' ? 24 : 7);
          const pxY = launchY + (targetY - launchY) * travel - arcLift;

          for (let tr = 1; tr <= 6; tr++) {
            const tBack = Math.max(0, travel - tr * 0.035);
            const tx = launchX + (ex - launchX) * tBack;
            const ty =
              launchY + (targetY - launchY) * tBack - Math.sin(tBack * Math.PI) * 7;
            const sz = tr < 3 ? 4 : tr < 5 ? 3 : 2;
            px(ctx, tx - 1, ty - 1, sz, sz, tr % 2 === 0 ? c : '#FEF08A');
          }
          px(ctx, pxX - 5, pxY - 5, 10, 10, '#0B0E14');
          px(ctx, pxX - 4, pxY - 4, 8, 8, c);
          px(ctx, pxX - 2, pxY - 2, 4, 4, '#FFFFFF');
        }
      }

      // 3. TARGET IMPACT PHASE: Bold, Thick, High-Contrast 16-Bit Elemental Manifestations
      if (p >= 0.22) {
        const ip = Math.max(0, Math.min(1, (p - 0.22) / 0.78));
        const ifp = Math.floor(ip * 14) / 14;

        if (pattern === 'tempest_vortex') {
          // === THICK ROARING CYCLONE / TORNADO FUNNEL (Gale Flurry / Tempest Vortex) ===
          const env = ip < 0.75 ? Math.min(1, ip / 0.22) : Math.max(0, (1 - ip) / 0.25);
          const baseY = ey + 13;
          const funnelH = Math.round(58 * env);

          // Ground swirling dust ring (thick filled disk + crisp ring)
          fillPixelEllipse(ctx, ex, baseY, 24 * env, 6 * env, '#065F46', '#0B0E14');
          drawPixelEllipse(ctx, ex, baseY, 26 * env, 7 * env, '#6EE7B7', undefined, 2);

          // Stacked swirling tapered tornado body bands (thick horizontal wind ribbons)
          const layers = 11;
          for (let l = 0; l < layers; l++) {
            const frac = l / (layers - 1); // 0 bottom -> 1 top
            const ly = baseY - frac * funnelH;
            const sway = Math.round(Math.sin(ifp * Math.PI * 5 + l * 0.9) * (3 + frac * 5));
            const rxBand = Math.max(4, Math.round((7 + frac * 22) * env));
            const bandH = 5;

            // Outer dark wind silhouette
            px(ctx, ex + sway - rxBand - 1, ly - bandH / 2 - 1, rxBand * 2 + 2, bandH + 2, '#0B0E14');
            // Deep emerald/teal shadow mass
            px(ctx, ex + sway - rxBand, ly - bandH / 2, rxBand * 2, bandH, l % 2 === 0 ? '#059669' : c);
            // Bright spinning highlight wind streak moving left/right across the funnel
            const streakW = Math.max(4, Math.round(rxBand * 0.9));
            const streakShift = Math.round(Math.cos(ifp * Math.PI * 6 + l * 1.3) * (rxBand * 0.45));
            px(ctx, ex + sway + streakShift - streakW / 2, ly - 1, streakW, 3, '#A7F3D0');
            px(ctx, ex + sway + streakShift - streakW / 3, ly, Math.max(2, streakW * 0.6), 1, '#FFFFFF');
          }

          // Top Storm Cloud Cap
          if (funnelH > 12) {
            fillPixelEllipse(ctx, ex, baseY - funnelH, 26 * env, 6 * env, c, '#0B0E14');
            fillPixelEllipse(ctx, ex - 2, baseY - funnelH - 1, 18 * env, 3 * env, '#A7F3D0');
          }

          // Razor-thick spinning wind slash crescents tearing across the target
          const slashPhase = (ifp * 1.8) % 1;
          drawCurvedSlashArc(
            ctx,
            ex,
            ey - 8,
            24,
            -Math.PI * 0.8,
            Math.PI * 0.15,
            Math.min(1, slashPhase * 1.4),
            Math.max(0, slashPhase - 0.35),
            '#A7F3D0',
            false,
            1.1
          );
          drawCurvedSlashArc(
            ctx,
            ex + 2,
            ey - 2,
            22,
            -Math.PI * 0.15,
            Math.PI * 0.85,
            Math.min(1, (slashPhase + 0.3) % 1),
            0,
            '#FFFFFF',
            true,
            0.95
          );

          // Flying pixel wind leaves & gale shards
          for (let w = 0; w < 8; w++) {
            const ang = ifp * Math.PI * 5 + w * 0.85;
            const rad = 10 + ((w * 4) % 20);
            const wx = ex + Math.cos(ang) * rad;
            const wy = baseY - ((ifp * 55 + w * 7) % 56);
            px(ctx, wx - 2, wy - 1, 4, 2, '#0B0E14');
            px(ctx, wx - 1, wy, 3, 1, w % 2 === 0 ? '#FFFFFF' : '#6EE7B7');
          }
        } else if (pattern === 'blade_arc' || pattern === 'shadow_blink') {
          // === BOLD 5-7PX THICK TAPERED SWORD/SHADOW CRESCENT SLASHES ===
          const head = Math.min(1, ifp * 1.7);
          const tail = Math.max(0, ifp - 0.34);
          drawCurvedSlashArc(
            ctx,
            ex - 2,
            ey - 6,
            vfx.isUltimate ? 32 : 26,
            -Math.PI * 0.82,
            Math.PI * 0.28,
            head,
            tail,
            c,
            false,
            1.35
          );
          if (vfx.hits >= 2 || pattern === 'shadow_blink' || vfx.isUltimate) {
            const head2 = Math.min(1, Math.max(0, (ifp - 0.12) * 1.8));
            const tail2 = Math.max(0, ifp - 0.44);
            drawCurvedSlashArc(
              ctx,
              ex + 2,
              ey - 4,
              vfx.isUltimate ? 30 : 24,
              -Math.PI * 0.22,
              Math.PI * 0.85,
              head2,
              tail2,
              '#FEF08A',
              true,
              1.25
            );
          }
          if (pattern === 'shadow_blink' && ifp > 0.24) {
            const head3 = Math.min(1, Math.max(0, (ifp - 0.24) * 2.0));
            const tail3 = Math.max(0, ifp - 0.56);
            drawCurvedSlashArc(
              ctx,
              ex,
              ey - 8,
              22,
              -Math.PI * 0.65,
              Math.PI * 0.45,
              head3,
              tail3,
              c,
              false,
              1.2
            );
          }
          drawPixelEllipse(ctx, ex, ey + 11, 20 * (1 - ip * 0.3), 5, c, '#0B0E14', 2);
        } else if (pattern === 'ember_sweep') {
          // === ROARING MULTI-TONGUE FLAME PILLAR & CLEAVE SWEEP ===
          const env = ip < 0.72 ? Math.min(1, ip / 0.2) : Math.max(0, (1 - ip) / 0.28);
          fillPixelEllipse(ctx, ex, ey + 12, 24 * env, 6 * env, '#7C2D12', '#0B0E14');
          drawPixelEllipse(ctx, ex, ey + 12, 26 * env, 7 * env, c, undefined, 2);

          // Sweeping fire slash across impact
          drawCurvedSlashArc(
            ctx,
            ex - 2,
            ey - 4,
            24,
            -Math.PI * 0.75,
            Math.PI * 0.25,
            Math.min(1, ifp * 1.8),
            Math.max(0, ifp - 0.4),
            c,
            false,
            1.2
          );

          // 3 thick layered blazing flame spires rising over enemy
          const flames = [
            { ox: -11, hw: 7, h: 32, ph: 0 },
            { ox: 0, hw: 9, h: 46, ph: 1.5 },
            { ox: 12, hw: 7, h: 34, ph: 3.1 },
          ];
          flames.forEach((f) => {
            const flicker = Math.round(Math.sin(ifp * 18 + f.ph) * 4);
            drawTaperedSpire(
              ctx,
              ex + f.ox,
              ey + 11,
              f.hw,
              Math.max(6, Math.round((f.h + flicker) * env)),
              c,
              '#FDE047',
              '#9A3412'
            );
            drawTaperedSpire(
              ctx,
              ex + f.ox,
              ey + 10,
              Math.max(2, f.hw - 4),
              Math.max(4, Math.round((f.h * 0.55) * env)),
              '#FEF08A',
              '#FFFFFF'
            );
          });
        } else if (pattern === 'meteor_rain') {
          // === MASSIVE CRAGGY METEORS & THICK FIREBALL PLUMES ===
          const meteors = [
            { ox: -18, delay: 0.0 },
            { ox: 2, delay: 0.14 },
            { ox: 20, delay: 0.26 },
          ];
          meteors.forEach((m) => {
            const mp = Math.max(0, Math.min(1, (ip - m.delay) / 0.56));
            if (mp > 0 && mp < 0.72) {
              const frac = mp / 0.72;
              const mx = ex + m.ox - 28 * (1 - frac);
              const my = ey - 54 * (1 - frac);
              // Thick fiery tail
              for (let k = 1; k <= 6; k++) {
                const sz = Math.max(2, 9 - k);
                px(ctx, mx - k * 4 - 1, my - k * 6 - 1, sz + 2, sz + 2, '#0B0E14');
                px(ctx, mx - k * 4, my - k * 6, sz, sz, k % 2 === 0 ? '#F97316' : c);
              }
              // Chunky craggy meteor head
              px(ctx, mx - 6, my - 6, 12, 12, '#0B0E14');
              px(ctx, mx - 5, my - 5, 10, 10, '#78350F');
              px(ctx, mx - 4, my - 4, 8, 8, c);
              px(ctx, mx - 2, my - 2, 4, 4, '#FEF08A');
            } else if (mp >= 0.72) {
              const bp = (mp - 0.72) / 0.28;
              const rad = 10 + bp * 16;
              fillPixelEllipse(ctx, ex + m.ox, ey + 9, rad, rad * 0.45, c, '#0B0E14');
              fillPixelEllipse(ctx, ex + m.ox, ey + 8, rad * 0.65, rad * 0.28, '#FEF08A');
              drawPixelEllipse(ctx, ex + m.ox, ey + 10, rad + 4, (rad + 4) * 0.38, '#FFFFFF', undefined, 2);
            }
          });
        } else if (pattern === 'glacial_prison') {
          // === THICK FACETED ICE CAGE SPIRES & FROST SHARDS ===
          const hScale = ip < 0.6 ? Math.min(1, ip / 0.3) : Math.max(0.18, 1 - (ip - 0.6) * 2.0);
          fillPixelEllipse(ctx, ex, ey + 11, 27 * hScale, 7 * hScale, '#0284C7', '#0B0E14');
          drawPixelEllipse(ctx, ex, ey + 11, 28 * hScale, 7 * hScale, '#E0F2FE', undefined, 2);

          // Five bold glacier crystal spires forming an ice prison
          drawTaperedSpire(ctx, ex - 18, ey + 11, 6, Math.round(28 * hScale), '#0EA5E9', '#E0F2FE', '#0369A1');
          drawTaperedSpire(ctx, ex + 18, ey + 11, 6, Math.round(30 * hScale), '#0EA5E9', '#E0F2FE', '#0369A1');
          drawTaperedSpire(ctx, ex - 8, ey + 12, 7, Math.round(38 * hScale), c, '#FFFFFF', '#0284C7');
          drawTaperedSpire(ctx, ex + 8, ey + 12, 7, Math.round(36 * hScale), c, '#FFFFFF', '#0284C7');
          drawTaperedSpire(ctx, ex, ey + 13, 8, Math.round(46 * hScale), '#7DD3FC', '#FFFFFF', '#0284C7');

          // Horizontal frost seal band locking around crystals
          if (hScale > 0.4) {
            px(ctx, ex - 21, ey - 10, 42, 4, '#0B0E14');
            px(ctx, ex - 20, ey - 9, 40, 2, '#E0F2FE');
          }
        } else if (pattern === 'monolith_eruption') {
          // === MASSIVE JAGGED STONE/GOLD MONOLITH PILLARS & SHOCKWAVE ===
          const hScale = ip < 0.58 ? Math.min(1, ip / 0.25) : Math.max(0.15, 1 - (ip - 0.58) * 2.0);
          fillPixelEllipse(ctx, ex, ey + 12, 28 * hScale, 8 * hScale, '#451A03', '#0B0E14');
          drawPixelEllipse(ctx, ex, ey + 12, 30 * hScale, 8 * hScale, '#FDE047', undefined, 2);

          drawTaperedSpire(ctx, ex - 16, ey + 12, 7, Math.round(28 * hScale), '#78350F', c, '#451A03');
          drawTaperedSpire(ctx, ex + 16, ey + 12, 7, Math.round(30 * hScale), '#78350F', c, '#451A03');
          drawTaperedSpire(ctx, ex, ey + 13, 9, Math.round(44 * hScale), c, '#FEF08A', '#78350F');

          // Flying chunky stone boulders
          for (let b = 0; b < 5; b++) {
            const bx = ex - 22 + b * 11;
            const by = ey + 4 - Math.sin(ip * Math.PI) * (20 + (b % 3) * 8);
            px(ctx, bx - 3, by - 3, 6, 6, '#0B0E14');
            px(ctx, bx - 2, by - 2, 4, 4, b % 2 === 0 ? c : '#92400E');
            pxDot(ctx, bx - 1, by - 1, '#FEF08A', 2);
          }
        } else if (pattern === 'holy_halo') {
          // === THICK CELESTIAL PILLAR & HALO CROWN ===
          const env = ip < 0.72 ? Math.min(1, ip / 0.2) : Math.max(0, (1 - ip) / 0.28);
          if (env > 0.05) {
            drawPixelEllipse(ctx, ex, ey - 32, 22, 6, '#FEF08A', '#0B0E14', 2);
            drawPixelEllipse(ctx, ex, ey - 32, 14, 3, '#FFFFFF', undefined, 1);

            const beamW = Math.max(4, Math.round(22 * env));
            px(ctx, ex - beamW / 2 - 2, ey - 30, beamW + 4, 44, '#0B0E14');
            px(ctx, ex - beamW / 2, ey - 30, beamW, 44, c);
            px(ctx, ex - beamW / 3, ey - 30, Math.max(2, (beamW * 2) / 3), 44, '#FEF08A');
            px(ctx, ex - beamW / 6, ey - 30, Math.max(2, beamW / 3), 44, '#FFFFFF');

            fillPixelEllipse(ctx, ex, ey + 12, 26 * env, 7 * env, c, '#0B0E14');
            drawPixelEllipse(ctx, ex, ey + 12, 28 * env, 8 * env, '#FFFFFF', undefined, 2);
          }
        } else if (pattern === 'chain_bind') {
          // === THICK FORGED INTERLOCKING IRON CHAINS X-LOCK ===
          const snap = Math.min(1, ip * 2.2);
          const corners = [
            [-28, -26],
            [28, -26],
            [-28, 20],
            [28, 20],
          ];
          corners.forEach(([dx, dy]) => {
            for (let link = 0; link < 6; link++) {
              const t = (link / 5) * snap;
              const lx = ex + dx * (1 - t);
              const ly = ey - 4 + dy * (1 - t);
              px(ctx, lx - 3, ly - 3, 6, 6, '#0B0E14');
              px(ctx, lx - 2, ly - 2, 4, 4, link % 2 === 0 ? '#CBD5E1' : c);
              pxDot(ctx, lx - 1, ly - 1, '#FFFFFF', 1);
            }
          });
          if (snap > 0.65) {
            px(ctx, ex - 7, ey - 11, 14, 14, '#0B0E14');
            px(ctx, ex - 6, ey - 10, 12, 12, c);
            px(ctx, ex - 3, ey - 7, 6, 6, '#FEF08A');
            drawPixelStar(ctx, ex, ey - 4, 9, '#FFFFFF', 1);
          }
        } else if (pattern === 'venom_burst') {
          // === THICK BUBBLING TOXIC GEYSER & ACID SLUDGE SPLASH ===
          const rad = 10 + ip * 20;
          fillPixelEllipse(ctx, ex, ey + 11, rad, rad * 0.38, '#365314', '#0B0E14');
          drawPixelEllipse(ctx, ex, ey + 11, rad + 2, rad * 0.4, c, undefined, 2);

          drawTaperedSpire(ctx, ex - 10, ey + 11, 6, Math.round(24 * Math.sin(ip * Math.PI)), c, '#ECFCCB');
          drawTaperedSpire(ctx, ex, ey + 12, 8, Math.round(34 * Math.sin(ip * Math.PI)), '#65A30D', '#ECFCCB');
          drawTaperedSpire(ctx, ex + 10, ey + 11, 6, Math.round(22 * Math.sin(ip * Math.PI)), c, '#ECFCCB');

          for (let d = 0; d < 8; d++) {
            const ang = (d / 8) * Math.PI * 2;
            const dx = ex + Math.cos(ang) * (rad * 0.9);
            const dy = ey + 4 - Math.sin(ip * Math.PI) * (18 + (d % 3) * 6) + Math.sin(ang) * 4;
            px(ctx, dx - 3, dy - 3, 6, 6, '#0B0E14');
            px(ctx, dx - 2, dy - 2, 4, 4, d % 2 === 0 ? '#ECFCCB' : c);
          }
        } else {
          // === MASSIVE MULTI-LAYERED ULTIMATE CATACLYSM EXPLOSION ("OA") ===
          const r1 = 10 + ip * 36;
          const beamFade = ip < 0.65 ? 1 : Math.max(0, (1 - ip) / 0.35);

          // Sky-to-ground Judgement Pillar on Target
          if (beamFade > 0.08) {
            const pW = Math.max(6, Math.round(28 * beamFade));
            px(ctx, ex - pW / 2 - 2, 0, pW + 4, ey + 14, '#0B0E14');
            px(ctx, ex - pW / 2, 0, pW, ey + 14, c);
            px(ctx, ex - pW / 3, 0, Math.max(4, (pW * 2) / 3), ey + 14, '#FEF08A');
            px(ctx, ex - pW / 6, 0, Math.max(2, pW / 3), ey + 14, '#FFFFFF');
          }

          // Colossal Ground Explosion Dome + Triple Shockwave Ring
          fillPixelEllipse(ctx, ex, ey + 10, r1, r1 * 0.44, c, '#0B0E14');
          fillPixelEllipse(ctx, ex, ey + 9, r1 * 0.68, r1 * 0.3, '#FEF08A');
          fillPixelEllipse(ctx, ex, ey + 8, r1 * 0.36, r1 * 0.16, '#FFFFFF');
          drawPixelEllipse(ctx, ex, ey + 10, r1 + 6, (r1 + 6) * 0.42, '#FFFFFF', '#0B0E14', 2);

          // Towering 8-point Cataclysm Starburst
          const starArm = Math.round(10 + Math.sin(ip * Math.PI) * 24);
          drawPixelStar(ctx, ex, ey - 8, starArm, '#FEF08A', 3);
          drawPixelLine(ctx, ex - starArm * 0.7, ey - 8 - starArm * 0.7, ex + starArm * 0.7, ey - 8 + starArm * 0.7, '#FFFFFF', '#0B0E14', 2);
          drawPixelLine(ctx, ex + starArm * 0.7, ey - 8 - starArm * 0.7, ex - starArm * 0.7, ey - 8 + starArm * 0.7, '#FFFFFF', '#0B0E14', 2);
        }

        // Dynamic Radiating Impact Sparks on All Patterns
        for (let sp = 0; sp < (vfx.isUltimate ? 12 : 7); sp++) {
          const ang = sp * 1.15 + ifp * 2.2;
          const dist = 8 + ifp * (vfx.isUltimate ? 34 : 24);
          const sx = ex + Math.cos(ang) * dist;
          const sy = ey - 4 + Math.sin(ang) * (dist * 0.72);
          if (sp % 3 === 0) {
            drawPixelStar(ctx, sx, sy, 3, sp % 2 === 0 ? '#FFFFFF' : '#FEF08A', 1);
          } else {
            px(ctx, sx - 2, sy - 2, 4, 4, '#0B0E14');
            px(ctx, sx - 1, sy - 1, 2, 2, sp % 2 === 0 ? c : '#FFFFFF');
          }
        }
      }

      if (p < 1) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [vfx.id, vfx.color, vfx.element, vfx.classType, vfx.pattern, vfx.hits, vfx.isUltimate, heroAnchor.x, heroAnchor.y, enemyAnchor.x, enemyAnchor.y]);

  return (
    <canvas
      ref={canvasRef}
      width={PW}
      height={PH}
      className="absolute inset-0 w-full h-full pointer-events-none z-25 pixelated"
      style={{ imageRendering: 'pixelated' }}
    />
  );
};

/**
 * Bold 32x32 16-bit Curved Crescent Pixel Slash for Basic Attacks & Enemy Hits
 */
export const PixelSlashArc: React.FC<{
  color: string;
  size?: number;
  mirror?: boolean;
}> = ({ color, size = 78, mirror = false }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    shapeRendering="crispEdges"
    className="pixelated animate-slash pointer-events-none"
    style={mirror ? { transform: 'scaleX(-1)' } : undefined}
  >
    {/* Dark 16-bit Silhouette Along Thick Tapered Curved Crescent */}
    <rect x="24" y="2" width="5" height="4" fill="#0B0E14" />
    <rect x="19" y="4" width="7" height="5" fill="#0B0E14" />
    <rect x="14" y="7" width="8" height="6" fill="#0B0E14" />
    <rect x="9" y="11" width="9" height="7" fill="#0B0E14" />
    <rect x="5" y="16" width="9" height="7" fill="#0B0E14" />
    <rect x="3" y="22" width="7" height="5" fill="#0B0E14" />
    <rect x="2" y="26" width="4" height="4" fill="#0B0E14" />

    {/* Outer Elemental Blade Glow (Thick Tapered Body) */}
    <rect x="25" y="3" width="3" height="2" fill={color} />
    <rect x="20" y="5" width="5" height="3" fill={color} />
    <rect x="15" y="8" width="6" height="4" fill={color} />
    <rect x="10" y="12" width="7" height="5" fill={color} />
    <rect x="6" y="17" width="7" height="5" fill={color} />
    <rect x="4" y="23" width="5" height="3" fill={color} />
    <rect x="3" y="27" width="2" height="2" fill={color} />

    {/* Razor White Hot Cutting Core */}
    <rect x="21" y="6" width="3" height="1" fill="#FFFFFF" />
    <rect x="16" y="9" width="3" height="2" fill="#FFFFFF" />
    <rect x="11" y="13" width="4" height="3" fill="#FFFFFF" />
    <rect x="7" y="18" width="4" height="2" fill="#FFFFFF" />
    <rect x="5" y="23" width="2" height="2" fill="#FFFFFF" />

    {/* Crisp Pixel Impact Sparks */}
    <rect x="8" y="8" width="3" height="3" fill="#FEF08A" />
    <rect x="21" y="19" width="3" height="3" fill="#FFFFFF" />
    <rect x="16" y="24" width="2" height="2" fill={color} />
  </svg>
);
