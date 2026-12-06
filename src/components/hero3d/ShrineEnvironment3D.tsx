import React, { useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshReflectorMaterial, useTexture } from '@react-three/drei';
import * as THREE from 'three';

interface ShrineEnvironment3DProps {
  highQuality: boolean;
  lanternLightsRef: React.MutableRefObject<(THREE.PointLight | null)[]>;
  backdropMatRef: React.MutableRefObject<THREE.MeshBasicMaterial | null>;
  waterRippleRef: React.MutableRefObject<THREE.Mesh | null>;
  waterRippleMatRef: React.MutableRefObject<THREE.MeshBasicMaterial | null>;
}

const LANTERN_LIGHT_POSITIONS: [number, number, number][] = [
  [-2.8, -0.6, -1.8],
  [2.8, -0.6, -1.8],
];

export const ShrineEnvironment3D: React.FC<ShrineEnvironment3DProps> = ({
  highQuality,
  lanternLightsRef,
  backdropMatRef,
  waterRippleRef,
  waterRippleMatRef,
}) => {
  const sourceTexture = useTexture('/images/shrine-backdrop-bright.jpg');

  // Seamless 360-degree wrap preserving natural proportions across the camera FOV
  const panoramaTexture = useMemo(() => {
    const tex = sourceTexture.clone();
    tex.wrapS = THREE.MirroredRepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.repeat.set(3, 1);
    tex.offset.set(0.0, 0);
    tex.needsUpdate = true;
    return tex;
  }, [sourceTexture]);

  React.useEffect(() => {
    return () => {
      panoramaTexture.dispose();
    };
  }, [panoramaTexture]);

  const lanternSeeds = useMemo(
    () => LANTERN_LIGHT_POSITIONS.map((pos, idx) => ({ pos, phase: idx * 1.15 })),
    []
  );

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    lanternSeeds.forEach((l, idx) => {
      const light = lanternLightsRef.current[idx];
      if (light && light.userData.awakened) {
        light.intensity = 0.95 + Math.sin(t * 3.8 + l.phase) * 0.12;
      }
    });
  });

  return (
    <group>
      {/* Subtle Golden-Hour Morning Haze blending foreground water into the horizon */}
      <fogExp2 attach="fog" args={['#D8C8BA', 0.0045]} />

      {/* ===== 360° SUNLIT ITSUKUSHIMA RED-AND-WHITE SHRINE PANORAMA ===== */}
      <mesh position={[0, 3.8, 0]} scale={[-1, 1, 1]}>
        <cylinderGeometry args={[28, 28, 22, 64, 1, true]} />
        <meshBasicMaterial
          ref={backdropMatRef}
          map={panoramaTexture}
          side={THREE.BackSide}
          transparent
          opacity={0}
          toneMapped={true}
          fog={false}
        />
      </mesh>

      {/* Overhead Bright Blue Zenith Sky Cap matching top of the photo */}
      <mesh position={[0, 14.2, 0]}>
        <circleGeometry args={[30, 48]} />
        <meshBasicMaterial color="#4A8BC7" side={THREE.BackSide} fog={false} />
      </mesh>

      {/* Soft Warm Golden Sunlight Cone */}
      <mesh position={[-1.4, 3.6, -5.6]} rotation={[0.25, 0, -0.15]}>
        <coneGeometry args={[5.0, 11.5, 24, 1, true]} />
        <meshBasicMaterial
          color="#FDE68A"
          transparent
          opacity={0.025}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* ===== WARM LANTERN POINT LIGHTS ===== */}
      {lanternSeeds.map((item, idx) => (
        <pointLight
          key={idx}
          ref={(el) => {
            lanternLightsRef.current[idx] = el;
          }}
          position={item.pos}
          color="#fbbf24"
          intensity={0}
          distance={7.5}
          decay={2}
        />
      ))}

      {/* ===== FOREGROUND REFLECTIVE SHRINE WATER SURFACE (MATCHING GOLDEN-BLUE WATER) ===== */}
      <mesh position={[0, -1.94, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[30, 64]} />
        {!highQuality ? (
          <meshStandardMaterial
            color="#3E5468"
            roughness={0.42}
            metalness={0.22}
          />
        ) : (
          <MeshReflectorMaterial
            blur={[180, 60]}
            resolution={256}
            mixBlur={0.85}
            mixStrength={12}
            roughness={0.34}
            depthScale={1.0}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.4}
            color="#364B5E"
            metalness={0.38}
            mirror={0.28}
          />
        )}
      </mesh>

      {/* Animated Golden Water Ripple Ring */}
      <mesh
        ref={waterRippleRef}
        position={[0.78, -1.91, 0.35]}
        rotation={[-Math.PI / 2, 0, 0]}
        visible={false}
      >
        <ringGeometry args={[1.2, 1.42, 48]} />
        <meshBasicMaterial
          ref={waterRippleMatRef}
          color="#F59E0B"
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
};
