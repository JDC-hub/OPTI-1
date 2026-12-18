import * as THREE from 'three';
import { getTerrainHeight } from './terrainMath';

export interface SurfaceGeographyLabelDef {
  id: string;
  text: string;
  kind: 'ocean' | 'sea' | 'river' | 'landmass';
  position: [number, number];
  /** Plane width / depth in world units */
  size: [number, number];
  /** Horizontal Y-plane rotation in radians */
  rotY: number;
  /** If tied to a continent, hides on surface when continent is locked/shrouded */
  continentId?: string;
}

export const SURFACE_GEOGRAPHY_LABELS: SurfaceGeographyLabelDef[] = [
  // Oceans, Seas & Straits
  {
    id: 'ocean_abyssal_breach',
    text: 'ABYSSAL BREACH OCEAN',
    kind: 'ocean',
    position: [132, -148],
    size: [92, 16],
    rotY: 0.03,
  },
  {
    id: 'ocean_sunward',
    text: 'SUNWARD OCEAN',
    kind: 'ocean',
    position: [548, 126],
    size: [78, 14],
    rotY: -0.18,
  },
  {
    id: 'sea_western_ember',
    text: 'WESTERN EMBER SEA',
    kind: 'sea',
    position: [-215, 62],
    size: [72, 13],
    rotY: 0.22,
  },
  {
    id: 'sea_pelagos_sound',
    text: 'PELAGOS SOUND',
    kind: 'sea',
    position: [-156, -96],
    size: [62, 12],
    rotY: -0.2,
  },
  {
    id: 'sea_amberfin_strait',
    text: 'AMBERFIN STRAIT',
    kind: 'sea',
    position: [122, 54],
    size: [60, 11],
    rotY: -0.32,
  },
  {
    id: 'sea_solstice_gulf',
    text: 'SOLSTICE GULF',
    kind: 'sea',
    position: [108, -22],
    size: [48, 10],
    rotY: 0.14,
  },
  {
    id: 'sea_aetheris_sky',
    text: 'AETHERIS SKY-SEA',
    kind: 'sea',
    position: [318, -146],
    size: [68, 12],
    rotY: 0.0,
  },
  {
    id: 'sea_vaelor_sound',
    text: 'VAELOR FREE SOUND',
    kind: 'sea',
    position: [-102, 168],
    size: [62, 11],
    rotY: 0.14,
  },
  // Rivers, Estuaries, Gorges & Lakes
  {
    id: 'river_pelagos_grand',
    text: 'GRAND PELAGOS RIVER',
    kind: 'river',
    position: [-12, 39],
    size: [34, 6.2],
    rotY: -1.24,
    continentId: 'water',
  },
  {
    id: 'river_golden_horn',
    text: 'GOLDEN HORN ESTUARY',
    kind: 'river',
    position: [-73, 52],
    size: [26, 5.4],
    rotY: 0.96,
    continentId: 'water',
  },
  {
    id: 'river_reedmere_lake',
    text: 'REEDMERE LAKE',
    kind: 'river',
    position: [-2, -2],
    size: [20, 4.8],
    rotY: 0,
    continentId: 'water',
  },
  {
    id: 'river_silvermere_lake',
    text: 'SILVERMERE LAKE',
    kind: 'river',
    position: [-58, 4],
    size: [18, 4.5],
    rotY: 0.08,
    continentId: 'water',
  },
  {
    id: 'river_stonevein_gorge',
    text: 'STONEVEIN GORGE',
    kind: 'river',
    position: [260, 130],
    size: [44, 7.6],
    rotY: 0.12,
    continentId: 'earth',
  },
  // Landmass surface names engraved onto terrain/water plane
  {
    id: 'land_pelagos',
    text: 'PELAGOS',
    kind: 'landmass',
    position: [-38, 10],
    size: [52, 12],
    rotY: 0,
    continentId: 'water',
  },
  {
    id: 'land_terravora',
    text: 'TERRAVORA',
    kind: 'landmass',
    position: [328, 162],
    size: [72, 15],
    rotY: 0,
    continentId: 'earth',
  },
  {
    id: 'land_aetheris',
    text: 'AETHERIS ARCHIPELAGO',
    kind: 'landmass',
    position: [320, -76],
    size: [64, 12],
    rotY: 0,
    continentId: 'air',
  },
  {
    id: 'land_vaelor',
    text: 'VAELOR',
    kind: 'landmass',
    position: [25, 196],
    size: [42, 10],
    rotY: 0,
    continentId: 'free_city',
  },
  {
    id: 'land_pyrothar',
    text: 'PYROTHAR',
    kind: 'landmass',
    position: [-368, 8],
    size: [68, 14],
    rotY: 0,
    continentId: 'fire',
  },
  {
    id: 'land_solis',
    text: 'SOLIS-AURELIA',
    kind: 'landmass',
    position: [595, -24],
    size: [66, 13],
    rotY: 0,
    continentId: 'light_center',
  },
];

function drawCartographicLabel(
  canvas: HTMLCanvasElement,
  text: string,
  kind: SurfaceGeographyLabelDef['kind']
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  const fontFamily = '"Silkscreen", "JetBrains Mono", monospace';

  if (kind === 'ocean' || kind === 'sea') {
    ctx.font =
      kind === 'ocean'
        ? `700 44px ${fontFamily}`
        : `700 38px ${fontFamily}`;
    ctx.lineJoin = 'round';
    ctx.lineWidth = kind === 'ocean' ? 10 : 9;
    ctx.strokeStyle = 'rgba(4, 16, 34, 0.92)';
    ctx.strokeText(text, cx, cy - 4);
    ctx.fillStyle =
      kind === 'ocean' ? 'rgba(186, 230, 253, 0.96)' : 'rgba(125, 211, 252, 0.94)';
    ctx.fillText(text, cx, cy - 4);

    // Crisp pixel wave underline
    ctx.fillStyle = 'rgba(125, 211, 252, 0.5)';
    ctx.fillRect(120, Math.round(cy + 34), canvas.width - 240, 4);
  } else if (kind === 'river') {
    ctx.font = `700 32px ${fontFamily}`;
    ctx.lineJoin = 'round';
    ctx.lineWidth = 8;
    ctx.strokeStyle = 'rgba(5, 22, 38, 0.94)';
    ctx.strokeText(text, cx, cy);
    ctx.fillStyle = 'rgba(165, 243, 252, 0.96)';
    ctx.fillText(text, cx, cy);
  } else {
    ctx.font = `700 56px ${fontFamily}`;
    ctx.lineJoin = 'round';
    ctx.lineWidth = 12;
    ctx.strokeStyle = 'rgba(11, 14, 20, 0.94)';
    ctx.strokeText(text, cx, cy);
    ctx.fillStyle = 'rgba(254, 240, 138, 0.95)';
    ctx.fillText(text, cx, cy);
  }
}

function createCartographicLabelTexture(
  text: string,
  kind: SurfaceGeographyLabelDef['kind'],
  maxAnisotropy = 4
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 224;
  drawCartographicLabel(canvas, text, kind);

  const tex = new THREE.CanvasTexture(canvas);
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = Math.max(1, Math.min(8, maxAnisotropy));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export interface SurfaceAtlasLabelsHandle {
  group: THREE.Group;
  updateVisibility: (
    worldSide: 'light' | 'dark',
    isContinentVisible: (continentId: string) => boolean,
    isContinentContentHidden?: (continentId: string) => boolean
  ) => void;
  dispose: () => void;
}

export function buildSurfaceAtlasLabels(
  chaosUnlocked = false,
  maxAnisotropy = 4
): SurfaceAtlasLabelsHandle {
  const group = new THREE.Group();
  let disposed = false;
  const entries: Array<{
    def: SurfaceGeographyLabelDef;
    mesh: THREE.Mesh;
    mat: THREE.MeshBasicMaterial;
    tex: THREE.CanvasTexture;
    baseOpacity: number;
  }> = [];

  SURFACE_GEOGRAPHY_LABELS.forEach((def) => {
    const tex = createCartographicLabelTexture(def.text, def.kind, maxAnisotropy);
    const baseOpacity =
      def.kind === 'landmass' ? 0.78 : def.kind === 'river' ? 0.9 : 0.84;
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: baseOpacity,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
    });
    const geo = new THREE.PlaneGeometry(def.size[0], def.size[1]);
    const mesh = new THREE.Mesh(geo, mat);

    const terrainH = getTerrainHeight(def.position[0], def.position[1], chaosUnlocked);
    const y =
      def.kind === 'ocean' || def.kind === 'sea'
        ? 0.24
        : def.kind === 'river'
        ? Math.max(0.24, terrainH + 0.42)
        : def.continentId === 'air'
        ? 0.28
        : Math.max(0.45, terrainH + 0.52);

    mesh.position.set(def.position[0], y, def.position[1]);
    mesh.rotation.x = -Math.PI / 2;
    mesh.rotation.z = def.rotY;
    mesh.renderOrder = 6;
    group.add(mesh);

    entries.push({ def, mesh, mat, tex, baseOpacity });
  });

  if (typeof document !== 'undefined' && document.fonts?.ready) {
    document.fonts.ready.then(() => {
      if (disposed) return;
      entries.forEach(({ def, tex }) => {
        const canvas = tex.image as HTMLCanvasElement;
        drawCartographicLabel(canvas, def.text, def.kind);
        tex.needsUpdate = true;
      });
    });
  }

  const updateVisibility = (
    worldSide: 'light' | 'dark',
    isContinentVisible: (continentId: string) => boolean,
    isContinentContentHidden?: (continentId: string) => boolean
  ) => {
    const isLight = worldSide === 'light';
    entries.forEach(({ def, mesh, mat, baseOpacity }) => {
      const unlockedOk = !def.continentId || isContinentVisible(def.continentId);
      const hiddenCompleted =
        Boolean(def.continentId) &&
        def.kind === 'river' &&
        Boolean(isContinentContentHidden?.(def.continentId!));
      if (!isLight) {
        mesh.visible = def.kind === 'ocean';
        mat.opacity = 0.28;
      } else {
        mesh.visible = unlockedOk && !hiddenCompleted;
        mat.opacity = baseOpacity;
      }
    });
  };

  const dispose = () => {
    disposed = true;
    entries.forEach(({ mesh, mat, tex }) => {
      mesh.geometry.dispose();
      mat.dispose();
      tex.dispose();
    });
  };

  return { group, updateVisibility, dispose };
}
