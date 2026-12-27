"use client";

import React, { Component, Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Html,
  Lightformer,
  OrbitControls,
} from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { BrownieFinishId, BrownieVarietyId } from "@/types/brownie";
import { BrownieModel } from "@/components/studio/BrownieModel";

export type CameraPreset = "hero" | "top" | "side" | "closeup";

const CAMERA_PRESETS: Record<
  CameraPreset,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  hero: { pos: [2.75, 2.0, 2.9], target: [0, 0.02, 0] },
  top: { pos: [0.02, 4.25, 0.58], target: [0, 0.02, 0] },
  side: { pos: [3.0, 0.62, 0.75], target: [0, 0.04, 0] },
  closeup: { pos: [1.52, 1.26, 1.62], target: [0, 0.2, 0] },
};

function CameraRig({
  preset,
  presetTrigger,
  reducedMotion,
}: {
  preset: CameraPreset;
  presetTrigger: number;
  reducedMotion: boolean;
}) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const desiredPos = useRef(new THREE.Vector3(...CAMERA_PRESETS.hero.pos));
  const desiredTarget = useRef(new THREE.Vector3(...CAMERA_PRESETS.hero.target));
  const animating = useRef(false);

  // Only triggers when user explicitly picks a camera preset — never resets on device rotation!
  useEffect(() => {
    const cfg = CAMERA_PRESETS[preset];
    desiredPos.current.set(...cfg.pos);
    desiredTarget.current.set(...cfg.target);

    if (reducedMotion) {
      camera.position.copy(desiredPos.current);
      if (controlsRef.current) {
        controlsRef.current.target.copy(desiredTarget.current);
        controlsRef.current.update();
      }
      animating.current = false;
    } else if (presetTrigger > 0) {
      animating.current = true;
    }
  }, [preset, presetTrigger, camera, reducedMotion]);

  useFrame((_, delta) => {
    if (!animating.current || !controlsRef.current) return;
    const step = 1 - Math.exp(-delta * 6.5);
    camera.position.lerp(desiredPos.current, step);
    controlsRef.current.target.lerp(desiredTarget.current, step);
    controlsRef.current.update();

    if (camera.position.distanceTo(desiredPos.current) < 0.02) {
      animating.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan={false}
      enableDamping
      dampingFactor={0.075}
      minDistance={1.65}
      maxDistance={4.9}
      minPolarAngle={0.14}
      maxPolarAngle={Math.PI / 2 - 0.08}
      rotateSpeed={0.82}
      zoomSpeed={0.82}
      touches={{
        ONE: THREE.TOUCH.ROTATE,
        TWO: THREE.TOUCH.DOLLY_ROTATE,
      }}
      onStart={() => {
        animating.current = false;
      }}
    />
  );
}

class WebGLErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function StudioLoader() {
  return (
    <Html center>
      <div className="flex flex-col items-center gap-2.5 rounded-2xl border border-[#24150f]/10 bg-white/85 px-5 py-3.5 text-center shadow-lg backdrop-blur-md">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#b98b59] border-t-transparent" />
        <p className="text-xs font-medium tracking-wide text-[#24150f]">
          Setting up your brownie...
        </p>
      </div>
    </Html>
  );
}

function WebGLFallbackCard() {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-2xl bg-[#efe7dc] p-6 text-center">
      <img
        src="/images/brownie-fudge-stack.jpg"
        alt="Aahiba Brownies signature fudge brownie"
        className="mb-4 h-44 w-44 rounded-2xl object-cover shadow-lg sm:h-52 sm:w-52"
      />
      <p className="font-serif text-xl font-semibold text-[#24150f]">
        3D Preview Unavailable on This Device
      </p>
      <p className="mt-1.5 max-w-sm text-sm text-[#68432f]">
        You can still pick your brownie variety, pack size, and toppings below, see your live
        total, and send your order via WhatsApp.
      </p>
    </div>
  );
}

const CAMERA_OPTIONS: { id: CameraPreset; label: string }[] = [
  { id: "hero", label: "3/4 View" },
  { id: "top", label: "Top" },
  { id: "side", label: "Side" },
  { id: "closeup", label: "Close-Up" },
];

interface BrownieCanvasProps {
  varietyId: BrownieVarietyId;
  finishId: BrownieFinishId;
  selectedToppingIds: string[];
  cameraPreset: CameraPreset;
  presetTrigger: number;
  onSelectPreset: (preset: CameraPreset) => void;
}

export function BrownieCanvas({
  varietyId,
  finishId,
  selectedToppingIds,
  cameraPreset,
  presetTrigger,
  onSelectPreset,
}: BrownieCanvasProps) {
  const [webglSupported, setWebglSupported] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const gl =
        canvas.getContext("webgl2") ||
        canvas.getContext("webgl") ||
        canvas.getContext("experimental-webgl");
      if (!gl) setWebglSupported(false);
    } catch {
      setWebglSupported(false);
    }

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  if (!webglSupported) {
    return <WebGLFallbackCard />;
  }

  return (
    <div className="flex h-full w-full flex-col select-none">
      {/* Unobstructed Interactive 3D Stage */}
      <div className="relative min-h-0 flex-1">
        <WebGLErrorBoundary fallback={<WebGLFallbackCard />}>
          <Canvas
            shadows
            dpr={[1, 1.75]}
            camera={{ position: CAMERA_PRESETS.hero.pos, fov: 36, near: 0.1, far: 30 }}
            gl={{
              antialias: true,
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.0,
              powerPreference: "high-performance",
            }}
            className="h-full w-full touch-none"
          >
            <color attach="background" args={["#efe7dc"]} />
            <fog attach="fog" args={["#efe7dc", 8, 18]} />

            <ambientLight intensity={0.82} color="#fffaf2" />
            <directionalLight
              position={[3.6, 5.4, 3.4]}
              intensity={1.75}
              color="#fff8ee"
              castShadow
              shadow-mapSize-width={1536}
              shadow-mapSize-height={1536}
              shadow-camera-near={0.5}
              shadow-camera-far={14}
              shadow-camera-left={-2.6}
              shadow-camera-right={2.6}
              shadow-camera-top={2.6}
              shadow-camera-bottom={-2.6}
              shadow-bias={-0.0002}
            />
            <directionalLight position={[-3.4, 2.8, 2.2]} intensity={0.88} color="#fff3e4" />
            <directionalLight position={[-1.8, 3.2, -3.5]} intensity={0.65} color="#ffe9cf" />

            <Environment resolution={128}>
              <group rotation={[-Math.PI / 3, 0, 0.35]}>
                <Lightformer
                  form="rect"
                  intensity={1.2}
                  color="#fffaf3"
                  position={[0, 4, 2]}
                  scale={[6, 3, 1]}
                />
                <Lightformer
                  form="rect"
                  intensity={0.8}
                  color="#fff0dc"
                  position={[-4, 2, -2]}
                  scale={[4, 4, 1]}
                />
              </group>
            </Environment>

            <Suspense fallback={<StudioLoader />}>
              <BrownieModel
                varietyId={varietyId}
                finishId={finishId}
                selectedToppingIds={selectedToppingIds}
                reducedMotion={reducedMotion}
              />
              <ContactShadows
                position={[0, -0.392, 0]}
                opacity={0.32}
                scale={5.8}
                blur={2.2}
                far={2.0}
                color="#3a2115"
              />
            </Suspense>

            <CameraRig
              preset={cameraPreset}
              presetTrigger={presetTrigger}
              reducedMotion={reducedMotion}
            />
          </Canvas>
        </WebGLErrorBoundary>

        {/* Desktop/Tablet Floating Glass Controls */}
        <div className="pointer-events-none absolute inset-x-0 bottom-3.5 hidden items-center justify-between gap-2 px-4 sm:flex">
          <div className="glass-light pointer-events-auto inline-flex items-center gap-1 rounded-full p-1">
            {CAMERA_OPTIONS.map((cam) => (
              <button
                key={cam.id}
                type="button"
                onClick={() => onSelectPreset(cam.id)}
                className={`min-h-[34px] rounded-full px-3 py-1 text-[11px] font-medium transition-colors duration-200 ${
                  cameraPreset === cam.id
                    ? "bg-[#24150f] text-[#f7f3ec]"
                    : "text-[#68432f] hover:bg-white/60 hover:text-[#24150f]"
                }`}
              >
                {cam.label}
              </button>
            ))}
          </div>

          <div className="glass-light flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[11px] text-[#68432f]">
            <span>Drag to rotate</span>
            <span>•</span>
            <span>Scroll to zoom</span>
          </div>
        </div>
      </div>

      {/* Mobile Camera Preset Bar positioned cleanly BELOW the canvas so brownie is 100% unobstructed */}
      <div className="flex items-center justify-between gap-1.5 border-t border-[#24150f]/8 bg-[#f7f3ec]/95 px-2 py-1.5 sm:hidden">
        <div className="grid flex-1 grid-cols-4 gap-1">
          {CAMERA_OPTIONS.map((cam) => (
            <button
              key={cam.id}
              type="button"
              onClick={() => onSelectPreset(cam.id)}
              className={`min-h-[40px] whitespace-nowrap rounded-full px-1.5 py-1 text-[11px] font-medium transition-colors ${
                cameraPreset === cam.id
                  ? "bg-[#24150f] text-[#f7f3ec]"
                  : "bg-[#efe7dc] text-[#68432f]"
              }`}
            >
              {cam.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
