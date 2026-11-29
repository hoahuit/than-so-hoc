export type GoddessAnimationState = 'idle' | 'breathing' | 'summon' | 'deal';

export type GoddessThemeVariant = 'celestial-ivory' | 'crimson-shrine' | 'sakura-oracle';

export interface GoddessCelShaderConfig {
  /** Enable Genshin-inspired 3-band toon shading + rim light */
  enabled: boolean;
  /** Inverted-hull anime outline enabled */
  outlineEnabled: boolean;
  /** Outline thickness factor in meters */
  outlineThickness: number;
  /** Outline tint hex color */
  outlineColor: string;
  /** Edge Fresnel rim light hex color */
  rimColor: string;
  /** Rim light intensity (0 - 1.5) */
  rimStrength: number;
  /** Rim Fresnel falloff exponent */
  rimPower: number;
}

export interface GoddessModelConfig {
  /** Path or URL to a .glb / .gltf character asset (CC0 celestial-goddess.glb by default) */
  modelUrl: string;
  /** Asset license / attribution metadata for compliance */
  licenseNote: string;
  /** Uniform scale multiplier for the imported character root */
  scale: number;
  /** Vertical offset in world units */
  positionY: number;
  /** Base Y-axis rotation in radians */
  rotationY: number;
  /** Theme palette preset */
  variant: GoddessThemeVariant;
  /** Cel-shader tuning */
  celShading: GoddessCelShaderConfig;
  /** Enable pointer look-at subtly tracking mouse cursor */
  enableLookAt: boolean;
  /** Enable natural periodic eyelid blinking */
  enableBlink: boolean;
  /** Fallback preview image shown only while lazy 3D chunk/GLB loads */
  fallbackImageUrl: string;
}

export const GODDESS_VARIANTS: Record<
  GoddessThemeVariant,
  {
    rimColor: string;
    outlineColor: string;
    particlePrimary: string;
    particleSecondary: string;
    haloColor: string;
  }
> = {
  'celestial-ivory': {
    rimColor: '#FFE5B4',
    outlineColor: '#3B121D',
    particlePrimary: '#E6BD72',
    particleSecondary: '#F4B7C5',
    haloColor: '#E6BD72',
  },
  'crimson-shrine': {
    rimColor: '#FFB6C8',
    outlineColor: '#2B0912',
    particlePrimary: '#D94B64',
    particleSecondary: '#E6BD72',
    haloColor: '#D67080',
  },
  'sakura-oracle': {
    rimColor: '#FFDDF0',
    outlineColor: '#411828',
    particlePrimary: '#F7C2D0',
    particleSecondary: '#FFF4E5',
    haloColor: '#F4B7C5',
  },
};

export const DEFAULT_GODDESS_CONFIG: GoddessModelConfig = {
  modelUrl: '/models/celestial-goddess.glb',
  licenseNote: 'Original CC0 procedural asset authored for Kami no Sū',
  scale: 1.0,
  positionY: -0.92,
  rotationY: 0,
  variant: 'celestial-ivory',
  celShading: {
    enabled: true,
    outlineEnabled: true,
    outlineThickness: 0.0028,
    outlineColor: '#3B121D',
    rimColor: '#FFE5B4',
    rimStrength: 0.68,
    rimPower: 2.9,
  },
  enableLookAt: true,
  enableBlink: true,
  fallbackImageUrl: '/images/divine-oracle-ivory.jpg',
};

export function mergeGoddessConfig(
  overrides?: Partial<GoddessModelConfig>
): GoddessModelConfig {
  if (!overrides) return DEFAULT_GODDESS_CONFIG;
  const variant = overrides.variant ?? DEFAULT_GODDESS_CONFIG.variant;
  const variantDefaults = GODDESS_VARIANTS[variant];
  return {
    ...DEFAULT_GODDESS_CONFIG,
    ...overrides,
    variant,
    celShading: {
      ...DEFAULT_GODDESS_CONFIG.celShading,
      rimColor: variantDefaults.rimColor,
      outlineColor: variantDefaults.outlineColor,
      ...overrides.celShading,
    },
  };
}
