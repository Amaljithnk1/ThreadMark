"use client";
import { useRef, useMemo, Suspense, useEffect, useState } from "react";
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import { MeshWobbleMaterial } from "@react-three/drei";
import * as THREE from "three";
import { usePathname } from "next/navigation";

function ClothGeometry() {
  const meshRef = useRef<THREE.Mesh>(null);
  
  const texture = useLoader(THREE.TextureLoader, "/silk.jpg");
  
  useMemo(() => {
    texture.wrapS = THREE.MirroredRepeatWrapping;
    texture.wrapT = THREE.MirroredRepeatWrapping;
    // Scale the texture more densely (3x3). 
    // Because it's mirrored, it won't have sharp cuts, but it ensures 
    // there are always folds on screen, eliminating the giant flat voids.
    texture.repeat.set(3.0, 3.0); 
    texture.colorSpace = THREE.SRGBColorSpace;
  }, [texture]);

  useFrame((state, delta) => {
    // Drastically slowed down the pan speed for an elegant, glacial flow
    texture.offset.x -= delta * 0.006;
    texture.offset.y -= delta * 0.008;

    if (meshRef.current) {
      meshRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.1) * 0.02;
    }
  });

  return (
    <mesh ref={meshRef} position={[0, 0, -2]} rotation={[-Math.PI / 16, 0, 0]}>
      <planeGeometry args={[35, 20, 64, 64]} />
      
      {/* 
        MeshWobbleMaterial uses smooth Sine waves instead of chaotic simplex noise.
        This guarantees the "ocean wave" smoothness instead of a jittery boiling effect.
      */}
      <MeshWobbleMaterial
        map={texture}
        color="#ffffff" 
        factor={0.5}    // Strength of the sweeping waves
        speed={0.2}     // Extremely slow, relaxing wave speed
        roughness={1.0} 
        metalness={0.0} 
      />
    </mesh>
  );
}

export function SiteBackground() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const isAuthOrMarketing = pathname === "/" || pathname === "/login" || pathname === "/register";

  if (isAuthOrMarketing) {
    return (
      <div className="pointer-events-none fixed inset-0 z-[0] overflow-hidden">
        <div className="absolute inset-0">
          <Canvas camera={{ position: [0, 0, 5], fov: 45 }}>
            <ambientLight intensity={3.0} color="#ffffff" />
            <Suspense fallback={null}>
              <ClothGeometry />
            </Suspense>
          </Canvas>
        </div>
        
        {/* Gradient wash to ensure text legibility */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#f7f1e7]/80 via-[#f7f1e7]/40 to-transparent" />
      </div>
    );
  }

  // Option B: Static subtle texture for data pages
  return (
    <div className="pointer-events-none fixed inset-0 z-[0] overflow-hidden bg-[#EDE6D8]">
      <div 
        className="absolute inset-0 bg-cover bg-center opacity-15 mix-blend-multiply"
        style={{ backgroundImage: 'url(/silk.jpg)' }}
      />
    </div>
  );
}
