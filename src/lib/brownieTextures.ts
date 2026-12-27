import * as THREE from "three";
import { fbm2D, valueNoise2D } from "@/lib/brownieSurface";

export interface BrowniePBRTextureSet {
  crustAlbedo: THREE.CanvasTexture;
  crustNormal: THREE.CanvasTexture;
  crustRoughness: THREE.CanvasTexture;
  fudgeAlbedo: THREE.CanvasTexture;
  fudgeNormal: THREE.CanvasTexture;
  fudgeRoughness: THREE.CanvasTexture;
  almondAlbedo: THREE.CanvasTexture;
  walnutAlbedo: THREE.CanvasTexture;
  plateAlbedo: THREE.CanvasTexture;
}

let cachedSet: BrowniePBRTextureSet | null = null;

function heightToNormalCanvas(
  heights: Float32Array,
  size: number,
  strength: number
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(size, size);
  const data = img.data;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;
      const ym = (y - 1 + size) % size;
      const yp = (y + 1) % size;

      const dx = (heights[y * size + xm] - heights[y * size + xp]) * strength;
      const dy = (heights[ym * size + x] - heights[yp * size + x]) * strength;
      const dz = 1.0;
      const len = Math.hypot(dx, dy, dz) || 1;

      const idx = (y * size + x) * 4;
      data[idx] = Math.round(((dx / len) * 0.5 + 0.5) * 255);
      data[idx + 1] = Math.round(((dy / len) * 0.5 + 0.5) * 255);
      data[idx + 2] = Math.round(((dz / len) * 0.5 + 0.5) * 255);
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

function makeTexture(canvas: HTMLCanvasElement, isColor: boolean): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates authentic matte-to-satin baked chocolate textures.
 * Zero Voronoi skin cells, zero circular dark pores, zero greasy highlights.
 */
export function getBrowniePBRTextures(): BrowniePBRTextureSet {
  if (cachedSet) return cachedSet;

  // 1. BAKED CHOCOLATE CRINKLE TOP CRUST (512x512)
  // Deep rich baked cocoa (#4c2818 to #6b3b25) with fine papery wrinkle folds
  const cSize = 512;
  const crustAlbedo = document.createElement("canvas");
  crustAlbedo.width = cSize;
  crustAlbedo.height = cSize;
  const cCtx = crustAlbedo.getContext("2d")!;
  const cImg = cCtx.createImageData(cSize, cSize);

  const crustRough = document.createElement("canvas");
  crustRough.width = cSize;
  crustRough.height = cSize;
  const crCtx = crustRough.getContext("2d")!;
  const crImg = crCtx.createImageData(cSize, cSize);

  const crustHeights = new Float32Array(cSize * cSize);

  for (let y = 0; y < cSize; y++) {
    for (let x = 0; x < cSize; x++) {
      const u = (x / cSize) * 6;
      const v = (y / cSize) * 6;

      // Domain-warped directional papery wrinkles (no circular cells!)
      const warpX = (fbm2D(u * 0.9, v * 0.9, 3) - 0.5) * 2.2;
      const warpY = (fbm2D(u * 0.9 + 7.3, v * 0.9 - 3.8, 3) - 0.5) * 2.2;

      const wave1 = Math.sin((u + warpX) * 2.4 + (v + warpY) * 1.1);
      const wave2 = Math.cos((u - warpY * 0.8) * 3.8 - (v + warpX * 0.6) * 2.9);

      // Sharp hairline crust wrinkles & delicate flaky edges
      const wrinkle1 = Math.pow(Math.abs(wave1), 0.45);
      const wrinkle2 = Math.pow(Math.abs(wave2), 0.55);
      const flakeBlend = wrinkle1 * 0.62 + wrinkle2 * 0.38;

      // Fine cocoa baked flour/sugar micro-grain
      const grain = fbm2D(u * 5.5, v * 5.5, 3);
      const micro = valueNoise2D(u * 22, v * 22);

      const h = flakeBlend * 0.55 + grain * 0.3 + micro * 0.15;
      crustHeights[y * cSize + x] = h;

      // Natural dark chocolate baked crust colors (matte-satin cocoa, NO tan skin!)
      const flakeLight = Math.min(1, Math.max(0, flakeBlend * 0.78 + grain * 0.22));
      const r = Math.round(52 + flakeLight * 58 + (micro - 0.5) * 10);
      const g = Math.round(27 + flakeLight * 34 + (micro - 0.5) * 6);
      const b = Math.round(16 + flakeLight * 20 + (micro - 0.5) * 4);

      const idx = (y * cSize + x) * 4;
      cImg.data[idx] = Math.min(255, Math.max(24, r));
      cImg.data[idx + 1] = Math.min(255, Math.max(12, g));
      cImg.data[idx + 2] = Math.min(255, Math.max(8, b));
      cImg.data[idx + 3] = 255;

      // Matte to gently satin finish (roughness 0.68 to 0.90 — zero oily plastic)
      const rough = Math.round((0.88 - flakeLight * 0.2) * 255);
      crImg.data[idx] = rough;
      crImg.data[idx + 1] = rough;
      crImg.data[idx + 2] = rough;
      crImg.data[idx + 3] = 255;
    }
  }
  cCtx.putImageData(cImg, 0, 0);
  crCtx.putImageData(crImg, 0, 0);
  const crustNormal = heightToNormalCanvas(crustHeights, cSize, 1.35);

  // 2. DENSE FUDGY BAKED INTERIOR (512x512)
  // Soft, compact cocoa-brown crumb (#4a2617 to #633522), slightly warmer/lighter than outer crust edges,
  // with fine irregular cake-fudge grain — ZERO circular pores or blackhead spots!
  const fSize = 512;
  const fudgeAlbedo = document.createElement("canvas");
  fudgeAlbedo.width = fSize;
  fudgeAlbedo.height = fSize;
  const fCtx = fudgeAlbedo.getContext("2d")!;
  const fImg = fCtx.createImageData(fSize, fSize);

  const fudgeRough = document.createElement("canvas");
  fudgeRough.width = fSize;
  fudgeRough.height = fSize;
  const frCtx = fudgeRough.getContext("2d")!;
  const frImg = frCtx.createImageData(fSize, fSize);

  const fudgeHeights = new Float32Array(fSize * fSize);

  for (let y = 0; y < fSize; y++) {
    for (let x = 0; x < fSize; x++) {
      const u = (x / fSize) * 14;
      const v = (y / fSize) * 14;

      // Fine irregular baked crumb texture (soft continuous variation, no black dots)
      const crumbMacro = fbm2D(u * 0.7, v * 0.7, 3);
      const crumbFine = fbm2D(u * 2.4 + 3.1, v * 2.4 - 1.7, 3);
      const grain = valueNoise2D(u * 6.5, v * 6.5);

      const h = crumbMacro * 0.4 + crumbFine * 0.4 + grain * 0.2;
      fudgeHeights[y * fSize + x] = h;

      // Subtle, appetizing milk-to-dark cocoa crumb range (no black pixels!)
      const r = Math.round(58 + h * 42);
      const g = Math.round(30 + h * 23);
      const b = Math.round(18 + h * 14);

      const idx = (y * fSize + x) * 4;
      fImg.data[idx] = r;
      fImg.data[idx + 1] = g;
      fImg.data[idx + 2] = b;
      fImg.data[idx + 3] = 255;

      // Velvety matte-soft cake crumb (roughness 0.82 - 0.95)
      const rough = Math.round((0.83 + grain * 0.11) * 255);
      frImg.data[idx] = rough;
      frImg.data[idx + 1] = rough;
      frImg.data[idx + 2] = rough;
      frImg.data[idx + 3] = 255;
    }
  }
  fCtx.putImageData(fImg, 0, 0);
  frCtx.putImageData(frImg, 0, 0);
  const fudgeNormal = heightToNormalCanvas(fudgeHeights, fSize, 1.45);

  // 3. ALMOND SLICE TEXTURE (256x256)
  const aSize = 256;
  const almondCanvas = document.createElement("canvas");
  almondCanvas.width = aSize;
  almondCanvas.height = aSize;
  const aCtx = almondCanvas.getContext("2d")!;
  const aGrad = aCtx.createRadialGradient(128, 128, 20, 128, 128, 128);
  aGrad.addColorStop(0, "#f6ebd6");
  aGrad.addColorStop(0.76, "#ead4ae");
  aGrad.addColorStop(0.93, "#b97f47");
  aGrad.addColorStop(1, "#70421d");
  aCtx.fillStyle = aGrad;
  aCtx.fillRect(0, 0, aSize, aSize);

  // 4. WALNUT TEXTURE (256x256)
  const wCanvas = document.createElement("canvas");
  wCanvas.width = aSize;
  wCanvas.height = aSize;
  const wCtx = wCanvas.getContext("2d")!;
  const wImg = wCtx.createImageData(aSize, aSize);
  for (let y = 0; y < aSize; y++) {
    for (let x = 0; x < aSize; x++) {
      const n = fbm2D((x / aSize) * 9, (y / aSize) * 9, 3);
      const idx = (y * aSize + x) * 4;
      wImg.data[idx] = Math.round(108 + n * 70);
      wImg.data[idx + 1] = Math.round(65 + n * 48);
      wImg.data[idx + 2] = Math.round(35 + n * 28);
      wImg.data[idx + 3] = 255;
    }
  }
  wCtx.putImageData(wImg, 0, 0);

  // 5. CLEAN CERAMIC PLATE (512x512)
  const pCanvas = document.createElement("canvas");
  pCanvas.width = cSize;
  pCanvas.height = cSize;
  const pCtx = pCanvas.getContext("2d")!;
  const pGrad = pCtx.createRadialGradient(256, 256, 30, 256, 256, 256);
  pGrad.addColorStop(0, "#ffffff");
  pGrad.addColorStop(0.82, "#faf6ef");
  pGrad.addColorStop(1, "#ece3d5");
  pCtx.fillStyle = pGrad;
  pCtx.fillRect(0, 0, cSize, cSize);

  cachedSet = {
    crustAlbedo: makeTexture(crustAlbedo, true),
    crustNormal: makeTexture(crustNormal, false),
    crustRoughness: makeTexture(crustRough, false),
    fudgeAlbedo: makeTexture(fudgeAlbedo, true),
    fudgeNormal: makeTexture(fudgeNormal, false),
    fudgeRoughness: makeTexture(fudgeRough, false),
    almondAlbedo: makeTexture(almondCanvas, true),
    walnutAlbedo: makeTexture(wCanvas, true),
    plateAlbedo: makeTexture(pCanvas, true),
  };

  return cachedSet;
}
