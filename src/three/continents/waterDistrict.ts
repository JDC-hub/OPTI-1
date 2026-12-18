import * as THREE from 'three';
import { ContinentDef } from '../../types/game';
import { getTerrainHeight, hash2D } from '../terrainMath';
import { DistrictBuildResult, PatrolAgent } from './fireDistrict';
import { getPixelCobbleTexture, getPixelMasonryTexture, getPixelRockTexture } from '../pixelTextures';

function createDarknessPatrolUnit(kind: 'raider' | 'brute' | 'wraith'): THREE.Group {
  const unit = new THREE.Group();
  const armorMat = new THREE.MeshStandardMaterial({
    color: kind === 'brute' ? 0x2b132b : kind === 'wraith' ? 0x1e1038 : 0x1e1829,
    roughness: 0.65,
    flatShading: true,
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: kind === 'wraith' ? 0xc026d3 : 0xe11d48,
    emissiveIntensity: 1.5,
    roughness: 0.2,
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    metalness: 0.7,
    roughness: 0.3,
  });

  if (kind === 'wraith') {
    const cloak = new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.85, 5), armorMat);
    cloak.position.y = 1.25;
    cloak.castShadow = true;
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), eyeMat);
    core.position.y = 2.25;
    unit.add(cloak, core);
    return unit;
  }

  const s = kind === 'brute' ? 1.28 : 1.0;
  unit.scale.setScalar(s);

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.85, 0.52), armorMat);
  body.position.y = 0.72;
  body.castShadow = true;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.56, 0.56), armorMat);
  head.position.y = 1.42;
  head.castShadow = true;
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.14, 0.1), eyeMat);
  visor.position.set(0, 1.44, 0.29);
  const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.42, 4), eyeMat);
  hornL.position.set(-0.28, 1.82, 0);
  hornL.rotation.z = 0.25;
  const hornR = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.42, 4), eyeMat);
  hornR.position.set(0.28, 1.82, 0);
  hornR.rotation.z = -0.25;
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.25, 0.2), steelMat);
  blade.position.set(0.54, 1.0, 0.2);
  blade.rotation.x = 0.45;
  unit.add(body, head, visor, hornL, hornR, blade);
  return unit;
}

function createAlliedGuardUnit(): THREE.Group {
  const unit = new THREE.Group();
  const armorMat = new THREE.MeshStandardMaterial({
    color: 0x1d4ed8,
    roughness: 0.45,
    metalness: 0.35,
    flatShading: true,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    metalness: 0.65,
    roughness: 0.3,
  });
  const shieldMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.5,
    roughness: 0.35,
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.8, 0.48), armorMat);
  body.position.y = 0.68;
  body.castShadow = true;
  const helm = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.5, 0.5), shieldMat);
  helm.position.y = 1.32;
  const plume = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.35, 0.45), goldMat);
  plume.position.set(0, 1.66, -0.05);
  const shield = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.78, 0.56), goldMat);
  shield.position.set(-0.44, 0.78, 0.14);
  const spear = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.65, 5), shieldMat);
  spear.position.set(0.46, 0.98, 0.12);
  spear.rotation.x = 0.25;
  unit.add(body, helm, plume, shield, spear);
  return unit;
}

function createOccupationBanner(
  darkMat: THREE.Material,
  crimsonMat: THREE.Material,
  emberMat: THREE.Material,
  scale = 1
): THREE.Group {
  const g = new THREE.Group();
  g.scale.setScalar(scale);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 2.9, 5), darkMat);
  pole.position.y = 1.45;
  const flag = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.8, 0.08), crimsonMat);
  flag.position.set(0.5, 2.35, 0);
  const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), emberMat);
  shard.position.set(0, 3.1, 0);
  g.add(pole, flag, shard);
  return g;
}

function createSailingGalleon(
  hullMat: THREE.Material,
  trimMat: THREE.Material,
  sailMat: THREE.Material,
  accentMat: THREE.Material,
  lanternMat: THREE.Material,
  scale = 1,
  isWarship = false
): THREE.Group {
  const ship = new THREE.Group();
  ship.scale.setScalar(scale);

  const hull = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.68, 3.35), hullMat);
  hull.position.y = 0.3;
  hull.castShadow = true;

  const stern = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.62, 1.05), trimMat);
  stern.position.set(0, 0.72, -1.05);
  stern.castShadow = true;

  const forecastle = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.42, 0.78), trimMat);
  forecastle.position.set(0, 0.66, 1.15);

  const bow = new THREE.Mesh(new THREE.ConeGeometry(0.56, 1.25, 4), accentMat);
  bow.rotation.x = Math.PI / 2;
  bow.rotation.z = Math.PI / 4;
  bow.position.set(0, 0.34, 2.05);

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 3.25, 5), hullMat);
  mast.position.set(0, 1.78, 0.1);

  const sail = new THREE.Mesh(new THREE.BoxGeometry(1.85, 1.65, 0.09), sailMat);
  sail.position.set(0, 2.05, 0.22);
  sail.castShadow = true;

  const pennant = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.24, 0.06), accentMat);
  pennant.position.set(0.32, 3.35, 0.1);

  const foreMast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 2.2, 5), hullMat);
  foreMast.position.set(0, 1.32, 1.12);

  const foreSail = new THREE.Mesh(new THREE.BoxGeometry(1.28, 1.08, 0.08), sailMat);
  foreSail.position.set(0, 1.5, 1.22);

  const lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), lanternMat);
  lantern.position.set(0, 1.24, -1.62);

  ship.add(hull, stern, forecastle, bow, mast, sail, pennant, foreMast, foreSail, lantern);

  if (isWarship) {
    const mizzenMast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 2.1, 5), hullMat);
    mizzenMast.position.set(0, 1.48, -1.05);
    const mizzenSail = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.95, 0.08), accentMat);
    mizzenSail.position.set(0, 1.66, -0.96);
    ship.add(mizzenMast, mizzenSail);
  }

  return ship;
}

/**
 * Venetian Gondola / Harbor Skiff with upturned golden ferro prow.
 */
function createGondola(
  hullMat: THREE.Material,
  goldMat: THREE.Material,
  canopyMat: THREE.Material,
  scale = 1
): THREE.Group {
  const g = new THREE.Group();
  g.scale.setScalar(scale);

  const hull = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 1.65), hullMat);
  hull.position.y = 0.1;
  const prow = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.55, 4), goldMat);
  prow.position.set(0, 0.28, 0.92);
  prow.rotation.x = 0.55;
  const stern = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.42, 4), hullMat);
  stern.position.set(0, 0.22, -0.88);
  stern.rotation.x = -0.55;
  const felze = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.28, 0.55), canopyMat);
  felze.position.set(0, 0.32, -0.05);

  g.add(hull, prow, stern, felze);
  return g;
}

/**
 * Multi-part Republic of Venice & Maritime Italy Palazzo:
 * - Stone plinth + ground-floor marble arched loggia/arcade
 * - Stuccoed upper stories with marble string-courses & arched window rows
 * - Hipped terracotta tiled roof (or steep Alpine slate roof in the northern peaks)
 */
function createVenetianBuilding(opts: {
  width: number;
  depth: number;
  stories: number;
  wallMat: THREE.Material;
  trimMat: THREE.Material;
  roofMat: THREE.Material;
  windowMat: THREE.Material;
  tiltZ?: number;
  damaged?: boolean;
  hasTower?: boolean;
  hasArcade?: boolean;
  steepAlpine?: boolean;
}): THREE.Group {
  const g = new THREE.Group();
  const h = opts.stories * 0.88;

  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(opts.width + 0.2, 0.38, opts.depth + 0.2),
    opts.trimMat
  );
  plinth.position.y = 0.19;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  g.add(plinth);

  const body = new THREE.Mesh(new THREE.BoxGeometry(opts.width, h, opts.depth), opts.wallMat);
  body.position.y = 0.38 + h * 0.5;
  body.castShadow = true;
  body.receiveShadow = true;
  if (opts.tiltZ) body.rotation.z = opts.tiltZ;
  g.add(body);

  // Ground-floor Venetian Marble Arched Loggia (3 piers along front & back)
  if (opts.hasArcade !== false && opts.stories >= 2 && !opts.damaged) {
    const colOffsets = [-opts.width * 0.34, 0, opts.width * 0.34];
    colOffsets.forEach((cx) => {
      const pier = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.72, opts.depth + 0.16),
        opts.trimMat
      );
      pier.position.set(cx, 0.74, 0);
      g.add(pier);
    });
    const arcadeLintel = new THREE.Mesh(
      new THREE.BoxGeometry(opts.width + 0.14, 0.14, opts.depth + 0.18),
      opts.trimMat
    );
    arcadeLintel.position.y = 1.12;
    g.add(arcadeLintel);
  }

  // Marble cornice & string courses
  const cornice = new THREE.Mesh(
    new THREE.BoxGeometry(opts.width + 0.22, 0.14, opts.depth + 0.22),
    opts.trimMat
  );
  cornice.position.y = 0.38 + h;
  g.add(cornice);

  // Authentic hipped/gabled tiled roof (4-sided pyramid stretched to match footprint, not a pointy cone)
  const roofH = opts.steepAlpine
    ? Math.max(0.85, Math.min(1.55, opts.width * 0.78))
    : Math.max(0.48, Math.min(0.88, opts.width * 0.36));
  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.72, roofH, 4), opts.roofMat);
  roof.scale.set(opts.width + 0.26, 1, opts.depth + 0.26);
  roof.position.y = 0.38 + h + roofH * 0.5;
  roof.rotation.y = Math.PI / 4;
  if (opts.damaged) {
    roof.rotation.x = 0.24;
    roof.rotation.z = opts.tiltZ ? opts.tiltZ * 1.8 : 0.2;
  }
  roof.castShadow = true;
  g.add(roof);

  // Arched Venetian upper-story window bays
  for (let s = 1; s < opts.stories; s++) {
    const wy = 0.72 + s * 0.84;
    [-opts.width * 0.26, 0, opts.width * 0.26].forEach((wx) => {
      const win = new THREE.Mesh(
        new THREE.BoxGeometry(opts.width * 0.18, 0.34, opts.depth + 0.08),
        opts.windowMat
      );
      win.position.set(wx, wy, 0);
      g.add(win);
    });
  }

  if (opts.hasTower) {
    const turH = 1.6;
    const turret = new THREE.Mesh(
      new THREE.BoxGeometry(opts.width * 0.4, turH, opts.depth * 0.4),
      opts.wallMat
    );
    turret.position.set(opts.width * 0.2, 0.38 + h + turH * 0.44, -opts.depth * 0.16);
    turret.castShadow = true;
    const turCap = new THREE.Mesh(
      new THREE.ConeGeometry(opts.width * 0.34, opts.steepAlpine ? 1.15 : 0.72, 4),
      opts.roofMat
    );
    turCap.position.set(
      opts.width * 0.2,
      0.38 + h + turH * 0.88 + (opts.steepAlpine ? 0.55 : 0.34),
      -opts.depth * 0.16
    );
    turCap.rotation.y = Math.PI / 4;
    g.add(turret, turCap);
  }

  return g;
}

/**
 * Venetian Harbor Clock Tower (Torre dell'Orologio):
 * Stone plinth, fluted shaft, glowing circular golden clock dials with hands,
 * open 4-pillar marble belfry with suspended bronze bell, and terracotta/gold cap.
 */
function createHarborClockTower(opts: {
  height: number;
  wallMat: THREE.Material;
  trimMat: THREE.Material;
  roofMat: THREE.Material;
  dialMat: THREE.Material;
  goldMat: THREE.Material;
  darkMat: THREE.Material;
}): THREE.Group {
  const g = new THREE.Group();
  const baseH = 1.15;
  const shaftH = opts.height;

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.05, baseH, 2.05), opts.trimMat);
  plinth.position.y = baseH * 0.5;
  plinth.castShadow = true;

  const shaft = new THREE.Mesh(new THREE.BoxGeometry(1.58, shaftH, 1.58), opts.wallMat);
  shaft.position.y = baseH + shaftH * 0.5;
  shaft.castShadow = true;

  // Vertical marble corner pilasters
  [
    [-0.76, -0.76],
    [0.76, -0.76],
    [-0.76, 0.76],
    [0.76, 0.76],
  ].forEach(([px, pz]) => {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.18, shaftH, 0.18), opts.trimMat);
    pil.position.set(px, baseH + shaftH * 0.5, pz);
    g.add(pil);
  });

  // Clock faces on front & back + sides
  const clockY = baseH + shaftH * 0.76;
  const dialGeo = new THREE.CylinderGeometry(0.48, 0.48, 0.1, 14);
  const rimGeo = new THREE.TorusGeometry(0.49, 0.06, 6, 16);

  [
    { x: 0, z: 0.81, ry: 0 },
    { x: 0, z: -0.81, ry: Math.PI },
    { x: 0.81, z: 0, ry: Math.PI / 2 },
    { x: -0.81, z: 0, ry: -Math.PI / 2 },
  ].forEach((side) => {
    const dialG = new THREE.Group();
    dialG.position.set(side.x, clockY, side.z);
    dialG.rotation.y = side.ry;
    const face = new THREE.Mesh(dialGeo, opts.dialMat);
    face.rotation.x = Math.PI / 2;
    const rim = new THREE.Mesh(rimGeo, opts.goldMat);
    rim.position.z = 0.04;
    const handA = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.06), opts.darkMat);
    handA.position.set(0, 0.12, 0.07);
    const handB = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.06), opts.darkMat);
    handB.position.set(0.1, 0, 0.07);
    dialG.add(face, rim, handA, handB);
    g.add(dialG);
  });

  // Open 4-pillar marble belfry + suspended bronze bell
  const belfryBaseY = baseH + shaftH;
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.22, 1.88), opts.trimMat);
  cornice.position.y = belfryBaseY + 0.11;
  g.add(cornice);

  const belfryH = 1.25;
  [
    [-0.64, -0.64],
    [0.64, -0.64],
    [-0.64, 0.64],
    [0.64, 0.64],
  ].forEach(([bx, bz]) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, belfryH, 6), opts.trimMat);
    col.position.set(bx, belfryBaseY + 0.22 + belfryH * 0.5, bz);
    col.castShadow = true;
    g.add(col);
  });

  const bell = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.52, 8), opts.goldMat);
  bell.position.y = belfryBaseY + 0.82;
  const roofBase = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.22, 1.84), opts.trimMat);
  roofBase.position.y = belfryBaseY + belfryH + 0.32;
  const spire = new THREE.Mesh(new THREE.ConeGeometry(1.22, 1.9, 4), opts.roofMat);
  spire.position.y = belfryBaseY + belfryH + 1.38;
  spire.rotation.y = Math.PI / 4;
  spire.castShadow = true;
  const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), opts.goldMat);
  finial.position.y = belfryBaseY + belfryH + 2.45;

  g.add(plinth, shaft, bell, roofBase, spire, finial);
  return g;
}

/**
 * Terracotta-roofed Venetian Guild Hall (Fondaco / Palazzo del Guild)
 * with front marble colonnade arcade, grand portal, and rooftop lantern cupola.
 */
function createGuildHall(opts: {
  width: number;
  depth: number;
  wallMat: THREE.Material;
  trimMat: THREE.Material;
  roofMat: THREE.Material;
  windowMat: THREE.Material;
  goldMat: THREE.Material;
}): THREE.Group {
  const g = new THREE.Group();
  const h = 2.1;

  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(opts.width + 0.35, 0.42, opts.depth + 0.35),
    opts.trimMat
  );
  plinth.position.y = 0.21;
  plinth.receiveShadow = true;

  const body = new THREE.Mesh(new THREE.BoxGeometry(opts.width, h, opts.depth), opts.wallMat);
  body.position.y = 0.42 + h * 0.5;
  body.castShadow = true;
  body.receiveShadow = true;

  // Front Marble Portico Colonnade (5 columns + pediment arch)
  for (let i = -2; i <= 2; i++) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 1.25, 6), opts.trimMat);
    col.position.set(i * (opts.width * 0.2), 1.04, opts.depth * 0.5 + 0.22);
    col.castShadow = true;
    g.add(col);
  }
  const porticoBeam = new THREE.Mesh(
    new THREE.BoxGeometry(opts.width * 0.96, 0.22, 0.48),
    opts.trimMat
  );
  porticoBeam.position.set(0, 1.75, opts.depth * 0.5 + 0.16);

  // Glowing upper loggia windows
  for (let i = -1; i <= 1; i++) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.52, 0.14), opts.windowMat);
    win.position.set(i * (opts.width * 0.26), 1.98, opts.depth * 0.5 + 0.04);
    g.add(win);
  }

  const cornice = new THREE.Mesh(
    new THREE.BoxGeometry(opts.width + 0.24, 0.16, opts.depth + 0.24),
    opts.trimMat
  );
  cornice.position.y = 0.42 + h;

  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.74, 1.05, 4), opts.roofMat);
  roof.scale.set(opts.width + 0.36, 1, opts.depth + 0.36);
  roof.position.y = 0.42 + h + 0.52;
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;

  const cupola = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.55, 8), opts.trimMat);
  cupola.position.y = 0.42 + h + 1.05;
  const cupolaCap = new THREE.Mesh(new THREE.SphereGeometry(0.4, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.6), opts.goldMat);
  cupolaCap.position.y = 0.42 + h + 1.3;

  g.add(plinth, body, porticoBeam, cornice, roof, cupola, cupolaCap);
  return g;
}

/**
 * Long vaulted Maritime Stone Warehouse (Fondaco / Arsenale Slip)
 * with travertine buttresses, 3 arched cargo portals, and terracotta gable roof.
 */
function createStoneWarehouse(opts: {
  length: number;
  width: number;
  wallMat: THREE.Material;
  trimMat: THREE.Material;
  roofMat: THREE.Material;
  darkMat: THREE.Material;
  crateMat: THREE.Material;
}): THREE.Group {
  const g = new THREE.Group();
  const h = 1.45;

  const base = new THREE.Mesh(
    new THREE.BoxGeometry(opts.width + 0.2, 0.3, opts.length + 0.2),
    opts.trimMat
  );
  base.position.y = 0.15;

  const body = new THREE.Mesh(new THREE.BoxGeometry(opts.width, h, opts.length), opts.wallMat);
  body.position.y = 0.3 + h * 0.5;
  body.castShadow = true;
  body.receiveShadow = true;

  // 3 Arched Warehouse Cargo Bays along quay front
  [-opts.length * 0.3, 0, opts.length * 0.3].forEach((cz) => {
    const portal = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.92, 0.68), opts.darkMat);
    portal.position.set(opts.width * 0.5 + 0.02, 0.76, cz);
    const archTrim = new THREE.Mesh(
      new THREE.TorusGeometry(0.34, 0.07, 5, 10, Math.PI),
      opts.trimMat
    );
    archTrim.position.set(opts.width * 0.5 + 0.04, 1.18, cz);
    archTrim.rotation.y = Math.PI / 2;
    g.add(portal, archTrim);
  });

  // Buttress ribs along sides
  [-opts.length * 0.42, -opts.length * 0.15, opts.length * 0.15, opts.length * 0.42].forEach(
    (bz) => {
      const rib = new THREE.Mesh(
        new THREE.BoxGeometry(opts.width + 0.22, h * 0.92, 0.2),
        opts.trimMat
      );
      rib.position.set(0, 0.3 + h * 0.46, bz);
      g.add(rib);
    }
  );

  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.73, 0.85, 4), opts.roofMat);
  roof.scale.set(opts.width + 0.28, 1, opts.length + 0.22);
  roof.position.y = 0.3 + h + 0.42;
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;

  // Harbor cargo crates stacked outside
  const crateA = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.42, 0.48), opts.crateMat);
  crateA.position.set(opts.width * 0.65, 0.21, -0.45);
  const crateB = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.36), opts.crateMat);
  crateB.position.set(opts.width * 0.65, 0.58, -0.42);

  g.add(base, body, roof, crateA, crateB);
  return g;
}

/**
 * Venetian Canal & Rialto-Style Marble Arched Footbridge.
 */
function createVenetianCanalAndBridge(opts: {
  length: number;
  width: number;
  quayMat: THREE.Material;
  marbleMat: THREE.Material;
  waterMat: THREE.Material;
  lanternMat: THREE.Material;
  hasBridge?: boolean;
}): THREE.Group {
  const g = new THREE.Group();

  const water = new THREE.Mesh(
    new THREE.BoxGeometry(opts.width, 0.12, opts.length),
    opts.waterMat
  );
  water.position.y = 0.08;

  const bankL = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.42, opts.length),
    opts.quayMat
  );
  bankL.position.set(-opts.width * 0.5 - 0.22, 0.21, 0);
  bankL.receiveShadow = true;

  const bankR = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.42, opts.length),
    opts.quayMat
  );
  bankR.position.set(opts.width * 0.5 + 0.22, 0.21, 0);
  bankR.receiveShadow = true;

  g.add(water, bankL, bankR);

  if (opts.hasBridge) {
    const bridge = new THREE.Group();
    const archSpan = new THREE.Mesh(
      new THREE.TorusGeometry(opts.width * 0.5 + 0.15, 0.18, 6, 12, Math.PI),
      opts.marbleMat
    );
    archSpan.position.y = 0.25;
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(opts.width + 1.15, 0.2, 1.1),
      opts.marbleMat
    );
    deck.position.y = opts.width * 0.5 + 0.38;
    deck.castShadow = true;

    [-0.5, 0.5].forEach((rz) => {
      const rail = new THREE.Mesh(
        new THREE.BoxGeometry(opts.width + 1.1, 0.28, 0.12),
        opts.marbleMat
      );
      rail.position.set(0, opts.width * 0.5 + 0.58, rz);
      bridge.add(rail);
    });

    const gemL = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), opts.lanternMat);
    gemL.position.set(-opts.width * 0.5 - 0.35, opts.width * 0.5 + 0.78, 0.5);
    const gemR = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), opts.lanternMat);
    gemR.position.set(opts.width * 0.5 + 0.35, opts.width * 0.5 + 0.78, -0.5);
    bridge.add(archSpan, deck, gemL, gemR);
    g.add(bridge);
  }

  return g;
}

/**
 * Multi-bay Roman / Venetian Arched Stone Aqueduct following a CatmullRomCurve3.
 * Supports single-tier or monumental two-tier (Valens-style) arch arcades.
 */
function buildArchedAqueduct(opts: {
  parent: THREE.Group;
  originWorldX: number;
  originWorldZ: number;
  originWorldY: number;
  waypointsLocal: THREE.Vector3[];
  deckYOffset: number;
  twoTier?: boolean;
  stoneMat: THREE.Material;
  trimMat: THREE.Material;
  waterMat: THREE.Material;
  chaosUnlocked: boolean;
}): void {
  const {
    parent,
    originWorldX,
    originWorldZ,
    originWorldY,
    waypointsLocal,
    deckYOffset,
    twoTier = false,
    stoneMat,
    trimMat,
    waterMat,
    chaosUnlocked,
  } = opts;

  const curve = new THREE.CatmullRomCurve3(waypointsLocal);
  const segCount = Math.max(12, Math.floor(curve.getLength() * 0.58));
  const pts = curve.getPoints(segCount);

  for (let i = 0; i < pts.length - 1; i++) {
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const mid = p1.clone().add(p2).multiplyScalar(0.5);
    const segLen = p1.distanceTo(p2);
    const yaw = Math.atan2(p2.x - p1.x, p2.z - p1.z);
    const deckY = mid.y + deckYOffset;

    // Upper stone water channel & marble cornice
    const channelWall = new THREE.Mesh(
      new THREE.BoxGeometry(1.18, 0.55, segLen + 0.28),
      trimMat
    );
    channelWall.position.set(mid.x, deckY, mid.z);
    channelWall.rotation.y = yaw;
    channelWall.castShadow = true;

    const waterStream = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.16, segLen + 0.24),
      waterMat
    );
    waterStream.position.set(mid.x, deckY + 0.28, mid.z);
    waterStream.rotation.y = yaw;
    parent.add(channelWall, waterStream);

    // Semicircular marble/stone arch under each bay
    const archRadius = Math.max(0.65, segLen * 0.44);
    const arch = new THREE.Mesh(
      new THREE.TorusGeometry(archRadius, 0.22, 6, 12, Math.PI),
      stoneMat
    );
    arch.position.set(mid.x, deckY - archRadius - 0.16, mid.z);
    arch.rotation.y = yaw + Math.PI / 2;
    arch.castShadow = true;
    parent.add(arch);

    // Tall stone piers at every bay boundary
    const groundAtP1 =
      getTerrainHeight(originWorldX + p1.x, originWorldZ + p1.z, chaosUnlocked) - originWorldY;
    const pierTop = p1.y + deckYOffset - 0.22;
    const pierH = Math.max(1.4, pierTop - groundAtP1);
    const pier = new THREE.Mesh(new THREE.BoxGeometry(0.78, pierH, 0.78), stoneMat);
    pier.position.set(p1.x, groundAtP1 + pierH * 0.5, p1.z);
    pier.rotation.y = yaw;
    pier.castShadow = true;
    pier.receiveShadow = true;
    parent.add(pier);

    if (twoTier && pierH > 3.1) {
      const midBand = new THREE.Mesh(
        new THREE.BoxGeometry(1.06, 0.28, segLen + 0.24),
        trimMat
      );
      midBand.position.set(mid.x, deckY - 1.95, mid.z);
      midBand.rotation.y = yaw;

      const lowerArch = new THREE.Mesh(
        new THREE.TorusGeometry(archRadius, 0.2, 6, 10, Math.PI),
        stoneMat
      );
      lowerArch.position.set(mid.x, deckY - 2.1 - archRadius, mid.z);
      lowerArch.rotation.y = yaw + Math.PI / 2;
      parent.add(midBand, lowerArch);
    }
  }
}

/**
 * Walled Venetian / Maritime Italian City Curtain Walls:
 * - Polygonal Fortress Bastions at corners (with stepped sea-wall batter & optional cannon deck)
 * - Battlement parapets with merlons
 * - Twin-towered Venetian Sea-Gates / Land-Gates with arched lintels
 * - Optional Coastal Sea-Wall Breakwater plinth along seaward edges
 */
function buildPolygonCityWalls(opts: {
  parent: THREE.Group;
  originWorldX: number;
  originWorldZ: number;
  originWorldY: number;
  pointsWorld: Array<[number, number]>;
  gateIndices: number[];
  breachIndices?: number[];
  seaWallIndices?: number[];
  wallHeight: number;
  wallThickness: number;
  wallMat: THREE.Material;
  trimMat: THREE.Material;
  roofMat: THREE.Material;
  gateMat: THREE.Material;
  chaosUnlocked: boolean;
}): void {
  const {
    parent,
    originWorldX,
    originWorldZ,
    originWorldY,
    pointsWorld,
    gateIndices,
    breachIndices = [],
    seaWallIndices = [],
    wallHeight,
    wallThickness,
    wallMat,
    trimMat,
    roofMat,
    gateMat,
    chaosUnlocked,
  } = opts;
  const n = pointsWorld.length;

  for (let i = 0; i < n; i++) {
    const [ax, az] = pointsWorld[i];
    const [bx, bz] = pointsWorld[(i + 1) % n];
    const ay = getTerrainHeight(ax, az, chaosUnlocked);
    const by = getTerrainHeight(bx, bz, chaosUnlocked);
    const baseY = Math.max(0.25, Math.min(ay, by));
    const localAy = Math.max(0.35, ay) - originWorldY;

    // Polygonal Fortress Bastion at each corner
    const bastionBase = new THREE.Mesh(
      new THREE.CylinderGeometry(wallThickness * 1.1, wallThickness * 1.35, 1.0, 6),
      trimMat
    );
    bastionBase.position.set(ax - originWorldX, localAy + 0.45, az - originWorldZ);
    const bastion = new THREE.Mesh(
      new THREE.CylinderGeometry(wallThickness * 0.92, wallThickness * 1.08, wallHeight + 1.15, 6),
      wallMat
    );
    bastion.position.set(
      ax - originWorldX,
      localAy + (wallHeight + 1.15) * 0.48,
      az - originWorldZ
    );
    bastion.castShadow = true;
    bastion.receiveShadow = true;
    const bastionCap = new THREE.Mesh(
      new THREE.ConeGeometry(wallThickness * 1.04, 0.95, 6),
      roofMat
    );
    bastionCap.position.set(ax - originWorldX, localAy + wallHeight + 1.58, az - originWorldZ);
    parent.add(bastionBase, bastion, bastionCap);

    const dx = bx - ax;
    const dz = bz - az;
    const segLen = Math.hypot(dx, dz);
    const yaw = Math.atan2(dx, dz);
    const mx = (ax + bx) * 0.5;
    const mz = (az + bz) * 0.5;
    const my = Math.max(0.25, getTerrainHeight(mx, mz, chaosUnlocked), baseY);
    const localMy = my - originWorldY;

    if (seaWallIndices.includes(i)) {
      const seaBatter = new THREE.Mesh(
        new THREE.BoxGeometry(wallThickness * 1.7, 1.35, segLen + 0.4),
        trimMat
      );
      seaBatter.position.set(mx - originWorldX, -originWorldY + 0.55, mz - originWorldZ);
      seaBatter.rotation.y = yaw;
      seaBatter.receiveShadow = true;
      parent.add(seaBatter);
    }

    if (breachIndices.includes(i)) {
      [-0.3, 0.3].forEach((offsetRatio) => {
        const stubLen = segLen * 0.28;
        const stub = new THREE.Mesh(
          new THREE.BoxGeometry(wallThickness, wallHeight * 0.65, stubLen),
          wallMat
        );
        stub.position.set(
          mx + dx * offsetRatio - originWorldX,
          localMy + wallHeight * 0.28,
          mz + dz * offsetRatio - originWorldZ
        );
        stub.rotation.y = yaw;
        stub.castShadow = true;
        parent.add(stub);
      });
      continue;
    }

    if (gateIndices.includes(i)) {
      // Twin-Towered Venetian Sea-Gate / Land-Gate with Archway
      const wingLen = Math.max(1.0, (segLen - 2.6) * 0.5);
      [-1, 1].forEach((dir) => {
        const off = dir * (segLen * 0.5 - wingLen * 0.5);
        const ux = dx / segLen;
        const uz = dz / segLen;
        const wing = new THREE.Mesh(
          new THREE.BoxGeometry(wallThickness, wallHeight, wingLen),
          wallMat
        );
        wing.position.set(
          mx + ux * off - originWorldX,
          localMy + wallHeight * 0.45,
          mz + uz * off - originWorldZ
        );
        wing.rotation.y = yaw;
        wing.castShadow = true;
        parent.add(wing);

        const gTower = new THREE.Mesh(
          new THREE.BoxGeometry(wallThickness * 1.45, wallHeight + 1.7, wallThickness * 1.45),
          trimMat
        );
        const tOff = dir * 1.48;
        gTower.position.set(
          mx + ux * tOff - originWorldX,
          localMy + (wallHeight + 1.7) * 0.48,
          mz + uz * tOff - originWorldZ
        );
        gTower.rotation.y = yaw;
        gTower.castShadow = true;

        const gRoof = new THREE.Mesh(
          new THREE.ConeGeometry(wallThickness * 1.18, 1.05, 4),
          roofMat
        );
        gRoof.position.set(gTower.position.x, localMy + wallHeight + 2.15, gTower.position.z);
        gRoof.rotation.y = yaw + Math.PI / 4;
        parent.add(gTower, gRoof);
      });

      const archLintel = new THREE.Mesh(
        new THREE.BoxGeometry(wallThickness * 1.35, 0.72, 2.85),
        gateMat
      );
      archLintel.position.set(mx - originWorldX, localMy + wallHeight + 0.22, mz - originWorldZ);
      archLintel.rotation.y = yaw;
      const archCurve = new THREE.Mesh(
        new THREE.TorusGeometry(1.15, 0.2, 6, 12, Math.PI),
        trimMat
      );
      archCurve.position.set(mx - originWorldX, localMy + wallHeight * 0.62, mz - originWorldZ);
      archCurve.rotation.y = yaw + Math.PI / 2;
      parent.add(archLintel, archCurve);
      continue;
    }

    // Solid Curtain Wall + Battlement Parapet + Crenellated Merlons
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(wallThickness, wallHeight, segLen + 0.15),
      wallMat
    );
    wall.position.set(mx - originWorldX, localMy + wallHeight * 0.45, mz - originWorldZ);
    wall.rotation.y = yaw;
    wall.castShadow = true;
    wall.receiveShadow = true;

    const parapet = new THREE.Mesh(
      new THREE.BoxGeometry(wallThickness * 1.18, 0.34, segLen + 0.15),
      trimMat
    );
    parapet.position.set(mx - originWorldX, localMy + wallHeight + 0.08, mz - originWorldZ);
    parapet.rotation.y = yaw;
    parent.add(wall, parapet);
  }
}

function buildCoastalTradeRoad(
  group: THREE.Group,
  hubX: number,
  hubZ: number,
  hubY: number,
  points: Array<[number, number]>,
  roadMat: THREE.Material,
  bridgeMat: THREE.Material,
  lanternMat: THREE.Material,
  postMat: THREE.Material,
  chaosUnlocked: boolean
): void {
  if (points.length < 2) return;
  const curvePts = points.map(([x, z]) => {
    const y = getTerrainHeight(x, z, chaosUnlocked);
    return new THREE.Vector3(x - hubX, Math.max(0.32, y) - hubY + 0.08, z - hubZ);
  });
  const curve = new THREE.CatmullRomCurve3(curvePts);
  const steps = Math.max(14, points.length * 7);
  const sampled = curve.getPoints(steps);
  const slabGeo = new THREE.BoxGeometry(0.98, 0.12, 1.35);
  const bridgeDeckGeo = new THREE.BoxGeometry(1.55, 0.28, 1.45);
  const archGeo = new THREE.TorusGeometry(0.75, 0.18, 5, 10, Math.PI);
  const pierGeo = new THREE.BoxGeometry(0.6, 2.8, 0.65);
  const postGeo = new THREE.CylinderGeometry(0.06, 0.08, 0.72, 5);
  const gemGeo = new THREE.OctahedronGeometry(0.16, 0);

  for (let i = 0; i < sampled.length - 1; i++) {
    const p1 = sampled[i];
    const p2 = sampled[i + 1];
    const mx = (p1.x + p2.x) * 0.5;
    const mz = (p1.z + p2.z) * 0.5;
    const wy = getTerrainHeight(hubX + mx, hubZ + mz, chaosUnlocked);
    const yaw = Math.atan2(p2.x - p1.x, p2.z - p1.z);

    if (wy < 0.34) {
      // Grand Arched Stone Bridge across the Golden Horn or coastal strait!
      const deckY = -hubY + 1.25;
      const deck = new THREE.Mesh(bridgeDeckGeo, bridgeMat);
      deck.position.set(mx, deckY, mz);
      deck.rotation.y = yaw;
      deck.castShadow = true;
      group.add(deck);

      if (i % 2 === 0) {
        const arch = new THREE.Mesh(archGeo, bridgeMat);
        arch.position.set(mx, deckY - 0.78, mz);
        arch.rotation.y = yaw + Math.PI / 2;
        const pier = new THREE.Mesh(pierGeo, bridgeMat);
        pier.position.set(mx, deckY - 1.45, mz);
        pier.rotation.y = yaw;
        group.add(arch, pier);
      }

      if (i % 3 === 1) {
        const post = new THREE.Mesh(postGeo, bridgeMat);
        post.position.set(mx + 0.68, deckY + 0.45, mz);
        const gem = new THREE.Mesh(gemGeo, lanternMat);
        gem.position.set(mx + 0.68, deckY + 0.9, mz);
        group.add(post, gem);
      }
      continue;
    }

    const slab = new THREE.Mesh(slabGeo, roadMat);
    slab.position.set(mx, wy - hubY + 0.07, mz);
    slab.rotation.y = yaw;
    slab.receiveShadow = true;
    group.add(slab);

    if (i % 5 === 2) {
      const post = new THREE.Mesh(postGeo, postMat);
      post.position.set(mx + 0.65, wy - hubY + 0.38, mz);
      const gem = new THREE.Mesh(gemGeo, lanternMat);
      gem.position.set(mx + 0.65, wy - hubY + 0.82, mz);
      group.add(post, gem);
    }
  }
}

export function buildWaterDistrict(
  group: THREE.Group,
  def: ContinentDef,
  isReclaimed: boolean,
  chaosUnlocked: boolean
): DistrictBuildResult {
  const floatingParts: THREE.Object3D[] = [];
  const bobbingShips: Array<{ obj: THREE.Object3D; baseY: number; phase: number }> = [];
  const rotatingParts: Array<{ obj: THREE.Object3D; speed: number }> = [];
  const extraHitProxies: THREE.Mesh[] = [];
  const shrineBeacons: Record<string, THREE.Mesh> = {};
  const outpostBeacons: Record<string, THREE.Mesh> = {};
  const occupiedBorders: Record<string, THREE.Mesh[]> = {};
  const occupiedEffects: Record<string, THREE.Object3D[]> = {};
  const patrolAgents: PatrolAgent[] = [];

  const hubX = def.position[0]; // -58
  const hubZ = def.position[1]; // 48
  const hubY = getTerrainHeight(hubX, hubZ, chaosUnlocked);
  const seaLevelLocal = -hubY;

  const masonryTex = getPixelMasonryTexture();
  const rockTex = getPixelRockTexture();
  const cobbleTex = getPixelCobbleTexture();

  // Republic of Venice & Maritime Italy + Northern Alpine Citadel Material Palette
  const marbleMat = new THREE.MeshStandardMaterial({
    color: 0xf7f2e8,
    map: masonryTex,
    roughness: 0.55,
    metalness: 0.06,
  });
  const travertineMat = new THREE.MeshStandardMaterial({
    color: 0xebe0ce,
    map: masonryTex,
    roughness: 0.72,
    metalness: 0.05,
  });
  const ochreWallMat = new THREE.MeshStandardMaterial({
    color: 0xf0c990,
    map: masonryTex,
    roughness: 0.72,
  });
  const peachWallMat = new THREE.MeshStandardMaterial({
    color: 0xe39472,
    map: masonryTex,
    roughness: 0.72,
  });
  const terracottaMat = new THREE.MeshStandardMaterial({
    color: 0xd05c3e,
    map: masonryTex,
    roughness: 0.65,
    metalness: 0.06,
  });
  const seaStoneMat = new THREE.MeshStandardMaterial({
    color: 0x7a8899,
    map: masonryTex,
    roughness: 0.85,
    metalness: 0.1,
  });
  const alpineGraniteMat = new THREE.MeshStandardMaterial({
    color: 0x8996a8,
    map: rockTex,
    roughness: 0.88,
    metalness: 0.1,
  });
  const alpineSlateRoofMat = new THREE.MeshStandardMaterial({
    color: 0x45546a,
    map: masonryTex,
    roughness: 0.72,
    metalness: 0.18,
  });
  const azureRoofMat = new THREE.MeshStandardMaterial({
    color: 0x1d6d99,
    roughness: 0.4,
    metalness: 0.34,
    flatShading: true,
  });
  const tealRoofMat = new THREE.MeshStandardMaterial({
    color: 0x167d7d,
    roughness: 0.46,
    metalness: 0.26,
    flatShading: true,
  });
  const blackSailMat = new THREE.MeshStandardMaterial({
    color: 0x1e1829,
    roughness: 0.8,
  });
  const crimsonSailMat = new THREE.MeshStandardMaterial({
    color: 0x881337,
    roughness: 0.72,
  });
  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: 0xdeb14b,
    roughness: 0.28,
    metalness: 0.82,
  });
  const timberMat = new THREE.MeshStandardMaterial({
    color: 0x5c3c24,
    roughness: 0.85,
  });
  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x2a2f3b,
    roughness: 0.48,
    metalness: 0.75,
  });
  const sailMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.72,
  });
  const azureSailMat = new THREE.MeshStandardMaterial({
    color: 0x2563eb,
    roughness: 0.65,
  });
  const roadMat = new THREE.MeshStandardMaterial({
    color: 0xf4e3bd,
    map: cobbleTex,
    roughness: 0.9,
  });
  const waterGlowMat = new THREE.MeshStandardMaterial({
    color: isReclaimed ? 0x6ee7b7 : 0x38bdf8,
    emissive: isReclaimed ? 0x34d399 : 0x0284c7,
    emissiveIntensity: 0.85,
    roughness: 0.2,
    metalness: 0.35,
  });
  const canalUniforms = {
    uCanalTime: { value: 0 },
  };
  const canalWaterMat = new THREE.MeshStandardMaterial({
    color: 0x16a3c7,
    emissive: 0x0369a1,
    emissiveIntensity: 0.45,
    roughness: 0.14,
    metalness: 0.48,
  });
  canalWaterMat.onBeforeCompile = (shader) => {
    shader.uniforms.uCanalTime = canalUniforms.uCanalTime;
    shader.vertexShader =
      'varying vec3 vCanalWorldPos;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vCanalWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`
      );
    shader.fragmentShader =
      `varying vec3 vCanalWorldPos;
      uniform float uCanalTime;\n` +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        // Organic non-grid flowing water bands & gentle shoreline shimmer (prevents polka-dot wave peaks)
        float warp = sin(vCanalWorldPos.x * 0.42 - vCanalWorldPos.z * 0.36 + uCanalTime * 0.75) * 1.4;
        float band1 = sin(vCanalWorldPos.x * 1.15 + vCanalWorldPos.z * 0.65 + warp - uCanalTime * 1.35);
        float band2 = sin(vCanalWorldPos.z * 1.45 - vCanalWorldPos.x * 0.48 - warp * 0.7 + uCanalTime * 1.05);
        float flow = band1 * 0.62 + band2 * 0.38;
        float sheen = smoothstep(0.32, 0.92, flow) * 0.24;
        float crest = smoothstep(0.84, 0.99, abs(band1)) * 0.14;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.38, 0.85, 0.96), sheen + crest);`
      );
  };
  const frostGlowMat = new THREE.MeshStandardMaterial({
    color: 0xa5f3fc,
    emissive: 0x22d3ee,
    emissiveIntensity: 1.05,
    roughness: 0.18,
    metalness: 0.4,
  });
  const iceMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    roughness: 0.25,
    metalness: 0.15,
    flatShading: true,
  });
  const mirrorLakeMat = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    emissive: 0x0369a1,
    emissiveIntensity: 0.48,
    roughness: 0.12,
    metalness: 0.55,
    transparent: true,
    opacity: 0.84,
  });
  const warmLanternMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.05,
    roughness: 0.25,
  });
  const windowLitMat = new THREE.MeshStandardMaterial({
    color: 0xfde68a,
    emissive: 0xd97706,
    emissiveIntensity: 0.55,
    roughness: 0.4,
  });
  const windowDarkMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.75,
  });
  const coralPinkMat = new THREE.MeshStandardMaterial({
    color: 0xf472b6,
    emissive: 0xdb2777,
    emissiveIntensity: 0.48,
    roughness: 0.5,
  });
  const darkObsidianMat = new THREE.MeshStandardMaterial({
    color: 0x1c1726,
    roughness: 0.78,
    metalness: 0.22,
    flatShading: true,
  });
  const darkIronMat = new THREE.MeshStandardMaterial({
    color: 0x31283f,
    roughness: 0.6,
    metalness: 0.45,
    flatShading: true,
  });
  const darkBannerMat = new THREE.MeshStandardMaterial({
    color: 0x4c1d4b,
    roughness: 0.75,
  });
  const crimsonGlowMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0xe11d48,
    emissiveIntensity: 1.4,
    roughness: 0.25,
  });
  const flameGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfb923c,
    emissive: 0xea580c,
    emissiveIntensity: 1.65,
    roughness: 0.2,
  });
  const charredMat = new THREE.MeshStandardMaterial({
    color: 0x302b36,
    roughness: 0.92,
    flatShading: true,
  });
  const smokeMat = new THREE.MeshStandardMaterial({
    color: 0x1f2430,
    roughness: 0.95,
    transparent: true,
    opacity: 0.68,
    flatShading: true,
  });

  // Pooled animated smoke plumes & flame cones
  interface SmokePlume {
    mesh: THREE.Mesh;
    baseX: number;
    baseY: number;
    baseZ: number;
    phase: number;
    speed: number;
    rise: number;
    maxScale: number;
    nodeId?: string;
    onlyWhilePrologue?: boolean;
  }
  interface FireFlicker {
    mesh: THREE.Mesh;
    baseScale: number;
    phase: number;
    nodeId?: string;
  }
  const smokePlumes: SmokePlume[] = [];
  const fireFlickers: FireFlicker[] = [];
  const sharedSmokeGeo = new THREE.DodecahedronGeometry(0.58, 0);
  const sharedFlameGeo = new THREE.ConeGeometry(0.45, 1.35, 5);

  const addSmokeCluster = (
    parent: THREE.Group,
    lx: number,
    ly: number,
    lz: number,
    count: number,
    rise: number,
    maxScale: number,
    nodeId?: string,
    onlyWhilePrologue = false
  ) => {
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(sharedSmokeGeo, smokeMat);
      m.position.set(lx, ly, lz);
      parent.add(m);
      smokePlumes.push({
        mesh: m,
        baseX: lx,
        baseY: ly,
        baseZ: lz,
        phase: i / count + hash2D(lx + i, lz) * 0.4,
        speed: 0.34 + (i % 3) * 0.06,
        rise,
        maxScale,
        nodeId,
        onlyWhilePrologue,
      });
    }
  };

  const addFireCluster = (
    parent: THREE.Group,
    lx: number,
    ly: number,
    lz: number,
    scale: number,
    nodeId?: string
  ) => {
    const f = new THREE.Mesh(sharedFlameGeo, flameGlowMat);
    f.position.set(lx, ly + 0.48 * scale, lz);
    f.scale.setScalar(scale);
    parent.add(f);
    fireFlickers.push({
      mesh: f,
      baseScale: scale,
      phase: hash2D(lx, lz) * 6.28,
      nodeId,
    });
  };

  const registerProxy = (
    worldX: number,
    worldZ: number,
    worldY: number,
    radius: number,
    settlementId: string
  ) => {
    const proxy = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, 12, 8),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    proxy.position.set(worldX - hubX, worldY - hubY + 3.0, worldZ - hubZ);
    proxy.layers.set(1);
    proxy.userData.continentId = def.id;
    proxy.userData.settlementId = settlementId;
    group.add(proxy);
    extraHitProxies.push(proxy);
  };

  // =========================================================
  // 1. CAPITAL: VALENPORT — REPUBLIC OF VENICE & GOLDEN HORN ([-58, 48])
  // =========================================================
  const valenGroup = new THREE.Group();
  valenGroup.position.set(0, 0, 0);
  group.add(valenGroup);
  registerProxy(-58, 48, hubY, 13.0, 'valenport');

  // Grand San Marco Marble Piazza & Piazzetta Waterfront Columns
  const piazzaBase = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.38, 11.4), marbleMat);
  piazzaBase.position.set(0.6, 0.14, -1.6);
  piazzaBase.receiveShadow = true;
  valenGroup.add(piazzaBase);

  // Twin Venetian Harbor Triumphal Columns at the Golden Horn Piazzetta
  [
    [-3.8, 3.8],
    [-2.4, 4.4],
  ].forEach(([cx, cz]) => {
    const colBase = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.45, 0.65), travertineMat);
    colBase.position.set(cx, 0.36, cz);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 2.2, 8), marbleMat);
    shaft.position.set(cx, 1.65, cz);
    shaft.castShadow = true;
    const emblem = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), goldTrimMat);
    emblem.position.set(cx, 2.95, cz);
    valenGroup.add(colBase, shaft, emblem);
  });

  // Towering Venetian Campanile Bell Tower (Composite Multi-Part Landmark)
  const campGroup = new THREE.Group();
  campGroup.position.set(1.2, 0.3, -2.2);
  const campPlinth = new THREE.Mesh(new THREE.BoxGeometry(2.25, 1.35, 2.25), marbleMat);
  campPlinth.position.y = 0.68;
  campPlinth.castShadow = true;
  const campShaft = new THREE.Mesh(new THREE.BoxGeometry(1.68, 6.8, 1.68), peachWallMat);
  campShaft.position.y = 4.75;
  campShaft.castShadow = true;
  // Vertical Venetian brick-and-marble pilasters
  [
    [-0.78, -0.78],
    [0.78, -0.78],
    [-0.78, 0.78],
    [0.78, 0.78],
    [0, 0.82],
    [0, -0.82],
  ].forEach(([px, pz]) => {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.16, 6.8, 0.16), marbleMat);
    rib.position.set(px, 4.75, pz);
    campGroup.add(rib);
  });
  const campGallery = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.28, 2.05), marbleMat);
  campGallery.position.y = 8.28;
  // Open 4-pillar marble belfry housing golden bell
  [
    [-0.68, -0.68],
    [0.68, -0.68],
    [-0.68, 0.68],
    [0.68, 0.68],
  ].forEach(([bx, bz]) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 1.45, 6), marbleMat);
    col.position.set(bx, 9.12, bz);
    col.castShadow = true;
    campGroup.add(col);
  });
  const campBell = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.62, 8), goldTrimMat);
  campBell.position.y = 9.15;
  const campAttic = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.42, 1.92), marbleMat);
  campAttic.position.y = 10.02;
  const campSpire = new THREE.Mesh(new THREE.ConeGeometry(1.42, 2.85, 4), goldTrimMat);
  campSpire.position.y = 11.65;
  campSpire.rotation.y = Math.PI / 4;
  campSpire.castShadow = true;
  const campFinial = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), warmLanternMat);
  campFinial.position.y = 13.25;
  campGroup.add(campPlinth, campShaft, campGallery, campBell, campAttic, campSpire, campFinial);
  valenGroup.add(campGroup);

  // Domed Grand Exchange Basilica (St. Mark's & Hagia Sophia Fusion)
  const basGroup = new THREE.Group();
  basGroup.position.set(-2.4, 0.32, -2.8);
  const basPlinth = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.35, 4.1), marbleMat);
  basPlinth.position.y = 0.18;
  const basLower = new THREE.Mesh(new THREE.BoxGeometry(4.7, 1.95, 3.7), marbleMat);
  basLower.position.y = 1.25;
  basLower.castShadow = true;
  // 5-bay Front Marble Portico Arcade
  for (let i = -2; i <= 2; i++) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 1.55, 6), travertineMat);
    col.position.set(i * 0.98, 1.12, 1.98);
    col.castShadow = true;
    basGroup.add(col);
  }
  const porticoRoof = new THREE.Mesh(new THREE.BoxGeometry(4.65, 0.25, 0.56), marbleMat);
  porticoRoof.position.set(0, 1.98, 1.92);
  const portalArch = new THREE.Mesh(
    new THREE.TorusGeometry(0.58, 0.11, 6, 12, Math.PI),
    goldTrimMat
  );
  portalArch.position.set(0, 1.38, 2.02);
  const roseWindow = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.45, 0.14, 12),
    windowLitMat
  );
  roseWindow.rotation.x = Math.PI / 2;
  roseWindow.position.set(0, 2.55, 1.62);

  const basUpper = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.92, 3.1), ochreWallMat);
  basUpper.position.y = 2.65;
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(1.36, 1.44, 0.65, 12), marbleMat);
  drum.position.y = 3.42;
  const mainDome = new THREE.Mesh(
    new THREE.SphereGeometry(1.38, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.56),
    azureRoofMat
  );
  mainDome.position.y = 3.65;
  mainDome.castShadow = true;
  const mainFinial = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), goldTrimMat);
  mainFinial.position.y = 5.28;
  basGroup.add(basPlinth, basLower, porticoRoof, portalArch, roseWindow, basUpper, drum, mainDome, mainFinial);

  [
    [-1.48, 3.12, -1.08],
    [1.48, 3.12, -1.08],
    [-1.48, 3.12, 1.08],
    [1.48, 3.12, 1.08],
  ].forEach(([dx, dy, dz]) => {
    const subDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.66, 0.34, 10), marbleMat);
    subDrum.position.set(dx, dy - 0.1, dz);
    const miniDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.64, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.56),
      goldTrimMat
    );
    miniDome.position.set(dx, dy + 0.04, dz);
    basGroup.add(subDrum, miniDome);
  });
  valenGroup.add(basGroup);

  // Venetian Grand Canal & Rialto Arched Marble Bridge cutting through Valenport's Harbor Quarter
  const valenCanal = createVenetianCanalAndBridge({
    length: 11.2,
    width: 1.55,
    quayMat: travertineMat,
    marbleMat,
    waterMat: canalWaterMat,
    lanternMat: warmLanternMat,
    hasBridge: true,
  });
  valenCanal.position.set(-2.2, 0.25, 2.2);
  valenCanal.rotation.y = 0.72;
  valenGroup.add(valenCanal);

  [
    { x: -3.5, z: 3.4, rot: 0.72 },
    { x: -0.9, z: 0.9, rot: 0.72 },
  ].forEach((gp) => {
    const gondola = createGondola(darkObsidianMat, goldTrimMat, crimsonSailMat, 0.95);
    gondola.position.set(gp.x, 0.34, gp.z);
    gondola.rotation.y = gp.rot;
    valenGroup.add(gondola);
  });

  // Grand Arched Roman-Venetian Aqueducts feeding Valenport from Northern Foothills
  buildArchedAqueduct({
    parent: valenGroup,
    originWorldX: hubX,
    originWorldZ: hubZ,
    originWorldY: hubY,
    waypointsLocal: [
      new THREE.Vector3(3.2, 0.3, -4.4),
      new THREE.Vector3(5.2, 0.85, -10.5),
      new THREE.Vector3(7.4, 1.35, -17.2),
      new THREE.Vector3(9.4, 1.9, -23.8),
    ],
    deckYOffset: 2.35,
    twoTier: true,
    stoneMat: travertineMat,
    trimMat: marbleMat,
    waterMat: waterGlowMat,
    chaosUnlocked,
  });

  // Valens-Style Valley Aqueduct Spur linking the Eastern Cisterns to Valenport
  buildArchedAqueduct({
    parent: valenGroup,
    originWorldX: hubX,
    originWorldZ: hubZ,
    originWorldY: hubY,
    waypointsLocal: [
      new THREE.Vector3(8.5, 0.2, 0.2),
      new THREE.Vector3(14.0, 0.55, -2.5),
      new THREE.Vector3(19.8, 0.85, -5.8),
    ],
    deckYOffset: 2.05,
    twoTier: false,
    stoneMat: travertineMat,
    trimMat: marbleMat,
    waterMat: waterGlowMat,
    chaosUnlocked,
  });

  // Valenport Coastal Curtain Walls, Sea-Walls & Sea-Gates bordering the Golden Horn
  buildPolygonCityWalls({
    parent: valenGroup,
    originWorldX: hubX,
    originWorldZ: hubZ,
    originWorldY: hubY,
    pointsWorld: [
      [-64.5, 42.0], // NW Golden Horn Bastion
      [-61.5, 36.2], // North Aqueduct Corner
      [-51.8, 36.2], // NE Gatehouse Corner
      [-47.0, 42.5], // East Bastion
      [-47.2, 51.0], // SE Coastal Bastion
      [-51.8, 56.8], // Seraglio Sea-Point
      [-60.2, 55.0], // Golden Horn Sea-Gate Shore
      [-64.8, 49.5], // Golden Horn West Quay Wall
    ],
    gateIndices: [1, 6], // Northern Aqueduct Land-Gate & Golden Horn Sea-Gate
    seaWallIndices: [4, 5, 6, 7],
    wallHeight: 2.95,
    wallThickness: 1.1,
    wallMat: marbleMat,
    trimMat: travertineMat,
    roofMat: terracottaMat,
    gateMat: goldTrimMat,
    chaosUnlocked,
  });

  // Clustered Multi-Story Venetian Merchant Palazzos & Doge's Guild Palace inside Valenport
  const valenSkyline: Array<{
    x: number;
    z: number;
    rot: number;
    w: number;
    d: number;
    stories: number;
    wall: THREE.Material;
    roof: THREE.Material;
    tower?: boolean;
  }> = [
    { x: -4.8, z: -4.6, rot: 0.25, w: 1.9, d: 1.65, stories: 4, wall: ochreWallMat, roof: terracottaMat, tower: true },
    { x: -5.4, z: -1.4, rot: 0.1, w: 1.75, d: 1.55, stories: 3, wall: marbleMat, roof: azureRoofMat },
    { x: -2.4, z: -7.4, rot: 0.05, w: 2.1, d: 1.7, stories: 4, wall: peachWallMat, roof: terracottaMat },
    { x: 0.8, z: -7.6, rot: -0.1, w: 2.0, d: 1.8, stories: 3, wall: ochreWallMat, roof: terracottaMat },
    { x: 4.1, z: -7.0, rot: -0.25, w: 1.95, d: 1.7, stories: 4, wall: marbleMat, roof: azureRoofMat, tower: true },
    { x: 6.8, z: -3.6, rot: -0.45, w: 2.1, d: 1.7, stories: 3, wall: peachWallMat, roof: terracottaMat },
    { x: 7.2, z: 0.4, rot: -0.2, w: 2.0, d: 1.8, stories: 4, wall: ochreWallMat, roof: terracottaMat },
    { x: 6.4, z: 4.2, rot: -0.6, w: 1.9, d: 1.6, stories: 3, wall: marbleMat, roof: tealRoofMat },
    { x: 3.4, z: 4.8, rot: -0.25, w: 2.1, d: 1.7, stories: 4, wall: peachWallMat, roof: terracottaMat },
    { x: 3.8, z: 0.6, rot: -0.1, w: 1.8, d: 1.6, stories: 3, wall: marbleMat, roof: terracottaMat },
    { x: 0.2, z: 3.4, rot: 0.15, w: 2.0, d: 1.7, stories: 3, wall: ochreWallMat, roof: azureRoofMat },
    { x: -3.6, z: 2.8, rot: 0.3, w: 1.8, d: 1.6, stories: 4, wall: peachWallMat, roof: terracottaMat, tower: true },
    { x: -5.4, z: 1.8, rot: 0.45, w: 1.7, d: 1.5, stories: 3, wall: marbleMat, roof: terracottaMat },
    { x: 3.0, z: -3.5, rot: -0.2, w: 1.75, d: 1.5, stories: 3, wall: ochreWallMat, roof: terracottaMat },
    { x: -1.0, z: -5.5, rot: 0.0, w: 1.85, d: 1.5, stories: 3, wall: marbleMat, roof: tealRoofMat },
    { x: 5.2, z: -0.8, rot: -0.4, w: 1.65, d: 1.5, stories: 3, wall: peachWallMat, roof: terracottaMat },
  ];

  valenSkyline.forEach((b) => {
    const wy = getTerrainHeight(hubX + b.x, hubZ + b.z, chaosUnlocked);
    if (wy < 0.4) return;
    const bldg = createVenetianBuilding({
      width: b.w,
      depth: b.d,
      stories: b.stories,
      wallMat: b.wall,
      trimMat: marbleMat,
      roofMat: b.roof,
      windowMat: windowLitMat,
      hasTower: b.tower,
      hasArcade: true,
    });
    bldg.position.set(b.x, wy - hubY, b.z);
    bldg.rotation.y = b.rot;
    valenGroup.add(bldg);
  });

  // =========================================================
  // 1b. GOLDEN HORN OF CONSTANTINOPLE: QUAYS, GALATA QUARTER, TOWER & GREAT CHAIN
  // =========================================================
  // Stone Sea-Wall Quays & Vaulted Arsenale Ship-Slips along Valenport's Golden Horn Bank
  [
    { x: -6.8, z: 7.4, rot: -0.58, len: 5.2 },
    { x: -8.8, z: 4.4, rot: -0.35, len: 5.4 },
    { x: -10.5, z: 0.8, rot: -0.28, len: 4.8 },
  ].forEach((p) => {
    const pier = new THREE.Group();
    pier.position.set(p.x, seaLevelLocal + 0.44, p.z);
    pier.rotation.y = p.rot;
    const deck = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.28, p.len), travertineMat);
    deck.position.set(0, 0, p.len * 0.45);
    const lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), warmLanternMat);
    lantern.position.set(0.48, 0.55, p.len * 0.85);
    pier.add(deck, lantern);
    valenGroup.add(pier);
  });

  // Sheltered Venetian Galleys & Merchant Caravels anchored inside the Golden Horn Estuary
  [
    { x: -11.5, z: 4.5, rot: 0.48, scale: 1.05 },
    { x: -14.2, z: -0.5, rot: 0.55, scale: 0.94 },
    { x: -9.5, z: 9.2, rot: 0.35, scale: 1.0 },
    { x: -17.0, z: -6.5, rot: 0.45, scale: 0.85 },
  ].forEach((sp, idx) => {
    const ship = createSailingGalleon(
      timberMat,
      marbleMat,
      sailMat,
      goldTrimMat,
      warmLanternMat,
      sp.scale
    );
    const baseY = seaLevelLocal + 0.04;
    ship.position.set(sp.x, baseY, sp.z);
    ship.rotation.y = sp.rot;
    valenGroup.add(ship);
    bobbingShips.push({ obj: ship, baseY, phase: idx * 1.9 });
  });

  // Pera / Galata Opposing Fortified Quarter & Great Galata Watchtower (SW bank of Golden Horn at [-79.5, 53.5])
  const galX = -79.5;
  const galZ = 53.5;
  const galY = getTerrainHeight(galX, galZ, chaosUnlocked);
  const galataGroup = new THREE.Group();
  galataGroup.position.set(galX - hubX, Math.max(0.5, galY) - hubY, galZ - hubZ);
  valenGroup.add(galataGroup);

  // Galata Tower (Iconic Cylindrical Genoese-Byzantine Watchtower overlooking the Golden Horn)
  const galataPlinth = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.95, 1.2, 10), seaStoneMat);
  galataPlinth.position.y = 0.6;
  const galataShaft = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.32, 4.6, 10), travertineMat);
  galataShaft.position.y = 3.4;
  galataShaft.castShadow = true;
  const galataGallery = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.24, 0.55, 10), marbleMat);
  galataGallery.position.y = 5.95;
  const galataRoof = new THREE.Mesh(new THREE.ConeGeometry(1.42, 2.05, 10), terracottaMat);
  galataRoof.position.y = 7.22;
  galataRoof.castShadow = true;
  const galataLantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), warmLanternMat);
  galataLantern.position.y = 8.45;
  galataGroup.add(galataPlinth, galataShaft, galataGallery, galataRoof, galataLantern);

  // Clustered Galata Merchant Palazzos & Warehouse along the western Horn bank
  [
    { x: -2.4, z: -1.8, rot: 0.6, w: 1.55, d: 1.35, stories: 3, wall: ochreWallMat, roof: terracottaMat },
    { x: 2.2, z: -2.1, rot: -0.4, w: 1.5, d: 1.3, stories: 2, wall: peachWallMat, roof: terracottaMat },
    { x: -2.2, z: 2.0, rot: 0.4, w: 1.45, d: 1.3, stories: 2, wall: marbleMat, roof: azureRoofMat },
  ].forEach((gb) => {
    const b = createVenetianBuilding({
      width: gb.w,
      depth: gb.d,
      stories: gb.stories,
      wallMat: gb.wall,
      trimMat: marbleMat,
      roofMat: gb.roof,
      windowMat: windowLitMat,
    });
    b.position.set(gb.x, 0, gb.z);
    b.rotation.y = gb.rot;
    galataGroup.add(b);
  });

  // Twin Flanking Harbor Chain Towers (Galata Shore & Seraglio Point at Golden Horn Mouth)
  const chainWestWorld: [number, number] = [-74.5, 56.8];
  const chainEastWorld: [number, number] = [-54.5, 58.6];
  [chainWestWorld, chainEastWorld].forEach(([cx, cz], idx) => {
    const cy = getTerrainHeight(cx, cz, chaosUnlocked);
    const towerG = new THREE.Group();
    towerG.position.set(cx - hubX, Math.max(0.45, cy) - hubY, cz - hubZ);

    const bastionBase = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 2.1, 1.45, 8), seaStoneMat);
    bastionBase.position.y = 0.68;
    bastionBase.castShadow = true;
    const keepBody = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.34, 3.65, 8), marbleMat);
    keepBody.position.y = 3.05;
    keepBody.castShadow = true;
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.22, 0.55, 8), seaStoneMat);
    crown.position.y = 5.02;
    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(1.38, 1.65, 8),
      idx === 0 ? terracottaMat : azureRoofMat
    );
    roof.position.y = 6.08;
    roof.castShadow = true;
    const brazier = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), warmLanternMat);
    brazier.position.set(0, 7.12, 0);
    towerG.add(bastionBase, keepBody, crown, roof, brazier);
    valenGroup.add(towerG);
  });

  // Great Iron-and-Gold Harbor Chain spanning across the Golden Horn mouth on Floating Pontoons
  const chainStart = new THREE.Vector3(
    chainWestWorld[0] - hubX + 0.85,
    seaLevelLocal + 1.28,
    chainWestWorld[1] - hubZ + 0.1
  );
  const chainEnd = new THREE.Vector3(
    chainEastWorld[0] - hubX - 0.85,
    seaLevelLocal + 1.28,
    chainEastWorld[1] - hubZ - 0.1
  );
  const chainLinkCount = 15;
  const linkGeo = new THREE.BoxGeometry(0.36, 0.36, 1.6);
  const pontoonGeo = new THREE.BoxGeometry(1.4, 0.4, 1.0);
  const chainYaw = Math.atan2(chainEnd.x - chainStart.x, chainEnd.z - chainStart.z);

  for (let i = 0; i <= chainLinkCount; i++) {
    const t = i / chainLinkCount;
    const lx = THREE.MathUtils.lerp(chainStart.x, chainEnd.x, t);
    const lz = THREE.MathUtils.lerp(chainStart.z, chainEnd.z, t);
    const sag = Math.sin(t * Math.PI) * 1.02;
    const ly = seaLevelLocal + 1.32 - sag;

    const link = new THREE.Mesh(linkGeo, i % 2 === 0 ? ironMat : goldTrimMat);
    link.position.set(lx, ly, lz);
    link.rotation.y = chainYaw;
    link.castShadow = true;
    valenGroup.add(link);

    if (i === 2 || i === 5 || i === 8 || i === 11 || i === 13) {
      const pontoon = new THREE.Mesh(pontoonGeo, timberMat);
      pontoon.position.set(lx, seaLevelLocal + 0.14, lz);
      pontoon.rotation.y = chainYaw;
      const buoyGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), warmLanternMat);
      buoyGem.position.set(0, 0.42, 0);
      pontoon.add(buoyGem);
      valenGroup.add(pontoon);
      bobbingShips.push({ obj: pontoon, baseY: seaLevelLocal + 0.14, phase: i * 0.85 });
    }
  }

  // =========================================================
  // 1c. LAST STANDING ALLIED DEFENSE FLEET OUTSIDE THE CAPITAL
  // =========================================================
  const alliedFleetSpecs: Array<{
    x: number;
    z: number;
    rot: number;
    scale: number;
    flagship?: boolean;
  }> = [
    { x: -69, z: 74, rot: -2.65, scale: 1.55, flagship: true },
    { x: -78, z: 70, rot: -2.55, scale: 1.18 },
    { x: -73, z: 78, rot: -2.75, scale: 1.22 },
    { x: -62, z: 76, rot: -2.85, scale: 1.2 },
    { x: -56, z: 71, rot: -2.95, scale: 1.15 },
    { x: -83, z: 75, rot: -2.42, scale: 1.12 },
    { x: -64, z: 82, rot: -2.72, scale: 1.16 },
  ];

  alliedFleetSpecs.forEach((sp, idx) => {
    const ship = createSailingGalleon(
      timberMat,
      goldTrimMat,
      sp.flagship ? azureSailMat : sailMat,
      sp.flagship ? goldTrimMat : azureSailMat,
      warmLanternMat,
      sp.scale,
      true
    );
    const baseY = seaLevelLocal + 0.05;
    ship.position.set(sp.x - hubX, baseY, sp.z - hubZ);
    ship.rotation.y = sp.rot;
    valenGroup.add(ship);
    bobbingShips.push({ obj: ship, baseY, phase: idx * 1.15 });
  });

  // Valenport Allied Land Sentinels holding the gates & shore
  [
    { x: -50, z: 37, rot: 0.7 },
    { x: -64, z: 40, rot: -0.6 },
    { x: -49, z: 54, rot: 1.2 },
    { x: -76, z: 52, rot: -1.1 },
  ].forEach((gs) => {
    const gy = getTerrainHeight(gs.x, gs.z, chaosUnlocked);
    const guard = createAlliedGuardUnit();
    guard.position.set(gs.x - hubX, Math.max(0.35, gy) - hubY, gs.z - hubZ);
    guard.rotation.y = gs.rot;
    valenGroup.add(guard);
  });

  // =========================================================
  // 2. WALLED VENETIAN PORT CITY 1: REEF TRADE CITY ([-106, -16])
  //    Terracotta Guild Hall, Harbor Clock Tower, Stone Warehouses, Sea-Walls & Bastions
  // =========================================================
  const reefX = -106;
  const reefZ = -16;
  const reefWorldY = getTerrainHeight(reefX, reefZ, chaosUnlocked);
  const reefGroup = new THREE.Group();
  reefGroup.position.set(reefX - hubX, reefWorldY - hubY, reefZ - hubZ);
  group.add(reefGroup);
  registerProxy(reefX, reefZ, reefWorldY, 11.0, 'reef_trade_city');

  buildPolygonCityWalls({
    parent: reefGroup,
    originWorldX: reefX,
    originWorldZ: reefZ,
    originWorldY: reefWorldY,
    pointsWorld: [
      [reefX - 8.2, reefZ - 4.4],
      [reefX - 1.5, reefZ - 8.5],
      [reefX + 6.6, reefZ - 6.8],
      [reefX + 8.6, reefZ + 0.8],
      [reefX + 4.5, reefZ + 7.4],
      [reefX - 5.0, reefZ + 7.0],
    ],
    gateIndices: [2, 5],
    breachIndices: [0],
    seaWallIndices: [4, 5],
    wallHeight: 2.35,
    wallThickness: 0.95,
    wallMat: marbleMat,
    trimMat: travertineMat,
    roofMat: terracottaMat,
    gateMat: goldTrimMat,
    chaosUnlocked,
  });

  // Harbor Clock Tower (Torre dell'Orologio of Reef City)
  const reefClockTower = createHarborClockTower({
    height: 4.9,
    wallMat: ochreWallMat,
    trimMat: marbleMat,
    roofMat: tealRoofMat,
    dialMat: warmLanternMat,
    goldMat: goldTrimMat,
    darkMat: ironMat,
  });
  reefClockTower.position.set(0.4, 0, -0.4);
  reefGroup.add(reefClockTower);

  // Terracotta-Roofed Pearl Guild Hall
  const reefGuildHall = createGuildHall({
    width: 3.4,
    depth: 2.4,
    wallMat: marbleMat,
    trimMat: travertineMat,
    roofMat: terracottaMat,
    windowMat: windowLitMat,
    goldMat: goldTrimMat,
  });
  reefGuildHall.position.set(2.4, 0, -4.1);
  reefGuildHall.rotation.y = -0.35;
  reefGroup.add(reefGuildHall);

  // Long Waterfront Stone Warehouses (Fondaci) along the western quay
  const reefWarehouse = createStoneWarehouse({
    length: 4.0,
    width: 1.75,
    wallMat: travertineMat,
    trimMat: marbleMat,
    roofMat: terracottaMat,
    darkMat: windowDarkMat,
    crateMat: timberMat,
  });
  reefWarehouse.position.set(-4.6, 0, 2.2);
  reefWarehouse.rotation.y = 0.55;
  reefGroup.add(reefWarehouse);

  // Reef City Inner Venetian Canal & Arched Marble Footbridge
  const reefCanal = createVenetianCanalAndBridge({
    length: 7.4,
    width: 1.25,
    quayMat: travertineMat,
    marbleMat,
    waterMat: canalWaterMat,
    lanternMat: warmLanternMat,
    hasBridge: true,
  });
  reefCanal.position.set(-1.6, 0.14, 2.4);
  reefCanal.rotation.y = 0.35;
  reefGroup.add(reefCanal);

  // Clustered Venetian Palazzos inside Reef Trade City
  [
    { x: -3.6, z: -3.2, rot: 0.4, w: 1.7, d: 1.4, stories: 3, wall: marbleMat, roof: tealRoofMat, dmg: true },
    { x: 5.0, z: -1.2, rot: -0.9, w: 1.7, d: 1.5, stories: 3, wall: peachWallMat, roof: terracottaMat, dmg: true },
    { x: 2.8, z: 3.8, rot: -1.4, w: 1.65, d: 1.4, stories: 3, wall: marbleMat, roof: tealRoofMat, dmg: false },
    { x: 5.4, z: -4.2, rot: -0.5, w: 1.7, d: 1.4, stories: 3, wall: ochreWallMat, roof: terracottaMat, dmg: false },
    { x: 0.2, z: 4.6, rot: 0.1, w: 1.6, d: 1.35, stories: 3, wall: ochreWallMat, roof: tealRoofMat, dmg: false, tower: true },
    { x: 3.4, z: 0.4, rot: -0.2, w: 1.55, d: 1.4, stories: 3, wall: marbleMat, roof: terracottaMat, dmg: false },
    { x: -2.4, z: -0.4, rot: 0.2, w: 1.55, d: 1.4, stories: 4, wall: ochreWallMat, roof: terracottaMat, dmg: false, tower: true },
    { x: 5.0, z: 2.2, rot: -0.8, w: 1.55, d: 1.35, stories: 2, wall: peachWallMat, roof: terracottaMat, dmg: false },
  ].forEach((rv) => {
    const wy = getTerrainHeight(reefX + rv.x, reefZ + rv.z, chaosUnlocked);
    if (wy < 0.3) return;
    const bldg = createVenetianBuilding({
      width: rv.w,
      depth: rv.d,
      stories: rv.stories,
      wallMat: rv.dmg ? charredMat : rv.wall,
      trimMat: marbleMat,
      roofMat: rv.dmg ? darkObsidianMat : rv.roof,
      windowMat: rv.dmg ? windowDarkMat : windowLitMat,
      tiltZ: rv.dmg ? 0.08 : 0,
      damaged: rv.dmg,
      hasTower: rv.tower,
    });
    bldg.position.set(rv.x, wy - reefWorldY, rv.z);
    bldg.rotation.y = rv.rot;
    reefGroup.add(bldg);
  });

  const reefDarkRift = new THREE.Group();
  const reefBanner = createOccupationBanner(darkObsidianMat, crimsonGlowMat, crimsonGlowMat, 1.25);
  reefBanner.position.set(1.8, 0.25, 1.5);
  reefDarkRift.add(reefBanner);
  reefGroup.add(reefDarkRift);
  addSmokeCluster(reefDarkRift, -2.8, 2.2, -1.6, 3, 4.6, 1.15, 'reef_trade_city');
  addSmokeCluster(reefDarkRift, 3.8, 2.0, -0.8, 3, 4.2, 1.05, 'reef_trade_city');
  addFireCluster(reefDarkRift, -3.2, 1.6, -2.2, 0.95, 'reef_trade_city');
  addFireCluster(reefDarkRift, 4.2, 1.5, -1.0, 0.85, 'reef_trade_city');
  occupiedEffects['reef_trade_city'] = [reefDarkRift];

  const reefSeaLocal = -reefWorldY;
  const reefPier = new THREE.Group();
  reefPier.position.set(-7.6, reefSeaLocal + 0.4, 3.2);
  reefPier.rotation.set(0.05, -1.25, 0.04);
  const reefDeck = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.18, 4.8), travertineMat);
  reefDeck.position.set(0, 0, 2.1);
  reefPier.add(reefDeck);
  reefGroup.add(reefPier);

  const reefShip = createSailingGalleon(
    charredMat,
    darkObsidianMat,
    blackSailMat,
    darkIronMat,
    crimsonGlowMat,
    0.98,
    true
  );
  reefShip.position.set(-12.5, reefSeaLocal + 0.04, 5.4);
  reefShip.rotation.set(0.04, 0.4, 0.08);
  reefGroup.add(reefShip);
  bobbingShips.push({ obj: reefShip, baseY: reefSeaLocal + 0.04, phase: 2.8 });

  // =========================================================
  // 3. WALLED VENETIAN PORT CITY 2: SOLSTICE HARBOR ([64, -26])
  //    Terracotta Spice Guild Hall, Harbor Clock Tower, Stone Warehouses & Bastions
  // =========================================================
  const solX = 64;
  const solZ = -26;
  const solWorldY = getTerrainHeight(solX, solZ, chaosUnlocked);
  const solGroup = new THREE.Group();
  solGroup.position.set(solX - hubX, solWorldY - hubY, solZ - hubZ);
  group.add(solGroup);
  registerProxy(solX, solZ, solWorldY, 11.2, 'solstice_harbor');

  buildPolygonCityWalls({
    parent: solGroup,
    originWorldX: solX,
    originWorldZ: solZ,
    originWorldY: solWorldY,
    pointsWorld: [
      [solX - 8.4, solZ - 2.0],
      [solX - 4.8, solZ - 8.0],
      [solX + 3.8, solZ - 7.8],
      [solX + 8.8, solZ - 2.4],
      [solX + 7.0, solZ + 6.0],
      [solX - 1.8, solZ + 7.6],
      [solX - 7.6, solZ + 4.4],
    ],
    gateIndices: [2, 6],
    breachIndices: [3],
    seaWallIndices: [1, 2],
    wallHeight: 2.4,
    wallThickness: 0.98,
    wallMat: marbleMat,
    trimMat: travertineMat,
    roofMat: terracottaMat,
    gateMat: goldTrimMat,
    chaosUnlocked,
  });

  // Solstice Harbor Clock Tower (Tall Venetian Maritime Belfry + Clock Dials)
  const solClockTower = createHarborClockTower({
    height: 5.2,
    wallMat: marbleMat,
    trimMat: travertineMat,
    roofMat: terracottaMat,
    dialMat: warmLanternMat,
    goldMat: goldTrimMat,
    darkMat: ironMat,
  });
  solClockTower.position.set(-0.2, 0, -0.3);
  solGroup.add(solClockTower);

  // Terracotta-Roofed Spice & Maritime Guild Hall
  const solGuildHall = createGuildHall({
    width: 3.6,
    depth: 2.5,
    wallMat: ochreWallMat,
    trimMat: marbleMat,
    roofMat: terracottaMat,
    windowMat: windowLitMat,
    goldMat: goldTrimMat,
  });
  solGuildHall.position.set(0.8, 0, -4.7);
  solGuildHall.rotation.y = -0.18;
  solGroup.add(solGuildHall);

  // Twin Waterfront Stone Warehouses (Arsenale Port Fondaci)
  const solWarehouseA = createStoneWarehouse({
    length: 4.2,
    width: 1.75,
    wallMat: travertineMat,
    trimMat: marbleMat,
    roofMat: terracottaMat,
    darkMat: windowDarkMat,
    crateMat: timberMat,
  });
  solWarehouseA.position.set(4.8, 0, -2.8);
  solWarehouseA.rotation.y = -0.65;
  solGroup.add(solWarehouseA);

  const solWarehouseB = createStoneWarehouse({
    length: 3.6,
    width: 1.65,
    wallMat: travertineMat,
    trimMat: marbleMat,
    roofMat: azureRoofMat,
    darkMat: windowDarkMat,
    crateMat: timberMat,
  });
  solWarehouseB.position.set(-4.8, 0, 2.2);
  solWarehouseB.rotation.y = 0.85;
  solGroup.add(solWarehouseB);

  // Clustered Venetian Palazzos inside Solstice Harbor
  [
    { x: -4.4, z: -2.4, rot: 0.4, w: 1.9, d: 1.5, stories: 4, wall: ochreWallMat, roof: terracottaMat, dmg: true },
    { x: 3.8, z: 2.8, rot: -1.1, w: 1.8, d: 1.5, stories: 3, wall: ochreWallMat, roof: terracottaMat, dmg: true },
    { x: -2.6, z: -5.4, rot: 0.15, w: 1.7, d: 1.4, stories: 3, wall: peachWallMat, roof: terracottaMat, dmg: false },
    { x: -5.8, z: -0.2, rot: 0.6, w: 1.6, d: 1.4, stories: 2, wall: ochreWallMat, roof: azureRoofMat, dmg: false },
    { x: -1.6, z: 4.2, rot: 0.25, w: 1.8, d: 1.5, stories: 3, wall: marbleMat, roof: terracottaMat, dmg: false },
    { x: 1.6, z: 4.4, rot: -0.35, w: 1.7, d: 1.4, stories: 3, wall: peachWallMat, roof: terracottaMat, dmg: true },
    { x: 5.2, z: 0.6, rot: -0.85, w: 1.7, d: 1.4, stories: 4, wall: ochreWallMat, roof: azureRoofMat, dmg: false, tower: true },
    { x: -2.4, z: 1.4, rot: 0.3, w: 1.6, d: 1.4, stories: 3, wall: marbleMat, roof: terracottaMat, dmg: false },
    { x: 0.2, z: 2.2, rot: 0.1, w: 1.5, d: 1.3, stories: 2, wall: peachWallMat, roof: terracottaMat, dmg: false },
  ].forEach((b) => {
    const wy = getTerrainHeight(solX + b.x, solZ + b.z, chaosUnlocked);
    if (wy < 0.3) return;
    const bldg = createVenetianBuilding({
      width: b.w,
      depth: b.d,
      stories: b.stories,
      wallMat: b.dmg ? charredMat : b.wall,
      trimMat: marbleMat,
      roofMat: b.dmg ? darkObsidianMat : b.roof,
      windowMat: b.dmg ? windowDarkMat : windowLitMat,
      tiltZ: b.dmg ? -0.08 : 0,
      damaged: b.dmg,
      hasTower: b.tower,
    });
    bldg.position.set(b.x, wy - solWorldY, b.z);
    bldg.rotation.y = b.rot;
    solGroup.add(bldg);
  });

  const solDarkRift = new THREE.Group();
  const solBanner = createOccupationBanner(darkObsidianMat, crimsonGlowMat, crimsonGlowMat, 1.25);
  solBanner.position.set(-2.2, 0.25, 1.8);
  solDarkRift.add(solBanner);
  solGroup.add(solDarkRift);
  addSmokeCluster(solDarkRift, -3.5, 2.2, -1.8, 3, 4.8, 1.2, 'solstice_harbor');
  addSmokeCluster(solDarkRift, 3.8, 2.0, 2.2, 3, 4.5, 1.1, 'solstice_harbor');
  addFireCluster(solDarkRift, 4.2, 1.6, -1.8, 0.95, 'solstice_harbor');
  addFireCluster(solDarkRift, -4.0, 1.6, -2.0, 0.9, 'solstice_harbor');
  occupiedEffects['solstice_harbor'] = [solDarkRift];

  const solSeaLocal = -solWorldY;
  const solPier = new THREE.Group();
  solPier.position.set(7.4, solSeaLocal + 0.42, -5.6);
  solPier.rotation.set(-0.04, 2.35, 0.03);
  const solDeck = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.18, 5.4), travertineMat);
  solDeck.position.set(0, 0, 2.4);
  solPier.add(solDeck);
  solGroup.add(solPier);

  [
    { x: 12.6, z: -8.8, rot: -2.2, scale: 1.15 },
    { x: 15.8, z: -4.2, rot: -1.6, scale: 0.98 },
  ].forEach((sp, idx) => {
    const ship = createSailingGalleon(
      charredMat,
      darkObsidianMat,
      blackSailMat,
      darkIronMat,
      crimsonGlowMat,
      sp.scale,
      true
    );
    ship.position.set(sp.x, solSeaLocal + 0.04, sp.z);
    ship.rotation.y = sp.rot;
    solGroup.add(ship);
    bobbingShips.push({ obj: ship, baseY: solSeaLocal + 0.04, phase: 4.3 + idx * 1.4 });
  });

  // =========================================================
  // 4. FROSTCROWN SPIRE — HIGH ALPINE STONE CITADEL ([-16, -54])
  //    Stepped Granite Curtain Walls, Steep Slate Alpine Keeps, Arched Stone Viaduct
  // =========================================================
  const frX = -16;
  const frZ = -54;
  const frostWorldY = getTerrainHeight(frX, frZ, chaosUnlocked);
  const frostGroup = new THREE.Group();
  frostGroup.position.set(frX - hubX, frostWorldY - hubY, frZ - hubZ);
  group.add(frostGroup);
  registerProxy(frX, frZ, frostWorldY, 14.5, 'frostcrown_spire');

  // Stepped Alpine Granite Citadel Foundation & Bastion Terrace
  const alpineBase = new THREE.Mesh(new THREE.CylinderGeometry(5.8, 6.6, 0.85, 8), alpineGraniteMat);
  alpineBase.position.y = 0.2;
  alpineBase.receiveShadow = true;
  frostGroup.add(alpineBase);

  // Polygonal Alpine Stone Citadel Curtain Walls with Steep Slate-Roofed Bastion Towers
  buildPolygonCityWalls({
    parent: frostGroup,
    originWorldX: frX,
    originWorldZ: frZ,
    originWorldY: frostWorldY,
    pointsWorld: [
      [frX - 5.2, frZ - 2.8],
      [frX - 1.2, frZ - 5.6],
      [frX + 4.4, frZ - 4.2],
      [frX + 5.6, frZ + 1.4],
      [frX + 2.4, frZ + 5.0],
      [frX - 3.6, frZ + 4.6],
    ],
    gateIndices: [4], // Southern Alpine Mountain Viaduct Gatehouse
    wallHeight: 2.35,
    wallThickness: 0.92,
    wallMat: alpineGraniteMat,
    trimMat: marbleMat,
    roofMat: alpineSlateRoofMat,
    gateMat: iceMat,
    chaosUnlocked,
  });

  // Central High Alpine Citadel Keep & Arcane Frost Bell-Spire
  const keepBase = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.8, 3.0), alpineGraniteMat);
  keepBase.position.set(0, 1.75, -0.6);
  keepBase.castShadow = true;
  const keepUpper = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.2, 2.3), marbleMat);
  keepUpper.position.set(0, 4.15, -0.6);
  keepUpper.castShadow = true;
  const keepRoof = new THREE.Mesh(new THREE.ConeGeometry(2.15, 2.85, 4), alpineSlateRoofMat);
  keepRoof.position.set(0, 6.6, -0.6);
  keepRoof.rotation.y = Math.PI / 4;
  keepRoof.castShadow = true;
  const keepSpireCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.68, 0), frostGlowMat);
  keepSpireCrystal.position.set(0, 8.5, -0.6);
  floatingParts.push(keepSpireCrystal);

  // Flanking Alpine Watch-Keeps with steep pitched slate roofs
  [
    { x: -2.9, z: -1.4, rot: 0.35, stories: 3 },
    { x: 2.9, z: -1.2, rot: -0.35, stories: 3 },
  ].forEach((ak) => {
    const k = createVenetianBuilding({
      width: 1.65,
      depth: 1.5,
      stories: ak.stories,
      wallMat: alpineGraniteMat,
      trimMat: marbleMat,
      roofMat: alpineSlateRoofMat,
      windowMat: frostGlowMat,
      hasTower: true,
      hasArcade: false,
      steepAlpine: true,
    });
    k.position.set(ak.x, 0.45, ak.z);
    k.rotation.y = ak.rot;
    frostGroup.add(k);
  });

  // Portal Seal Ring framed inside the Citadel Keep Arch
  const portalCore = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.2, 8, 20), frostGlowMat);
  portalCore.position.set(0, 2.4, 1.05);
  frostGroup.add(keepBase, keepUpper, keepRoof, keepSpireCrystal, portalCore);
  rotatingParts.push({ obj: portalCore, speed: 0.75 });

  // Arched Alpine Stone Viaduct descending the southern peak approach
  buildArchedAqueduct({
    parent: frostGroup,
    originWorldX: frX,
    originWorldZ: frZ,
    originWorldY: frostWorldY,
    waypointsLocal: [
      new THREE.Vector3(-0.2, 0.2, 4.8),
      new THREE.Vector3(-1.8, -4.6, 10.2),
      new THREE.Vector3(-3.8, -9.8, 16.2),
    ],
    deckYOffset: 0.45,
    twoTier: false,
    stoneMat: alpineGraniteMat,
    trimMat: marbleMat,
    waterMat: roadMat,
    chaosUnlocked,
  });

  // Glacial Crags & Frozen Meltwater Cascade feeding the southern river
  [
    [-4.8, -3.5, 0.95, 5.4],
    [4.9, -3.2, 0.9, 5.1],
    [-5.8, 1.8, 0.78, 4.2],
    [5.6, 2.1, 0.74, 4.0],
  ].forEach(([ix, iz, rad, ht]) => {
    const wy = getTerrainHeight(frX + ix, frZ + iz, chaosUnlocked);
    const spire = new THREE.Mesh(new THREE.ConeGeometry(rad, ht, 5), iceMat);
    spire.position.set(ix, wy - frostWorldY + ht * 0.42, iz);
    spire.castShadow = true;
    frostGroup.add(spire);
  });

  const waterfallCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.4, 0.2, 3.6),
    new THREE.Vector3(2.2, getTerrainHeight(frX + 2.2, frZ + 8.5, chaosUnlocked) - frostWorldY + 0.25, 8.5),
    new THREE.Vector3(4.0, getTerrainHeight(frX + 4.0, frZ + 15.0, chaosUnlocked) - frostWorldY + 0.25, 15.0),
    new THREE.Vector3(5.6, getTerrainHeight(frX + 5.6, frZ + 22.0, chaosUnlocked) - frostWorldY + 0.2, 22.0),
  ]);
  const wfGeo = new THREE.TubeGeometry(waterfallCurve, 22, 0.95, 6, false);
  wfGeo.scale(1, 0.24, 1);
  const wfMesh = new THREE.Mesh(wfGeo, frostGlowMat);
  frostGroup.add(wfMesh);

  // =========================================================
  // 5. WATER/ICE LORE LOCATION: GLASS-TIDE CATHEDRAL ([-68, -46])
  // =========================================================
  const catX = -68;
  const catZ = -46;
  const catRimY = getTerrainHeight(catX, catZ + 11, chaosUnlocked);
  const catCenterY = getTerrainHeight(catX, catZ, chaosUnlocked);
  const catGroup = new THREE.Group();
  catGroup.position.set(catX - hubX, -hubY, catZ - hubZ);
  group.add(catGroup);
  registerProxy(catX, catZ, Math.max(2.2, catRimY), 11.0, 'glass_tide_cathedral');

  const mirrorLake = new THREE.Mesh(new THREE.CircleGeometry(8.8, 24), mirrorLakeMat);
  mirrorLake.rotation.x = -Math.PI / 2;
  mirrorLake.position.y = Math.max(0.22, catCenterY + 0.55);
  mirrorLake.receiveShadow = true;
  catGroup.add(mirrorLake);

  const sunkenCath = new THREE.Group();
  sunkenCath.position.set(0, Math.max(0.15, catCenterY + 0.45), 0);
  sunkenCath.rotation.z = 0.09;
  sunkenCath.rotation.x = -0.05;

  const naveBase = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.4, 7.2), marbleMat);
  naveBase.position.y = 0.35;
  naveBase.receiveShadow = true;

  [
    [-2.0, -2.4],
    [2.0, -2.4],
    [-2.0, 0.2],
    [2.0, 0.2],
    [-2.0, 2.6],
    [2.0, 2.6],
  ].forEach(([px, pz]) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 2.8, 6), marbleMat);
    col.position.set(px, 1.85, pz);
    col.castShadow = true;
    sunkenCath.add(col);
  });

  const bellTower = new THREE.Mesh(new THREE.BoxGeometry(2.2, 4.6, 2.2), marbleMat);
  bellTower.position.set(0, 2.7, -2.0);
  bellTower.castShadow = true;
  const spireRoof = new THREE.Mesh(new THREE.ConeGeometry(1.75, 3.2, 4), iceMat);
  spireRoof.position.set(0, 6.4, -2.0);
  spireRoof.rotation.y = Math.PI / 4;
  spireRoof.castShadow = true;

  const chimeOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), frostGlowMat);
  chimeOrb.position.set(0, 8.5, -2.0);
  floatingParts.push(chimeOrb);

  const roseRing = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.14, 6, 16), frostGlowMat);
  roseRing.position.set(0, 3.1, -0.8);

  sunkenCath.add(naveBase, bellTower, spireRoof, chimeOrb, roseRing);
  catGroup.add(sunkenCath);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.4;
    const sx = Math.cos(a) * 9.8;
    const sz = Math.sin(a) * 9.8;
    const sy = getTerrainHeight(catX + sx, catZ + sz, chaosUnlocked);
    const shard = new THREE.Mesh(new THREE.ConeGeometry(0.65, 2.8 + (i % 2) * 1.1, 5), iceMat);
    shard.position.set(sx, sy + 1.15, sz);
    shard.rotation.z = -Math.cos(a) * 0.25;
    shard.rotation.x = Math.sin(a) * 0.25;
    catGroup.add(shard);
  }
  // Frost-rimmed eaves & hanging icicles on Glass-Tide Cathedral & Frostcrown Spire
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const ic = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.85, 4), frostGlowMat);
    ic.rotation.x = Math.PI;
    ic.position.set(Math.cos(angle) * 1.55, 4.9, -2.0 + Math.sin(angle) * 1.55);
    sunkenCath.add(ic);
  }
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const spireIc = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.95, 4), iceMat);
    spireIc.rotation.x = Math.PI;
    spireIc.position.set(Math.cos(angle) * 1.9, 5.2, -0.6 + Math.sin(angle) * 1.9);
    frostGroup.add(spireIc);
  }

  // =========================================================
  // 6. 8 WALLED ITALIAN-VENETIAN TO ALPINE MINOR TOWNS
  // =========================================================
  const attachTownOccupation = (
    townGroup: THREE.Group,
    id: string,
    wx: number,
    wz: number,
    wy: number,
    isAlpine = false
  ) => {
    const occG = new THREE.Group();
    const banner = createOccupationBanner(darkObsidianMat, crimsonGlowMat, crimsonGlowMat, 0.95);
    banner.position.set(-1.35, 0.15, 1.35);
    const debris = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45, 0), charredMat);
    debris.position.set(1.2, 0.25, -1.1);
    occG.add(banner, debris);
    addSmokeCluster(occG, 0.4, 1.5, -0.3, 2, 3.4, 0.95, id);
    addFireCluster(occG, 0.8, 0.9, -0.8, 0.72, id);
    townGroup.add(occG);
    occupiedEffects[id] = [occG];

    buildPolygonCityWalls({
      parent: townGroup,
      originWorldX: wx,
      originWorldZ: wz,
      originWorldY: wy,
      pointsWorld: [
        [wx - 4.0, wz - 2.2],
        [wx + 0.5, wz - 4.2],
        [wx + 4.1, wz - 1.6],
        [wx + 3.4, wz + 3.2],
        [wx - 2.6, wz + 3.6],
      ],
      gateIndices: [4],
      wallHeight: 1.3,
      wallThickness: 0.58,
      wallMat: isAlpine ? alpineGraniteMat : travertineMat,
      trimMat: marbleMat,
      roofMat: isAlpine ? alpineSlateRoofMat : terracottaMat,
      gateMat: goldTrimMat,
      chaosUnlocked,
    });
  };

  // 6a. Mistwatch (Western Cape Venetian Lighthouse Town at [-96, 42])
  {
    const x = -96;
    const z = 42;
    const wy = getTerrainHeight(x, z, chaosUnlocked);
    const g = new THREE.Group();
    g.position.set(x - hubX, Math.max(seaLevelLocal + 0.4, wy - hubY), z - hubZ);
    const lhBase = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.35, 1.5, 8), travertineMat);
    lhBase.position.y = 0.7;
    const lhShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.9, 3.6, 8), marbleMat);
    lhShaft.position.y = 3.1;
    lhShaft.castShadow = true;
    const lhBeacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.48, 0), crimsonGlowMat);
    lhBeacon.position.y = 5.3;
    const h1 = createVenetianBuilding({
      width: 1.6,
      depth: 1.35,
      stories: 2,
      wallMat: ochreWallMat,
      trimMat: marbleMat,
      roofMat: terracottaMat,
      windowMat: windowDarkMat,
      damaged: true,
    });
    h1.position.set(1.8, 0, 0.6);
    g.add(lhBase, lhShaft, lhBeacon, h1);
    attachTownOccupation(g, 'mistwatch', x, z, wy);
    group.add(g);
    rotatingParts.push({ obj: lhBeacon, speed: 1.5 });
    registerProxy(x, z, wy, 5.4, 'mistwatch');
  }

  // 6b. Tidehollow (NW Alpine Fjord Town at [-114, -44])
  {
    const x = -114;
    const z = -44;
    const wy = getTerrainHeight(x, z, chaosUnlocked);
    const g = new THREE.Group();
    g.position.set(x - hubX, wy - hubY, z - hubZ);
    const b1 = createVenetianBuilding({
      width: 1.55,
      depth: 1.35,
      stories: 3,
      wallMat: alpineGraniteMat,
      trimMat: marbleMat,
      roofMat: alpineSlateRoofMat,
      windowMat: windowDarkMat,
      hasTower: true,
      steepAlpine: true,
    });
    b1.position.set(-1.1, 0, -0.5);
    const b2 = createVenetianBuilding({
      width: 1.4,
      depth: 1.2,
      stories: 2,
      wallMat: charredMat,
      trimMat: seaStoneMat,
      roofMat: darkObsidianMat,
      windowMat: windowDarkMat,
      damaged: true,
      steepAlpine: true,
    });
    b2.position.set(1.4, 0, 0.6);
    b2.rotation.y = -0.5;
    const dock = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.14, 3.0), timberMat);
    dock.position.set(-2.4, -wy + 0.36, 1.6);
    dock.rotation.set(0.05, -0.8, 0.05);
    // Frost-rimmed roof trim & glacial shards around Tidehollow fjord
    const frostCap = new THREE.Mesh(new THREE.ConeGeometry(1.15, 0.75, 4), iceMat);
    frostCap.position.set(-1.1, 3.4, -0.5);
    frostCap.rotation.y = Math.PI / 4;
    const fjordCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), frostGlowMat);
    fjordCrystal.position.set(2.8, 0.7, -1.6);
    g.add(b1, b2, dock, frostCap, fjordCrystal);
    attachTownOccupation(g, 'tidehollow', x, z, wy, true);
    group.add(g);
    registerProxy(x, z, wy, 5.4, 'tidehollow');
  }

  // 6c. Frostveil Outpost (High Alpine Stone Garrison at [-26, -24])
  {
    const x = -26;
    const z = -24;
    const wy = getTerrainHeight(x, z, chaosUnlocked);
    const g = new THREE.Group();
    g.position.set(x - hubX, wy - hubY, z - hubZ);
    const lodge = createVenetianBuilding({
      width: 1.95,
      depth: 1.55,
      stories: 3,
      wallMat: alpineGraniteMat,
      trimMat: marbleMat,
      roofMat: alpineSlateRoofMat,
      windowMat: windowDarkMat,
      hasTower: true,
      steepAlpine: true,
    });
    lodge.position.set(0, 0, -0.4);
    const h2 = createVenetianBuilding({
      width: 1.4,
      depth: 1.2,
      stories: 2,
      wallMat: charredMat,
      trimMat: alpineGraniteMat,
      roofMat: darkObsidianMat,
      windowMat: windowDarkMat,
      damaged: true,
      steepAlpine: true,
    });
    h2.position.set(-1.8, 0, 0.9);
    const lodgeFrostRim = new THREE.Mesh(new THREE.ConeGeometry(1.3, 0.85, 4), iceMat);
    lodgeFrostRim.position.set(0, 3.85, -0.4);
    lodgeFrostRim.rotation.y = Math.PI / 4;
    const frostCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.52, 0), frostGlowMat);
    frostCrystal.position.set(2.3, 0.75, 0.7);
    g.add(lodge, h2, lodgeFrostRim, frostCrystal);
    attachTownOccupation(g, 'frostveil_outpost', x, z, wy, true);
    group.add(g);
    registerProxy(x, z, wy, 5.4, 'frostveil_outpost');
  }

  // 6d. Reedford (Central River Bridgehead at [-14, 18])
  {
    const x = -14;
    const z = 18;
    const wy = getTerrainHeight(x, z, chaosUnlocked);
    const g = new THREE.Group();
    g.position.set(x - hubX, wy - hubY, z - hubZ);
    const mill = createVenetianBuilding({
      width: 1.75,
      depth: 1.45,
      stories: 3,
      wallMat: ochreWallMat,
      trimMat: marbleMat,
      roofMat: terracottaMat,
      windowMat: windowDarkMat,
      hasTower: true,
    });
    const waterWheel = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.14, 5, 10), timberMat);
    waterWheel.position.set(1.12, 0.85, 0);
    waterWheel.rotation.y = Math.PI / 2;
    const cot = createVenetianBuilding({
      width: 1.35,
      depth: 1.2,
      stories: 2,
      wallMat: peachWallMat,
      trimMat: marbleMat,
      roofMat: terracottaMat,
      windowMat: windowDarkMat,
      damaged: true,
    });
    cot.position.set(-1.9, 0, 1.0);
    g.add(mill, waterWheel, cot);
    attachTownOccupation(g, 'reedford', x, z, wy);
    group.add(g);
    rotatingParts.push({ obj: waterWheel, speed: 1.1 });
    registerProxy(x, z, wy, 5.4, 'reedford');
  }

  // 6e. Lumenbrook (East-Central Caravan Granary Guild Town at [24, 6])
  {
    const x = 24;
    const z = 6;
    const wy = getTerrainHeight(x, z, chaosUnlocked);
    const g = new THREE.Group();
    g.position.set(x - hubX, wy - hubY, z - hubZ);
    const hall = createVenetianBuilding({
      width: 2.0,
      depth: 1.6,
      stories: 3,
      wallMat: marbleMat,
      trimMat: travertineMat,
      roofMat: terracottaMat,
      windowMat: windowDarkMat,
      hasTower: true,
    });
    const barn = createStoneWarehouse({
      length: 1.7,
      width: 1.25,
      wallMat: ochreWallMat,
      trimMat: marbleMat,
      roofMat: terracottaMat,
      darkMat: windowDarkMat,
      crateMat: timberMat,
    });
    barn.position.set(1.85, 0, 0.7);
    g.add(hall, barn);
    attachTownOccupation(g, 'lumenbrook', x, z, wy);
    group.add(g);
    registerProxy(x, z, wy, 5.4, 'lumenbrook');
  }

  // 6f. Shellcove (Southern Pearl Spit at [-48, 76])
  {
    const x = -48;
    const z = 76;
    const wy = getTerrainHeight(x, z, chaosUnlocked);
    const g = new THREE.Group();
    g.position.set(x - hubX, wy - hubY, z - hubZ);
    const b1 = createVenetianBuilding({
      width: 1.45,
      depth: 1.2,
      stories: 2,
      wallMat: marbleMat,
      trimMat: travertineMat,
      roofMat: terracottaMat,
      windowMat: windowDarkMat,
    });
    b1.position.set(-1.1, 0, -0.5);
    const b2 = createVenetianBuilding({
      width: 1.35,
      depth: 1.15,
      stories: 2,
      wallMat: peachWallMat,
      trimMat: marbleMat,
      roofMat: darkObsidianMat,
      windowMat: windowDarkMat,
      damaged: true,
    });
    b2.position.set(1.3, 0, 0.4);
    const jetty = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.14, 3.0), travertineMat);
    jetty.position.set(0.2, -wy + 0.35, 2.4);
    g.add(b1, b2, jetty);
    attachTownOccupation(g, 'shellcove', x, z, wy);
    group.add(g);
    registerProxy(x, z, wy, 5.2, 'shellcove');
  }

  // 6g. Saltwind Reach (Eastern Salt-Terrace & Maritime Shipyard at [82, -6])
  {
    const x = 82;
    const z = -6;
    const wy = getTerrainHeight(x, z, chaosUnlocked);
    const g = new THREE.Group();
    g.position.set(x - hubX, wy - hubY, z - hubZ);
    const b1 = createVenetianBuilding({
      width: 1.65,
      depth: 1.35,
      stories: 3,
      wallMat: ochreWallMat,
      trimMat: marbleMat,
      roofMat: terracottaMat,
      windowMat: windowDarkMat,
      hasTower: true,
    });
    b1.position.set(-1.3, 0, -0.5);
    const b2 = createVenetianBuilding({
      width: 1.5,
      depth: 1.25,
      stories: 2,
      wallMat: charredMat,
      trimMat: seaStoneMat,
      roofMat: darkObsidianMat,
      windowMat: windowDarkMat,
      damaged: true,
    });
    b2.position.set(1.4, 0, -0.8);
    g.add(b1, b2);
    attachTownOccupation(g, 'saltwind_reach', x, z, wy);
    group.add(g);
    registerProxy(x, z, wy, 5.4, 'saltwind_reach');
  }

  // 6h. Amberfin Pier (Southeastern Venetian Customs House & Stone Quay at [46, 38])
  {
    const x = 46;
    const z = 38;
    const wy = getTerrainHeight(x, z, chaosUnlocked);
    const g = new THREE.Group();
    g.position.set(x - hubX, wy - hubY, z - hubZ);
    const gatehouse = createVenetianBuilding({
      width: 1.75,
      depth: 1.45,
      stories: 3,
      wallMat: marbleMat,
      trimMat: travertineMat,
      roofMat: terracottaMat,
      windowMat: windowDarkMat,
      hasTower: true,
    });
    gatehouse.position.set(-0.4, 0, -0.3);
    const pier = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.18, 4.2), travertineMat);
    pier.position.set(1.6, -wy + 0.36, 2.2);
    pier.rotation.set(0.05, 0.55, 0.05);
    const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), crimsonGlowMat);
    beacon.position.set(2.5, -wy + 0.85, 3.6);
    g.add(gatehouse, pier, beacon);
    attachTownOccupation(g, 'amberfin_pier', x, z, wy);
    group.add(g);
    registerProxy(x, z, wy, 5.4, 'amberfin_pier');
  }

  // =========================================================
  // 7. 4 ENEMY DARKNESS OUTPOSTS / CAMPS
  // =========================================================
  const outpostSpecs: Array<{ id: string; x: number; z: number; scale: number }> = [
    { id: 'outpost_ashen_fang', x: -34, z: 16, scale: 0.95 },
    { id: 'outpost_dreadreef', x: -84, z: -10, scale: 1.0 },
    { id: 'outpost_rimeblight', x: 12, z: -38, scale: 1.1 },
    { id: 'outpost_gloomwake', x: 38, z: 12, scale: 1.15 },
  ];

  outpostSpecs.forEach((op, idx) => {
    const oy = getTerrainHeight(op.x, op.z, chaosUnlocked);
    const og = new THREE.Group();
    og.position.set(op.x - hubX, oy - hubY, op.z - hubZ);
    og.scale.setScalar(op.scale);

    const pad = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.9, 0.32, 6), darkObsidianMat);
    pad.position.y = 0.12;
    pad.receiveShadow = true;
    og.add(pad);

    const towerBase = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.15, 3.0, 6), darkObsidianMat);
    towerBase.position.set(0, 1.55, -0.6);
    towerBase.castShadow = true;
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 0.9, 0.45, 6), darkIronMat);
    crown.position.set(0, 3.1, -0.6);
    const darkCrystal = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.62, 0),
      new THREE.MeshStandardMaterial({
        color: 0xc026d3,
        emissive: 0x9333ea,
        emissiveIntensity: 1.35,
        roughness: 0.25,
      })
    );
    darkCrystal.position.set(0, 4.15, -0.6);
    og.add(towerBase, crown, darkCrystal);
    outpostBeacons[op.id] = darkCrystal;
    floatingParts.push(darkCrystal);

    [
      { x: -1.7, z: 0.8, rot: 0.5 },
      { x: 1.8, z: 0.7, rot: -0.6 },
    ].forEach((wt) => {
      const tent = new THREE.Mesh(new THREE.ConeGeometry(1.05, 1.45, 4), darkBannerMat);
      tent.position.set(wt.x, 0.75, wt.z);
      tent.rotation.y = wt.rot;
      tent.castShadow = true;
      og.add(tent);
    });

    for (let p = 0; p < 8; p++) {
      const ang = (p / 8) * Math.PI * 2 + idx * 0.4;
      if (Math.abs(ang - Math.PI * 0.5) < 0.45) continue;
      const sx = Math.cos(ang) * 3.1;
      const sz = Math.sin(ang) * 3.1;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.65, 4), darkObsidianMat);
      spike.position.set(sx, 0.8, sz);
      spike.rotation.z = -Math.cos(ang) * 0.22;
      spike.rotation.x = Math.sin(ang) * 0.22;
      spike.castShadow = true;
      og.add(spike);
    }

    const smokeHolder = new THREE.Group();
    addSmokeCluster(smokeHolder, 0.2, 2.5, -0.6, 2, 3.5, 0.9, op.id);
    og.add(smokeHolder);
    occupiedEffects[op.id] = [smokeHolder];

    group.add(og);
    registerProxy(op.x, op.z, oy, 6.0, op.id);
  });

  // =========================================================
  // 7d. TWO FACTION HEADQUARTERS / MEGACAMPS
  // =========================================================
  // 1) Redhand Fortress (Bandit HQ at [10, 40])
  {
    const rx = 10;
    const rz = 40;
    const ry = getTerrainHeight(rx, rz, chaosUnlocked);
    const rg = new THREE.Group();
    rg.position.set(rx - hubX, ry - hubY, rz - hubZ);

    const foundation = new THREE.Mesh(
      new THREE.CylinderGeometry(4.4, 5.0, 0.45, 8),
      seaStoneMat
    );
    foundation.position.y = 0.16;
    foundation.receiveShadow = true;
    rg.add(foundation);

    // Timber & iron cliffside stockade walls + corner palisade spikes
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      if (Math.abs(ang - Math.PI * 0.5) < 0.42) continue;
      const wx = Math.cos(ang) * 3.85;
      const wz = Math.sin(ang) * 3.85;
      const wall = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.55, 0.42), timberMat);
      wall.position.set(wx, 0.92, wz);
      wall.rotation.y = -ang + Math.PI / 2;
      wall.castShadow = true;
      wall.receiveShadow = true;
      const ironBand = new THREE.Mesh(new THREE.BoxGeometry(2.66, 0.18, 0.48), darkIronMat);
      ironBand.position.set(wx, 1.25, wz);
      ironBand.rotation.y = -ang + Math.PI / 2;
      rg.add(wall, ironBand);
    }

    // Dual bandit watchtowers + crimson peaked roofs
    [
      [-2.5, -2.0],
      [2.6, -1.8],
    ].forEach(([tx, tz]) => {
      const tower = new THREE.Mesh(new THREE.BoxGeometry(1.35, 3.2, 1.35), timberMat);
      tower.position.set(tx, 1.75, tz);
      tower.castShadow = true;
      const cap = new THREE.Mesh(new THREE.ConeGeometry(1.18, 1.25, 4), crimsonSailMat);
      cap.position.set(tx, 3.9, tz);
      cap.rotation.y = Math.PI / 4;
      cap.castShadow = true;
      rg.add(tower, cap);
    });

    // Central Warchief Keep & burning beacon
    const keep = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.5, 2.2), charredMat);
    keep.position.set(0, 1.45, -0.4);
    keep.castShadow = true;
    const keepRoof = new THREE.Mesh(new THREE.ConeGeometry(2.0, 1.4, 4), crimsonSailMat);
    keepRoof.position.set(0, 3.35, -0.4);
    keepRoof.rotation.y = Math.PI / 4;
    keepRoof.castShadow = true;
    const banditBeacon = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.65, 0),
      new THREE.MeshStandardMaterial({
        color: 0xf97316,
        emissive: 0xdc2626,
        emissiveIntensity: 1.45,
        roughness: 0.25,
      })
    );
    banditBeacon.position.set(0, 4.6, -0.4);
    rg.add(keep, keepRoof, banditBeacon);
    outpostBeacons['megacamp_redhand'] = banditBeacon;
    floatingParts.push(banditBeacon);

    // War banners & siege supply wagons
    const bannerL = createOccupationBanner(timberMat, crimsonSailMat, flameGlowMat, 1.15);
    bannerL.position.set(-1.5, 0.2, 2.9);
    const bannerR = createOccupationBanner(timberMat, crimsonSailMat, flameGlowMat, 1.15);
    bannerR.position.set(1.5, 0.2, 2.9);
    const wagonBody = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.72, 1.85), timberMat);
    wagonBody.position.set(-2.3, 0.68, 1.5);
    wagonBody.rotation.y = 0.45;
    wagonBody.castShadow = true;
    rg.add(bannerL, bannerR, wagonBody);

    const redSmoke = new THREE.Group();
    addSmokeCluster(redSmoke, 0, 2.8, -0.4, 3, 4.0, 1.15, 'megacamp_redhand');
    rg.add(redSmoke);
    occupiedEffects['megacamp_redhand'] = [redSmoke];

    group.add(rg);
    registerProxy(rx, rz, ry, 6.2, 'megacamp_redhand');
  }

  // 2) Obsidian Eclipse Citadel (Darkness HQ at [-44, -44])
  {
    const ex = -44;
    const ez = -44;
    const ey = getTerrainHeight(ex, ez, chaosUnlocked);
    const eg = new THREE.Group();
    eg.position.set(ex - hubX, ey - hubY, ez - hubZ);

    const plinthLower = new THREE.Mesh(
      new THREE.CylinderGeometry(4.8, 5.4, 0.5, 6),
      darkObsidianMat
    );
    plinthLower.position.y = 0.2;
    plinthLower.receiveShadow = true;
    const plinthUpper = new THREE.Mesh(
      new THREE.CylinderGeometry(3.4, 4.0, 0.55, 6),
      darkIronMat
    );
    plinthUpper.position.y = 0.68;
    eg.add(plinthLower, plinthUpper);

    // Central Abyssal Spire
    const citadelTower = new THREE.Mesh(
      new THREE.CylinderGeometry(1.05, 1.65, 4.6, 6),
      darkObsidianMat
    );
    citadelTower.position.set(0, 3.05, -0.35);
    citadelTower.castShadow = true;
    const spireCrown = new THREE.Mesh(
      new THREE.CylinderGeometry(1.45, 1.1, 0.55, 6),
      darkIronMat
    );
    spireCrown.position.set(0, 5.45, -0.35);
    const eclipseCore = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.85, 0),
      new THREE.MeshStandardMaterial({
        color: 0xe879f9,
        emissive: 0xa21caf,
        emissiveIntensity: 1.55,
        roughness: 0.2,
      })
    );
    eclipseCore.position.set(0, 6.65, -0.35);
    eg.add(citadelTower, spireCrown, eclipseCore);
    outpostBeacons['megacamp_eclipse'] = eclipseCore;
    floatingParts.push(eclipseCore);

    // 4 Corner Monolith Bastions + Crimson Braziers
    for (let k = 0; k < 4; k++) {
      const ang = (k / 4) * Math.PI * 2 + Math.PI * 0.25;
      const bx = Math.cos(ang) * 3.45;
      const bz = Math.sin(ang) * 3.45;
      const monolith = new THREE.Mesh(new THREE.ConeGeometry(0.62, 3.3, 4), darkObsidianMat);
      monolith.position.set(bx, 1.85, bz);
      monolith.rotation.z = -Math.cos(ang) * 0.14;
      monolith.rotation.x = Math.sin(ang) * 0.14;
      monolith.castShadow = true;
      const brazier = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), crimsonGlowMat);
      brazier.position.set(bx * 0.72, 1.35, bz * 0.72);
      eg.add(monolith, brazier);
    }

    const eclipseSmoke = new THREE.Group();
    addSmokeCluster(eclipseSmoke, 0, 3.4, -0.35, 3, 4.6, 1.25, 'megacamp_eclipse');
    eg.add(eclipseSmoke);
    occupiedEffects['megacamp_eclipse'] = [eclipseSmoke];

    group.add(eg);
    registerProxy(ex, ez, ey, 6.5, 'megacamp_eclipse');
  }

  // =========================================================
  // 7b. CHAOS & FIGHTING: ENEMY ARMADA, SIEGE BATTERIES & ANIMATED VOLLEYS
  // =========================================================
  const battleGroup = new THREE.Group();
  group.add(battleGroup);

  const enemyFleetSpecs: Array<{ x: number; z: number; rot: number; scale: number }> = [
    { x: -91, z: 79, rot: 0.55, scale: 1.25 },
    { x: -83, z: 87, rot: 0.35, scale: 1.38 },
    { x: -72, z: 90, rot: 0.15, scale: 1.28 },
    { x: -61, z: 89, rot: -0.25, scale: 1.22 },
    { x: -53, z: 84, rot: -0.55, scale: 1.15 },
  ];
  enemyFleetSpecs.forEach((es, idx) => {
    const ship = createSailingGalleon(
      charredMat,
      darkObsidianMat,
      blackSailMat,
      crimsonSailMat,
      crimsonGlowMat,
      es.scale,
      true
    );
    const baseY = seaLevelLocal + 0.05;
    ship.position.set(es.x - hubX, baseY, es.z - hubZ);
    ship.rotation.y = es.rot;
    battleGroup.add(ship);
    bobbingShips.push({ obj: ship, baseY, phase: idx * 1.5 + 0.4 });
  });

  [
    { x: -43, z: 33, rot: -2.2 },
    { x: -74, z: 34, rot: 2.3 },
    { x: -39, z: 54, rot: -1.7 },
  ].forEach((sb) => {
    const sy = getTerrainHeight(sb.x, sb.z, chaosUnlocked);
    const sg = new THREE.Group();
    sg.position.set(sb.x - hubX, Math.max(0.35, sy) - hubY, sb.z - hubZ);
    sg.rotation.y = sb.rot;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.75, 2.0), darkObsidianMat);
    frame.position.y = 0.4;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.2, 0.28), darkIronMat);
    arm.position.set(0, 1.35, 0.15);
    arm.rotation.x = 0.42;
    const brazier = new THREE.Mesh(new THREE.OctahedronGeometry(0.35, 0), flameGlowMat);
    brazier.position.set(0.95, 0.65, 0.75);
    sg.add(frame, arm, brazier);
    battleGroup.add(sg);
  });

  addSmokeCluster(
    battleGroup,
    -75 - hubX,
    seaLevelLocal + 1.2,
    78 - hubZ,
    3,
    5.2,
    1.35,
    undefined,
    true
  );
  addSmokeCluster(
    battleGroup,
    -63 - hubX,
    seaLevelLocal + 1.2,
    81 - hubZ,
    3,
    4.8,
    1.25,
    undefined,
    true
  );
  addSmokeCluster(battleGroup, -44 - hubX, 1.4, 38 - hubZ, 2, 4.2, 1.1, undefined, true);

  interface VolleyArc {
    proj: THREE.Mesh;
    burst: THREE.Mesh;
    sx: number;
    sy: number;
    sz: number;
    ex: number;
    ey: number;
    ez: number;
    arcH: number;
    speed: number;
    phase: number;
  }

  const volleyPairs: Array<{
    from: [number, number];
    to: [number, number];
    allied: boolean;
    sea?: boolean;
    arcH: number;
    speed: number;
  }> = [
    { from: [-69, 74], to: [-83, 87], allied: true, sea: true, arcH: 5.5, speed: 0.44 },
    { from: [-78, 70], to: [-91, 79], allied: true, sea: true, arcH: 5.0, speed: 0.48 },
    { from: [-62, 76], to: [-61, 89], allied: true, sea: true, arcH: 4.8, speed: 0.42 },
    { from: [-74.5, 56.8], to: [-83, 75], allied: true, sea: true, arcH: 6.2, speed: 0.39 },
    { from: [-56, 71], to: [-53, 84], allied: true, sea: true, arcH: 4.6, speed: 0.46 },
    { from: [-83, 87], to: [-73, 78], allied: false, sea: true, arcH: 5.2, speed: 0.45 },
    { from: [-91, 79], to: [-78, 70], allied: false, sea: true, arcH: 4.9, speed: 0.43 },
    { from: [-72, 90], to: [-64, 82], allied: false, sea: true, arcH: 5.4, speed: 0.41 },
    { from: [-61, 89], to: [-56, 71], allied: false, sea: true, arcH: 5.8, speed: 0.4 },
    { from: [-43, 33], to: [-51, 41], allied: false, arcH: 6.8, speed: 0.34 },
    { from: [-74, 34], to: [-63, 42], allied: false, arcH: 6.4, speed: 0.37 },
    { from: [-39, 54], to: [-49, 51], allied: false, arcH: 6.2, speed: 0.35 },
    { from: [-53, 38], to: [-43, 33], allied: true, arcH: 6.4, speed: 0.36 },
    { from: [-64, 41], to: [-74, 34], allied: true, arcH: 6.0, speed: 0.38 },
  ];

  const projGeo = new THREE.SphereGeometry(0.32, 6, 6);
  const burstGeo = new THREE.SphereGeometry(0.95, 8, 6);
  const alliedShotMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const enemyShotMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });

  const volleyArcs: VolleyArc[] = volleyPairs.map((vp, idx) => {
    const syRaw = vp.sea
      ? 1.2
      : Math.max(1.2, getTerrainHeight(vp.from[0], vp.from[1], chaosUnlocked) + 1.2);
    const eyRaw = vp.sea
      ? 0.5
      : Math.max(1.0, getTerrainHeight(vp.to[0], vp.to[1], chaosUnlocked) + 1.0);
    const proj = new THREE.Mesh(projGeo, vp.allied ? alliedShotMat : enemyShotMat);
    const burst = new THREE.Mesh(
      burstGeo,
      new THREE.MeshBasicMaterial({
        color: vp.allied ? 0x38bdf8 : 0xf97316,
        transparent: true,
        opacity: 0.85,
      })
    );
    battleGroup.add(proj, burst);
    return {
      proj,
      burst,
      sx: vp.from[0] - hubX,
      sy: syRaw - hubY,
      sz: vp.from[1] - hubZ,
      ex: vp.to[0] - hubX,
      ey: eyRaw - hubY,
      ez: vp.to[1] - hubZ,
      arcH: vp.arcH,
      speed: vp.speed,
      phase: (idx * 0.27) % 1,
    };
  });

  // =========================================================
  // 7c. ANIMATED ROAMING DARKNESS PATROLS & SIEGE FORCES
  // =========================================================
  const patrolSpecs: Array<{
    cx: number;
    cz: number;
    r: number;
    phase: number;
    speed: number;
    kind: 'raider' | 'brute' | 'wraith';
    nodeId?: string;
  }> = [
    { cx: -58, cz: 48, r: 17.5, phase: 0.2, speed: 0.34, kind: 'raider' },
    { cx: -58, cz: 48, r: 18.8, phase: 1.9, speed: -0.28, kind: 'brute' },
    { cx: -58, cz: 48, r: 19.6, phase: 3.6, speed: 0.26, kind: 'wraith' },
    { cx: -58, cz: 48, r: 18.2, phase: 5.0, speed: -0.31, kind: 'raider' },
    { cx: -106, cz: -16, r: 9.8, phase: 0.5, speed: 0.42, kind: 'raider', nodeId: 'reef_trade_city' },
    { cx: -106, cz: -16, r: 11.2, phase: 2.6, speed: -0.34, kind: 'brute', nodeId: 'reef_trade_city' },
    { cx: -106, cz: -16, r: 6.8, phase: 4.1, speed: 0.55, kind: 'wraith', nodeId: 'reef_trade_city' },
    { cx: 64, cz: -26, r: 10.2, phase: 0.8, speed: 0.4, kind: 'brute', nodeId: 'solstice_harbor' },
    { cx: 64, cz: -26, r: 11.5, phase: 3.1, speed: -0.36, kind: 'raider', nodeId: 'solstice_harbor' },
    { cx: 64, cz: -26, r: 7.0, phase: 5.2, speed: 0.5, kind: 'wraith', nodeId: 'solstice_harbor' },
    { cx: -14, cz: 18, r: 5.8, phase: 1.0, speed: 0.48, kind: 'brute', nodeId: 'reedford' },
    { cx: 24, cz: 6, r: 5.8, phase: 2.4, speed: -0.44, kind: 'raider', nodeId: 'lumenbrook' },
    { cx: -26, cz: -24, r: 5.6, phase: 3.8, speed: 0.46, kind: 'wraith', nodeId: 'frostveil_outpost' },
    { cx: -96, cz: 42, r: 5.5, phase: 0.4, speed: -0.45, kind: 'raider', nodeId: 'mistwatch' },
    { cx: -34, cz: 16, r: 5.6, phase: 1.4, speed: 0.52, kind: 'raider', nodeId: 'outpost_ashen_fang' },
    { cx: 38, cz: 12, r: 5.8, phase: 4.5, speed: -0.46, kind: 'brute', nodeId: 'outpost_gloomwake' },
  ];

  patrolSpecs.forEach((ps) => {
    const unit = createDarknessPatrolUnit(ps.kind);
    const px = ps.cx + Math.cos(ps.phase) * ps.r;
    const pz = ps.cz + Math.sin(ps.phase) * ps.r;
    const py = getTerrainHeight(px, pz, chaosUnlocked);
    unit.position.set(px - hubX, Math.max(0.25, py) - hubY + 0.1, pz - hubZ);
    group.add(unit);
    patrolAgents.push({
      obj: unit,
      centerX: ps.cx,
      centerZ: ps.cz,
      radius: ps.r,
      phase: ps.phase,
      speed: ps.speed,
      nodeId: ps.nodeId,
    });
  });

  // =========================================================
  // 8. HIDDEN OFFSHORE SMUGGLER'S COVE ISLAND ([-124, 62])
  // =========================================================
  const smX = -124;
  const smZ = 62;
  const smugWorldY = getTerrainHeight(smX, smZ, chaosUnlocked);
  const smugGroup = new THREE.Group();
  smugGroup.position.set(smX - hubX, smugWorldY - hubY, smZ - hubZ);
  group.add(smugGroup);
  registerProxy(smX, smZ, smugWorldY, 6.5, 'smugglers_cove');

  const smugTent = new THREE.Mesh(new THREE.ConeGeometry(1.35, 1.65, 4), coralPinkMat);
  smugTent.position.set(-0.6, 0.85, -0.4);
  smugTent.rotation.y = 0.5;
  const smugCrates = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.75, 0.9), timberMat);
  smugCrates.position.set(1.2, 0.4, 0.5);
  const smugLantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), warmLanternMat);
  smugLantern.position.set(1.2, 1.1, 0.5);
  const smugDock = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.16, 3.6), timberMat);
  smugDock.position.set(1.8, -smugWorldY + 0.38, 2.4);
  smugGroup.add(smugTent, smugCrates, smugLantern, smugDock);

  const corsairShip = createSailingGalleon(
    timberMat,
    seaStoneMat,
    blackSailMat,
    goldTrimMat,
    coralPinkMat,
    0.92
  );
  corsairShip.position.set(4.5, -smugWorldY + 0.04, 4.5);
  corsairShip.rotation.y = 0.8;
  smugGroup.add(corsairShip);
  bobbingShips.push({ obj: corsairShip, baseY: -smugWorldY + 0.04, phase: 1.7 });

  // =========================================================
  // 9. 3 ANCIENT TIDE SHRINES (MARBLE OBELISKS)
  // =========================================================
  [
    { id: 'tide_shrine_north', x: -42, z: -16 },
    { id: 'tide_shrine_west', x: -84, z: 14 },
    { id: 'tide_shrine_east', x: 44, z: -8 },
  ].forEach((sc) => {
    const sy = getTerrainHeight(sc.x, sc.z, chaosUnlocked);
    const sg = new THREE.Group();
    sg.position.set(sc.x - hubX, sy - hubY, sc.z - hubZ);
    const dais = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.65, 0.35, 6), travertineMat);
    dais.position.y = 0.15;
    const obelisk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.48, 2.2, 4), marbleMat);
    obelisk.position.y = 1.3;
    obelisk.castShadow = true;
    const orb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.4, 0),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.9,
        roughness: 0.25,
      })
    );
    orb.position.y = 2.85;
    sg.add(dais, obelisk, orb);
    group.add(sg);
    floatingParts.push(orb);
    shrineBeacons[sc.id] = orb;
    registerProxy(sc.x, sc.z, sy, 4.6, sc.id);
  });

  // =========================================================
  // 10. 3 SUNKEN SHIPWRECKS (SALVAGEABLE IN BAYS)
  // =========================================================
  [
    { id: 'wreck_galleon', x: -88, z: 62, rot: 0.4 },
    { id: 'wreck_schooner', x: 84, z: 24, rot: -0.7 },
    { id: 'wreck_barge', x: -126, z: 6, rot: 1.1 },
  ].forEach((wc, idx) => {
    const wg = new THREE.Group();
    wg.position.set(wc.x - hubX, seaLevelLocal + 0.05, wc.z - hubZ);
    wg.rotation.y = wc.rot;
    const brokenHull = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.65, 2.6), timberMat);
    brokenHull.rotation.z = 0.42;
    brokenHull.rotation.x = -0.25;
    const snappedMast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 2.0, 5), timberMat);
    snappedMast.position.set(0.2, 0.7, 0.2);
    snappedMast.rotation.z = -0.45;
    const buoy = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), warmLanternMat);
    buoy.position.set(-0.6, 1.35, 0.5);
    wg.add(brokenHull, snappedMast, buoy);
    group.add(wg);
    bobbingShips.push({ obj: wg, baseY: seaLevelLocal + 0.05, phase: idx * 1.9 + 0.7 });
    registerProxy(wc.x, wc.z, 0.5, 4.8, wc.id);
  });

  // =========================================================
  // 11. PELAGOS SPUR ROADS & ARCHED GOLDEN HORN / ALPINE BRIDGES
  // =========================================================
  buildCoastalTradeRoad(
    group,
    hubX,
    hubZ,
    hubY,
    [
      [-58, 48],
      [-70, 44],
      [-80, 41],
      [-96, 42],
    ],
    roadMat,
    travertineMat,
    warmLanternMat,
    timberMat,
    chaosUnlocked
  );
  buildCoastalTradeRoad(
    group,
    hubX,
    hubZ,
    hubY,
    [
      [-58, 48],
      [-53, 62],
      [-48, 76],
    ],
    roadMat,
    travertineMat,
    warmLanternMat,
    timberMat,
    chaosUnlocked
  );
  buildCoastalTradeRoad(
    group,
    hubX,
    hubZ,
    hubY,
    [
      [-106, -16],
      [-112, -30],
      [-114, -44],
    ],
    roadMat,
    travertineMat,
    warmLanternMat,
    timberMat,
    chaosUnlocked
  );
  buildCoastalTradeRoad(
    group,
    hubX,
    hubZ,
    hubY,
    [
      [-106, -16],
      [-92, -26],
      [-78, -33],
      [-68, -36],
    ],
    roadMat,
    travertineMat,
    frostGlowMat,
    seaStoneMat,
    chaosUnlocked
  );
  buildCoastalTradeRoad(
    group,
    hubX,
    hubZ,
    hubY,
    [
      [-14, 18],
      [-21, -2],
      [-26, -24],
      [-21, -38],
      [-16, -48],
    ],
    roadMat,
    alpineGraniteMat,
    frostGlowMat,
    seaStoneMat,
    chaosUnlocked
  );
  buildCoastalTradeRoad(
    group,
    hubX,
    hubZ,
    hubY,
    [
      [24, 6],
      [35, 22],
      [46, 38],
    ],
    roadMat,
    travertineMat,
    warmLanternMat,
    timberMat,
    chaosUnlocked
  );
  buildCoastalTradeRoad(
    group,
    hubX,
    hubZ,
    hubY,
    [
      [64, -26],
      [75, -16],
      [82, -6],
    ],
    roadMat,
    travertineMat,
    warmLanternMat,
    timberMat,
    chaosUnlocked
  );

  // =========================================================
  // 12. CORAL REEFS & COASTAL FROSTED SEA-CYPRESSES
  // =========================================================
  const palmMat = new THREE.MeshStandardMaterial({
    color: 0x2b6278,
    roughness: 0.8,
    flatShading: true,
  });

  for (let i = 0; i < 90; i++) {
    const angle = hash2D(i * 1.9, 7.3) * Math.PI * 2;
    const dist = 14.0 + hash2D(i * 3.7, 2.9) * 85.0;
    const px = Math.cos(angle) * dist + 22;
    const pz = Math.sin(angle) * dist - 14;
    const wx = hubX + px;
    const wz = hubZ + pz;
    const py = getTerrainHeight(wx, wz, chaosUnlocked);

    if (
      Math.hypot(wx + 58, wz - 48) < 16 ||
      Math.hypot(wx + 79.5, wz - 53.5) < 7 ||
      Math.hypot(wx + 106, wz + 16) < 12 ||
      Math.hypot(wx - 64, wz + 26) < 13 ||
      Math.hypot(wx + 16, wz + 54) < 18 ||
      Math.hypot(wx + 68, wz + 46) < 14 ||
      Math.hypot(wx + 4, wz + 36) < 10.5 ||
      Math.hypot(wx + 92, wz + 36) < 9.8 ||
      Math.hypot(wx - 34, wz + 40) < 9.2 ||
      Math.hypot(wx + 2, wz + 2) < 11.5 ||
      Math.hypot(wx + 58, wz - 4) < 10.5 ||
      Math.hypot(wx - 52, wz - 16) < 9.2 ||
      Math.hypot(wx - 10, wz - 40) < 8.5 ||
      Math.hypot(wx + 44, wz + 44) < 8.5
    ) {
      continue;
    }

    if (py < 0.15 && py > -1.8) {
      const coral = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.42 + hash2D(i, 4) * 0.34, 0),
        i % 2 === 0 ? coralPinkMat : waterGlowMat
      );
      coral.position.set(px, seaLevelLocal + 0.08, pz);
      coral.scale.set(1.2, 0.85, 1.0);
      group.add(coral);
    } else if (py >= 0.6 && py < 7.2) {
      const s = 0.85 + hash2D(i, 12) * 0.65;
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.1 * s, 0.15 * s, 1.15 * s, 5),
        timberMat
      );
      trunk.position.set(px, py - hubY + 0.55 * s, pz);
      const canopy = new THREE.Mesh(new THREE.ConeGeometry(0.45 * s, 2.55 * s, 7), palmMat);
      canopy.position.set(px, py - hubY + 2.0 * s, pz);
      canopy.castShadow = true;
      group.add(trunk, canopy);
    }
  }

  // =========================================================
  // 12b. NORTHERN FROZEN ALPINE LAKES & FRESHWATER LAKES
  // =========================================================
  const frozenLakes: Array<{ x: number; z: number; r: number }> = [
    { x: -4, z: -36, r: 8.2 },
    { x: -92, z: -36, r: 7.6 },
    { x: 34, z: -40, r: 7.0 },
  ];
  frozenLakes.forEach((fl, idx) => {
    const fg = new THREE.Group();
    fg.position.set(fl.x - hubX, -hubY, fl.z - hubZ);
    const surfaceY = 1.76;

    const iceSheet = new THREE.Mesh(new THREE.CircleGeometry(fl.r, 24), mirrorLakeMat);
    iceSheet.rotation.x = -Math.PI / 2;
    iceSheet.position.y = surfaceY;
    iceSheet.receiveShadow = true;

    const innerFrostDisk = new THREE.Mesh(new THREE.CircleGeometry(fl.r * 0.62, 18), iceMat);
    innerFrostDisk.rotation.x = -Math.PI / 2;
    innerFrostDisk.position.y = surfaceY + 0.03;

    const crackRing = new THREE.Mesh(
      new THREE.RingGeometry(fl.r * 0.68, fl.r * 0.74, 20),
      frostGlowMat
    );
    crackRing.rotation.x = -Math.PI / 2;
    crackRing.position.y = surfaceY + 0.04;
    fg.add(iceSheet, innerFrostDisk, crackRing);

    // Snow-dusted shore boulders & ice crystals framing each frozen alpine lake
    for (let b = 0; b < 7; b++) {
      const ang = (b / 7) * Math.PI * 2 + idx * 0.65;
      const bx = Math.cos(ang) * (fl.r + 0.55);
      const bz = Math.sin(ang) * (fl.r + 0.55);
      const by = getTerrainHeight(fl.x + bx, fl.z + bz, chaosUnlocked);
      const boulder = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.55 + (b % 3) * 0.16, 0),
        b % 2 === 0 ? iceMat : alpineGraniteMat
      );
      boulder.position.set(bx, Math.max(surfaceY, by) + 0.18, bz);
      boulder.scale.set(1.2, 0.75, 1.0);
      boulder.castShadow = true;
      fg.add(boulder);
    }

    group.add(fg);
  });

  // Freshwater Lakes (Reedmere Central Lake, Silvermere Lake, Eastvale Oasis Lake)
  const freshwaterLakes: Array<{ x: number; z: number; rx: number; rz: number; dockAngle: number }> = [
    { x: -2, z: -2, rx: 8.8, rz: 7.6, dockAngle: -2.4 },
    { x: -58, z: 4, rx: 7.9, rz: 6.9, dockAngle: 1.9 },
    { x: 52, z: 16, rx: 6.8, rz: 6.1, dockAngle: -1.1 },
  ];
  freshwaterLakes.forEach((fw, idx) => {
    const lg = new THREE.Group();
    lg.position.set(fw.x - hubX, seaLevelLocal + 0.1, fw.z - hubZ);

    // Lakeside timber pier & moored skiff (uses the seamless pixel-art terrain water underneath)
    const dx = Math.cos(fw.dockAngle) * (fw.rx * 0.86);
    const dz = Math.sin(fw.dockAngle) * (fw.rz * 0.86);
    const pier = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.16, 2.8), timberMat);
    pier.position.set(dx, 0.24, dz);
    pier.rotation.y = -fw.dockAngle + Math.PI / 2;
    pier.castShadow = true;
    lg.add(pier);

    const skiff = createGondola(timberMat, goldTrimMat, azureSailMat, 0.95);
    skiff.position.set(dx * 0.72, 0.04, dz * 0.72);
    skiff.rotation.y = fw.dockAngle + 0.5;
    lg.add(skiff);
    bobbingShips.push({ obj: skiff, baseY: 0.04, phase: 2.2 + idx * 1.4 });

    group.add(lg);
  });

  // =========================================================
  // 13. NORTHERN ICEBERGS, GLACIER CRYSTALS, CLIFFSIDE WATERFALLS & ACT II HORIZON PORTAL
  // =========================================================
  const icebergs: Array<{
    cx: number;
    cz: number;
    s: number;
    phase: number;
    driftRadius: number;
  }> = [
    { cx: -144, cz: -52, s: 1.4, phase: 0.4, driftRadius: 2.1 },
    { cx: -128, cz: -72, s: 1.7, phase: 1.2, driftRadius: 2.4 },
    { cx: -92, cz: -78, s: 1.3, phase: 2.1, driftRadius: 1.8 },
    { cx: -48, cz: -76, s: 1.6, phase: 3.0, driftRadius: 2.2 },
    { cx: 18, cz: -72, s: 1.5, phase: 4.1, driftRadius: 2.0 },
    { cx: 52, cz: -64, s: 1.25, phase: 5.0, driftRadius: 1.7 },
    { cx: 92, cz: -46, s: 1.35, phase: 5.8, driftRadius: 1.9 },
  ];

  icebergs.forEach((ib) => {
    const wy = getTerrainHeight(ib.cx, ib.cz, chaosUnlocked);
    if (wy > 0.05) return;
    const bergGroup = new THREE.Group();
    bergGroup.position.set(ib.cx - hubX, seaLevelLocal + 0.06, ib.cz - hubZ);
    const floe = new THREE.Mesh(new THREE.CylinderGeometry(1.8 * ib.s, 2.2 * ib.s, 0.45, 7), iceMat);
    floe.position.y = 0.05;
    const peak1 = new THREE.Mesh(new THREE.ConeGeometry(0.95 * ib.s, 2.4 * ib.s, 5), iceMat);
    peak1.position.set(-0.2 * ib.s, 1.15 * ib.s, 0.1 * ib.s);
    peak1.castShadow = true;
    const peak2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.55 * ib.s, 0), frostGlowMat);
    peak2.position.set(0.55 * ib.s, 0.72 * ib.s, -0.35 * ib.s);
    bergGroup.add(floe, peak1, peak2);
    group.add(bergGroup);
    bobbingShips.push({ obj: bergGroup, baseY: seaLevelLocal + 0.06, phase: ib.phase });
  });

  // Glowing Cyan Glacier Crystal Clusters along Northern Ridges
  [
    [-86, -42],
    [-58, -54],
    [-34, -46],
    [-4, -46],
    [22, -46],
    [-102, -52],
  ].forEach(([gx, gz], idx) => {
    const gy = getTerrainHeight(gx, gz, chaosUnlocked);
    if (gy < 1.2) return;
    const cg = new THREE.Group();
    cg.position.set(gx - hubX, gy - hubY, gz - hubZ);
    const mainC = new THREE.Mesh(new THREE.OctahedronGeometry(0.65, 0), frostGlowMat);
    mainC.scale.set(0.65, 1.9, 0.65);
    mainC.position.y = 0.85;
    mainC.rotation.z = (idx % 2 === 0 ? 1 : -1) * 0.16;
    const sideC = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), iceMat);
    sideC.scale.set(0.7, 1.5, 0.7);
    sideC.position.set(0.42, 0.52, 0.28);
    sideC.rotation.z = -0.32;
    cg.add(mainC, sideC);
    group.add(cg);
    floatingParts.push(mainC);
  });

  // Cliffside Waterfalls & Glacial Spillways feeding Pelagos Rivers & Lagoons
  const waterfallPlumes: Array<{ foam: THREE.Mesh; phase: number; baseScale: number }> = [];
  [
    { x1: -72, z1: -39, x2: -82, z2: -32 }, // Glass-Tide Cascade into Western Lagoon
    { x1: -22, z1: -34, x2: -28, z2: -27 }, // Frostveil Glacial Falls
    { x1: -4, z1: -28, x2: -4, z2: -22 },   // Boreal Frozen Lake Spillway into Grand Pelagos River
    { x1: -96, z1: 28, x2: -102, z2: 20 },  // Southern Limestone Cove Falls
    { x1: 54, z1: -18, x2: 50, z2: -9 },    // Solstice Lagoon Spillway
  ].forEach((wf, idx) => {
    const y1 = Math.max(1.85, getTerrainHeight(wf.x1, wf.z1, chaosUnlocked));
    const y2 = Math.max(0.2, getTerrainHeight(wf.x2, wf.z2, chaosUnlocked));
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(wf.x1 - hubX, y1 - hubY + 0.15, wf.z1 - hubZ),
      new THREE.Vector3((wf.x1 + wf.x2) * 0.5 - hubX, (y1 + y2) * 0.5 - hubY + 0.3, (wf.z1 + wf.z2) * 0.5 - hubZ),
      new THREE.Vector3(wf.x2 - hubX, seaLevelLocal + 0.15, wf.z2 - hubZ),
    ]);
    const chute = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 14, 0.68, 6, false),
      frostGlowMat
    );
    const splashFoam = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1, 1.5, 0.25, 10),
      iceMat
    );
    splashFoam.position.set(wf.x2 - hubX, seaLevelLocal + 0.14, wf.z2 - hubZ);
    group.add(chute, splashFoam);
    waterfallPlumes.push({ foam: splashFoam, phase: idx * 1.4, baseScale: 1 });
  });

  // Act II Sea-Gate Horizon Portal (north of Pelagos at [-16, -78]) — illuminates upon 100% Pelagos Liberation
  const act2PortalGroup = new THREE.Group();
  act2PortalGroup.position.set(-16 - hubX, seaLevelLocal + 0.3, -78 - hubZ);
  const gateBase = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 5.4, 0.9, 10), marbleMat);
  const archRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.4, 0.34, 8, 28),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 1.4,
      roughness: 0.2,
    })
  );
  archRing.position.y = 4.0;
  const innerRuneRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.35, 0.16, 6, 22),
    new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.55,
      roughness: 0.2,
    })
  );
  innerRuneRing.position.y = 4.0;
  const portalCoreOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.95, 0), frostGlowMat);
  portalCoreOrb.position.y = 4.0;
  act2PortalGroup.add(gateBase, archRing, innerRuneRing, portalCoreOrb);
  act2PortalGroup.visible = isReclaimed;
  group.add(act2PortalGroup);
  rotatingParts.push({ obj: innerRuneRing, speed: 0.95 });
  floatingParts.push(portalCoreOrb);

  // Zero-GC per-frame Chaos, Naval Broadside, Explosion & Smoke Animation Callback
  const updateBattleEffects = (
    elapsed: number,
    _prologueDone: boolean,
    allZonesFree: boolean,
    isNodeFree: (nodeId: string) => boolean,
    act1Complete?: boolean
  ) => {
    canalUniforms.uCanalTime.value = elapsed;
    const showNavalSiege = !allZonesFree;
    battleGroup.visible = showNavalSiege;
    act2PortalGroup.visible = Boolean(act1Complete);
    if (act1Complete) {
      const pScale = 1 + Math.sin(elapsed * 2.2) * 0.06;
      portalCoreOrb.scale.setScalar(pScale);
    }

    for (let i = 0; i < waterfallPlumes.length; i++) {
      const wp = waterfallPlumes[i];
      const s = 0.88 + Math.sin(elapsed * 5.2 + wp.phase) * 0.18;
      wp.foam.scale.set(s, 1, s);
    }

    if (showNavalSiege) {
      for (let i = 0; i < volleyArcs.length; i++) {
        const v = volleyArcs[i];
        const t = (elapsed * v.speed + v.phase) % 1;
        if (t < 0.84) {
          const u = t / 0.84;
          v.proj.visible = true;
          v.proj.position.set(
            v.sx + (v.ex - v.sx) * u,
            v.sy + (v.ey - v.sy) * u + Math.sin(u * Math.PI) * v.arcH,
            v.sz + (v.ez - v.sz) * u
          );
          v.burst.visible = false;
        } else {
          const bu = (t - 0.84) / 0.16;
          v.proj.visible = false;
          v.burst.visible = true;
          v.burst.position.set(v.ex, v.ey + 0.25, v.ez);
          const bs = 0.4 + Math.sin(bu * Math.PI) * 1.45;
          v.burst.scale.setScalar(bs);
        }
      }
    }

    for (let i = 0; i < smokePlumes.length; i++) {
      const sp = smokePlumes[i];
      const active = sp.nodeId
        ? !isNodeFree(sp.nodeId)
        : sp.onlyWhilePrologue
        ? !_prologueDone
        : true;
      sp.mesh.visible = active;
      if (!active) continue;

      const t = (elapsed * sp.speed + sp.phase) % 1;
      sp.mesh.position.set(
        sp.baseX + Math.sin(elapsed * 1.2 + sp.phase * 6) * 0.45,
        sp.baseY + t * sp.rise,
        sp.baseZ + Math.cos(elapsed * 0.9 + sp.phase * 5) * 0.35
      );
      const s = 0.45 + Math.sin(t * Math.PI) * sp.maxScale;
      sp.mesh.scale.setScalar(s);
    }

    for (let i = 0; i < fireFlickers.length; i++) {
      const ff = fireFlickers[i];
      const active = ff.nodeId ? !isNodeFree(ff.nodeId) : true;
      ff.mesh.visible = active;
      if (!active) continue;
      const pulse = 0.82 + Math.sin(elapsed * 9.5 + ff.phase) * 0.26;
      ff.mesh.scale.set(ff.baseScale, ff.baseScale * pulse, ff.baseScale);
    }
  };

  return {
    floatingParts,
    bobbingShips,
    rotatingParts,
    extraHitProxies,
    shrineBeacons,
    outpostBeacons,
    occupiedBorders,
    occupiedEffects,
    patrolAgents,
    updateBattleEffects,
  };
}
