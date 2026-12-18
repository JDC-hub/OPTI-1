import * as THREE from 'three';

function hashPixel(x: number, y: number, seed: number): number {
  const n = Math.sin((x + seed * 17) * 127.1 + (y + seed * 31) * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function makePixelCanvasTexture(
  size: number,
  repeatX: number,
  repeatY: number,
  painter: (ctx: CanvasRenderingContext2D, size: number) => void
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = false;
    painter(ctx, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.needsUpdate = true;
  return tex;
}

let cachedCobble: THREE.CanvasTexture | null = null;
export function getPixelCobbleTexture(): THREE.CanvasTexture {
  if (cachedCobble) return cachedCobble;
  cachedCobble = makePixelCanvasTexture(16, 1, 1, (ctx, size) => {
    // 16-bit warm sandy cobblestone path tile with dark border trim
    ctx.fillStyle = '#c8aa74';
    ctx.fillRect(0, 0, size, size);

    // Outer pixel border strips along road edges
    ctx.fillStyle = '#7c5d38';
    ctx.fillRect(0, 0, 1, size);
    ctx.fillRect(size - 1, 0, 1, size);

    // Sunlit inner edge
    ctx.fillStyle = '#e5cb94';
    ctx.fillRect(1, 0, 1, size);
    ctx.fillRect(size - 2, 0, 1, size);

    // Individual pixel flagstones
    for (let y = 0; y < size; y += 4) {
      const offset = (y / 4) % 2 === 0 ? 0 : 2;
      for (let x = 2; x < size - 2; x += 4) {
        const px = x + (offset % 2);
        const r = hashPixel(px, y, 3);
        ctx.fillStyle = r > 0.65 ? '#e4c78d' : r > 0.3 ? '#d4b57b' : '#b89762';
        ctx.fillRect(px, y, 3, 3);
        ctx.fillStyle = '#927347';
        ctx.fillRect(px, y + 3, 3, 1);
      }
    }
  });
  return cachedCobble;
}

let cachedMasonry: THREE.CanvasTexture | null = null;
export function getPixelMasonryTexture(): THREE.CanvasTexture {
  if (cachedMasonry) return cachedMasonry;
  cachedMasonry = makePixelCanvasTexture(16, 2, 2, (ctx, size) => {
    ctx.fillStyle = '#d4cbb8';
    ctx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y += 4) {
      const shift = (y / 4) % 2 === 0 ? 0 : 4;
      // Mortar seam row
      ctx.fillStyle = '#7e7568';
      ctx.fillRect(0, y + 3, size, 1);
      for (let x = 0; x < size; x += 8) {
        const bx = (x + shift) % size;
        const r = hashPixel(bx, y, 7);
        ctx.fillStyle = r > 0.65 ? '#ece5d6' : r > 0.28 ? '#d8d0be' : '#bfb5a2';
        ctx.fillRect(bx, y, 7, 3);
        // Sunlit top pixel highlight on each stone block
        ctx.fillStyle = '#f5f0e6';
        ctx.fillRect(bx, y, 7, 1);
        // Vertical mortar pixel
        ctx.fillStyle = '#877e70';
        ctx.fillRect((bx + 7) % size, y, 1, 3);
      }
    }
  });
  return cachedMasonry;
}

let cachedFoliage: THREE.CanvasTexture | null = null;
export function getPixelFoliageTexture(): THREE.CanvasTexture {
  if (cachedFoliage) return cachedFoliage;
  cachedFoliage = makePixelCanvasTexture(16, 2, 2, (ctx, size) => {
    // Neutral luminance palette so vertex/instance tinting paints crisp pixel leaf clusters
    ctx.fillStyle = '#b4b4b4';
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const r = hashPixel(x, y, 11);
        const cluster = ((x + (y % 2) * 2) % 4 === 0) || ((y % 4 === 0) && r > 0.4);
        if (cluster && r > 0.55) {
          ctx.fillStyle = '#6e6e6e'; // Crisp shadow pixel pocket between leaf clusters
        } else if (r > 0.72 || y % 5 === 1) {
          ctx.fillStyle = '#f2f2f2'; // Sunlit leaf tip pixel
        } else if (r > 0.34) {
          ctx.fillStyle = '#cbcbcb';
        } else {
          ctx.fillStyle = '#929292';
        }
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });
  return cachedFoliage;
}

let cachedRock: THREE.CanvasTexture | null = null;
export function getPixelRockTexture(): THREE.CanvasTexture {
  if (cachedRock) return cachedRock;
  cachedRock = makePixelCanvasTexture(16, 1, 1, (ctx, size) => {
    ctx.fillStyle = '#c4c4c4';
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const r = hashPixel(x, y, 23);
        if ((x + y * 2) % 7 === 0 && r > 0.35) {
          ctx.fillStyle = '#6a6a6a'; // Rock fracture pixel
        } else if (r > 0.78) {
          ctx.fillStyle = '#efefef'; // Specular edge glint pixel
        } else if (r < 0.24) {
          ctx.fillStyle = '#919191';
        } else {
          ctx.fillStyle = '#c2c2c2';
        }
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });
  return cachedRock;
}

let cachedFabric: THREE.CanvasTexture | null = null;
export function getPixelFabricTexture(): THREE.CanvasTexture {
  if (cachedFabric) return cachedFabric;
  cachedFabric = makePixelCanvasTexture(16, 2, 2, (ctx, size) => {
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const stripe = Math.floor(x / 4) % 2 === 0;
        ctx.fillStyle = stripe ? '#e49642' : '#c2571f';
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });
  return cachedFabric;
}
