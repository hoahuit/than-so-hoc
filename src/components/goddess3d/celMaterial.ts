import * as THREE from 'three';
import type { GoddessCelShaderConfig } from './goddessConfig';

/**
 * Generates a crisp 4-step toon gradient ramp texture inspired by Genshin Impact shading:
 * soft highlight -> bright midtone -> warm shaded tone -> deep cool-warm shadow band.
 */
export function createAnimeToonRamp(softSkin = false): THREE.DataTexture {
  const width = 4;
  const data = new Uint8Array(width * 4);
  const steps = softSkin
    ? [188, 224, 245, 255] // Extra luminous facial/skin shadow ramp
    : [108, 178, 232, 255]; // Rich anime cloth & hair cel-bands

  for (let i = 0; i < width; i++) {
    const v = steps[i];
    data[i * 4 + 0] = v;
    data[i * 4 + 1] = v;
    data[i * 4 + 2] = v;
    data[i * 4 + 3] = 255;
  }

  const ramp = new THREE.DataTexture(data, width, 1, THREE.RGBAFormat);
  ramp.minFilter = THREE.NearestFilter;
  ramp.magFilter = THREE.NearestFilter;
  ramp.generateMipmaps = false;
  ramp.needsUpdate = true;
  return ramp;
}

/**
 * Injects Genshin-inspired Fresnel rim glow and optional hair angel-ring highlight
 * into MeshToonMaterial while preserving skeletal skinning & existing diffuse textures.
 */
function enhanceToonShaderWithAnimeRim(
  material: THREE.MeshToonMaterial,
  config: GoddessCelShaderConfig,
  role: 'skin' | 'hair' | 'gold' | 'wing' | 'cloth'
) {
  const rimCol = new THREE.Color(config.rimColor);
  const rimStrength =
    role === 'skin'
      ? config.rimStrength * 0.5
      : role === 'wing'
        ? config.rimStrength * 1.35
        : role === 'gold'
          ? config.rimStrength * 0.9
          : config.rimStrength;

  material.customProgramCacheKey = () =>
    `anime-cel-${role}-${config.rimColor}-${rimStrength.toFixed(2)}-${config.rimPower.toFixed(1)}`;

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uAnimeRimColor = { value: rimCol };
    shader.uniforms.uAnimeRimStrength = { value: rimStrength };
    shader.uniforms.uAnimeRimPower = { value: config.rimPower };
    shader.uniforms.uHairHighlight = { value: role === 'hair' ? 1.0 : 0.0 };

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
uniform vec3 uAnimeRimColor;
uniform float uAnimeRimStrength;
uniform float uAnimeRimPower;
uniform float uHairHighlight;`
      )
      .replace(
        '#include <dithering_fragment>',
        `vec3 viewDirAnime = normalize(vViewPosition);
vec3 normAnime = normalize(normal);
float ndotvAnime = clamp(dot(normAnime, viewDirAnime), 0.0, 1.0);
float fresnelAnime = pow(1.0 - ndotvAnime, uAnimeRimPower);
float rimStep = smoothstep(0.32, 0.72, fresnelAnime);
gl_FragColor.rgb += uAnimeRimColor * rimStep * uAnimeRimStrength;

if (uHairHighlight > 0.5) {
  float angelBand = smoothstep(0.68, 0.92, abs(normAnime.y * 0.7 + normAnime.z * 0.5))
                  * smoothstep(0.25, 0.85, ndotvAnime);
  gl_FragColor.rgb += vec3(1.0, 0.96, 0.90) * angelBand * 0.24;
}
#include <dithering_fragment>`
      );
  };
}

function classifyMaterialRole(
  meshName: string,
  matName: string
): 'skin' | 'hair' | 'gold' | 'wing' | 'cloth' | 'eyelid' {
  const key = `${meshName} ${matName}`.toLowerCase();
  if (key.includes('eyelid')) return 'eyelid';
  if (key.includes('face') || key.includes('skin')) return 'skin';
  if (key.includes('hair')) return 'hair';
  if (key.includes('wing') || key.includes('plume')) return 'wing';
  if (key.includes('gold') || key.includes('ornament') || key.includes('halo')) return 'gold';
  return 'cloth';
}

export interface AppliedCelMaterialsResult {
  disposables: Array<{ dispose: () => void }>;
  outlineMeshes: THREE.Object3D[];
}

/**
 * Upgrades all Mesh / SkinnedMesh nodes of an imported GLTF/GLB character scene
 * to Genshin-inspired anime cel-shading and attaches lightweight inverted-hull outlines.
 */
export function applyAnimeCelShading(
  root: THREE.Object3D,
  celConfig: GoddessCelShaderConfig
): AppliedCelMaterialsResult {
  const disposables: Array<{ dispose: () => void }> = [];
  const outlineMeshes: THREE.Object3D[] = [];

  if (!celConfig.enabled) {
    return { disposables, outlineMeshes };
  }

  const clothRamp = createAnimeToonRamp(false);
  const skinRamp = createAnimeToonRamp(true);
  disposables.push(clothRamp, skinRamp);

  const outlineMat = celConfig.outlineEnabled
    ? (() => {
        const mat = new THREE.MeshBasicMaterial({
          color: new THREE.Color(celConfig.outlineColor),
          side: THREE.BackSide,
        });
        mat.customProgramCacheKey = () =>
          `anime-outline-${celConfig.outlineThickness.toFixed(4)}-${celConfig.outlineColor}`;
        mat.onBeforeCompile = (shader) => {
          shader.uniforms.uOutlineWidth = { value: celConfig.outlineThickness };
          shader.vertexShader = shader.vertexShader
            .replace(
              '#include <common>',
              `#include <common>
uniform float uOutlineWidth;`
            )
            .replace(
              '#include <begin_vertex>',
              `#include <begin_vertex>
#ifdef USE_SKINNING
  transformed += normalize(objectNormal) * uOutlineWidth;
#else
  transformed += normalize(normal) * uOutlineWidth;
#endif`
            );
        };
        return mat;
      })()
    : null;

  if (outlineMat) {
    disposables.push(outlineMat);
  }

  const targets: THREE.Mesh[] = [];
  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh && !obj.userData?.isAnimeOutline) {
      targets.push(obj as THREE.Mesh);
    }
  });

  for (const mesh of targets) {
    const srcMat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
    if (!srcMat) continue;

    const role = classifyMaterialRole(mesh.name, srcMat.name || '');
    const std = srcMat as THREE.MeshStandardMaterial;

    const toon = new THREE.MeshToonMaterial({
      name: `Cel_${srcMat.name || mesh.name}`,
      color: std.color ? std.color.clone() : new THREE.Color('#ffffff'),
      map: std.map ?? null,
      gradientMap: role === 'skin' || role === 'eyelid' ? skinRamp : clothRamp,
      emissive: std.emissive ? std.emissive.clone() : new THREE.Color('#000000'),
      emissiveIntensity:
        role === 'gold'
          ? Math.max(std.emissiveIntensity ?? 0, 0.36)
          : role === 'wing'
            ? Math.max(std.emissiveIntensity ?? 0, 0.32)
            : role === 'skin'
              ? 0.14
              : std.emissiveIntensity ?? 0,
      transparent: role === 'wing' ? false : std.transparent,
      opacity: std.opacity,
      alphaTest: role === 'wing' ? 0.24 : std.alphaTest,
      side: role === 'hair' || role === 'cloth' || role === 'wing' ? THREE.DoubleSide : std.side,
    });

    if (role !== 'eyelid') {
      enhanceToonShaderWithAnimeRim(toon, celConfig, role);
    }

    mesh.material = toon;
    mesh.castShadow = role !== 'wing';
    mesh.receiveShadow = true;
    disposables.push(toon);

    // Inverted-hull outline on silhouette meshes (skip face skin & transparent feathered wings for ultra-clean anime look!)
    if (
      outlineMat &&
      role !== 'eyelid' &&
      role !== 'skin' &&
      role !== 'wing' &&
      (mesh as THREE.SkinnedMesh).isSkinnedMesh
    ) {
      const srcSkinned = mesh as THREE.SkinnedMesh;
      const outline = new THREE.SkinnedMesh(srcSkinned.geometry, outlineMat);
      outline.name = `${mesh.name}_Outline`;
      outline.userData = { isAnimeOutline: true };
      outline.frustumCulled = false;
      outline.castShadow = false;
      outline.receiveShadow = false;
      outline.bind(srcSkinned.skeleton, srcSkinned.bindMatrix);
      mesh.parent?.add(outline);
      outlineMeshes.push(outline);
    }
  }

  return { disposables, outlineMeshes };
}
