import * as THREE from 'three';
import { EquipSlot, GearItem, HeroClassId, HeroGender } from '../types/game';
import { OUTFITS, RARITY_CONFIG } from '../data/gameData';

export interface HeroAppearanceConfig {
  heroClass: HeroClassId;
  gender?: HeroGender;
  outfitId: string;
  equipped: Record<EquipSlot, GearItem | null>;
}

export interface HeroRig {
  root: THREE.Group;
  headGroup: THREE.Group;
  legL: THREE.Group;
  legR: THREE.Group;
  armL: THREE.Group;
  armR: THREE.Group;
  cloakMesh: THREE.Mesh;
  offhandFloat: THREE.Group | null;
  textures: THREE.Texture[];
}

export function disposeHeroObjectTree(root: THREE.Object3D, textures: THREE.Texture[] = []): void {
  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh || (obj as THREE.Points).isPoints) {
      const m = obj as THREE.Mesh;
      m.geometry.dispose();
      if (Array.isArray(m.material)) {
        m.material.forEach((mat) => mat.dispose());
      } else {
        m.material.dispose();
      }
    }
  });
  textures.forEach((t) => t.dispose());
}

/**
 * Generates a high-resolution painted anime-fantasy face CanvasTexture
 * mapped onto the front hemisphere (center u=0.5 faces +X before -90deg Y rotation).
 */
function createHeroFaceTexture(
  heroClass: HeroClassId,
  gender: HeroGender,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const isGirl = gender === 'girl';
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Base warm porcelain skin + soft chin/brow warmth
  ctx.fillStyle = '#FFE8DC';
  ctx.fillRect(0, 0, 512, 512);

  const faceWarmGrad = ctx.createRadialGradient(256, 252, 20, 256, 265, 165);
  faceWarmGrad.addColorStop(0, '#FFF1E8');
  faceWarmGrad.addColorStop(0.7, '#FFE5D6');
  faceWarmGrad.addColorStop(1, '#F5CEBA');
  ctx.fillStyle = faceWarmGrad;
  ctx.fillRect(110, 120, 292, 270);

  // Eye colors by hero class
  const irisTop = heroClass === 'mage' ? '#0284C7' : '#BE123C';
  const irisMid = heroClass === 'mage' ? '#38BDF8' : '#F43F5E';
  const irisBot = heroClass === 'mage' ? '#BAE6FD' : '#FDA4AF';

  // Draw crisp, expressive stylized anime eyes centered around x = 256 ± 36, y = 260
  const drawEye = (cx: number, cy: number, side: -1 | 1) => {
    ctx.save();
    ctx.translate(cx, cy);

    // Subtle upper eyelid shadow
    ctx.fillStyle = 'rgba(180, 110, 95, 0.22)';
    ctx.beginPath();
    ctx.ellipse(0, -13, 18, 8, side * 0.08, Math.PI, Math.PI * 2);
    ctx.fill();

    // Sclera (bright white almond shape)
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(0, 1, 15.5, 16.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Iris clipped inside sclera
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 1, 15, 16, 0, 0, Math.PI * 2);
    ctx.clip();

    const irisGrad = ctx.createLinearGradient(0, -14, 0, 17);
    irisGrad.addColorStop(0, irisTop);
    irisGrad.addColorStop(0.55, irisMid);
    irisGrad.addColorStop(1, irisBot);
    ctx.fillStyle = irisGrad;
    ctx.beginPath();
    ctx.ellipse(-side * 1.2, 2, 11.5, 13.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Deep pupil
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.ellipse(-side * 1.2, 1, 5.2, 6.4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Glowing lower crescent reflection
    ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.beginPath();
    ctx.ellipse(-side * 1.2, 10.5, 6.5, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Crisp upper eyelash stroke
    ctx.strokeStyle = '#1E1B24';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 3, 17.5, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();

    // Outer lash flick
    ctx.lineWidth = isGirl ? 4.2 : 3.2;
    ctx.beginPath();
    ctx.moveTo(side * 15, -6);
    ctx.lineTo(side * (isGirl ? 24 : 20), isGirl ? -12 : -10);
    ctx.stroke();

    // Lower lash soft line
    ctx.strokeStyle = 'rgba(30, 27, 36, 0.45)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 2, 16, Math.PI * 0.25, Math.PI * 0.75);
    ctx.stroke();

    // Twin specular catchlights
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-5.5, -5.5, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(5.2, 6.2, 2.1, 0, Math.PI * 2);
    ctx.fill();

    // Delicate arched eyebrow
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-13, -24);
    ctx.quadraticCurveTo(0, -29, 13, -23);
    ctx.stroke();

    ctx.restore();
  };

  drawEye(222, 256, -1);
  drawEye(290, 256, 1);

  // Soft airbrushed rosy cheek blushes
  const drawBlush = (bx: number, by: number) => {
    const blushGrad = ctx.createRadialGradient(bx, by, 2, bx, by, 20);
    blushGrad.addColorStop(0, 'rgba(251, 113, 133, 0.48)');
    blushGrad.addColorStop(1, 'rgba(251, 113, 133, 0)');
    ctx.fillStyle = blushGrad;
    ctx.beginPath();
    ctx.ellipse(bx, by, 18, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  drawBlush(206, 282);
  drawBlush(306, 282);

  // Subtle nose accent shadow
  ctx.fillStyle = 'rgba(190, 115, 95, 0.45)';
  ctx.beginPath();
  ctx.ellipse(256, 276, 2.2, 1.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Confident warm anime smile
  ctx.strokeStyle = '#9A3412';
  ctx.lineWidth = 2.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(246, 294);
  ctx.quadraticCurveTo(256, 302, 266, 294);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

export function buildEquippedHero3D(
  cfg: HeroAppearanceConfig,
  maxAnisotropy = 4
): HeroRig {
  const outfit = OUTFITS.find((o) => o.id === cfg.outfitId) ?? OUTFITS[0];
  const gender: HeroGender = cfg.gender === 'girl' ? 'girl' : 'boy';
  const isGirl = gender === 'girl';
  const root = new THREE.Group();
  const textures: THREE.Texture[] = [];

  const faceTex = createHeroFaceTexture(cfg.heroClass, gender, maxAnisotropy);
  textures.push(faceTex);

  const faceMat = new THREE.MeshStandardMaterial({
    map: faceTex,
    roughness: 0.62,
    metalness: 0.02,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xffe8dc,
    roughness: 0.62,
    metalness: 0.02,
  });
  const whiteMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.45,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: outfit.hairColor,
    roughness: 0.46,
    metalness: 0.12,
  });
  const hairHighlightMat = new THREE.MeshStandardMaterial({
    color: outfit.hairColor,
    emissive: 0xffffff,
    emissiveIntensity: 0.14,
    roughness: 0.34,
    metalness: 0.16,
  });
  const tunicMat = new THREE.MeshStandardMaterial({
    color: outfit.tunicColor,
    roughness: 0.68,
    metalness: 0.08,
  });
  const cloakMat = new THREE.MeshStandardMaterial({
    color: outfit.cloakColor,
    roughness: 0.66,
    metalness: 0.08,
    side: THREE.DoubleSide,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    roughness: 0.25,
    metalness: 0.86,
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xdbeafe,
    roughness: 0.24,
    metalness: 0.84,
  });
  const darkSlateMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.45,
    metalness: 0.48,
  });
  const leatherMat = new THREE.MeshStandardMaterial({
    color: 0x6b3f2e,
    roughness: 0.78,
  });
  const beltMat = new THREE.MeshStandardMaterial({
    color: 0x78350f,
    roughness: 0.7,
  });

  const { weapon, offhand, helm, armor, boots } = cfg.equipped;
  const isMageClass = cfg.heroClass === 'mage';

  // Soft ground contact shadow
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.64, 20),
    new THREE.MeshBasicMaterial({
      color: 0x060a14,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.025;
  root.add(shadow);

  // ============================================================
  // 1. SCULPTED LEGS & BOOTS (hip pivot at y = 0.6)
  // ============================================================
  const makeLeg = (side: -1 | 1): THREE.Group => {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.135, 0.6, 0);

    const thigh = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.082, 0.18, 6, 10),
      darkSlateMat
    );
    thigh.position.y = -0.14;
    thigh.castShadow = true;
    legPivot.add(thigh);

    if (boots) {
      const bootRarityColor = new THREE.Color(RARITY_CONFIG[boots.rarity].hex);
      const greaveMat = new THREE.MeshStandardMaterial({
        color: boots.classVariant === 'mage' ? 0x2563eb : 0x4338ca,
        roughness: 0.3,
        metalness: 0.66,
      });
      const trimMat = new THREE.MeshStandardMaterial({
        color: bootRarityColor,
        emissive: bootRarityColor,
        emissiveIntensity: 0.32,
        roughness: 0.25,
        metalness: 0.78,
      });

      const shin = new THREE.Mesh(
        new THREE.CylinderGeometry(0.095, 0.082, 0.27, 10),
        greaveMat
      );
      shin.position.set(0, -0.37, 0.01);
      shin.castShadow = true;
      const kneeGuard = new THREE.Mesh(
        new THREE.SphereGeometry(0.095, 10, 8, 0, Math.PI, 0, Math.PI * 0.7),
        steelMat
      );
      kneeGuard.position.set(0, -0.25, 0.045);
      const trimBand = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.018, 6, 12), trimMat);
      trimBand.rotation.x = Math.PI / 2;
      trimBand.position.set(0, -0.29, 0.01);

      const foot = new THREE.Mesh(new THREE.CapsuleGeometry(0.078, 0.13, 6, 10), greaveMat);
      foot.rotation.x = Math.PI / 2;
      foot.position.set(0, -0.53, 0.06);
      foot.castShadow = true;

      const toePlate = new THREE.Mesh(new THREE.SphereGeometry(0.076, 8, 8), steelMat);
      toePlate.scale.set(1.0, 0.75, 1.1);
      toePlate.position.set(0, -0.54, 0.145);

      legPivot.add(shin, kneeGuard, trimBand, foot, toePlate);
    } else {
      const bootShaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.088, 0.076, 0.25, 10),
        leatherMat
      );
      bootShaft.position.set(0, -0.37, 0.01);
      bootShaft.castShadow = true;

      const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.02, 6, 12), leatherMat);
      cuff.rotation.x = Math.PI / 2;
      cuff.position.set(0, -0.26, 0.01);

      const foot = new THREE.Mesh(new THREE.CapsuleGeometry(0.074, 0.12, 6, 10), leatherMat);
      foot.rotation.x = Math.PI / 2;
      foot.position.set(0, -0.53, 0.05);
      foot.castShadow = true;

      legPivot.add(bootShaft, cuff, foot);
    }

    return legPivot;
  };

  const legL = makeLeg(1);
  const legR = makeLeg(-1);
  root.add(legL, legR);

  // ============================================================
  // 2. TAILORED HEROIC TORSO, FLARING CAPE & ARMOR
  // ============================================================
  const tunicUpper = new THREE.Mesh(
    new THREE.CylinderGeometry(isGirl ? 0.205 : 0.225, isGirl ? 0.23 : 0.25, 0.42, 12),
    tunicMat
  );
  tunicUpper.position.y = 0.94;
  tunicUpper.castShadow = true;
  root.add(tunicUpper);

  // Tailored flared coat skirt around hips (wider battle-skirt for Girl)
  const coatSkirt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, isGirl ? 0.42 : 0.35, isGirl ? 0.32 : 0.28, 12, 1, false),
    tunicMat
  );
  coatSkirt.position.y = isGirl ? 0.62 : 0.64;
  coatSkirt.castShadow = true;
  root.add(coatSkirt);

  // Cravat collar & gold crest clasp
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.06, 8, 16), whiteMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 1.15, 0.01);
  collar.castShadow = true;

  const cravatFront = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.22, 6), whiteMat);
  cravatFront.rotation.x = Math.PI;
  cravatFront.position.set(0, 1.0, 0.23);

  const collarBrooch = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), goldMat);
  collarBrooch.position.set(0, 1.11, 0.26);
  root.add(collar, cravatFront, collarBrooch);

  // Leather sash belt + gold buckle
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.252, 0.262, 0.085, 12), beltMat);
  belt.position.y = 0.74;
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.085, 0.05), goldMat);
  buckle.position.set(0, 0.74, 0.25);
  root.add(belt, buckle);

  // Flowing Flared Half-Cape (CylinderGeometry open arc around back!)
  const cloakGeo = new THREE.CylinderGeometry(
    0.24,
    0.5,
    0.84,
    14,
    1,
    true,
    Math.PI * 0.6,
    Math.PI * 0.8
  );
  const cloakMesh = new THREE.Mesh(cloakGeo, cloakMat);
  cloakMesh.position.set(0, 0.76, -0.04);
  cloakMesh.rotation.x = 0.14;
  cloakMesh.castShadow = true;
  root.add(cloakMesh);

  // Equipped Chestplate & Floating Beveled Pauldrons
  if (armor) {
    const armorRarityColor = new THREE.Color(RARITY_CONFIG[armor.rarity].hex);
    const plateMat = new THREE.MeshStandardMaterial({
      color: armor.classVariant === 'mage' ? 0xe0f2fe : 0xf1f5f9,
      roughness: 0.24,
      metalness: 0.76,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: armorRarityColor,
      emissive: armorRarityColor,
      emissiveIntensity: 0.28,
      roughness: 0.26,
      metalness: 0.78,
    });

    const chestCuirass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.245, 0.23, 0.34, 12),
      plateMat
    );
    chestCuirass.position.set(0, 0.94, 0.02);
    chestCuirass.scale.set(1.06, 1, 0.96);
    chestCuirass.castShadow = true;

    const chestSigil = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 0.06), trimMat);
    chestSigil.position.set(0, 0.95, 0.24);
    const chestGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.058, 0), goldMat);
    chestGem.position.set(0, 0.97, 0.28);
    root.add(chestCuirass, chestSigil, chestGem);

    [-1, 1].forEach((side) => {
      const pauldron = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58),
        plateMat
      );
      pauldron.position.set(side * 0.33, 1.09, 0);
      pauldron.rotation.z = -side * 0.38;
      pauldron.castShadow = true;

      const pTrim = new THREE.Mesh(new THREE.TorusGeometry(0.168, 0.024, 6, 14), trimMat);
      pTrim.position.set(side * 0.33, 1.05, 0);
      pTrim.rotation.x = Math.PI / 2;
      pTrim.rotation.y = side * 0.38;

      const pFin = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 5), goldMat);
      pFin.position.set(side * 0.39, 1.18, 0);
      pFin.rotation.z = -side * 0.5;

      root.add(pauldron, pTrim, pFin);
    });
  }

  // ============================================================
  // 3. EXPRESSIVE ANIME-RPG HEAD, LAYERED HAIR & HELM (y ~ 1.50)
  // ============================================================
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.5, 0.02);
  root.add(headGroup);

  // Smooth sculpted head sphere rotated -PI/2 around Y so CanvasTexture u=0.5 faces +Z
  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.365, 24, 18), faceMat);
  headMesh.rotation.y = -Math.PI / 2;
  headMesh.scale.set(0.96, 0.96, 1.03);
  headMesh.castShadow = true;
  headGroup.add(headMesh);

  // Layered Stylized Hair Crown + Sweeping Bangs + Flowing Back Hair
  const hairCrown = new THREE.Mesh(
    new THREE.SphereGeometry(0.395, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.64),
    hairMat
  );
  hairCrown.position.set(0, 0.045, -0.025);
  hairCrown.rotation.x = -0.34;
  hairCrown.castShadow = true;
  headGroup.add(hairCrown);

  // Glossy anime hair sheen ring
  const hairSheen = new THREE.Mesh(
    new THREE.TorusGeometry(0.32, 0.028, 6, 18, Math.PI * 0.85),
    hairHighlightMat
  );
  hairSheen.position.set(0, 0.25, 0.06);
  hairSheen.rotation.x = -0.95;
  hairSheen.rotation.z = Math.PI * 0.075;
  headGroup.add(hairSheen);

  // Sculpted back hair mantle (long flowing hair for Girl, cropped for Boy)
  const backHair = new THREE.Mesh(
    new THREE.CylinderGeometry(
      0.36,
      isGirl ? 0.48 : 0.4,
      isGirl ? 0.74 : 0.42,
      14,
      1,
      false,
      Math.PI * 0.46,
      Math.PI * 1.08
    ),
    hairMat
  );
  backHair.position.set(0, isGirl ? -0.22 : -0.09, -0.06);
  backHair.rotation.x = 0.14;
  backHair.castShadow = true;
  headGroup.add(backHair);

  if (isGirl) {
    [-1, 1].forEach((side) => {
      const sideLock = new THREE.Mesh(
        new THREE.ConeGeometry(0.085, 0.54, 7),
        hairMat
      );
      sideLock.position.set(side * 0.31, -0.18, 0.14);
      sideLock.rotation.x = Math.PI;
      sideLock.rotation.z = side * 0.12;
      sideLock.castShadow = true;
      headGroup.add(sideLock);
    });
  }

  // Tapered swooping front bangs above brow (leaves eyes 100% open & readable)
  [-0.19, -0.06, 0.08, 0.2].forEach((bx, idx) => {
    const bang = new THREE.Mesh(
      new THREE.ConeGeometry(idx === 1 || idx === 2 ? 0.095 : 0.088, 0.22, 6),
      hairMat
    );
    bang.position.set(bx, 0.22, 0.295 - Math.abs(bx) * 0.16);
    bang.rotation.x = Math.PI - 0.3;
    bang.rotation.z = -bx * 0.55;
    headGroup.add(bang);
  });

  // Tapered cheek-framing side hair locks
  [-1, 1].forEach((side) => {
    const lock = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.28, 6, 8), hairMat);
    lock.position.set(side * 0.34, -0.08, 0.13);
    lock.rotation.z = side * 0.12;
    lock.rotation.x = 0.12;
    lock.castShadow = true;
    headGroup.add(lock);
  });

  // Sculpted Ears (Fox Ears or Human Ears)
  if (outfit.earStyle === 'fox') {
    const innerEarMat = new THREE.MeshStandardMaterial({
      color: 0xf9a8d4,
      roughness: 0.65,
    });
    [-1, 1].forEach((side) => {
      const earOuter = new THREE.Mesh(new THREE.ConeGeometry(0.125, 0.32, 6), hairMat);
      earOuter.scale.set(1.0, 1.0, 0.62);
      earOuter.position.set(side * 0.23, 0.42, 0.0);
      earOuter.rotation.z = -side * 0.28;
      earOuter.rotation.y = side * 0.28;
      earOuter.castShadow = true;

      const earInner = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.21, 6), innerEarMat);
      earInner.scale.set(1.0, 1.0, 0.55);
      earInner.position.set(side * 0.23, 0.4, 0.032);
      earInner.rotation.z = -side * 0.28;
      earInner.rotation.y = side * 0.28;
      headGroup.add(earOuter, earInner);
    });
  } else {
    [-1, 1].forEach((side) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), skinMat);
      ear.scale.set(0.65, 1.05, 0.85);
      ear.position.set(side * 0.365, -0.02, 0.0);
      headGroup.add(ear);
    });
  }

  // Equipped Helm Crest OR Outfit Accessory
  if (helm) {
    const helmRarityColor = new THREE.Color(RARITY_CONFIG[helm.rarity].hex);
    const helmMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      roughness: 0.24,
      metalness: 0.82,
    });
    const helmGemMat = new THREE.MeshStandardMaterial({
      color: helmRarityColor,
      emissive: helmRarityColor,
      emissiveIntensity: 0.68,
      roughness: 0.16,
    });

    const circlet = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.038, 8, 22), helmMat);
    circlet.rotation.x = Math.PI / 2 - 0.15;
    circlet.position.set(0, 0.22, 0.0);

    const browCrest = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.18, 5), helmMat);
    browCrest.position.set(0, 0.28, 0.36);
    browCrest.rotation.x = -0.2;

    const browGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), helmGemMat);
    browGem.position.set(0, 0.24, 0.41);
    headGroup.add(circlet, browCrest, browGem);

    // Swept metallic temple wings
    [-1, 1].forEach((side) => {
      const wing = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.34, 5), steelMat);
      wing.position.set(side * 0.44, 0.29, 0.02);
      wing.rotation.z = -side * 1.05;
      wing.rotation.y = -side * 0.3;

      const wingGlow = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.22, 4), helmGemMat);
      wingGlow.position.set(side * 0.5, 0.34, 0.0);
      wingGlow.rotation.z = -side * 1.05;
      headGroup.add(wing, wingGlow);
    });

    if (helm.classVariant === 'swordsman') {
      const plume = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.28, 5, 8), helmGemMat);
      plume.rotation.x = Math.PI / 2 - 0.2;
      plume.position.set(0, 0.44, -0.04);
      headGroup.add(plume);
    }
  } else {
    if (outfit.accessory === 'blossom') {
      const petalMat = new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.4 });
      const flower = new THREE.Group();
      flower.position.set(0.28, 0.25, 0.24);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const p = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 6), petalMat);
        p.scale.set(1.0, 1.0, 0.5);
        p.position.set(Math.cos(a) * 0.06, Math.sin(a) * 0.06, 0);
        flower.add(p);
      }
      const center = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), goldMat);
      center.position.z = 0.025;
      flower.add(center);
      headGroup.add(flower);
    } else if (outfit.accessory === 'crown') {
      const crownRing = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.19, 0.12, 8), goldMat);
      crownRing.position.set(0, 0.41, 0.01);
      const crownGem = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.05, 0),
        new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xf43f5e, emissiveIntensity: 0.5 })
      );
      crownGem.position.set(0, 0.42, 0.21);
      headGroup.add(crownRing, crownGem);
    } else if (outfit.accessory === 'ribbon') {
      const ribMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.35 });
      const bowL = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.16, 6), ribMat);
      bowL.rotation.z = Math.PI / 2 - 0.25;
      bowL.position.set(0.18, 0.31, 0.15);
      const bowR = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.16, 6), ribMat);
      bowR.rotation.z = -Math.PI / 2 - 0.25;
      bowR.position.set(0.32, 0.27, 0.13);
      headGroup.add(bowL, bowR);
    } else if (outfit.accessory === 'feather') {
      const plumMat = new THREE.MeshStandardMaterial({ color: 0x34d399, roughness: 0.4 });
      const plume = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.24, 6, 8), plumMat);
      plume.position.set(0.26, 0.36, 0.08);
      plume.rotation.z = -0.5;
      headGroup.add(plume);
    }
  }

  // ============================================================
  // 4. ARTICULATED ARMS, PRIMARY WEAPON & OFFHAND RELIC
  // ============================================================
  const makeArm = (side: -1 | 1): THREE.Group => {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.32, 1.03, 0);

    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.18, 6, 8), tunicMat);
    sleeve.position.y = -0.13;
    sleeve.castShadow = true;

    const handMat = armor ? steelMat : skinMat;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), handMat);
    hand.position.y = -0.28;
    armPivot.add(sleeve, hand);
    return armPivot;
  };

  const armR = makeArm(-1);
  const armL = makeArm(1);
  root.add(armR, armL);

  // Right-Hand Weapon
  const weaponGroup = new THREE.Group();
  weaponGroup.position.set(0, -0.29, 0.05);
  armR.add(weaponGroup);

  const showStaff = weapon
    ? weapon.classVariant === 'mage' || (weapon.classVariant === 'neutral' && isMageClass)
    : isMageClass;

  if (showStaff) {
    const shaftMat = weapon ? goldMat : leatherMat;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 1.28, 8), shaftMat);
    shaft.rotation.x = Math.PI / 2 - 0.32;
    shaft.position.set(0, 0.14, 0.34);
    shaft.castShadow = true;
    weaponGroup.add(shaft);

    const orbHex = weapon ? RARITY_CONFIG[weapon.rarity].hex : '#93C5FD';
    const orbColor = new THREE.Color(orbHex);
    const orbMat = new THREE.MeshStandardMaterial({
      color: orbColor,
      emissive: orbColor,
      emissiveIntensity: weapon ? 0.78 : 0.25,
      roughness: 0.16,
    });

    if (weapon) {
      const sunRing = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.026, 8, 18), goldMat);
      sunRing.position.set(0, 0.38, 0.94);
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 1), orbMat);
      orb.position.set(0, 0.38, 0.94);
      const prongL = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.14, 5), goldMat);
      prongL.position.set(-0.14, 0.42, 0.94);
      prongL.rotation.z = 0.45;
      const prongR = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.14, 5), goldMat);
      prongR.position.set(0.14, 0.42, 0.94);
      prongR.rotation.z = -0.45;
      weaponGroup.add(sunRing, orb, prongL, prongR);
    } else {
      const tipGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), orbMat);
      tipGem.position.set(0, 0.35, 0.89);
      weaponGroup.add(tipGem);
    }
  } else {
    const bladeRarityHex = weapon ? RARITY_CONFIG[weapon.rarity].hex : '#A16207';
    const bladeColor = new THREE.Color(bladeRarityHex);
    const bladeMat = weapon
      ? new THREE.MeshStandardMaterial({
          color: 0xf8fafc,
          emissive: bladeColor,
          emissiveIntensity: 0.24,
          roughness: 0.2,
          metalness: 0.9,
        })
      : leatherMat;
    const guardMat = weapon ? goldMat : beltMat;

    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.03, 0.24, 8), beltMat);
    handle.rotation.x = Math.PI / 2 - 0.35;
    handle.position.set(0, -0.02, 0.06);

    const pommel = new THREE.Mesh(new THREE.OctahedronGeometry(0.048, 0), guardMat);
    pommel.position.set(0, -0.06, -0.06);

    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.065), guardMat);
    guard.position.set(0, 0.06, 0.2);
    guard.rotation.x = -0.35;

    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(weapon ? 0.11 : 0.088, 0.032, weapon ? 0.94 : 0.78),
      bladeMat
    );
    blade.position.set(0, 0.23, 0.64);
    blade.rotation.x = -0.35;
    blade.castShadow = true;

    const bladeTip = new THREE.Mesh(new THREE.ConeGeometry(0.062, 0.16, 4), bladeMat);
    bladeTip.rotation.x = Math.PI / 2 - 0.35;
    bladeTip.rotation.z = Math.PI / 4;
    bladeTip.position.set(0, 0.4, 1.12);

    weaponGroup.add(handle, pommel, guard, blade, bladeTip);
    if (weapon) {
      const fullerGem = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.048, 0),
        new THREE.MeshStandardMaterial({
          color: bladeColor,
          emissive: bladeColor,
          emissiveIntensity: 0.7,
        })
      );
      fullerGem.position.set(0, 0.08, 0.23);
      weaponGroup.add(fullerGem);
    }
  }

  // Left-Hand Offhand Gear (Shield or Floating Arcane Grimoire)
  let offhandFloat: THREE.Group | null = null;
  if (offhand) {
    const offRarityColor = new THREE.Color(RARITY_CONFIG[offhand.rarity].hex);
    const offAccentMat = new THREE.MeshStandardMaterial({
      color: offRarityColor,
      emissive: offRarityColor,
      emissiveIntensity: 0.35,
      roughness: 0.26,
      metalness: 0.58,
    });

    const isShield =
      offhand.classVariant === 'swordsman' ||
      (offhand.classVariant === 'neutral' && !isMageClass);

    if (isShield) {
      const shield = new THREE.Group();
      shield.position.set(0.11, -0.22, 0.08);
      shield.rotation.y = Math.PI / 2 - 0.25;

      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.05, 6), steelMat);
      rim.rotation.x = Math.PI / 2;
      rim.scale.set(1.0, 1.0, 1.25);
      rim.castShadow = true;

      const face = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.13, 0.062, 6), offAccentMat);
      face.rotation.x = Math.PI / 2;
      face.scale.set(1.0, 1.0, 1.25);

      const boss = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), goldMat);
      boss.position.z = 0.04;
      shield.add(rim, face, boss);
      armL.add(shield);
    } else {
      offhandFloat = new THREE.Group();
      offhandFloat.position.set(0.68, 1.3, 0.14);
      offhandFloat.rotation.set(0.28, -0.38, -0.12);

      const coverL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.32, 0.04), offAccentMat);
      coverL.position.set(-0.11, 0, 0);
      coverL.rotation.y = 0.28;
      const coverR = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.32, 0.04), offAccentMat);
      coverR.position.set(0.11, 0, 0);
      coverR.rotation.y = -0.28;
      const pages = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.27, 0.03), whiteMat);
      pages.position.z = 0.02;
      const runeOrb = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.06, 0),
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x38bdf8,
          emissiveIntensity: 0.78,
        })
      );
      runeOrb.position.set(0, 0.22, 0.08);
      offhandFloat.add(coverL, coverR, pages, runeOrb);
      root.add(offhandFloat);
    }
  }

  return { root, headGroup, legL, legR, armL, armR, cloakMesh, offhandFloat, textures };
}
