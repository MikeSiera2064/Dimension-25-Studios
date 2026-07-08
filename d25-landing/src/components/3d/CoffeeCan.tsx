"use client";

import { useRef, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, OrbitControls, useGLTF, Environment, Center } from "@react-three/drei";
import * as THREE from "three";

function Models() {
  const { scene: espressoBurst } = useGLTF("/Meshy_AI_Espresso_Burst_0708090709_texture.glb");
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.getElapsedTime() * 0.15;
    }
  });

  return (
    <group ref={groupRef}>
      <Center scale={1.9}>
        <primitive object={espressoBurst.clone()} />
      </Center>
    </group>
  );
}

export default function CoffeeCanModel() {
  return (
    <div className="w-full h-[500px] md:h-[700px] relative">
      <Canvas camera={{ position: [0, 0, 7], fov: 45 }}>
        <ambientLight intensity={1} />
        <directionalLight position={[10, 10, 5]} intensity={2} />
        <spotLight position={[-10, 10, -5]} angle={0.3} penumbra={1} intensity={2} />
        
        <Suspense fallback={null}>
          <Float speed={1.5} rotationIntensity={0.5} floatIntensity={1}>
            <Models />
          </Float>
          <Environment preset="city" />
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
