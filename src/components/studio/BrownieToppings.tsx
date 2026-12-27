"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getBrowniePBRTextures } from "@/lib/brownieTextures";
import {
  generateDrizzleStrands,
  generateSolidToppingPlacements,
  PlacedToppingPiece,
} from "@/lib/toppingPlacement";

interface BrownieToppingsProps {
  selectedToppingIds: string[];
  reducedMotion: boolean;
}

/** Smoothly animates toppings settling onto the brownie when toggled on. */
function AnimatedToppingGroup({
  name,
  reducedMotion,
  children,
}: {
  name: string;
  reducedMotion: boolean;
  children: React.ReactNode;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const progressRef = useRef(reducedMotion ? 1 : 0);

  useEffect(() => {
    progressRef.current = reducedMotion ? 1 : 0;
  }, [reducedMotion]);

  useFrame((_, delta) => {
    if (!groupRef.current || progressRef.current >= 1) return;
    progressRef.current = Math.min(1, progressRef.current + delta * 4.0);
    const t = 1 - Math.pow(1 - progressRef.current, 3);
    groupRef.current.position.y = (1 - t) * 0.12;
    const s = 0.88 + t * 0.12;
    groupRef.current.scale.set(s, s, s);
  });

  return (
    <group ref={groupRef} name={name}>
      {children}
    </group>
  );
}

/** Thin curved roasted almond flake */
function createAlmondGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.072);
  shape.bezierCurveTo(0.044, -0.056, 0.052, 0.018, 0, 0.08);
  shape.bezierCurveTo(-0.052, 0.018, -0.044, -0.056, 0, -0.072);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.008,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.003,
    bevelThickness: 0.003,
    curveSegments: 14,
  });
  geo.rotateX(-Math.PI / 2);
  geo.center();

  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    pos.setY(i, pos.getY(i) + (x * x + z * z) * 1.8);
  }
  geo.computeVertexNormals();
  return geo;
}

/** Realistic low-profile rounded baker's chocolate chip (NOT a tall cone spike) */
function createChocolateChipGeometry(): THREE.BufferGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.044, 0.002),
    new THREE.Vector2(0.046, 0.012),
    new THREE.Vector2(0.036, 0.026),
    new THREE.Vector2(0.018, 0.037),
    new THREE.Vector2(0.005, 0.043),
    new THREE.Vector2(0.0, 0.045),
  ];
  const geo = new THREE.LatheGeometry(pts, 18);
  geo.computeVertexNormals();
  return geo;
}

/** Broken beveled chocolate bar chunk variants (for milk & white chocolate) */
function createChocolateBarChunkGeometry(w: number, h: number, d: number): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-w * 0.5, -d * 0.45);
  shape.lineTo(w * 0.46, -d * 0.5);
  shape.lineTo(w * 0.52, d * 0.42);
  shape.lineTo(-w * 0.42, d * 0.5);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: h,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.006,
    bevelThickness: 0.006,
  });
  geo.rotateX(-Math.PI / 2);
  geo.center();
  geo.computeVertexNormals();
  return geo;
}

/** Craggy walnut half/chunk variants */
function createWalnutVariants(): THREE.BufferGeometry[] {
  const variants: THREE.BufferGeometry[] = [];
  for (let v = 0; v < 3; v++) {
    const geo = new THREE.IcosahedronGeometry(0.064, 1);
    const pos = geo.attributes.position;
    let seed = 409 + v * 733;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const cache = new Map<string, number>();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const key = `${x.toFixed(3)},${y.toFixed(3)},${z.toFixed(3)}`;
      let f = cache.get(key);
      if (f === undefined) {
        f = 0.86 + rand() * 0.32;
        cache.set(key, f);
      }
      // Subtle walnut center crease
      const crease = 1 - 0.16 * Math.exp(-Math.abs(x) * 28);
      pos.setXYZ(i, x * f * 1.15, y * f * 0.68 * crease, z * f * 0.92);
    }
    geo.computeVertexNormals();
    variants.push(geo);
  }
  return variants;
}

/** Broken Oreo cookie wedge sector */
function createOreoWedgeGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const r = 0.092;
  shape.moveTo(0, 0);
  shape.absarc(0, 0, r, -0.55, 1.35, false);
  shape.lineTo(-0.02, 0.01);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.024,
    bevelEnabled: true,
    bevelSegments: 1,
    bevelSize: 0.003,
    bevelThickness: 0.003,
  });
  geo.rotateX(-Math.PI / 2);
  geo.center();
  geo.computeVertexNormals();
  return geo;
}

function SolidPieceInstances({
  pieces,
  geometries,
  material,
}: {
  pieces: PlacedToppingPiece[];
  geometries: THREE.BufferGeometry[];
  material: THREE.Material;
}) {
  return (
    <>
      {pieces.map((p) => (
        <mesh
          key={p.key}
          geometry={geometries[p.variant % geometries.length]}
          material={material}
          position={p.position}
          quaternion={p.quaternion}
          scale={p.scale}
          castShadow
          receiveShadow
        />
      ))}
    </>
  );
}

/** Multi-layer broken Oreo piece (dark biscuit wafers + vanilla creme filling) */
function OreoCookieInstances({
  pieces,
  wedgeGeo,
  cookieMat,
  cremeMat,
}: {
  pieces: PlacedToppingPiece[];
  wedgeGeo: THREE.BufferGeometry;
  cookieMat: THREE.Material;
  cremeMat: THREE.Material;
}) {
  return (
    <>
      {pieces.map((p) => (
        <group
          key={p.key}
          position={p.position}
          quaternion={p.quaternion}
          scale={p.scale}
        >
          <mesh geometry={wedgeGeo} material={cookieMat} position={[0, 0.016, 0]} castShadow receiveShadow />
          <mesh geometry={wedgeGeo} material={cremeMat} position={[0, 0.005, 0]} scale={[0.92, 0.45, 0.92]} />
          <mesh geometry={wedgeGeo} material={cookieMat} position={[0, -0.006, 0]} castShadow receiveShadow />
        </group>
      ))}
    </>
  );
}

/** Snapped KitKat finger (milk chocolate sleeve + crisp inner wafer cross-section) */
function KitKatInstances({
  pieces,
  chocMat,
  waferMat,
}: {
  pieces: PlacedToppingPiece[];
  chocMat: THREE.Material;
  waferMat: THREE.Material;
}) {
  return (
    <>
      {pieces.map((p) => (
        <group
          key={p.key}
          position={p.position}
          quaternion={p.quaternion}
          scale={p.scale}
        >
          {/* Milk chocolate outer bar */}
          <mesh material={chocMat} position={[0, 0.025, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.24, 0.056, 0.092]} />
          </mesh>
          {/* Crispy wafer layers visible at the snapped end */}
          <mesh material={waferMat} position={[0.121, 0.025, 0]}>
            <boxGeometry args={[0.006, 0.04, 0.072]} />
          </mesh>
          <mesh material={chocMat} position={[0.124, 0.025, 0]}>
            <boxGeometry args={[0.002, 0.008, 0.072]} />
          </mesh>
        </group>
      ))}
    </>
  );
}

export function BrownieToppings({
  selectedToppingIds,
  reducedMotion,
}: BrownieToppingsProps) {
  const textures = useMemo(() => getBrowniePBRTextures(), []);
  const activeSet = useMemo(() => new Set(selectedToppingIds), [selectedToppingIds]);

  const geometries = useMemo(() => {
    const almond = createAlmondGeometry();
    const chip = createChocolateChipGeometry();
    const walnut = createWalnutVariants();
    const milkChunks = [
      createChocolateBarChunkGeometry(0.11, 0.036, 0.08),
      createChocolateBarChunkGeometry(0.09, 0.032, 0.1),
    ];
    const whiteChunks = [
      createChocolateBarChunkGeometry(0.105, 0.032, 0.082),
      createChocolateBarChunkGeometry(0.085, 0.03, 0.095),
    ];
    const oreoWedge = createOreoWedgeGeometry();
    const droplet = new THREE.SphereGeometry(1, 12, 10);
    return { almond, chip, walnut, milkChunks, whiteChunks, oreoWedge, droplet };
  }, []);

  const materials = useMemo(() => {
    const almondMat = new THREE.MeshStandardMaterial({
      map: textures.almondAlbedo,
      roughness: 0.62,
      metalness: 0.0,
    });

    const walnutMat = new THREE.MeshStandardMaterial({
      map: textures.walnutAlbedo,
      roughness: 0.78,
      metalness: 0.0,
    });

    const darkChipMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#2b130a"),
      roughness: 0.34,
      metalness: 0.0,
    });

    const milkChocMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#5a301b"),
      roughness: 0.36,
      metalness: 0.0,
    });

    const whiteChocMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#f3e5cb"),
      roughness: 0.36,
      metalness: 0.0,
    });

    const oreoCookieMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#231917"),
      roughness: 0.9,
      metalness: 0.0,
    });

    const oreoCremeMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#f7f2ea"),
      roughness: 0.65,
      metalness: 0.0,
    });

    const kitkatChocMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#5c311b"),
      roughness: 0.36,
      metalness: 0.0,
    });

    const kitkatWaferMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#dec092"),
      roughness: 0.85,
      metalness: 0.0,
    });

    // Selective glossy sheen belongs ONLY on melted drizzle sauces (restrained so it stays chocolate, never metallic)
    const caramelMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#b86118"),
      roughness: 0.16,
      metalness: 0.0,
      clearcoat: 0.65,
      clearcoatRoughness: 0.16,
      envMapIntensity: 0.5,
    });

    const chocDrizzleMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#210b05"),
      roughness: 0.24,
      metalness: 0.0,
      clearcoat: 0.42,
      clearcoatRoughness: 0.26,
      envMapIntensity: 0.42,
    });

    return {
      almondMat,
      walnutMat,
      darkChipMat,
      milkChocMat,
      whiteChocMat,
      oreoCookieMat,
      oreoCremeMat,
      kitkatChocMat,
      kitkatWaferMat,
      caramelMat,
      chocDrizzleMat,
    };
  }, [textures]);

  const placements = useMemo(() => {
    return {
      almonds: generateSolidToppingPlacements("sliced-almonds", {
        count: 22,
        edgeMargin: 0.18,
        minRadius: 0.16,
        baseScale: [1.0, 1.0, 1.0],
        scaleJitter: 0.16,
        sinkDepth: -0.004,
        tiltAmount: 0.2,
        variants: 1,
      }),
      walnuts: generateSolidToppingPlacements("chopped-walnuts", {
        count: 16,
        edgeMargin: 0.2,
        minRadius: 0.18,
        baseScale: [1.0, 0.95, 1.0],
        scaleJitter: 0.2,
        sinkDepth: 0.014,
        tiltAmount: 0.28,
        variants: 3,
      }),
      chips: generateSolidToppingPlacements("chocolate-chips", {
        count: 24,
        edgeMargin: 0.17,
        minRadius: 0.15,
        baseScale: [1.0, 1.0, 1.0],
        scaleJitter: 0.14,
        sinkDepth: 0.01,
        tiltAmount: 0.18,
        variants: 1,
      }),
      milkChoc: generateSolidToppingPlacements("milk-chocolate", {
        count: 14,
        edgeMargin: 0.2,
        minRadius: 0.18,
        baseScale: [1.0, 1.0, 1.0],
        scaleJitter: 0.18,
        sinkDepth: 0.008,
        tiltAmount: 0.22,
        variants: 2,
      }),
      whiteChoc: generateSolidToppingPlacements("white-chocolate", {
        count: 14,
        edgeMargin: 0.2,
        minRadius: 0.18,
        baseScale: [1.0, 1.0, 1.0],
        scaleJitter: 0.18,
        sinkDepth: 0.008,
        tiltAmount: 0.22,
        variants: 2,
      }),
      oreo: generateSolidToppingPlacements("oreo-cookies", {
        count: 14,
        edgeMargin: 0.2,
        minRadius: 0.2,
        baseScale: [1.05, 1.0, 1.05],
        scaleJitter: 0.18,
        sinkDepth: 0.006,
        tiltAmount: 0.24,
        variants: 1,
      }),
      kitkat: generateSolidToppingPlacements("kitkat-chunks", {
        count: 8,
        edgeMargin: 0.24,
        minRadius: 0.28,
        baseScale: [1.0, 1.0, 1.0],
        scaleJitter: 0.12,
        sinkDepth: 0.006,
        tiltAmount: 0.16,
        variants: 1,
      }),
      caramel: generateDrizzleStrands("caramel-drizzle"),
      chocDrizzle: generateDrizzleStrands("chocolate-drizzle"),
    };
  }, []);

  const caramelTubeGeos = useMemo(
    () =>
      placements.caramel.strands.map(
        (s) => new THREE.TubeGeometry(s.curve, 96, s.baseRadius, 10, false)
      ),
    [placements.caramel]
  );

  const chocTubeGeos = useMemo(
    () =>
      placements.chocDrizzle.strands.map(
        (s) => new THREE.TubeGeometry(s.curve, 96, s.baseRadius, 10, false)
      ),
    [placements.chocDrizzle]
  );

  return (
    <group name="Toppings_Root">
      {activeSet.has("sliced-almonds") && (
        <AnimatedToppingGroup name="Almonds_Group" reducedMotion={reducedMotion}>
          <SolidPieceInstances
            pieces={placements.almonds}
            geometries={[geometries.almond]}
            material={materials.almondMat}
          />
        </AnimatedToppingGroup>
      )}

      {activeSet.has("chopped-walnuts") && (
        <AnimatedToppingGroup name="Walnuts_Group" reducedMotion={reducedMotion}>
          <SolidPieceInstances
            pieces={placements.walnuts}
            geometries={geometries.walnut}
            material={materials.walnutMat}
          />
        </AnimatedToppingGroup>
      )}

      {activeSet.has("chocolate-chips") && (
        <AnimatedToppingGroup name="Chocolate_Chips_Group" reducedMotion={reducedMotion}>
          <SolidPieceInstances
            pieces={placements.chips}
            geometries={[geometries.chip]}
            material={materials.darkChipMat}
          />
        </AnimatedToppingGroup>
      )}

      {activeSet.has("milk-chocolate") && (
        <AnimatedToppingGroup name="Milk_Chocolate_Group" reducedMotion={reducedMotion}>
          <SolidPieceInstances
            pieces={placements.milkChoc}
            geometries={geometries.milkChunks}
            material={materials.milkChocMat}
          />
        </AnimatedToppingGroup>
      )}

      {activeSet.has("white-chocolate") && (
        <AnimatedToppingGroup name="White_Chocolate_Group" reducedMotion={reducedMotion}>
          <SolidPieceInstances
            pieces={placements.whiteChoc}
            geometries={geometries.whiteChunks}
            material={materials.whiteChocMat}
          />
        </AnimatedToppingGroup>
      )}

      {activeSet.has("oreo-cookies") && (
        <AnimatedToppingGroup name="Oreo_Cookies_Group" reducedMotion={reducedMotion}>
          <OreoCookieInstances
            pieces={placements.oreo}
            wedgeGeo={geometries.oreoWedge}
            cookieMat={materials.oreoCookieMat}
            cremeMat={materials.oreoCremeMat}
          />
        </AnimatedToppingGroup>
      )}

      {activeSet.has("kitkat-chunks") && (
        <AnimatedToppingGroup name="KitKat_Group" reducedMotion={reducedMotion}>
          <KitKatInstances
            pieces={placements.kitkat}
            chocMat={materials.kitkatChocMat}
            waferMat={materials.kitkatWaferMat}
          />
        </AnimatedToppingGroup>
      )}

      {activeSet.has("caramel-drizzle") && (
        <AnimatedToppingGroup name="Caramel_Drizzle" reducedMotion={reducedMotion}>
          {caramelTubeGeos.map((geo, i) => (
            <mesh
              key={`caramel-tube-${i}`}
              geometry={geo}
              material={materials.caramelMat}
              castShadow
              receiveShadow
            />
          ))}
          <SolidPieceInstances
            pieces={placements.caramel.droplets}
            geometries={[geometries.droplet]}
            material={materials.caramelMat}
          />
        </AnimatedToppingGroup>
      )}

      {activeSet.has("chocolate-drizzle") && (
        <AnimatedToppingGroup name="Chocolate_Drizzle" reducedMotion={reducedMotion}>
          {chocTubeGeos.map((geo, i) => (
            <mesh
              key={`choc-tube-${i}`}
              geometry={geo}
              material={materials.chocDrizzleMat}
              castShadow
              receiveShadow
            />
          ))}
          <SolidPieceInstances
            pieces={placements.chocDrizzle.droplets}
            geometries={[geometries.droplet]}
            material={materials.chocDrizzleMat}
          />
        </AnimatedToppingGroup>
      )}
    </group>
  );
}
