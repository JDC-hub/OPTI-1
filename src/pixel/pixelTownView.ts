import { RaidFactionId, SettlementTier, TroopCounts } from '../types/game';
import { RAID_FACTIONS, TROOP_UNIT_IDS, TROOP_UNITS } from '../data/troopData';

export const TOWN_PIXEL_WIDTH = 480;
export const TOWN_PIXEL_HEIGHT = 280;

const INK = '#0B0E14';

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

function hash(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

export interface TownRenderContext {
  townId: string;
  tier: SettlementTier;
  level: number;
  isOccupiedOrCaptured: boolean;
  threatFactionId?: RaidFactionId;
  threatStatus?: 'raid' | 'captured';
  garrison: TroopCounts;
}

function drawHouse(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  roofColor: string,
  wallColor: string,
  lit: boolean
) {
  px(ctx, x, y + 10, w, h, INK);
  px(ctx, x + 2, y + 11, w - 4, h - 2, wallColor);
  // Roof
  for (let r = 0; r < 12; r++) {
    const rw = Math.max(4, w + 4 - r * 2);
    px(ctx, x - 2 + r, y + 10 - r, rw, 1, r % 3 === 0 ? INK : roofColor);
  }
  // Door & window
  px(ctx, x + Math.floor(w / 2) - 4, y + 10 + h - 14, 8, 13, '#451A03');
  px(ctx, x + 6, y + 16, 7, 7, INK);
  px(ctx, x + 7, y + 17, 5, 5, lit ? '#FDE047' : '#334155');
  if (w >= 46) {
    px(ctx, x + w - 13, y + 16, 7, 7, INK);
    px(ctx, x + w - 12, y + 17, 5, 5, lit ? '#FDE047' : '#334155');
  }
}

function drawUnitSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  unitId: string,
  elapsed: number
) {
  const bob = Math.round(Math.abs(Math.sin(elapsed * 5 + x * 0.1)) * 1.5);
  px(ctx, x - 3, y + 4, 7, 2, 'rgba(0,0,0,0.45)');
  px(ctx, x - 3, y - 9 - bob, 6, 12, INK);
  px(ctx, x - 2, y - 8 - bob, 4, 6, color);
  px(ctx, x - 2, y - 12 - bob, 4, 4, '#FDE68A');
  if (unitId === 'cavalry') {
    px(ctx, x - 5, y - 4 - bob, 10, 5, '#B45309');
    px(ctx, x + 4, y - 12 - bob, 1, 9, '#E2E8F0');
  } else if (unitId === 'mage') {
    px(ctx, x + 3, y - 13 - bob, 2, 11, '#38BDF8');
  } else if (unitId === 'ranger') {
    px(ctx, x + 3, y - 9 - bob, 2, 7, '#22C55E');
  } else if (unitId === 'assassin') {
    px(ctx, x - 3, y - 11 - bob, 6, 3, '#581C87');
  } else {
    px(ctx, x + 3, y - 10 - bob, 2, 7, '#E2E8F0');
  }
}

export function renderTownViewFrame(
  ctx: CanvasRenderingContext2D,
  info: TownRenderContext,
  elapsed: number
) {
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, TOWN_PIXEL_WIDTH, TOWN_PIXEL_HEIGHT);

  const isHostile = info.isOccupiedOrCaptured;
  const isNorthern =
    info.townId === 'frostveil_outpost' || info.townId === 'tidehollow';
  const isHarbor =
    info.townId === 'valenport' ||
    info.townId === 'reef_trade_city' ||
    info.townId === 'solstice_harbor' ||
    info.townId === 'saltwind_reach' ||
    info.townId === 'amberfin_pier';

  // 1. Sky backdrop (crimson/violet smoke if captured/occupied, crisp twilight otherwise)
  const skyBands = isHostile
    ? [
        [0, 22, '#1A0B16'],
        [22, 46, '#2D1122'],
        [46, 74, '#45182B'],
        [74, 102, '#5E2034'],
      ]
    : isNorthern
    ? [
        [0, 22, '#0B162C'],
        [22, 46, '#142646'],
        [46, 74, '#1F3B63'],
        [74, 102, '#2B4E7E'],
      ]
    : [
        [0, 22, '#0A1324'],
        [22, 46, '#132340'],
        [46, 74, '#1B3359'],
        [74, 102, '#244572'],
      ];
  skyBands.forEach(([y0, y1, col]) => {
    px(ctx, 0, Number(y0), TOWN_PIXEL_WIDTH, Number(y1) - Number(y0), String(col));
  });

  // Horizon water or snow peaks
  if (isHarbor) {
    px(ctx, 0, 88, TOWN_PIXEL_WIDTH, 22, isHostile ? '#2B1B2E' : '#0E4E6E');
    for (let sx = 8; sx < TOWN_PIXEL_WIDTH; sx += 26) {
      const shimmer = Math.round(Math.sin(elapsed * 2.5 + sx) * 3);
      px(ctx, sx + shimmer, 95, 10, 1, isHostile ? '#F43F5E' : '#7DD3FC');
    }
  } else if (isNorthern) {
    for (let x = 0; x < TOWN_PIXEL_WIDTH; x += 4) {
      const peak = Math.round(70 + Math.sin(x * 0.04) * 14 + Math.cos(x * 0.11) * 6);
      px(ctx, x, peak, 4, 106 - peak, '#334155');
      px(ctx, x, peak, 4, 4, '#E2E8F0');
    }
  }

  // 2. Interior Courtyard Ground (y = 104 .. 230)
  const yardMain = isNorthern ? '#334155' : '#3E5A47';
  const yardStone = isHostile ? '#2D2630' : '#475569';
  px(ctx, 0, 104, TOWN_PIXEL_WIDTH, 130, yardMain);
  px(ctx, 28, 128, TOWN_PIXEL_WIDTH - 56, 84, yardStone);

  // Cobble tile speckles
  for (let py = 132; py < 208; py += 7) {
    for (let pxX = 34; pxX < TOWN_PIXEL_WIDTH - 40; pxX += 14) {
      if (hash(pxX, py) > 0.45) {
        px(ctx, pxX, py, 9, 4, isHostile ? '#3D3240' : '#58687F');
      }
    }
  }

  // 3. Town Interior Architecture (scales visibly with town Tier & Upgrade Level)
  const roofTint = isHostile
    ? '#7F1D1D'
    : info.tier === 'capital'
    ? '#B45309'
    : info.tier === 'city'
    ? '#0369A1'
    : '#9A3412';
  const wallTint = isNorthern ? '#CBD5E1' : '#E7D8C3';

  // Central Keep / Town Hall (grows taller & gains golden trim at Lv.3 & Lv.5)
  const keepW = info.tier === 'capital' ? 104 : info.tier === 'city' ? 88 : 72;
  const keepH = 44 + info.level * 4;
  const keepX = Math.floor(TOWN_PIXEL_WIDTH / 2 - keepW / 2);
  const keepY = 148 - keepH;
  px(ctx, keepX, keepY + 12, keepW, keepH, INK);
  px(ctx, keepX + 2, keepY + 14, keepW - 4, keepH - 4, '#64748B');
  if (info.level >= 3) {
    px(ctx, keepX + 2, keepY + 14, keepW - 4, 4, isHostile ? '#F43F5E' : '#FBBF24');
  }
  for (let r = 0; r < 18; r++) {
    const rw = Math.max(8, keepW + 6 - r * 3);
    px(ctx, keepX - 3 + Math.floor(r * 1.5), keepY + 14 - r, rw, 1, roofTint);
  }
  // Keep Banner
  const bannerColor = isHostile
    ? info.threatFactionId
      ? RAID_FACTIONS[info.threatFactionId].accentHex
      : '#F43F5E'
    : '#B9D86A';
  px(ctx, 239, keepY - 18, 2, 16, '#E2E8F0');
  px(ctx, 241, keepY - 17, 12, 7, bannerColor);
  // Keep Gate
  px(ctx, 231, 134, 18, 24, INK);
  px(ctx, 233, 136, 14, 21, isHostile ? '#450A0A' : '#78350F');

  // Side Interior Buildings (Town Cottages / Guild Halls unlock more at Lv.2 and Lv.4)
  drawHouse(ctx, 48, 114, 44, 34, roofTint, wallTint, !isHostile);
  drawHouse(ctx, 386, 114, 44, 34, roofTint, wallTint, !isHostile);

  if (info.level >= 2 || info.tier !== 'settlement') {
    drawHouse(ctx, 110, 120, 48, 34, roofTint, wallTint, !isHostile);
  }
  if (info.level >= 3 || info.tier === 'capital' || info.tier === 'city') {
    drawHouse(ctx, 320, 120, 48, 34, roofTint, wallTint, !isHostile);
  }
  if (info.level >= 4) {
    // Watchtower spires
    px(ctx, 174, 86, 18, 56, INK);
    px(ctx, 176, 88, 14, 52, '#475569');
    px(ctx, 288, 86, 18, 56, INK);
    px(ctx, 290, 88, 14, 52, '#475569');
  }

  // Harbor Pier if coastal town
  if (isHarbor) {
    px(ctx, 18, 96, 56, 8, '#78350F');
    px(ctx, 404, 96, 56, 8, '#78350F');
  }

  // 4. Stationed Garrison Units Inside the Courtyard (visualizing real troops!)
  const activeUnitList: Array<{ unitId: string; color: string }> = [];
  TROOP_UNIT_IDS.forEach((uid) => {
    const qty = info.garrison[uid] ?? 0;
    const shown = qty === 0 ? 0 : Math.min(3, Math.max(1, Math.ceil(qty / 6)));
    for (let i = 0; i < shown; i++) {
      activeUnitList.push({ unitId: uid, color: TROOP_UNITS[uid].accentHex });
    }
  });
  if (!isHostile) {
    activeUnitList.slice(0, 12).forEach((u, idx) => {
      const patrolX = 74 + idx * 30 + Math.round(Math.sin(elapsed * 1.4 + idx) * 8);
      const patrolY = 178 + (idx % 2) * 14;
      drawUnitSprite(ctx, patrolX, patrolY, u.color, u.unitId, elapsed);
    });
  } else {
    // Hostile invaders occupying courtyard
    const enemyHex = info.threatFactionId
      ? RAID_FACTIONS[info.threatFactionId].accentHex
      : '#F43F5E';
    for (let i = 0; i < 6; i++) {
      const ex = 90 + i * 58 + Math.round(Math.cos(elapsed * 2 + i) * 6);
      drawUnitSprite(ctx, ex, 184 + (i % 2) * 10, enemyHex, 'cavalry', elapsed);
    }
  }

  // 5. Fortified Outer Wall & Gatehouse Foreground (y = 200 .. 264)
  const wallHeight = 28 + info.level * 5;
  const wallTopY = 256 - wallHeight;
  const stoneMain =
    info.level >= 4 ? '#94A3B8' : info.level >= 2 ? '#64748B' : '#78716C';
  const stoneDark =
    info.level >= 4 ? '#475569' : info.level >= 2 ? '#334155' : '#44403C';

  // Exterior grass moat / road outside wall
  px(ctx, 0, 256, TOWN_PIXEL_WIDTH, 24, '#294832');
  px(ctx, 206, 256, 68, 24, '#6B4C35');

  // Main Fortified Wall Body
  px(ctx, 0, wallTopY, TOWN_PIXEL_WIDTH, wallHeight, INK);
  px(ctx, 0, wallTopY + 2, TOWN_PIXEL_WIDTH, wallHeight - 4, stoneMain);
  px(ctx, 0, wallTopY + Math.floor(wallHeight * 0.55), TOWN_PIXEL_WIDTH, wallHeight * 0.45, stoneDark);

  // Wall Battlements / Crenellations
  for (let bx = 6; bx < TOWN_PIXEL_WIDTH; bx += 20) {
    if (bx > 194 && bx < 276) continue;
    px(ctx, bx, wallTopY - 7, 12, 8, INK);
    px(ctx, bx + 1, wallTopY - 6, 10, 7, stoneMain);
  }

  // Reinforced Corner Bastions
  [16, 428].forEach((bx) => {
    px(ctx, bx, wallTopY - 12, 36, wallHeight + 14, INK);
    px(ctx, bx + 2, wallTopY - 10, 32, wallHeight + 10, stoneMain);
    px(ctx, bx + 2, wallTopY - 10, 32, 4, info.level >= 3 ? '#FBBF24' : '#94A3B8');
  });

  // Rampart Sentries (Rangers / Mages on the wall!)
  const wallSentries = activeUnitList.filter(
    (u) => u.unitId === 'ranger' || u.unitId === 'mage'
  );
  if (!isHostile) {
    wallSentries.slice(0, 4).forEach((s, i) => {
      const sx = i < 2 ? 78 + i * 52 : 338 + (i - 2) * 52;
      drawUnitSprite(ctx, sx, wallTopY - 2, s.color, s.unitId, elapsed);
    });
  }

  // Central Gatehouse Arch
  px(ctx, 202, wallTopY - 14, 76, wallHeight + 16, INK);
  px(ctx, 204, wallTopY - 12, 72, wallHeight + 12, stoneMain);
  px(ctx, 218, wallTopY + 4, 44, wallHeight - 4, INK);
  if (isHostile) {
    // Breached / smoking gate
    px(ctx, 220, wallTopY + 6, 40, wallHeight - 6, '#2A0A12');
    const smokeY = Math.round(wallTopY - 12 - ((elapsed * 18) % 24));
    px(ctx, 232, smokeY, 8, 8, 'rgba(244,63,94,0.65)');
    px(ctx, 244, smokeY - 6, 6, 6, 'rgba(251,146,60,0.55)');
  } else {
    px(ctx, 220, wallTopY + 6, 40, wallHeight - 6, '#78350F');
    px(ctx, 239, wallTopY + 6, 2, wallHeight - 6, INK);
  }

  // Active Raid Banner / Warning Pulse on Sky
  if (info.threatStatus === 'raid' && info.threatFactionId) {
    const fCol = RAID_FACTIONS[info.threatFactionId].accentHex;
    ctx.globalAlpha = 0.14 + 0.1 * Math.sin(elapsed * 5);
    px(ctx, 0, 0, TOWN_PIXEL_WIDTH, TOWN_PIXEL_HEIGHT, fCol);
    ctx.globalAlpha = 1;
  }
}
