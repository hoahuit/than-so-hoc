import { Suspense, useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { GoddessGLTFCharacter } from './GoddessGLTFCharacter';
import type { GoddessAnimationState, GoddessModelConfig } from './goddessConfig';

const WING_SPARKLE_COUNT = 26;
const SPARKLE_DUMMY = new THREE.Object3D();

function WingCelestialGlitter({ boosted }: { boosted: boolean }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const geom = useMemo(() => new THREE.OctahedronGeometry(1, 0), []);

  const seeds = useMemo(
    () =>
      Array.from({ length: WING_SPARKLE_COUNT }, (_, i) => {
        const side = i % 2 === 0 ? 1 : -1;
        return {
          x: side * (0.22 + ((i * 37) % 100) * 0.0085),
          y: 0.92 + ((i * 53) % 100) * 0.009,
          z: -0.22 - ((i * 29) % 100) * 0.003,
          speed: 0.9 + ((i * 19) % 10) * 0.14,
          phase: i * 0.72,
          baseScale: 0.014 + (i % 4) * 0.0045,
        };
      }),
    []
  );

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const gold = new THREE.Color('#ffe59e');
    const sakura = new THREE.Color('#ffd1e6');
    for (let i = 0; i < WING_SPARKLE_COUNT; i++) {
      mesh.setColorAt(i, i % 3 === 0 ? sakura : gold);
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    return () => {
      geom.dispose();
    };
  }, [geom]);

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const t = state.clock.elapsedTime;
    const mult = boosted ? 1.45 : 1.0;

    for (let i = 0; i < WING_SPARKLE_COUNT; i++) {
      const s = seeds[i];
      const twinkle = Math.max(0.15, Math.sin(t * s.speed * 2.4 + s.phase) * 0.5 + 0.5);
      SPARKLE_DUMMY.position.set(
        s.x + Math.sin(t * 0.9 + s.phase) * 0.08,
        s.y + Math.cos(t * 1.1 + s.phase) * 0.09,
        s.z + Math.sin(t * 0.7 + s.phase) * 0.05
      );
      SPARKLE_DUMMY.rotation.set(t * 1.5 + s.phase, t * 1.9, 0);
      SPARKLE_DUMMY.scale.setScalar(s.baseScale * twinkle * mult);
      SPARKLE_DUMMY.updateMatrix();
      mesh.setMatrixAt(i, SPARKLE_DUMMY.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[geom, undefined, WING_SPARKLE_COUNT]} frustumCulled={false}>
      <meshBasicMaterial
        toneMapped={false}
        transparent
        opacity={0.95}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </instancedMesh>
  );
}

export interface HeroAnimeGoddessProps {
  /** Shared GSAP-animated container group managed by SacredHeroCanvas */
  angelGroupRef: RefObject<THREE.Group | null>;
  /** Current ceremony pose mode ('arrival' | 'fly' | 'present') */
  poseModeRef: RefObject<string>;
  /** Omikuji ritual draw phase */
  drawPhase: 'idle' | 'shaking' | 'ejecting' | 'finished';
  /** Optional configurable override for model URL, variant, or cel-shading */
  config?: Partial<GoddessModelConfig>;
  /** Callback when GLB model finishes mounting */
  onReady?: () => void;
}

/**
 * Adapter mounting the reusable Genshin-inspired GLB anime goddess inside Hero SacredHeroCanvas,
 * bridging GSAP ceremony choreography + Omikuji box draw reactions + sanctuary rim lighting.
 */
export function HeroAnimeGoddess({
  angelGroupRef,
  poseModeRef,
  drawPhase,
  config: configOverrides,
  onReady,
}: HeroAnimeGoddessProps) {
  const [ceremonyPose, setCeremonyPose] = useState<string>('fly');

  useFrame(() => {
    const mode = poseModeRef.current;
    if (mode && mode !== ceremonyPose) {
      setCeremonyPose(mode);
    }
  });

  const animationState: GoddessAnimationState =
    drawPhase === 'shaking'
      ? 'summon'
      : drawPhase === 'ejecting'
        ? 'deal'
        : ceremonyPose === 'fly' || ceremonyPose === 'arrival'
          ? 'summon'
          : 'idle';

  const mergedConfig = useMemo<Partial<GoddessModelConfig>>(
    () => ({
      variant: 'celestial-ivory',
      scale: 1.46,
      positionY: 0,
      celShading: {
        enabled: true,
        outlineEnabled: true,
        outlineThickness: 0.0028,
        outlineColor: '#2E0A16',
        rimColor: '#FFE4A3',
        rimStrength: 0.85,
        rimPower: 2.5,
      },
      ...configOverrides,
    }),
    [configOverrides]
  );

  return (
    <group ref={angelGroupRef}>
      {/* Balanced shrine face-key & sakura-gold wing rim lights (keeps robe textures crisp without Bloom blowout) */}
      <pointLight position={[0.35, 1.55, 1.75]} intensity={1.25} distance={5.0} color="#FFF3DF" />
      <pointLight position={[0, 1.45, -1.1]} intensity={1.85} distance={4.5} color="#FFE0A3" />

      <WingCelestialGlitter boosted={animationState === 'summon' || animationState === 'deal'} />

      <Suspense fallback={null}>
        <GoddessGLTFCharacter
          config={mergedConfig}
          animationState={animationState}
          onReady={onReady}
        />
      </Suspense>
    </group>
  );
}
