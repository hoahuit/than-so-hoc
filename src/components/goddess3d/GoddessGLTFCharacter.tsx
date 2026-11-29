import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useAnimations, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { SkeletonUtils } from 'three-stdlib';
import {
  DEFAULT_GODDESS_CONFIG,
  mergeGoddessConfig,
  type GoddessAnimationState,
  type GoddessModelConfig,
} from './goddessConfig';
import { applyAnimeCelShading } from './celMaterial';

export interface GoddessGLTFCharacterProps {
  /** Override any model URL, scale, cel-shading, or look-at config */
  config?: Partial<GoddessModelConfig>;
  /** Current skeletal animation state driven by Tarot / shrine interactions */
  animationState?: GoddessAnimationState;
  /** Normalized cursor coordinates [-1..1] for gentle head tracking */
  pointerParallax?: { x: number; y: number };
  /** Callback invoked once GLB scene, skeleton & cel materials are mounted */
  onReady?: () => void;
}

const HEAD_BASE_EULER = new THREE.Euler();
const TARGET_LOOK_QUAT = new THREE.Quaternion();
const TARGET_EYELID_MAT_KEY = 'Mesh_Eyelids';

export function GoddessGLTFCharacter({
  config: configOverrides,
  animationState = 'idle',
  pointerParallax,
  onReady,
}: GoddessGLTFCharacterProps) {
  const cfg = useMemo(() => mergeGoddessConfig(configOverrides), [configOverrides]);
  const gltf = useGLTF(cfg.modelUrl);
  const groupRef = useRef<THREE.Group>(null);
  const activeClipRef = useRef<string | null>(null);
  const blinkTimerRef = useRef(0);
  const nextBlinkRef = useRef(2.8);
  const lookQuatRef = useRef(new THREE.Quaternion());

  // Clone skeleton-safe hierarchy so every instance gets independent bone transforms
  const clonedScene = useMemo(() => {
    const clone = SkeletonUtils.clone(gltf.scene);
    clone.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        obj.frustumCulled = false;
      }
    });
    return clone;
  }, [gltf.scene]);

  // Cache key anatomical bones & eyelid node inside a mutable ref for frame-loop motion
  const rigRef = useRef<{
    head?: THREE.Bone;
    neck?: THREE.Bone;
    hairBackMid?: THREE.Bone;
    hairBackTip?: THREE.Bone;
    hairSideL?: THREE.Bone;
    hairSideR?: THREE.Bone;
    ahoge?: THREE.Bone;
    obiL?: THREE.Bone;
    obiR?: THREE.Bone;
    eyelids?: THREE.SkinnedMesh;
  }>({});

  // Apply Genshin-style cel shading + inverted-hull outlines, cache bones & dispose cleanly
  useEffect(() => {
    rigRef.current = {
      head: clonedScene.getObjectByName('Head') as THREE.Bone | undefined,
      neck: clonedScene.getObjectByName('Neck') as THREE.Bone | undefined,
      hairBackMid: clonedScene.getObjectByName('HairBackMid') as THREE.Bone | undefined,
      hairBackTip: clonedScene.getObjectByName('HairBackTip') as THREE.Bone | undefined,
      hairSideL: clonedScene.getObjectByName('HairSideL') as THREE.Bone | undefined,
      hairSideR: clonedScene.getObjectByName('HairSideR') as THREE.Bone | undefined,
      ahoge: clonedScene.getObjectByName('Ahoge') as THREE.Bone | undefined,
      obiL: clonedScene.getObjectByName('ObiRibbonL') as THREE.Bone | undefined,
      obiR: clonedScene.getObjectByName('ObiRibbonR') as THREE.Bone | undefined,
      eyelids: clonedScene.getObjectByName(TARGET_EYELID_MAT_KEY) as
        | THREE.SkinnedMesh
        | undefined,
    };

    const { disposables, outlineMeshes } = applyAnimeCelShading(clonedScene, cfg.celShading);
    onReady?.();

    return () => {
      for (const outline of outlineMeshes) {
        outline.parent?.remove(outline);
      }
      for (const item of disposables) {
        item.dispose();
      }
    };
  }, [clonedScene, cfg.celShading, onReady]);

  // Skeletal animation mixer via @react-three/drei useAnimations
  const { actions, mixer } = useAnimations(gltf.animations, groupRef);

  useEffect(() => {
    if (!actions || Object.keys(actions).length === 0) return;

    // Resolve requested state clip, gracefully falling back to first clip if custom GLB uses different names
    const availableNames = Object.keys(actions);
    const targetName = actions[animationState]
      ? animationState
      : actions.idle
        ? 'idle'
        : availableNames[0];

    const nextAction = targetName ? actions[targetName] : null;
    if (!nextAction) return;

    const prevName = activeClipRef.current;
    const prevAction = prevName ? actions[prevName] : null;

    if (prevAction && prevAction !== nextAction) {
      nextAction.reset();
      nextAction.setEffectiveTimeScale(1);
      nextAction.setEffectiveWeight(1);
      nextAction.play();
      prevAction.crossFadeTo(nextAction, 0.38, true);
    } else if (!prevAction) {
      nextAction.reset().fadeIn(0.35).play();
    }
    activeClipRef.current = targetName;

    // Layer subtle rhythmic breathing alongside non-breathing states when clip exists
    const breathAction = actions.breathing;
    if (breathAction && targetName !== 'breathing') {
      breathAction.reset();
      breathAction.setEffectiveWeight(0.32);
      breathAction.play();
    } else if (breathAction && targetName === 'breathing') {
      breathAction.setEffectiveWeight(1);
    }
  }, [actions, animationState]);

  useEffect(() => {
    return () => {
      mixer.stopAllAction();
    };
  }, [mixer]);

  // Subtle secondary organic motion: look-at gaze, fluttering hair/obi breeze & natural blinks
  useFrame((state, delta) => {
    const rig = rigRef.current;
    const t = state.clock.elapsedTime;
    const clampedDelta = Math.min(delta, 0.05);

    // 1. Subtle pointer look-at on Head bone layered multiplicatively atop animation clip
    if (cfg.enableLookAt && rig.head) {
      const px = pointerParallax ? pointerParallax.x : state.pointer.x;
      const py = pointerParallax ? pointerParallax.y : state.pointer.y;
      const lookYaw = THREE.MathUtils.clamp(px * 0.16, -0.22, 0.22);
      const lookPitch = THREE.MathUtils.clamp(-py * 0.11, -0.14, 0.14);
      HEAD_BASE_EULER.set(lookPitch, lookYaw, 0);
      TARGET_LOOK_QUAT.setFromEuler(HEAD_BASE_EULER);
      lookQuatRef.current.slerp(TARGET_LOOK_QUAT, clampedDelta * 4.5);
      rig.head.quaternion.multiply(lookQuatRef.current);
    }

    // 2. Micro air-current ripple on secondary hair/ribbon bones
    const windBoost = animationState === 'summon' || animationState === 'deal' ? 1.85 : 1.0;
    if (rig.hairBackMid) {
      rig.hairBackMid.rotation.z += Math.sin(t * 2.1) * 0.0028 * windBoost;
    }
    if (rig.hairBackTip) {
      rig.hairBackTip.rotation.x = Math.sin(t * 2.5 + 0.6) * 0.09 * windBoost;
    }
    if (rig.ahoge) {
      rig.ahoge.rotation.z = Math.sin(t * 3.1) * 0.11 * windBoost;
    }
    if (rig.obiL) {
      rig.obiL.rotation.z += Math.sin(t * 1.9 + 0.4) * 0.003 * windBoost;
    }
    if (rig.obiR) {
      rig.obiR.rotation.z -= Math.sin(t * 1.9 + 1.2) * 0.003 * windBoost;
    }

    // 3. Natural eyelid blink cycle (closes cleanly ~110ms every ~3.4s)
    if (cfg.enableBlink && rig.eyelids) {
      blinkTimerRef.current += clampedDelta;
      if (blinkTimerRef.current >= nextBlinkRef.current) {
        const blinkElapsed = blinkTimerRef.current - nextBlinkRef.current;
        const duration = 0.12;
        if (blinkElapsed < duration) {
          rig.eyelids.visible = true;
        } else {
          rig.eyelids.visible = false;
          blinkTimerRef.current = 0;
          nextBlinkRef.current = 2.8 + ((t * 1.37) % 2.2);
        }
      } else {
        rig.eyelids.visible = false;
      }
    }
  });

  return (
    <group
      ref={groupRef}
      scale={cfg.scale}
      position={[0, cfg.positionY, 0]}
      rotation={[0, cfg.rotationY, 0]}
    >
      <primitive object={clonedScene} />
    </group>
  );
}

useGLTF.preload(DEFAULT_GODDESS_CONFIG.modelUrl);
