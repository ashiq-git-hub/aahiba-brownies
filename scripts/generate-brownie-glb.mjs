/**
 * Generates a realistic square-cut baked chocolate brownie model:
 *   public/models/brownie-base.glb
 *
 * Hierarchy:
 *   Brownie_Base
 *     ├── Brownie_Geometry     (dense fudgy chocolate interior walls with organic crumb texture)
 *     ├── Baked_Edge           (crisp baked top crust rim)
 *     ├── Chocolate_Surface    (thin baked chocolate crust with fine wrinkles)
 *     └── Crumb_Details        (subtle cocoa-brown crumbs near the base)
 */

import fs from "node:fs";
import path from "node:path";

const BROWNIE_HALF_SIZE = 1.02;
const BROWNIE_BASE_HEIGHT = 0.76;
const BROWNIE_CORNER_CHAMFER = 0.04;

function hash2(ix, iz) {
  const n = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function valueNoise2D(x, z) {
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

function fbm2D(x, z, octaves = 4) {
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

function getKnifeCutOffset(x, z) {
  return (valueNoise2D(x * 3.5 + 4.2, z * 3.5 - 1.9) - 0.5) * 0.014;
}

function getBrownieSignedDistance(x, z) {
  const half = BROWNIE_HALF_SIZE + getKnifeCutOffset(x, z);
  const r = BROWNIE_CORNER_CHAMFER;
  const qx = Math.abs(x) - (half - r);
  const qz = Math.abs(z) - (half - r);
  return Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - r;
}

function getBrownieTopY(x, z) {
  const rNorm = Math.min(1, Math.hypot(x, z) / (BROWNIE_HALF_SIZE * 1.4));
  const gentleBake = -0.015 * Math.exp(-(x * x + z * z) * 1.3) + 0.016 * rNorm * rNorm;
  const wx = x + (fbm2D(x * 2.2, z * 2.2, 2) - 0.5) * 0.35;
  const wz = z + (fbm2D(x * 2.2 + 5.1, z * 2.2 - 3.3, 2) - 0.5) * 0.35;
  const wrinkle = (fbm2D(wx * 4.5, wz * 4.5, 3) - 0.5) * 0.022;
  const sd = getBrownieSignedDistance(x, z);
  const edgeBevel = sd > -0.03 ? -Math.max(0, (sd + 0.03) / 0.03) * 0.01 : 0;
  return BROWNIE_BASE_HEIGHT + gentleBake + wrinkle + edgeBevel;
}

function mapGridToSquareFootprint(u, v) {
  const half = BROWNIE_HALF_SIZE;
  const r = BROWNIE_CORNER_CHAMFER;
  const inner = half - r;

  let x = u * half;
  let z = v * half;

  if (Math.abs(x) > inner && Math.abs(z) > inner) {
    const dx = Math.abs(x) - inner;
    const dz = Math.abs(z) - inner;
    const dist = Math.hypot(dx, dz);
    if (dist > r) {
      const k = r / dist;
      x = Math.sign(x) * (inner + dx * k);
      z = Math.sign(z) * (inner + dz * k);
    }
  }

  const maxCoord = Math.max(Math.abs(u), Math.abs(v));
  const edgeWeight = Math.pow(maxCoord, 4);
  const offset = getKnifeCutOffset(x, z) * edgeWeight;
  const radial = Math.hypot(x, z) || 1;
  return [x + (x / radial) * offset, z + (z / radial) * offset];
}

function computeNormals(positions, indices) {
  const normals = new Float32Array(positions.length);
  for (let i = 0; i < indices.length; i += 3) {
    const ia = indices[i] * 3;
    const ib = indices[i + 1] * 3;
    const ic = indices[i + 2] * 3;

    const ax = positions[ia], ay = positions[ia + 1], az = positions[ia + 2];
    const bx = positions[ib], by = positions[ib + 1], bz = positions[ib + 2];
    const cx = positions[ic], cy = positions[ic + 1], cz = positions[ic + 2];

    const abx = bx - ax, aby = by - ay, abz = bz - az;
    const acx = cx - ax, acy = cy - ay, acz = cz - az;

    const nx = aby * acz - abz * acy;
    const ny = abz * acx - abx * acz;
    const nz = abx * acy - aby * acx;

    normals[ia] += nx; normals[ia + 1] += ny; normals[ia + 2] += nz;
    normals[ib] += nx; normals[ib + 1] += ny; normals[ib + 2] += nz;
    normals[ic] += nx; normals[ic + 1] += ny; normals[ic + 2] += nz;
  }

  for (let i = 0; i < normals.length; i += 3) {
    const len = Math.hypot(normals[i], normals[i + 1], normals[i + 2]) || 1;
    normals[i] /= len;
    normals[i + 1] /= len;
    normals[i + 2] /= len;
  }
  return normals;
}

function buildChocolateSurfaceMesh(seg = 84) {
  const count = (seg + 1) * (seg + 1);
  const positions = new Float32Array(count * 3);
  const uvs = new Float32Array(count * 2);
  const indices = [];

  let p = 0;
  let uPtr = 0;
  for (let iz = 0; iz <= seg; iz++) {
    const v = (iz / seg) * 2 - 1;
    for (let ix = 0; ix <= seg; ix++) {
      const u = (ix / seg) * 2 - 1;
      const [x, z] = mapGridToSquareFootprint(u, v);
      const y = getBrownieTopY(x, z);
      positions[p++] = x;
      positions[p++] = y;
      positions[p++] = z;
      uvs[uPtr++] = ix / seg;
      uvs[uPtr++] = iz / seg;
    }
  }

  for (let iz = 0; iz < seg; iz++) {
    for (let ix = 0; ix < seg; ix++) {
      const a = iz * (seg + 1) + ix;
      const b = a + 1;
      const c = (iz + 1) * (seg + 1) + ix;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const idxArr = new Uint32Array(indices);
  return {
    name: "Chocolate_Surface",
    positions,
    normals: computeNormals(positions, idxArr),
    uvs,
    indices: idxArr,
  };
}

function buildBrownieBodyMesh(sideSeg = 72, heightSeg = 24) {
  const ringPts = [];
  for (let i = 0; i < sideSeg; i++) ringPts.push([-1 + (2 * i) / sideSeg, -1]);
  for (let i = 0; i < sideSeg; i++) ringPts.push([1, -1 + (2 * i) / sideSeg]);
  for (let i = 0; i < sideSeg; i++) ringPts.push([1 - (2 * i) / sideSeg, 1]);
  for (let i = 0; i < sideSeg; i++) ringPts.push([-1, 1 - (2 * i) / sideSeg]);

  const N = ringPts.length;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let iy = 0; iy <= heightSeg; iy++) {
    const t = iy / heightSeg;
    for (let i = 0; i <= N; i++) {
      const [u, v] = ringPts[i % N];
      const [bx, bz] = mapGridToSquareFootprint(u, v);
      const topY = getBrownieTopY(bx, bz) + 0.002;
      const y = t * topY;

      // Natural torn cake-fudge crumb relief along straight cut walls
      const midWeight = Math.sin(t * Math.PI);
      const coarseCrumb =
        (fbm2D(bx * 7.5 + y * 6.5, bz * 7.5 - y * 5.8, 3) - 0.5) * 0.022 * midWeight;
      const fineCrumb =
        (valueNoise2D(bx * 22 + y * 19, bz * 22 + y * 17) - 0.5) * 0.008 * midWeight;

      const outX = Math.abs(bx) >= Math.abs(bz) ? Math.sign(bx) : 0;
      const outZ = Math.abs(bz) > Math.abs(bx) ? Math.sign(bz) : 0;

      positions.push(
        bx + outX * (coarseCrumb + fineCrumb),
        y,
        bz + outZ * (coarseCrumb + fineCrumb)
      );
      uvs.push((i / N) * 4, t);
    }
  }

  const stride = N + 1;
  for (let iy = 0; iy < heightSeg; iy++) {
    for (let i = 0; i < N; i++) {
      const a = iy * stride + i;
      const b = a + 1;
      const c = (iy + 1) * stride + i;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const bottomIdx = positions.length / 3;
  positions.push(0, 0, 0);
  uvs.push(0.5, 0.5);
  for (let i = 0; i < N; i++) {
    indices.push(bottomIdx, i, i + 1);
  }

  const posArr = new Float32Array(positions);
  const uvArr = new Float32Array(uvs);
  const idxArr = new Uint32Array(indices);
  return {
    name: "Brownie_Geometry",
    positions: posArr,
    normals: computeNormals(posArr, idxArr),
    uvs: uvArr,
    indices: idxArr,
  };
}

function buildBakedEdgeMesh(sideSeg = 72) {
  const ringPts = [];
  for (let i = 0; i < sideSeg; i++) ringPts.push([-1 + (2 * i) / sideSeg, -1]);
  for (let i = 0; i < sideSeg; i++) ringPts.push([1, -1 + (2 * i) / sideSeg]);
  for (let i = 0; i < sideSeg; i++) ringPts.push([1 - (2 * i) / sideSeg, 1]);
  for (let i = 0; i < sideSeg; i++) ringPts.push([-1, 1 - (2 * i) / sideSeg]);

  const N = ringPts.length;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let row = 0; row < 2; row++) {
    for (let i = 0; i <= N; i++) {
      const [u, v] = ringPts[i % N];
      const [bx, bz] = mapGridToSquareFootprint(u, v);
      const topY = getBrownieTopY(bx, bz);
      const y = row === 0 ? topY - 0.018 : topY + 0.002;
      const scaleOut = row === 1 ? 1.0 : 1.002;
      positions.push(bx * scaleOut, y, bz * scaleOut);
      uvs.push((i / N) * 4, row);
    }
  }

  const stride = N + 1;
  for (let i = 0; i < N; i++) {
    const a = i;
    const b = i + 1;
    const c = stride + i;
    const d = stride + i + 1;
    indices.push(a, c, b, b, c, d);
  }

  const posArr = new Float32Array(positions);
  const uvArr = new Float32Array(uvs);
  const idxArr = new Uint32Array(indices);
  return {
    name: "Baked_Edge",
    positions: posArr,
    normals: computeNormals(posArr, idxArr),
    uvs: uvArr,
    indices: idxArr,
  };
}

function buildCrumbDetailsMesh() {
  let seed = 9103;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const baseVerts = [
    [0, 0.85, 0],
    [1, 0.05, 0],
    [0, 0.05, 1],
    [-1, 0.05, 0],
    [0, 0.05, -1],
    [0, -0.65, 0],
  ];
  const baseTris = [
    [0, 2, 1],
    [0, 3, 2],
    [0, 4, 3],
    [0, 1, 4],
    [5, 1, 2],
    [5, 2, 3],
    [5, 3, 4],
    [5, 4, 1],
  ];

  const positions = [];
  const uvs = [];
  const indices = [];

  // Sparse, soft cocoa-brown crumbs tucked gently near the brownie edges
  for (let c = 0; c < 18; c++) {
    const side = c % 4;
    const along = (rand() * 2 - 1) * 0.92;
    const out = 1.08 + rand() * 0.24;
    const cx = side === 0 ? along : side === 1 ? out : side === 2 ? along : -out;
    const cz = side === 0 ? -out : side === 1 ? along : side === 2 ? out : along;

    const scale = 0.012 + rand() * 0.018;
    const cy = scale * 0.45;
    const yaw = rand() * Math.PI * 2;
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);

    const vStart = positions.length / 3;
    for (const [vx, vy, vz] of baseVerts) {
      const j = 0.8 + rand() * 0.4;
      const lx = vx * scale * j;
      const ly = vy * scale * 0.68 * j;
      const lz = vz * scale * j;
      positions.push(lx * cosY - lz * sinY + cx, ly + cy, lx * sinY + lz * cosY + cz);
      uvs.push(rand(), rand());
    }
    for (const [a, b, d] of baseTris) {
      indices.push(vStart + a, vStart + b, vStart + d);
    }
  }

  const posArr = new Float32Array(positions);
  const uvArr = new Float32Array(uvs);
  const idxArr = new Uint32Array(indices);
  return {
    name: "Crumb_Details",
    positions: posArr,
    normals: computeNormals(posArr, idxArr),
    uvs: uvArr,
    indices: idxArr,
  };
}

function getMinMax3(arr) {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < arr.length; i += 3) {
    if (arr[i] < min[0]) min[0] = arr[i];
    if (arr[i + 1] < min[1]) min[1] = arr[i + 1];
    if (arr[i + 2] < min[2]) min[2] = arr[i + 2];
    if (arr[i] > max[0]) max[0] = arr[i];
    if (arr[i + 1] > max[1]) max[1] = arr[i + 1];
    if (arr[i + 2] > max[2]) max[2] = arr[i + 2];
  }
  return { min, max };
}

function serializeGLB(meshes) {
  const binChunks = [];
  let binByteLength = 0;
  const bufferViews = [];
  const accessors = [];
  const gltfMeshes = [];
  const nodes = [];

  const materials = [
    { name: "Brownie_Fudge_Body", pbrMetallicRoughness: { baseColorFactor: [0.22, 0.11, 0.06, 1], roughnessFactor: 0.9 } },
    { name: "Brownie_Crinkle_Crust", pbrMetallicRoughness: { baseColorFactor: [0.3, 0.16, 0.09, 1], roughnessFactor: 0.78 } },
    { name: "Brownie_Baked_Rim", pbrMetallicRoughness: { baseColorFactor: [0.25, 0.13, 0.075, 1], roughnessFactor: 0.86 } },
    { name: "Brownie_Crumbs", pbrMetallicRoughness: { baseColorFactor: [0.24, 0.12, 0.07, 1], roughnessFactor: 0.92 } },
  ];

  const matIdx = {
    Brownie_Geometry: 0,
    Chocolate_Surface: 1,
    Baked_Edge: 2,
    Crumb_Details: 3,
  };

  function pushView(typed, target) {
    const raw = Buffer.from(typed.buffer, typed.byteOffset, typed.byteLength);
    const pad = (4 - (raw.length % 4)) % 4;
    const padded = pad ? Buffer.concat([raw, Buffer.alloc(pad)]) : raw;
    const byteOffset = binByteLength;
    binChunks.push(padded);
    binByteLength += padded.length;
    const idx = bufferViews.length;
    bufferViews.push({ buffer: 0, byteOffset, byteLength: raw.length, target });
    return idx;
  }

  const children = [];
  for (const m of meshes) {
    const posV = pushView(m.positions, 34962);
    const normV = pushView(m.normals, 34962);
    const uvV = pushView(m.uvs, 34962);
    const idxV = pushView(m.indices, 34963);
    const { min, max } = getMinMax3(m.positions);

    const posA = accessors.push({ bufferView: posV, componentType: 5126, count: m.positions.length / 3, type: "VEC3", min, max }) - 1;
    const normA = accessors.push({ bufferView: normV, componentType: 5126, count: m.normals.length / 3, type: "VEC3" }) - 1;
    const uvA = accessors.push({ bufferView: uvV, componentType: 5126, count: m.uvs.length / 2, type: "VEC2" }) - 1;
    const idxA = accessors.push({ bufferView: idxV, componentType: 5125, count: m.indices.length, type: "SCALAR" }) - 1;

    const meshIndex = gltfMeshes.push({
      name: m.name,
      primitives: [{ attributes: { POSITION: posA, NORMAL: normA, TEXCOORD_0: uvA }, indices: idxA, material: matIdx[m.name] ?? 0 }],
    }) - 1;

    children.push(nodes.push({ name: m.name, mesh: meshIndex }) - 1);
  }

  const root = nodes.push({ name: "Brownie_Base", children }) - 1;
  const gltf = {
    asset: { version: "2.0", generator: "Aahiba Brownies Baked Chocolate Sculptor" },
    scene: 0,
    scenes: [{ name: "Brownie_Studio_Scene", nodes: [root] }],
    nodes,
    meshes: gltfMeshes,
    materials,
    accessors,
    bufferViews,
    buffers: [{ byteLength: binByteLength }],
  };

  let jsonBuf = Buffer.from(JSON.stringify(gltf), "utf8");
  const jPad = (4 - (jsonBuf.length % 4)) % 4;
  if (jPad) jsonBuf = Buffer.concat([jsonBuf, Buffer.alloc(jPad, 0x20)]);
  const binBuf = Buffer.concat(binChunks);
  const total = 12 + 8 + jsonBuf.length + 8 + binBuf.length;

  const header = Buffer.alloc(12);
  header.writeUInt32LE(0x46546c67, 0);
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(total, 8);

  const jsonH = Buffer.alloc(8);
  jsonH.writeUInt32LE(jsonBuf.length, 0);
  jsonH.writeUInt32LE(0x4e4f534a, 4);

  const binH = Buffer.alloc(8);
  binH.writeUInt32LE(binBuf.length, 0);
  binH.writeUInt32LE(0x004e4942, 4);

  return Buffer.concat([header, jsonH, jsonBuf, binH, binBuf]);
}

const outDir = path.join(process.cwd(), "public", "models");
fs.mkdirSync(outDir, { recursive: true });
const meshes = [
  buildBrownieBodyMesh(72, 24),
  buildBakedEdgeMesh(72),
  buildChocolateSurfaceMesh(84),
  buildCrumbDetailsMesh(),
];
const glb = serializeGLB(meshes);
const outFile = path.join(outDir, "brownie-base.glb");
fs.writeFileSync(outFile, glb);
console.log(`Rebuilt baked chocolate GLB: ${outFile} (${(glb.length / 1024).toFixed(1)} KB)`);
