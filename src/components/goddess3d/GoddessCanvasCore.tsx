import { Suspense, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { GoddessStageScene, type GoddessStageSceneProps } from './GoddessStageScene';

export interface GoddessCanvasCoreProps extends GoddessStageSceneProps {
  /** Pauses rendering when container scrolls out of viewport */
  isInView?: boolean;
}

export default function GoddessCanvasCore({
  isInView = true,
  isMobile = false,
  ...sceneProps
}: GoddessCanvasCoreProps) {
  const dpr = useMemo<[number, number]>(
    () => (isMobile ? [1, 1.35] : [1, 1.75]),
    [isMobile]
  );

  return (
    <Canvas
      shadows
      dpr={dpr}
      frameloop={isInView ? 'always' : 'never'}
      camera={{ fov: isMobile ? 37 : 34, position: [0, 0.16, 2.66], near: 0.1, far: 25 }}
      gl={{
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.06,
      }}
      style={{ width: '100%', height: '100%', background: 'transparent' }}
    >
      <Suspense fallback={null}>
        <GoddessStageScene isMobile={isMobile} {...sceneProps} />
      </Suspense>
    </Canvas>
  );
}
