import React, { useEffect, useMemo, useRef } from 'react';
import { getTerrainHeight } from '../three/terrainMath';
import { OCEAN_PORTAL_POS } from '../data/worldMapData';

interface PixelMiniMapProps {
  worldSide: 'light' | 'dark';
  reclaimedContinents: string[];
  terravoraUnlocked: boolean;
  chaosUnlocked: boolean;
  cameraMarkerRef: React.RefObject<HTMLDivElement | null>;
  onPanToWorld: (wx: number, wz: number) => void;
  onFocusPortal: () => void;
}

const WORLD_MIN_X = -490;
const WORLD_SPAN_X = 1185; // -490 .. +695
const WORLD_MIN_Z = -250;
const WORLD_SPAN_Z = 545; // -250 .. +295

// Native crisp pixel-art grid resolution (upscaled cleanly via CSS image-rendering: pixelated)
const PIXEL_W = 198;
const PIXEL_H = 92;

interface AetherisPixelIsland {
  x: number;
  z: number;
  rx: number;
  rz: number;
}

const AETHERIS_ISLANDS: AetherisPixelIsland[] = [
  { x: 320, z: -76, rx: 30, rz: 20 },
  { x: 258, z: -68, rx: 18, rz: 14 },
  { x: 386, z: -62, rx: 18, rz: 14 },
  { x: 334, z: -118, rx: 16, rz: 12 },
  { x: 208, z: -98, rx: 12, rz: 9 },
  { x: 298, z: -14, rx: 12, rz: 9 },
  { x: 436, z: -106, rx: 12, rz: 9 },
  { x: 372, z: -12, rx: 10, rz: 8 },
];

function classifyPixelRegion(wx: number, wz: number): 'fire' | 'water' | 'earth' | 'free_city' | 'light_center' {
  if (wx < -148) return 'fire';
  if (wx > 522) return 'light_center';
  if (wz > 142 && wx > -55 && wx < 108) return 'free_city';
  if (wx >= 134 && wz >= -12) return 'earth';
  return 'water';
}

function isContinentUnlockedForMap(
  region: 'fire' | 'water' | 'earth' | 'free_city' | 'light_center' | 'air',
  reclaimed: string[],
  terravoraUnlocked: boolean
): boolean {
  if (region === 'water') return true;
  if (region === 'earth') return terravoraUnlocked || reclaimed.includes('earth');
  if (region === 'air') return reclaimed.includes('earth');
  if (region === 'free_city') return reclaimed.includes('air');
  if (region === 'fire') return reclaimed.includes('free_city');
  if (region === 'light_center') return reclaimed.includes('fire');
  return true;
}

function toPctX(wx: number): string {
  return `${(((wx - WORLD_MIN_X) / WORLD_SPAN_X) * 100).toFixed(2)}%`;
}

function toPctZ(wz: number): string {
  return `${(((wz - WORLD_MIN_Z) / WORLD_SPAN_Z) * 100).toFixed(2)}%`;
}

function drawPixelLine(
  setPixel: (px: number, pz: number, rgb: [number, number, number]) => void,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  rgb: [number, number, number],
  dashed = false
) {
  let ix0 = Math.round(x0);
  let iy0 = Math.round(y0);
  const ix1 = Math.round(x1);
  const iy1 = Math.round(y1);
  const dx = Math.abs(ix1 - ix0);
  const dy = -Math.abs(iy1 - iy0);
  const sx = ix0 < ix1 ? 1 : -1;
  const sy = iy0 < iy1 ? 1 : -1;
  let err = dx + dy;
  let step = 0;

  while (true) {
    if (!dashed || step % 3 !== 2) {
      setPixel(ix0, iy0, rgb);
    }
    if (ix0 === ix1 && iy0 === iy1) break;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      ix0 += sx;
    }
    if (e2 <= dx) {
      err += dx;
      iy0 += sy;
    }
    step++;
  }
}

export const PixelMiniMap: React.FC<PixelMiniMapProps> = ({
  worldSide,
  reclaimedContinents,
  terravoraUnlocked,
  chaosUnlocked,
  cameraMarkerRef,
  onPanToWorld,
  onFocusPortal,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Precompute the world heightmap grid once per unlock state (fast quantized terrain raster)
  const heightField = useMemo(() => {
    const heights = new Float32Array(PIXEL_W * PIXEL_H);
    for (let py = 0; py < PIXEL_H; py++) {
      const wz = WORLD_MIN_Z + ((py + 0.5) / PIXEL_H) * WORLD_SPAN_Z;
      for (let px = 0; px < PIXEL_W; px++) {
        const wx = WORLD_MIN_X + ((px + 0.5) / PIXEL_W) * WORLD_SPAN_X;
        heights[py * PIXEL_W + px] = getTerrainHeight(wx, wz, chaosUnlocked);
      }
    }
    return heights;
  }, [chaosUnlocked]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = ctx.createImageData(PIXEL_W, PIXEL_H);
    const data = img.data;
    const isDark = worldSide === 'dark';

    const putPx = (px: number, py: number, rgb: [number, number, number]) => {
      if (px < 0 || px >= PIXEL_W || py < 0 || py >= PIXEL_H) return;
      const idx = (py * PIXEL_W + px) * 4;
      data[idx] = rgb[0];
      data[idx + 1] = rgb[1];
      data[idx + 2] = rgb[2];
      data[idx + 3] = 255;
    };

    const earthUnlocked = isContinentUnlockedForMap('earth', reclaimedContinents, terravoraUnlocked);
    const airUnlocked = isContinentUnlockedForMap('air', reclaimedContinents, terravoraUnlocked);
    const freeUnlocked = isContinentUnlockedForMap('free_city', reclaimedContinents, terravoraUnlocked);
    const fireUnlocked = isContinentUnlockedForMap('fire', reclaimedContinents, terravoraUnlocked);
    const lightUnlocked = isContinentUnlockedForMap('light_center', reclaimedContinents, terravoraUnlocked);

    const pelReclaimed = reclaimedContinents.includes('water');
    const earthReclaimed = reclaimedContinents.includes('earth');

    // 1. Rasterize pixelated terrain, shorelines, lakes/rivers, and deep sea dithering
    for (let py = 0; py < PIXEL_H; py++) {
      const wz = WORLD_MIN_Z + ((py + 0.5) / PIXEL_H) * WORLD_SPAN_Z;
      for (let px = 0; px < PIXEL_W; px++) {
        const wx = WORLD_MIN_X + ((px + 0.5) / PIXEL_W) * WORLD_SPAN_X;
        const h = heightField[py * PIXEL_W + px];
        const checker = (px + py) % 2 === 0;

        // Check if neighboring pixel is water for crisp 1px coastline
        const isLand = h > 0.14;
        const nUp = py > 0 ? heightField[(py - 1) * PIXEL_W + px] : -4;
        const nDn = py < PIXEL_H - 1 ? heightField[(py + 1) * PIXEL_W + px] : -4;
        const nLt = px > 0 ? heightField[py * PIXEL_W + (px - 1)] : -4;
        const nRt = px < PIXEL_W - 1 ? heightField[py * PIXEL_W + (px + 1)] : -4;
        const touchesWater = nUp <= 0.14 || nDn <= 0.14 || nLt <= 0.14 || nRt <= 0.14;

        let rgb: [number, number, number];

        if (!isLand) {
          // Ocean / Coastal Shallows / Pelagos Rivers
          if (h > -0.75) {
            rgb = isDark
              ? [66, 18, 86]
              : [34, 138, 152];
          } else if (h > -2.35) {
            rgb = isDark
              ? (checker ? [40, 10, 62] : [34, 8, 54])
              : (checker ? [16, 62, 102] : [13, 54, 92]);
          } else {
            rgb = isDark
              ? (checker ? [20, 6, 36] : [16, 5, 30])
              : (checker ? [8, 25, 48] : [6, 21, 41]);
          }

          // Brighter pixel river blue inside Pelagos interior
          if (wx > -95 && wx < 65 && wz > -48 && wz < 76 && h > -2.0) {
            rgb = isDark ? [92, 24, 114] : [56, 189, 248];
          }
        } else {
          const region = classifyPixelRegion(wx, wz);

          if (isDark) {
            // Upside-Down Darkness Continent inverted obsidian-violet & crimson-vein look
            if (touchesWater) {
              rgb = region === 'fire' ? [249, 115, 22] : [168, 85, 247];
            } else if (h > 4.8) {
              rgb = [190, 24, 93];
            } else if (h > 2.6) {
              rgb = [88, 28, 135];
            } else {
              rgb = checker ? [46, 16, 78] : [38, 13, 66];
            }
          } else if (region === 'fire') {
            if (!fireUnlocked) {
              rgb = touchesWater ? [100, 116, 139] : checker ? [56, 36, 42] : [48, 30, 36];
            } else if (touchesWater) {
              rgb = [251, 146, 60];
            } else if (h > 5.0) {
              rgb = [234, 88, 12];
            } else if (h > 3.0) {
              rgb = [154, 52, 18];
            } else {
              rgb = [74, 29, 24];
            }
          } else if (region === 'earth') {
            if (!earthUnlocked) {
              rgb = touchesWater ? [100, 116, 139] : checker ? [42, 48, 62] : [34, 40, 54];
            } else if (touchesWater) {
              rgb = [245, 158, 11];
            } else if (h > 5.2) {
              rgb = [217, 119, 6];
            } else if (h > 3.4) {
              rgb = earthReclaimed ? [196, 146, 86] : [168, 108, 62];
            } else {
              rgb = earthReclaimed ? [148, 112, 66] : [126, 78, 44];
            }
          } else if (region === 'free_city') {
            if (!freeUnlocked) {
              rgb = touchesWater ? [100, 116, 139] : checker ? [36, 52, 54] : [30, 44, 48];
            } else if (touchesWater) {
              rgb = [52, 211, 153];
            } else {
              rgb = h > 2.2 ? [101, 163, 13] : [63, 98, 18];
            }
          } else if (region === 'light_center') {
            if (!lightUnlocked) {
              rgb = touchesWater ? [148, 163, 184] : checker ? [58, 58, 72] : [48, 48, 62];
            } else if (touchesWater) {
              rgb = [254, 240, 138];
            } else {
              rgb = h > 4.6 ? [254, 249, 195] : [250, 204, 21];
            }
          } else {
            // Pelagos (Act I)
            if (touchesWater) {
              rgb = [125, 211, 252]; // Crisp 1px sky-foam shore
            } else if (h > 7.5 || (wz < -34 && h > 3.0)) {
              rgb = [226, 232, 240]; // Frostcrown snow peaks
            } else if (h > 3.6) {
              rgb = pelReclaimed ? [92, 168, 102] : [76, 128, 92];
            } else {
              rgb = pelReclaimed
                ? (checker ? [68, 150, 96] : [58, 138, 88])
                : (checker ? [54, 122, 86] : [46, 108, 78]);
            }
          }
        }

        putPx(px, py, rgb);
      }
    }

    // 2. Rasterize Aetheris Floating Sky-Archipelago Islands in crisp pixels
    for (let py = 0; py < PIXEL_H; py++) {
      const wz = WORLD_MIN_Z + ((py + 0.5) / PIXEL_H) * WORLD_SPAN_Z;
      for (let px = 0; px < PIXEL_W; px++) {
        const wx = WORLD_MIN_X + ((px + 0.5) / PIXEL_W) * WORLD_SPAN_X;
        let hitSky = false;
        let skyEdge = false;
        for (let i = 0; i < AETHERIS_ISLANDS.length; i++) {
          const isl = AETHERIS_ISLANDS[i];
          const d = Math.hypot((wx - isl.x) / isl.rx, (wz - isl.z) / isl.rz);
          if (d <= 1.0) {
            hitSky = true;
            if (d > 0.72) skyEdge = true;
            break;
          }
        }
        if (hitSky) {
          if (isDark) {
            putPx(px, py, skyEdge ? [192, 132, 252] : [76, 29, 149]);
          } else if (!airUnlocked) {
            const checker = (px + py) % 2 === 0;
            putPx(px, py, skyEdge ? [148, 163, 184] : checker ? [68, 82, 106] : [54, 68, 92]);
          } else {
            putPx(px, py, skyEdge ? [186, 230, 253] : [92, 164, 122]);
          }
        }
      }
    }

    // 3. Pixel-Art Storm Cloud Shroud over Locked Continents (II, III, IV, V, VI)
    const shroudZones: Array<{ cx: number; cz: number; rx: number; rz: number; active: boolean }> = [
      { cx: 332, cz: 142, rx: 180, rz: 128, active: !earthUnlocked },
      { cx: 320, cz: -72, rx: 118, rz: 66, active: !airUnlocked },
      { cx: 25, cz: 196, rx: 72, rz: 48, active: !freeUnlocked },
      { cx: -325, cz: 8, rx: 145, rz: 175, active: !fireUnlocked },
      { cx: 595, cz: -24, rx: 88, rz: 74, active: !lightUnlocked },
    ];
    if (!isDark) {
      for (let py = 0; py < PIXEL_H; py++) {
        const wz = WORLD_MIN_Z + ((py + 0.5) / PIXEL_H) * WORLD_SPAN_Z;
        for (let px = 0; px < PIXEL_W; px++) {
          const wx = WORLD_MIN_X + ((px + 0.5) / PIXEL_W) * WORLD_SPAN_X;
          for (let s = 0; s < shroudZones.length; s++) {
            const z = shroudZones[s];
            if (!z.active) continue;
            const d = Math.hypot((wx - z.cx) / z.rx, (wz - z.cz) / z.rz);
            if (d < 0.96) {
              // Quantized chunky pixel cloud puff pattern
              const gx = Math.floor(px / 2);
              const gy = Math.floor(py / 2);
              const hash = ((gx * 73 + gy * 151) % 7) / 7;
              if (d < 0.72 || hash > 0.35) {
                const puff = (px + py) % 3 === 0 ? [120, 140, 170] : [76, 94, 124];
                if ((px % 2 === 0 && py % 2 === 0) || d < 0.58) {
                  putPx(px, py, puff as [number, number, number]);
                }
              }
              break;
            }
          }
        }
      }
    }

    // 4. Pouring Darkness Invasion Streams & ALWAYS-VISIBLE Horizontal Pixel Ocean Portal
    const toPx = (wx: number) => ((wx - WORLD_MIN_X) / WORLD_SPAN_X) * PIXEL_W;
    const toPy = (wz: number) => ((wz - WORLD_MIN_Z) / WORLD_SPAN_Z) * PIXEL_H;

    const pCx = toPx(OCEAN_PORTAL_POS[0]);
    const pCy = toPy(OCEAN_PORTAL_POS[1]);

    const streamTargets: Array<[number, number]> = [
      [72, -28],
      [178, 12],
      [212, -68],
      [88, -135],
    ];
    streamTargets.forEach(([tx, tz]) => {
      drawPixelLine(putPx, pCx, pCy, toPx(tx), toPy(tz), [244, 63, 94], true);
    });

    // Horizontal oval pixel vortex for the Ocean Portal
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const ell = (dx * dx) / (8 * 8) + (dy * dy) / (4.5 * 4.5);
        if (ell <= 1.0) {
          const px = Math.round(pCx + dx);
          const py = Math.round(pCy + dy);
          if (ell > 0.62) {
            putPx(px, py, [232, 121, 249]); // Bright horizontal magenta rim
          } else if (ell > 0.25) {
            putPx(px, py, [76, 5, 25]); // Deep void trench
          } else {
            putPx(px, py, [244, 63, 94]); // Crimson singularity core
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
  }, [heightField, worldSide, reclaimedContinents, terravoraUnlocked]);

  const earthUnlocked = isContinentUnlockedForMap('earth', reclaimedContinents, terravoraUnlocked);
  const airUnlocked = isContinentUnlockedForMap('air', reclaimedContinents, terravoraUnlocked);
  const freeUnlocked = isContinentUnlockedForMap('free_city', reclaimedContinents, terravoraUnlocked);
  const fireUnlocked = isContinentUnlockedForMap('fire', reclaimedContinents, terravoraUnlocked);
  const lightUnlocked = isContinentUnlockedForMap('light_center', reclaimedContinents, terravoraUnlocked);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const u = (e.clientX - rect.left) / rect.width;
        const v = (e.clientY - rect.top) / rect.height;
        onPanToWorld(WORLD_MIN_X + u * WORLD_SPAN_X, WORLD_MIN_Z + v * WORLD_SPAN_Z);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') onFocusPortal();
      }}
      className="relative w-full h-[112px] sm:h-[126px] cursor-crosshair overflow-hidden bg-[#061529]"
    >
      <canvas
        ref={canvasRef}
        width={PIXEL_W}
        height={PIXEL_H}
        className="w-full h-full block pixelated"
      />

      {/* Crisp Pixel Water Body Names */}
      <div className="pointer-events-none absolute inset-0 select-none">
        <span
          className="absolute -translate-x-1/2 -translate-y-1/2 text-[6px] font-bold font-pixel tracking-wider text-sky-300/75 uppercase whitespace-nowrap drop-shadow-[0_1px_1px_#000]"
          style={{ left: toPctX(132), top: toPctZ(-155) }}
        >
          BREACH OCEAN
        </span>
        <span
          className="absolute -translate-x-1/2 -translate-y-1/2 text-[6px] font-bold font-pixel tracking-wider text-sky-300/75 uppercase whitespace-nowrap drop-shadow-[0_1px_1px_#000]"
          style={{ left: toPctX(-220), top: toPctZ(55) }}
        >
          EMBER SEA
        </span>
        <span
          className="absolute -translate-x-1/2 -translate-y-1/2 text-[6px] font-bold font-pixel tracking-wider text-sky-300/75 uppercase whitespace-nowrap drop-shadow-[0_1px_1px_#000]"
          style={{ left: toPctX(118), top: toPctZ(60) }}
        >
          AMBERFIN
        </span>

        {/* Pixel Continent & Portal Markers */}
        <span
          className="absolute -translate-x-1/2 -translate-y-1/2 text-[7px] font-extrabold font-pixel text-orange-200 whitespace-nowrap drop-shadow-[0_1px_2px_#000]"
          style={{ left: toPctX(-365), top: toPctZ(8) }}
        >
          V·FIRE{fireUnlocked ? '' : '*'}
        </span>
        <span
          className="absolute -translate-x-1/2 -translate-y-1/2 text-[7px] font-extrabold font-pixel text-sky-100 whitespace-nowrap drop-shadow-[0_1px_2px_#000]"
          style={{ left: toPctX(-24), top: toPctZ(6) }}
        >
          I·PELAGOS
        </span>
        <span
          className="absolute -translate-x-1/2 -translate-y-1/2 text-[7px] font-extrabold font-pixel text-amber-200 whitespace-nowrap drop-shadow-[0_1px_2px_#000]"
          style={{ left: toPctX(328), top: toPctZ(138) }}
        >
          II·TERRAVORA{earthUnlocked ? '' : '*'}
        </span>
        <span
          className="absolute -translate-x-1/2 -translate-y-1/2 text-[7px] font-extrabold font-pixel text-cyan-200 whitespace-nowrap drop-shadow-[0_1px_2px_#000]"
          style={{ left: toPctX(322), top: toPctZ(-76) }}
        >
          III·AETHERIS{airUnlocked ? '' : '*'}
        </span>
        <span
          className="absolute -translate-x-1/2 -translate-y-1/2 text-[7px] font-extrabold font-pixel text-emerald-200 whitespace-nowrap drop-shadow-[0_1px_2px_#000]"
          style={{ left: toPctX(25), top: toPctZ(196) }}
        >
          IV·FREE{freeUnlocked ? '' : '*'}
        </span>
        <span
          className="absolute -translate-x-1/2 -translate-y-1/2 text-[7px] font-extrabold font-pixel text-yellow-200 whitespace-nowrap drop-shadow-[0_1px_2px_#000]"
          style={{ left: toPctX(595), top: toPctZ(-24) }}
        >
          VI·LIGHT{lightUnlocked ? '' : '*'}
        </span>
        <span
          className="absolute -translate-x-1/2 -translate-y-1/2 text-[6.5px] font-extrabold font-pixel text-pink-200 whitespace-nowrap drop-shadow-[0_1px_2px_#000]"
          style={{ left: toPctX(OCEAN_PORTAL_POS[0]), top: toPctZ(OCEAN_PORTAL_POS[1] - 32) }}
        >
          PORTAL
        </span>
      </div>

      {/* Live 3D Camera Reticle */}
      <div
        ref={cameraMarkerRef}
        className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-5 h-3.5 border border-[#FEF08A] bg-[#FEF08A]/10 shadow-[0_0_6px_rgba(254,240,138,0.75)]"
        style={{ left: '40%', top: '46%' }}
      />
    </div>
  );
};
