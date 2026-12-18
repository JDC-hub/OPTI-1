import * as THREE from 'three';
import { ContinentDef } from '../../types/game';
import { getTerrainHeight, hash2D } from '../terrainMath';

export interface PatrolAgent {
  obj: THREE.Group;
  centerX: number;
  centerZ: number;
  radius: number;
  phase: number;
  speed: number;
  nodeId?: string;
  skyY?: number;
}

export interface DistrictBuildResult {
  floatingParts: THREE.Object3D[];
  bobbingShips?: Array<{ obj: THREE.Object3D; baseY: number; phase: number }>;
  rotatingParts?: Array<{ obj: THREE.Object3D; speed: number }>;
  extraHitProxies?: THREE.Mesh[];
  shrineBeacons?: Record<string, THREE.Mesh>;
  outpostBeacons?: Record<string, THREE.Mesh>;
  occupiedBorders?: Record<string, THREE.Mesh[]>;
  occupiedEffects?: Record<string, THREE.Object3D[]>;
  patrolAgents?: PatrolAgent[];
  updateBattleEffects?: (
    elapsed: number,
    prologueDone: boolean,
    allZonesFree: boolean,
    isNodeFree: (nodeId: string) => boolean,
    act1Complete?: boolean
  ) => void;
}

/**
 * Builds the Dimmed Sunforge (Volcanic Foundry Citadel):
 * - Grand Crucible & Rotating Brass Astrolabe Ring
 * - Flowing Molten Magma Canals & Arched Basalt Bridges
 * - 11 Smithy Guild Workshops, Blast Chimneys, Cranes & Bastion Walls
 * - Hexagonal Basalt Columns, Ember Crystals & Ironwood Pines
 */
export function buildFireDistrict(
  group: THREE.Group,
  def: ContinentDef,
  isReclaimed: boolean,
  chaosUnlocked: boolean
): DistrictBuildResult {
  const floatingParts: THREE.Object3D[] = [];
  const rotatingParts: Array<{ obj: THREE.Object3D; speed: number }> = [];

  const cx = def.position[0];
  const cz = def.position[1];
  const hubY = getTerrainHeight(cx, cz, chaosUnlocked);

  const obsidianMat = new THREE.MeshStandardMaterial({
    color: 0x241d21,
    roughness: 0.82,
    metalness: 0.18,
    flatShading: true,
  });
  const basaltMat = new THREE.MeshStandardMaterial({
    color: 0x3b2f33,
    roughness: 0.88,
    metalness: 0.1,
    flatShading: true,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xb47b38,
    roughness: 0.35,
    metalness: 0.78,
  });
  const copperRoofMat = new THREE.MeshStandardMaterial({
    color: 0x7c3626,
    roughness: 0.55,
    metalness: 0.42,
    flatShading: true,
  });
  const slateWallMat = new THREE.MeshStandardMaterial({
    color: 0x3f3638,
    roughness: 0.85,
    flatShading: true,
  });
  const magmaMat = new THREE.MeshStandardMaterial({
    color: isReclaimed ? 0xfbbf24 : 0xff5a1f,
    emissive: isReclaimed ? 0xf59e0b : 0xea3c00,
    emissiveIntensity: 1.35,
    roughness: 0.25,
  });
  const warmGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfdba74,
    emissive: 0xf97316,
    emissiveIntensity: 1.1,
    roughness: 0.3,
  });

  // 1. Central Grand Sunforge Crucible & Anvil Citadel
  const citadelDais = new THREE.Mesh(
    new THREE.CylinderGeometry(4.4, 5.1, 0.8, 8),
    obsidianMat
  );
  citadelDais.position.set(0, 0.32, 0);
  citadelDais.castShadow = true;
  citadelDais.receiveShadow = true;
  group.add(citadelDais);

  const forgePool = new THREE.Mesh(
    new THREE.CylinderGeometry(2.6, 2.6, 0.22, 12),
    magmaMat
  );
  forgePool.position.set(0, 0.72, 0);
  group.add(forgePool);

  // Twin Towering Blast-Furnace Smelter Chimneys flanking the Crucible
  const chimneyOffsets: [number, number][] = [
    [-2.7, -2.1],
    [2.7, -2.1],
  ];
  chimneyOffsets.forEach(([ox, oz]) => {
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.2, 1.5), basaltMat);
    base.position.set(ox, 1.4, oz);
    base.castShadow = true;
    const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.82, 3.4, 8), obsidianMat);
    stack.position.set(ox, 3.6, oz);
    stack.castShadow = true;
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.35, 8), brassMat);
    collar.position.set(ox, 5.2, oz);
    const ventGlow = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.2, 8), magmaMat);
    ventGlow.position.set(ox, 5.38, oz);
    group.add(base, stack, collar, ventGlow);
  });

  // Monumental Sunforge Anvil & Suspended Crucible Solar Ring
  const anvilBase = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.9, 1.1), obsidianMat);
  anvilBase.position.set(0, 1.15, 0.6);
  const anvilHorn = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.55, 0.95), brassMat);
  anvilHorn.position.set(0, 1.75, 0.6);
  group.add(anvilBase, anvilHorn);

  const solarRingOuter = new THREE.Mesh(
    new THREE.TorusGeometry(2.65, 0.16, 8, 24),
    brassMat
  );
  solarRingOuter.position.set(0, 4.1, -0.3);
  group.add(solarRingOuter);
  rotatingParts.push({ obj: solarRingOuter, speed: 0.42 });

  const solarRingInner = new THREE.Mesh(
    new THREE.TorusGeometry(1.85, 0.12, 8, 20),
    magmaMat
  );
  solarRingInner.position.set(0, 4.1, -0.3);
  solarRingInner.rotation.x = Math.PI / 3;
  group.add(solarRingInner);
  rotatingParts.push({ obj: solarRingInner, speed: -0.7 });

  // 2. Flowing Molten Magma Canals winding through the Caldera Flats
  const canalCurveA = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.5, 0.2, 2.2),
    new THREE.Vector3(-4.5, -0.25, 5.8),
    new THREE.Vector3(-3.2, -0.65, 10.5),
    new THREE.Vector3(-5.8, -1.1, 14.5),
  ]);
  const canalGeoA = new THREE.TubeGeometry(canalCurveA, 22, 0.68, 6, false);
  canalGeoA.scale(1, 0.26, 1);
  const canalMeshA = new THREE.Mesh(canalGeoA, magmaMat);
  group.add(canalMeshA);

  const canalCurveB = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.8, 0.2, 2.0),
    new THREE.Vector3(5.4, -0.3, 5.5),
    new THREE.Vector3(6.8, -0.75, 10.2),
    new THREE.Vector3(9.4, -1.2, 13.8),
  ]);
  const canalGeoB = new THREE.TubeGeometry(canalCurveB, 22, 0.6, 6, false);
  canalGeoB.scale(1, 0.26, 1);
  const canalMeshB = new THREE.Mesh(canalGeoB, magmaMat);
  group.add(canalMeshB);

  // Arched Basalt Bridges over the Magma Canals
  const bridgeSpots: Array<{ x: number; z: number; rot: number }> = [
    { x: -3.9, z: 7.4, rot: 0.35 },
    { x: 6.1, z: 7.6, rot: -0.4 },
  ];
  bridgeSpots.forEach((b) => {
    const by = getTerrainHeight(cx + b.x, cz + b.z, chaosUnlocked) - hubY;
    const bridge = new THREE.Group();
    bridge.position.set(b.x, by + 0.35, b.z);
    bridge.rotation.y = b.rot;

    const arch = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.32, 1.5), obsidianMat);
    arch.castShadow = true;
    const railL = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.35, 0.16), brassMat);
    railL.position.set(0, 0.28, 0.68);
    const railR = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.35, 0.16), brassMat);
    railR.position.set(0, 0.28, -0.68);
    const brazierL = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), warmGlowMat);
    brazierL.position.set(-1.3, 0.58, 0.68);
    const brazierR = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), warmGlowMat);
    brazierR.position.set(1.3, 0.58, -0.68);
    bridge.add(arch, railL, railR, brazierL, brazierR);
    group.add(bridge);
  });

  // 3. Foundry Town District (11 Diverse Smithies, Guild Halls & Cranes)
  const smithySpots: Array<{ x: number; z: number; rot: number; scale: number; hasChimney: boolean }> = [
    { x: -7.6, z: 1.5, rot: 0.4, scale: 1.15, hasChimney: true },
    { x: -9.8, z: -2.6, rot: 1.1, scale: 1.0, hasChimney: true },
    { x: -7.2, z: -6.8, rot: -0.5, scale: 1.25, hasChimney: false },
    { x: 7.4, z: 1.8, rot: -0.45, scale: 1.2, hasChimney: true },
    { x: 10.2, z: -2.2, rot: -1.15, scale: 1.05, hasChimney: true },
    { x: 7.8, z: -6.5, rot: 0.6, scale: 1.1, hasChimney: false },
    { x: -9.2, z: 6.4, rot: 0.85, scale: 0.95, hasChimney: true },
    { x: -1.4, z: 9.6, rot: 0.15, scale: 1.1, hasChimney: false },
    { x: 2.2, z: 9.8, rot: -0.25, scale: 0.95, hasChimney: true },
    { x: 9.6, z: 6.2, rot: -0.9, scale: 1.05, hasChimney: true },
    { x: 0.2, z: -8.8, rot: 0.0, scale: 1.3, hasChimney: true },
  ];

  smithySpots.forEach((s) => {
    const sy = getTerrainHeight(cx + s.x, cz + s.z, chaosUnlocked) - hubY;
    const house = new THREE.Group();
    house.position.set(s.x, sy, s.z);
    house.rotation.y = s.rot;
    house.scale.setScalar(s.scale);

    const foundation = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.55, 1.9), obsidianMat);
    foundation.position.y = 0.2;
    const walls = new THREE.Mesh(new THREE.BoxGeometry(2.05, 1.25, 1.65), slateWallMat);
    walls.position.y = 1.05;
    walls.castShadow = true;
    walls.receiveShadow = true;

    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.65, 1.05, 4), copperRoofMat);
    roof.position.y = 2.18;
    roof.rotation.y = Math.PI / 4;
    roof.castShadow = true;

    const forgeDoor = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.72, 0.12), warmGlowMat);
    forgeDoor.position.set(0, 0.82, 0.85);

    const winL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.12), warmGlowMat);
    winL.position.set(-0.6, 1.15, 0.85);
    const winR = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.12), warmGlowMat);
    winR.position.set(0.6, 1.15, 0.85);

    house.add(foundation, walls, roof, forgeDoor, winL, winR);

    if (s.hasChimney) {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 1.45, 6), obsidianMat);
      pipe.position.set(0.65, 2.25, -0.35);
      const emberCap = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.12, 6), magmaMat);
      emberCap.position.set(0.65, 3.0, -0.35);
      house.add(pipe, emberCap);
    }

    group.add(house);
  });

  // Iron Foundry Cranes flanking the central plaza
  const craneSpots: [number, number, number][] = [
    [-4.8, 3.4, 0.6],
    [4.9, 3.1, -0.7],
  ];
  craneSpots.forEach(([kx, kz, krot]) => {
    const ky = getTerrainHeight(cx + kx, cz + kz, chaosUnlocked) - hubY;
    const crane = new THREE.Group();
    crane.position.set(kx, ky, kz);
    crane.rotation.y = krot;
    const mast = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.2, 0.32), brassMat);
    mast.position.y = 1.6;
    const jib = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.24, 0.24), brassMat);
    jib.position.set(0.85, 3.05, 0);
    const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.3, 4), obsidianMat);
    cable.position.set(1.75, 2.35, 0);
    const crucibleBucket = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.24, 0.45, 6), magmaMat);
    crucibleBucket.position.set(1.75, 1.65, 0);
    crane.add(mast, jib, cable, crucibleBucket);
    group.add(crane);
  });

  // 4. Perimeter Bastion Towers with Blazing Braziers
  const towerSpots: [number, number][] = [
    [-12.5, 4.5],
    [12.5, 4.2],
    [-11.8, -9.2],
    [11.8, -9.2],
    [-5.5, 13.8],
    [5.8, 13.5],
  ];
  towerSpots.forEach(([tx, tz]) => {
    const ty = getTerrainHeight(cx + tx, cz + tz, chaosUnlocked) - hubY;
    const tower = new THREE.Group();
    tower.position.set(tx, ty, tz);

    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.1, 2.8, 6), basaltMat);
    body.position.y = 1.25;
    body.castShadow = true;
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 0.95, 0.45, 6), obsidianMat);
    crown.position.y = 2.7;
    const flame = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), magmaMat);
    flame.position.y = 3.25;
    tower.add(body, crown, flame);
    group.add(tower);
  });

  // 5. Volcanic Ecology: Basalt Columns, Ember Crystals & Scorched Ironwood Trees
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x261d1c, roughness: 0.92 });
  const emberFoliageMat = new THREE.MeshStandardMaterial({
    color: 0x9a3412,
    roughness: 0.8,
    flatShading: true,
  });

  for (let i = 0; i < 28; i++) {
    const angle = hash2D(i * 2.1, 1.7) * Math.PI * 2;
    const dist = 10.5 + hash2D(i * 4.3, 9.2) * 10.0;
    const px = Math.cos(angle) * dist;
    const pz = Math.sin(angle) * dist;
    const py = getTerrainHeight(cx + px, cz + pz, chaosUnlocked);
    if (py < 0.6) continue;

    const kind = hash2D(i, 31.4);
    if (kind < 0.42) {
      // Ember Crystal Cluster
      const shard = new THREE.Mesh(
        new THREE.ConeGeometry(0.35 + hash2D(i, 3) * 0.25, 1.4 + hash2D(i, 5) * 1.1, 5),
        warmGlowMat
      );
      shard.position.set(px, py - hubY + 0.55, pz);
      shard.rotation.z = (hash2D(i, 9) - 0.5) * 0.45;
      group.add(shard);
    } else if (kind < 0.75) {
      // Hexagonal Basalt Column Pair
      const h1 = 1.4 + hash2D(i, 11) * 1.6;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, h1, 6), obsidianMat);
      col.position.set(px, py - hubY + h1 * 0.45, pz);
      col.castShadow = true;
      group.add(col);
    } else {
      // Scorched Ironwood Pine
      const s = 0.8 + hash2D(i, 15) * 0.6;
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * s, 0.2 * s, 1.1 * s, 5), trunkMat);
      trunk.position.set(px, py - hubY + 0.5 * s, pz);
      const crown = new THREE.Mesh(new THREE.ConeGeometry(0.8 * s, 1.8 * s, 6), emberFoliageMat);
      crown.position.set(px, py - hubY + 1.55 * s, pz);
      crown.castShadow = true;
      group.add(trunk, crown);
    }
  }

  return { floatingParts, rotatingParts };
}
