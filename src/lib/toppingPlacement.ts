import * as THREE from "three";
import {
  BROWNIE_HALF_SIZE,
  getBrownieSurfaceNormal,
  getBrownieTopY,
  isInsideBrownieTop,
} from "@/lib/brownieSurface";

export interface PlacedToppingPiece {
  key: string;
  position: [number, number, number];
  quaternion: [number, number, number, number];
  scale: [number, number, number];
  variant: number;
}

export interface DrizzleStrand {
  key: string;
  curve: THREE.CatmullRomCurve3;
  baseRadius: number;
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

interface OccupiedCircle {
  x: number;
  z: number;
  r: number;
}

const UP = new THREE.Vector3(0, 1, 0);

export function generateSolidToppingPlacements(
  toppingId: string,
  options: {
    count: number;
    edgeMargin: number;
    minRadius: number;
    baseScale: [number, number, number];
    scaleJitter: number;
    sinkDepth: number;
    tiltAmount: number;
    variants: number;
  }
): PlacedToppingPiece[] {
  const rand = mulberry32(hashString(toppingId) ^ 0x9e3779b9);
  const placed: PlacedToppingPiece[] = [];
  const occupied: OccupiedCircle[] = [];

  const maxSpan = BROWNIE_HALF_SIZE - options.edgeMargin;
  let attempts = 0;
  const maxAttempts = options.count * 28;
  const gridDim = Math.ceil(Math.sqrt(options.count));

  while (placed.length < options.count && attempts < maxAttempts) {
    attempts++;

    let x: number;
    let z: number;

    if (attempts <= gridDim * gridDim) {
      const idx = attempts - 1;
      const gx = idx % gridDim;
      const gz = Math.floor(idx / gridDim);
      const cellW = (maxSpan * 2) / gridDim;
      x = -maxSpan + (gx + 0.18 + rand() * 0.64) * cellW;
      z = -maxSpan + (gz + 0.18 + rand() * 0.64) * cellW;
    } else {
      x = (rand() * 2 - 1) * maxSpan;
      z = (rand() * 2 - 1) * maxSpan;
    }

    if (!isInsideBrownieTop(x, z, options.edgeMargin)) continue;

    let collides = false;
    for (const occ of occupied) {
      const dx = x - occ.x;
      const dz = z - occ.z;
      if (dx * dx + dz * dz < (occ.r + options.minRadius) * (occ.r + options.minRadius)) {
        collides = true;
        break;
      }
    }
    if (collides) continue;

    const surfaceY = getBrownieTopY(x, z);
    const [nx, ny, nz] = getBrownieSurfaceNormal(x, z);

    const normalQuat = new THREE.Quaternion().setFromUnitVectors(
      UP,
      new THREE.Vector3(nx, ny, nz)
    );
    const yawQuat = new THREE.Quaternion().setFromAxisAngle(UP, rand() * Math.PI * 2);
    const tiltEuler = new THREE.Euler(
      (rand() - 0.5) * options.tiltAmount,
      0,
      (rand() - 0.5) * options.tiltAmount
    );
    const tiltQuat = new THREE.Quaternion().setFromEuler(tiltEuler);
    const finalQuat = normalQuat.multiply(yawQuat).multiply(tiltQuat);

    const sFactor = 1 + (rand() * 2 - 1) * options.scaleJitter;
    const sx = options.baseScale[0] * sFactor * (0.92 + rand() * 0.16);
    const sy = options.baseScale[1] * sFactor * (0.9 + rand() * 0.2);
    const sz = options.baseScale[2] * sFactor * (0.92 + rand() * 0.16);

    placed.push({
      key: `${toppingId}-${placed.length}`,
      position: [x, surfaceY - options.sinkDepth, z],
      quaternion: [finalQuat.x, finalQuat.y, finalQuat.z, finalQuat.w],
      scale: [sx, sy, sz],
      variant: Math.floor(rand() * options.variants),
    });

    occupied.push({
      x,
      z,
      r: options.minRadius * (0.85 + rand() * 0.25),
    });
  }

  return placed;
}

/**
 * Generates smooth, flowing S-curve hand-piped drizzle ribbons
 * (rounded turns instead of sharp stiff zigzags).
 */
export function generateDrizzleStrands(
  drizzleId: "caramel-drizzle" | "chocolate-drizzle"
): {
  strands: DrizzleStrand[];
  droplets: PlacedToppingPiece[];
} {
  const isCaramel = drizzleId === "caramel-drizzle";
  const rand = mulberry32(hashString(drizzleId) ^ 0x517cc1b7);
  const strands: DrizzleStrand[] = [];
  const droplets: PlacedToppingPiece[] = [];

  const rot = isCaramel ? 0.58 : -0.62;
  const cosR = Math.cos(rot);
  const sinR = Math.sin(rot);

  // Two organic flowing S-ribbons with gentle rounded loops
  const configs = [
    { loops: 4.5, spanU: 0.84, ampV: 0.68, radius: isCaramel ? 0.013 : 0.015, phase: 0.2 },
    { loops: 3.5, spanU: 0.78, ampV: 0.56, radius: isCaramel ? 0.011 : 0.013, phase: 1.9 },
  ];

  configs.forEach((cfg, sIdx) => {
    const points: THREE.Vector3[] = [];
    const totalPts = 64;

    for (let i = 0; i <= totalPts; i++) {
      const t = i / totalPts;
      // Smooth rounded sine-modulated sweep (meanders naturally like real poured drizzle)
      const uSweep = (t * 2 - 1) * cfg.spanU + Math.sin(t * Math.PI * cfg.loops * 2) * 0.07;
      const vWave =
        Math.sin(t * Math.PI * cfg.loops + cfg.phase) * cfg.ampV +
        (rand() - 0.5) * 0.018;

      const x = THREE.MathUtils.clamp(uSweep * cosR - vWave * sinR, -0.88, 0.88);
      const z = THREE.MathUtils.clamp(uSweep * sinR + vWave * cosR, -0.88, 0.88);
      const y = getBrownieTopY(x, z) + cfg.radius * 0.52;

      points.push(new THREE.Vector3(x, y, z));
    }

    const curve = new THREE.CatmullRomCurve3(points, false, "centripetal", 0.5);
    strands.push({
      key: `${drizzleId}-strand-${sIdx}`,
      curve,
      baseRadius: cfg.radius,
    });
  });

  // 7 small natural drizzle droplets resting on the crust
  for (let d = 0; d < 7; d++) {
    const x = (rand() * 2 - 1) * 0.78;
    const z = (rand() * 2 - 1) * 0.78;
    if (!isInsideBrownieTop(x, z, 0.16)) continue;
    const y = getBrownieTopY(x, z);
    const [nx, ny, nz] = getBrownieSurfaceNormal(x, z);
    const q = new THREE.Quaternion().setFromUnitVectors(UP, new THREE.Vector3(nx, ny, nz));
    const r = 0.015 + rand() * 0.014;
    droplets.push({
      key: `${drizzleId}-drop-${d}`,
      position: [x, y + r * 0.15, z],
      quaternion: [q.x, q.y, q.z, q.w],
      scale: [r * 1.25, r * 0.45, r * 1.25],
      variant: 0,
    });
  }

  return { strands, droplets };
}
