import React, { Component, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { KeoFace } from '../../data/xinKeoData';
import { KeoBlockPairArtwork } from './KeoBlockArtwork';

export type KeoStageMode = 'throwing' | 'settled';

interface XinKeo3DStageProps {
  mode: KeoStageMode;
  leftFace: KeoFace;
  rightFace: KeoFace;
  throwNonce: number;
  onImpactSound?: (intensity: number, pitchOffset: number) => void;
  onThrowComplete?: () => void;
}

class CanvasErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

/**
 * Generates procedural reddish-brown wood textures for:
 * 1) Convex Jiaobei lacquer dome (deep vermilion-mahogany wood grain)
 * 2) Flat inner heartwood cut face (warm honey-cedar wood rings + dark bevel border)
 * 3) Dark antique temple altar table surface
 */
function createKeoTextures() {
  const mk = (w: number, h: number) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return [c, c.getContext('2d')!] as const;
  };

  // 1. Convex Rosewood Dome Texture
  const [domeCanvas, dCtx] = mk(256, 256);
  const dGrad = dCtx.createLinearGradient(0, 0, 256, 256);
  dGrad.addColorStop(0, '#8F261A');
  dGrad.addColorStop(0.5, '#661810');
  dGrad.addColorStop(1, '#3D0B07');
  dCtx.fillStyle = dGrad;
  dCtx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 64; i++) {
    const y = (i / 64) * 256;
    dCtx.strokeStyle = i % 2 === 0 ? 'rgba(32, 6, 4, 0.28)' : 'rgba(175, 65, 45, 0.14)';
    dCtx.lineWidth = 1.5 + (i % 3);
    dCtx.beginPath();
    dCtx.moveTo(0, y);
    dCtx.bezierCurveTo(85, y + Math.sin(i * 0.4) * 10, 170, y - Math.cos(i * 0.3) * 10, 256, y);
    dCtx.stroke();
  }

  const domeMap = new THREE.CanvasTexture(domeCanvas);
  domeMap.colorSpace = THREE.SRGBColorSpace;

  // 2. Flat Natural Heartwood Face Texture (with darker outer bevel rim)
  const [flatCanvas, fCtx] = mk(256, 256);
  const fGrad = fCtx.createRadialGradient(128, 128, 16, 128, 128, 132);
  fGrad.addColorStop(0, '#E2AF7A');
  fGrad.addColorStop(0.58, '#C47E4C');
  fGrad.addColorStop(0.84, '#9B542E');
  fGrad.addColorStop(1, '#581910');
  fCtx.fillStyle = fGrad;
  fCtx.fillRect(0, 0, 256, 256);

  // Heartwood grain rings & fibers
  for (let i = 0; i < 42; i++) {
    const y = (i / 42) * 256;
    fCtx.strokeStyle = i % 2 === 0 ? 'rgba(110, 46, 20, 0.24)' : 'rgba(247, 217, 173, 0.16)';
    fCtx.lineWidth = 1.2 + (i % 2);
    fCtx.beginPath();
    fCtx.moveTo(0, y);
    fCtx.bezierCurveTo(90, y + Math.sin(i * 0.45) * 14, 170, y - Math.sin(i * 0.35) * 12, 256, y);
    fCtx.stroke();
  }
  fCtx.strokeStyle = 'rgba(105, 42, 18, 0.25)';
  fCtx.lineWidth = 1.5;
  for (let r = 18; r <= 68; r += 14) {
    fCtx.beginPath();
    fCtx.ellipse(128, 128, r * 1.35, r * 0.55, 0.06, 0, Math.PI * 2);
    fCtx.stroke();
  }

  const flatMap = new THREE.CanvasTexture(flatCanvas);
  flatMap.colorSpace = THREE.SRGBColorSpace;

  // 3. Imperial Crimson-Mahogany Temple Altar Table Texture
  const [tableCanvas, tCtx] = mk(512, 512);
  const tGrad = tCtx.createLinearGradient(0, 0, 0, 512);
  tGrad.addColorStop(0, '#460B10');
  tGrad.addColorStop(0.5, '#5D1218');
  tGrad.addColorStop(1, '#3A080C');
  tCtx.fillStyle = tGrad;
  tCtx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 90; i++) {
    const y = (i / 90) * 512;
    tCtx.strokeStyle = i % 3 === 0 ? 'rgba(28, 4, 6, 0.28)' : 'rgba(229, 193, 108, 0.08)';
    tCtx.lineWidth = 1 + (i % 3);
    tCtx.beginPath();
    tCtx.moveTo(0, y);
    tCtx.bezierCurveTo(160, y + Math.sin(i * 0.2) * 5, 340, y - Math.cos(i * 0.25) * 5, 512, y);
    tCtx.stroke();
  }

  // Champagne-gold inlaid altar frame
  tCtx.strokeStyle = 'rgba(229, 193, 108, 0.42)';
  tCtx.lineWidth = 3;
  tCtx.strokeRect(26, 26, 460, 460);
  tCtx.strokeStyle = 'rgba(207, 160, 59, 0.35)';
  tCtx.lineWidth = 1.5;
  tCtx.strokeRect(36, 36, 440, 440);

  const tableMap = new THREE.CanvasTexture(tableCanvas);
  tableMap.colorSpace = THREE.SRGBColorSpace;

  return { domeMap, flatMap, tableMap };
}

/**
 * Builds a realistic 3D crescent Jiaobei geometry with 2 material groups:
 * - Group 0: Convex curved dome (+Y side)
 * - Group 1: Flat cut face (y = 0 plane, facing -Y)
 */
function createJiaobeiGeometry(): THREE.BufferGeometry {
  const segU = 34;
  const segV = 16;

  const positions: number[] = [];
  const uvs: number[] = [];
  const domeIndices: number[] = [];
  const flatIndices: number[] = [];

  const getPoint = (u: number, v: number) => {
    const theta = u * 0.94;
    const taper = Math.max(0, 1 - u * u);
    const radius = 1.05 + v * 0.31 * taper;
    const x = radius * Math.sin(theta);
    const z = radius * Math.cos(theta) - 0.84;
    const domeHeight = 0.27 * Math.pow(taper, 0.68) * Math.sqrt(Math.max(0, 1 - v * v));
    return { x, z, domeHeight };
  };

  // Top convex dome grid
  for (let iu = 0; iu <= segU; iu++) {
    const u = (iu / segU) * 2 - 1;
    for (let iv = 0; iv <= segV; iv++) {
      const v = (iv / segV) * 2 - 1;
      const { x, z, domeHeight } = getPoint(u, v);
      positions.push(x, domeHeight, z);
      uvs.push(iu / segU, iv / segV);
    }
  }

  const stride = segV + 1;
  for (let iu = 0; iu < segU; iu++) {
    for (let iv = 0; iv < segV; iv++) {
      const a = iu * stride + iv;
      const b = (iu + 1) * stride + iv;
      const c = (iu + 1) * stride + (iv + 1);
      const d = iu * stride + (iv + 1);
      domeIndices.push(a, b, d, b, c, d);
    }
  }

  // Bottom flat plane grid (y = 0)
  const flatOffset = positions.length / 3;
  for (let iu = 0; iu <= segU; iu++) {
    const u = (iu / segU) * 2 - 1;
    for (let iv = 0; iv <= segV; iv++) {
      const v = (iv / segV) * 2 - 1;
      const { x, z } = getPoint(u, v);
      positions.push(x, 0, z);
      uvs.push(iu / segU, iv / segV);
    }
  }

  for (let iu = 0; iu < segU; iu++) {
    for (let iv = 0; iv < segV; iv++) {
      const a = flatOffset + iu * stride + iv;
      const b = flatOffset + (iu + 1) * stride + iv;
      const c = flatOffset + (iu + 1) * stride + (iv + 1);
      const d = flatOffset + iu * stride + (iv + 1);
      // Reverse winding so normal points -Y
      flatIndices.push(a, d, b, b, d, c);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex([...domeIndices, ...flatIndices]);
  geom.clearGroups();
  geom.addGroup(0, domeIndices.length, 0);
  geom.addGroup(domeIndices.length, flatIndices.length, 1);
  geom.computeVertexNormals();
  return geom;
}

interface KeoSceneContentProps {
  mode: KeoStageMode;
  leftFace: KeoFace;
  rightFace: KeoFace;
  throwNonce: number;
  onImpactSound?: (intensity: number, pitchOffset: number) => void;
  onThrowComplete?: () => void;
}

const KeoSceneContent: React.FC<KeoSceneContentProps> = ({
  mode,
  leftFace,
  rightFace,
  throwNonce,
  onImpactSound,
  onThrowComplete,
}) => {
  const leftRef = useRef<THREE.Group>(null);
  const rightRef = useRef<THREE.Group>(null);
  const leftShadowRef = useRef<THREE.Mesh>(null);
  const rightShadowRef = useRef<THREE.Mesh>(null);

  const geometry = useMemo(() => createJiaobeiGeometry(), []);
  const textures = useMemo(() => createKeoTextures(), []);

  const materials = useMemo(() => {
    const domeMat = new THREE.MeshStandardMaterial({
      map: textures.domeMap,
      roughness: 0.32,
      metalness: 0.08,
    });
    const flatMat = new THREE.MeshStandardMaterial({
      map: textures.flatMap,
      roughness: 0.62,
      metalness: 0.04,
    });
    return [domeMat, flatMat];
  }, [textures]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      materials.forEach((m) => m.dispose());
      textures.domeMap.dispose();
      textures.flatMap.dispose();
      textures.tableMap.dispose();
    };
  }, [geometry, materials, textures]);

  // Throw animation state
  const animState = useRef({
    elapsed: 0,
    completed: false,
    leftBounces: [false, false, false],
    rightBounces: [false, false, false],
    leftSeedYaw: -0.28,
    rightSeedYaw: 0.34,
  });

  useEffect(() => {
    animState.current = {
      elapsed: 0,
      completed: mode === 'settled',
      leftBounces: [false, false, false],
      rightBounces: [false, false, false],
      leftSeedYaw: -0.34 + (Math.random() - 0.5) * 0.25,
      rightSeedYaw: 0.34 + (Math.random() - 0.5) * 0.25,
    };
  }, [throwNonce, mode]);

  const getRestingPose = (face: KeoFace, side: 'left' | 'right', yawOffset: number) => {
    const xBase = side === 'left' ? -0.78 : 0.78;
    const zBase = side === 'left' ? 0.08 : -0.05;
    if (face === 'am') {
      // Flat bottom sits cleanly on table (y = 0.02), convex dome faces up
      return {
        pos: new THREE.Vector3(xBase, 0.02, zBase),
        rot: new THREE.Euler(0, yawOffset, 0),
      };
    }
    // Flat heartwood faces up: block rests on convex back with subtle organic roll
    return {
      pos: new THREE.Vector3(xBase, 0.28, zBase),
      rot: new THREE.Euler(Math.PI + 0.14, yawOffset, side === 'left' ? 0.08 : -0.08),
    };
  };

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const st = animState.current;

    const updateSingleBlock = (
      mesh: THREE.Group | null,
      shadow: THREE.Mesh | null,
      face: KeoFace,
      side: 'left' | 'right',
      yaw: number,
      timeOffset: number,
      bounceFlags: boolean[],
      pitchShift: number
    ) => {
      if (!mesh) return;
      const rest = getRestingPose(face, side, yaw);

      if (mode === 'settled') {
        const t = state.clock.getElapsedTime();
        mesh.position.copy(rest.pos);
        mesh.rotation.set(
          rest.rot.x + Math.sin(t * 0.9 + (side === 'left' ? 0 : 1.5)) * 0.015,
          rest.rot.y + Math.sin(t * 0.5) * 0.02,
          rest.rot.z
        );
        if (shadow) {
          shadow.position.set(rest.pos.x, 0.005, rest.pos.z);
          shadow.scale.set(1.05, 0.65, 1);
          (shadow.material as THREE.MeshBasicMaterial).opacity = 0.42;
        }
        return;
      }

      // Throwing physics timeline (per block staggered slightly)
      const t = Math.max(0, st.elapsed - timeOffset);
      const t1 = 0.56; // Impact 1
      const t2 = 0.94; // Impact 2
      const t3 = 1.22; // Impact 3 (settle)
      const tEnd = 1.48;

      let y = rest.pos.y;
      let x = rest.pos.x;
      let z = rest.pos.z;

      if (t < t1) {
        // High upward parabolic toss into the air
        const p = t / t1;
        const arc = 4 * p * (1 - p);
        y = rest.pos.y + 0.15 + arc * 1.85;
        x = (side === 'left' ? -0.35 : 0.35) + (rest.pos.x - (side === 'left' ? -0.35 : 0.35)) * p;
        z = (side === 'left' ? 0.65 : 0.55) * (1 - p) + rest.pos.z * p;

        // Multi-axis natural 3D tumbling
        const spinFactor = side === 'left' ? 1 : -1;
        mesh.rotation.set(
          p * Math.PI * 3.4 + (side === 'left' ? 0.3 : -0.4),
          yaw + p * Math.PI * 2.1 * spinFactor,
          p * Math.PI * 1.7 * spinFactor
        );
      } else if (t < t2) {
        if (!bounceFlags[0]) {
          bounceFlags[0] = true;
          onImpactSound?.(0.95, pitchShift);
        }
        const p = (t - t1) / (t2 - t1);
        const arc = 4 * p * (1 - p);
        y = rest.pos.y + arc * 0.44;
        // Ease rotation smoothly toward target orientation during bounce
        const startRx = Math.PI * 3.4 + (side === 'left' ? 0.3 : -0.4);
        const targetRx = Math.round(startRx / (Math.PI * 2)) * (Math.PI * 2) + rest.rot.x;
        mesh.rotation.x = THREE.MathUtils.lerp(startRx, targetRx, p);
        mesh.rotation.y = THREE.MathUtils.lerp(yaw + Math.PI * 2.1 * (side === 'left' ? 1 : -1), rest.rot.y, p);
        mesh.rotation.z = THREE.MathUtils.lerp(Math.PI * 1.7 * (side === 'left' ? 1 : -1), rest.rot.z + 0.25, p);
      } else if (t < t3) {
        if (!bounceFlags[1]) {
          bounceFlags[1] = true;
          onImpactSound?.(0.5, pitchShift + 60);
        }
        const p = (t - t2) / (t3 - t2);
        const arc = 4 * p * (1 - p);
        y = rest.pos.y + arc * 0.14;
        // Damped rocking settle
        const rock = Math.sin(p * Math.PI * 2) * 0.14 * (1 - p);
        mesh.rotation.set(rest.rot.x + rock, rest.rot.y, rest.rot.z + rock * 0.6);
      } else {
        if (!bounceFlags[2]) {
          bounceFlags[2] = true;
          onImpactSound?.(0.22, pitchShift + 110);
        }
        const p = Math.min(1, (t - t3) / (tEnd - t3));
        const microRock = Math.sin(p * Math.PI * 2.5) * 0.04 * (1 - p);
        y = rest.pos.y;
        mesh.rotation.set(rest.rot.x + microRock, rest.rot.y, rest.rot.z);
      }

      mesh.position.set(x, y, z);

      if (shadow) {
        const heightNorm = Math.min(1, Math.max(0, (y - rest.pos.y) / 2));
        const s = 1.05 - heightNorm * 0.42;
        shadow.position.set(x, 0.005, z);
        shadow.scale.set(s, s * 0.62, 1);
        (shadow.material as THREE.MeshBasicMaterial).opacity = 0.45 * (1 - heightNorm * 0.72);
      }
    };

    if (mode === 'throwing') {
      st.elapsed += dt;
    }

    updateSingleBlock(
      leftRef.current,
      leftShadowRef.current,
      leftFace,
      'left',
      st.leftSeedYaw,
      0,
      st.leftBounces,
      -40
    );
    updateSingleBlock(
      rightRef.current,
      rightShadowRef.current,
      rightFace,
      'right',
      st.rightSeedYaw,
      0.06,
      st.rightBounces,
      55
    );

    if (mode === 'throwing' && !st.completed && st.elapsed >= 1.56) {
      st.completed = true;
      onThrowComplete?.();
    }
  });

  return (
    <>
      <color attach="background" args={['#3A090E']} />
      <fog attach="fog" args={['#3A090E', 5.5, 11]} />

      {/* Warm Temple Lighting focused on the two Keo blocks */}
      <ambientLight intensity={0.62} color="#FFF4DE" />
      <spotLight
        position={[0, 4.6, 1.8]}
        angle={0.58}
        penumbra={0.7}
        intensity={46}
        color="#FFE7BA"
        castShadow
      />
      <pointLight position={[-2.2, 1.8, 1.0]} intensity={10} color="#F59E0B" distance={7} />
      <pointLight position={[2.2, 1.8, 1.0]} intensity={10} color="#E5C16C" distance={7} />
      <directionalLight position={[0, 2.2, -2.5]} intensity={1.1} color="#FDE7B0" />

      {/* Dark Wood Altar Table */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[6.4, 5.2]} />
        <meshStandardMaterial
          map={textures.tableMap}
          roughness={0.58}
          metalness={0.08}
        />
      </mesh>

      {/* Soft Contact Shadows */}
      <mesh ref={leftShadowRef} rotation={[-Math.PI / 2, 0, 0]} position={[-0.78, 0.005, 0.08]}>
        <circleGeometry args={[0.78, 24]} />
        <meshBasicMaterial color="#090302" transparent opacity={0.42} depthWrite={false} />
      </mesh>
      <mesh ref={rightShadowRef} rotation={[-Math.PI / 2, 0, 0]} position={[0.78, 0.005, -0.05]}>
        <circleGeometry args={[0.78, 24]} />
        <meshBasicMaterial color="#090302" transparent opacity={0.42} depthWrite={false} />
      </mesh>

      {/* Two 3D Jiaobei Blocks */}
      <group ref={leftRef}>
        <mesh geometry={geometry} material={materials} castShadow receiveShadow />
      </group>
      <group ref={rightRef}>
        <mesh geometry={geometry} material={materials} castShadow receiveShadow />
      </group>
    </>
  );
};

export const XinKeo3DStage: React.FC<XinKeo3DStageProps> = (props) => {
  const fallback = (
    <div className="flex h-full w-full flex-col items-center justify-center rounded-2xl border-2 border-[#e5c16c] bg-gradient-to-b from-[#660e15] to-[#43070c] p-6">
      <KeoBlockPairArtwork
        leftFace={props.leftFace}
        rightFace={props.rightFace}
        size="lg"
        layout="altar"
        className={props.mode === 'throwing' ? 'animate-bounce' : ''}
      />
    </div>
  );

  return (
    <CanvasErrorBoundary fallback={fallback}>
      <div className="relative h-full w-full overflow-hidden rounded-2xl border-2 border-[#e5c16c]/85 bg-[#3A090E] shadow-[0_16px_40px_rgba(95,12,18,0.28),inset_0_0_32px_rgba(0,0,0,0.5)]">
        {/* Warm vignette halo */}
        <div
          className="pointer-events-none absolute inset-0 z-10"
          style={{
            background:
              'radial-gradient(circle at 50% 48%, transparent 42%, rgba(58, 9, 14, 0.5) 100%)',
          }}
        />
        <Canvas
          dpr={[1, 2]}
          camera={{ position: [0, 3.35, 3.15], fov: 38, near: 0.1, far: 30 }}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
        >
          <KeoSceneContent {...props} />
        </Canvas>
      </div>
    </CanvasErrorBoundary>
  );
};
