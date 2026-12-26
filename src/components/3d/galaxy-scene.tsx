"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Stars } from "@react-three/drei";
import { Suspense, useMemo, useRef, type ReactNode } from "react";
import type { Group, Mesh } from "three";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { usePreferencesStore } from "@/stores/preferences-store";

function Planet() {
  const mesh = useRef<Mesh>(null);
  const reduced = useReducedMotion();

  useFrame((_, delta) => {
    if (!mesh.current || reduced) return;
    mesh.current.rotation.y += delta * 0.08;
  });

  return (
    <mesh ref={mesh} position={[1.6, -0.35, -2.2]} scale={1.15}>
      <sphereGeometry args={[1, 48, 48]} />
      <meshStandardMaterial
        color="#21133F"
        emissive="#8B5CF6"
        emissiveIntensity={0.22}
        roughness={0.55}
        metalness={0.35}
      />
    </mesh>
  );
}

function Atmosphere() {
  return (
    <mesh position={[1.6, -0.35, -2.2]} scale={1.28}>
      <sphereGeometry args={[1, 32, 32]} />
      <meshBasicMaterial
        color="#38BDF8"
        transparent
        opacity={0.08}
        depthWrite={false}
      />
    </mesh>
  );
}

function DriftGroup({ children }: { children: ReactNode }) {
  const group = useRef<Group>(null);
  const reduced = useReducedMotion();

  useFrame(({ clock }) => {
    if (!group.current || reduced) return;
    const t = clock.getElapsedTime();
    group.current.rotation.y = Math.sin(t * 0.05) * 0.08;
    group.current.position.y = Math.sin(t * 0.2) * 0.05;
  });

  return <group ref={group}>{children}</group>;
}

function SceneContent({ performanceMode }: { performanceMode: boolean }) {
  const starCount = performanceMode ? 1200 : 2800;

  const lights = useMemo(
    () => (
      <>
        <ambientLight intensity={0.35} />
        <pointLight position={[4, 2, 3]} intensity={1.2} color="#38BDF8" />
        <pointLight position={[-3, -1, 2]} intensity={0.7} color="#8B5CF6" />
        <pointLight position={[0, 3, -2]} intensity={0.45} color="#FFD166" />
      </>
    ),
    [],
  );

  return (
    <>
      {lights}
      <DriftGroup>
        <Stars
          radius={80}
          depth={40}
          count={starCount}
          factor={performanceMode ? 2.5 : 3.2}
          saturation={0}
          fade
          speed={0.4}
        />
        <Planet />
        <Atmosphere />
      </DriftGroup>
    </>
  );
}

type GalaxySceneProps = {
  className?: string;
};

export function GalaxyScene({ className }: GalaxySceneProps) {
  const performanceMode = usePreferencesStore((s) => s.performanceMode);
  const reduced = useReducedMotion();

  return (
    <div className={className} aria-hidden>
      <Canvas
        dpr={performanceMode || reduced ? [1, 1.25] : [1, 1.75]}
        camera={{ position: [0, 0, 5.2], fov: 48 }}
        gl={{ antialias: !performanceMode, alpha: true, powerPreference: "high-performance" }}
        style={{ background: "transparent" }}
      >
        <Suspense fallback={null}>
          <SceneContent performanceMode={performanceMode || reduced} />
        </Suspense>
      </Canvas>
    </div>
  );
}
