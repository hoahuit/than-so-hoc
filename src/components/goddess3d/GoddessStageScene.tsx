import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { GoddessGLTFCharacter } from './GoddessGLTFCharacter';
import {
  GODDESS_VARIANTS,
  mergeGoddessConfig,
  type GoddessAnimationState,
  type GoddessModelConfig,
} from './goddessConfig';

export interface GoddessStageSceneProps {
  config?: Partial<GoddessModelConfig>;
  animationState?: GoddessAnimationState;
  pointerParallax?: { x: number; y: number };
  isMobile?: boolean;
  allowOrbit?: boolean;
  onReady?: () => void;
}

const PARTICLE_COUNT_DESKTOP = 42;
const PARTICLE_COUNT_MOBILE = 24;
const DUMMY_OBJ = new THREE.Object3D();

/**
 * GPU-instanced golden & sakura magical sparkles gently rising around the goddess.
 */
function MagicalSanctuaryParticles({
  count,
  colorPrimary,
  colorSecondary,
  isSummoning,
}: {
  count: number;
  colorPrimary: string;
  colorSecondary: string;
  isSummoning: boolean;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const materialRef = useRef<THREE.MeshBasicMaterial>(null);

  const seeds = useMemo(() => {
    const arr: Array<{
      radius: number;
      angle: number;
      y: number;
      speed: number;
      scale: number;
      phase: number;
      isSecondary: boolean;
    }> = [];
    for (let i = 0; i < count; i++) {
      const r = 0.55 + ((i * 73) % 100) / 110;
      arr.push({
        radius: r,
        angle: (i / count) * Math.PI * 2,
        y: -0.85 + ((i * 37) % 100) / 48,
        speed: 0.22 + ((i * 19) % 100) / 260,
        scale: 0.012 + ((i * 11) % 10) * 0.0022,
        phase: i * 0.9,
        isSecondary: i % 3 === 0,
      });
    }
    return arr;
  }, [count]);

  const geometry = useMemo(() => new THREE.OctahedronGeometry(1, 0), []);
  const colorA = useMemo(() => new THREE.Color(colorPrimary), [colorPrimary]);
  const colorB = useMemo(() => new THREE.Color(colorSecondary), [colorSecondary]);

  useEffect(() => {
    if (!meshRef.current) return;
    for (let i = 0; i < seeds.length; i++) {
      meshRef.current.setColorAt(i, seeds[i].isSecondary ? colorB : colorA);
    }
    if (meshRef.current.instanceColor) {
      meshRef.current.instanceColor.needsUpdate = true;
    }
    return () => {
      geometry.dispose();
    };
  }, [seeds, colorA, colorB, geometry]);

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const t = state.clock.elapsedTime;
    const boost = isSummoning ? 2.1 : 1.0;

    for (let i = 0; i < seeds.length; i++) {
      const s = seeds[i];
      const angle = s.angle + t * 0.24 * boost + Math.sin(t * 0.8 + s.phase) * 0.18;
      const cycleY = ((s.y + t * s.speed * boost + 0.95) % 2.1) - 0.95;
      const pulse = 0.55 + 0.45 * Math.sin(t * 2.6 + s.phase);

      DUMMY_OBJ.position.set(
        Math.cos(angle) * s.radius,
        cycleY,
        Math.sin(angle) * s.radius * 0.65 - 0.05
      );
      DUMMY_OBJ.rotation.set(t * 0.9 + s.phase, t * 1.1, 0);
      DUMMY_OBJ.scale.setScalar(s.scale * pulse * (isSummoning ? 1.25 : 1.0));
      DUMMY_OBJ.updateMatrix();
      mesh.setMatrixAt(i, DUMMY_OBJ.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;

    if (materialRef.current) {
      materialRef.current.opacity = isSummoning ? 0.92 : 0.72;
    }
  });

  return (
    <instancedMesh ref={meshRef} args={[geometry, undefined, count]} frustumCulled={false}>
      <meshBasicMaterial
        ref={materialRef}
        transparent
        opacity={0.75}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </instancedMesh>
  );
}

/**
 * Glowing celestial rune halo & soft floor light ring beneath the goddess.
 */
function CelestialSanctuaryAura({
  haloColor,
  isSummoning,
}: {
  haloColor: string;
  isSummoning: boolean;
}) {
  const runeRingRef = useRef<THREE.Mesh>(null);
  const auraGlowRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (runeRingRef.current) {
      runeRingRef.current.rotation.z += Math.min(delta, 0.05) * (isSummoning ? 0.85 : 0.22);
      const scale = isSummoning ? 1.08 + Math.sin(t * 4) * 0.03 : 1.0 + Math.sin(t * 1.4) * 0.015;
      runeRingRef.current.scale.setScalar(scale);
    }
    if (auraGlowRef.current) {
      const mat = auraGlowRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = isSummoning
        ? 0.28 + Math.sin(t * 5) * 0.06
        : 0.14 + Math.sin(t * 1.8) * 0.03;
    }
  });

  return (
    <group>
      {/* Subtle sacred golden magic circle on floor */}
      <mesh ref={runeRingRef} position={[0, -0.91, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.46, 0.50, 48]} />
        <meshBasicMaterial
          color={haloColor}
          transparent
          opacity={isSummoning ? 0.65 : 0.36}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Soft translucent warm aura disc behind upper body */}
      <mesh ref={auraGlowRef} position={[0, 0.32, -0.35]}>
        <circleGeometry args={[0.78, 36]} />
        <meshBasicMaterial
          color="#FFF4E5"
          transparent
          opacity={0.16}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}

export function GoddessStageScene({
  config: configOverrides,
  animationState = 'idle',
  pointerParallax = { x: 0, y: 0 },
  isMobile = false,
  allowOrbit = true,
  onReady,
}: GoddessStageSceneProps) {
  const cfg = useMemo(() => mergeGoddessConfig(configOverrides), [configOverrides]);
  const palette = GODDESS_VARIANTS[cfg.variant];
  const isSummoning = animationState === 'summon' || animationState === 'deal';
  const stageGroupRef = useRef<THREE.Group>(null);
  const { camera } = useThree();

  // Keep camera framed full-body harmoniously across mobile & desktop breakpoints
  useEffect(() => {
    if (isMobile) {
      camera.position.set(0, 0.12, 3.12);
    } else {
      camera.position.set(0, 0.08, 3.04);
    }
    camera.lookAt(0, -0.02, 0);
  }, [camera, isMobile]);

  useFrame((state, delta) => {
    if (!stageGroupRef.current) return;
    const clampedDelta = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const targetRotY = pointerParallax.x * 0.14;
    const targetRotX = pointerParallax.y * 0.05;
    stageGroupRef.current.rotation.y = THREE.MathUtils.lerp(
      stageGroupRef.current.rotation.y,
      targetRotY,
      clampedDelta * 3.2
    );
    stageGroupRef.current.rotation.x = THREE.MathUtils.lerp(
      stageGroupRef.current.rotation.x,
      targetRotX,
      clampedDelta * 3.2
    );
    stageGroupRef.current.position.y =
      Math.sin(t * (isSummoning ? 2.6 : 1.45)) * (isSummoning ? 0.032 : 0.016);
  });

  return (
    <>
      {/* Procedural HDR Lightformers (zero network requests) */}
      <Environment resolution={128}>
        <Lightformer
          form="ring"
          intensity={1.6}
          color="#FFF4E5"
          scale={5}
          position={[0, 3, 2]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.2}
          color="#F4B7C5"
          scale={[4, 3, 1]}
          position={[-3, 1, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.4}
          color="#E6BD72"
          scale={[4, 3, 1]}
          position={[3, 2, -2]}
          target={[0, 0, 0]}
        />
      </Environment>

      {/* Three-point anime RPG lighting: crisp frontal key, sakura fill, warm gold rim */}
      <ambientLight intensity={0.82} color="#FFF5EB" />
      <hemisphereLight args={['#FFF7EC', '#7C3243', 0.55]} />
      <directionalLight
        position={[2.2, 3.4, 3.0]}
        intensity={1.55}
        color="#FFF3E0"
        castShadow
        shadow-mapSize={isMobile ? [512, 512] : [1024, 1024]}
        shadow-bias={-0.0005}
        shadow-camera-near={0.5}
        shadow-camera-far={9}
        shadow-camera-left={-1.5}
        shadow-camera-right={1.5}
        shadow-camera-top={2.0}
        shadow-camera-bottom={-1.5}
      />
      <directionalLight position={[-2.6, 1.4, 1.8]} intensity={0.62} color="#F7C2D0" />
      <spotLight
        position={[0.4, 2.2, -2.5]}
        angle={0.7}
        penumbra={0.85}
        intensity={isSummoning ? 4.2 : 2.6}
        color="#FFE0A3"
      />

      <group ref={stageGroupRef}>
        <CelestialSanctuaryAura haloColor={palette.haloColor} isSummoning={isSummoning} />
        <GoddessGLTFCharacter
          config={cfg}
          animationState={animationState}
          pointerParallax={pointerParallax}
          onReady={onReady}
        />
        <MagicalSanctuaryParticles
          count={isMobile ? PARTICLE_COUNT_MOBILE : PARTICLE_COUNT_DESKTOP}
          colorPrimary={palette.particlePrimary}
          colorSecondary={palette.particleSecondary}
          isSummoning={isSummoning}
        />
      </group>

      <ContactShadows
        position={[0, -0.92, 0]}
        opacity={0.34}
        scale={2.4}
        blur={2.4}
        far={2.2}
        color="#4A101D"
      />

      {allowOrbit && (
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          enableDamping
          dampingFactor={0.07}
          rotateSpeed={0.55}
          minAzimuthAngle={-Math.PI / 4}
          maxAzimuthAngle={Math.PI / 4}
          minPolarAngle={Math.PI * 0.4}
          maxPolarAngle={Math.PI * 0.56}
          target={[0, -0.02, 0]}
        />
      )}
    </>
  );
}
