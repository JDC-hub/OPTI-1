import * as THREE from 'three';

export function hash2D(ix: number, iz: number): number {
  const n = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function smoothNoise2D(x: number, z: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);

  const a = hash2D(ix, iz);
  const b = hash2D(ix + 1, iz);
  const c = hash2D(ix, iz + 1);
  const d = hash2D(ix + 1, iz + 1);

  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

export function fbm2D(x: number, z: number, octaves = 4): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    value += amp * smoothNoise2D(x * freq, z * freq);
    freq *= 2.03;
    amp *= 0.5;
  }
  return value;
}

interface LandLobe {
  x: number;
  z: number;
  rx: number;
  rz: number;
  rot: number;
  height: number;
}

/**
 * Vast unified Pelagos continent (~2.5x larger), anchored by Valenport's Golden Horn
 * peninsula in the south, Reef Trade City in the far northwest, Solstice Harbor in
 * the northeast, and the Alpine peaks of Frostcrown Spire in the north.
 */
const LAND_LOBES: LandLobe[] = [
  // South-Central Valenport Capital Peninsula & Aqueduct Foothills
  { x: -50, z: 40, rx: 56, rz: 42, rot: -0.22, height: 2.85 },
  // Galata / Pera Opposing Headland on the SW bank of the Golden Horn
  { x: -83, z: 51, rx: 22, rz: 16, rot: 0.25, height: 2.35 },
  // Western Cape (Mistwatch Lighthouse)
  { x: -96, z: 42, rx: 26, rz: 19, rot: 0.24, height: 2.4 },
  // Southern Pearl Spit (Shellcove)
  { x: -48, z: 72, rx: 22, rz: 16, rot: 0.08, height: 1.9 },
  // Far Northwestern Reef Cove Peninsula (Reef Trade City)
  { x: -102, z: -16, rx: 36, rz: 28, rot: 0.22, height: 3.1 },
  // Northwestern Fjord Coast (Tidehollow)
  { x: -108, z: -44, rx: 28, rz: 22, rot: -0.25, height: 2.9 },
  // Northwestern Mirror Lake Basin (Glass-Tide Cathedral)
  { x: -68, z: -46, rx: 36, rz: 30, rot: 0.14, height: 4.6 },
  // North-Central Alpine Highlands (Frostcrown Spire base & Frostveil)
  { x: -16, z: -46, rx: 52, rz: 36, rot: 0.12, height: 5.8 },
  // Central Sweeping River Valley & Reedford Crossing
  { x: -12, z: 16, rx: 54, rz: 40, rot: -0.35, height: 2.9 },
  // East-Central Caravan Basin (Lumenbrook & Gloomwake Hills)
  { x: 28, z: 4, rx: 52, rz: 38, rot: 0.24, height: 3.3 },
  // Southeastern Peninsula (Amberfin Pier)
  { x: 46, z: 36, rx: 32, rz: 24, rot: -0.28, height: 2.4 },
  // Far Northeastern Sunlit Headlands & Waterfront Peninsula (Solstice Harbor)
  { x: 42, z: -20, rx: 35, rz: 30, rot: -0.22, height: 3.2 },
  { x: 60, z: -24, rx: 16, rz: 14, rot: -0.25, height: 2.3 },
  { x: 24, z: -48, rx: 34, rz: 26, rot: 0.35, height: 4.1 },
  // Eastern Salt Cliffs (Saltwind Reach peninsula)
  { x: 78, z: -4, rx: 21, rz: 17, rot: -0.3, height: 2.6 },
  // Hidden Offshore Smuggler's Cove Island (far southwest off Mistwatch)
  { x: -124, z: 62, rx: 12.5, rz: 9.5, rot: -0.38, height: 2.1 },
  // Scenic Outer Sea Stacks & Islets
  { x: 108, z: -38, rx: 14, rz: 11, rot: -0.45, height: 2.5 },
  { x: -136, z: -30, rx: 15, rz: 12, rot: 0.2, height: 2.4 },
  { x: -10, z: 72, rx: 16, rz: 12, rot: 0.35, height: 2.1 },
  // Bandit & Darkness Faction HQ Strongholds
  { x: 10, z: 40, rx: 16, rz: 14, rot: 0.2, height: 3.8 },
  { x: -44, z: -44, rx: 18, rz: 15, rot: -0.25, height: 4.4 },
];

/**
 * Continent 2: Terravora (Earth — Canyon & Monolith Dominion)
 * Expanded SE of Pelagos across the Amberfin Strait (X: 150..525, Z: 0..298)
 * with a sweeping Southern Imperial Basin for the 2.5x triple-walled Iron Bastion.
 */
const EARTH_LOBES: LandLobe[] = [
  // Western Strait Gatehouse & Ferry Peninsula (Canyon Ward & Sandstone Crossing)
  { x: 184, z: 74, rx: 40, rz: 48, rot: 0.22, height: 3.8 },
  { x: 186, z: 24, rx: 32, rz: 26, rot: -0.3, height: 3.6 },
  // Southwestern Clay Shelf & Ochre Terrace
  { x: 186, z: 162, rx: 46, rz: 56, rot: -0.16, height: 4.1 },
  // Colossal Southern Imperial Basin (2.5x Iron Bastion at [242, 232] + Obsidian Roots [316, 268])
  { x: 256, z: 232, rx: 86, rz: 66, rot: 0.08, height: 4.4 },
  // Heart of Terravora: Great Sun-Stone Pyramid Plateau [286, 108]
  { x: 282, z: 108, rx: 72, rz: 58, rot: 0.1, height: 5.5 },
  // Northern Canyon Rim & Slaghammer / Redrock Crossing
  { x: 282, z: 32, rx: 62, rz: 36, rot: -0.14, height: 5.1 },
  // Reserved NE Caldera Shelf (Dungeon 3: [434, 48])
  { x: 432, z: 50, rx: 64, rz: 46, rot: 0.18, height: 5.8 },
  // Southern Jade Basin, The Deep Mines, Jade Fault Sanctum & Mudjaw Mesas
  { x: 356, z: 210, rx: 74, rz: 62, rot: 0.12, height: 4.9 },
  // Eastern Quarry Plateaus & Cragspire Metropolis [404, 134]
  { x: 404, z: 132, rx: 72, rz: 60, rot: -0.18, height: 6.1 },
  // Far-East Sunforge Citadel & Quarry Cliffs (out to X: 525)
  { x: 478, z: 118, rx: 56, rz: 56, rot: 0.2, height: 5.6 },
  // Split Mesa Crag Finale Peak [502, 74]
  { x: 500, z: 74, rx: 30, rz: 26, rot: -0.2, height: 6.4 },
  // Southeastern Basalt Sea-Stack & Coastal Shelves (X up to 510, Z up to 240)
  { x: 466, z: 196, rx: 52, rz: 48, rot: -0.24, height: 5.0 },
];

/**
 * Continent V: Pyrothar (The Fire Continent) — Giant C-shaped volcanic crescent
 * west of Pelagos, encompassing Pelagos's entire western side at ~2.5x Pelagos scale.
 */
const FIRE_CRESCENT_LOBES: LandLobe[] = [
  // Northern Crescent Horn curving east above NW Pelagos
  { x: -185, z: -178, rx: 64, rz: 36, rot: 0.34, height: 4.9 },
  { x: -274, z: -146, rx: 68, rz: 44, rot: 0.48, height: 5.6 },
  // Western Caldera Arc & Spine (main volcanic massif)
  { x: -348, z: -76, rx: 66, rz: 58, rot: 0.28, height: 6.4 },
  { x: -378, z: 8, rx: 74, rz: 74, rot: 0.0, height: 7.2 },
  { x: -348, z: 92, rx: 66, rz: 58, rot: -0.28, height: 6.2 },
  // Southern Crescent Horn curving east below SW Pelagos
  { x: -272, z: 156, rx: 68, rz: 44, rot: -0.46, height: 5.5 },
  { x: -182, z: 184, rx: 66, rz: 36, rot: -0.32, height: 4.8 },
];

/**
 * Continent IV: Vaelor · Land of the Free (Non-Elemental Sovereign Harbor)
 * South of Pelagos across open sea, west of Terravora's Iron Bastion.
 */
const FREE_CITY_LOBES: LandLobe[] = [
  { x: 25, z: 196, rx: 52, rz: 40, rot: -0.14, height: 3.6 },
  { x: -18, z: 210, rx: 28, rz: 22, rot: 0.3, height: 2.9 },
  { x: 66, z: 184, rx: 26, rz: 22, rot: -0.25, height: 3.1 },
];

/**
 * Continent VI: Solis-Aurelia · Center of the Light
 * Large luminous eastern island continent where the Center of the Light exists.
 */
const LIGHT_CENTER_LOBES: LandLobe[] = [
  { x: 595, z: -24, rx: 72, rz: 66, rot: 0.16, height: 6.2 },
  { x: 642, z: 22, rx: 42, rz: 36, rot: -0.25, height: 4.8 },
  { x: 558, z: -72, rx: 38, rz: 32, rot: 0.28, height: 5.0 },
];

const STONEVEIN_GORGE_SPINE: Array<[number, number, number]> = [
  [158, 108, 6.2],
  [200, 106, 5.4],
  [238, 106, 5.6],
  [264, 134, 5.0],
  [314, 130, 4.6],
  [364, 106, 4.2],
];

function smoothEllipticalLobe(wx: number, wz: number, lobe: LandLobe): number {
  const dx = wx - lobe.x;
  const dz = wz - lobe.z;
  const cosR = Math.cos(lobe.rot);
  const sinR = Math.sin(lobe.rot);
  const lx = (dx * cosR - dz * sinR) / lobe.rx;
  const lz = (dx * sinR + dz * cosR) / lobe.rz;
  const normSq = lx * lx + lz * lz;
  if (normSq >= 1.35) return 0;
  const falloff = Math.max(0, 1 - normSq * 0.74);
  return falloff * falloff * (3 - 2 * falloff);
}

function flattenTerrace(
  h: number,
  x: number,
  z: number,
  tx: number,
  tz: number,
  radius: number,
  targetH: number,
  strength = 0.9
): number {
  const d = Math.hypot(x - tx, z - tz);
  if (d >= radius) return h;
  const blend = 1 - d / radius;
  return THREE.MathUtils.lerp(h, targetH, blend * blend * strength);
}

/**
 * Computes minimum distance and progress `t` to a polyline spine for carving
 * curved Constantinople Golden Horn estuaries and fjords.
 */
function distanceToSpine(
  x: number,
  z: number,
  pts: Array<[number, number, number]>
): { dist: number; halfWidth: number; depth: number } {
  let bestDist = 9999;
  let bestHW = 4;
  let bestDepth = 5;

  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az, aw] = pts[i];
    const [bx, bz, bw] = pts[i + 1];
    const vx = bx - ax;
    const vz = bz - az;
    const lenSq = vx * vx + vz * vz || 1;
    const u = THREE.MathUtils.clamp(((x - ax) * vx + (z - az) * vz) / lenSq, 0, 1);
    const px = ax + vx * u;
    const pz = az + vz * u;
    const d = Math.hypot(x - px, z - pz);
    const hw = THREE.MathUtils.lerp(aw, bw, u);
    const normalized = d / hw;
    if (normalized < bestDist / bestHW) {
      bestDist = d;
      bestHW = hw;
      // Deeper toward the harbor mouth (i=0), gently shallower at inner horn tip
      const tGlobal = (i + u) / (pts.length - 1);
      bestDepth = THREE.MathUtils.lerp(7.4, 4.6, tGlobal);
    }
  }
  return { dist: bestDist, halfWidth: bestHW, depth: bestDepth };
}

// Solstice Harbor Open Eastern Gulf Spine: sweeps directly from the open NE ocean
// right up against Solstice Harbor's seawalls and pier ([64, -26]).
const SOLSTICE_GULF_SPINE: Array<[number, number, number]> = [
  [102, -52, 24.0],
  [88, -42, 18.0],
  [77, -33, 12.5],
  [74.2, -31.2, 5.8],
];

// Golden Horn Estuary Spine: wide sea mouth SW of Valenport curving deep NW between
// Valenport's triangular peninsula and the Galata/Pera headland.
const GOLDEN_HORN_SPINE: Array<[number, number, number]> = [
  [-63.5, 67.5, 9.5], // Outer Golden Horn mouth opening to southern sea
  [-67.5, 57.5, 7.6], // Inner chain entrance between Seraglio Point & Galata
  [-72.0, 48.5, 6.2], // Main sheltered Golden Horn anchorage beside Valenport sea-walls
  [-76.5, 39.5, 4.9], // Upper curved Horn (crossed by arched stone bridge)
  [-80.5, 30.5, 3.6], // Inner Horn freshwater basin
];

/**
 * Computes organic elevation across Pelagos (west) and Terravora Earth Dominion (southeast),
 * including the Golden Horn estuary, Valenport peninsula, Frostcrown peaks,
 * Stonevein Gorge canyon terraces, and Deepcore Vault chasm.
 */
export function getTerrainHeight(x: number, z: number, _chaosUnlocked = false): number {
  const warpX =
    (fbm2D(x * 0.01 + 3.1, z * 0.01 - 1.7, 3) - 0.5) * 28.0 +
    (fbm2D(x * 0.036 - 2.3, z * 0.036 + 4.1, 2) - 0.5) * 7.5;
  const warpZ =
    (fbm2D(x * 0.01 - 5.4, z * 0.01 + 2.8, 3) - 0.5) * 28.0 +
    (fbm2D(x * 0.036 + 6.2, z * 0.036 - 1.9, 2) - 0.5) * 7.5;

  const wx = x + warpX;
  const wz = z + warpZ;

  let landMask = 0;
  let elevSum = 0;
  let weightSum = 0.0001;
  let regionKind: 'pelagos' | 'earth' | 'fire' | 'free_city' | 'light_center' = 'pelagos';

  const evalLobes = (lobes: LandLobe[]) => {
    for (let i = 0; i < lobes.length; i++) {
      const lobe = lobes[i];
      const m = smoothEllipticalLobe(wx, wz, lobe);
      if (m > 0) {
        landMask = Math.max(landMask, m);
        const w = m * m + 0.01;
        elevSum += lobe.height * (0.48 + 0.52 * m) * w;
        weightSum += w;
      }
    }
  };

  if (x < -156 || (x < -130 && Math.abs(z) > 105)) {
    regionKind = 'fire';
    evalLobes(FIRE_CRESCENT_LOBES);
  } else if (x >= -78 && x < 126 && z >= 122) {
    regionKind = 'free_city';
    evalLobes(FREE_CITY_LOBES);
  } else if (x >= 534 && z < 48) {
    regionKind = 'light_center';
    evalLobes(LIGHT_CENTER_LOBES);
  } else if (x < 134) {
    regionKind = 'pelagos';
    evalLobes(LAND_LOBES);
  } else {
    regionKind = 'earth';
    evalLobes(EARTH_LOBES);
  }

  const isEarthRegion = regionKind === 'earth';
  const ridgeNoise = 1 - Math.abs(fbm2D(x * 0.019 + 11.2, z * 0.019 - 4.3, 4) * 2 - 1);
  const detailNoise = fbm2D(x * 0.045 - 7.1, z * 0.045 + 9.3, 3) - 0.5;

  let h = -3.9;
  if (landMask > 0.06) {
    const baseElev = elevSum / weightSum;
    const ridgeScale = regionKind === 'fire' ? 5.2 : isEarthRegion ? 4.8 : regionKind === 'light_center' ? 4.0 : 3.4;
    const ridgeBoost = Math.pow(ridgeNoise, 2) * ridgeScale * Math.max(0, landMask - 0.25);
    h = -2.2 + landMask * (2.3 + baseElev) + ridgeBoost + detailNoise * 1.25;
    // Terraced canyon plateaus on Earth (quantize subtly into stepped mesa shelves)
    if (isEarthRegion && h > 1.8) {
      const step = Math.round(h / 1.45) * 1.45;
      h = THREE.MathUtils.lerp(h, step, 0.34);
    }
  } else {
    h = -3.9 + detailNoise * 0.65;
  }

  // Deepen the seabed abyss directly beneath the Central Ocean Breach Portal [132, -74]
  const dPortalAbyss = Math.hypot(x - 132, z + 74);
  if (dPortalAbyss < 34) {
    h = Math.min(h, -4.8 - (1 - dPortalAbyss / 34) * 3.5);
  }

  if (regionKind === 'fire') {
    // Carve inner caldera bay & level central Cinder Forge terrace
    h = flattenTerrace(h, x, z, -365, 8, 18.0, 5.2, 0.92);
    return h;
  }
  if (regionKind === 'free_city') {
    h = flattenTerrace(h, x, z, 25, 196, 14.0, 2.5, 0.92);
    return h;
  }
  if (regionKind === 'light_center') {
    h = flattenTerrace(h, x, z, 595, -24, 18.0, 5.6, 0.92);
    return h;
  }

  // --- The Fallen Crown Sunken Impact Reef Shelf beneath Aetheris (z < -30) ---
  if (x > 282 && x < 352 && z > -106 && z < -36) {
    const dFallen = Math.hypot(x - 316, z + 72);
    if (dFallen < 27.0) {
      if (dFallen < 14.5) {
        const core = 1 - dFallen / 14.5;
        h = Math.max(h, -0.4 + core * 2.8);
      } else {
        const ring = Math.sin(((dFallen - 14.5) / 12.5) * Math.PI);
        h = Math.max(h, -1.8 + ring * 2.45);
      }
    }
  }

  // --- Earth Dominion (Terravora) Canyon, Gorge, Pyramid & Dungeon Reserves (x >= 134) ---
  if (isEarthRegion) {
    if (x > 148 && x < 395 && z > 88 && z < 152) {
      const gorge = distanceToSpine(x, z, STONEVEIN_GORGE_SPINE);
      if (gorge.dist < gorge.halfWidth) {
        const cut = 1 - gorge.dist / gorge.halfWidth;
        const smoothCut = cut * cut * (3 - 2 * cut);
        h -= smoothCut * 4.2;
      }
    }

    // Dungeon 3 Basin: Obsidian Sunforge Core at [434, 48]
    const dDun3 = Math.hypot(x - 434, z - 48);
    if (dDun3 < 24.0) {
      if (dDun3 < 13.5) {
        const bowl = 1 - dDun3 / 13.5;
        h = THREE.MathUtils.lerp(h, 2.2, Math.min(1, bowl * 1.15));
      } else {
        const rim = Math.sin(((dDun3 - 13.5) / 10.5) * Math.PI);
        h += rim * 4.2;
      }
    }

    // Dungeon 2 Basin: Jade Fault Sanctum at [362, 194]
    const dDun2 = Math.hypot(x - 362, z - 194);
    if (dDun2 < 23.0) {
      if (dDun2 < 12.5) {
        const bowl = 1 - dDun2 / 12.5;
        h = THREE.MathUtils.lerp(h, 1.95, Math.min(1, bowl * 1.15));
      } else {
        const rim = Math.sin(((dDun2 - 12.5) / 10.5) * Math.PI);
        h += rim * 3.9;
      }
    }

    // Sculpt smooth bedrock terraces under Terravora landmarks
    h = flattenTerrace(h, x, z, 286, 108, 21.0, 4.45, 0.96); // Central Great Sun-Stone Pyramid (Dungeon 1)
    h = flattenTerrace(h, x, z, 242, 232, 54.0, 4.1, 0.98); // Iron Bastion (2.5x Triple-Walled Capital)
    h = flattenTerrace(h, x, z, 336, 146, 12.0, 4.5, 0.93); // The Deep Mines (Sub-100 Tower)
    h = flattenTerrace(h, x, z, 178, 52, 10.5, 3.2, 0.92); // Canyon Ward
    h = flattenTerrace(h, x, z, 404, 134, 11.5, 5.1, 0.92); // Cragspire City
    h = flattenTerrace(h, x, z, 476, 118, 11.5, 4.9, 0.92); // Sunforge Citadel
    h = flattenTerrace(h, x, z, 316, 268, 9.6, 3.4, 0.9); // Obsidian Roots Temple
    h = flattenTerrace(h, x, z, 164, 114, 6.5, 1.95, 0.9); // Sandstone Crossing
    h = flattenTerrace(h, x, z, 208, 142, 6.8, 3.4, 0.9); // Ochre Terrace
    h = flattenTerrace(h, x, z, 308, 44, 6.8, 4.15, 0.9); // Redrock Crossing
    h = flattenTerrace(h, x, z, 344, 228, 7.0, 3.65, 0.9); // Mossforge Hollow
    h = flattenTerrace(h, x, z, 422, 100, 7.0, 4.5, 0.9); // Amber Quarry
    h = flattenTerrace(h, x, z, 468, 196, 7.0, 3.1, 0.9); // Basalt Reach
    h = flattenTerrace(h, x, z, 264, 24, 7.0, 4.15, 0.92); // Slaghammer Watch
    h = flattenTerrace(h, x, z, 386, 250, 7.0, 3.85, 0.92); // Mudjaw Redoubt
    h = flattenTerrace(h, x, z, 466, 54, 7.2, 4.35, 0.92); // Ironmaw Bastion
    h = flattenTerrace(h, x, z, 178, 16, 5.8, 2.9, 0.9); // Strait Monolith Shrine
    h = flattenTerrace(h, x, z, 344, 96, 5.8, 4.2, 0.9); // Pyramid Sun Obelisk
    h = flattenTerrace(h, x, z, 478, 156, 6.0, 4.1, 0.9); // Jade Plateau Shrine
    h = flattenTerrace(h, x, z, 238, 104, 5.4, 3.1, 0.88); // Stonevein Lift-Bridge
    h = flattenTerrace(h, x, z, 444, 114, 5.6, 4.4, 0.88); // Sunforge Relic Altar
    h = flattenTerrace(h, x, z, 384, 78, 6.8, 4.35, 0.9); // Coppervein Hold
    h = flattenTerrace(h, x, z, 404, 174, 6.8, 4.25, 0.9); // Granite Spire
    h = flattenTerrace(h, x, z, 502, 74, 10.5, 5.2, 0.92); // Split Mesa Crag

    h = flattenTerrace(h, x, z, 152, 150, 5.8, 2.35, 0.9); // Red-Clay Drift (II-2A Optional)
    h = flattenTerrace(h, x, z, 172, 178, 6.4, 2.65, 0.9); // Terracotta Landing
    h = flattenTerrace(h, x, z, 164, 216, 5.8, 2.75, 0.9); // Siltstone Ravine (II-2B Optional)
    h = flattenTerrace(h, x, z, 310, 72, 6.0, 4.1, 0.9); // Sunstone Ridge Pass (II-7A Optional)
    h = flattenTerrace(h, x, z, 316, 192, 6.0, 3.7, 0.9); // Jade Basin Watch (II-15A Optional)

    return h;
  }

  // --- 1. Sculpt High Alpine Mountain Citadel Peak: Frostcrown Spire at [-16, -54] ---
  const dFrost = Math.hypot(x + 16, z + 54);
  if (dFrost < 31.0) {
    const norm = 1 - dFrost / 31.0;
    const peakShape = Math.pow(norm, 1.28);
    const angle = Math.atan2(z + 54, x + 16);
    const crag =
      (Math.sin(angle * 6.0 + 0.7) * 0.7 + (fbm2D(x * 0.085, z * 0.085, 2) - 0.5) * 1.85) *
      (1 - norm * 0.45);
    h += peakShape * 14.5 + crag * norm * 2.6;

    // Upper Citadel Summit Terrace
    if (dFrost < 6.4) {
      const flatBlend = 1 - dFrost / 6.4;
      h = THREE.MathUtils.lerp(h, 18.2, flatBlend * flatBlend * 0.94);
    }
  }

  // --- 2. Sculpt Water/Ice Lore Location: Glass-Tide Cathedral Mirror Basin at [-68, -46] ---
  const dCath = Math.hypot(x + 68, z + 46);
  if (dCath < 17.5) {
    if (dCath < 9.2) {
      const bowl = 1 - dCath / 9.2;
      h = THREE.MathUtils.lerp(h, -0.35, Math.min(1, bowl * 1.25));
    } else {
      const rim = Math.sin(((dCath - 9.2) / 8.3) * Math.PI);
      const angle = Math.atan2(z + 46, x + 68);
      const southGap = angle > 1.0 && angle < 2.2 ? 0.15 : 1.0;
      h += rim * 3.8 * southGap;
    }
  }

  // --- 3. Sculpt Constantinople-Style Golden Horn Estuary & Walled Port Bays ---
  if (x > -92 && x < -48 && z > 22 && z < 78) {
    const horn = distanceToSpine(x, z, GOLDEN_HORN_SPINE);
    if (horn.dist < horn.halfWidth) {
      const cut = 1 - horn.dist / horn.halfWidth;
      const smoothCut = cut * cut * (3 - 2 * cut);
      h -= smoothCut * horn.depth;
    }
  }

  // Solstice Harbor terrace flattened slightly west-biased before carving the open eastern Gulf
  h = flattenTerrace(h, x, z, 63.0, -25.5, 9.2, 1.85, 0.92);

  // Solstice Harbor Open Sea Gulf & Eastern/Western Port Anchorages
  if (x > 58 && z < -12) {
    const gulf = distanceToSpine(x, z, SOLSTICE_GULF_SPINE);
    if (gulf.dist < gulf.halfWidth) {
      const cut = 1 - gulf.dist / gulf.halfWidth;
      const smoothCut = cut * cut * (3 - 2 * cut);
      h -= smoothCut * 7.2;
    }
  }
  const reefLagoonDist = Math.hypot(x + 116, z + 10);
  if (reefLagoonDist < 11.5) {
    const cut = 1 - reefLagoonDist / 11.5;
    h -= cut * cut * 5.6;
  }
  const amberBayDist = Math.hypot(x - 56, z - 46);
  if (amberBayDist < 9.5) {
    const cut = 1 - amberBayDist / 9.5;
    h -= cut * cut * 4.8;
  }

  // --- 4. Shape Valenport Triangular Peninsula, Galata Bank & City Terraces ---
  // Valenport Capital Citadel Peninsula (bordered on W/SW by Golden Horn)
  h = flattenTerrace(h, x, z, -56.5, 46.5, 11.8, 1.95, 0.94);
  // Seraglio Point (Eastern Golden Horn Chain Tower promontory)
  h = flattenTerrace(h, x, z, -54.5, 58.5, 4.6, 1.42, 0.92);
  // Galata / Pera Opposing Fortified Headland & Chain Tower promontory
  h = flattenTerrace(h, x, z, -79.5, 54.0, 6.2, 1.68, 0.92);
  h = flattenTerrace(h, x, z, -75.0, 56.5, 4.2, 1.42, 0.92);

  h = flattenTerrace(h, x, z, -106, -16, 9.6, 1.85, 0.92); // Reef Trade City

  // 8 Minor Settlements + Smuggler's Cove
  h = flattenTerrace(h, x, z, -96, 42, 5.2, 2.05, 0.9); // Mistwatch
  h = flattenTerrace(h, x, z, -114, -44, 5.2, 1.9, 0.9); // Tidehollow
  h = flattenTerrace(h, x, z, -26, -24, 5.6, 2.8, 0.9); // Frostveil Outpost
  h = flattenTerrace(h, x, z, -14, 18, 5.2, 1.6, 0.9); // Reedford
  h = flattenTerrace(h, x, z, 24, 6, 5.4, 1.85, 0.9); // Lumenbrook
  h = flattenTerrace(h, x, z, -48, 76, 5.0, 1.25, 0.88); // Shellcove
  h = flattenTerrace(h, x, z, 82, -6, 5.2, 1.95, 0.9); // Saltwind Reach
  h = flattenTerrace(h, x, z, 46, 38, 5.0, 1.5, 0.88); // Amberfin Pier
  h = flattenTerrace(h, x, z, -124, 62, 4.6, 1.4, 0.88); // Smuggler's Cove

  // 4 Enemy Darkness Outposts
  h = flattenTerrace(h, x, z, -34, 16, 5.5, 2.15, 0.92); // Ashen Fang Camp
  h = flattenTerrace(h, x, z, -84, -10, 5.5, 2.35, 0.92); // Dreadreef Encampment
  h = flattenTerrace(h, x, z, 12, -38, 5.6, 3.25, 0.92); // Rimeblight Outpost
  h = flattenTerrace(h, x, z, 38, 12, 5.6, 2.45, 0.92); // Gloomwake Bastion

  // 2 Faction Megacamps / Headquarters
  h = flattenTerrace(h, x, z, 10, 40, 6.4, 3.6, 0.92); // Redhand Fortress (Bandit HQ)
  h = flattenTerrace(h, x, z, -44, -44, 6.6, 4.2, 0.92); // Obsidian Eclipse Citadel (Darkness HQ)

  // --- 5. Carve Pelagos Water Network: Spanning River, Freshwater Lakes & Northern Frozen Alpine Lakes ---
  // 5a. Elevated Northern Frozen Alpine Lake Basins (ice sheets placed in waterDistrict.ts at worldY ~ 1.75)
  const frozenAlpineLakes: Array<{ x: number; z: number; r: number; bedY: number }> = [
    { x: -4, z: -36, r: 8.6, bedY: 1.45 },   // Boreal Headwaters Frozen Lake (feeds Grand Pelagos River)
    { x: -92, z: -36, r: 8.0, bedY: 1.45 },  // Frostfjord Glacial Lake (NW Pelagos)
    { x: 34, z: -40, r: 7.4, bedY: 1.45 },   // Solstice Ridge Alpine Ice Lake (NE Pelagos)
  ];
  for (let i = 0; i < frozenAlpineLakes.length; i++) {
    const fl = frozenAlpineLakes[i];
    const dLake = Math.hypot(x - fl.x, z - fl.z);
    if (dLake < fl.r + 4.2) {
      if (dLake < fl.r) {
        const t = 1 - dLake / fl.r;
        const blend = Math.min(1, t * 1.45);
        h = THREE.MathUtils.lerp(h, fl.bedY, blend * blend * (3 - 2 * blend));
      } else {
        const rim = Math.sin(((dLake - fl.r) / 4.2) * Math.PI);
        h = Math.max(h, fl.bedY + 0.55) + rim * 1.15;
      }
    }
  }

  // 5b. Sea-Level Freshwater Lakes (carved smoothly below y = 0 so animated water fills them)
  const freshwaterLakes: Array<{ x: number; z: number; rx: number; rz: number; depth: number }> = [
    { x: -2, z: -2, rx: 10.6, rz: 9.2, depth: -1.75 },   // Reedmere Central Lake (widened heart of the spanning river)
    { x: -58, z: 4, rx: 9.4, rz: 8.2, depth: -1.65 },    // Silvermere Western Freshwater Lake
    { x: 52, z: 16, rx: 8.0, rz: 7.2, depth: -1.55 },    // Eastvale Oasis Freshwater Lake
  ];
  for (let i = 0; i < freshwaterLakes.length; i++) {
    const fw = freshwaterLakes[i];
    const normD = Math.hypot((x - fw.x) / fw.rx, (z - fw.z) / fw.rz);
    if (normD < 1.32) {
      const cut = Math.max(0, 1 - normD / 1.32);
      const smoothCut = cut * cut * (3 - 2 * cut);
      h = THREE.MathUtils.lerp(h, fw.depth, Math.min(1, smoothCut * 1.15));
    }
  }

  // 5c. Grand Spanning Pelagos River (North Headwaters -> Central Reedmere Lake -> Reedford -> Southern Delta)
  const PELAGOS_GRAND_RIVER_SPINE: Array<[number, number, number]> = [
    [-4, -24, 4.4],
    [-2, -12, 4.8],
    [-2, -2, 6.2],
    [-5, 10, 5.0],
    [-6, 17, 4.5],
    [-10, 29, 5.0],
    [-18, 44, 5.8],
    [-25, 58, 6.8],
    [-29, 76, 8.6],
  ];
  // Western Feeder Tributary linking Silvermere Lake ([-58, 4]) across the island into Reedmere Lake ([-2, -2])
  const PELAGOS_WEST_TRIBUTARY_SPINE: Array<[number, number, number]> = [
    [-58, 4, 4.8],
    [-44, 2, 4.2],
    [-31, -1, 4.1],
    [-19, -2, 4.2],
    [-2, -2, 5.2],
  ];

  const carveRiverSpine = (spine: Array<[number, number, number]>, bedY: number) => {
    const rv = distanceToSpine(x, z, spine);
    if (rv.dist < rv.halfWidth * 1.25) {
      const cut = 1 - rv.dist / (rv.halfWidth * 1.25);
      const smoothCut = cut * cut * (3 - 2 * cut);
      h = THREE.MathUtils.lerp(h, bedY, Math.min(1, smoothCut * 1.18));
    }
  };

  // Protect settlements near the riverbanks from clipping
  const dReed = Math.hypot(x + 14, z - 18);
  const dAsh = Math.hypot(x + 34, z - 16);
  const dFrostveil = Math.hypot(x + 26, z + 24);
  if (dReed > 5.0 && dAsh > 5.5 && dFrostveil > 5.5) {
    if (x > -40 && x < 24 && z > -28 && z < 84) {
      carveRiverSpine(PELAGOS_GRAND_RIVER_SPINE, -1.65);
    }
    if (x > -72 && x < 6 && z > -14 && z < 16) {
      carveRiverSpine(PELAGOS_WEST_TRIBUTARY_SPINE, -1.45);
    }
  }

  return h;
}
