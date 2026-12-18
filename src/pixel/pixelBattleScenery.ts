export const BATTLE_PX_W = 240;
export const BATTLE_PX_H = 136;

export type BattleSceneTheme =
  | 'pelagos_harbor'
  | 'pelagos_aqueduct'
  | 'pelagos_cape'
  | 'pelagos_lagoon'
  | 'pelagos_arsenal'
  | 'pelagos_alpine'
  | 'pelagos_highlands'
  | 'pelagos_cove'
  | 'pelagos_sanctuary'
  | 'glass_tide_cathedral'
  | 'terravora_petra'
  | 'terravora_ziggurat'
  | 'aetheris_cathedral'
  | 'aetheris_observatory'
  | 'chaos_spire';

export interface ResolvedBattleScene {
  theme: BattleSceneTheme;
  continentLabel: string;
  locationLabel: string;
  chaosRiftOverlay: boolean;
}

export function resolveBattleScene(params: {
  continentId?: string;
  locationId?: string;
  biome: 'meadow' | 'woods' | 'ruins' | 'shrine' | 'spire';
  stageName?: string;
  isChaosEncounter?: boolean;
  isHarbinger?: boolean;
}): ResolvedBattleScene {
  const { continentId, locationId, biome, stageName = '', isChaosEncounter, isHarbinger } = params;
  const loc = (locationId ?? '').toLowerCase();
  const name = stageName.toLowerCase();

  if (continentId === 'chaos') {
    return {
      theme: 'chaos_spire',
      continentLabel: 'Abyssal Chaos Spire',
      locationLabel: stageName || 'Eclipse Throne',
      chaosRiftOverlay: true,
    };
  }

  let theme: BattleSceneTheme = 'pelagos_harbor';
  if (
    loc === 'valenport' ||
    loc === 'valenport_prologue' ||
    loc === 'valenport_inner' ||
    loc === 'valenport_market' ||
    loc === 'valenport_courtyard' ||
    name.includes('valenport')
  ) {
    theme = 'pelagos_harbor';
  } else if (loc === 'aqueduct_steps' || loc === 'reedford' || name.includes('aqueduct') || name.includes('reedford')) {
    theme = 'pelagos_aqueduct';
  } else if (loc === 'mistwatch' || name.includes('mistwatch')) {
    theme = 'pelagos_cape';
  } else if (
    loc === 'reef_trade_city' ||
    loc === 'shellcove' ||
    loc === 'amberfin_pier' ||
    loc === 'outpost_dreadreef' ||
    loc.startsWith('wreck_') ||
    name.includes('reef') ||
    name.includes('shellcove') ||
    name.includes('amberfin') ||
    name.includes('dreadreef')
  ) {
    theme = 'pelagos_lagoon';
  } else if (
    loc === 'solstice_harbor' ||
    loc === 'solstice_pier' ||
    loc === 'solstice_suburbs' ||
    loc === 'solstice_city_hall' ||
    loc === 'outpost_ashen_fang' ||
    loc === 'saltwind_reach' ||
    name.includes('solstice') ||
    name.includes('ashen') ||
    name.includes('saltwind')
  ) {
    theme = 'pelagos_arsenal';
  } else if (
    loc === 'glass_tide_cathedral' ||
    name.includes('glass-tide') ||
    name.includes('cathedral')
  ) {
    theme = 'glass_tide_cathedral';
  } else if (
    loc === 'frostcrown_spire' ||
    loc === 'frostveil_outpost' ||
    loc === 'outpost_rimeblight' ||
    loc === 'tidehollow' ||
    loc === 'megacamp_eclipse' ||
    name.includes('frost') ||
    name.includes('rimeblight') ||
    name.includes('tidehollow') ||
    name.includes('eclipse')
  ) {
    theme = 'pelagos_alpine';
  } else if (loc === 'lumenbrook' || loc === 'outpost_gloomwake' || name.includes('lumenbrook') || name.includes('gloomwake')) {
    theme = 'pelagos_highlands';
  } else if (loc === 'smugglers_cove' || name.includes('smuggler')) {
    theme = 'pelagos_cove';
  } else if (isHarbinger || (continentId === 'water' && !loc)) {
    theme = 'pelagos_sanctuary';
  } else if (biome === 'spire') {
    theme = 'pelagos_alpine';
  } else if (biome === 'shrine') {
    theme = 'pelagos_arsenal';
  } else if (biome === 'ruins') {
    theme = 'pelagos_lagoon';
  } else if (biome === 'woods') {
    theme = 'pelagos_cape';
  }

  if (continentId === 'earth') {
    const earthTheme: BattleSceneTheme =
      loc.includes('pyramid') ||
      loc.includes('obsidian') ||
      loc.includes('mines') ||
      loc.includes('split_mesa') ||
      name.includes('pyramid') ||
      name.includes('ziggurat') ||
      name.includes('sunforge') ||
      biome === 'spire'
        ? 'terravora_ziggurat'
        : 'terravora_petra';
    return {
      theme: earthTheme,
      continentLabel: 'Terravora',
      locationLabel: stageName || 'Petra Canyon',
      chaosRiftOverlay: Boolean(isChaosEncounter),
    };
  }

  if (continentId === 'air') {
    const airTheme: BattleSceneTheme =
      loc.includes('archive') ||
      loc.includes('halcyon') ||
      loc.includes('shrine') ||
      biome === 'shrine'
        ? 'aetheris_observatory'
        : 'aetheris_cathedral';
    return {
      theme: airTheme,
      continentLabel: 'Aetheris',
      locationLabel: stageName || 'Sky Cathedral',
      chaosRiftOverlay: Boolean(isChaosEncounter),
    };
  }

  return {
    theme,
    continentLabel: 'Pelagos',
    locationLabel: stageName || 'Outer Coast',
    chaosRiftOverlay: Boolean(isChaosEncounter),
  };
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

function hash2d(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function drawDitherSky(
  ctx: CanvasRenderingContext2D,
  top: string,
  mid: string,
  low: string,
  horizon: string,
  horizonY = 82
) {
  const b1 = Math.round(horizonY * 0.34);
  const b2 = Math.round(horizonY * 0.68);
  px(ctx, 0, 0, BATTLE_PX_W, b1, top);
  px(ctx, 0, b1, BATTLE_PX_W, b2 - b1, mid);
  px(ctx, 0, b2, BATTLE_PX_W, horizonY - b2, low);
  px(ctx, 0, horizonY - 8, BATTLE_PX_W, 8, horizon);

  // Checkerboard dither bands at color transitions
  for (let x = 0; x < BATTLE_PX_W; x += 2) {
    px(ctx, x, b1 - 1, 1, 1, mid);
    px(ctx, x + 1, b1, 1, 1, top);
    px(ctx, x, b2 - 1, 1, 1, low);
    px(ctx, x + 1, b2, 1, 1, mid);
    px(ctx, x, horizonY - 9, 1, 1, horizon);
  }
}

function drawPixelStars(ctx: CanvasRenderingContext2D, maxY: number, color = '#E2E8F0', count = 24) {
  for (let i = 0; i < count; i++) {
    const sx = Math.floor(hash2d(i * 3.1, 7.2) * BATTLE_PX_W);
    const sy = Math.floor(hash2d(i * 5.7, 2.9) * maxY);
    px(ctx, sx, sy, 1, 1, color);
  }
}

function drawMountainRidge(
  ctx: CanvasRenderingContext2D,
  baseY: number,
  color: string,
  highlight: string | null,
  peaks: Array<[number, number, number]>,
  snowCap = false
) {
  peaks.forEach(([cx, w, h]) => {
    const half = Math.floor(w / 2);
    for (let row = 0; row < h; row++) {
      const span = Math.max(1, Math.round(((row + 1) / h) * half));
      const y = baseY - h + row;
      px(ctx, cx - span, y, span * 2, 1, color);
      if (highlight) {
        px(ctx, cx - span, y, Math.max(1, Math.floor(span * 0.55)), 1, highlight);
      }
      if (snowCap && row < Math.floor(h * 0.36)) {
        px(ctx, cx - span, y, span * 2, 1, '#E0F2FE');
        if (row > Math.floor(h * 0.2)) {
          px(ctx, cx - span, y, Math.max(1, span - 2), 1, '#BAE6FD');
        }
      }
    }
  });
}

function drawPine(ctx: CanvasRenderingContext2D, cx: number, groundY: number, scale = 1, snow = false) {
  const tw = Math.max(2, Math.round(2 * scale));
  px(ctx, cx - Math.floor(tw / 2), groundY - Math.round(6 * scale), tw, Math.round(6 * scale), '#3F2716');
  const dark = snow ? '#1E3A4C' : '#133524';
  const mid = snow ? '#2C536A' : '#1E5236';
  const cap = snow ? '#E0F2FE' : '#2E7047';
  const h = Math.round(16 * scale);
  for (let r = 0; r < h; r++) {
    const w = Math.max(1, Math.round(((r + 1) / h) * 7 * scale));
    const y = groundY - Math.round(5 * scale) - (h - r);
    px(ctx, cx - w, y, w * 2, 1, r < h * 0.35 ? cap : r % 4 === 0 ? dark : mid);
  }
}

function drawAqueduct(ctx: CanvasRenderingContext2D, xStart: number, xEnd: number, topY: number, botY: number, stone = '#475569', hi = '#64748B') {
  px(ctx, xStart, topY, xEnd - xStart, 5, hi);
  px(ctx, xStart, topY + 4, xEnd - xStart, 3, stone);
  const archW = 24;
  for (let x = xStart; x < xEnd; x += archW) {
    px(ctx, x, topY + 6, 5, botY - (topY + 6), stone);
    px(ctx, x, topY + 6, 2, botY - (topY + 6), hi);
    px(ctx, x + 5, topY + 7, archW - 5, 2, '#334155');
    px(ctx, x + 5, topY + 9, 2, 3, '#334155');
    px(ctx, x + archW - 2, topY + 9, 2, 3, '#334155');
  }
}

function drawTiledGround(
  ctx: CanvasRenderingContext2D,
  floorY: number,
  topStrip: string,
  base: string,
  alt: string,
  grout: string,
  tileW = 16
) {
  px(ctx, 0, floorY, BATTLE_PX_W, BATTLE_PX_H - floorY, base);
  px(ctx, 0, floorY, BATTLE_PX_W, 2, topStrip);
  px(ctx, 0, floorY + 2, BATTLE_PX_W, 1, grout);

  for (let y = floorY + 5; y < BATTLE_PX_H; y += 9) {
    px(ctx, 0, y, BATTLE_PX_W, 1, grout);
    const offset = ((y - floorY) / 9) % 2 === 0 ? 0 : Math.floor(tileW / 2);
    for (let x = -offset; x < BATTLE_PX_W; x += tileW) {
      px(ctx, x, y + 1, 1, 8, grout);
      if (hash2d(x, y) > 0.55) {
        px(ctx, x + 2, y + 2, tileW - 4, 5, alt);
      }
    }
  }
}

function drawWaterBand(ctx: CanvasRenderingContext2D, y: number, h: number, deep: string, mid: string, foam: string) {
  px(ctx, 0, y, BATTLE_PX_W, h, deep);
  px(ctx, 0, y, BATTLE_PX_W, 3, mid);
  px(ctx, 0, y + h - 2, BATTLE_PX_W, 2, foam);
}

function drawTorchBrazier(ctx: CanvasRenderingContext2D, x: number, y: number, stemColor = '#334155') {
  px(ctx, x - 2, y - 14, 4, 14, '#1E293B');
  px(ctx, x - 1, y - 14, 2, 14, stemColor);
  px(ctx, x - 4, y - 17, 8, 3, '#0F172A');
  px(ctx, x - 3, y - 16, 6, 2, '#64748B');
}

export function createBattleSceneBackdrop(
  theme: BattleSceneTheme,
  chaosRiftOverlay: boolean
): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = BATTLE_PX_W;
  c.height = BATTLE_PX_H;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  if (theme === 'pelagos_harbor') {
    drawDitherSky(ctx, '#131D38', '#1F3157', '#2E4C73', '#5E859E', 66);
    drawPixelStars(ctx, 36, '#CBD5E1', 18);
    // Moon
    px(ctx, 186, 14, 10, 10, '#FEF08A');
    px(ctx, 188, 12, 6, 14, '#FEF08A');
    px(ctx, 191, 14, 5, 7, '#1F3157');

    // Distant pelagos hills + aqueduct
    drawMountainRidge(ctx, 68, '#1B2B45', '#273D61', [[46, 86, 20], [128, 96, 24], [210, 74, 18]]);
    drawAqueduct(ctx, 94, 204, 46, 68, '#3B4A63', '#586C8E');

    // Valenport Campanile Tower & Domed Basilica (left)
    px(ctx, 16, 22, 14, 54, '#64748B');
    px(ctx, 18, 24, 10, 52, '#94A3B8');
    px(ctx, 15, 16, 16, 6, '#B45309');
    px(ctx, 18, 11, 10, 5, '#D97706');
    px(ctx, 22, 6, 2, 5, '#FDE047');
    px(ctx, 21, 28, 4, 6, '#0F172A');
    px(ctx, 34, 44, 34, 32, '#78889E');
    px(ctx, 40, 35, 22, 9, '#CBD5E1');
    px(ctx, 46, 31, 10, 4, '#FDE047');

    // Harbor water
    drawWaterBand(ctx, 68, 22, '#134059', '#1D5C7A', '#7DD3FC');

    // Moored galleon silhouette (right)
    px(ctx, 186, 56, 36, 12, '#4A2B18');
    px(ctx, 190, 52, 28, 4, '#6B3E22');
    px(ctx, 198, 26, 2, 30, '#2B180D');
    px(ctx, 212, 32, 2, 24, '#2B180D');
    px(ctx, 189, 30, 14, 14, '#E2E8F0');
    px(ctx, 206, 36, 10, 11, '#CBD5E1');

    // Cobblestone quay floor + bollards
    drawTiledGround(ctx, 88, '#94A3B8', '#334155', '#475569', '#1E293B', 16);
    px(ctx, 14, 82, 6, 8, '#1E293B');
    px(ctx, 16, 81, 2, 3, '#94A3B8');
    px(ctx, 218, 82, 6, 8, '#1E293B');
    px(ctx, 220, 81, 2, 3, '#94A3B8');
  } else if (theme === 'pelagos_aqueduct') {
    drawDitherSky(ctx, '#18253A', '#263B54', '#39556C', '#6F8B8C', 64);
    drawMountainRidge(ctx, 64, '#1F3A32', '#2D5244', [[35, 92, 24], [120, 100, 28], [206, 84, 22]]);
    drawAqueduct(ctx, 8, 232, 38, 70, '#475569', '#6B7E96');
    drawWaterBand(ctx, 70, 18, '#194A5C', '#24667A', '#99F6E4');
    // Reeds
    for (let x = 14; x < 230; x += 28) {
      px(ctx, x, 74, 1, 14, '#15803D');
      px(ctx, x + 3, 76, 1, 12, '#166534');
      px(ctx, x, 72, 2, 3, '#78350F');
    }
    drawPine(ctx, 20, 88, 1.1);
    drawPine(ctx, 220, 88, 1.0);
    drawTiledGround(ctx, 88, '#94A3B8', '#3D4858', '#4F5C6E', '#252D38', 18);
  } else if (theme === 'pelagos_cape') {
    drawDitherSky(ctx, '#0E1729', '#182640', '#243B5C', '#466282', 70);
    drawPixelStars(ctx, 42, '#93C5FD', 20);
    // Stormy sea + sea stacks
    drawWaterBand(ctx, 70, 20, '#0D2940', '#164263', '#BAE6FD');
    px(ctx, 184, 48, 18, 26, '#1E293B');
    px(ctx, 188, 42, 10, 6, '#334155');
    // Mistwatch Lighthouse on left cliff
    px(ctx, 12, 54, 40, 36, '#1E293B');
    px(ctx, 16, 54, 34, 8, '#334155');
    px(ctx, 24, 16, 12, 38, '#E2E8F0');
    px(ctx, 24, 24, 12, 7, '#DC2626');
    px(ctx, 24, 38, 12, 7, '#DC2626');
    px(ctx, 22, 12, 16, 4, '#0F172A');
    px(ctx, 26, 8, 8, 5, '#FDE047');
    drawPine(ctx, 14, 86, 0.9);
    drawPine(ctx, 222, 86, 1.1);
    drawTiledGround(ctx, 88, '#64748B', '#283244', '#334155', '#171E29', 16);
  } else if (theme === 'pelagos_lagoon') {
    drawDitherSky(ctx, '#122238', '#1A3554', '#265378', '#4F889E', 68);
    drawMountainRidge(ctx, 68, '#1B3A4B', '#27546B', [[54, 90, 22], [186, 98, 25]]);
    // Occupied Harbor Walls & Clock Tower
    px(ctx, 136, 46, 92, 24, '#3F4B5E');
    for (let x = 138; x < 226; x += 10) {
      px(ctx, x, 41, 6, 5, '#526078');
    }
    px(ctx, 164, 22, 18, 48, '#475569');
    px(ctx, 162, 16, 22, 6, '#991B1B');
    px(ctx, 170, 29, 6, 6, '#FEF08A');
    // Tattered corsair banner
    px(ctx, 146, 50, 5, 14, '#7F1D1D');
    px(ctx, 202, 50, 5, 14, '#7F1D1D');
    // Lagoon water + coral rocks
    drawWaterBand(ctx, 70, 18, '#0E4B5C', '#147082', '#67E8F9');
    px(ctx, 56, 75, 12, 7, '#F43F5E');
    px(ctx, 60, 72, 4, 3, '#FB7185');
    drawTiledGround(ctx, 88, '#CBD5E1', '#475569', '#5A687D', '#293342', 16);
  } else if (theme === 'pelagos_arsenal') {
    drawDitherSky(ctx, '#22101B', '#3E1928', '#6B2832', '#B45339', 70);
    // Sunlit-ember dusk clouds
    px(ctx, 32, 24, 34, 4, '#9A3412');
    px(ctx, 144, 18, 42, 5, '#7C2D12');
    drawMountainRidge(ctx, 70, '#2B1620', '#45202E', [[42, 88, 22], [148, 108, 26], [216, 70, 18]]);
    // Solstice Fortified Bastion + Terracotta Guild Halls
    px(ctx, 18, 48, 66, 28, '#44353B');
    px(ctx, 14, 42, 74, 6, '#9A3412');
    px(ctx, 142, 40, 82, 36, '#3A2D33');
    for (let x = 144; x < 222; x += 12) {
      px(ctx, x, 34, 7, 6, '#57434B');
    }
    px(ctx, 178, 18, 16, 22, '#4A3840');
    px(ctx, 176, 13, 20, 5, '#B91C1C');
    drawWaterBand(ctx, 74, 14, '#3B1D26', '#5E2A33', '#F97316');
    drawTiledGround(ctx, 88, '#78716C', '#2B2427', '#3D3135', '#181214', 16);
    drawTorchBrazier(ctx, 26, 88, '#F97316');
    drawTorchBrazier(ctx, 214, 88, '#F97316');
  } else if (theme === 'pelagos_alpine') {
    drawDitherSky(ctx, '#0B1026', '#151E3F', '#203263', '#42608F', 74);
    drawPixelStars(ctx, 48, '#E0F2FE', 30);
    // Aurora ribbon
    px(ctx, 28, 18, 86, 3, '#34D399');
    px(ctx, 44, 15, 72, 2, '#2DD4BF');
    // Snow peaks
    drawMountainRidge(
      ctx,
      74,
      '#273B59',
      '#3B5780',
      [[34, 88, 44], [108, 96, 52], [198, 90, 48]],
      true
    );
    // Icy Arctic Shore & Drifting Sea-Ice Floes
    drawWaterBand(ctx, 74, 14, '#0D2F4A', '#1B5A7D', '#BAE6FD');
    px(ctx, 36, 78, 18, 4, '#E0F2FE');
    px(ctx, 40, 76, 10, 2, '#BAE6FD');
    px(ctx, 118, 79, 24, 4, '#E0F2FE');
    px(ctx, 124, 77, 12, 2, '#7DD3FC');
    // Frostcrown Citadel Spire & Viaduct
    drawAqueduct(ctx, 8, 108, 56, 88, '#334155', '#64748B');
    px(ctx, 154, 26, 46, 62, '#1E293B');
    px(ctx, 158, 28, 38, 60, '#334155');
    px(ctx, 166, 12, 22, 16, '#475569');
    px(ctx, 172, 4, 10, 8, '#7DD3FC');
    px(ctx, 172, 36, 10, 14, '#0B1120');
    px(ctx, 174, 38, 6, 10, '#38BDF8');
    drawPine(ctx, 20, 88, 1.0, true);
    drawPine(ctx, 224, 88, 1.15, true);
    drawTiledGround(ctx, 88, '#BAE6FD', '#314259', '#415875', '#1B2638', 16);
  } else if (theme === 'pelagos_highlands') {
    drawDitherSky(ctx, '#162536', '#213B4D', '#2F575E', '#5F8F7D', 68);
    drawMountainRidge(ctx, 72, '#1B4332', '#2D6A4F', [[52, 110, 26], [156, 120, 32], [220, 80, 20]]);
    // Granary Mill & Village Roofs
    px(ctx, 168, 44, 24, 34, '#64748B');
    px(ctx, 164, 38, 32, 6, '#92400E');
    px(ctx, 179, 24, 2, 26, '#E2E8F0');
    px(ctx, 168, 35, 24, 2, '#E2E8F0');
    drawPine(ctx, 26, 88, 1.2);
    drawPine(ctx, 44, 88, 0.9);
    drawPine(ctx, 218, 88, 1.1);
    drawTiledGround(ctx, 88, '#84CC16', '#334155', '#475569', '#1E293B', 16);
  } else if (theme === 'pelagos_cove') {
    drawDitherSky(ctx, '#090F1E', '#111C33', '#1B2D4B', '#334C6E', 66);
    drawPixelStars(ctx, 38, '#FDE047', 16);
    // Sea-cave arches
    px(ctx, 0, 0, 38, 88, '#161E2E');
    px(ctx, 202, 0, 38, 88, '#161E2E');
    px(ctx, 0, 0, BATTLE_PX_W, 14, '#161E2E');
    px(ctx, 38, 14, 18, 12, '#1E293B');
    px(ctx, 184, 14, 18, 12, '#1E293B');
    drawWaterBand(ctx, 68, 20, '#0C354A', '#13506B', '#38BDF8');
    // Timber dock floor + crates
    drawTiledGround(ctx, 88, '#92400E', '#4A2B18', '#5C3720', '#2B180D', 20);
    px(ctx, 18, 78, 12, 10, '#78350F');
    px(ctx, 20, 80, 8, 6, '#B45309');
    drawTorchBrazier(ctx, 44, 88, '#FBBF24');
    drawTorchBrazier(ctx, 196, 88, '#FBBF24');
  } else if (theme === 'pelagos_sanctuary') {
    drawDitherSky(ctx, '#0A1329', '#112247', '#1B3A6B', '#38BDF8', 68);
    drawPixelStars(ctx, 40, '#BAE6FD', 24);
    drawWaterBand(ctx, 68, 22, '#0C304D', '#16527A', '#7DD3FC');
    // Broken Marble Sea Colonnade
    [34, 72, 168, 206].forEach((cx, idx) => {
      const h = idx % 2 === 0 ? 44 : 32;
      px(ctx, cx, 88 - h, 10, h, '#94A3B8');
      px(ctx, cx + 2, 88 - h, 4, h, '#CBD5E1');
      px(ctx, cx - 2, 88 - h, 14, 4, '#E2E8F0');
    });
    drawTiledGround(ctx, 88, '#E0F2FE', '#334E68', '#486581', '#1E3246', 18);
  } else if (theme === 'glass_tide_cathedral') {
    // Sunken Gothic Glass-Tide Cathedral Interior
    drawDitherSky(ctx, '#070B19', '#0D1730', '#16274C', '#243C6B', 76);
    drawPixelStars(ctx, 30, '#BAE6FD', 14);
    // Pointed Vaulted Arches & Back Nave Wall
    px(ctx, 0, 0, BATTLE_PX_W, 10, '#0E1528');
    px(ctx, 18, 10, 204, 78, '#131D36');
    // Central Rose Window (Stained Glass)
    px(ctx, 104, 16, 32, 32, '#090E1C');
    px(ctx, 106, 18, 28, 28, '#1E293B');
    px(ctx, 110, 22, 20, 20, '#38BDF8');
    px(ctx, 114, 24, 12, 16, '#818CF8');
    px(ctx, 117, 27, 6, 10, '#F43F5E');
    px(ctx, 119, 30, 2, 4, '#FEF08A');
    // Flanking Gothic Lancet Stained-Glass Windows
    [34, 66, 162, 194].forEach((wx, idx) => {
      px(ctx, wx, 24, 14, 42, '#090E1C');
      px(ctx, wx + 3, 20, 8, 6, '#090E1C');
      px(ctx, wx + 2, 26, 10, 38, idx % 2 === 0 ? '#0284C7' : '#6D28D9');
      px(ctx, wx + 4, 23, 6, 38, idx % 2 === 0 ? '#7DD3FC' : '#C084FC');
      px(ctx, wx + 2, 40, 10, 2, '#0F172A');
      px(ctx, wx + 6, 23, 2, 40, '#0F172A');
    });
    // Sunken Stone Colonnade Pillars
    [12, 52, 92, 140, 180, 220].forEach((pxX) => {
      px(ctx, pxX, 10, 10, 78, '#1E293B');
      px(ctx, pxX + 2, 10, 4, 78, '#334155');
      px(ctx, pxX - 2, 82, 14, 6, '#475569');
      px(ctx, pxX - 2, 10, 14, 4, '#475569');
    });
    // Hanging Censers & Candle Stands
    [82, 156].forEach((cx) => {
      px(ctx, cx, 10, 1, 20, '#64748B');
      px(ctx, cx - 2, 30, 5, 5, '#475569');
      px(ctx, cx - 1, 35, 3, 2, '#F59E0B');
    });
    drawTorchBrazier(ctx, 30, 88, '#94A3B8');
    drawTorchBrazier(ctx, 210, 88, '#94A3B8');
    // Glacial Mirror-Ice Nave Floor
    drawTiledGround(ctx, 88, '#7DD3FC', '#17233B', '#223357', '#0B1120', 18);
  } else if (theme === 'terravora_petra') {
    // Nabataean Petra Rose-Sandstone Cliff Sanctuary + Colossal Basalt Colonnades + Canyon Viaduct
    drawDitherSky(ctx, '#1F0F13', '#421C1B', '#7C3221', '#D97736', 70);
    // Distant terracotta canyon mesas
    px(ctx, 0, 48, 52, 40, '#6B2C1F');
    px(ctx, 190, 42, 50, 46, '#5A2419');
    // Rock-Cut Petra Rose-Sandstone Facade (right-center cliff face)
    px(ctx, 134, 16, 76, 72, '#9A4634');
    px(ctx, 142, 22, 60, 66, '#C46850');
    // Upper Tholos Urn + Triangular Pediment
    px(ctx, 162, 18, 20, 12, '#D97E65');
    px(ctx, 168, 12, 8, 6, '#F59E0B');
    for (let r = 0; r < 9; r++) {
      px(ctx, 146 + r * 2, 34 - r, 52 - r * 4, 1, '#E08B72');
    }
    px(ctx, 144, 35, 56, 4, '#E7A977');
    // 4 Carved Columns + Dark Sanctuary Portal
    [147, 157, 183, 193].forEach((colX) => {
      px(ctx, colX, 39, 4, 49, '#D8826B');
      px(ctx, colX - 1, 38, 6, 3, '#FBBF24');
    });
    px(ctx, 165, 56, 14, 32, '#1A0F14');
    px(ctx, 168, 60, 8, 28, '#EA580C');
    // Flanking Colossal Basalt Colonnade + Canyon Viaduct arches (left)
    drawAqueduct(ctx, 6, 128, 48, 88, '#443635', '#705852');
    [24, 54, 84].forEach((bx) => {
      px(ctx, bx, 26, 7, 62, '#2B2427');
      px(ctx, bx - 1, 24, 9, 4, '#B45309');
    });
    drawTiledGround(ctx, 88, '#E08B72', '#472B24', '#5E382E', '#241411', 16);
    drawTorchBrazier(ctx, 32, 88, '#F59E0B');
    drawTorchBrazier(ctx, 208, 88, '#F59E0B');
  } else if (theme === 'terravora_ziggurat') {
    // Mesoamerican Stepped Obsidian & Limestone Sun-Stone Ziggurat + Summit Fire Shrine
    drawDitherSky(ctx, '#180B10', '#381518', '#6E261C', '#E07A2E', 72);
    px(ctx, 26, 20, 14, 14, '#FCD34D');
    px(ctx, 29, 23, 8, 8, '#FEF9C3');
    // Stepped Ziggurat Tiers (center-right)
    const zigTiers = [
      [84, 72, 118, 16],
      [96, 58, 94, 14],
      [108, 45, 70, 13],
      [120, 34, 46, 11],
    ];
    zigTiers.forEach(([zx, zy, zw, zh], i) => {
      px(ctx, zx, zy, zw, zh, i % 2 === 0 ? '#27232E' : '#B8644B');
      px(ctx, zx - 1, zy, zw + 2, 2, '#D97706');
    });
    // Central Stairway Ramp + Summit Temple
    for (let st = 0; st < 12; st++) {
      px(ctx, 134 - st * 0.5, 34 + st * 4.5, 18 + st, 4, '#D6B07C');
    }
    px(ctx, 131, 20, 24, 14, '#A8523E');
    px(ctx, 129, 17, 28, 3, '#1B1924');
    px(ctx, 139, 24, 8, 10, '#F97316');
    // Colossal Basalt Serpent-Pillar Colonnade (left)
    [16, 44].forEach((pxX) => {
      px(ctx, pxX, 30, 10, 58, '#262129');
      px(ctx, pxX + 2, 34, 6, 50, '#3F3744');
      px(ctx, pxX - 2, 26, 14, 4, '#D97706');
    });
    drawTiledGround(ctx, 88, '#D97706', '#2B2229', '#3D2E35', '#161116', 16);
    drawTorchBrazier(ctx, 28, 88, '#F97316');
    drawTorchBrazier(ctx, 212, 88, '#F97316');
  } else if (theme === 'aetheris_cathedral') {
    // Byzantine Sky-Cathedral with Gilded Dome, Alabaster Colonnades, Flying Buttresses & Brass-Chain Suspension Bridge
    drawDitherSky(ctx, '#0F2547', '#1C4175', '#2F66A3', '#8CC8EB', 74);
    drawPixelStars(ctx, 32, '#E0F2FE', 14);
    // Cloud Sea Below
    px(ctx, 0, 74, BATTLE_PX_W, 16, '#E2E8F0');
    px(ctx, 0, 80, BATTLE_PX_W, 8, '#CBD5E1');
    // Brass-Chain Suspension Bridge spanning left chasm
    [14, 72].forEach((pyX) => {
      px(ctx, pyX, 42, 6, 46, '#F1F5F9');
      px(ctx, pyX + 1, 38, 4, 4, '#FBBF24');
    });
    for (let x = 20; x < 72; x += 6) {
      const sag = Math.round(Math.sin(((x - 20) / 52) * Math.PI) * 5);
      px(ctx, x, 64 + sag, 5, 2, '#92400E');
      px(ctx, x, 48 + sag, 5, 1, '#F59E0B');
    }
    // Byzantine Basilica Drum & Gilded Dome (right-center)
    px(ctx, 114, 40, 88, 48, '#E2E8F0');
    px(ctx, 132, 24, 52, 16, '#F8FAFC');
    // Gilded Hemi-Dome
    px(ctx, 136, 14, 44, 10, '#F59E0B');
    px(ctx, 142, 9, 32, 6, '#FBBF24');
    px(ctx, 152, 5, 12, 4, '#FDE047');
    px(ctx, 157, 1, 2, 5, '#FEF08A');
    // Flying Buttresses + Clerestory Arches
    px(ctx, 110, 44, 22, 4, '#CBD5E1');
    px(ctx, 118, 40, 14, 4, '#CBD5E1');
    px(ctx, 184, 44, 22, 4, '#CBD5E1');
    px(ctx, 184, 40, 14, 4, '#CBD5E1');
    [122, 140, 158, 176, 194].forEach((cx) => {
      px(ctx, cx, 46, 5, 42, '#CBD5E1');
      px(ctx, cx + 6, 52, 6, 12, '#0284C7');
    });
    drawTiledGround(ctx, 88, '#F8FAFC', '#64748B', '#94A3B8', '#334155', 16);
  } else if (theme === 'aetheris_observatory') {
    // Greco-Astral Observatory with Alabaster Peristyle Colonnades & Giant Brass Astrolabe
    drawDitherSky(ctx, '#0A1936', '#163161', '#265394', '#7CC0E8', 74);
    drawPixelStars(ctx, 48, '#FDE047', 24);
    px(ctx, 0, 74, BATTLE_PX_W, 14, '#E0F2FE');
    // Giant Brass Armillary Sphere / Astrolabe in Sky Center
    px(ctx, 96, 16, 48, 3, '#F59E0B');
    px(ctx, 96, 58, 48, 3, '#F59E0B');
    px(ctx, 94, 19, 3, 39, '#F59E0B');
    px(ctx, 143, 19, 3, 39, '#F59E0B');
    px(ctx, 102, 24, 36, 28, '#38BDF8');
    px(ctx, 105, 26, 30, 24, '#0F2547');
    px(ctx, 117, 34, 6, 8, '#7DD3FC');
    // Alabaster Peristyle Colonnade Flanking Platforms
    [18, 38, 58, 174, 194, 214].forEach((cx) => {
      px(ctx, cx, 34, 6, 54, '#E2E8F0');
      px(ctx, cx + 1, 34, 3, 54, '#F8FAFC');
      px(ctx, cx - 2, 30, 10, 4, '#F59E0B');
    });
    px(ctx, 14, 26, 54, 4, '#CBD5E1');
    px(ctx, 170, 26, 54, 4, '#CBD5E1');
    drawTiledGround(ctx, 88, '#BAE6FD', '#475569', '#64748B', '#1E293B', 18);
  } else {
    // chaos_spire
    drawDitherSky(ctx, '#11061D', '#230A36', '#3B1152', '#7E22CE', 74);
    drawPixelStars(ctx, 56, '#F472B6', 28);
    // Eclipsed Black Sun + Magenta Corona
    px(ctx, 106, 16, 28, 28, '#EC4899');
    px(ctx, 108, 14, 24, 32, '#A855F7');
    px(ctx, 110, 18, 20, 24, '#090412');
    // Floating shattered obsidian monoliths
    px(ctx, 26, 26, 12, 34, '#1E102E');
    px(ctx, 29, 28, 3, 28, '#C084FC');
    px(ctx, 202, 22, 14, 38, '#1E102E');
    px(ctx, 208, 24, 3, 30, '#F43F5E');
    drawMountainRidge(ctx, 88, '#1B0C29', '#32144A', [[40, 80, 32], [120, 100, 36], [202, 84, 34]]);
    drawTiledGround(ctx, 88, '#C084FC', '#170B24', '#26123B', '#0B0412', 16);
    // Glowing rift cracks
    px(ctx, 52, 102, 28, 2, '#E879F9');
    px(ctx, 152, 114, 34, 2, '#F43F5E');
  }

  // Optional Chaos Rift Intrusion fissure sky/floor accent over a Pelagos location
  if (chaosRiftOverlay && theme !== 'chaos_spire') {
    px(ctx, 114, 6, 4, 24, '#E879F9');
    px(ctx, 118, 12, 3, 26, '#F43F5E');
    px(ctx, 115, 14, 2, 18, '#FDF4FF');
    px(ctx, 142, 98, 24, 2, '#C084FC');
    px(ctx, 64, 118, 18, 1, '#F43F5E');
  }

  return c;
}

export function renderAnimatedBattleScene(
  ctx: CanvasRenderingContext2D,
  backdrop: HTMLCanvasElement,
  theme: BattleSceneTheme,
  chaosRiftOverlay: boolean,
  timeMs: number
) {
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, BATTLE_PX_W, BATTLE_PX_H);
  ctx.drawImage(backdrop, 0, 0);

  const tick = Math.floor(timeMs / 180);

  // Shimmering water highlights on coastal Pelagos themes
  if (
    theme === 'pelagos_harbor' ||
    theme === 'pelagos_aqueduct' ||
    theme === 'pelagos_cape' ||
    theme === 'pelagos_lagoon' ||
    theme === 'pelagos_arsenal' ||
    theme === 'pelagos_cove' ||
    theme === 'pelagos_sanctuary'
  ) {
    const waveY = theme === 'pelagos_aqueduct' ? 76 : theme === 'pelagos_arsenal' ? 77 : 74;
    const waveColor =
      theme === 'pelagos_sanctuary'
        ? '#BAE6FD'
        : theme === 'pelagos_arsenal'
        ? '#FDBA74'
        : '#7DD3FC';
    for (let i = 0; i < 10; i++) {
      const wx = ((i * 27 + (tick % 8) * 3) % (BATTLE_PX_W - 12)) + 4;
      const wy = waveY + (i % 3) * 4;
      px(ctx, wx, wy, 5 + (i % 3), 1, waveColor);
    }
  }

  // Lighthouse beacon sweep in Mistwatch
  if (theme === 'pelagos_cape') {
    const beamLen = 58 + (tick % 6) * 4;
    ctx.fillStyle = 'rgba(253, 224, 71, 0.22)';
    ctx.beginPath();
    ctx.moveTo(34, 10);
    ctx.lineTo(34 + beamLen, 2);
    ctx.lineTo(34 + beamLen, 24);
    ctx.closePath();
    ctx.fill();
  }

  // Torch / Brazier flames & rising embers (Pelagos Arsenal/Cove + Terravora Petra/Ziggurat)
  if (
    theme === 'pelagos_arsenal' ||
    theme === 'pelagos_cove' ||
    theme === 'terravora_petra' ||
    theme === 'terravora_ziggurat'
  ) {
    const leftX =
      theme === 'pelagos_cove'
        ? 44
        : theme === 'terravora_petra'
        ? 32
        : theme === 'terravora_ziggurat'
        ? 28
        : 26;
    const rightX =
      theme === 'pelagos_cove'
        ? 196
        : theme === 'terravora_petra'
        ? 208
        : theme === 'terravora_ziggurat'
        ? 212
        : 214;
    const flicker = tick % 2 === 0 ? 0 : 1;
    [leftX, rightX].forEach((bx) => {
      px(ctx, bx - 2, 70 - flicker, 4, 3 + flicker, '#F97316');
      px(ctx, bx - 1, 69 - flicker, 2, 2, '#FEF08A');
    });
    if (
      theme === 'pelagos_arsenal' ||
      theme === 'terravora_petra' ||
      theme === 'terravora_ziggurat'
    ) {
      for (let i = 0; i < 8; i++) {
        const ex = (i * 33 + 18) % BATTLE_PX_W;
        const ey = 86 - ((tick * 2 + i * 11) % 52);
        px(ctx, ex, ey, 1, 1, i % 2 === 0 ? '#FB923C' : '#FDE047');
      }
    }
  }

  // Spinning Greco-Astral Observatory sparks & drifting Aether sky currents
  if (theme === 'aetheris_cathedral' || theme === 'aetheris_observatory') {
    for (let i = 0; i < 8; i++) {
      const cx = (i * 31 + tick * 2) % BATTLE_PX_W;
      const cy = 76 + (i % 3) * 3;
      px(ctx, cx, cy, 8, 1, '#BAE6FD');
    }
    if (theme === 'aetheris_observatory') {
      const angle = (tick % 12) * ((Math.PI * 2) / 12);
      const sx = Math.round(120 + Math.cos(angle) * 20);
      const sy = Math.round(38 + Math.sin(angle) * 14);
      px(ctx, sx, sy, 3, 3, '#FEF08A');
    }
  }

  // Falling snow flurries & frost sparkles in Northern Frozen Shores / Frostcrown Spire
  if (theme === 'pelagos_alpine') {
    for (let i = 0; i < 22; i++) {
      const sx = (i * 17 + tick * (i % 2 === 0 ? 1 : 2)) % BATTLE_PX_W;
      const sy = (i * 11 + tick * 2) % (BATTLE_PX_H - 10);
      px(ctx, sx, sy, i % 4 === 0 ? 2 : 1, 1, i % 5 === 0 ? '#7DD3FC' : '#E0F2FE');
    }
    for (let i = 0; i < 6; i++) {
      const wx = ((i * 39 + (tick % 6) * 2) % (BATTLE_PX_W - 16)) + 6;
      px(ctx, wx, 79 + (i % 2) * 3, 6, 1, '#BAE6FD');
    }
  }

  // Cathedral Candles, Censer Glow & Spectral Abyssal Motes
  if (theme === 'glass_tide_cathedral') {
    const flicker = tick % 2 === 0 ? 0 : 1;
    [30, 210].forEach((bx) => {
      px(ctx, bx - 2, 70 - flicker, 4, 3 + flicker, '#38BDF8');
      px(ctx, bx - 1, 69 - flicker, 2, 2, '#FEF08A');
    });
    [82, 156].forEach((cx) => {
      px(ctx, cx - 1, 34 + flicker, 3, 2, '#FDE047');
    });
    for (let i = 0; i < 12; i++) {
      const mx = (i * 21 + 9) % BATTLE_PX_W;
      const my = 122 - ((tick * 1.5 + i * 13) % 92);
      px(ctx, mx, my, 1, 2, i % 3 === 0 ? '#7DD3FC' : i % 3 === 1 ? '#C084FC' : '#FDE047');
    }
  }

  // Rising Chaos Void Motes
  if (theme === 'chaos_spire' || chaosRiftOverlay) {
    for (let i = 0; i < 10; i++) {
      const mx = (i * 23 + 14) % BATTLE_PX_W;
      const my = 128 - ((tick * 2 + i * 14) % 96);
      px(ctx, mx, my, 1, 2, i % 2 === 0 ? '#E879F9' : '#F43F5E');
    }
  }
}
