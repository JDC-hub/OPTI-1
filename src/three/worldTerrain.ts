import * as THREE from 'three';
import { ContinentDef, EquipSlot, GearItem, HeroClassId, HeroGender } from '../types/game';
import { CONTINENTS } from '../data/worldMapData';
import { fbm2D, getTerrainHeight, hash2D } from './terrainMath';
import { buildEquippedHero3D, disposeHeroObjectTree } from './heroCharacter3D';
import { buildFireDistrict, PatrolAgent } from './continents/fireDistrict';
import { buildWaterDistrict } from './continents/waterDistrict';
import { buildEarthDistrict } from './continents/earthDistrict';
import { buildAirDistrict } from './continents/airDistrict';
import {
  getPixelCobbleTexture,
  getPixelFabricTexture,
  getPixelFoliageTexture,
  getPixelMasonryTexture,
  getPixelRockTexture,
} from './pixelTextures';

export { getTerrainHeight } from './terrainMath';

export interface BuiltLandmark {
  def: ContinentDef;
  group: THREE.Group;
  beaconMesh: THREE.Mesh;
  floatingParts: THREE.Object3D[];
  bobbingShips: Array<{ obj: THREE.Object3D; baseY: number; phase: number }>;
  rotatingParts: Array<{ obj: THREE.Object3D; speed: number }>;
  shrineBeacons: Record<string, THREE.Mesh>;
  outpostBeacons: Record<string, THREE.Mesh>;
  occupiedBorders: Record<string, THREE.Mesh[]>;
  occupiedEffects: Record<string, THREE.Object3D[]>;
  patrolAgents: PatrolAgent[];
  updateBattleEffects?: (
    elapsed: number,
    prologueDone: boolean,
    allZonesFree: boolean,
    isNodeFree: (nodeId: string) => boolean,
    act1Complete?: boolean
  ) => void;
  hitProxy: THREE.Mesh;
  extraHitProxies: THREE.Mesh[];
  groundY: number;
}

const _tmpColor = new THREE.Color();
const _waterColor = new THREE.Color(0x1e6c88);
const _pelagosFrostMid = new THREE.Color(0x3a7c99);
const _pelagosFrostLight = new THREE.Color(0x69acc7);
const _sunlitMeadow = new THREE.Color(0x749663);
const _cliffColor = new THREE.Color(0x476685); // Cool maritime sea-slate cliff
const _alpineGranite = new THREE.Color(0x647d99);
const _sandColor = new THREE.Color(0xdcc9a7); // Warm sand for Vaelor & Terravora
const _pelagosShoreIce = new THREE.Color(0xbcd9e8); // Frosted glacial shingle beach
const _shallowAqua = new THREE.Color(0x28a4bc);
const _snowColor = new THREE.Color(0xeef6ff);
const _glacialIce = new THREE.Color(0x67e8f9);
const _scarredEarth = new THREE.Color(0x33202d);
const _reclaimTint = new THREE.Color(0x52a8c2);

const OCCUPIED_HOTSPOTS: Array<[number, number, number]> = [
  [-106, -16, 14.5], // Reef Trade City
  [64, -26, 15.0], // Solstice Harbor
  [-34, 16, 10.5], // Ashen Fang
  [-84, -10, 10.5], // Dreadreef
  [12, -38, 10.5], // Rimeblight
  [38, 12, 10.5], // Gloomwake
  [-96, 42, 8.0],
  [-114, -44, 8.0],
  [-26, -24, 8.0],
  [-14, 18, 8.5],
  [24, 6, 8.5],
  [-48, 76, 8.0],
  [82, -6, 8.5],
  [46, 38, 8.0],
];

const _earthSandstone = new THREE.Color(0xc48b55);
const _earthOchre = new THREE.Color(0xa65f38);
const _earthJadeMeadow = new THREE.Color(0x528056);
const _earthBasalt = new THREE.Color(0x3b353c);
const _earthAmberGlow = new THREE.Color(0xeab308);

const _fireBasalt = new THREE.Color(0x281e24);
const _fireAsh = new THREE.Color(0x4b2a29);
const _fireMagma = new THREE.Color(0xea580c);
const _freeMeadow = new THREE.Color(0x4d7c4f);
const _freeStone = new THREE.Color(0xd6cfc2);
const _lightMarble = new THREE.Color(0xf1f5f9);
const _lightGold = new THREE.Color(0xfde047);

function getTerrainColor(
  x: number,
  z: number,
  h: number,
  slope: number,
  reclaimedIds: string[],
  out: THREE.Color
): void {
  const n = (fbm2D(x * 0.05 + 3.2, z * 0.05 - 1.9, 2) - 0.5) * 0.16;

  // Continent V: Giant C-shaped Fire Crescent west of Pelagos
  if (x < -156 || (x < -130 && Math.abs(z) > 105)) {
    out.copy(_fireBasalt).lerp(_fireAsh, THREE.MathUtils.clamp((h - 1.0) / 5.5, 0, 0.85));
    if (h < 0.16) {
      out.lerp(new THREE.Color(0x7c2d12), 0.72);
    } else if (slope > 0.25) {
      out.lerp(new THREE.Color(0x1c1519), 0.78);
    } else if (h > 5.4) {
      out.lerp(_fireMagma, THREE.MathUtils.clamp((h - 5.4) / 3.5, 0, 0.75));
    }
    out.offsetHSL(0, 0, n * 0.5);
    return;
  }

  // Continent IV: Vaelor · Land of the Free (Non-Elemental)
  if (x >= -78 && x < 126 && z >= 122) {
    out.copy(_freeMeadow).lerp(_sunlitMeadow, THREE.MathUtils.clamp(0.4 + n * 2.5, 0, 1));
    if (h < 0.16) {
      out.lerp(_shallowAqua, 0.74);
    } else if (h < 0.75) {
      out.lerp(_sandColor, 0.72);
    } else if (slope > 0.24) {
      out.lerp(_freeStone, THREE.MathUtils.clamp((slope - 0.24) / 0.35, 0, 0.85));
    }
    out.offsetHSL(0, 0, n * 0.5);
    return;
  }

  // Continent VI: Solis-Aurelia · Center of the Light
  if (x >= 534 && z < 48) {
    out.copy(_lightMarble).lerp(_lightGold, THREE.MathUtils.clamp((h - 3.0) / 5.0, 0, 0.55));
    if (h < 0.16) {
      out.lerp(_shallowAqua, 0.7);
    } else if (h < 0.8) {
      out.lerp(_sandColor, 0.65);
    } else if (slope > 0.24) {
      out.lerp(new THREE.Color(0xe2e8f0), 0.75);
    }
    out.offsetHSL(0, 0, n * 0.4);
    return;
  }

  // Continent 2: Terravora Earth Canyon & Monolith Dominion (east of x = 122)
  if (x >= 122) {
    const mesaT = THREE.MathUtils.clamp((h - 1.5) / 5.5, 0, 1);
    const jadeMask = THREE.MathUtils.clamp(
      0.5 + 0.5 * Math.sin(x * 0.032 + z * 0.026 + n * 4.0),
      0,
      1
    );
    out.copy(_earthSandstone).lerp(_earthJadeMeadow, jadeMask * 0.62);
    if (h < 0.16) {
      out.lerp(_shallowAqua, 0.68);
    } else if (h < 0.85) {
      out.lerp(_sandColor, 0.72);
    } else if (slope > 0.22) {
      const t = THREE.MathUtils.clamp((slope - 0.22) / 0.36, 0, 1);
      const cliffCol = _tmpColor.copy(_earthOchre).lerp(_earthBasalt, THREE.MathUtils.clamp((x - 240) / 140, 0, 0.75));
      out.lerp(cliffCol, t * 0.9);
    } else if (mesaT > 0.45) {
      out.lerp(_earthOchre, (mesaT - 0.45) * 0.55);
    }
    const dVault = Math.hypot(x - 286, z - 108);
    if (dVault < 24.0) {
      out.lerp(_earthAmberGlow, (1 - dVault / 24.0) * 0.52);
    }
    if (reclaimedIds.includes('earth')) {
      out.lerp(_reclaimTint, 0.14);
    }
    out.offsetHSL(0, 0, n * 0.6);
    return;
  }

  const dWest = Math.hypot(x + 76, z - 18);
  const dCenter = Math.hypot(x + 12, z - 12);
  const dEast = Math.hypot(x - 56, z + 14);

  const wWest = 1 / (dWest * dWest + 1400);
  const wCenter = 1.25 / (dCenter * dCenter + 1600);
  const wEast = 1.15 / (dEast * dEast + 1400);
  const wSum = wWest + wCenter + wEast;

  const cW = _waterColor.clone();
  if (reclaimedIds.includes('water')) cW.lerp(_reclaimTint, 0.25);

  out.setRGB(
    (cW.r * wWest + _pelagosFrostMid.r * wCenter + _pelagosFrostLight.r * wEast) / wSum,
    (cW.g * wWest + _pelagosFrostMid.g * wCenter + _pelagosFrostLight.g * wEast) / wSum,
    (cW.b * wWest + _pelagosFrostMid.b * wCenter + _pelagosFrostLight.b * wEast) / wSum
  );

  const pelagosNoise = (fbm2D(x * 0.055 + 2.4, z * 0.055 - 5.1, 2) - 0.5) * 0.14;
  out.offsetHSL(0, 0, pelagosNoise);

  // Smooth transition line: coastal frost-tundra Pelagos south vs alpine glacier frontier north
  const northFrost = THREE.MathUtils.clamp((14 - z) / 38, 0, 1);

  if (h < 0.16) {
    out.lerp(_shallowAqua, 0.78);
    if (northFrost > 0.25) {
      out.lerp(_glacialIce, northFrost * 0.42);
    }
  } else if (h < 0.72) {
    const t = THREE.MathUtils.clamp((0.72 - h) / 1.15, 0, 1);
    const shoreTarget = _tmpColor.copy(_pelagosShoreIce);
    if (northFrost > 0.2) {
      shoreTarget.lerp(_snowColor, northFrost * 0.72);
    }
    out.lerp(shoreTarget, t * 0.85);
  }

  // Maritime slate cliffs in south/central transitioning to cool blue-white glacial granite north
  if (slope > 0.24) {
    const t = THREE.MathUtils.clamp((slope - 0.24) / 0.38, 0, 1);
    const rockTarget = _tmpColor.copy(_cliffColor).lerp(_alpineGranite, northFrost);
    if (northFrost > 0.35 && h > 3.0) {
      rockTarget.lerp(_glacialIce, 0.38 * northFrost);
    }
    out.lerp(rockTarget, t * 0.86);
  }

  // Subtle scarring near occupied hubs; primary crimson/friendly border is rendered live by the shader
  if (!reclaimedIds.includes('water')) {
    for (let i = 0; i < OCCUPIED_HOTSPOTS.length; i++) {
      const [ox, oz, rad] = OCCUPIED_HOTSPOTS[i];
      const dOp = Math.hypot(x - ox, z - oz);
      if (dOp < rad) {
        out.lerp(_scarredEarth, (1 - dOp / rad) * 0.3);
      }
    }
  }

  // Northern & High-Elevation Frost & Glacier Frontier
  if (northFrost > 0.05 && h > 1.0) {
    const elevT = THREE.MathUtils.clamp((h - 1.0) / 5.0, 0, 1);
    const snowCoverage = Math.min(0.95, northFrost * (0.50 + elevT * 0.56));
    out.lerp(_snowColor, snowCoverage);
    if (h > 5.5 || northFrost > 0.65) {
      out.lerp(_glacialIce, THREE.MathUtils.clamp((h - 3.5) / 8.0, 0.16, 0.46) * northFrost);
    }
  }
  const dCath = Math.hypot(x + 68, z + 46);
  if (dCath < 15.5 && h > 2.4) {
    out.lerp(_glacialIce, 0.42);
  }
}

export interface OceanShaderHandle {
  material: THREE.ShaderMaterial;
  depthTexture: THREE.DataTexture;
  updateTime: (elapsed: number, erratic?: boolean) => void;
  update: (elapsed: number, revealCircles?: THREE.Vector3[], erratic?: boolean) => void;
  dispose: () => void;
}

/**
 * Generates an RGBA coastal bathymetry, elevation, slope, and inward-coast distance DataTexture
 * covering [-590..790, -380..500] at 1104x704 so pixel-snapped ocean & terrain shaders render
 * razor-sharp 16-bit coastlines, cliffs, outlines, sand rims, and reefs.
 */
export function createCoastalDepthTexture(chaosUnlocked: boolean): THREE.DataTexture {
  const w = 1104;
  const h = 704;
  const landMask = new Uint8Array(w * h);
  const heightArr = new Float32Array(w * h);

  for (let iz = 0; iz < h; iz++) {
    const wz = -380 + (iz / (h - 1)) * 880;
    for (let ix = 0; ix < w; ix++) {
      const wx = -590 + (ix / (w - 1)) * 1380;
      const th = getTerrainHeight(wx, wz, chaosUnlocked);
      const idx = iz * w + ix;
      heightArr[idx] = th;
      landMask[idx] = th > 0.14 ? 1 : 0;
    }
  }

  // Fast 2-pass chamfer distance outward into sea (shore proximity) & inward onto land (beach/cliff rim)
  const seaDist = new Float32Array(w * h);
  const landDist = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const isLand = landMask[i] > 0;
    seaDist[i] = isLand ? 0 : 999;
    landDist[i] = isLand ? 999 : 0;
  }
  for (let iz = 0; iz < h; iz++) {
    for (let ix = 0; ix < w; ix++) {
      const idx = iz * w + ix;
      if (seaDist[idx] > 0) {
        let d = seaDist[idx];
        if (ix > 0) d = Math.min(d, seaDist[idx - 1] + 1);
        if (iz > 0) d = Math.min(d, seaDist[idx - w] + 1);
        if (ix > 0 && iz > 0) d = Math.min(d, seaDist[idx - w - 1] + 1.414);
        if (ix + 1 < w && iz > 0) d = Math.min(d, seaDist[idx - w + 1] + 1.414);
        seaDist[idx] = d;
      }
      if (landDist[idx] > 0) {
        let d = landDist[idx];
        if (ix > 0) d = Math.min(d, landDist[idx - 1] + 1);
        if (iz > 0) d = Math.min(d, landDist[idx - w] + 1);
        if (ix > 0 && iz > 0) d = Math.min(d, landDist[idx - w - 1] + 1.414);
        if (ix + 1 < w && iz > 0) d = Math.min(d, landDist[idx - w + 1] + 1.414);
        landDist[idx] = d;
      }
    }
  }
  for (let iz = h - 1; iz >= 0; iz--) {
    for (let ix = w - 1; ix >= 0; ix--) {
      const idx = iz * w + ix;
      if (seaDist[idx] > 0) {
        let d = seaDist[idx];
        if (ix + 1 < w) d = Math.min(d, seaDist[idx + 1] + 1);
        if (iz + 1 < h) d = Math.min(d, seaDist[idx + w] + 1);
        if (ix + 1 < w && iz + 1 < h) d = Math.min(d, seaDist[idx + w + 1] + 1.414);
        if (ix > 0 && iz + 1 < h) d = Math.min(d, seaDist[idx + w - 1] + 1.414);
        seaDist[idx] = d;
      }
      if (landDist[idx] > 0) {
        let d = landDist[idx];
        if (ix + 1 < w) d = Math.min(d, landDist[idx + 1] + 1);
        if (iz + 1 < h) d = Math.min(d, landDist[idx + w] + 1);
        if (ix + 1 < w && iz + 1 < h) d = Math.min(d, landDist[idx + w + 1] + 1.414);
        if (ix > 0 && iz + 1 < h) d = Math.min(d, landDist[idx + w - 1] + 1.414);
        landDist[idx] = d;
      }
    }
  }

  const data = new Uint8Array(w * h * 4);
  for (let iz = 0; iz < h; iz++) {
    for (let ix = 0; ix < w; ix++) {
      const i = iz * w + ix;
      const shoreProximity = Math.max(0, Math.min(1, 1 - seaDist[i] / 28));
      const heightNorm = Math.max(0, Math.min(1, (heightArr[i] + 5.5) / 22.0));
      const hL = heightArr[iz * w + Math.max(0, ix - 1)];
      const hR = heightArr[iz * w + Math.min(w - 1, ix + 1)];
      const hU = heightArr[Math.max(0, iz - 1) * w + ix];
      const hD = heightArr[Math.min(h - 1, iz + 1) * w + ix];
      const grad = Math.hypot((hR - hL) / 2.5, (hD - hU) / 2.5);
      const slopeNorm = Math.max(0, Math.min(1, grad / 1.45));
      const inlandNorm = Math.max(0, Math.min(1, landDist[i] / 14));

      data[i * 4] = Math.round(shoreProximity * 255);
      data[i * 4 + 1] = Math.round(heightNorm * 255);
      data[i * 4 + 2] = Math.round(slopeNorm * 255);
      data[i * 4 + 3] = Math.round(inlandNorm * 255);
    }
  }

  const tex = new THREE.DataTexture(data, w, h, THREE.RGBAFormat);
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.flipY = false;
  tex.premultiplyAlpha = false;
  tex.needsUpdate = true;
  return tex;
}

export function createOceanShaderMaterial(chaosUnlocked: boolean): OceanShaderHandle {
  const depthTexture = createCoastalDepthTexture(chaosUnlocked);

  const uniforms = {
    uTime: { value: 0 },
    uMawErratic: { value: 0 },
    uDepthTex: { value: depthTexture },
    uSunDir: { value: new THREE.Vector3(-0.55, 0.72, 0.45).normalize() },
    uFogColor: { value: new THREE.Color(0x0b1324) },
    uReveal: { value: Array.from({ length: 36 }, () => new THREE.Vector3(0, 0, 0)) },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: true,
    vertexShader: `
      uniform float uTime;
      varying vec3 vWorldPos;
      varying float vWaveH;

      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        float swell = sin(worldPos.x * 0.045 + uTime * 1.15) * cos(worldPos.z * 0.052 - uTime * 0.85) * 0.09;
        worldPos.y += swell;
        vWorldPos = worldPos.xyz;
        vWaveH = swell;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uMawErratic;
      uniform sampler2D uDepthTex;
      uniform vec3 uSunDir;
      uniform vec3 uFogColor;
      uniform vec3 uReveal[36];
      varying vec3 vWorldPos;
      varying float vWaveH;

      float hash21(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }

      float noise2D(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        float a = hash21(i);
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));
        return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
      }

      float fbmMist(vec2 p) {
        float v = 0.0;
        float amp = 0.5;
        for (int i = 0; i < 3; i++) {
          v += amp * noise2D(p);
          p = p * 2.03 + vec2(13.7, 7.9);
          amp *= 0.5;
        }
        return v;
      }

      void main() {
        // World-locked 16-bit pixel grid (1.75 px / unit -> crisp static-free tiles on pan & zoom)
        float pxPerUnit = 1.75;
        vec2 cell = floor(vWorldPos.xz * pxPerUnit);
        vec2 pPos = (cell + 0.5) / pxPerUnit;
        vec2 pUv = clamp((pPos - vec2(-590.0, -380.0)) / vec2(1380.0, 880.0), 0.002, 0.998);
        vec4 bathy = texture2D(uDepthTex, pUv);
        float shore = bathy.r;

        float camDist = length(cameraPosition - vWorldPos);
        float detailFade = 1.0 - smoothstep(260.0, 460.0, camDist);

        // Stepped 16-bit Ocean Depth Palette (Deep Cobalt -> Royal Sea -> Cerulean -> Turquoise -> Surf)
        vec3 deepCol    = vec3(0.055, 0.245, 0.545); // #0e3f8b
        vec3 midCol     = vec3(0.090, 0.390, 0.725); // #1763b9
        vec3 shelfCol   = vec3(0.145, 0.565, 0.840); // #2590d6
        vec3 shallowCol = vec3(0.240, 0.780, 0.855); // #3dc7da
        vec3 lagoonCol  = vec3(0.450, 0.895, 0.905); // #73e4e7
        vec3 arcticCol  = vec3(0.480, 0.845, 0.960);

        float pelagosMask = step(pPos.x, 124.0);
        float northIce = step(pPos.y, -14.0) * pelagosMask;
        float earthCoast = step(124.0, pPos.x) * step(-25.0, pPos.y);

        vec3 waterCol = deepCol;
        waterCol = mix(waterCol, midCol, step(0.16, shore));
        waterCol = mix(waterCol, shelfCol, step(0.44, shore));
        waterCol = mix(waterCol, shallowCol, step(0.68, shore));
        waterCol = mix(waterCol, lagoonCol, step(0.82, shore));
        waterCol = mix(waterCol, mix(waterCol, arcticCol, 0.42), northIce * step(0.32, shore));
        waterCol = mix(waterCol, mix(waterCol, vec3(0.18, 0.72, 0.68), 0.30), earthCoast * step(0.55, shore));

        // Discrete 16-bit Horizontal Wave Dashes (like classic SNES/GBA sea sprites, zero shimmer)
        float tickTime = floor(uTime * 2.6);
        float rowParity = mod(cell.y, 2.0) < 0.5 ? 1.0 : -1.0;
        float dashRow = step(mod(cell.y, 4.0), 0.5);
        float dashX = cell.x + tickTime * rowParity;
        vec2 dashId = vec2(floor(dashX / 5.0), cell.y);
        float dashIn = mod(dashX, 5.0);
        float dashSeed = hash21(dashId);
        float dashLen = dashSeed > 0.88 ? 4.0 : 3.0;
        float isWaveDash = dashRow * step(0.76, dashSeed) * step(dashIn, dashLen - 0.5) * detailFade;
        vec3 dashCol = shore > 0.68 ? vec3(0.62, 0.94, 0.98) : vec3(0.24, 0.58, 0.90);
        waterCol = mix(waterCol, dashCol, isWaveDash * 0.78);

        // Crisp 1-2px sunlit water glints on crest tiles
        float glintRow = step(mod(cell.y + 2.0, 9.0), 0.5);
        float glintX = cell.x - tickTime * 2.0;
        vec2 glintId = vec2(floor(glintX / 8.0), cell.y);
        float isGlint = glintRow * step(0.91, hash21(glintId)) * step(mod(glintX, 8.0), 1.5) * detailFade * (1.0 - step(0.86, shore));
        waterCol = mix(waterCol, vec3(0.86, 0.97, 1.0), isGlint * 0.85);

        // Stepped Shoreline Pixel Surf Foam hugging coastlines
        float surfPulse = 0.5 + 0.5 * sin(shore * 30.0 - floor(uTime * 3.2) * 0.95 + sin(pPos.x * 0.22 + pPos.y * 0.16));
        float innerFoam = step(0.895, shore);
        float outerBreaker = step(0.75, shore) * (1.0 - step(0.85, shore)) * step(0.72, surfPulse);
        float foamPixel = max(innerFoam, outerBreaker);
        waterCol = mix(waterCol, vec3(0.93, 0.99, 1.0), foamPixel * 0.92);

        // Pixel-Stepped Storm Shroud over unrevealed seas & locked straits
        float revealDist = 999.0;
        for (int i = 0; i < 36; i++) {
          if (uReveal[i].z > 0.5) {
            revealDist = min(revealDist, length(pPos - uReveal[i].xy) - uReveal[i].z);
          }
        }
        float cloudEdge = fbmMist(pPos * 0.055 + vec2(uTime * 0.04, -uTime * 0.03));
        float shroudRaw = smoothstep(-7.5, 8.5, revealDist + (cloudEdge - 0.5) * 14.0);
        float shroudAmt = floor(clamp(shroudRaw, 0.0, 0.999) * 4.0 + 0.5) / 4.0;
        float mistLayer = fbmMist(pPos * 0.045 + vec2(uTime * 0.05, -uTime * 0.035));
        vec3 deepMist  = vec3(0.060, 0.095, 0.175);
        vec3 midMist   = vec3(0.118, 0.175, 0.285);
        vec3 crestMist = vec3(0.215, 0.295, 0.430);
        vec3 stormCol = mix(deepMist, midMist, step(0.42, mistLayer));
        stormCol = mix(stormCol, crestMist, step(0.64, mistLayer));
        waterCol = mix(waterCol, stormCol, shroudAmt * 0.94);

        // Pixel-Stepped Galactic Gravity Well around Central Darkness Portal [132, -74]
        vec2 portalDelta = pPos - vec2(132.0, -74.0);
        float portalDist = length(portalDelta);
        float erraticRadius = mix(42.0, 56.0 + 4.0 * sin(uTime * 5.2), uMawErratic);
        float portalReach = smoothstep(erraticRadius, 12.0, portalDist);
        float portalAngle = atan(portalDelta.y, portalDelta.x);
        float spinSpeed = mix(0.45, 1.35, uMawErratic);
        float galaxyArm = 0.5 + 0.5 * cos(portalAngle * mix(3.0, 5.0, uMawErratic) + portalDist * 0.28 - floor(uTime * mix(3.0, 7.0, uMawErratic)) * spinSpeed);
        float armMask = pow(galaxyArm, 1.6) * portalReach;
        vec3 deepSpace = mix(vec3(0.025, 0.012, 0.065), vec3(0.09, 0.01, 0.06), uMawErratic);
        vec3 nebulaIndigo = mix(vec3(0.14, 0.05, 0.30), vec3(0.55, 0.07, 0.28), uMawErratic);
        vec3 nebulaViolet = mix(vec3(0.32, 0.09, 0.48), vec3(0.95, 0.22, 0.62), uMawErratic);
        vec3 galaxyWater = mix(deepSpace, nebulaIndigo, step(0.28, armMask));
        galaxyWater = mix(galaxyWater, nebulaViolet, step(0.62, armMask));
        float shockRing = sin(portalDist * 0.45 - uTime * 7.5) * uMawErratic;
        galaxyWater += vec3(0.95, 0.28, 0.58) * step(0.76, shockRing) * portalReach * 0.65;
        float oceanStarSeed = hash21(cell + floor(uTime * mix(1.4, 4.5, uMawErratic)));
        float oceanStar = step(mix(0.968, 0.945, uMawErratic), oceanStarSeed) * smoothstep(46.0, 14.0, portalDist);
        galaxyWater += vec3(0.75, 0.85, 1.0) * oceanStar * 0.85;
        float portalBand = floor(clamp(portalReach, 0.0, 0.999) * 5.0) / 5.0;
        waterCol = mix(waterCol, galaxyWater, portalBand * 0.94);

        // Distance fog matching scene.fog
        float fogAmt = 1.0 - exp(-pow(camDist * 0.00042, 2.0));
        waterCol = mix(waterCol, uFogColor, clamp(fogAmt, 0.0, 1.0));

        float alpha = mix(0.96, 0.88, step(0.68, shore) * 0.65);
        alpha = mix(alpha, 0.98, shroudAmt * 0.8);
        gl_FragColor = vec4(waterCol, alpha);
      }
    `,
  });

  return {
    material,
    depthTexture,
    updateTime: (elapsed: number, erratic = false) => {
      uniforms.uTime.value = elapsed;
      uniforms.uMawErratic.value = erratic ? 1.0 : 0.0;
    },
    update: (elapsed: number, revealCircles?: THREE.Vector3[], erratic = false) => {
      uniforms.uTime.value = elapsed;
      uniforms.uMawErratic.value = erratic ? 1.0 : 0.0;
      if (revealCircles) {
        for (let i = 0; i < 36; i++) {
          if (i < revealCircles.length) {
            uniforms.uReveal.value[i].copy(revealCircles[i]);
          } else {
            uniforms.uReveal.value[i].set(0, 0, 0);
          }
        }
      }
    },
    dispose: () => {
      material.dispose();
      depthTexture.dispose();
    },
  };
}

const PELAGOS_TERRITORY_NODES: Array<{ id: string; x: number; z: number; r: number }> = [
  { id: 'reef_trade_city', x: -106, z: -16, r: 24 },
  { id: 'solstice_harbor', x: 64, z: -26, r: 25 },
  { id: 'frostcrown_spire', x: -16, z: -54, r: 26 },
  { id: 'mistwatch', x: -96, z: 42, r: 17 },
  { id: 'tidehollow', x: -114, z: -44, r: 18 },
  { id: 'frostveil_outpost', x: -26, z: -24, r: 17 },
  { id: 'reedford', x: -14, z: 18, r: 18 },
  { id: 'lumenbrook', x: 24, z: 6, r: 18 },
  { id: 'shellcove', x: -48, z: 76, r: 15 },
  { id: 'saltwind_reach', x: 82, z: -6, r: 18 },
  { id: 'amberfin_pier', x: 46, z: 38, r: 18 },
  { id: 'outpost_ashen_fang', x: -34, z: 16, r: 17 },
  { id: 'outpost_dreadreef', x: -84, z: -10, r: 17 },
  { id: 'outpost_rimeblight', x: 12, z: -38, r: 18 },
  { id: 'outpost_gloomwake', x: 38, z: 12, r: 18 },
  { id: 'megacamp_redhand', x: 10, z: 40, r: 20 },
  { id: 'megacamp_eclipse', x: -44, z: -44, r: 22 },
];

const TERRAVO_TERRITORY_NODES: Array<{ id: string; x: number; z: number; r: number }> = [
  { id: 'sandstone_crossing', x: 164, z: 114, r: 17 },
  { id: 'terracotta_landing', x: 172, z: 178, r: 17 },
  { id: 'canyon_ward', x: 178, z: 52, r: 21 },
  { id: 'ironroot_bastion', x: 242, z: 232, r: 54 },
  { id: 'outpost_gorgewatch', x: 216, z: 34, r: 18 },
  { id: 'ochre_terrace', x: 208, z: 142, r: 18 },
  { id: 'redrock_crossing', x: 308, z: 44, r: 19 },
  { id: 'sun_pyramid', x: 286, z: 108, r: 28 },
  { id: 'jade_fault_sanctum', x: 362, z: 194, r: 24 },
  { id: 'obsidian_sunforge_core', x: 434, z: 48, r: 24 },
  { id: 'outpost_slaghammer', x: 264, z: 24, r: 18 },
  { id: 'mossforge_hollow', x: 344, z: 228, r: 19 },
  { id: 'outpost_mudjaw', x: 386, z: 250, r: 19 },
  { id: 'coppervein_hold', x: 384, z: 78, r: 18 },
  { id: 'amber_quarry', x: 422, z: 100, r: 20 },
  { id: 'granite_spire', x: 404, z: 174, r: 18 },
  { id: 'cragspire_city', x: 404, z: 134, r: 24 },
  { id: 'outpost_ironmaw', x: 466, z: 54, r: 20 },
  { id: 'sunforge_citadel', x: 476, z: 118, r: 25 },
  { id: 'basalt_reach', x: 468, z: 196, r: 20 },
  { id: 'split_mesa_crag', x: 502, z: 74, r: 22 },
  { id: 'terra_ii_2a', x: 152, z: 150, r: 16 },
  { id: 'terra_ii_2b', x: 164, z: 216, r: 16 },
  { id: 'terra_ii_7a', x: 310, z: 72, r: 16 },
  { id: 'terra_ii_15a', x: 316, z: 192, r: 16 },
];

export interface DynamicTerrainHandle {
  mesh: THREE.Mesh;
  updateTime: (elapsed: number) => void;
  updateTerritory: (
    liberatedIds: string[],
    clearedOutposts: string[],
    reclaimedIds: string[],
    elapsed: number,
    settlementLevels?: Record<string, number>,
    extraClearedIds?: string[],
    capturedIds?: string[],
    capturedLinks?: Array<{ townId: string; campId: string }>,
    suppressedCampIds?: string[],
    revealCircles?: THREE.Vector3[]
  ) => void;
}

export function buildContinuousTerrainMesh(
  reclaimedIds: string[],
  chaosUnlocked: boolean,
  sharedDepthTex?: THREE.DataTexture
): DynamicTerrainHandle {
  const width = 1380;
  const depth = 880;
  const segX = 320;
  const segZ = 208;

  const geo = new THREE.PlaneGeometry(width, depth, segX, segZ);
  geo.rotateX(-Math.PI / 2);
  geo.translate(100, 0, 60);

  const pos = geo.attributes.position;
  const count = pos.count;
  const heights = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const h = getTerrainHeight(x, z, chaosUnlocked);
    heights[i] = h;
    pos.setY(i, h);
  }

  geo.computeVertexNormals();
  const normals = geo.attributes.normal;
  const colors = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const h = heights[i];
    const ny = normals.getY(i);
    const slope = 1 - Math.max(0, ny);
    getTerrainColor(x, z, h, slope, reclaimedIds, _tmpColor);
    colors[i * 3] = _tmpColor.r;
    colors[i * 3 + 1] = _tmpColor.g;
    colors[i * 3 + 2] = _tmpColor.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const depthTex = sharedDepthTex ?? createCoastalDepthTexture(chaosUnlocked);
  const uniforms = {
    uTime: { value: 0 },
    uDepthTex: { value: depthTex },
    uAllClear: { value: 0 },
    uEarthAllClear: { value: 0 },
    uEarthActive: { value: 0 },
    uPelagosReclaimed: { value: reclaimedIds.includes('water') ? 1 : 0 },
    uEarthReclaimed: { value: reclaimedIds.includes('earth') ? 1 : 0 },
    uFriendly: { value: Array.from({ length: 44 }, () => new THREE.Vector4(0, 0, 10, 0)) },
    uEnemy: { value: Array.from({ length: 44 }, () => new THREE.Vector4(0, 0, 10, 0)) },
    uCaptureLinks: { value: Array.from({ length: 4 }, () => new THREE.Vector4(0, 0, 0, 0)) },
    uCaptureLinkActive: { value: [0, 0, 0, 0] },
    uReveal: { value: Array.from({ length: 36 }, () => new THREE.Vector3(0, 0, 0)) },
  };

  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.9,
    metalness: 0.04,
    flatShading: false,
  });

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uniforms.uTime;
    shader.uniforms.uDepthTex = uniforms.uDepthTex;
    shader.uniforms.uAllClear = uniforms.uAllClear;
    shader.uniforms.uEarthAllClear = uniforms.uEarthAllClear;
    shader.uniforms.uEarthActive = uniforms.uEarthActive;
    shader.uniforms.uPelagosReclaimed = uniforms.uPelagosReclaimed;
    shader.uniforms.uEarthReclaimed = uniforms.uEarthReclaimed;
    shader.uniforms.uFriendly = uniforms.uFriendly;
    shader.uniforms.uEnemy = uniforms.uEnemy;
    shader.uniforms.uCaptureLinks = uniforms.uCaptureLinks;
    shader.uniforms.uCaptureLinkActive = uniforms.uCaptureLinkActive;
    shader.uniforms.uReveal = uniforms.uReveal;

    shader.vertexShader =
      'varying vec3 vWorldPos;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`
      );

    shader.fragmentShader =
      `varying vec3 vWorldPos;
      uniform float uTime;
      uniform sampler2D uDepthTex;
      uniform float uAllClear;
      uniform float uEarthAllClear;
      uniform float uEarthActive;
      uniform float uPelagosReclaimed;
      uniform float uEarthReclaimed;
      uniform vec4 uFriendly[44];
      uniform vec4 uEnemy[44];
      uniform vec4 uCaptureLinks[4];
      uniform float uCaptureLinkActive[4];
      uniform vec3 uReveal[36];

      float sminPoly(float a, float b, float k) {
        float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
        return mix(b, a, h) - k * h * (1.0 - h);
      }

      float sdSegment2D(vec2 p, vec2 a, vec2 b) {
        vec2 pa = p - a, ba = b - a;
        float h = clamp(dot(pa, ba) / max(0.0001, dot(ba, ba)), 0.0, 1.0);
        return length(pa - ba * h);
      }

      float shroudHash21(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }

      float shroudNoise2D(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(shroudHash21(i), shroudHash21(i + vec2(1.0, 0.0)), u.x),
          mix(shroudHash21(i + vec2(0.0, 1.0)), shroudHash21(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float shroudFbm(vec2 p) {
        float v = 0.0;
        float amp = 0.5;
        for (int i = 0; i < 3; i++) {
          v += amp * shroudNoise2D(p);
          p = p * 2.02 + vec2(11.3, 6.7);
          amp *= 0.5;
        }
        return v;
      }

      float computeSmoothShroud(vec2 xz) {
        float revealDist = 999.0;
        for (int i = 0; i < 36; i++) {
          if (uReveal[i].z > 0.5) {
            revealDist = min(revealDist, length(xz - uReveal[i].xy) - uReveal[i].z);
          }
        }
        float cloudEdge = shroudFbm(xz * 0.052 + vec2(uTime * 0.035, -uTime * 0.025));
        return smoothstep(-7.5, 8.5, revealDist + (cloudEdge - 0.5) * 14.0);
      }

      void computeFrontlineRange(vec2 p, int startIdx, int endIdx, int useCaptures, out float diff, out float hasEnemy) {
        float fDist = 999.0;
        float eDist = 999.0;
        hasEnemy = 0.0;
        for (int i = 0; i < 44; i++) {
          if (i < startIdx || i >= endIdx) continue;
          if (uFriendly[i].w > 0.5) {
            fDist = sminPoly(fDist, length(p - uFriendly[i].xy) - uFriendly[i].z, 8.5);
          }
          if (uEnemy[i].w > 0.5) {
            hasEnemy = 1.0;
            eDist = sminPoly(eDist, length(p - uEnemy[i].xy) - uEnemy[i].z, 8.5);
          }
        }
        if (useCaptures > 0) {
          for (int j = 0; j < 4; j++) {
            if (uCaptureLinkActive[j] > 0.5) {
              hasEnemy = 1.0;
              float segDist = sdSegment2D(p, uCaptureLinks[j].xy, uCaptureLinks[j].zw) - 9.5;
              eDist = sminPoly(eDist, segDist, 7.5);
              fDist = max(fDist, -(segDist - 3.0));
            }
          }
        }
        float wobble = sin(p.x * 0.075 + p.y * 0.04) * 2.1 + cos(p.y * 0.085 - p.x * 0.05) * 1.6;
        diff = (fDist - eDist) + wobble;
      }

      float crispTerrainBand(float val, float steps) {
        return floor(clamp(val, 0.0, 0.999) * steps + 0.5) / steps;
      }
      \n` +
      shader.fragmentShader
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          // World-locked 16-bit pixel art grid (1.75 px / unit -> crisp SNES/GBA tile pixels)
          float pxPerUnit = 1.75;
          vec2 cell = floor(vWorldPos.xz * pxPerUnit);
          vec2 pPos = (cell + 0.5) / pxPerUnit;
          vec2 pUv = clamp((pPos - vec2(-590.0, -380.0)) / vec2(1380.0, 880.0), 0.002, 0.998);
          vec2 duv = vec2(1.0 / pxPerUnit) / vec2(1380.0, 880.0);

          vec4 bSelf  = texture2D(uDepthTex, pUv);
          vec4 bNorth = texture2D(uDepthTex, clamp(pUv - vec2(0.0, duv.y), 0.001, 0.999));
          vec4 bSouth = texture2D(uDepthTex, clamp(pUv + vec2(0.0, duv.y), 0.001, 0.999));
          vec4 bEast  = texture2D(uDepthTex, clamp(pUv + vec2(duv.x, 0.0), 0.001, 0.999));

          float hSelf  = bSelf.g * 22.0 - 5.5;
          float hNorth = bNorth.g * 22.0 - 5.5;
          float hSouth = bSouth.g * 22.0 - 5.5;
          float hEast  = bEast.g * 22.0 - 5.5;
          float pSlope = bSelf.b;
          float pInland = bSelf.a;

          float camDist = length(cameraPosition - vWorldPos);
          float pxDetailVis = 1.0 - smoothstep(260.0, 440.0, camDist);

          float southDrop = hNorth - hSelf;
          float topLip = hSelf - hSouth;
          float isCliffFace = step(0.24, max(southDrop * 1.15, pSlope)) * step(0.32, hSelf);
          float isCliffLip  = step(0.26, topLip) * (1.0 - step(0.20, southDrop)) * step(0.55, hSelf);
          float isCoastEdge = step(0.02, hSelf) * (1.0 - step(0.26, hSelf));
          float cellRand = shroudHash21(cell);
          float macroBiome = shroudFbm(pPos * 0.048);

          vec3 pxCol = vec3(0.30, 0.62, 0.30);

          // Region classification matching terrainMath.ts
          bool isFire  = pPos.x < -156.0 || (pPos.x < -130.0 && abs(pPos.y) > 105.0);
          bool isFree  = !isFire && pPos.x >= -78.0 && pPos.x < 126.0 && pPos.y >= 122.0;
          bool isLight = !isFire && pPos.x >= 534.0 && pPos.y < 48.0;
          bool isEarth = !isFire && !isFree && !isLight && pPos.x >= 126.0;

          if (isFire) {
            // Pyrothar Volcanic Crescent: Basalt & Ash pixel tiles + glowing magma veins
            vec3 ashDark = vec3(0.145, 0.105, 0.130);
            vec3 ashMid  = vec3(0.240, 0.145, 0.145);
            vec3 ashHigh = vec3(0.360, 0.180, 0.155);
            pxCol = mix(ashDark, ashMid, step(0.36, macroBiome));
            pxCol = mix(pxCol, ashHigh, step(0.62, macroBiome));
            if (isCliffFace > 0.5) {
              float rib = mod(cell.x, 3.0) < 1.0 ? 0.0 : 1.0;
              pxCol = mix(vec3(0.09, 0.06, 0.08), vec3(0.19, 0.12, 0.14), rib);
            }
            float crack = abs(sin(pPos.x * 0.24 + sin(pPos.y * 0.18) * 2.2));
            if (crack < 0.09 && hSelf > 0.9) {
              pxCol = mix(vec3(0.92, 0.34, 0.05), vec3(0.98, 0.72, 0.15), step(0.5, cellRand));
            }
          } else if (isLight) {
            // Solis-Aurelia Center of the Light: Sunlit marble & gold pixel tiles
            vec3 marbleA = vec3(0.93, 0.95, 0.98);
            vec3 marbleB = vec3(0.84, 0.87, 0.93);
            float checker = mod(cell.x + cell.y, 2.0);
            pxCol = mix(marbleA, marbleB, checker * 0.55);
            if (isCliffFace > 0.5) {
              pxCol = mix(vec3(0.68, 0.74, 0.84), vec3(0.96, 0.85, 0.42), step(0.6, hSelf / 7.0));
            } else if (hSelf > 4.6 && mod(cell.x, 4.0) < 1.0) {
              pxCol = vec3(0.98, 0.86, 0.30);
            }
          } else if (isFree) {
            // Vaelor Land of the Free: Emerald meadow & pale limestone cliffs
            vec3 grassA = vec3(0.27, 0.56, 0.26);
            vec3 grassB = vec3(0.37, 0.69, 0.32);
            pxCol = mix(grassA, grassB, step(0.45, macroBiome));
            if (pInland < 0.16 && hSelf < 1.15) {
              pxCol = vec3(0.93, 0.82, 0.50);
            } else if (isCliffFace > 0.5) {
              pxCol = mod(cell.x, 2.0) < 1.0 ? vec3(0.68, 0.64, 0.56) : vec3(0.82, 0.78, 0.70);
            }
          } else if (isEarth) {
            // Terravora (Reference Image 4): Rippled 16-bit Sand Dunes, Terracotta Canyon Cliffs & Emerald Oases
            vec3 sandLight = vec3(0.965, 0.780, 0.330); // #f6c754
            vec3 sandMid   = vec3(0.870, 0.610, 0.205); // #de9b34
            vec3 sandDark  = vec3(0.710, 0.430, 0.125); // #b56e20

            float duneWave = sin(pPos.x * 0.30 + pPos.y * 0.22 + macroBiome * 4.2);
            pxCol = mix(sandDark, sandMid, step(-0.22, duneWave));
            pxCol = mix(pxCol, sandLight, step(0.34, duneWave));

            // Emerald Jade Oases pockets
            float jadeWave = 0.5 + 0.5 * sin(pPos.x * 0.032 + pPos.y * 0.026 + macroBiome * 2.2);
            float dOasisJade = length(pPos - vec2(362.0, 194.0));
            float dOasisMoss = length(pPos - vec2(344.0, 228.0));
            if ((jadeWave > 0.68 && hSelf > 0.7 && hSelf < 4.9) || dOasisJade < 26.0 || dOasisMoss < 18.0) {
              pxCol = mix(vec3(0.22, 0.54, 0.28), vec3(0.36, 0.72, 0.34), step(0.45, cellRand));
            }

            // Terracotta & Ochre Canyon Cliffs + Coastal Mesa Drop-offs
            if (isCliffFace > 0.5) {
              float rib = mod(cell.x + floor(hSelf), 3.0);
              vec3 cliffDark = vec3(0.490, 0.205, 0.070);
              vec3 cliffMid  = vec3(0.730, 0.345, 0.145);
              vec3 cliffHi   = vec3(0.865, 0.485, 0.215);
              pxCol = rib < 0.5 ? cliffDark : (rib < 1.5 ? cliffMid : cliffHi);
              if (cellRand > 0.84) pxCol *= 0.65;
            } else if (isCliffLip > 0.5) {
              pxCol = vec3(0.28, 0.11, 0.04);
            } else if (pInland < 0.10 && hSelf < 1.0) {
              pxCol = vec3(0.95, 0.82, 0.48);
            } else if (cellRand > 0.982 && pxDetailVis > 0.2) {
              pxCol = vec3(0.62, 0.35, 0.11); // Crisp sand pebble pixel
            }
          } else {
            // Pelagos (Water / Ice Continent): Frosted Cerulean Tundra, Glacial Ice Shelves, Sea-Slate Cliffs & Alpine Snow
            float northFrost = clamp((12.0 - pPos.y) / 34.0, 0.0, 1.0);
            bool isIceZone = (northFrost > 0.38 && hSelf > 0.90) || (pPos.y < -12.0 && hSelf > 0.50) || hSelf > 3.6;

            // 3-tone crisp 16-bit Water/Ice coastal tundra (cool sea-teal to frosted cyan)
            vec3 tundraDeep  = vec3(0.155, 0.365, 0.495); // #275d7e
            vec3 tundraMid   = vec3(0.245, 0.515, 0.655); // #3e83a7
            vec3 tundraLight = vec3(0.415, 0.695, 0.815); // #6ab1d0
            pxCol = mix(tundraDeep, tundraMid, step(0.35, macroBiome));
            pxCol = mix(pxCol, tundraLight, step(0.64, macroBiome));

            if (isIceZone) {
              vec3 glacialCore  = vec3(0.420, 0.785, 0.945); // #6bc8f1
              vec3 glacialLight = vec3(0.715, 0.910, 0.990); // #b6e8fc
              vec3 snowWhite    = vec3(0.935, 0.975, 1.000); // #eef9ff
              pxCol = mix(glacialCore, glacialLight, step(0.28, macroBiome));
              pxCol = mix(pxCol, snowWhite, step(0.56, macroBiome));
            }

            // Crisp Frosted Shingle & Sea-Ice Rim hugging coastlines (before cliffs)
            if (pInland < 0.14 && hSelf < 1.25 && isCliffFace < 0.5) {
              vec3 shoreMid = vec3(0.585, 0.770, 0.865); // #95c4dd
              vec3 shoreHi  = vec3(0.835, 0.935, 0.985); // #d5effb
              pxCol = mix(shoreMid, shoreHi, step(0.42, cellRand));
              if (isIceZone) pxCol = mix(pxCol, vec3(0.90, 0.97, 1.00), 0.75);
            }

            // Cool Maritime Slate & Glacial Granite Cliffs
            if (isCliffFace > 0.5) {
              float colStripe = mod(cell.x + floor(hSelf * 1.5), 3.0);
              vec3 rockDark = isIceZone ? vec3(0.220, 0.320, 0.450) : vec3(0.160, 0.255, 0.380);
              vec3 rockMid  = isIceZone ? vec3(0.365, 0.495, 0.640) : vec3(0.275, 0.415, 0.565);
              vec3 rockHi   = isIceZone ? vec3(0.580, 0.715, 0.855) : vec3(0.450, 0.610, 0.750);
              pxCol = colStripe < 0.5 ? rockDark : (colStripe < 1.5 ? rockMid : rockHi);
              if (cellRand > 0.86) pxCol *= 0.72;
            } else if (isCliffLip > 0.5) {
              pxCol = isIceZone ? vec3(0.140, 0.225, 0.350) : vec3(0.095, 0.165, 0.270);
            } else if (pInland >= 0.14 && pxDetailVis > 0.2) {
              // Crisp frost crystal glints & cool sea-pebbles
              if (cellRand > 0.985) {
                pxCol = mod(cell.x, 3.0) < 1.0 ? vec3(0.86, 0.97, 1.00) : vec3(0.58, 0.88, 0.98);
              } else if (!isIceZone && cellRand < 0.10) {
                pxCol = vec3(0.13, 0.29, 0.40);
              }
            }
          }

          // Submerged shallow edge & 1-pixel dark shoreline border outline
          if (hSelf < 0.10) {
            pxCol = vec3(0.22, 0.76, 0.85);
          } else if (isCoastEdge > 0.5) {
            pxCol = isEarth
              ? vec3(0.32, 0.16, 0.06)
              : isFree
              ? vec3(0.16, 0.30, 0.18)
              : vec3(0.11, 0.22, 0.34);
          }

          diffuseColor.rgb = pxCol;

          // Live Territory Borders & Frontline Zones (snapped to pPos so seams stay pixelated)
          float pelagosZoneGate = smoothstep(-162.0, -142.0, pPos.x) * (1.0 - smoothstep(108.0, 128.0, pPos.x)) * (1.0 - smoothstep(115.0, 138.0, pPos.y));
          float earthZoneGate = smoothstep(132.0, 152.0, pPos.x) * (1.0 - smoothstep(524.0, 546.0, pPos.x));

          float pDiff;
          float pHasEnemy;
          computeFrontlineRange(pPos, 0, 18, 1, pDiff, pHasEnemy);
          float pOnLand = step(0.14, hSelf) * pelagosZoneGate;
          float pEnemyZone = pHasEnemy * (1.0 - uAllClear) * step(0.0, pDiff) * pOnLand;

          float earthMask = earthZoneGate * uEarthActive;
          float tDiff;
          float tHasEnemy;
          computeFrontlineRange(pPos, 18, 44, 0, tDiff, tHasEnemy);
          float tOnLand = step(0.14, hSelf) * earthMask;
          float tEnemyZone = tHasEnemy * (1.0 - uEarthAllClear) * step(0.0, tDiff) * tOnLand;

          float enemyZone = clamp(pEnemyZone + tEnemyZone, 0.0, 1.0);
          float stripeBand = step(0.5, fract((cell.x + cell.y) * 0.125));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.56, 0.12, 0.22) + vec3(stripeBand * 0.06, 0.0, 0.03), enemyZone * 0.44);

          // Crisp Pixel-Stepped Frontier Shroud
          float shroudAmt = computeSmoothShroud(pPos);
          float mistA = shroudFbm(pPos * 0.042 + vec2(uTime * 0.05, -uTime * 0.035));
          vec3 shroudDeep  = vec3(0.068, 0.098, 0.172);
          vec3 shroudMid   = vec3(0.125, 0.175, 0.285);
          vec3 shroudCrest = vec3(0.220, 0.290, 0.425);
          vec3 shroudCol = mix(shroudDeep, shroudMid, step(0.42, mistA));
          shroudCol = mix(shroudCol, shroudCrest, step(0.64, mistA));
          float qShroud = crispTerrainBand(shroudAmt, 4.0);
          diffuseColor.rgb = mix(diffuseColor.rgb, shroudCol, qShroud * 0.96);
          `
        )
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
          vec2 eCell = floor(vWorldPos.xz * 1.75);
          vec2 epPos = (eCell + 0.5) / 1.75;
          vec2 epUv = clamp((epPos - vec2(-590.0, -380.0)) / vec2(1380.0, 880.0), 0.002, 0.998);
          float ehSelf = texture2D(uDepthTex, epUv).g * 22.0 - 5.5;

          float ePelagosZoneGate = smoothstep(-162.0, -142.0, epPos.x) * (1.0 - smoothstep(108.0, 128.0, epPos.x)) * (1.0 - smoothstep(115.0, 138.0, epPos.y));
          float eEarthZoneGate = smoothstep(132.0, 152.0, epPos.x) * (1.0 - smoothstep(524.0, 546.0, epPos.x));

          float epDiff;
          float epHasEnemy;
          computeFrontlineRange(epPos, 0, 18, 1, epDiff, epHasEnemy);
          float epOnLand = step(0.14, ehSelf) * ePelagosZoneGate;
          float pActiveFront = epHasEnemy * (1.0 - uAllClear) * epOnLand;

          float etDiff;
          float etHasEnemy;
          computeFrontlineRange(epPos, 18, 44, 0, etDiff, etHasEnemy);
          float eEarthMask = eEarthZoneGate * uEarthActive;
          float etOnLand = step(0.14, ehSelf) * eEarthMask;
          float tActiveFront = etHasEnemy * (1.0 - uEarthAllClear) * etOnLand;

          float seamDiff = epPos.x < 130.0 ? epDiff : etDiff;
          float activeFront = clamp(pActiveFront + tActiveFront, 0.0, 1.0);
          float seamCore = step(abs(seamDiff), 1.15) * activeFront;
          float seamHalo = step(abs(seamDiff), 2.8) * activeFront;
          float pulse = 0.85 + 0.20 * sin(floor(uTime * 3.0) * 1.1 + epPos.x * 0.12 - epPos.y * 0.12);
          float eShroudAmt = computeSmoothShroud(epPos);
          vec3 territoryEmissive = vec3(0.0);
          territoryEmissive += vec3(0.98, 0.28, 0.36) * seamHalo * 0.35;
          territoryEmissive += vec3(1.0, 0.94, 0.80) * seamCore * pulse * 0.95;
          totalEmissiveRadiance += territoryEmissive * (1.0 - step(0.5, eShroudAmt) * 0.96);
          `
        )
        .replace(
          '#include <opaque_fragment>',
          `
          float outLum = max(0.0001, dot(outgoingLight, vec3(0.299, 0.587, 0.114)));
          float quantLum = floor(outLum * 7.0 + 0.5) / 7.0;
          outgoingLight *= mix(1.0, quantLum / outLum, 0.52);
          #include <opaque_fragment>
          `
        );
  };

  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  mesh.castShadow = true;

  const updateTerritory = (
    liberatedIds: string[],
    clearedOutposts: string[],
    reclaimedList: string[],
    elapsed: number,
    settlementLevels: Record<string, number> = {},
    extraClearedIds: string[] = [],
    capturedIds: string[] = [],
    capturedLinks: Array<{ townId: string; campId: string }> = [],
    suppressedCampIds: string[] = [],
    revealCircles?: THREE.Vector3[]
  ) => {
    uniforms.uTime.value = elapsed;
    if (revealCircles) {
      for (let i = 0; i < 36; i++) {
        if (i < revealCircles.length) {
          uniforms.uReveal.value[i].copy(revealCircles[i]);
        } else {
          uniforms.uReveal.value[i].set(0, 0, 0);
        }
      }
    }
    const allReclaimed = reclaimedList.includes('water');
    const prologueDone = allReclaimed || liberatedIds.includes('valenport_prologue');
    const coveCleared = allReclaimed || liberatedIds.includes('smugglers_cove');
    const linkedCampIds = new Set(capturedLinks.map((l) => l.campId));

    let freeCount = 0;
    for (let i = 0; i < PELAGOS_TERRITORY_NODES.length; i++) {
      const node = PELAGOS_TERRITORY_NODES[i];
      const isMegacamp = node.id.startsWith('megacamp_');
      if (
        !isMegacamp &&
        !capturedIds.includes(node.id) &&
        !linkedCampIds.has(node.id) &&
        (allReclaimed || liberatedIds.includes(node.id) || clearedOutposts.includes(node.id))
      ) {
        freeCount++;
      }
    }

    const totalCleared =
      freeCount + (prologueDone ? 1 : 0) + (coveCleared ? 1 : 0) + extraClearedIds.length;
    const enemyShrink = Math.min(7.5, totalCleared * 0.45);
    const friendlyBoost = Math.min(5.5, totalCleared * 0.35);

    let enemyCount = 0;
    for (let i = 0; i < PELAGOS_TERRITORY_NODES.length; i++) {
      const node = PELAGOS_TERRITORY_NODES[i];
      const isMegacamp = node.id.startsWith('megacamp_');
      const isSuppressed = suppressedCampIds.includes(node.id);
      const isCaptured = capturedIds.includes(node.id);
      const isLinkingCamp = linkedCampIds.has(node.id);
      const isMegaCleared =
        isMegacamp &&
        allReclaimed &&
        (clearedOutposts.includes(node.id) || liberatedIds.includes(node.id));
      const isFree =
        (!isMegacamp || isMegaCleared) &&
        !isCaptured &&
        !isLinkingCamp &&
        (isMegacamp
          ? isMegaCleared
          : allReclaimed ||
            liberatedIds.includes(node.id) ||
            clearedOutposts.includes(node.id));
      if (isFree) {
        const hubLv = Math.max(1, Math.min(5, settlementLevels[node.id] ?? 1));
        uniforms.uFriendly.value[i + 1].set(
          node.x,
          node.z,
          node.r + 4.5 + (hubLv - 1) * 1.6 + friendlyBoost,
          1
        );
        uniforms.uEnemy.value[i].set(0, 0, 0, 0);
      } else {
        uniforms.uFriendly.value[i + 1].set(0, 0, 0, 0);
        const r = isMegacamp
          ? isSuppressed
            ? Math.max(8.5, node.r * 0.48)
            : node.r
          : isCaptured || isLinkingCamp
          ? Math.max(15.5, node.r)
          : Math.max(8.0, node.r - enemyShrink);
        uniforms.uEnemy.value[i].set(node.x, node.z, r, 1);
        enemyCount++;
      }
    }

    for (let j = 0; j < 4; j++) {
      const link = capturedLinks[j];
      const townNode = link ? PELAGOS_TERRITORY_NODES.find((n) => n.id === link.townId) : null;
      const campNode = link ? PELAGOS_TERRITORY_NODES.find((n) => n.id === link.campId) : null;
      if (townNode && campNode) {
        uniforms.uCaptureLinks.value[j].set(townNode.x, townNode.z, campNode.x, campNode.z);
        uniforms.uCaptureLinkActive.value[j] = 1;
        enemyCount++;
      } else {
        uniforms.uCaptureLinks.value[j].set(0, 0, 0, 0);
        uniforms.uCaptureLinkActive.value[j] = 0;
      }
    }

    // Valenport Standing Capital Sanctuary expands noticeably on Prologue defense, upgrades, and any cleared location
    const valenportCaptured = capturedIds.includes('valenport');
    const valenportLv = Math.max(1, Math.min(5, settlementLevels['valenport'] ?? 1));
    const valenportRadius = valenportCaptured
      ? 10.0
      : 20.5 +
        (prologueDone ? 5.0 : 0) +
        (valenportLv - 1) * 1.8 +
        Math.min(9.5, totalCleared * 0.55);
    uniforms.uFriendly.value[0].set(-58, 48, valenportRadius, 1);

    if (coveCleared) {
      uniforms.uEnemy.value[17].set(0, 0, 0, 0);
    } else {
      uniforms.uEnemy.value[17].set(-124, 62, Math.max(7.5, 13.5 - enemyShrink * 0.6), 1);
      enemyCount++;
    }
    uniforms.uAllClear.value = enemyCount === 0 ? 1 : 0;

    // --- Continent 2: Terravora (Earth) Dynamic Enemy Borders & Frontline (indices 18..35) ---
    const earthUnlocked = allReclaimed;
    const earthReclaimed = reclaimedList.includes('earth');
    uniforms.uEarthActive.value = earthUnlocked ? 1 : 0;

    let earthClearedCount = 0;
    TERRAVO_TERRITORY_NODES.forEach((node) => {
      if (
        earthReclaimed ||
        liberatedIds.includes(node.id) ||
        clearedOutposts.includes(node.id)
      ) {
        earthClearedCount++;
      }
    });

    // Western Amberfin Strait Landing foothold (slot 18) expands as Terravora nodes liberate
    uniforms.uFriendly.value[18].set(
      154,
      102,
      earthUnlocked ? 13.5 + earthClearedCount * 1.15 : 0,
      earthUnlocked ? 1 : 0
    );
    uniforms.uEnemy.value[18].set(0, 0, 0, 0);

    let earthEnemyCount = 0;
    const earthShrink = Math.min(7.0, earthClearedCount * 0.5);
    const earthBoost = Math.min(6.0, earthClearedCount * 0.4);
    for (let i = 0; i < TERRAVO_TERRITORY_NODES.length; i++) {
      const slot = 19 + i;
      if (slot >= 44) break;
      const node = TERRAVO_TERRITORY_NODES[i];
      const isFree =
        earthReclaimed ||
        liberatedIds.includes(node.id) ||
        clearedOutposts.includes(node.id);
      if (!earthUnlocked) {
        uniforms.uFriendly.value[slot].set(0, 0, 0, 0);
        uniforms.uEnemy.value[slot].set(0, 0, 0, 0);
      } else if (isFree) {
        const hubLv = Math.max(1, Math.min(5, settlementLevels[node.id] ?? 1));
        uniforms.uFriendly.value[slot].set(
          node.x,
          node.z,
          node.r + 3.5 + (hubLv - 1) * 1.4 + earthBoost,
          1
        );
        uniforms.uEnemy.value[slot].set(0, 0, 0, 0);
      } else {
        uniforms.uFriendly.value[slot].set(0, 0, 0, 0);
        uniforms.uEnemy.value[slot].set(node.x, node.z, Math.max(9.0, node.r - earthShrink), 1);
        earthEnemyCount++;
      }
    }
    for (let k = 19 + TERRAVO_TERRITORY_NODES.length; k < 44; k++) {
      uniforms.uFriendly.value[k].set(0, 0, 0, 0);
      uniforms.uEnemy.value[k].set(0, 0, 0, 0);
    }
    uniforms.uEarthAllClear.value = earthReclaimed || (earthUnlocked && earthEnemyCount === 0) ? 1 : 0;
  };

  const updateTime = (elapsed: number) => {
    uniforms.uTime.value = elapsed;
  };

  updateTerritory([], [], reclaimedIds, 0, {}, [], [], [], [], [
    new THREE.Vector3(-58, 48, 30),
    new THREE.Vector3(-76, 56, 20),
  ]);

  return { mesh, updateTime, updateTerritory };
}

export interface StoryAdvanceHandle {
  group: THREE.Group;
  setRoute: (
    waypoints: Array<[number, number]>,
    isPrologue: boolean,
    isComplete: boolean,
    accentHex?: number
  ) => void;
  update: (elapsed: number) => void;
  dispose: () => void;
}

export function buildStoryAdvanceLine(chaosUnlocked: boolean): StoryAdvanceHandle {
  const group = new THREE.Group();

  const uniforms = {
    uTime: { value: 0 },
    uLength: { value: 16.0 },
    uColorBase: { value: new THREE.Color(0x38bdf8) },
    uColorCore: { value: new THREE.Color(0xfef9c3) },
  };

  const ribbonMat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.NormalBlending,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uLength;
      uniform vec3 uColorBase;
      uniform vec3 uColorCore;
      varying vec2 vUv;

      void main() {
        float edge = sin(vUv.y * 3.14159265);
        edge = pow(max(0.0, edge), 1.4);

        float chevCoord = vUv.x * uLength - uTime * 1.15;
        float chev = fract(chevCoord);
        float dash = smoothstep(0.18, 0.34, chev) * smoothstep(0.72, 0.56, chev);

        float intensity = dash * 0.42 * edge;
        vec3 col = mix(uColorBase, uColorCore, 0.22);
        gl_FragColor = vec4(col, clamp(intensity, 0.0, 0.48));
      }
    `,
  });

  const ribbonGeo = new THREE.BufferGeometry();
  const ribbonMesh = new THREE.Mesh(ribbonGeo, ribbonMat);
  ribbonMesh.renderOrder = 2;
  group.add(ribbonMesh);

  // Target spearhead beacon at the end of the moving story line
  const targetMarker = new THREE.Group();
  const diamondMat = new THREE.MeshBasicMaterial({
    color: 0xfef08a,
    transparent: true,
    opacity: 0.9,
  });
  const diamond = new THREE.Mesh(new THREE.OctahedronGeometry(0.85, 0), diamondMat);
  diamond.position.y = 3.8;

  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
  });
  const targetRing = new THREE.Mesh(new THREE.RingGeometry(2.2, 2.75, 4), ringMat);
  targetRing.rotation.x = -Math.PI / 2;
  targetRing.rotation.z = Math.PI / 4;
  targetRing.position.y = 0.55;

  targetMarker.add(diamond, targetRing);
  group.add(targetMarker);

  const setRoute = (
    waypoints: Array<[number, number]>,
    isPrologue: boolean,
    isComplete: boolean,
    accentHex = 0x38bdf8
  ) => {
    if (waypoints.length < 2) {
      group.visible = false;
      return;
    }
    group.visible = true;

    if (isPrologue) {
      uniforms.uColorBase.value.setHex(0xf43f5e);
      uniforms.uColorCore.value.setHex(0xfef08a);
      diamondMat.color.setHex(0xfef08a);
      ringMat.color.setHex(0xf43f5e);
    } else if (isComplete) {
      uniforms.uColorBase.value.setHex(0x34d399);
      uniforms.uColorCore.value.setHex(0xfef9c3);
      diamondMat.color.setHex(0x34d399);
      ringMat.color.setHex(0x34d399);
    } else {
      uniforms.uColorBase.value.setHex(accentHex);
      uniforms.uColorCore.value.setHex(0xfef9c3);
      diamondMat.color.setHex(0xfef08a);
      ringMat.color.setHex(accentHex);
    }

    const ctrlPts = waypoints.map(([wx, wz]) => {
      const ty = getTerrainHeight(wx, wz, chaosUnlocked);
      return new THREE.Vector3(wx, Math.max(0.25, ty) + 0.35, wz);
    });

    const curve = new THREE.CatmullRomCurve3(ctrlPts, false, 'catmullrom', 0.45);
    const totalLen = Math.max(24, curve.getLength());
    uniforms.uLength.value = Math.max(10, totalLen * 0.22);
    const segments = Math.min(240, Math.max(96, Math.round(totalLen * 0.65)));
    const halfWidth = 0.26;
    const positions = new Float32Array((segments + 1) * 2 * 3);
    const uvs = new Float32Array((segments + 1) * 2 * 2);
    const indices: number[] = [];

    const pt = new THREE.Vector3();
    const tan = new THREE.Vector3();
    const side = new THREE.Vector3();
    const up = new THREE.Vector3(0, 1, 0);

    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      curve.getPointAt(t, pt);
      curve.getTangentAt(t, tan).normalize();
      side.crossVectors(tan, up).normalize();

      const ty = getTerrainHeight(pt.x, pt.z, chaosUnlocked);
      const yPos = Math.max(0.75, ty + 0.72, pt.y * 0.35 + (ty + 0.72) * 0.65);

      const leftIdx = i * 2;
      const rightIdx = i * 2 + 1;

      positions[leftIdx * 3] = pt.x - side.x * halfWidth;
      positions[leftIdx * 3 + 1] = yPos;
      positions[leftIdx * 3 + 2] = pt.z - side.z * halfWidth;

      positions[rightIdx * 3] = pt.x + side.x * halfWidth;
      positions[rightIdx * 3 + 1] = yPos;
      positions[rightIdx * 3 + 2] = pt.z + side.z * halfWidth;

      uvs[leftIdx * 2] = t;
      uvs[leftIdx * 2 + 1] = 0;
      uvs[rightIdx * 2] = t;
      uvs[rightIdx * 2 + 1] = 1;

      if (i < segments) {
        const a = leftIdx;
        const b = rightIdx;
        const c = leftIdx + 2;
        const d = rightIdx + 2;
        indices.push(a, b, c, b, d, c);
      }
    }

    ribbonGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    ribbonGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    ribbonGeo.setIndex(indices);
    ribbonGeo.computeBoundingSphere();

    const lastWp = waypoints[waypoints.length - 1];
    const endY = Math.max(0.5, getTerrainHeight(lastWp[0], lastWp[1], chaosUnlocked));
    targetMarker.position.set(lastWp[0], endY, lastWp[1]);
  };

  const update = (elapsed: number) => {
    uniforms.uTime.value = elapsed;
    diamond.rotation.y = elapsed * 2.2;
    diamond.position.y = 4.5 + Math.sin(elapsed * 3.2) * 0.45;
    const s = 1 + Math.sin(elapsed * 3.6) * 0.14;
    targetRing.scale.set(s, s, 1);
  };

  const dispose = () => {
    ribbonGeo.dispose();
    ribbonMat.dispose();
    diamond.geometry.dispose();
    diamondMat.dispose();
    targetRing.geometry.dispose();
    ringMat.dispose();
  };

  return { group, setRoute, update, dispose };
}

export function createRouteCurve(
  a: ContinentDef,
  b: ContinentDef,
  chaosUnlocked: boolean
): THREE.CatmullRomCurve3 {
  const startY =
    a.id === 'air'
      ? (a.settlements?.[0]?.elevationY ?? 24) + 0.5
      : Math.max(0.85, getTerrainHeight(a.position[0], a.position[1], chaosUnlocked) + 0.2);
  const endY =
    b.id === 'air'
      ? (b.settlements?.[0]?.elevationY ?? 24) + 0.5
      : Math.max(0.85, getTerrainHeight(b.position[0], b.position[1], chaosUnlocked) + 0.2);

  const mx1 = a.position[0] + (b.position[0] - a.position[0]) * 0.35;
  const mz1 = a.position[1] + (b.position[1] - a.position[1]) * 0.35;
  const mx2 = a.position[0] + (b.position[0] - a.position[0]) * 0.68;
  const mz2 = a.position[1] + (b.position[1] - a.position[1]) * 0.68;

  const midBoost = a.id === 'air' || b.id === 'air' ? 5.5 : 1.6;
  const y1 = Math.max(
    startY + (endY - startY) * 0.35,
    getTerrainHeight(mx1, mz1, chaosUnlocked) + midBoost
  );
  const y2 = Math.max(
    startY + (endY - startY) * 0.68,
    getTerrainHeight(mx2, mz2, chaosUnlocked) + midBoost
  );

  const pts = [
    new THREE.Vector3(a.position[0], startY, a.position[1]),
    new THREE.Vector3(mx1, y1, mz1),
    new THREE.Vector3(mx2, y2, mz2),
    new THREE.Vector3(b.position[0], endY, b.position[1]),
  ];
  return new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.5);
}

/**
 * Builds Pelagos's Grand East-West Caravan Highway linking Reef Trade City (NW) ->
 * Valenport (Capital) -> Reedford (Bridge) -> Lumenbrook -> Solstice Harbor (NE).
 */
export function buildRoadAndBridgeNetwork(chaosUnlocked: boolean): THREE.Group {
  const group = new THREE.Group();

  const cobbleTex = getPixelCobbleTexture();
  const masonryTex = getPixelMasonryTexture();
  const fabricTex = getPixelFabricTexture();

  const roadMat = new THREE.MeshStandardMaterial({
    color: 0xf4e3bd,
    map: cobbleTex,
    roughness: 0.9,
    metalness: 0.04,
  });
  const bridgeStoneMat = new THREE.MeshStandardMaterial({
    color: 0xe6decb,
    map: masonryTex,
    roughness: 0.78,
    metalness: 0.06,
  });
  const parapetMat = new THREE.MeshStandardMaterial({
    color: 0xf2ece0,
    map: masonryTex,
    roughness: 0.65,
    metalness: 0.05,
  });
  const lanternMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfbbf24,
    emissiveIntensity: 0.95,
    roughness: 0.3,
  });

  const slabGeo = new THREE.BoxGeometry(1.18, 0.18, 1.38);
  const bridgePlankGeo = new THREE.BoxGeometry(1.75, 0.32, 1.55);
  const parapetGeo = new THREE.BoxGeometry(0.18, 0.36, 1.55);
  const archRibGeo = new THREE.TorusGeometry(0.85, 0.22, 5, 10, Math.PI);
  const pierGeo = new THREE.BoxGeometry(0.68, 3.0, 0.72);
  const postGeo = new THREE.BoxGeometry(0.2, 0.8, 0.2);
  const lanternGeo = new THREE.OctahedronGeometry(0.2, 0);

  const highways: Array<Array<[number, number]>> = [
    // Grand Southern Caravan Highway: Valenport -> Reedford -> Lumenbrook -> Solstice Harbor
    [
      [-58, 48],
      [-46, 32],
      [-34, 24],
      [-22, 20],
      [-14, 18],
      [-6, 16.5],
      [2, 13],
      [24, 6],
      [44, -6],
      [56, -18],
      [64, -26],
    ],
    // Western Trade Highway: Valenport -> Coral Shrine -> Reef Trade City
    [
      [-58, 48],
      [-70, 32],
      [-80, 14],
      [-92, -4],
      [-106, -16],
    ],
  ];

  highways.forEach((waypoints) => {
    const pts = waypoints.map(([wx, wz]) => {
      const ty = getTerrainHeight(wx, wz, chaosUnlocked);
      return new THREE.Vector3(wx, ty < 0.35 ? 1.15 : ty + 0.14, wz);
    });
    const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.5);
    const len = curve.getLength();
    const count = Math.max(55, Math.floor(len * 0.82));

    for (let i = 7; i <= count - 7; i++) {
      const t = i / count;
      const pt = curve.getPointAt(t);
      const tangent = curve.getTangentAt(t);
      const yaw = Math.atan2(tangent.x, tangent.z);
      const groundY = getTerrainHeight(pt.x, pt.z, chaosUnlocked);

      if (groundY < 0.34) {
        const deckY = Math.max(1.18, pt.y + 0.2);
        const deck = new THREE.Mesh(bridgePlankGeo, bridgeStoneMat);
        deck.position.set(pt.x, deckY, pt.z);
        deck.rotation.y = yaw;
        deck.castShadow = true;
        deck.receiveShadow = true;

        const sideX = Math.cos(yaw) * 0.78;
        const sideZ = -Math.sin(yaw) * 0.78;
        const paraL = new THREE.Mesh(parapetGeo, parapetMat);
        paraL.position.set(pt.x + sideX, deckY + 0.28, pt.z + sideZ);
        paraL.rotation.y = yaw;
        const paraR = new THREE.Mesh(parapetGeo, parapetMat);
        paraR.position.set(pt.x - sideX, deckY + 0.28, pt.z - sideZ);
        paraR.rotation.y = yaw;
        group.add(deck, paraL, paraR);

        if (i % 2 === 0) {
          const arch = new THREE.Mesh(archRibGeo, bridgeStoneMat);
          arch.position.set(pt.x, deckY - 0.88, pt.z);
          arch.rotation.y = yaw + Math.PI / 2;
          group.add(arch);
        }

        if (i % 3 === 0) {
          const pier = new THREE.Mesh(pierGeo, bridgeStoneMat);
          pier.position.set(pt.x, deckY - 1.5, pt.z);
          pier.rotation.y = yaw;
          group.add(pier);

          const post = new THREE.Mesh(postGeo, parapetMat);
          post.position.set(pt.x + sideX, deckY + 0.52, pt.z + sideZ);
          const gem = new THREE.Mesh(lanternGeo, lanternMat);
          gem.position.set(pt.x + sideX, deckY + 0.98, pt.z + sideZ);
          group.add(post, gem);
        }
      } else {
        const slab = new THREE.Mesh(slabGeo, roadMat);
        const tiltX = Math.atan2(-tangent.y, Math.hypot(tangent.x, tangent.z));
        slab.position.set(pt.x, groundY + 0.09, pt.z);
        slab.rotation.set(tiltX * 0.6, yaw, 0);
        slab.receiveShadow = true;
        group.add(slab);
      }
    }
  });

  // Roadside Merchant Waystation Camps
  [
    [4, 13],
    [-74, 24],
    [45, -7],
  ].forEach(([campX, campZ]) => {
    const campY = getTerrainHeight(campX, campZ, chaosUnlocked);
    if (campY > 0.7) {
      const camp = new THREE.Group();
      camp.position.set(campX, campY, campZ);
      const stoneFloor = new THREE.Mesh(
        new THREE.CylinderGeometry(2.5, 2.9, 0.28, 7),
        bridgeStoneMat
      );
      stoneFloor.position.y = 0.1;
      const tent = new THREE.Mesh(
        new THREE.ConeGeometry(1.25, 1.55, 4),
        new THREE.MeshStandardMaterial({ color: 0xf5c894, map: fabricTex, roughness: 0.82 })
      );
      tent.position.set(-0.8, 0.8, -0.5);
      tent.rotation.y = 0.4;
      const campfire = new THREE.Mesh(new THREE.OctahedronGeometry(0.3, 0), lanternMat);
      campfire.position.set(0.9, 0.42, 0.6);
      camp.add(stoneFloor, tent, campfire);
      group.add(camp);
    }
  });

  return group;
}

export function buildBiomeProps(chaosUnlocked: boolean): THREE.Group {
  const group = new THREE.Group();
  const pineTransforms: Array<{ pos: THREE.Vector3; scale: number; col: number }> = [];
  const cypressTransforms: Array<{ pos: THREE.Vector3; scale: number; col: number }> = [];
  const rockTransforms: Array<{ pos: THREE.Vector3; scale: number; rot: number; col: number }> = [];

  const protectedSites = [
    ...CONTINENTS.flatMap((c) =>
      (c.settlements ?? []).map((s) => ({
        x: s.position[0],
        z: s.position[1],
        r:
          s.id === 'ironroot_bastion'
            ? 55
            : s.tier === 'dungeon'
            ? 22
            : s.tier === 'lore'
            ? 14
            : s.tier === 'capital' || s.tier === 'city'
            ? 13
            : 7,
      }))
    ),
    // Pelagos Frozen Alpine Lakes & Freshwater Lakes stay clear of scattered trees/rocks
    { x: -4, z: -36, r: 10.5 },
    { x: -92, z: -36, r: 9.8 },
    { x: 34, z: -40, r: 9.2 },
    { x: -2, z: -2, r: 11.5 },
    { x: -58, z: 4, r: 10.5 },
    { x: 52, z: 16, r: 9.2 },
    // Reserved Terravora Dungeon 3 (Caldera) & Dungeon 2 (Sinkhole) basins stay completely uncluttered
    { x: 434, z: 48, r: 22 },
    { x: 362, z: 194, r: 22 },
  ];

  for (let i = 0; i < 2800; i++) {
    const rx = -165 + hash2D(i * 1.37, 4.1) * 705;
    const rz = -95 + hash2D(9.2, i * 2.13) * 410;
    const h = getTerrainHeight(rx, rz, chaosUnlocked);
    if (h < 0.72 || h > 9.6) continue;

    let blocked = false;
    for (let k = 0; k < protectedSites.length; k++) {
      const site = protectedSites[k];
      if (Math.hypot(rx - site.x, rz - site.z) < site.r) {
        blocked = true;
        break;
      }
    }
    if (blocked) continue;

    const kindHash = hash2D(i * 3.1, i * 0.7);
    if (rx >= 128) {
      // Terravora (Earth) vegetation & canyon rocks
      if (kindHash < 0.52) {
        const col = hash2D(i, 43) > 0.45 ? 0x4d7c4f : 0xb47b3c;
        cypressTransforms.push({
          pos: new THREE.Vector3(rx, h, rz),
          scale: 1.0 + hash2D(i, 5) * 0.9,
          col,
        });
      } else {
        rockTransforms.push({
          pos: new THREE.Vector3(rx, h, rz),
          scale: 0.85 + hash2D(i, 13) * 1.35,
          rot: hash2D(i, 19) * Math.PI * 2,
          col: hash2D(i, 37) > 0.4 ? 0xb47249 : 0x57534e,
        });
      }
      continue;
    }

    if (kindHash < 0.42 && rz > -8) {
      // Frosted boreal sea-cypresses along southern Pelagos hills
      const col = hash2D(i, 23) > 0.5 ? 0x265a6e : 0x35748c;
      cypressTransforms.push({
        pos: new THREE.Vector3(rx, h, rz),
        scale: 0.95 + hash2D(i, 5) * 0.85,
        col,
      });
    } else if (kindHash < 0.74) {
      // Snow-dusted northern pines & frosted ocean spruces
      const col =
        rz < -12
          ? hash2D(i, 29) > 0.35
            ? 0xe0f2fe
            : 0x7dd3fc
          : rz < 4
          ? hash2D(i, 31) > 0.45
            ? 0xbae6fd
            : 0x2c697e
          : rx < -20
          ? 0x245669
          : 0x34748c;
      pineTransforms.push({
        pos: new THREE.Vector3(rx, h, rz),
        scale: 0.95 + hash2D(i, 7) * 0.95,
        col,
      });
    } else {
      rockTransforms.push({
        pos: new THREE.Vector3(rx, h, rz),
        scale: 0.7 + hash2D(i, 13) * 1.1,
        rot: hash2D(i, 19) * Math.PI * 2,
        col: rz < -10 ? 0x93c5fd : rz < 6 ? 0x647f9c : 0x567391,
      });
    }
  }

  const dummy = new THREE.Object3D();
  const cTmp = new THREE.Color();
  const foliageTex = getPixelFoliageTexture();
  const rockTex = getPixelRockTexture();

  if (pineTransforms.length > 0) {
    const trunkGeo = new THREE.CylinderGeometry(0.15, 0.22, 0.95, 5);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a3525, roughness: 0.9 });
    const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, pineTransforms.length);

    const canopyGeo = new THREE.ConeGeometry(0.85, 2.1, 6);
    const canopyMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: foliageTex,
      roughness: 0.88,
    });
    const canopyInst = new THREE.InstancedMesh(canopyGeo, canopyMat, pineTransforms.length);

    pineTransforms.forEach((t, idx) => {
      dummy.position.set(t.pos.x, t.pos.y + 0.45 * t.scale, t.pos.z);
      dummy.scale.setScalar(t.scale);
      dummy.rotation.set(0, idx * 0.7, 0);
      dummy.updateMatrix();
      trunkInst.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(t.pos.x, t.pos.y + 1.55 * t.scale, t.pos.z);
      dummy.updateMatrix();
      canopyInst.setMatrixAt(idx, dummy.matrix);
      cTmp.setHex(t.col);
      canopyInst.setColorAt(idx, cTmp);
    });

    trunkInst.computeBoundingSphere();
    canopyInst.computeBoundingSphere();
    group.add(trunkInst, canopyInst);
  }

  if (cypressTransforms.length > 0) {
    const cTrunkGeo = new THREE.CylinderGeometry(0.11, 0.16, 0.75, 5);
    const cTrunkMat = new THREE.MeshStandardMaterial({ color: 0x4b3628, roughness: 0.9 });
    const cTrunkInst = new THREE.InstancedMesh(cTrunkGeo, cTrunkMat, cypressTransforms.length);

    const cFoliageGeo = new THREE.ConeGeometry(0.42, 2.95, 6);
    const cFoliageMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: foliageTex,
      roughness: 0.85,
    });
    const cFoliageInst = new THREE.InstancedMesh(cFoliageGeo, cFoliageMat, cypressTransforms.length);

    cypressTransforms.forEach((t, idx) => {
      dummy.position.set(t.pos.x, t.pos.y + 0.35 * t.scale, t.pos.z);
      dummy.scale.setScalar(t.scale);
      dummy.rotation.set(0, idx * 1.1, 0);
      dummy.updateMatrix();
      cTrunkInst.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(t.pos.x, t.pos.y + 1.85 * t.scale, t.pos.z);
      dummy.updateMatrix();
      cFoliageInst.setMatrixAt(idx, dummy.matrix);
      cTmp.setHex(t.col);
      cFoliageInst.setColorAt(idx, cTmp);
    });

    cTrunkInst.computeBoundingSphere();
    cFoliageInst.computeBoundingSphere();
    group.add(cTrunkInst, cFoliageInst);
  }

  if (rockTransforms.length > 0) {
    const rockGeo = new THREE.DodecahedronGeometry(0.65, 0);
    const rockMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: rockTex,
      roughness: 0.92,
    });
    const rockInst = new THREE.InstancedMesh(rockGeo, rockMat, rockTransforms.length);

    rockTransforms.forEach((r, idx) => {
      dummy.position.set(r.pos.x, r.pos.y + 0.2 * r.scale, r.pos.z);
      dummy.scale.set(r.scale * 1.25, r.scale * 0.78, r.scale);
      dummy.rotation.set(0.2, r.rot, 0.1);
      dummy.updateMatrix();
      rockInst.setMatrixAt(idx, dummy.matrix);
      cTmp.setHex(r.col);
      rockInst.setColorAt(idx, cTmp);
    });

    rockInst.computeBoundingSphere();
    group.add(rockInst);
  }

  return group;
}

export function buildContinentLandmark(
  def: ContinentDef,
  isReclaimed: boolean,
  chaosUnlocked: boolean
): BuiltLandmark {
  const groundY =
    def.id === 'air'
      ? def.settlements?.[0]?.elevationY ?? 24
      : getTerrainHeight(def.position[0], def.position[1], chaosUnlocked);
  const group = new THREE.Group();
  group.position.set(def.position[0], groundY, def.position[1]);

  let floatingParts: THREE.Object3D[] = [];
  let bobbingShips: Array<{ obj: THREE.Object3D; baseY: number; phase: number }> = [];
  let rotatingParts: Array<{ obj: THREE.Object3D; speed: number }> = [];
  let extraHitProxies: THREE.Mesh[] = [];
  let shrineBeacons: Record<string, THREE.Mesh> = {};
  let outpostBeacons: Record<string, THREE.Mesh> = {};
  let occupiedBorders: Record<string, THREE.Mesh[]> = {};
  let occupiedEffects: Record<string, THREE.Object3D[]> = {};
  let patrolAgents: PatrolAgent[] = [];
  let updateBattleEffects:
    | ((
        elapsed: number,
        prologueDone: boolean,
        allZonesFree: boolean,
        isNodeFree: (nodeId: string) => boolean,
        act1Complete?: boolean
      ) => void)
    | undefined;

  const stoneMat = new THREE.MeshStandardMaterial({
    color: def.secondaryColor,
    map: getPixelMasonryTexture(),
    roughness: 0.85,
    metalness: 0.1,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x1c2231,
    roughness: 0.45,
    metalness: 0.75,
  });

  if (def.id === 'fire') {
    const res = buildFireDistrict(group, def, isReclaimed, chaosUnlocked);
    floatingParts = res.floatingParts;
    rotatingParts = res.rotatingParts ?? [];
  } else if (def.id === 'water') {
    const res = buildWaterDistrict(group, def, isReclaimed, chaosUnlocked);
    floatingParts = res.floatingParts;
    bobbingShips = res.bobbingShips ?? [];
    rotatingParts = res.rotatingParts ?? [];
    extraHitProxies = res.extraHitProxies ?? [];
    shrineBeacons = res.shrineBeacons ?? {};
    outpostBeacons = res.outpostBeacons ?? {};
    occupiedBorders = res.occupiedBorders ?? {};
    occupiedEffects = res.occupiedEffects ?? {};
    patrolAgents = res.patrolAgents ?? [];
    updateBattleEffects = res.updateBattleEffects;
  } else if (def.id === 'earth') {
    const res = buildEarthDistrict(group, def, isReclaimed, chaosUnlocked);
    floatingParts = res.floatingParts;
    rotatingParts = res.rotatingParts ?? [];
    extraHitProxies = res.extraHitProxies ?? [];
    shrineBeacons = res.shrineBeacons ?? {};
    outpostBeacons = res.outpostBeacons ?? {};
    occupiedBorders = res.occupiedBorders ?? {};
    occupiedEffects = res.occupiedEffects ?? {};
    patrolAgents = res.patrolAgents ?? [];
  } else if (def.id === 'air') {
    const res = buildAirDistrict(group, def, isReclaimed);
    floatingParts = res.floatingParts;
    bobbingShips = res.bobbingShips ?? [];
    rotatingParts = res.rotatingParts ?? [];
    extraHitProxies = res.extraHitProxies ?? [];
    shrineBeacons = res.shrineBeacons ?? {};
    outpostBeacons = res.outpostBeacons ?? {};
    occupiedBorders = res.occupiedBorders ?? {};
    occupiedEffects = res.occupiedEffects ?? {};
    patrolAgents = res.patrolAgents ?? [];
  } else if (def.id === 'free_city') {
    const emeraldMat = new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x059669, emissiveIntensity: 0.7, roughness: 0.3 });
    const dais = new THREE.Mesh(new THREE.CylinderGeometry(5.8, 6.8, 1.2, 8), stoneMat);
    dais.position.y = 0.5;
    const keep = new THREE.Mesh(new THREE.BoxGeometry(5.2, 4.4, 5.2), stoneMat);
    keep.position.y = 3.0;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(2.6, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), emeraldMat);
    dome.position.y = 5.1;
    group.add(dais, keep, dome);
  } else if (def.id === 'light_center') {
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfbbf24, emissiveIntensity: 1.0, roughness: 0.22, metalness: 0.55 });
    const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35, flatShading: true });
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 8.6, 1.4, 8), marbleMat);
    plinth.position.y = 0.7;
    const sanctum = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.4, 5.4, 8), marbleMat);
    sanctum.position.y = 3.8;
    const sunRing = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.22, 8, 28), goldMat);
    sunRing.position.y = 7.6;
    group.add(plinth, sanctum, sunRing);
    rotatingParts.push({ obj: sunRing, speed: 0.45 });
  }

  const beaconHeight =
    def.id === 'fire' ? 6.2 : def.id === 'air' ? 12.2 : def.id === 'earth' ? 11.4 : def.id === 'light_center' ? 12.8 : 10.6;
  const basePedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.62, 0.68, 6), darkMetalMat);
  basePedestal.position.set(0, 0.45, 0);
  const spireTip = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.45, 4), stoneMat);
  spireTip.position.set(0, 1.5, 0);
  if (def.id !== 'water' && def.id !== 'earth' && def.id !== 'air') {
    group.add(basePedestal, spireTip);
  }

  const beaconMesh = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.56, 0),
    new THREE.MeshStandardMaterial({
      color: isReclaimed ? 0xb9d86a : def.glowColor,
      emissive: isReclaimed ? 0xb9d86a : def.glowColor,
      emissiveIntensity: isReclaimed ? 1.45 : 0.9,
      roughness: 0.2,
      metalness: 0.5,
    })
  );
  beaconMesh.position.set(0, beaconHeight, 0);
  group.add(beaconMesh);
  floatingParts.push(beaconMesh);

  const hitProxy = new THREE.Mesh(
    new THREE.CylinderGeometry(12.5, 12.5, 11, 10),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitProxy.position.y = 3.2;
  hitProxy.layers.set(1);
  hitProxy.userData.continentId = def.id;
  group.add(hitProxy);

  return {
    def,
    group,
    beaconMesh,
    floatingParts,
    bobbingShips,
    rotatingParts,
    shrineBeacons,
    outpostBeacons,
    occupiedBorders,
    occupiedEffects,
    patrolAgents,
    updateBattleEffects,
    hitProxy,
    extraHitProxies,
    groundY,
  };
}

const EMPTY_WORLD_EQUIPPED: Record<EquipSlot, GearItem | null> = {
  weapon: null,
  offhand: null,
  helm: null,
  armor: null,
  boots: null,
};

export function buildHeroPawn(
  heroClass: HeroClassId,
  outfitId = 'blossom_noble',
  equipped: Record<EquipSlot, GearItem | null> = EMPTY_WORLD_EQUIPPED,
  maxAnisotropy = 4,
  gender: HeroGender = 'boy'
): THREE.Group {
  const pawn = new THREE.Group();
  pawn.scale.setScalar(1.38);

  const rig = buildEquippedHero3D(
    {
      heroClass,
      gender,
      outfitId,
      equipped,
    },
    maxAnisotropy
  );
  pawn.add(rig.root);

  // Cute sculpted Spirit Familiar companion floating beside hero
  const petGroup = new THREE.Group();
  petGroup.position.set(-0.76, 0.72, 0.18);
  const petMat = new THREE.MeshStandardMaterial({
    color: 0xa78bfa,
    emissive: 0x7c3aed,
    emissiveIntensity: 0.42,
    roughness: 0.35,
  });
  const petBody = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), petMat);
  const petEarL = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.14, 5), petMat);
  petEarL.position.set(-0.1, 0.18, 0);
  petEarL.rotation.z = 0.25;
  const petEarR = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.14, 5), petMat);
  petEarR.position.set(0.1, 0.18, 0);
  petEarR.rotation.z = -0.25;
  petGroup.add(petBody, petEarL, petEarR);
  pawn.add(petGroup);

  pawn.userData.heroTextures = rig.textures;
  return pawn;
}

export function disposeHeroPawn(pawn: THREE.Group): void {
  const textures = (pawn.userData.heroTextures as THREE.Texture[] | undefined) ?? [];
  disposeHeroObjectTree(pawn, textures);
}

export interface OceanPortalHandle {
  group: THREE.Group;
  hitProxy: THREE.Mesh;
  update: (elapsed: number, erratic?: boolean) => void;
}

const _galaxyDummyPos = new THREE.Vector3();
const _galaxyDummyQuat = new THREE.Quaternion();
const _galaxyDummyScale = new THREE.Vector3();
const _galaxyDummyMat = new THREE.Matrix4();
const _galaxyAxisY = new THREE.Vector3(0, 1, 0);

/**
 * Builds the Giant Pixelated Spiral Galaxy Darkness Portal in the middle ocean,
 * connecting topside Light Astralis directly down to the Upside-Down Darkness Realm.
 */
export function buildCentralOceanPortal(pos: [number, number]): OceanPortalHandle {
  const group = new THREE.Group();
  group.position.set(pos[0], 0.25, pos[1]);

  // 1. Primary High-Quality Pixelated Spiral Galaxy Disc (144x144 crisp pixel grid + 4x4 Bayer dither)
  const galaxyUniforms = {
    uTime: { value: 0 },
    uErratic: { value: 0 },
  };
  const galaxyDiscMat = new THREE.ShaderMaterial({
    uniforms: galaxyUniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uErratic;
      varying vec2 vUv;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      float valueNoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
          mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float bayer4(vec2 px) {
        vec2 c = mod(floor(px), 4.0);
        int idx = int(c.x) + int(c.y) * 4;
        if (idx == 0) return 0.0 / 16.0;
        if (idx == 1) return 8.0 / 16.0;
        if (idx == 2) return 2.0 / 16.0;
        if (idx == 3) return 10.0 / 16.0;
        if (idx == 4) return 12.0 / 16.0;
        if (idx == 5) return 4.0 / 16.0;
        if (idx == 6) return 14.0 / 16.0;
        if (idx == 7) return 6.0 / 16.0;
        if (idx == 8) return 3.0 / 16.0;
        if (idx == 9) return 11.0 / 16.0;
        if (idx == 10) return 1.0 / 16.0;
        if (idx == 11) return 9.0 / 16.0;
        if (idx == 12) return 15.0 / 16.0;
        if (idx == 13) return 7.0 / 16.0;
        if (idx == 14) return 13.0 / 16.0;
        return 5.0 / 16.0;
      }

      void main() {
        float res = 152.0;
        vec2 px = floor(vUv * res);
        vec2 p = ((px + 0.5) / res - 0.5) * 2.0;
        float r = length(p);
        if (r > 0.99) discard;

        float angle = atan(p.y, p.x);
        float spin = uTime * mix(0.42, 1.55, uErratic);
        float jitter = uErratic * 0.14 * sin(uTime * 11.0 + r * 14.0);
        float spiral = angle + (3.65 + uErratic * 1.35) * log(max(r, 0.045)) - spin + jitter;

        // 3 sweeping spiral galaxy arms + secondary cosmic wisps
        float turb = valueNoise(vec2(cos(spiral) * 2.4 + r * 4.5, sin(spiral) * 2.4 - uTime * mix(0.18, 0.72, uErratic)));
        float mainArms = 0.5 + 0.5 * cos(spiral * mix(3.0, 5.0, uErratic) + (turb - 0.5) * mix(1.35, 2.25, uErratic));
        float subSpurs = 0.5 + 0.5 * cos(spiral * 6.0 + r * 9.0);
        float armShape = clamp(pow(mainArms, 1.65) * 0.85 + pow(subSpurs, 2.6) * 0.25, 0.0, 1.0);

        float radialFade = smoothstep(0.98, 0.22, r);
        float bulge = smoothstep(0.46, 0.12, r);
        float density = clamp(armShape * radialFade + bulge * mix(0.65, 0.92, uErratic), 0.0, 1.0);

        // Ordered 4x4 pixel-art dithering across 6 richness bands
        float dither = bayer4(px) - 0.5;
        float q = clamp(floor((density + dither * 0.18) * 6.0) / 6.0, 0.0, 1.0);

        vec3 colVoid    = mix(vec3(0.025, 0.012, 0.070), vec3(0.090, 0.010, 0.055), uErratic);
        vec3 colIndigo  = mix(vec3(0.145, 0.075, 0.360), vec3(0.480, 0.060, 0.260), uErratic);
        vec3 colViolet  = mix(vec3(0.420, 0.145, 0.690), vec3(0.880, 0.160, 0.520), uErratic);
        vec3 colCyan    = mix(vec3(0.220, 0.690, 0.960), vec3(0.980, 0.480, 0.850), uErratic);
        vec3 colMagenta = mix(vec3(0.860, 0.240, 0.680), vec3(0.990, 0.280, 0.450), uErratic);
        vec3 colCore    = mix(vec3(0.990, 0.880, 0.990), vec3(1.000, 0.920, 0.560), uErratic);

        vec3 col = colVoid;
        col = mix(col, colIndigo,  step(0.16, q));
        col = mix(col, colViolet,  step(0.33, q));
        // Outer arm cyan star-streams mixed cleanly by angle & spurs
        vec3 midArmCol = mix(colMagenta, colCyan, step(0.58, subSpurs) * smoothstep(0.25, 0.72, r));
        col = mix(col, midArmCol, step(0.52, q));
        col = mix(col, colCore,    step(0.82, q));

        // Razor-sharp pixelated Photon Lensing Ring & Black-Hole Event Horizon
        float photonRing = smoothstep(0.195, 0.155, r) * smoothstep(0.105, 0.135, r);
        float horizonMask = smoothstep(0.132, 0.105, r);
        col = mix(col, vec3(1.0, 0.92, 0.72), step(0.38, photonRing + dither * 0.22));
        col = mix(col, vec3(0.012, 0.006, 0.032), horizonMask);

        // Crisp 1-pixel twinkling galaxy stars locked to rotating arm pixels
        vec2 starRot = vec2(
          p.x * cos(spin * 0.45) - p.y * sin(spin * 0.45),
          p.x * sin(spin * 0.45) + p.y * cos(spin * 0.45)
        );
        vec2 starCell = floor((starRot * 0.5 + 0.5) * 96.0);
        float sSeed = hash21(starCell);
        if (r > 0.15 && r < 0.94 && sSeed > 0.968) {
          float twinkle = 0.55 + 0.45 * sin(uTime * 4.2 + sSeed * 80.0);
          vec3 sColor = sSeed > 0.990
            ? vec3(1.0, 0.96, 0.78)
            : (sSeed > 0.979 ? vec3(0.56, 0.90, 1.0) : vec3(0.96, 0.74, 1.0));
          float armBoost = 0.45 + armShape * 0.85;
          col = mix(col, sColor, clamp(twinkle * armBoost, 0.0, 1.0));
        }

        float edgeAlpha = smoothstep(0.98, 0.66, r) * max(0.32, clamp(density * 1.15 + horizonMask, 0.0, 1.0));
        float alpha = clamp(floor((edgeAlpha + dither * 0.12) * 5.0) / 5.0, 0.0, 1.0);
        if (alpha < 0.08) discard;

        gl_FragColor = vec4(col, alpha * 0.95);
      }
    `,
  });

  const galaxyDisc = new THREE.Mesh(new THREE.PlaneGeometry(44, 44), galaxyDiscMat);
  galaxyDisc.rotation.x = -Math.PI / 2;
  galaxyDisc.position.y = 0.25;
  group.add(galaxyDisc);

  // 2. Elevated Tilted Upper Nebula & Starlight Halo (3D depth & parallax)
  const haloUniforms = {
    uTime: { value: 0 },
  };
  const haloDiscMat = new THREE.ShaderMaterial({
    uniforms: haloUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUv;

      float hash21(vec2 p) {
        p = fract(p * vec2(234.34, 654.21));
        p += dot(p, p + 31.45);
        return fract(p.x * p.y);
      }

      void main() {
        float res = 112.0;
        vec2 px = floor(vUv * res);
        vec2 p = ((px + 0.5) / res - 0.5) * 2.0;
        float r = length(p);
        if (r > 0.96 || r < 0.18) discard;

        float angle = atan(p.y, p.x);
        float spiral = angle + 2.9 * log(max(r, 0.05)) + uTime * 0.34;
        float arm = pow(0.5 + 0.5 * cos(spiral * 2.0), 2.4);
        float ring = smoothstep(0.95, 0.45, r) * smoothstep(0.18, 0.34, r);
        float glow = arm * ring;

        float starPick = step(0.976, hash21(px));
        vec3 col = mix(vec3(0.45, 0.18, 0.85), vec3(0.32, 0.82, 1.0), smoothstep(0.35, 0.82, r));
        col = mix(col, vec3(1.0, 0.92, 0.78), starPick);

        float qGlow = floor(clamp(glow + starPick * ring * 0.65, 0.0, 1.0) * 4.0) / 4.0;
        if (qGlow < 0.1) discard;
        gl_FragColor = vec4(col, qGlow * 0.52);
      }
    `,
  });

  const haloDisc = new THREE.Mesh(new THREE.PlaneGeometry(31, 31), haloDiscMat);
  haloDisc.rotation.set(-Math.PI / 2 + 0.22, 0, 0.14);
  haloDisc.position.y = 1.45;
  group.add(haloDisc);

  // 3. Central Black-Hole Singularity Core & Pixelated Vertical Gravity Lens Ring
  const singularityCore = new THREE.Mesh(
    new THREE.IcosahedronGeometry(2.05, 1),
    new THREE.MeshBasicMaterial({ color: 0x020106 })
  );
  singularityCore.position.y = 1.35;
  group.add(singularityCore);

  const lensRingMat = new THREE.ShaderMaterial({
    uniforms: galaxyUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        vec2 px = floor(vUv * 64.0);
        vec2 p = ((px + 0.5) / 64.0 - 0.5) * 2.0;
        float r = length(p);
        float ring = smoothstep(0.95, 0.78, r) * smoothstep(0.55, 0.72, r);
        float shimmer = 0.7 + 0.3 * sin(atan(p.y, p.x) * 6.0 - uTime * 2.5);
        float val = step(0.32, ring * shimmer);
        if (val < 0.5) discard;
        vec3 col = mix(vec3(0.68, 0.32, 0.98), vec3(1.0, 0.92, 0.72), smoothstep(0.65, 0.80, r));
        gl_FragColor = vec4(col, 0.75);
      }
    `,
  });
  const lensRing = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 6.8), lensRingMat);
  lensRing.rotation.x = -Math.PI / 2 + 0.35;
  lensRing.position.y = 1.35;
  group.add(lensRing);

  // 4. Orbiting 3D Pixelated Cosmic Star & Nebula Shards (76 instanced micro-crystals)
  const starCount = 76;
  const starGeo = new THREE.OctahedronGeometry(0.28, 0);
  const starMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const starInstances = new THREE.InstancedMesh(starGeo, starMat, starCount);
  starInstances.frustumCulled = false;

  const starData: Array<{
    radius: number;
    angleOffset: number;
    speed: number;
    height: number;
    bobAmp: number;
    scale: number;
  }> = [];
  const paletteHex = [0xfef08a, 0xe879f9, 0x38bdf8, 0xf8fafc, 0xc084fc];
  const tmpColor = new THREE.Color();

  for (let i = 0; i < starCount; i++) {
    const t = i / starCount;
    const armIdx = i % 3;
    const radius = 3.8 + t * 17.5;
    const angleOffset = (armIdx * Math.PI * 2) / 3 + Math.log(radius) * 1.45 + ((i * 7) % 11) * 0.08;
    const speed = 0.28 + (1.0 - t) * 0.55;
    const height = 0.65 + (i % 5) * 0.52;
    const bobAmp = 0.18 + (i % 3) * 0.12;
    const scale = 0.55 + ((i * 13) % 7) * 0.16;
    starData.push({ radius, angleOffset, speed, height, bobAmp, scale });
    tmpColor.setHex(paletteHex[i % paletteHex.length]);
    starInstances.setColorAt(i, tmpColor);
  }
  if (starInstances.instanceColor) starInstances.instanceColor.needsUpdate = true;
  group.add(starInstances);

  // 5. Erratic Chaos Ascension Pillar, Fracture Rings & Beacon (Visible post-Act II)
  const erraticGroup = new THREE.Group();
  erraticGroup.visible = false;

  const breachPillarMat = new THREE.MeshBasicMaterial({
    color: 0xe879f9,
    transparent: true,
    opacity: 0.48,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const breachPillar = new THREE.Mesh(
    new THREE.CylinderGeometry(1.1, 3.3, 28, 8, 1, true),
    breachPillarMat
  );
  breachPillar.position.y = 14.2;
  erraticGroup.add(breachPillar);

  const innerBeamMat = new THREE.MeshBasicMaterial({
    color: 0xf43f5e,
    transparent: true,
    opacity: 0.68,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const innerBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 1.35, 30, 6, 1, true),
    innerBeamMat
  );
  innerBeam.position.y = 15.0;
  erraticGroup.add(innerBeam);

  const fractureRingMatA = new THREE.MeshBasicMaterial({
    color: 0xf43f5e,
    transparent: true,
    opacity: 0.85,
  });
  const fractureRingA = new THREE.Mesh(
    new THREE.TorusGeometry(6.8, 0.28, 6, 18),
    fractureRingMatA
  );
  fractureRingA.position.y = 7.5;
  erraticGroup.add(fractureRingA);

  const fractureRingMatB = new THREE.MeshBasicMaterial({
    color: 0xe879f9,
    transparent: true,
    opacity: 0.85,
  });
  const fractureRingB = new THREE.Mesh(
    new THREE.TorusGeometry(9.4, 0.24, 6, 20),
    fractureRingMatB
  );
  fractureRingB.position.y = 11.2;
  erraticGroup.add(fractureRingB);

  const ascendedBeaconMat = new THREE.MeshBasicMaterial({
    color: 0xfef08a,
  });
  const ascendedBeacon = new THREE.Mesh(
    new THREE.OctahedronGeometry(1.65, 0),
    ascendedBeaconMat
  );
  ascendedBeacon.position.y = 19.5;
  erraticGroup.add(ascendedBeacon);

  group.add(erraticGroup);

  const hitProxy = new THREE.Mesh(
    new THREE.CylinderGeometry(19.5, 19.5, 14, 16),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitProxy.position.y = 5.0;
  hitProxy.layers.set(1);
  hitProxy.userData.continentId = 'central_ocean_portal';
  hitProxy.userData.isPortal = true;
  group.add(hitProxy);

  const update = (elapsed: number, isErratic = false) => {
    galaxyUniforms.uTime.value = elapsed;
    galaxyUniforms.uErratic.value = isErratic ? 1.0 : 0.0;
    haloUniforms.uTime.value = elapsed;

    erraticGroup.visible = isErratic;

    if (isErratic) {
      const surge = 1.0 + 0.16 * Math.sin(elapsed * 8.5) + 0.08 * Math.cos(elapsed * 19.0);
      haloDisc.rotation.z = elapsed * 0.72;
      haloDisc.rotation.x = -Math.PI / 2 + 0.28 + Math.sin(elapsed * 5.2) * 0.14;
      lensRing.rotation.z = -elapsed * 1.65;
      lensRing.scale.setScalar(1.25 * surge);
      singularityCore.rotation.y = elapsed * 1.9;
      singularityCore.rotation.x = Math.sin(elapsed * 6.5) * 0.45;
      singularityCore.scale.setScalar(1.18 + 0.14 * Math.sin(elapsed * 11.0));

      breachPillar.rotation.y = elapsed * 1.8;
      breachPillar.scale.set(surge, 1 + 0.08 * Math.sin(elapsed * 9.0), surge);
      breachPillarMat.opacity = 0.36 + 0.22 * (0.5 + 0.5 * Math.sin(elapsed * 10.5));
      innerBeam.rotation.y = -elapsed * 2.6;
      innerBeamMat.opacity = 0.5 + 0.3 * (0.5 + 0.5 * Math.cos(elapsed * 13.0));

      fractureRingA.rotation.set(
        elapsed * 1.45,
        elapsed * 1.15,
        Math.sin(elapsed * 4.2) * 0.65
      );
      fractureRingB.rotation.set(
        -elapsed * 1.1,
        elapsed * 1.75,
        Math.cos(elapsed * 3.8) * 0.7
      );
      ascendedBeacon.position.y = 19.2 + Math.sin(elapsed * 3.8) * 1.4;
      ascendedBeacon.rotation.y = elapsed * 2.4;
      ascendedBeacon.rotation.z = Math.sin(elapsed * 5.0) * 0.35;
      ascendedBeacon.scale.setScalar(1.0 + 0.22 * Math.sin(elapsed * 9.2));
      galaxyDisc.position.y = 0.25 + Math.sin(elapsed * 14.0) * 0.12;
    } else {
      haloDisc.rotation.z = elapsed * 0.18;
      haloDisc.rotation.x = -Math.PI / 2 + 0.22;
      lensRing.rotation.z = -elapsed * 0.45;
      lensRing.scale.setScalar(1.0);
      singularityCore.rotation.y = elapsed * 0.35;
      singularityCore.rotation.x = 0;
      singularityCore.scale.setScalar(1.0);
      galaxyDisc.position.y = 0.25;
    }

    const speedMult = isErratic ? 2.8 : 1.0;
    const radiusJitter = isErratic ? 0.18 * Math.sin(elapsed * 7.5) : 0;

    for (let i = 0; i < starCount; i++) {
      const s = starData[i];
      const a = s.angleOffset + elapsed * s.speed * speedMult;
      const yBase = isErratic ? s.height * (1.8 + (i % 4) * 1.15) : s.height;
      const y = yBase + Math.sin(elapsed * (isErratic ? 6.2 : 2.1) + i) * s.bobAmp * (isErratic ? 2.2 : 1);
      const rad = s.radius * (1 + radiusJitter);
      _galaxyDummyPos.set(Math.cos(a) * rad, y, Math.sin(a) * rad);
      _galaxyDummyQuat.setFromAxisAngle(_galaxyAxisY, a * 2.0);
      const pulse = 0.8 + 0.3 * Math.sin(elapsed * (isErratic ? 8.5 : 3.4) + i * 1.7);
      _galaxyDummyScale.setScalar(s.scale * pulse * (isErratic ? 1.35 : 1.0));
      _galaxyDummyMat.compose(_galaxyDummyPos, _galaxyDummyQuat, _galaxyDummyScale);
      starInstances.setMatrixAt(i, _galaxyDummyMat);
    }
    starInstances.instanceMatrix.needsUpdate = true;
  };

  return { group, hitProxy, update };
}

export interface UpsideDownRealmHandle {
  group: THREE.Group;
  update: (elapsed: number) => void;
}

/**
 * Builds the Upside-Down Darkness Continent plane underneath the Light World (y = -18..-42).
 * Visible smoothly when the player flips the world camera beneath the ocean horizon.
 */
export function buildUpsideDownDarknessRealm(): UpsideDownRealmHandle {
  const group = new THREE.Group();

  const voidPlaneMat = new THREE.MeshStandardMaterial({
    color: 0x0f0818,
    emissive: 0x22082b,
    emissiveIntensity: 0.48,
    roughness: 0.92,
    side: THREE.DoubleSide,
    flatShading: true,
  });
  const magmaVeinMat = new THREE.MeshStandardMaterial({
    color: 0xe11d48,
    emissive: 0xf43f5e,
    emissiveIntensity: 1.25,
    roughness: 0.3,
    side: THREE.DoubleSide,
  });
  const obsidianSpireMat = new THREE.MeshStandardMaterial({
    color: 0x1a1026,
    emissive: 0x3b0764,
    emissiveIntensity: 0.42,
    roughness: 0.85,
    flatShading: true,
  });

  // Undercarriage Darkness Abyss Ceiling / Mirror Plane (viewed from beneath y < -22)
  const ceilingGeo = new THREE.PlaneGeometry(1320, 820, 72, 48);
  ceilingGeo.rotateX(Math.PI / 2); // Normals point downward (-Y)
  const cPos = ceilingGeo.attributes.position;
  for (let i = 0; i < cPos.count; i++) {
    const x = cPos.getX(i) + 100;
    const z = cPos.getZ(i) + 60;
    const n = fbm2D(x * 0.015 + 4.2, z * 0.015 - 3.1, 3);
    cPos.setY(i, -16.5 - n * 6.5);
  }
  ceilingGeo.computeVertexNormals();
  const ceilingMesh = new THREE.Mesh(ceilingGeo, voidPlaneMat);
  ceilingMesh.position.set(100, 0, 60);
  group.add(ceilingMesh);

  // Inverted Darkness Mirror Landmasses & Hanging Obsidian Spires beneath every continent
  const mirrorAnchors: Array<{ x: number; z: number; rx: number; rz: number; spires: number }> = [
    { x: -35, z: 6, rx: 118, rz: 74, spires: 12 },    // Mirror Pelagos
    { x: 325, z: 135, rx: 165, rz: 125, spires: 15 }, // Mirror Terravora
    { x: 318, z: -74, rx: 95, rz: 62, spires: 9 },    // Mirror Aetheris
    { x: 25, z: 196, rx: 52, rz: 40, spires: 6 },     // Mirror Free City
    { x: -340, z: 8, rx: 135, rz: 160, spires: 14 },  // Mirror Fire Crescent
    { x: 595, z: -24, rx: 74, rz: 68, spires: 8 },    // Mirror Center of Light
  ];

  const floatingRunes: THREE.Mesh[] = [];

  mirrorAnchors.forEach((m, idx) => {
    const plateGeo = new THREE.CylinderGeometry(m.rx * 0.72, m.rx * 0.45, 5.5, 9);
    const plate = new THREE.Mesh(plateGeo, obsidianSpireMat);
    plate.scale.set(1, 1, m.rz / m.rx);
    plate.position.set(m.x, -21.5, m.z);
    group.add(plate);

    // Glowing Crimson Border Ring along each inverted Darkness Continent
    const rim = new THREE.Mesh(new THREE.TorusGeometry(m.rx * 0.65, 1.35, 6, 28), magmaVeinMat);
    rim.rotation.x = Math.PI / 2;
    rim.scale.set(1, m.rz / m.rx, 1);
    rim.position.set(m.x, -24.5, m.z);
    group.add(rim);

    // Inverted Shadow Spires pointing downward (-Y)
    for (let s = 0; s < m.spires; s++) {
      const a = (s / m.spires) * Math.PI * 2 + idx * 0.5;
      const dist = (0.25 + hash2D(idx * 7 + s, 3.1) * 0.55) * m.rx;
      const h = 9 + hash2D(s * 3.7, idx) * 14;
      const spire = new THREE.Mesh(new THREE.ConeGeometry(2.4 + hash2D(s, 9.1) * 2.2, h, 5), obsidianSpireMat);
      spire.rotation.x = Math.PI; // Inverted upside-down
      spire.position.set(
        m.x + Math.cos(a) * dist * 0.75,
        -23.5 - h * 0.48,
        m.z + Math.sin(a) * dist * (m.rz / m.rx) * 0.75
      );
      group.add(spire);
    }
  });

  // Upside-Down Central Darkness Conduit Citadel beneath [132, -74]
  const nexusRingA = new THREE.Mesh(new THREE.TorusGeometry(19, 1.2, 8, 32), magmaVeinMat);
  nexusRingA.rotation.x = Math.PI / 2;
  nexusRingA.position.set(132, -25.5, -74);
  const nexusSpire = new THREE.Mesh(new THREE.ConeGeometry(12, 24, 6), obsidianSpireMat);
  nexusSpire.rotation.x = Math.PI;
  nexusSpire.position.set(132, -37, -74);
  group.add(nexusRingA, nexusSpire);
  floatingRunes.push(nexusRingA);

  const update = (elapsed: number) => {
    nexusRingA.rotation.z = elapsed * 0.65;
    magmaVeinMat.emissiveIntensity = 1.05 + Math.sin(elapsed * 2.5) * 0.35;
  };

  return { group, update };
}
