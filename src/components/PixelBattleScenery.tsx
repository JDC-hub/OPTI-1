import React, { useEffect, useMemo, useRef } from 'react';
import {
  BATTLE_PX_H,
  BATTLE_PX_W,
  BattleSceneTheme,
  createBattleSceneBackdrop,
  renderAnimatedBattleScene,
} from '../pixel/pixelBattleScenery';

interface PixelBattleSceneryProps {
  theme: BattleSceneTheme;
  chaosRiftOverlay: boolean;
}

export const PixelBattleScenery: React.FC<PixelBattleSceneryProps> = ({
  theme,
  chaosRiftOverlay,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const backdrop = useMemo(
    () => createBattleSceneBackdrop(theme, chaosRiftOverlay),
    [theme, chaosRiftOverlay]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let lastDraw = 0;

    const drawFrame = (now: number) => {
      renderAnimatedBattleScene(ctx, backdrop, theme, chaosRiftOverlay, now);
    };

    drawFrame(performance.now());
    if (prefersReduced) return;

    const loop = (now: number) => {
      if (now - lastDraw >= 140) {
        lastDraw = now;
        drawFrame(now);
      }
      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [backdrop, theme, chaosRiftOverlay]);

  return (
    <>
      <canvas
        ref={canvasRef}
        width={BATTLE_PX_W}
        height={BATTLE_PX_H}
        aria-hidden="true"
        className="pixelated absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
      />
      {/* Measured scrim over sky/floor edges so HUD text and sprites stay crisp */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/35 pointer-events-none"
      />
    </>
  );
};
