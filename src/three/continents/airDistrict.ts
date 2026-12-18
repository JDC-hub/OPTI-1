import * as THREE from 'three';
import { ContinentDef, SettlementDef } from '../../types/game';
import { hash2D } from '../terrainMath';
import { DistrictBuildResult, PatrolAgent } from './fireDistrict';

function createSkyGalleon(
  hullMat: THREE.Material,
  sailMat: THREE.Material,
  trimMat: THREE.Material,
  glowMat: THREE.Material,
  scale = 1
): THREE.Group {
  const ship = new THREE.Group();
  ship.scale.setScalar(scale);

  const hull = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.55, 2.9), hullMat);
  hull.position.y = 0.28;
  hull.castShadow = true;

  const bow = new THREE.Mesh(new THREE.ConeGeometry(0.48, 1.15, 4), trimMat);
  bow.rotation.x = Math.PI / 2;
  bow.rotation.z = Math.PI / 4;
  bow.position.set(0, 0.3, 1.8);

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.7, 5), trimMat);
  mast.position.set(0, 1.55, 0.1);

  const sail = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.4, 0.07), sailMat);
  sail.position.set(0, 1.75, 0.18);

  const keelCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), glowMat);
  keelCrystal.position.set(0, -0.25, 0);

  // Side outrigger wing-sails
  const wingL = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 0.65), sailMat);
  wingL.position.set(-1.1, 0.45, -0.1);
  wingL.rotation.z = 0.18;
  const wingR = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 0.65), sailMat);
  wingR.position.set(1.1, 0.45, -0.1);
  wingR.rotation.z = -0.18;

  ship.add(hull, bow, mast, sail, keelCrystal, wingL, wingR);
  return ship;
}

function createSkyPatrolDrake(bodyMat: THREE.Material, wingMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.35, 5), bodyMat);
  body.rotation.x = Math.PI / 2;
  const wingL = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.08, 0.55), wingMat);
  wingL.position.set(-0.75, 0.1, 0);
  wingL.rotation.z = 0.2;
  const wingR = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.08, 0.55), wingMat);
  wingR.position.set(0.75, 0.1, 0);
  wingR.rotation.z = -0.2;
  g.add(body, wingL, wingR);
  return g;
}

/**
 * Builds Continent 3: Aetheris (Air — Shattered Floating Sky Archipelago)
 * Suspended high above the sea and northern Terravora rim at Y = 16..33.
 * Mostly disconnected floating islands with sculpted tapered rock undersides,
 * emerald-and-marble upper sky decks, swirling cloud collars, waterfalls pouring
 * into the sea below, rotating wind-turbine rings, and sky-ships.
 */
export function buildAirDistrict(
  group: THREE.Group,
  def: ContinentDef,
  isReclaimed: boolean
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

  const cx = def.position[0];
  const cz = def.position[1];
  const hubElevY = def.settlements?.[0]?.elevationY ?? 24;

  const marbleMat = new THREE.MeshStandardMaterial({
    color: 0xeaf2f8,
    roughness: 0.45,
    metalness: 0.08,
    flatShading: true,
  });
  const grassDeckMat = new THREE.MeshStandardMaterial({
    color: 0x5ca47a,
    roughness: 0.78,
    flatShading: true,
  });
  const cliffRootMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    roughness: 0.88,
    flatShading: true,
  });
  const deepRootMat = new THREE.MeshStandardMaterial({
    color: 0x3b485b,
    roughness: 0.9,
    flatShading: true,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xf0b84b,
    roughness: 0.3,
    metalness: 0.8,
  });
  const gildedDomeMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0x78350f,
    emissiveIntensity: 0.32,
    roughness: 0.22,
    metalness: 0.88,
  });
  const azureRoofMat = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    roughness: 0.42,
    metalness: 0.25,
    flatShading: true,
  });
  const violetRoofMat = new THREE.MeshStandardMaterial({
    color: 0x6d28d9,
    roughness: 0.45,
    metalness: 0.25,
    flatShading: true,
  });
  const aetherGlowMat = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    emissive: isReclaimed ? 0x34d399 : 0x38bdf8,
    emissiveIntensity: 1.45,
    roughness: 0.2,
  });
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.95,
    transparent: true,
    opacity: 0.84,
    flatShading: true,
  });
  const waterfallMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.75,
    transparent: true,
    opacity: 0.68,
    roughness: 0.2,
  });
  const sailMat = new THREE.MeshStandardMaterial({
    color: 0xfef9c3,
    roughness: 0.55,
    side: THREE.DoubleSide,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x854d27,
    roughness: 0.75,
    flatShading: true,
  });

  /** Builds a sweeping Greco-Astral spinning Armillary Sphere / Astrolabe */
  const createAstralAstrolabe = (radius: number, y: number): THREE.Group => {
    const astro = new THREE.Group();
    astro.position.y = y;
    const outerRing = new THREE.Mesh(
      new THREE.TorusGeometry(radius, Math.max(0.11, radius * 0.045), 6, 30),
      brassMat
    );
    outerRing.rotation.x = Math.PI / 3;
    const midRing = new THREE.Mesh(
      new THREE.TorusGeometry(radius * 0.78, Math.max(0.09, radius * 0.036), 6, 26),
      aetherGlowMat
    );
    midRing.rotation.z = Math.PI / 3.2;
    const innerRing = new THREE.Mesh(
      new THREE.TorusGeometry(radius * 0.54, Math.max(0.08, radius * 0.03), 6, 22),
      gildedDomeMat
    );
    innerRing.rotation.y = Math.PI / 2.5;
    const starCore = new THREE.Mesh(
      new THREE.OctahedronGeometry(Math.max(0.45, radius * 0.22), 0),
      aetherGlowMat
    );
    astro.add(outerRing, midRing, innerRing, starCore);
    rotatingParts.push({ obj: outerRing, speed: 0.55 });
    rotatingParts.push({ obj: midRing, speed: -0.88 });
    rotatingParts.push({ obj: innerRing, speed: 1.15 });
    floatingParts.push(starCore);
    return astro;
  };

  const buildFloatingIslandBody = (
    radius: number,
    depth: number,
    seed: number,
    hasWaterfall: boolean,
    ringAccent = true
  ): THREE.Group => {
    const island = new THREE.Group();

    // Sculpted emerald meadow deck + marble cliff rim
    const grassTop = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.96, radius * 1.0, 1.35, 9),
      grassDeckMat
    );
    grassTop.position.y = -0.65;
    grassTop.castShadow = true;
    grassTop.receiveShadow = true;

    const rimRing = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 1.03, radius * 0.84, 1.85, 9),
      marbleMat
    );
    rimRing.position.y = -2.1;
    rimRing.castShadow = true;

    // Tapered jagged rock underside + secondary crystal root spikes
    const mainCone = new THREE.Mesh(
      new THREE.ConeGeometry(radius * 0.84, depth, 8),
      cliffRootMat
    );
    mainCone.rotation.x = Math.PI;
    mainCone.position.y = -3.0 - depth * 0.5;
    mainCone.castShadow = true;

    const subSpikes = 4;
    for (let k = 0; k < subSpikes; k++) {
      const ang = (k / subSpikes) * Math.PI * 2 + seed * 0.7;
      const dist = radius * (0.38 + hash2D(seed, k) * 0.22);
      const spLen = depth * (0.45 + hash2D(k, seed) * 0.32);
      const spike = new THREE.Mesh(
        new THREE.ConeGeometry(radius * 0.28, spLen, 5),
        deepRootMat
      );
      spike.rotation.x = Math.PI;
      spike.position.set(
        Math.cos(ang) * dist,
        -2.6 - spLen * 0.5,
        Math.sin(ang) * dist
      );
      island.add(spike);
    }

    // Glowing Aether crystal anchor embedded in the bottom root
    const coreShard = new THREE.Mesh(
      new THREE.OctahedronGeometry(Math.max(0.75, radius * 0.16), 0),
      aetherGlowMat
    );
    coreShard.position.y = -depth - 2.6;

    island.add(grassTop, rimRing, mainCone, coreShard);

    // Drifting cloud puffs around underside rim
    const cloudCount = radius > 8 ? 7 : 4;
    for (let c = 0; c < cloudCount; c++) {
      const a = (c / cloudCount) * Math.PI * 2 + seed;
      const rDist = radius * (0.78 + hash2D(c, seed * 2) * 0.32);
      const puff = new THREE.Mesh(
        new THREE.DodecahedronGeometry(radius * 0.22 + 0.5, 1),
        cloudMat
      );
      puff.scale.set(1.45, 0.52, 1.1);
      puff.position.set(
        Math.cos(a) * rDist,
        -2.2 - hash2D(seed, c + 9) * 2.2,
        Math.sin(a) * rDist
      );
      island.add(puff);
    }

    // Floating wind-updraft halo ring around disconnected islands
    if (ringAccent) {
      const windRing = new THREE.Mesh(
        new THREE.TorusGeometry(radius * 1.18, 0.14, 5, 28),
        aetherGlowMat
      );
      windRing.rotation.x = Math.PI / 2;
      windRing.position.y = -1.6;
      island.add(windRing);
    }

    // Cascading sky waterfall pouring off the island rim into the ocean below
    if (hasWaterfall) {
      const wfAng = seed * 1.3;
      const wfX = Math.cos(wfAng) * radius * 0.92;
      const wfZ = Math.sin(wfAng) * radius * 0.92;
      const fallHeight = 14 + radius * 0.5;
      const stream = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.72, fallHeight, 6, 1, true),
        waterfallMat
      );
      stream.position.set(wfX, -fallHeight * 0.5 - 0.5, wfZ);
      const mist = new THREE.Mesh(new THREE.DodecahedronGeometry(1.5, 1), cloudMat);
      mist.scale.set(1.4, 0.55, 1.4);
      mist.position.set(wfX, -fallHeight - 0.6, wfZ);
      island.add(stream, mist);
    }

    return island;
  };

  const addIslandHitProxy = (s: SettlementDef, islandGroup: THREE.Group, radius: number, height: number) => {
    const proxy = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, height, 8),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    proxy.position.set(0, height * 0.25, 0);
    proxy.layers.set(1);
    proxy.userData = { continentId: def.id, settlementId: s.id };
    islandGroup.add(proxy);
    extraHitProxies.push(proxy);
  };

  const addIslandBorder = (s: SettlementDef, islandGroup: THREE.Group, radius: number) => {
    if (!s.occupiedByDarkness) return;
    const segs: THREE.Mesh[] = [];
    const segMat = new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      emissive: 0xf43f5e,
      emissiveIntensity: 1.0,
      transparent: true,
      opacity: 0.85,
      roughness: 0.3,
    });
    const steps = 14;
    for (let i = 0; i < steps; i++) {
      const a0 = (i / steps) * Math.PI * 2;
      const a1 = ((i + 0.7) / steps) * Math.PI * 2;
      const mid = (a0 + a1) * 0.5;
      const arcLen = Math.max(1.0, radius * (a1 - a0));
      const seg = new THREE.Mesh(new THREE.BoxGeometry(arcLen, 0.25, 0.36), segMat);
      seg.position.set(Math.cos(mid) * radius, 0.22, Math.sin(mid) * radius);
      seg.rotation.y = -mid + Math.PI / 2;
      islandGroup.add(seg);
      segs.push(seg);
    }
    occupiedBorders[s.id] = segs;
  };

  // --- 1. Build Each Floating Island (Only Cloudspire <-> Zephyr Haven has a shattered sky-bridge; all others are disconnected!) ---
  def.settlements?.forEach((s, idx) => {
    const dx = s.position[0] - cx;
    const dz = s.position[1] - cz;
    const dy = (s.elevationY ?? hubElevY) - hubElevY;

    if (s.id === 'fallen_aether_crown') {
      // Built as the grounded Fallen Crown impact island below Cloudspire; add clickable beacon + hitProxy only
      const fallenNode = new THREE.Group();
      fallenNode.position.set(dx, dy, dz);
      group.add(fallenNode);
      const relicOrb = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.9, 0),
        new THREE.MeshStandardMaterial({
          color: 0x64748b,
          emissive: 0x38bdf8,
          emissiveIntensity: 0.45,
          roughness: 0.5,
        })
      );
      relicOrb.position.y = 3.4;
      fallenNode.add(relicOrb);
      floatingParts.push(relicOrb);
      addIslandHitProxy(s, fallenNode, 11.5, 10);
      return;
    }

    const radius =
      s.tier === 'capital'
        ? 18.6
        : s.id === 'halcyon_crown'
        ? 13.8
        : s.id === 'zephyr_haven'
        ? 11.4
        : s.tier === 'city'
        ? 9.4
        : s.tier === 'dungeon'
        ? 8.8
        : s.tier === 'lore'
        ? 6.8
        : s.tier === 'outpost'
        ? 5.8
        : s.tier === 'shrine'
        ? 4.0
        : 5.4;
    const depth =
      s.tier === 'capital'
        ? 19.5
        : s.id === 'halcyon_crown'
        ? 15.0
        : s.id === 'zephyr_haven'
        ? 12.6
        : s.tier === 'city' || s.tier === 'dungeon'
        ? 11.0
        : s.tier === 'shrine'
        ? 6.2
        : 8.2;
    const hasWaterfall =
      s.tier === 'capital' || s.tier === 'city' || s.tier === 'dungeon' || idx % 3 === 1;

    const islandGroup = buildFloatingIslandBody(radius, depth, idx + 1.3, hasWaterfall, true);
    islandGroup.position.set(dx, dy, dz);
    group.add(islandGroup);
    bobbingShips.push({ obj: islandGroup, baseY: dy, phase: idx * 0.95 });

    if (s.tier === 'capital') {
      // Cloudspire Citadel: Grand Byzantine Sky-Cathedral with Gilded Dome, Flying Buttresses, Alabaster Colonnades & Giant Astral Astrolabe
      const baseCourt = new THREE.Mesh(
        new THREE.CylinderGeometry(8.2, 9.2, 1.5, 10),
        marbleMat
      );
      baseCourt.position.y = 0.75;
      const naveDrum = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 5.1, 4.8, 12), marbleMat);
      naveDrum.position.y = 3.8;
      naveDrum.castShadow = true;

      // Gilded Byzantine Hemi-Dome + Brass Cross/Finial
      const byzDome = new THREE.Mesh(
        new THREE.SphereGeometry(4.5, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
        gildedDomeMat
      );
      byzDome.position.y = 6.0;
      byzDome.castShadow = true;
      const domeFinial = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.4, 6), brassMat);
      domeFinial.position.y = 11.4;
      islandGroup.add(baseCourt, naveDrum, byzDome, domeFinial);

      // 4 Sweeping Flying Buttresses + Outer Alabaster Colonnade + Gilded Corner Cupolas
      for (let t = 0; t < 8; t++) {
        const a = (t / 8) * Math.PI * 2;
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.58, 4.4, 8), marbleMat);
        col.position.set(Math.cos(a) * 8.4, 2.6, Math.sin(a) * 8.4);
        islandGroup.add(col);

        if (t % 2 === 0) {
          // Outer Pier & Gilded Cupola
          const pier = new THREE.Mesh(new THREE.BoxGeometry(1.4, 6.2, 1.4), marbleMat);
          pier.position.set(Math.cos(a) * 9.8, 3.2, Math.sin(a) * 9.8);
          const miniDome = new THREE.Mesh(
            new THREE.SphereGeometry(0.95, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58),
            gildedDomeMat
          );
          miniDome.position.set(Math.cos(a) * 9.8, 6.3, Math.sin(a) * 9.8);
          // Angled Flying Buttress Arch Arm linking Outer Pier -> Upper Cathedral Drum
          const arm = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.55, 5.8), marbleMat);
          arm.position.set(Math.cos(a) * 7.1, 5.2, Math.sin(a) * 7.1);
          arm.rotation.y = -a + Math.PI / 2;
          arm.rotation.x = 0.42;
          islandGroup.add(pier, miniDome, arm);
        }
      }

      // Colossal Spinning Astral Astrolabe Haloing the Cathedral Dome
      const cathedralAstrolabe = createAstralAstrolabe(6.8, 8.6);
      islandGroup.add(cathedralAstrolabe);

      // Docked Sky-Galleon beside Cloudspire
      const cruiser = createSkyGalleon(woodMat, sailMat, brassMat, aetherGlowMat, 1.25);
      cruiser.position.set(-19.8, 1.4, 4.2);
      cruiser.rotation.y = 0.45;
      islandGroup.add(cruiser);
      bobbingShips.push({ obj: cruiser, baseY: 1.4, phase: 1.7 });

      addIslandHitProxy(s, islandGroup, 16.5, 15);
      addIslandBorder(s, islandGroup, 16.8);
    } else if (s.tier === 'city') {
      // Byzantine Gilded-Dome Sky Chapel + Greco-Astral Spinning Astrolabe Observatory
      const peristyleBase = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.8, 0.9, 10), marbleMat);
      peristyleBase.position.y = 0.45;
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.0, 3.2, 10), marbleMat);
      drum.position.y = 2.4;
      drum.castShadow = true;
      const gildedDome = new THREE.Mesh(
        new THREE.SphereGeometry(2.7, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
        gildedDomeMat
      );
      gildedDome.position.y = 3.9;
      islandGroup.add(peristyleBase, drum, gildedDome);

      // Outer Greco-Astral Alabaster Colonnade + 4 Flying Buttress Ribs
      for (let h = 0; h < 6; h++) {
        const a = (h / 6) * Math.PI * 2 + idx * 0.4;
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 3.2, 6), marbleMat);
        col.position.set(Math.cos(a) * 4.5, 2.0, Math.sin(a) * 4.5);
        islandGroup.add(col);
        if (h % 2 === 0) {
          const buttress = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.4, 2.5), marbleMat);
          buttress.position.set(Math.cos(a) * 3.6, 3.3, Math.sin(a) * 3.6);
          buttress.rotation.y = -a + Math.PI / 2;
          buttress.rotation.x = 0.46;
          islandGroup.add(buttress);
        }
      }

      const cityAstrolabe = createAstralAstrolabe(4.1, 6.8);
      islandGroup.add(cityAstrolabe);

      const skiff = createSkyGalleon(woodMat, sailMat, brassMat, aetherGlowMat, 0.85);
      skiff.position.set(9.4, 0.8, 1.8);
      skiff.rotation.y = -0.6;
      islandGroup.add(skiff);
      bobbingShips.push({ obj: skiff, baseY: 0.8, phase: idx + 0.4 });

      addIslandHitProxy(s, islandGroup, 8.6, 10);
      addIslandBorder(s, islandGroup, 8.1);
    } else if (s.tier === 'dungeon') {
      // Tempest Eyrie: Storm-Crowned Byzantine Sky-Basilica & Astral Gyroscope
      const baseDais = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.8, 1.0, 8), marbleMat);
      baseDais.position.y = 0.5;
      const sanctumDome = new THREE.Mesh(
        new THREE.SphereGeometry(2.6, 12, 9, 0, Math.PI * 2, 0, Math.PI * 0.58),
        violetRoofMat
      );
      sanctumDome.position.y = 3.6;
      islandGroup.add(baseDais, sanctumDome);
      for (let sp = 0; sp < 6; sp++) {
        const a = (sp / 6) * Math.PI * 2;
        const sh = 3.8 + (sp % 2) * 2.2;
        const crag = new THREE.Mesh(new THREE.ConeGeometry(1.15, sh, 5), violetRoofMat);
        crag.position.set(Math.cos(a) * 4.6, sh * 0.5, Math.sin(a) * 4.6);
        const buttress = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 2.8), marbleMat);
        buttress.position.set(Math.cos(a) * 3.4, 3.3, Math.sin(a) * 3.4);
        buttress.rotation.y = -a + Math.PI / 2;
        buttress.rotation.x = 0.45;
        islandGroup.add(crag, buttress);
      }
      const stormAstrolabe = createAstralAstrolabe(4.3, 6.2);
      islandGroup.add(stormAstrolabe);

      addIslandHitProxy(s, islandGroup, 9.0, 11);
      addIslandBorder(s, islandGroup, 8.5);
    } else if (s.tier === 'lore') {
      // Gale Archive: Greco-Astral Observatory Colonnade Tholos + Giant Spinning Armillary Sphere
      const base = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 5.2, 0.8, 10), marbleMat);
      base.position.y = 0.4;
      islandGroup.add(base);
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 4.0, 8), marbleMat);
        col.position.set(Math.cos(a) * 3.6, 2.3, Math.sin(a) * 3.6);
        islandGroup.add(col);
      }
      const canopyRing = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.25, 6, 24), brassMat);
      canopyRing.rotation.x = Math.PI / 2;
      canopyRing.position.y = 4.4;
      const observatoryAstrolabe = createAstralAstrolabe(2.6, 2.9);
      islandGroup.add(canopyRing, observatoryAstrolabe);

      addIslandHitProxy(s, islandGroup, 7.2, 9);
    } else if (s.tier === 'outpost') {
      const darkBase = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.4, 1.0, 6), deepRootMat);
      darkBase.position.y = 0.5;
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.9, 3.8, 6), cliffRootMat);
      tower.position.y = 2.4;
      const opBeacon = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.65, 0),
        new THREE.MeshStandardMaterial({
          color: 0xc026d3,
          emissive: 0x9333ea,
          emissiveIntensity: 1.4,
          roughness: 0.25,
        })
      );
      opBeacon.position.y = 5.4;
      islandGroup.add(darkBase, tower, opBeacon);
      outpostBeacons[s.id] = opBeacon;

      const drake = createSkyPatrolDrake(cliffRootMat, violetRoofMat);
      group.add(drake);
      patrolAgents.push({
        obj: drake,
        centerX: s.position[0],
        centerZ: s.position[1],
        radius: 7.2,
        phase: idx,
        speed: 0.85,
        nodeId: s.id,
        skyY: (s.elevationY ?? 21) + 2.4,
      });

      addIslandHitProxy(s, islandGroup, 6.4, 9);
      addIslandBorder(s, islandGroup, 5.9);
    } else if (s.tier === 'shrine') {
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.7, 0.6, 6), marbleMat);
      ring.position.y = 0.3;
      const obelisk = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.65, 3.4, 4), cliffRootMat);
      obelisk.position.y = 2.0;
      const beacon = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.58, 0),
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x38bdf8,
          emissiveIntensity: 1.2,
          roughness: 0.2,
        })
      );
      beacon.position.y = 4.6;
      islandGroup.add(ring, obelisk, beacon);
      shrineBeacons[s.id] = beacon;
      addIslandHitProxy(s, islandGroup, 4.4, 7.5);
    } else {
      // Disconnected Sky-Settlement Hamlet with small cottages & wind-sail vane
      for (let h = 0; h < 3; h++) {
        const a = (h / 3) * Math.PI * 2 + idx * 0.6;
        const cottage = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.35, 1.35), marbleMat);
        cottage.position.set(Math.cos(a) * 2.1, 0.7, Math.sin(a) * 2.1);
        cottage.rotation.y = -a;
        const cRoof = new THREE.Mesh(new THREE.ConeGeometry(1.15, 0.9, 4), azureRoofMat);
        cRoof.position.set(Math.cos(a) * 2.1, 1.8, Math.sin(a) * 2.1);
        cRoof.rotation.y = -a + Math.PI / 4;
        islandGroup.add(cottage, cRoof);
      }
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 3.0, 5), brassMat);
      mast.position.y = 1.5;
      const sail = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.85, 0.08), sailMat);
      sail.position.set(0.65, 2.35, 0);
      islandGroup.add(mast, sail);
      rotatingParts.push({ obj: mast, speed: 0.45 });

      addIslandHitProxy(s, islandGroup, 5.8, 7.5);
      addIslandBorder(s, islandGroup, 5.5);
    }
  });

  // --- 2. Brass-Chain Suspension Bridges spanning Sky Chasms (Cloudspire <-> Zephyr Haven & Cloudspire <-> Halcyon Crown) ---
  const addBrassSuspensionBridge = (
    from: THREE.Vector3,
    to: THREE.Vector3,
    breakMid = false
  ) => {
    const dir = new THREE.Vector3().subVectors(to, from);
    const len = dir.length();
    const yaw = Math.atan2(dir.x, dir.z);
    const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    const steps = 16;

    // Pylons at each end
    [0.12, 0.88].forEach((tEnd) => {
      const basePt = new THREE.Vector3().lerpVectors(from, to, tEnd);
      [-1.35, 1.35].forEach((side) => {
        const pylon = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 4.6, 6), marbleMat);
        pylon.position.copy(basePt).addScaledVector(right, side);
        pylon.position.y += 1.9;
        const cap = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 0), gildedDomeMat);
        cap.position.copy(pylon.position);
        cap.position.y += 2.4;
        group.add(pylon, cap);
      });
    });

    for (let s = 2; s <= steps - 2; s++) {
      if (breakMid && (s === 7 || s === 8)) continue;
      const t = s / steps;
      const pt = new THREE.Vector3().lerpVectors(from, to, t);
      const sag = Math.sin(t * Math.PI) * -1.45;
      pt.y += sag;
      const plank = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.36, Math.max(1.4, len / steps * 0.72)), woodMat);
      plank.position.copy(pt);
      plank.rotation.y = yaw;
      if (breakMid && (s === 6 || s === 9)) {
        plank.rotation.z = s === 6 ? -0.18 : 0.18;
      }
      group.add(plank);

      // Brass suspension hanger cables
      [-1.28, 1.28].forEach((side) => {
        const chainPos = pt.clone().addScaledVector(right, side);
        const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, len / steps + 0.35, 5), brassMat);
        rail.position.copy(chainPos);
        rail.position.y += 1.45 + (1 - Math.sin(t * Math.PI)) * 0.9;
        rail.rotation.y = yaw;
        rail.rotation.x = Math.PI / 2;
        const dropCable = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.75, 4), brassMat);
        dropCable.position.copy(chainPos);
        dropCable.position.y += 0.88;
        group.add(rail, dropCable);
      });
    }
  };

  // Zephyr Haven <-> Cloudspire (Shattered Mid-Span Brass-Chain Bridge)
  addBrassSuspensionBridge(
    new THREE.Vector3(242 - cx, 19 - hubElevY, -52 - cz),
    new THREE.Vector3(318 - cx, 24 - hubElevY, -74 - cz),
    true
  );
  // Cloudspire <-> Halcyon Crown (Intact Catenary Brass-Chain Bridge over Sky Chasm)
  addBrassSuspensionBridge(
    new THREE.Vector3(318 - cx, 25 - hubElevY, -74 - cz),
    new THREE.Vector3(404 - cx, 27 - hubElevY, -64 - cz),
    false
  );

  // --- 3. Uninhabited Miniature Drifting Rock Islets & Ambient Sky-Cruiser Fleet ---
  for (let m = 0; m < 14; m++) {
    const mx = 195 + hash2D(m * 3.1, 8.7) * 260 - cx;
    const mz = -165 + hash2D(14.2, m * 2.7) * 185 - cz;
    const my = 15 + hash2D(m, 51) * 18 - hubElevY;
    const tooClose = def.settlements?.some(
      (s) => Math.hypot(mx + cx - s.position[0], mz + cz - s.position[1]) < 18
    );
    if (tooClose) continue;
    const mini = buildFloatingIslandBody(1.8 + hash2D(m, 9) * 1.6, 3.8 + hash2D(m, 12) * 2.5, m + 4, false, false);
    mini.position.set(mx, my, mz);
    group.add(mini);
    bobbingShips.push({ obj: mini, baseY: my, phase: m * 1.15 });
  }

  const roamingFleet = createSkyGalleon(woodMat, sailMat, brassMat, aetherGlowMat, 1.0);
  group.add(roamingFleet);
  patrolAgents.push({
    obj: roamingFleet,
    centerX: cx + 10,
    centerZ: cz - 14,
    radius: 36,
    phase: 0.5,
    speed: 0.22,
    skyY: 25.5,
  });

  // --- 4. The Fallen Crown: Big Crashed Sky-Island Grounded in the Ocean Beneath Cloudspire ---
  const fallenGroup = new THREE.Group();
  fallenGroup.position.set(0, -hubElevY, 0);
  group.add(fallenGroup);

  const deadStoneMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    roughness: 0.92,
    flatShading: true,
  });
  const crackedMarbleMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.78,
    flatShading: true,
  });
  const foamRingMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.42,
    roughness: 0.3,
  });

  // Foaming impact crater shelf in the ocean
  const foamRing = new THREE.Mesh(new THREE.RingGeometry(19.5, 24.5, 28), foamRingMat);
  foamRing.rotation.x = -Math.PI / 2;
  foamRing.position.y = 0.16;
  fallenGroup.add(foamRing);

  // Tilted massive crashed island hull that no longer rises
  const fallenHull = new THREE.Group();
  fallenHull.position.set(-4, 1.6, 5);
  fallenHull.rotation.z = 0.16;
  fallenHull.rotation.x = -0.09;
  fallenGroup.add(fallenHull);

  const hullMass = new THREE.Mesh(new THREE.CylinderGeometry(16.5, 19.8, 4.4, 9), deadStoneMat);
  hullMass.position.y = 0.4;
  hullMass.receiveShadow = true;
  hullMass.castShadow = true;
  const upperDeck = new THREE.Mesh(new THREE.CylinderGeometry(13.8, 15.6, 1.8, 9), crackedMarbleMat);
  upperDeck.position.y = 3.1;
  upperDeck.receiveShadow = true;
  fallenHull.add(hullMass, upperDeck);

  // Ruined tilted temple tower + snapped marble colonnades
  const brokenTower = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.6, 6.2, 8), crackedMarbleMat);
  brokenTower.position.set(2.2, 6.2, -1.8);
  brokenTower.rotation.z = -0.22;
  fallenHull.add(brokenTower);

  for (let p = 0; p < 7; p++) {
    const ang = (p / 7) * Math.PI * 2;
    const hCol = 2.6 + hash2D(p, 33) * 2.8;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, hCol, 6), crackedMarbleMat);
    col.position.set(Math.cos(ang) * 9.5, 3.8 + hCol * 0.4, Math.sin(ang) * 9.5);
    col.rotation.z = (hash2D(p, 71) - 0.5) * 0.45;
    col.rotation.x = (hash2D(71, p) - 0.5) * 0.35;
    fallenHull.add(col);
  }

  // Darkened dead wind-core crystal embedded in the fallen slab
  const deadCore = new THREE.Mesh(
    new THREE.OctahedronGeometry(2.2, 0),
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.16,
      roughness: 0.65,
    })
  );
  deadCore.position.set(-3.5, 4.8, 2.2);
  fallenHull.add(deadCore);

  // Snapped heavy brass anchor chains dangling down from Cloudspire & resting on the crater below
  [
    [-8, 6],
    [7, -5],
    [1, 9],
  ].forEach(([ax, az]) => {
    const upperChain = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 10.5, 5), brassMat);
    upperChain.position.set(ax, hubElevY - 12.5, az);
    upperChain.rotation.z = 0.08;
    const lowerStub = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 3.8, 5), brassMat);
    lowerStub.position.set(ax * 0.85, 3.2, az * 0.85);
    lowerStub.rotation.z = 0.55;
    fallenGroup.add(upperChain, lowerStub);
  });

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
  };
}
