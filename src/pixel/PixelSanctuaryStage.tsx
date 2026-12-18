import React, { useEffect, useRef } from 'react';

interface PixelSanctuaryStageProps {
  mode: 'prayer' | 'familiar' | 'chest';
  burstSignal?: number;
  className?: string;
}

const W = 280;
const H = 128;
const INK = '#0B0E14';

function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  col: string
) {
  ctx.fillStyle = col;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function ellipse(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  col: string
) {
  ctx.fillStyle = col;
  for (let dy = -ry; dy <= ry; dy++) {
    const span = Math.round(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry || 1))));
    if (span > 0) {
      ctx.fillRect(Math.round(cx - span), Math.round(cy + dy), span * 2, 1);
    }
  }
}

export const PixelSanctuaryStage: React.FC<PixelSanctuaryStageProps> = ({
  mode,
  burstSignal = 0,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const burstRef = useRef(0);

  useEffect(() => {
    if (burstSignal > 0) {
      burstRef.current = 1.0;
    }
  }, [burstSignal]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let lastTs = performance.now();
    let elapsed = 0;

    const motes = Array.from({ length: 24 }, (_, i) => ({
      x: (i * 23 + 17) % (W - 24) + 12,
      y: (i * 19 + 11) % (H - 30) + 14,
      speed: 7 + (i % 5) * 3,
      phase: i * 0.9,
    }));

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      elapsed += dt;
      if (burstRef.current > 0) {
        burstRef.current = Math.max(0, burstRef.current - dt * 1.1);
      }

      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, W, H);

      if (mode === 'prayer') {
        // Vaulted Twilight Sanctuary Hall
        px(ctx, 0, 0, W, 32, '#0F172A');
        px(ctx, 0, 32, W, 32, '#172542');
        px(ctx, 0, 64, W, 34, '#1E2F54');

        // Arched Stained-Glass Rose Window behind Statue
        ellipse(ctx, 140, 48, 34, 34, INK);
        ellipse(ctx, 140, 48, 31, 31, '#1E3A8A');
        ellipse(ctx, 140, 48, 23, 23, '#0284C7');
        ellipse(ctx, 140, 48, 13, 13, '#38BDF8');
        px(ctx, 139, 17, 2, 62, '#0F172A');
        px(ctx, 109, 47, 62, 2, '#0F172A');

        // Marble Floor & Stepped Dais
        px(ctx, 0, 96, W, 32, '#1E293B');
        for (let tx = 0; tx < W; tx += 16) {
          px(ctx, tx, 96, 15, 1, '#334155');
          px(ctx, tx + ((tx / 16) % 2) * 8, 96, 1, 32, '#0F172A');
        }
        px(ctx, 56, 98, 168, 16, INK);
        px(ctx, 58, 100, 164, 12, '#94A3B8');
        px(ctx, 74, 92, 132, 10, INK);
        px(ctx, 76, 94, 128, 7, '#CBD5E1');
        // Glowing Runic Prayer Circle & Subtle Pelagos Tide Shimmer
        ellipse(ctx, 140, 106, 48, 7, '#0369A1');
        ellipse(ctx, 140, 106, 40, 5, burstRef.current > 0 ? '#FEF08A' : '#38BDF8');
        for (let r = 0; r < 8; r++) {
          const rx = Math.round(70 + ((r * 21 + elapsed * 14) % 136));
          const ry = 102 + (r % 2) * 16;
          ctx.globalAlpha = 0.25 + 0.35 * Math.sin(elapsed * 2.2 + r);
          px(ctx, rx, ry, 5, 1, '#7DD3FC');
        }
        ctx.globalAlpha = 1;

        // Outer Marble Colonnade Pillars
        [24, 62, 210, 248].forEach((cx) => {
          px(ctx, cx, 14, 10, 84, INK);
          px(ctx, cx + 1, 15, 8, 82, '#E2E8F0');
          px(ctx, cx + 2, 15, 2, 82, '#F8FAFC');
          px(ctx, cx + 6, 15, 2, 82, '#94A3B8');
          px(ctx, cx - 2, 12, 14, 4, '#CBD5E1');
          px(ctx, cx - 2, 95, 14, 4, '#94A3B8');
        });

        // Winged Marble Goddess Statue
        // Plinth
        px(ctx, 122, 78, 36, 18, INK);
        px(ctx, 124, 80, 32, 14, '#CBD5E1');
        px(ctx, 134, 83, 12, 8, '#FBBF24');
        // Wings
        px(ctx, 104, 44, 24, 18, INK);
        px(ctx, 106, 46, 20, 14, '#F1F5F9');
        px(ctx, 108, 48, 14, 6, '#FFFFFF');
        px(ctx, 152, 44, 24, 18, INK);
        px(ctx, 154, 46, 20, 14, '#F1F5F9');
        px(ctx, 158, 48, 14, 6, '#FFFFFF');
        // Robes & Head
        px(ctx, 130, 38, 20, 42, INK);
        px(ctx, 132, 40, 16, 38, '#F8FAFC');
        px(ctx, 138, 42, 4, 34, '#CBD5E1');
        px(ctx, 134, 26, 12, 13, INK);
        px(ctx, 135, 27, 10, 11, '#F1F5F9');
        px(ctx, 137, 26, 6, 2, '#FBBF24'); // Crown

        // Hovering Golden Halo & Sword×Staff Crest
        const haloY = Math.round(16 + Math.sin(elapsed * 2.2) * 2);
        px(ctx, 130, haloY, 20, 6, INK);
        px(ctx, 132, haloY + 1, 16, 4, '#FBBF24');
        px(ctx, 135, haloY + 2, 10, 2, '#FEF08A');

        // Twin Flickering Golden Braziers
        [90, 182].forEach((bx, idx) => {
          px(ctx, bx, 82, 10, 14, INK);
          px(ctx, bx + 1, 83, 8, 11, '#B45309');
          px(ctx, bx - 1, 80, 12, 4, '#FBBF24');
          const flick = Math.sin(elapsed * 9 + idx * 2) > 0 ? 1 : 0;
          px(ctx, bx + 2, 72 - flick, 6, 8 + flick, '#EA580C');
          px(ctx, bx + 3, 74 - flick, 4, 6, '#FDE047');
        });

        // Rising Prayer Light Motes (+ burst intensity when praying)
        const boost = 1 + burstRef.current * 2.4;
        motes.forEach((m, i) => {
          const my = (m.y - elapsed * m.speed * boost + H * 10) % (H - 12);
          const mx = m.x + Math.round(Math.sin(elapsed * 2 + m.phase) * 3);
          const alpha =
            burstRef.current > 0
              ? 0.9
              : 0.45 + 0.4 * Math.sin(elapsed * 3 + m.phase);
          ctx.globalAlpha = Math.max(0.1, Math.min(1, alpha));
          px(
            ctx,
            mx,
            my,
            burstRef.current > 0.3 && i % 2 === 0 ? 2 : 1,
            burstRef.current > 0.3 && i % 2 === 0 ? 2 : 1,
            i % 3 === 0 ? '#FEF08A' : '#7DD3FC'
          );
        });
        ctx.globalAlpha = 1;
      } else if (mode === 'familiar') {
        // Spirit Nesting Grove & Egg Hatchery
        px(ctx, 0, 0, W, 38, '#0D1F1E');
        px(ctx, 0, 38, W, 38, '#132D27');
        px(ctx, 0, 76, W, 52, '#1A3E2F');

        // Crescent Moon + Soft Woodland Silhouette
        ellipse(ctx, 232, 22, 9, 9, '#FEF9C3');
        ellipse(ctx, 235, 20, 8, 8, '#0D1F1E');
        for (let x = 0; x < W; x += 4) {
          const ridge = Math.round(52 + Math.sin(x * 0.08) * 6 + Math.cos(x * 0.21) * 4);
          px(ctx, x, ridge, 4, 80 - ridge, '#112921');
        }

        // Timber Sanctuary Pergola & Moss Canopy
        px(ctx, 42, 16, 196, 12, INK);
        px(ctx, 44, 18, 192, 8, '#5C3A21');
        px(ctx, 38, 10, 204, 8, '#2D6A46');
        px(ctx, 46, 8, 188, 5, '#458F5F');
        [52, 220].forEach((pxX) => {
          px(ctx, pxX, 26, 8, 66, INK);
          px(ctx, pxX + 1, 27, 6, 64, '#784E2D');
          px(ctx, pxX + (pxX < 140 ? 12 : -14), 28, 2, 12, '#1E293B');
          px(ctx, pxX + (pxX < 140 ? 10 : -16), 40, 6, 8, INK);
          px(ctx, pxX + (pxX < 140 ? 11 : -15), 41, 4, 6, '#FDE047');
        });

        // Mossy Stone Nesting Hearth Floor
        ellipse(ctx, 140, 104, 72, 18, '#0B1914');
        ellipse(ctx, 140, 98, 56, 14, INK);
        ellipse(ctx, 140, 97, 53, 12, '#475569');
        ellipse(ctx, 140, 94, 44, 10, '#3F7D4C');
        ellipse(ctx, 140, 93, 36, 7, burstRef.current > 0 ? '#86EFAC' : '#5C3A21');

        // 3 Floating Glowing Pixel Spirit Eggs (Azure, Amber, Rose)
        const eggs = [
          { x: 102, base: '#38BDF8', hi: '#E0F2FE', shade: '#0284C7', scale: 1 },
          { x: 140, base: '#FBBF24', hi: '#FEF9C3', shade: '#D97706', scale: 1.15 },
          { x: 178, base: '#F472B6', hi: '#FCE7F3', shade: '#DB2777', scale: 1 },
        ];
        eggs.forEach((eg, idx) => {
          const bounce = burstRef.current > 0 ? Math.sin(elapsed * 18 + idx) * 3 : 0;
          const ey = Math.round(77 + Math.sin(elapsed * 2.1 + idx * 1.4) * 2.5 - bounce);
          const rx = Math.round(9 * eg.scale);
          const ry = Math.round(12 * eg.scale);
          ellipse(ctx, eg.x, 93, rx, 3, 'rgba(0,0,0,0.38)');
          ellipse(ctx, eg.x, ey, rx + 1, ry + 1, INK);
          ellipse(ctx, eg.x, ey, rx, ry, eg.base);
          ellipse(ctx, eg.x + 2, ey + 2, Math.max(2, rx - 3), Math.max(3, ry - 4), eg.shade);
          px(ctx, eg.x - 4, ey - 5, 3, 4, eg.hi);
          px(ctx, eg.x - 1, ey + 1, 2, 2, eg.hi);
        });

        // Forest Fireflies (+ hatch burst)
        const famBoost = 1 + burstRef.current * 2.5;
        motes.forEach((m, i) => {
          const mx = (m.x + Math.sin(elapsed * 0.8 * famBoost + m.phase) * 8 + W) % W;
          const my = (m.y + Math.cos(elapsed * 1.1 * famBoost + m.phase) * 5 + H) % (H - 8);
          ctx.globalAlpha = burstRef.current > 0 ? 0.95 : 0.35 + 0.55 * Math.sin(elapsed * 2.6 + m.phase);
          px(
            ctx,
            mx,
            my,
            burstRef.current > 0.2 ? 2 : 1,
            burstRef.current > 0.2 ? 2 : 1,
            i % 2 === 0 ? '#6EE7B7' : '#FDE047'
          );
        });
        ctx.globalAlpha = 1;
      } else {
        // Hearth & Valenport Fortune Chest Vault
        px(ctx, 0, 0, W, 38, '#1A110B');
        px(ctx, 0, 38, W, 46, '#281A12');
        px(ctx, 0, 84, W, 44, '#362317');

        // Harbor Stone Hearth Archway
        ellipse(ctx, 72, 66, 28, 30, INK);
        ellipse(ctx, 72, 66, 24, 26, '#475569');
        ellipse(ctx, 72, 72, 16, 18, '#0F172A');
        // Dancing Hearth Fire
        const fireH = Math.round(Math.sin(elapsed * 10) * 2);
        ellipse(ctx, 72, 82, 11, 6, '#EA580C');
        ellipse(ctx, 72, 77 - fireH, 7, 7 + fireH, '#F97316');
        ellipse(ctx, 72, 78 - fireH, 4, 5, '#FEF08A');

        // Velvet Dais for Fortune Chest
        px(ctx, 110, 96, 108, 18, INK);
        px(ctx, 112, 98, 104, 14, '#7F1D1D');
        px(ctx, 118, 94, 92, 6, '#B91C1C');

        // Gilded Fortune Chest
        const chestBounce = burstRef.current > 0 ? Math.abs(Math.sin(elapsed * 20)) * 5 : 0;
        const cy = Math.round(62 - chestBounce);
        px(ctx, 134, cy, 60, 36, INK);
        px(ctx, 136, cy + 2, 56, 32, '#92400E');
        px(ctx, 136, cy + 2, 56, 12, '#B45309'); // Lid
        // Golden Brass Bands & Trim
        px(ctx, 134, cy + 13, 60, 4, '#FBBF24');
        px(ctx, 144, cy + 2, 5, 32, '#F59E0B');
        px(ctx, 179, cy + 2, 5, 32, '#F59E0B');
        // Glowing Gem Keyhole Clasp
        px(ctx, 159, cy + 10, 10, 10, INK);
        px(ctx, 160, cy + 11, 8, 8, '#FDE047');
        px(ctx, 162, cy + 13, 4, 4, burstRef.current > 0 ? '#38BDF8' : '#0B0E14');

        // Coin & Sparkle Rain on Chest Pull
        const boost = 1 + burstRef.current * 3;
        motes.forEach((m, i) => {
          const my = (m.y + elapsed * m.speed * boost) % (H - 12);
          const mx = m.x + Math.round(Math.sin(elapsed * 2 + m.phase) * 3);
          ctx.globalAlpha = burstRef.current > 0 ? 0.95 : 0.4 + 0.4 * Math.sin(elapsed * 3 + m.phase);
          px(
            ctx,
            mx,
            my,
            burstRef.current > 0.25 ? 2 : 1,
            burstRef.current > 0.25 ? 2 : 1,
            i % 3 === 0 ? '#FDE047' : i % 3 === 1 ? '#FB923C' : '#38BDF8'
          );
        });
        ctx.globalAlpha = 1;
      }

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [mode]);

  return (
    <canvas
      ref={canvasRef}
      width={W}
      height={H}
      className={`w-full h-full block pixelated ${className}`}
    />
  );
};
