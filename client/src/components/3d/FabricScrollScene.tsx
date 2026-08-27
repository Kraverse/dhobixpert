import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { FABRIC_SCENE } from "@/components/3d/scene-tokens";

function clamp(value: number, lower: number, upper: number) {
  return Math.min(Math.max(value, lower), upper);
}

function FabricOrb() {
  const group = useRef<THREE.Group>(null);
  const contour = useRef<THREE.Group>(null);
  const progress = useRef(0);
  const { invalidate } = useThree();

  useEffect(() => {
    let frame = 0;
    const updateProgress = () => {
      frame = 0;
      progress.current = clamp(window.scrollY / FABRIC_SCENE.scrollRange, 0, 1);
      invalidate();
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(updateProgress);
    };
    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [invalidate]);

  useFrame((state, delta) => {
    const orb = group.current;
    const rings = contour.current;
    if (!orb || !rings) return;

    const p = progress.current;
    const settle = THREE.MathUtils.damp(orb.rotation.y, 0.42 + p * 0.78, 2.7, delta);
    orb.rotation.y = settle;
    orb.rotation.z = THREE.MathUtils.damp(orb.rotation.z, -0.18 + p * 0.11, 2.5, delta);
    orb.position.y = THREE.MathUtils.damp(orb.position.y, 0.08 - p * 0.34, 2.2, delta);
    orb.scale.setScalar(THREE.MathUtils.damp(orb.scale.x, 1.05 - p * 0.1, 2.2, delta));
    rings.rotation.z += delta * 0.045;
    rings.position.y = THREE.MathUtils.damp(rings.position.y, -0.06 + p * 0.13, 2, delta);

    const active = Math.abs(orb.rotation.y - (0.42 + p * 0.78)) > 0.001 || Math.abs(orb.position.y - (0.08 - p * 0.34)) > 0.001;
    if (active) invalidate();
  });

  return (
    <group position={[0.78, 0.02, 0]}>
      <group ref={group} rotation={[-0.32, 0.42, -0.18]}>
        <mesh castShadow receiveShadow scale={[1.18, 0.78, 0.82]}>
          <icosahedronGeometry args={[1, 3]} />
          <meshPhysicalMaterial color={FABRIC_SCENE.colors.aqua} roughness={0.29} metalness={0.08} transmission={0.28} thickness={0.42} clearcoat={0.45} clearcoatRoughness={0.22} transparent opacity={0.48} depthWrite={false} />
        </mesh>
        <mesh position={[-0.28, 0.18, 0.63]} rotation={[0.85, -0.3, 0.48]} scale={[0.78, 0.32, 0.17]}>
          <sphereGeometry args={[1, 32, 20]} />
          <meshStandardMaterial color={FABRIC_SCENE.colors.pearl} roughness={0.38} metalness={0.06} transparent opacity={0.42} depthWrite={false} />
        </mesh>
        <mesh position={[0.38, -0.16, 0.61]} rotation={[-0.5, 0.44, -0.55]} scale={[0.68, 0.24, 0.12]}>
          <sphereGeometry args={[1, 32, 20]} />
          <meshStandardMaterial color="#d6f5f7" roughness={0.42} transparent opacity={0.38} depthWrite={false} />
        </mesh>
      </group>
      <group ref={contour} rotation={[1.12, 0.45, 0.08]}>
        {[1.15, 1.4, 1.7].map((radius, index) => (
          <mesh key={radius} rotation={[0, index * 0.28, index * 0.18]}>
            <torusGeometry args={[radius, 0.008, 10, 72]} />
            <meshBasicMaterial color={index === 1 ? FABRIC_SCENE.colors.cobalt : FABRIC_SCENE.colors.pearl} transparent opacity={index === 1 ? 0.34 : 0.48} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function CanvasContextGuard({ onSceneFailure }: { onSceneFailure: () => void }) {
  const { gl } = useThree();

  useEffect(() => {
    const canvas = gl.domElement;
    const onContextLost = (event: Event) => {
      event.preventDefault();
      onSceneFailure();
    };

    if (gl.getContext().isContextLost()) onSceneFailure();
    canvas.addEventListener("webglcontextlost", onContextLost, { once: true });
    return () => canvas.removeEventListener("webglcontextlost", onContextLost);
  }, [gl, onSceneFailure]);

  return null;
}

export function FabricScrollScene({ onSceneFailure }: { onSceneFailure: () => void }) {
  return (
    <Canvas
      aria-hidden="true"
      className="absolute inset-0 h-full w-full opacity-75 mix-blend-screen pointer-events-none"
      dpr={FABRIC_SCENE.dpr}
      frameloop="demand"
      gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
      camera={{ position: [0, 0, 4.7], fov: 35 }}
      performance={{ min: 0.5 }}
      onCreated={({ gl }) => {
        if (gl.getContext().isContextLost()) onSceneFailure();
      }}
    >
      <CanvasContextGuard onSceneFailure={onSceneFailure} />
      <ambientLight intensity={1.35} />
      <directionalLight position={[2.5, 3.5, 4]} intensity={2.5} color="#ffffff" />
      <pointLight position={[-2.2, -0.7, 2]} intensity={2.1} color="#7fdceb" />
      <pointLight position={[2.4, -1.3, 1.5]} intensity={1.3} color="#427dea" />
      <FabricOrb />
    </Canvas>
  );
}
