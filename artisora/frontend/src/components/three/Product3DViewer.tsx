"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, ContactShadows, Environment, Float, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import {
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Box,
  Compass,
} from "lucide-react";
import { resolveImageUrl } from "@/lib/api";

export interface Product3DViewerProps {
  title: string;
  preset?: string;
  colors?: { primary: string; secondary: string; accent: string };
  model3dUrl?: string;
  images360?: string[];
  compact?: boolean;
}

function GLTFModel({ url }: { url: string }) {
  const gltf = useGLTF(url);
  return <primitive object={gltf.scene} scale={1.5} position={[0, -0.6, 0]} />;
}

function CraftProceduralMesh({
  preset = "amphora_vase",
  colors = { primary: "#7A5230", secondary: "#D8C8B4", accent: "#B8863B" },
}: {
  preset?: string;
  colors?: { primary: string; secondary: string; accent: string };
}) {
  const groupRef = useRef<THREE.Group>(null);

  const vasePoints = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const y = t * 2.2 - 1.1;
      const r =
        0.35 +
        Math.sin(t * Math.PI * 0.9) * 0.45 -
        (t > 0.72 ? (t - 0.72) * 1.1 : 0) +
        (t > 0.9 ? (t - 0.9) * 1.5 : 0);
      pts.push(new THREE.Vector2(Math.max(0.18, r), y));
    }
    return pts;
  }, []);

  const bowlPoints = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 18; i++) {
      const t = i / 18;
      const y = t * 0.85 - 0.42;
      const r = 0.25 + Math.pow(t, 0.65) * 0.95;
      pts.push(new THREE.Vector2(r, y));
    }
    return pts;
  }, []);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.08;
    }
  });

  if (preset === "brass_lantern") {
    return (
      <group ref={groupRef}>
        <mesh position={[0, 0, 0]} castShadow>
          <cylinderGeometry args={[0.55, 0.68, 1.45, 8]} />
          <meshStandardMaterial color={colors.primary} metalness={0.85} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0, 0]}>
          <cylinderGeometry args={[0.42, 0.52, 1.1, 8]} />
          <meshStandardMaterial
            color="#FFE2A8"
            emissive="#FFB347"
            emissiveIntensity={1.2}
            transparent
            opacity={0.7}
          />
        </mesh>
        <mesh position={[0, 0.98, 0]} castShadow>
          <coneGeometry args={[0.62, 0.55, 8]} />
          <meshStandardMaterial color={colors.accent} metalness={0.88} roughness={0.24} />
        </mesh>
        <mesh position={[0, 1.38, 0]}>
          <torusGeometry args={[0.14, 0.028, 12, 24]} />
          <meshStandardMaterial color={colors.accent} metalness={0.9} roughness={0.2} />
        </mesh>
        <pointLight position={[0, 0.1, 0]} intensity={1.8} color="#FFCB77" distance={4} />
      </group>
    );
  }

  if (preset === "carved_bowl") {
    return (
      <group ref={groupRef}>
        <mesh castShadow>
          <latheGeometry args={[bowlPoints, 48]} />
          <meshStandardMaterial color={colors.primary} roughness={0.42} metalness={0.08} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.43, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.18, 0.04, 16, 48]} />
          <meshStandardMaterial color={colors.accent} roughness={0.35} metalness={0.3} />
        </mesh>
      </group>
    );
  }

  if (preset === "jewellery_pendant") {
    return (
      <group ref={groupRef}>
        <mesh castShadow>
          <torusGeometry args={[0.82, 0.09, 24, 64]} />
          <meshStandardMaterial color={colors.primary} metalness={0.92} roughness={0.18} />
        </mesh>
        <mesh position={[0, -0.82, 0]} castShadow>
          <octahedronGeometry args={[0.32, 0]} />
          <meshPhysicalMaterial
            color={colors.accent}
            roughness={0.12}
            metalness={0.1}
            transmission={0.55}
            thickness={0.8}
          />
        </mesh>
      </group>
    );
  }

  if (preset === "glass_decanter") {
    return (
      <group ref={groupRef}>
        <mesh castShadow>
          <latheGeometry args={[vasePoints, 48]} />
          <meshPhysicalMaterial
            color={colors.primary}
            roughness={0.08}
            metalness={0.05}
            transmission={0.82}
            thickness={1.2}
            ior={1.52}
          />
        </mesh>
        <mesh position={[0, 1.25, 0]}>
          <sphereGeometry args={[0.2, 24, 24]} />
          <meshPhysicalMaterial color={colors.accent} roughness={0.1} transmission={0.75} thickness={0.6} />
        </mesh>
      </group>
    );
  }

  if (preset === "woven_basket" || preset === "woven_rug") {
    return (
      <group ref={groupRef}>
        {[0, 1, 2, 3, 4].map((ring) => (
          <mesh key={ring} position={[0, -0.45 + ring * 0.22, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[0.62 + ring * 0.08, 0.11, 16, 48]} />
            <meshStandardMaterial
              color={ring % 2 === 0 ? colors.primary : colors.secondary}
              roughness={0.82}
              metalness={0.04}
            />
          </mesh>
        ))}
        <mesh position={[0, -0.52, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.62, 32]} />
          <meshStandardMaterial color={colors.accent} roughness={0.85} />
        </mesh>
      </group>
    );
  }

  if (preset === "sculpture_bust" || preset === "stone_mandala") {
    return (
      <group ref={groupRef}>
        <mesh position={[0, -0.95, 0]} castShadow>
          <cylinderGeometry args={[0.62, 0.72, 0.28, 32]} />
          <meshStandardMaterial color="#2A2521" roughness={0.4} metalness={0.2} />
        </mesh>
        <mesh position={[0, 0.12, 0]} castShadow>
          <torusKnotGeometry args={[0.52, 0.17, 120, 24]} />
          <meshStandardMaterial color={colors.primary} roughness={0.35} metalness={0.55} />
        </mesh>
      </group>
    );
  }

  if (preset === "wooden_chair") {
    return (
      <group ref={groupRef}>
        <mesh position={[0, 0, 0]} castShadow>
          <cylinderGeometry args={[0.85, 0.85, 0.14, 36]} />
          <meshStandardMaterial color={colors.primary} roughness={0.55} />
        </mesh>
        {[
          [-0.45, -0.55, -0.45, 0.15, 0.15],
          [0.45, -0.55, -0.45, 0.15, -0.15],
          [-0.45, -0.55, 0.45, -0.15, 0.15],
          [0.45, -0.55, 0.45, -0.15, -0.15],
        ].map(([x, y, z, rx, rz], idx) => (
          <mesh key={idx} position={[x, y, z]} rotation={[rx, 0, rz]} castShadow>
            <cylinderGeometry args={[0.07, 0.05, 1.15, 16]} />
            <meshStandardMaterial color={colors.secondary} roughness={0.6} />
          </mesh>
        ))}
      </group>
    );
  }

  if (preset === "candle_vessel") {
    return (
      <group ref={groupRef}>
        <mesh position={[0, -0.1, 0]} castShadow>
          <cylinderGeometry args={[0.72, 0.65, 1.15, 40]} />
          <meshStandardMaterial color={colors.secondary} roughness={0.72} />
        </mesh>
        <mesh position={[0, 0.46, 0]}>
          <cylinderGeometry args={[0.64, 0.64, 0.08, 40]} />
          <meshStandardMaterial color={colors.primary} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.68, 0]}>
          <coneGeometry args={[0.07, 0.24, 16]} />
          <meshStandardMaterial color="#FFD166" emissive="#FF9F1C" emissiveIntensity={2} />
        </mesh>
        <pointLight position={[0, 0.85, 0]} intensity={1.2} color="#FFB703" distance={3} />
      </group>
    );
  }

  // Default: sculptural amphora vase
  return (
    <group ref={groupRef}>
      <mesh castShadow>
        <latheGeometry args={[vasePoints, 48]} />
        <meshStandardMaterial color={colors.primary} roughness={0.34} metalness={0.12} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.35, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.76, 0.024, 12, 48]} />
        <meshStandardMaterial color={colors.accent} metalness={0.75} roughness={0.25} />
      </mesh>
      <mesh position={[0, -1.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.38, 0.03, 12, 36]} />
        <meshStandardMaterial color={colors.secondary} roughness={0.5} />
      </mesh>
    </group>
  );
}

export function Product3DViewer({
  title,
  preset = "amphora_vase",
  colors = { primary: "#7A5230", secondary: "#D8C8B4", accent: "#B8863B" },
  model3dUrl,
  images360 = [],
  compact = false,
}: Product3DViewerProps) {
  const [mode, setMode] = useState<"3d" | "360">("3d");
  const [autoRotate, setAutoRotate] = useState(true);
  const [zoomDistance, setZoomDistance] = useState(4.2);
  const [fullscreen, setFullscreen] = useState(false);

  // 360-degree image sequence interactive drag state
  const frames = images360.length > 0 ? images360 : [];
  const [frameIndex, setFrameIndex] = useState(0);
  const [seqZoom, setSeqZoom] = useState(1);
  const [spinAngle, setSpinAngle] = useState(0);
  const draggingRef = useRef(false);
  const lastXRef = useRef(0);
  const controlsRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) setAutoRotate(false);
  }, []);

  useEffect(() => {
    if (mode !== "360" || !autoRotate || frames.length === 0) return;
    const timer = setInterval(() => {
      setSpinAngle((a) => (a + 3) % 360);
      setFrameIndex((idx) => (idx + 1) % frames.length);
    }, 900);
    return () => clearInterval(timer);
  }, [mode, autoRotate, frames.length]);

  const handlePointerDown = (e: React.PointerEvent) => {
    draggingRef.current = true;
    lastXRef.current = e.clientX;
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!draggingRef.current || frames.length === 0) return;
    const dx = e.clientX - lastXRef.current;
    if (Math.abs(dx) > 14) {
      const step = dx > 0 ? 1 : -1;
      setFrameIndex((prev) => (prev + step + frames.length) % frames.length);
      setSpinAngle((prev) => (prev + step * Math.round(360 / frames.length) + 360) % 360);
      lastXRef.current = e.clientX;
    }
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen?.().catch(() => {});
      setFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setFullscreen(false);
    }
  };

  const handleZoomIn = () => {
    if (mode === "3d") setZoomDistance((z) => Math.max(2.1, z - 0.5));
    else setSeqZoom((z) => Math.min(2.2, Number((z + 0.2).toFixed(2))));
  };

  const handleZoomOut = () => {
    if (mode === "3d") setZoomDistance((z) => Math.min(6.8, z + 0.5));
    else setSeqZoom((z) => Math.max(1, Number((z - 0.2).toFixed(2))));
  };

  const handleReset = () => {
    setZoomDistance(4.2);
    setSeqZoom(1);
    setFrameIndex(0);
    setSpinAngle(0);
    controlsRef.current?.reset?.();
  };

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden rounded-2xl border border-[#D8C8B4]/70 bg-gradient-to-b from-[#F4EFE6] to-[#EAE0D0] shadow-sm ${
        fullscreen ? "h-screen w-screen rounded-none" : compact ? "h-[360px]" : "h-[460px] md:h-[520px]"
      }`}
    >
      {/* Top Badge & Mode Switcher */}
      <div className="pointer-events-none absolute inset-x-4 top-4 z-20 flex flex-wrap items-center justify-between gap-2">
        <div className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full bg-[#1F1B18]/85 px-3 py-1.5 text-xs font-medium text-[#FAF7F2] backdrop-blur-md">
          <span className="h-1.5 w-1.5 rounded-full bg-[#B8863B]" />
          {mode === "3d" ? "Interactive 3D Studio" : `360° Gallery Spin (${spinAngle}°)`}
        </div>

        <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-[#D8C8B4] bg-[#FAF7F2]/90 p-1 backdrop-blur-md">
          <button
            type="button"
            onClick={() => setMode("3d")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition ${
              mode === "3d" ? "bg-[#1F1B18] text-[#FAF7F2]" : "text-[#5E554D] hover:text-[#1F1B18]"
            }`}
          >
            <Box className="h-3.5 w-3.5" />
            3D Model
          </button>
          {frames.length > 0 && (
            <button
              type="button"
              onClick={() => setMode("360")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition ${
                mode === "360" ? "bg-[#1F1B18] text-[#FAF7F2]" : "text-[#5E554D] hover:text-[#1F1B18]"
              }`}
            >
              <Compass className="h-3.5 w-3.5" />
              360° Frames
            </button>
          )}
        </div>
      </div>

      {/* Interactive Viewport */}
      {mode === "3d" ? (
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [0, 0.7, zoomDistance], fov: 40 }}
          className="h-full w-full cursor-grab active:cursor-grabbing"
        >
          <color attach="background" args={["#EFE8DC"]} />
          <ambientLight intensity={0.65} />
          <directionalLight position={[4, 6, 4]} intensity={1.35} castShadow />
          <directionalLight position={[-4, 3, -4]} intensity={0.45} color="#FFF3E0" />
          <Suspense fallback={null}>
            <Float speed={autoRotate ? 1.2 : 0} rotationIntensity={0.12} floatIntensity={0.18}>
              {model3dUrl ? (
                <GLTFModel url={model3dUrl} />
              ) : (
                <CraftProceduralMesh preset={preset} colors={colors} />
              )}
            </Float>
            <ContactShadows position={[0, -1.25, 0]} opacity={0.35} scale={8} blur={2.4} far={4} />
            <Environment preset="apartment" />
          </Suspense>
          <OrbitControls
            ref={controlsRef}
            enablePan={false}
            enableZoom={true}
            minDistance={2.0}
            maxDistance={7.0}
            autoRotate={autoRotate}
            autoRotateSpeed={1.6}
          />
        </Canvas>
      ) : (
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className="relative flex h-full w-full touch-pan-y select-none items-center justify-center overflow-hidden cursor-ew-resize"
        >
          <img
            src={resolveImageUrl(frames[frameIndex])}
            alt={`${title} 360 frame ${frameIndex + 1}`}
            draggable={false}
            style={{ transform: `scale(${seqZoom})` }}
            className="h-full w-full object-cover transition-transform duration-200"
          />
          <div className="pointer-events-none absolute bottom-16 rounded-full bg-[#1F1B18]/75 px-3 py-1 text-[11px] text-[#FAF7F2] backdrop-blur-sm">
            Drag or swipe horizontally to inspect {frames.length} gallery angles
          </div>
        </div>
      )}

      {/* Bottom Interactive Controls */}
      <div className="absolute inset-x-4 bottom-4 z-20 flex items-center justify-between">
        <span className="hidden rounded-full bg-[#FAF7F2]/85 px-3 py-1.5 text-[11px] font-medium text-[#5E554D] backdrop-blur-sm sm:inline-block">
          Drag to orbit • Pinch or scroll to zoom
        </span>
        <div className="ml-auto flex items-center gap-1.5 rounded-full border border-[#D8C8B4] bg-[#FAF7F2]/95 p-1.5 shadow-sm backdrop-blur-md">
          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            aria-label={autoRotate ? "Pause auto rotation" : "Play auto rotation"}
            className="rounded-full p-1.5 text-[#1F1B18] transition hover:bg-[#E8DFD1]"
            title={autoRotate ? "Pause rotation" : "Auto-rotate"}
          >
            {autoRotate ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={handleZoomIn}
            aria-label="Zoom in"
            className="rounded-full p-1.5 text-[#1F1B18] transition hover:bg-[#E8DFD1]"
            title="Zoom In"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleZoomOut}
            aria-label="Zoom out"
            className="rounded-full p-1.5 text-[#1F1B18] transition hover:bg-[#E8DFD1]"
            title="Zoom Out"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset camera"
            className="rounded-full p-1.5 text-[#1F1B18] transition hover:bg-[#E8DFD1]"
            title="Reset View"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label="Toggle fullscreen"
            className="rounded-full p-1.5 text-[#1F1B18] transition hover:bg-[#E8DFD1]"
            title="Fullscreen"
          >
            {fullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </div>
  );
}
