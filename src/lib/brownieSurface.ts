/**
 * Deterministic square-cut brownie surface & perimeter math.
 * Sculpted baked top wrinkles & natural knife-cut edges.
 */

export const BROWNIE_HALF_SIZE = 1.02;
export const BROWNIE_BASE_HEIGHT = 0.76;
export const BROWNIE_CORNER_CHAMFER = 0.04;

function hash2(ix: number, iz: number): number {
  const n = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

export function valueNoise2D(x: number, z: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;

  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);

  const a = hash2(ix, iz);
  const b = hash2(ix + 1, iz);
  const c = hash2(ix, iz + 1);
  const d = hash2(ix + 1, iz + 1);

  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

export function fbm2D(x: number, z: number, octaves = 4): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;

  for (let i = 0; i < octaves; i++) {
    value += amp * valueNoise2D(x * freq, z * freq);
    norm += amp;
    amp *= 0.5;
    freq *= 2.08;
  }

  return value / norm;
}

export function getKnifeCutOffset(x: number, z: number): number {
  return (valueNoise2D(x * 3.5 + 4.2, z * 3.5 - 1.9) - 0.5) * 0.014;
}

export function getBrownieSignedDistance(x: number, z: number): number {
  const half = BROWNIE_HALF_SIZE + getKnifeCutOffset(x, z);
  const r = BROWNIE_CORNER_CHAMFER;
  const qx = Math.abs(x) - (half - r);
  const qz = Math.abs(z) - (half - r);
  return Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - r;
}

export function isInsideBrownieTop(x: number, z: number, margin = 0.14): boolean {
  return getBrownieSignedDistance(x, z) <= -margin;
}

/**
 * Natural baked top crust profile: gentle slight bake rise at outer edges,
 * delicate irregular baked wrinkles (no repetitive bumps).
 */
export function getBrownieTopY(x: number, z: number): number {
  const rNorm = Math.min(1, Math.hypot(x, z) / (BROWNIE_HALF_SIZE * 1.4));
  const gentleBake = -0.015 * Math.exp(-(x * x + z * z) * 1.3) + 0.016 * rNorm * rNorm;

  // Fine baked crust wrinkles (domain-warped gentle folds)
  const wx = x + (fbm2D(x * 2.2, z * 2.2, 2) - 0.5) * 0.35;
  const wz = z + (fbm2D(x * 2.2 + 5.1, z * 2.2 - 3.3, 2) - 0.5) * 0.35;
  const wrinkle = (fbm2D(wx * 4.5, wz * 4.5, 3) - 0.5) * 0.022;

  const sd = getBrownieSignedDistance(x, z);
  const edgeBevel = sd > -0.03 ? -Math.max(0, (sd + 0.03) / 0.03) * 0.01 : 0;

  return BROWNIE_BASE_HEIGHT + gentleBake + wrinkle + edgeBevel;
}

export function getBrownieSurfaceNormal(x: number, z: number): [number, number, number] {
  const eps = 0.02;
  const hL = getBrownieTopY(x - eps, z);
  const hR = getBrownieTopY(x + eps, z);
  const hD = getBrownieTopY(x, z - eps);
  const hU = getBrownieTopY(x, z + eps);

  const nx = -(hR - hL) / (2 * eps);
  const ny = 1;
  const nz = -(hU - hD) / (2 * eps);
  const len = Math.hypot(nx, ny, nz) || 1;
  return [nx / len, ny / len, nz / len];
}
