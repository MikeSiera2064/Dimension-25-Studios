"use client";

import { useEffect, useMemo, useRef, useState, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, OrbitControls, useGLTF, Environment, Lightformer, Center } from "@react-three/drei";
import * as THREE from "three";

function Models({ active }: { active: boolean }) {
  const { scene: espressoBurst } = useGLTF("/Meshy_AI_Espresso_Burst_0708090709_texture.glb");
  const clonedScene = useMemo(() => espressoBurst.clone(), [espressoBurst]);
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (active && groupRef.current) {
      groupRef.current.rotation.y += delta * 0.15;
    }
  });

  return (
    <group ref={groupRef}>
      <Center scale={1.9}>
        <primitive object={clonedScene} />
      </Center>
    </group>
  );
}

export default function CoffeeCanModel() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "100px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="w-full h-[500px] md:h-[700px] relative">
      <Canvas
        dpr={[1, 1.5]}
        frameloop={inView ? "always" : "never"}
        gl={{ powerPreference: "high-performance", antialias: true }}
        camera={{ position: [0, 0, 7], fov: 45 }}
      >
        <ambientLight intensity={1} />
        <directionalLight position={[10, 10, 5]} intensity={2} />
        <spotLight position={[-10, 10, -5]} angle={0.3} penumbra={1} intensity={2} />

        <Suspense fallback={null}>
          <Float speed={inView ? 1.5 : 0} rotationIntensity={0.5} floatIntensity={1}>
            <Models active={inView} />
          </Float>
          <Environment resolution={128} frames={1}>
            <group rotation={[-Math.PI / 3, 0, 1]}>
              <Lightformer form="circle" intensity={4} rotation-x={Math.PI / 2} position={[0, 5, -9]} scale={2} />
              <Lightformer form="circle" intensity={2} rotation-y={Math.PI / 2} position={[-5, 1, -1]} scale={2} />
              <Lightformer form="circle" intensity={2} rotation-y={Math.PI / 2} position={[-5, -1, -1]} scale={2} />
              <Lightformer form="circle" intensity={2} rotation-y={-Math.PI / 2} position={[10, 1, 0]} scale={8} />
            </group>
          </Environment>
        </Suspense>

        <OrbitControls
          enableZoom={false}
          enablePan={false}
          minPolarAngle={Math.PI / 2.5}
          maxPolarAngle={Math.PI / 1.5}
        />
      </Canvas>
    </div>
  );
}
