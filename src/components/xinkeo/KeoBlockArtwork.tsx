import React, { useId } from 'react';
import type { KeoFace } from '../../data/xinKeoData';

interface SingleKeoBlockProps {
  face: KeoFace;
  orientation: 'left' | 'right';
  uid: string;
  className?: string;
}

/**
 * Unified crescent-moon wooden Jiaobei (đồng keo) artwork.
 * - 'am' (Úp): Curved convex back facing up — deep reddish-brown lacquered wood with wood grain & ridge sheen.
 * - 'duong' (Ngửa): Flat cut face facing up — natural warm amber-red heartwood grain framed by dark wood bevel.
 */
const SingleKeoBlockSvg: React.FC<SingleKeoBlockProps> = ({
  face,
  orientation,
  uid,
  className = 'w-14 h-9',
}) => {
  const isRight = orientation === 'right';
  const isDuong = face === 'duong';

  const amGradId = `keo-am-${uid}-${orientation}`;
  const duongRimGradId = `keo-duong-rim-${uid}-${orientation}`;
  const duongWoodGradId = `keo-duong-wood-${uid}-${orientation}`;
  const shadowId = `keo-shadow-${uid}-${orientation}`;

  return (
    <svg
      viewBox="0 0 120 76"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        {/* Convex curved back: rich reddish-brown rosewood */}
        <linearGradient id={amGradId} x1="16" y1="14" x2="104" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#9E2D20" />
          <stop offset="42%" stopColor="#6D1A12" />
          <stop offset="100%" stopColor="#3B0B07" />
        </linearGradient>

        {/* Flat face outer lacquer bevel */}
        <linearGradient id={duongRimGradId} x1="12" y1="16" x2="108" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7C2218" />
          <stop offset="100%" stopColor="#420E09" />
        </linearGradient>

        {/* Flat face inner natural heartwood */}
        <linearGradient id={duongWoodGradId} x1="20" y1="22" x2="98" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E4B17C" />
          <stop offset="48%" stopColor="#C8824F" />
          <stop offset="100%" stopColor="#9F5832" />
        </linearGradient>

        <filter id={shadowId} x="-15%" y="-15%" width="130%" height="145%">
          <feDropShadow dx="0" dy="5" stdDeviation="3.5" floodColor="#0D0503" floodOpacity="0.65" />
        </filter>
      </defs>

      <g
        transform={isRight ? 'translate(120, 0) scale(-1, 1)' : undefined}
        filter={`url(#${shadowId})`}
      >
        {isDuong ? (
          <>
            {/* Outer dark reddish-brown wood bevel edge */}
            <path
              d="M14 50 C25 14, 86 11, 106 43 C84 37, 41 42, 14 50 Z"
              fill={`url(#${duongRimGradId})`}
              stroke="#D9A65A"
              strokeOpacity="0.45"
              strokeWidth="1.2"
            />
            {/* Inner flat cut heartwood surface */}
            <path
              d="M21 46 C31 20, 81 17, 98 41 C79 35, 43 39, 21 46 Z"
              fill={`url(#${duongWoodGradId})`}
            />
            {/* Realistic heartwood grain lines */}
            <path
              d="M29 41 C42 26, 73 24, 90 38"
              stroke="#7D3B1E"
              strokeOpacity="0.42"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            <path
              d="M37 38 C49 28, 70 27, 83 36"
              stroke="#6B2E16"
              strokeOpacity="0.34"
              strokeWidth="1"
              strokeLinecap="round"
            />
            <ellipse
              cx="61"
              cy="32"
              rx="10"
              ry="3.1"
              transform="rotate(-4 61 32)"
              stroke="#7A381D"
              strokeOpacity="0.28"
              strokeWidth="0.9"
            />
            {/* Subtle flat-edge light catch */}
            <path
              d="M22 45 C32 21, 79 18, 96 40"
              stroke="#F7DFB9"
              strokeOpacity="0.45"
              strokeWidth="0.9"
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            {/* Convex dome base */}
            <path
              d="M14 51 C24 12, 87 9, 106 44 C84 35, 42 40, 14 51 Z"
              fill={`url(#${amGradId})`}
              stroke="#80502C"
              strokeWidth="1.3"
            />
            {/* Convex spine highlight (3D curvature cue) */}
            <path
              d="M24 41 C37 19, 77 17, 95 37"
              stroke="#D9A65A"
              strokeOpacity="0.32"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            {/* Subtle dark wood grain curves along the dome */}
            <path
              d="M21 46 C35 23, 78 21, 99 40"
              stroke="#2B0704"
              strokeOpacity="0.48"
              strokeWidth="1.15"
              strokeLinecap="round"
            />
            <path
              d="M32 42 C46 27, 73 26, 89 37"
              stroke="#B84B37"
              strokeOpacity="0.35"
              strokeWidth="1"
              strokeLinecap="round"
            />
            {/* Bottom rim thickness */}
            <path
              d="M16 50 C42 40, 82 36, 104 44"
              stroke="#240705"
              strokeOpacity="0.7"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </>
        )}
      </g>
    </svg>
  );
};

export interface KeoBlockPairArtworkProps {
  leftFace: KeoFace;
  rightFace: KeoFace;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  layout?: 'inline' | 'altar';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<KeoBlockPairArtworkProps['size']>, string> = {
  xs: 'w-9 h-6',
  sm: 'w-12 h-8',
  md: 'w-16 h-10',
  lg: 'w-24 h-16 sm:w-28 sm:h-[72px]',
  xl: 'w-28 h-[72px] sm:w-36 sm:h-24',
};

export const KeoBlockPairArtwork: React.FC<KeoBlockPairArtworkProps> = ({
  leftFace,
  rightFace,
  size = 'sm',
  layout = 'inline',
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const blockSize = SIZE_CLASSES[size];

  return (
    <div
      className={`inline-flex items-center justify-center ${
        layout === 'altar' ? 'gap-3 sm:gap-5' : 'gap-1.5'
      } ${className}`}
    >
      <div className={layout === 'altar' ? '-rotate-[8deg] translate-y-0.5' : '-rotate-[6deg]'}>
        <SingleKeoBlockSvg face={leftFace} orientation="left" uid={uid} className={blockSize} />
      </div>
      <div className={layout === 'altar' ? 'rotate-[9deg] -translate-y-0.5' : 'rotate-[6deg]'}>
        <SingleKeoBlockSvg face={rightFace} orientation="right" uid={uid} className={blockSize} />
      </div>
    </div>
  );
};

/** Crisp two-crescent Keo icon for the primary CTA button (no emoji) */
export const KeoCtaIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-5' }) => (
  <svg viewBox="0 0 48 32" className={className} fill="none" aria-hidden="true">
    <path
      d="M4 22 C8 8, 22 6, 26 16 C20 14, 11 16, 4 22 Z"
      fill="#F5E2BE"
      stroke="#80502C"
      strokeWidth="1.2"
    />
    <path
      d="M44 22 C40 8, 26 6, 22 16 C28 14, 37 16, 44 22 Z"
      fill="#D9A65A"
      stroke="#5A2F14"
      strokeWidth="1.2"
    />
  </svg>
);
