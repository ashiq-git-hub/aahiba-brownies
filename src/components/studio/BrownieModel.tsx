"use client";

import React, { useEffect, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { getBrowniePBRTextures } from "@/lib/brownieTextures";
import { getFinishById, getVarietyById } from "@/lib/pricing";
import { BrownieFinishId, BrownieVarietyId } from "@/types/brownie";
import { BrownieToppings } from "@/components/studio/BrownieToppings";

interface BrownieModelProps {
  varietyId: BrownieVarietyId;
  finishId: BrownieFinishId;
  selectedToppingIds: string[];
  reducedMotion: boolean;
}

export function BrownieModel({
  varietyId,
  finishId,
  selectedToppingIds,
  reducedMotion,
}: BrownieModelProps) {
  const gltf = useGLTF("/models/brownie-base.glb");
  const textures = useMemo(() => getBrowniePBRTextures(), []);

  const materialParams = useMemo(() => {
    const finish = getFinishById(finishId);
    const variety = getVarietyById(varietyId);

    const crustRoughness = THREE.MathUtils.clamp(0.84 * finish.roughnessScale, 0.68, 0.94);
    const fudgeRoughness = THREE.MathUtils.clamp(0.93 * finish.roughnessScale, 0.82, 0.98);

    const crustTint = new THREE.Color(variety.crustTintHex).lerp(
      new THREE.Color("#5a3220"),
      THREE.MathUtils.clamp(finish.crustDarkness, 0, 0.35)
    );
    const fudgeTint = new THREE.Color(variety.baseTintHex).lerp(
      new THREE.Color("#4a2718"),
      THREE.MathUtils.clamp(finish.crustDarkness * 0.6, 0, 0.25)
    );

    return { crustRoughness, fudgeRoughness, crustTint, fudgeTint };
  }, [varietyId, finishId]);

  /**
   * Separate matte-to-satin materials for baked top crust vs soft fudgy interior.
   * Zero clearcoat and low envMapIntensity prevent greasy/oily/plastic highlights.
   */
  const { crustMat, fudgeMat, rimMat, crumbMat, plateMat } = useMemo(() => {
    const crust = new THREE.MeshStandardMaterial({
      map: textures.crustAlbedo,
      normalMap: textures.crustNormal,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughnessMap: textures.crustRoughness,
      roughness: 0.84,
      metalness: 0.0,
      envMapIntensity: 0.28,
    });

    const fudge = new THREE.MeshStandardMaterial({
      map: textures.fudgeAlbedo,
      normalMap: textures.fudgeNormal,
      normalScale: new THREE.Vector2(0.65, 0.65),
      roughnessMap: textures.fudgeRoughness,
      roughness: 0.94,
      metalness: 0.0,
      envMapIntensity: 0.22,
    });

    const rim = new THREE.MeshStandardMaterial({
      map: textures.crustAlbedo,
      normalMap: textures.crustNormal,
      normalScale: new THREE.Vector2(0.5, 0.5),
      roughnessMap: textures.crustRoughness,
      roughness: 0.88,
      metalness: 0.0,
      envMapIntensity: 0.25,
    });

    const crumb = new THREE.MeshStandardMaterial({
      map: textures.fudgeAlbedo,
      roughness: 0.95,
      metalness: 0.0,
      envMapIntensity: 0.2,
    });

    const plate = new THREE.MeshStandardMaterial({
      map: textures.plateAlbedo,
      roughness: 0.52,
      metalness: 0.0,
      envMapIntensity: 0.45,
    });

    return { crustMat: crust, fudgeMat: fudge, rimMat: rim, crumbMat: crumb, plateMat: plate };
  }, [textures]);

  useEffect(() => {
    crustMat.roughness = materialParams.crustRoughness;
    crustMat.color.copy(materialParams.crustTint);
    crustMat.needsUpdate = true;

    fudgeMat.roughness = materialParams.fudgeRoughness;
    fudgeMat.color.copy(materialParams.fudgeTint);
    fudgeMat.needsUpdate = true;

    rimMat.color.copy(materialParams.crustTint);
    rimMat.needsUpdate = true;
  }, [crustMat, fudgeMat, rimMat, materialParams]);

  const preparedScene = useMemo(() => {
    const cloned = gltf.scene.clone(true);
    cloned.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      obj.castShadow = true;
      obj.receiveShadow = true;

      if (obj.name === "Chocolate_Surface") {
        obj.material = crustMat;
      } else if (obj.name === "Brownie_Geometry") {
        obj.material = fudgeMat;
      } else if (obj.name === "Baked_Edge") {
        obj.material = rimMat;
      } else if (obj.name === "Crumb_Details") {
        obj.material = crumbMat;
      }
    });
    return cloned;
  }, [gltf.scene, crustMat, fudgeMat, rimMat, crumbMat]);

  return (
    <group position={[0, -0.34, 0]}>
      <mesh
        position={[0, -0.052, 0]}
        receiveShadow
        castShadow
        material={plateMat}
        name="Artisan_Tasting_Plate"
      >
        <cylinderGeometry args={[2.0, 1.82, 0.095, 64]} />
      </mesh>

      <primitive object={preparedScene} />

      <BrownieToppings
        selectedToppingIds={selectedToppingIds}
        reducedMotion={reducedMotion}
      />
    </group>
  );
}

useGLTF.preload("/models/brownie-base.glb");
