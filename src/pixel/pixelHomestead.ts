export const PIXEL_WIDTH = 480;
export const PIXEL_HEIGHT = 280;

export type HomesteadStationId =
  | 'sanctuary'
  | 'familiar'
  | 'barracks'
  | 'lodge'
  | 'cauldron'
  | 'chest'
  | 'cart'
  | 'smithy'
  | 'dummy'
  | 'gate';

export interface PixelStationAnchor {
  id: HomesteadStationId;
  label: string;
  subtitle: string;
  x: number;
  y: number;
  badgeY: number;
  hitBox: [number, number, number, number]; // [x, y, w, h] in 480x280 space
  accentHex: string;
}

export const HOMESTEAD_STATIONS: PixelStationAnchor[] = [
  {
    id: 'sanctuary',
    label: 'Goddess Sanctuary',
    subtitle: 'Prayers, Class Focus & Skill Essence',
    x: 72,
    y: 128,
    badgeY: 84,
    hitBox: [32, 68, 80, 74],
    accentHex: '#FDE047',
  },
  {
    id: 'familiar',
    label: 'Spirit Nesting Grove',
    subtitle: 'Companion Eggs & Familiar Sanctuary',
    x: 92,
    y: 224,
    badgeY: 174,
    hitBox: [42, 178, 96, 62],
    accentHex: '#6EE7B7',
  },
  {
    id: 'barracks',
    label: 'Garrison Barracks',
    subtitle: 'Train T1 Troops & Manage Town Garrisons',
    x: 204,
    y: 224,
    badgeY: 182,
    hitBox: [156, 190, 96, 66],
    accentHex: '#F97316',
  },
  {
    id: 'lodge',
    label: 'Vanguard Manor',
    subtitle: 'Rest by the Hearth & Restore Energy',
    x: 238,
    y: 108,
    badgeY: 44,
    hitBox: [188, 44, 100, 76],
    accentHex: '#FCD34D',
  },
  {
    id: 'cauldron',
    label: 'Hearth Cauldron',
    subtitle: 'Provisions & Alchemy Brewing',
    x: 164,
    y: 168,
    badgeY: 138,
    hitBox: [142, 140, 44, 42],
    accentHex: '#FB923C',
  },
  {
    id: 'chest',
    label: 'Armory Vault',
    subtitle: 'Equipment Chest & Gear Management',
    x: 310,
    y: 142,
    badgeY: 114,
    hitBox: [288, 118, 44, 36],
    accentHex: '#FBBF24',
  },
  {
    id: 'cart',
    label: 'Supply Wagon',
    subtitle: 'Collect Accumulated Gold, EXP & Materials',
    x: 322,
    y: 222,
    badgeY: 180,
    hitBox: [286, 188, 66, 48],
    accentHex: '#B9D86A',
  },
  {
    id: 'smithy',
    label: 'Crossroads Smithy',
    subtitle: 'Smelt Refined Ore & Forge Supplies',
    x: 382,
    y: 118,
    badgeY: 66,
    hitBox: [344, 68, 76, 66],
    accentHex: '#38BDF8',
  },
  {
    id: 'dummy',
    label: 'Sparring Ring',
    subtitle: 'Test Combat Strikes & Crit Damage',
    x: 386,
    y: 210,
    badgeY: 178,
    hitBox: [366, 182, 42, 42],
    accentHex: '#FB7185',
  },
  {
    id: 'gate',
    label: 'World Waystone',
    subtitle: 'Depart to World Map or Battle Stage',
    x: 444,
    y: 164,
    badgeY: 102,
    hitBox: [418, 106, 52, 74],
    accentHex: '#7DD3FC',
  },
];

const INK = '#0B0E14';

function hash(x: number, y: number): number {
  let n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function pixelEllipse(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string
) {
  ctx.fillStyle = color;
  for (let dy = -ry; dy <= ry; dy++) {
    const span = Math.round(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry || 1))));
    if (span > 0) {
      ctx.fillRect(Math.round(cx - span), Math.round(cy + dy), span * 2, 1);
    }
  }
}

function drawPixelTree(ctx: CanvasRenderingContext2D, cx: number, cy: number, variant = 0) {
  pixelEllipse(ctx, cx, cy + 2, 14, 5, 'rgba(7,12,18,0.34)');
  // Trunk
  px(ctx, cx - 3, cy - 12, 6, 13, INK);
  px(ctx, cx - 2, cy - 11, 4, 11, '#5C3A21');
  px(ctx, cx - 2, cy - 11, 1, 10, '#784E2D');

  const cDark = variant % 2 === 0 ? '#183C29' : '#1E4631';
  const cMid = variant % 2 === 0 ? '#24583B' : '#2D6A46';
  const cLight = variant % 2 === 0 ? '#377B50' : '#458F5F';

  // Tiered RPG Pine / Oak canopy
  pixelEllipse(ctx, cx, cy - 16, 14, 9, INK);
  pixelEllipse(ctx, cx, cy - 17, 13, 8, cDark);
  pixelEllipse(ctx, cx - 1, cy - 19, 11, 6, cMid);
  pixelEllipse(ctx, cx, cy - 25, 11, 8, INK);
  pixelEllipse(ctx, cx, cy - 26, 10, 7, cMid);
  pixelEllipse(ctx, cx - 2, cy - 28, 7, 4, cLight);
  pixelEllipse(ctx, cx, cy - 33, 6, 5, INK);
  pixelEllipse(ctx, cx, cy - 34, 5, 4, cLight);
}

function drawLanternPost(ctx: CanvasRenderingContext2D, x: number, y: number) {
  pixelEllipse(ctx, x, y + 1, 5, 2, 'rgba(6,10,16,0.35)');
  px(ctx, x - 2, y - 2, 4, 3, '#334155');
  px(ctx, x - 1, y - 20, 2, 19, '#1E293B');
  px(ctx, x, y - 20, 5, 2, '#1E293B');
  px(ctx, x + 3, y - 18, 4, 5, INK);
  px(ctx, x + 4, y - 17, 2, 3, '#FDE047');
}

function drawFenceRow(ctx: CanvasRenderingContext2D, x1: number, x2: number, y: number) {
  px(ctx, x1, y - 7, x2 - x1, 2, '#5C3A21');
  px(ctx, x1, y - 3, x2 - x1, 2, '#4A2E19');
  for (let x = x1; x <= x2; x += 18) {
    px(ctx, x - 1, y - 10, 3, 11, INK);
    px(ctx, x, y - 9, 2, 9, '#784E2D');
  }
}

export function createHomesteadBackdrop(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = PIXEL_WIDTH;
  c.height = PIXEL_HEIGHT;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // 1. Twilight Sky Band (y = 0..64)
  const skyBands = [
    [0, 14, '#0B1222'],
    [14, 28, '#131F3A'],
    [28, 44, '#1C2E52'],
    [44, 62, '#273F68'],
  ] as const;
  skyBands.forEach(([y0, y1, col]) => {
    px(ctx, 0, y0, PIXEL_WIDTH, y1 - y0, col);
    // Dither seam pixels
    for (let x = 0; x < PIXEL_WIDTH; x += 4) {
      px(ctx, x + ((y1 / 2) % 2) * 2, y1 - 1, 2, 1, col);
    }
  });

  // Crescent Moon
  pixelEllipse(ctx, 418, 22, 9, 9, '#FEF9C3');
  pixelEllipse(ctx, 422, 20, 8, 8, '#131F3A');

  // Distant Mountain & Pelagos Sea Horizon (y = 38..66)
  for (let x = 0; x < PIXEL_WIDTH; x += 2) {
    const ridge = Math.round(44 + Math.sin(x * 0.025) * 6 + Math.cos(x * 0.07) * 3);
    px(ctx, x, ridge, 2, 56 - ridge, '#1A2D3E');
    const pine = Math.round(49 + Math.sin(x * 0.14) * 2 + Math.cos(x * 0.31) * 1.5);
    px(ctx, x, pine, 2, 55 - pine, '#1B3A2C');
  }

  // Pelagos Day/Tide Coastal Bay Strip (y = 53..62) & Limestone Cliff Rim
  px(ctx, 0, 53, PIXEL_WIDTH, 4, '#0D4F6B');
  px(ctx, 0, 57, PIXEL_WIDTH, 5, '#12738E');
  px(ctx, 0, 61, PIXEL_WIDTH, 2, '#94A3B8'); // Pale limestone terrace lip

  // 2. Lush Meadow Terrain Base (y = 62..280)
  px(ctx, 0, 62, PIXEL_WIDTH, PIXEL_HEIGHT - 62, '#2F5B38');

  // Soft elevation grass patches & wildflower speckling
  for (let y = 64; y < PIXEL_HEIGHT; y += 2) {
    for (let x = 0; x < PIXEL_WIDTH; x += 2) {
      const n = hash(x * 0.35, y * 0.35);
      if (n > 0.72) {
        px(ctx, x, y, 2, 2, '#396B42');
      } else if (n < 0.16) {
        px(ctx, x, y, 2, 2, '#274E2F');
      }
      if (y > 76 && n > 0.986) {
        const flowerCols = ['#FDE047', '#F9A8D4', '#7DD3FC', '#F8FAFC'];
        const fc = flowerCols[Math.floor(n * 1000) % flowerCols.length];
        px(ctx, x, y, 1, 1, fc);
        px(ctx, x + 1, y + 1, 1, 1, '#4ADE80');
      }
    }
  }

  // Warm Dirt Courtyard Paths Connecting Stations
  const drawDirtPath = (x1: number, y1: number, x2: number, y2: number, r: number) => {
    const steps = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1));
    for (let i = 0; i <= steps; i += 2) {
      const t = steps === 0 ? 0 : i / steps;
      const cx = x1 + (x2 - x1) * t;
      const cy = y1 + (y2 - y1) * t;
      pixelEllipse(ctx, cx, cy, r + 1, Math.round(r * 0.65) + 1, '#583C26');
      pixelEllipse(ctx, cx, cy, r, Math.round(r * 0.6), '#765337');
      if (i % 8 === 0) {
        px(ctx, cx - 2, cy, 2, 1, '#8C6747');
      }
    }
  };

  drawDirtPath(92, 146, 240, 168, 12); // Sanctuary -> Plaza
  drawDirtPath(122, 224, 210, 184, 11); // Spirit Nest -> Plaza
  drawDirtPath(240, 126, 240, 168, 14); // Manor -> Plaza
  drawDirtPath(240, 168, 430, 168, 12); // Plaza -> Waystone Gate
  drawDirtPath(366, 134, 304, 166, 11); // Smithy -> Plaza
  drawDirtPath(292, 216, 260, 186, 11); // Cart -> Plaza
  drawDirtPath(204, 216, 224, 184, 11); // Barracks -> Plaza
  drawDirtPath(366, 210, 326, 182, 10); // Sparring -> Plaza

  // Central Cobblestone Crossroads Plaza
  pixelEllipse(ctx, 240, 168, 76, 34, '#334155');
  pixelEllipse(ctx, 240, 168, 73, 32, '#475569');
  for (let py = 138; py <= 198; py += 5) {
    for (let pxX = 170; pxX <= 310; pxX += 8) {
      const dx = (pxX - 240) / 70;
      const dy = (py - 168) / 30;
      if (dx * dx + dy * dy <= 0.94) {
        const off = ((py / 5) % 2) * 4;
        const tone = hash(pxX, py) > 0.5 ? '#64748B' : '#526075';
        px(ctx, pxX + off, py, 6, 3, tone);
        px(ctx, pxX + off, py, 5, 1, '#94A3B8');
      }
    }
  }
  // Center plaza mosaic compass star
  pixelEllipse(ctx, 240, 168, 16, 8, '#334155');
  pixelEllipse(ctx, 240, 168, 13, 6, '#94A3B8');
  pixelEllipse(ctx, 240, 168, 7, 3, '#FDE047');

  // Split-rail Homestead Fences
  drawFenceRow(ctx, 22, 152, 82);
  drawFenceRow(ctx, 320, 456, 82);
  drawFenceRow(ctx, 18, 118, 266);
  drawFenceRow(ctx, 340, 464, 266);

  // Perimeter Pine & Oak Trees
  [
    [22, 86, 0],
    [48, 78, 1],
    [138, 82, 0],
    [164, 76, 1],
    [314, 78, 0],
    [342, 84, 1],
    [442, 84, 0],
    [464, 98, 1],
    [22, 174, 1],
    [20, 232, 0],
    [458, 236, 0],
    [438, 256, 1],
  ].forEach(([tx, ty, v]) => drawPixelTree(ctx, tx, ty, v));

  return c;
}

export function renderHomesteadFrame(
  ctx: CanvasRenderingContext2D,
  backdrop: HTMLCanvasElement,
  elapsed: number,
  hoveredStation: HomesteadStationId | null,
  dummyHitTimer: number
) {
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, PIXEL_WIDTH, PIXEL_HEIGHT);

  // 1. Blit pre-baked twilight courtyard pixel backdrop
  ctx.drawImage(backdrop, 0, 0);

  // Subtle twinkling sky stars
  for (let i = 0; i < 16; i++) {
    const sx = Math.round((hash(i, 3) * 460) + 10);
    const sy = Math.round(4 + hash(i, 9) * 34);
    if (Math.sin(elapsed * 2 + i * 1.7) > 0.2) {
      px(ctx, sx, sy, 1, 1, i % 3 === 0 ? '#FEF08A' : '#E0F2FE');
    }
  }

  // Pelagos Tide Shimmer along coastal bay strip (y = 54..60)
  for (let i = 0; i < 22; i++) {
    const wx = Math.round((i * 22 + elapsed * (8 + (i % 3) * 3)) % (PIXEL_WIDTH - 10));
    const wy = 54 + (i % 3) * 2;
    ctx.globalAlpha = 0.35 + 0.45 * Math.sin(elapsed * 2.4 + i * 1.1);
    px(ctx, wx, wy, i % 2 === 0 ? 6 : 4, 1, i % 3 === 0 ? '#A5F3FC' : '#38BDF8');
  }
  ctx.globalAlpha = 1;

  // 2. Render Stations & Buildings in Painter's Y-Order alongside Hero
  const hoverOutline = (id: HomesteadStationId) => {
    if (hoveredStation !== id) return;
    const st = HOMESTEAD_STATIONS.find((s) => s.id === id);
    if (!st) return;
    const [hx, hy, hw, hh] = st.hitBox;
    ctx.strokeStyle = st.accentHex;
    ctx.lineWidth = 1;
    ctx.strokeRect(hx + 0.5, hy + 0.5, hw, hh);
  };

  // --- VANGUARD MANOR (North Center: x=238, y=108) ---
  {
    const mx = 192;
    const my = 52;
    pixelEllipse(ctx, 238, 114, 48, 10, 'rgba(5,9,16,0.34)');
    // Stone foundation
    px(ctx, mx, my + 46, 92, 16, INK);
    px(ctx, mx + 2, my + 47, 88, 14, '#64748B');
    px(ctx, mx + 2, my + 47, 88, 3, '#94A3B8');
    // Half-timber plaster upper walls
    px(ctx, mx + 4, my + 24, 84, 24, INK);
    px(ctx, mx + 6, my + 25, 80, 22, '#E7D8C3');
    for (let tx = mx + 6; tx <= mx + 82; tx += 19) {
      px(ctx, tx, my + 25, 3, 22, '#5C3A21');
    }
    px(ctx, mx + 6, my + 35, 80, 2, '#5C3A21');
    // Chimney + rising pixel smoke
    px(ctx, mx + 68, my - 4, 12, 24, INK);
    px(ctx, mx + 70, my - 2, 8, 20, '#64748B');
    for (let i = 0; i < 3; i++) {
      const cyc = (elapsed * 0.45 + i * 0.33) % 1;
      const sx = Math.round(mx + 73 + cyc * 9);
      const sy = Math.round(my - 6 - cyc * 16);
      const sz = cyc < 0.5 ? 4 : 3;
      ctx.globalAlpha = Math.max(0, 0.55 * (1 - cyc));
      px(ctx, sx, sy, sz, sz, '#CBD5E1');
    }
    ctx.globalAlpha = 1;
    // Slate/Terracotta Pitched Gable Roof
    for (let r = 0; r < 24; r++) {
      const inset = Math.round(r * 1.4);
      const ry = my + 24 - r;
      const rw = 96 - inset * 2;
      if (rw <= 4) break;
      px(ctx, mx - 2 + inset, ry, rw, 1, r % 4 === 0 ? '#7C2D12' : '#9A3412');
      px(ctx, mx - 2 + inset, ry, 2, 1, INK);
      px(ctx, mx - 2 + inset + rw - 2, ry, 2, 1, INK);
    }
    px(ctx, mx + 30, my + 2, 32, 3, '#B45309');
    // Glowing Amber Windows
    [mx + 14, mx + 64].forEach((wx) => {
      px(ctx, wx, my + 30, 12, 11, INK);
      px(ctx, wx + 1, my + 31, 10, 9, '#F59E0B');
      px(ctx, wx + 2, my + 32, 8, 7, '#FDE047');
      px(ctx, wx + 5, my + 31, 2, 9, '#5C3A21');
      px(ctx, wx + 1, my + 35, 10, 1, '#5C3A21');
    });
    // Double Oak Manor Doors + Shield Crest
    px(ctx, mx + 36, my + 39, 20, 22, INK);
    px(ctx, mx + 38, my + 41, 16, 19, '#784E2D');
    px(ctx, mx + 45, my + 41, 2, 19, INK);
    px(ctx, mx + 42, my + 28, 8, 8, '#FBBF24');
    px(ctx, mx + 44, my + 30, 4, 4, '#B91C1C');
    drawLanternPost(ctx, mx + 31, my + 64);
    drawLanternPost(ctx, mx + 61, my + 64);
    hoverOutline('lodge');
  }

  // --- CROSSROADS SMITHY (Northeast: x=382, y=118) ---
  {
    const sx = 348;
    const sy = 72;
    pixelEllipse(ctx, 384, 124, 34, 9, 'rgba(5,9,16,0.34)');
    // Timber Shed + Stone Furnace
    px(ctx, sx + 4, sy + 18, 62, 30, INK);
    px(ctx, sx + 6, sy + 20, 58, 26, '#334155');
    px(ctx, sx + 2, sy + 10, 68, 12, INK);
    px(ctx, sx + 4, sy + 12, 64, 8, '#7C2D12');
    // Glowing Ember Forge Mouth
    const flicker = Math.sin(elapsed * 8) > 0 ? '#FEF08A' : '#FB923C';
    px(ctx, sx + 10, sy + 26, 20, 18, INK);
    px(ctx, sx + 12, sy + 28, 16, 14, '#B91C1C');
    px(ctx, sx + 14, sy + 32, 12, 9, '#F97316');
    px(ctx, sx + 16, sy + 35, 8, 5, flicker);
    // Anvil + Quench Barrel + Weapon Rack
    px(ctx, sx + 38, sy + 34, 14, 9, INK);
    px(ctx, sx + 37, sy + 33, 16, 4, '#94A3B8');
    px(ctx, sx + 40, sy + 37, 10, 5, '#475569');
    px(ctx, sx + 56, sy + 31, 10, 13, INK);
    px(ctx, sx + 57, sy + 32, 8, 11, '#784E2D');
    px(ctx, sx + 57, sy + 33, 8, 2, '#38BDF8');
    // Forge sparks
    const sparkY = Math.round(sy + 26 - ((elapsed * 16) % 16));
    px(ctx, sx + 18 + Math.round(Math.sin(elapsed * 6) * 3), sparkY, 2, 2, '#FDE047');
    hoverOutline('smithy');
  }

  // --- GODDESS SANCTUARY (West Wing: x=72, y=128) ---
  {
    const tx = 40;
    const ty = 72;
    pixelEllipse(ctx, 72, 134, 34, 10, 'rgba(5,9,16,0.34)');
    // Stepped Marble Plinth
    px(ctx, tx, ty + 46, 64, 12, INK);
    px(ctx, tx + 2, ty + 47, 60, 10, '#CBD5E1');
    px(ctx, tx + 6, ty + 42, 52, 6, '#E2E8F0');
    // Glowing Runic Floor Circle
    pixelEllipse(ctx, 72, ty + 48, 20, 4, '#38BDF8');
    // Fluted Columns & Pediment
    [tx + 8, tx + 50].forEach((cx) => {
      px(ctx, cx, ty + 16, 6, 28, INK);
      px(ctx, cx + 1, ty + 17, 4, 26, '#F1F5F9');
      px(ctx, cx + 2, ty + 17, 1, 26, '#CBD5E1');
    });
    px(ctx, tx + 2, ty + 10, 60, 8, INK);
    px(ctx, tx + 4, ty + 12, 56, 4, '#F1F5F9');
    px(ctx, tx + 14, ty + 5, 36, 6, '#FBBF24');
    // Goddess Winged Crest Statue Inside
    px(ctx, 68, ty + 20, 8, 22, '#F8FAFC');
    px(ctx, 60, ty + 24, 8, 5, '#E2E8F0');
    px(ctx, 76, ty + 24, 8, 5, '#E2E8F0');
    const haloY = Math.round(ty + 16 + Math.sin(elapsed * 2) * 1.5);
    px(ctx, 69, haloY - 2, 6, 4, '#FDE047');
    // Twin Braziers
    [tx + 17, tx + 43].forEach((bx) => {
      px(ctx, bx, ty + 39, 5, 5, '#D97706');
      px(ctx, bx + 1, ty + 35, 3, 4, Math.sin(elapsed * 7 + bx) > 0 ? '#FEF08A' : '#FB923C');
    });
    hoverOutline('sanctuary');
  }

  // --- ARMORY VAULT (Courtyard East: x=310, y=142) ---
  {
    const vx = 294;
    const vy = 122;
    pixelEllipse(ctx, 310, 146, 20, 6, 'rgba(5,9,16,0.34)');
    px(ctx, vx, vy + 10, 28, 12, '#7F1D1D');
    px(ctx, vx + 2, vy + 12, 24, 8, '#B91C1C');
    // Iron-Bound Oak Chest
    px(ctx, vx + 4, vy + 2, 22, 16, INK);
    px(ctx, vx + 6, vy + 4, 18, 12, '#78350F');
    px(ctx, vx + 6, vy + 4, 18, 4, '#92400E');
    px(ctx, vx + 9, vy + 4, 2, 12, '#FBBF24');
    px(ctx, vx + 19, vy + 4, 2, 12, '#FBBF24');
    px(ctx, vx + 13, vy + 9, 4, 4, '#FDE047');
    // Gold coin pile
    px(ctx, vx + 28, vy + 13, 6, 4, '#FBBF24');
    px(ctx, vx + 29, vy + 11, 3, 3, '#FEF08A');
    hoverOutline('chest');
  }

  // --- HEARTH CAULDRON (Courtyard West: x=164, y=168) ---
  {
    const cx = 164;
    const cy = 168;
    pixelEllipse(ctx, cx, cy + 4, 16, 6, 'rgba(251,146,60,0.2)');
    pixelEllipse(ctx, cx, cy + 3, 12, 5, '#475569');
    // Logs & Fire
    px(ctx, cx - 7, cy + 1, 14, 3, '#78350F');
    px(ctx, cx - 5, cy - 3, 10, 5, '#EA580C');
    px(ctx, cx - 3, cy - 5, 6, 5, Math.sin(elapsed * 9) > 0 ? '#FDE047' : '#FB923C');
    // Iron Tripod + Bubbling Cauldron
    px(ctx, cx - 9, cy - 18, 2, 19, '#1E293B');
    px(ctx, cx + 7, cy - 18, 2, 19, '#1E293B');
    px(ctx, cx - 10, cy - 19, 20, 2, '#1E293B');
    px(ctx, cx - 6, cy - 14, 12, 10, INK);
    px(ctx, cx - 5, cy - 13, 10, 8, '#334155');
    px(ctx, cx - 4, cy - 14, 8, 2, '#4ADE80');
    const steamY = Math.round(cy - 18 - ((elapsed * 12) % 10));
    px(ctx, cx - 2, steamY, 2, 2, '#A7F3D0');
    px(ctx, cx + 2, steamY - 3, 2, 2, '#6EE7B7');
    hoverOutline('cauldron');
  }

  // --- WORLD WAYSTONE GATE (Far East: x=444, y=164) ---
  {
    const gx = 444;
    const gy = 164;
    pixelEllipse(ctx, gx, gy + 5, 22, 8, 'rgba(56,189,248,0.22)');
    // Stone Rune Pillars & Arch
    px(ctx, gx - 18, gy - 44, 36, 48, INK);
    px(ctx, gx - 16, gy - 42, 32, 44, '#475569');
    // Swirling Sky Portal Core
    px(ctx, gx - 10, gy - 34, 20, 34, '#0369A1');
    px(ctx, gx - 8, gy - 32, 16, 30, '#0EA5E9');
    const swirlOff = Math.round(Math.sin(elapsed * 4) * 2);
    px(ctx, gx - 5 + swirlOff, gy - 26, 10, 18, '#38BDF8');
    px(ctx, gx - 2, gy - 20, 4, 8, '#E0F2FE');
    // Keystone crystal
    px(ctx, gx - 3, gy - 48, 6, 7, INK);
    px(ctx, gx - 2, gy - 47, 4, 5, '#7DD3FC');
    hoverOutline('gate');
  }

  // --- FOREGROUND STATIONS ---
  // Spirit Nesting Grove (Southwest: x=92, y=224)
  {
    const fx = 50;
    const fy = 186;
    pixelEllipse(ctx, 88, 224, 38, 12, 'rgba(5,9,16,0.32)');
    // Crystal Spring Pool
    pixelEllipse(ctx, 114, 214, 18, 8, '#0369A1');
    pixelEllipse(ctx, 114, 214, 15, 6, '#38BDF8');
    px(ctx, 108 + Math.round(Math.sin(elapsed * 2) * 3), 213, 6, 1, '#E0F2FE');
    // Timber Pergola & Moss Roof
    px(ctx, fx, fy + 2, 54, 8, INK);
    px(ctx, fx + 2, fy + 3, 50, 6, '#5C3A21');
    px(ctx, fx + 1, fy - 1, 52, 5, '#3F7D4C');
    px(ctx, fx + 4, fy + 9, 4, 32, '#5C3A21');
    px(ctx, fx + 46, fy + 9, 4, 32, '#5C3A21');
    // Woven Twig Nest & 3 Glowing Medieval Spirit Eggs
    pixelEllipse(ctx, fx + 27, fy + 36, 18, 7, '#452817');
    pixelEllipse(ctx, fx + 27, fy + 35, 14, 5, '#3F7D4C');
    const eggs = [
      [fx + 18, '#38BDF8', '#E0F2FE'],
      [fx + 27, '#FDE047', '#FEF9C3'],
      [fx + 36, '#F472B6', '#FCE7F3'],
    ] as const;
    eggs.forEach(([ex, col, hi], idx) => {
      const ey = Math.round(fy + 29 + Math.sin(elapsed * 2.2 + idx * 1.4) * 1.5);
      px(ctx, ex - 3, ey - 5, 7, 9, INK);
      px(ctx, ex - 2, ey - 4, 5, 7, col);
      px(ctx, ex - 1, ey - 3, 2, 2, hi);
    });
    hoverOutline('familiar');
  }

  // Garrison Barracks (South Center-West: x=204, y=224)
  {
    const bx = 166;
    const by = 194;
    pixelEllipse(ctx, 204, 226, 36, 9, 'rgba(5,9,16,0.34)');
    // Timber & Stone Barracks Hall
    px(ctx, bx + 4, by + 16, 68, 22, INK);
    px(ctx, bx + 6, by + 18, 64, 18, '#64748B');
    px(ctx, bx + 6, by + 26, 64, 10, '#475569');
    // Pitched Crimson Military Roof
    for (let r = 0; r < 14; r++) {
      const rw = 74 - r * 2;
      px(ctx, bx + 1 + r, by + 17 - r, rw, 1, r % 4 === 0 ? '#7F1D1D' : '#B91C1C');
    }
    px(ctx, bx + 26, by + 4, 24, 2, '#FBBF24');
    // Double Iron Gate + Banners
    px(ctx, bx + 30, by + 22, 16, 15, INK);
    px(ctx, bx + 32, by + 24, 12, 13, '#78350F');
    px(ctx, bx + 14, by + 18, 6, 11, '#EF4444');
    px(ctx, bx + 56, by + 18, 6, 11, '#38BDF8');
    // Patrolling T1 Bannerman outside Barracks
    const patrolX = Math.round(bx + 40 + Math.sin(elapsed * 2.2) * 18);
    const patrolBob = Math.round(Math.abs(Math.sin(elapsed * 5)) * 1.5);
    px(ctx, patrolX - 2, by + 35 - patrolBob, 5, 7, INK);
    px(ctx, patrolX - 1, by + 36 - patrolBob, 3, 5, '#EF4444');
    px(ctx, patrolX - 1, by + 33 - patrolBob, 3, 3, '#FDE68A');
    px(ctx, patrolX + 3, by + 33 - patrolBob, 1, 7, '#E2E8F0');
    hoverOutline('barracks');
  }

  // Supply Wagon (South Center: x=318, y=222)
  {
    const cx = 290;
    const cy = 192;
    pixelEllipse(ctx, cx + 28, cy + 32, 28, 7, 'rgba(5,9,16,0.34)');
    // Covered Canvas Wagon
    px(ctx, cx + 6, cy, 40, 22, INK);
    px(ctx, cx + 8, cy + 2, 36, 18, '#F1F5F9');
    px(ctx, cx + 10, cy + 2, 32, 3, '#CBD5E1');
    // Timber Bed & Spoked Wheels
    px(ctx, cx + 2, cy + 18, 48, 10, INK);
    px(ctx, cx + 4, cy + 20, 44, 6, '#784E2D');
    [cx + 12, cx + 40].forEach((wx) => {
      pixelEllipse(ctx, wx, cy + 29, 6, 6, INK);
      pixelEllipse(ctx, wx, cy + 29, 4, 4, '#92400E');
      px(ctx, wx - 1, cy + 28, 2, 2, '#FBBF24');
    });
    // Strapped Crates
    px(ctx, cx + 48, cy + 18, 10, 12, INK);
    px(ctx, cx + 49, cy + 19, 8, 10, '#B45309');
    hoverOutline('cart');
  }

  // Sparring Ring (Southeast: x=386, y=210)
  {
    const dx = 386;
    const dy = 212;
    pixelEllipse(ctx, dx, dy + 2, 18, 7, '#A8865A');
    pixelEllipse(ctx, dx, dy + 2, 15, 5, '#C4A070');
    const wob = dummyHitTimer > 0 ? Math.round(Math.sin(dummyHitTimer * 40) * 3) : 0;
    // Dummy post + straw torso + shield
    px(ctx, dx - 1, dy - 16, 3, 18, '#5C3A21');
    px(ctx, dx - 8 + wob, dy - 20, 16, 4, '#784E2D');
    px(ctx, dx - 5 + wob, dy - 23, 10, 12, INK);
    px(ctx, dx - 4 + wob, dy - 22, 8, 10, '#EAB308');
    px(ctx, dx - 3 + wob, dy - 30, 6, 7, INK);
    px(ctx, dx - 2 + wob, dy - 29, 4, 5, '#FDE047');
    if (dummyHitTimer > 0) {
      px(ctx, dx - 9, dy - 25, 3, 3, '#FEF08A');
      px(ctx, dx + 6, dy - 21, 3, 3, '#FB7185');
    }
    hoverOutline('dummy');
  }

  // Warm ambient street lanterns along courtyard edges
  drawLanternPost(ctx, 134, 152);
  drawLanternPost(ctx, 352, 166);

  // Drifting golden & emerald fireflies across meadow
  for (let i = 0; i < 18; i++) {
    const fx = Math.round((hash(i, 17) * 440 + 20 + Math.sin(elapsed * 0.6 + i) * 6) % PIXEL_WIDTH);
    const fy = Math.round(74 + hash(i, 29) * 185 + Math.cos(elapsed * 0.9 + i) * 4);
    ctx.globalAlpha = 0.45 + 0.45 * Math.sin(elapsed * 2.2 + i);
    px(ctx, fx, fy, 1, 1, i % 2 === 0 ? '#FDE047' : '#6EE7B7');
  }
  ctx.globalAlpha = 1;
}
