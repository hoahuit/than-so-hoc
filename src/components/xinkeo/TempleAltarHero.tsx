import React, { useState } from 'react';
import { KeoBlockPairArtwork } from './KeoBlockArtwork';

interface TempleAltarHeroProps {
  onAltarClick?: () => void;
}

const PETAL_SEEDS = [
  { left: '10%', delay: '0s', duration: '10.5s', size: 10 },
  { left: '26%', delay: '2.1s', duration: '11.8s', size: 8 },
  { left: '46%', delay: '0.8s', duration: '9.8s', size: 9 },
  { left: '68%', delay: '3.2s', duration: '11.2s', size: 10 },
  { left: '86%', delay: '1.5s', duration: '10.4s', size: 9 },
];

const LanternSvg: React.FC<{ side: 'left' | 'right' }> = ({ side }) => (
  <div
    className={`relative flex flex-col items-center select-none ${
      side === 'left' ? 'keo-lantern-sway-left' : 'keo-lantern-sway-right'
    }`}
  >
    <div
      className="pointer-events-none absolute top-3 h-28 w-28 rounded-full blur-2xl opacity-65 sm:h-36 sm:w-36"
      style={{
        background:
          'radial-gradient(circle, rgba(242,138,54,0.48) 0%, rgba(165,30,23,0.2) 52%, transparent 74%)',
      }}
    />
    <svg
      viewBox="0 0 72 124"
      className="relative z-10 h-20 w-12 sm:h-24 sm:w-16"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`lantern-wide-${side}`} cx="50%" cy="46%" r="54%">
          <stop offset="0%" stopColor="#FFAD52" />
          <stop offset="44%" stopColor="#BE291D" />
          <stop offset="100%" stopColor="#580C08" />
        </radialGradient>
      </defs>
      <line x1="36" y1="0" x2="36" y2="18" stroke="#D9A65A" strokeWidth="1.6" />
      <circle cx="36" cy="14" r="2.2" fill="#D9A65A" />
      <rect x="23" y="17" width="26" height="6" rx="2" fill="#301A12" stroke="#D9A65A" strokeWidth="1.3" />
      <ellipse
        cx="36"
        cy="49"
        rx="24"
        ry="27"
        fill={`url(#lantern-wide-${side})`}
        stroke="#D9A65A"
        strokeWidth="1.4"
      />
      <ellipse cx="36" cy="49" rx="13" ry="26.5" stroke="#80502C" strokeOpacity="0.65" strokeWidth="1" />
      <line x1="13" y1="40" x2="59" y2="40" stroke="#80502C" strokeOpacity="0.45" strokeWidth="0.9" />
      <line x1="13" y1="58" x2="59" y2="58" stroke="#80502C" strokeOpacity="0.45" strokeWidth="0.9" />
      <text
        x="36"
        y="55"
        textAnchor="middle"
        fill="#F5E2BE"
        fontSize="16"
        fontWeight="700"
        className="font-hanzi"
        opacity="0.92"
      >
        {side === 'left' ? '福' : '祿'}
      </text>
      <rect x="24" y="75" width="24" height="6" rx="2" fill="#301A12" stroke="#D9A65A" strokeWidth="1.3" />
      <line x1="36" y1="81" x2="36" y2="112" stroke="#D9A65A" strokeWidth="1.8" />
      <line x1="31" y1="83" x2="29" y2="106" stroke="#A51E17" strokeWidth="1.3" />
      <line x1="41" y1="83" x2="43" y2="106" stroke="#A51E17" strokeWidth="1.3" />
      <circle cx="36" cy="85" r="2.6" fill="#D9A65A" />
    </svg>
  </div>
);

export const TempleAltarHero: React.FC<TempleAltarHeroProps> = ({ onAltarClick }) => {
  const [parallax, setParallax] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setParallax({ x: nx * 10, y: ny * 6 });
  };

  const resetParallax = () => setParallax({ x: 0, y: 0 });

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={resetParallax}
      className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-3xl border-2 border-[#e5c16c] bg-[#4a0b10] shadow-[0_18px_46px_-10px_rgba(95,12,18,0.36)]"
    >
      {/* Subtle Inner Champagne Gold Hairline Frame */}
      <div className="pointer-events-none absolute inset-2 z-30 rounded-2xl border border-[#f3d179]/40" />

      {/* Parallax Imperial Crimson Temple Sanctuary Backdrop */}
      <div
        className="pointer-events-none absolute inset-0 transition-transform duration-300 ease-out"
        style={{
          transform: `translate3d(${parallax.x * -0.5}px, ${parallax.y * -0.4}px, 0) scale(1.04)`,
          background:
            'radial-gradient(ellipse at 50% 24%, rgba(163, 42, 34, 0.58) 0%, rgba(102, 14, 21, 0.85) 48%, rgba(56, 7, 11, 0.98) 92%)',
        }}
      >
        <svg viewBox="0 0 800 420" className="h-full w-full opacity-25" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <pattern id="wide-temple-lattice" width="48" height="48" patternUnits="userSpaceOnUse">
              <path d="M0 24 H48 M24 0 V48" stroke="#cfa03b" strokeWidth="0.6" />
              <rect x="10" y="10" width="28" height="28" stroke="#f3d179" strokeOpacity="0.38" strokeWidth="0.55" fill="none" />
            </pattern>
          </defs>
          <rect width="800" height="420" fill="url(#wide-temple-lattice)" />
        </svg>
      </div>

      {/* Left & Right Carved Imperial Vermilion Temple Pillars */}
      <div
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-4 border-r border-[#e5c16c]/40 sm:w-7"
        style={{ background: 'linear-gradient(90deg, #3c070b 0%, #7a141b 55%, #4a0a0f 100%)' }}
      />
      <div
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-4 border-l border-[#e5c16c]/40 sm:w-7"
        style={{ background: 'linear-gradient(90deg, #4a0a0f 0%, #7a141b 45%, #3c070b 100%)' }}
      />

      {/* Blossom Branches */}
      <svg
        viewBox="0 0 800 180"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-24 w-full opacity-90 sm:h-32"
        preserveAspectRatio="xMidYMin slice"
        aria-hidden="true"
      >
        <path d="M-10 22 C65 28, 128 52, 206 76" stroke="#4D2618" strokeWidth="3.6" fill="none" strokeLinecap="round" />
        <path d="M72 36 C104 20, 144 22, 168 35" stroke="#4D2618" strokeWidth="2.1" fill="none" strokeLinecap="round" />
        {[
          { cx: 46, cy: 26, r: 6 },
          { cx: 92, cy: 31, r: 5 },
          { cx: 132, cy: 26, r: 4.8 },
          { cx: 162, cy: 36, r: 4.5 },
          { cx: 146, cy: 56, r: 5.5 },
          { cx: 196, cy: 73, r: 4.5 },
        ].map((b, idx) => (
          <g key={`blw-${idx}`} transform={`translate(${b.cx}, ${b.cy})`}>
            <circle r={b.r} fill="#E4978C" fillOpacity="0.85" />
            <circle r={b.r * 0.38} fill="#D9A65A" />
          </g>
        ))}

        <path d="M810 22 C735 28, 672 52, 594 76" stroke="#4D2618" strokeWidth="3.6" fill="none" strokeLinecap="round" />
        <path d="M728 36 C696 20, 656 22, 632 35" stroke="#4D2618" strokeWidth="2.1" fill="none" strokeLinecap="round" />
        {[
          { cx: 754, cy: 26, r: 6 },
          { cx: 708, cy: 31, r: 5 },
          { cx: 668, cy: 26, r: 4.8 },
          { cx: 638, cy: 36, r: 4.5 },
          { cx: 654, cy: 56, r: 5.5 },
          { cx: 604, cy: 73, r: 4.5 },
        ].map((b, idx) => (
          <g key={`brw-${idx}`} transform={`translate(${b.cx}, ${b.cy})`}>
            <circle r={b.r} fill="#E4978C" fillOpacity="0.85" />
            <circle r={b.r * 0.38} fill="#D9A65A" />
          </g>
        ))}
      </svg>

      {/* Floating Cherry Blossom Petals */}
      <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
        {PETAL_SEEDS.map((petal, idx) => (
          <span
            key={idx}
            className="keo-petal-fall absolute -top-4"
            style={{
              left: petal.left,
              width: `${petal.size}px`,
              height: `${petal.size * 0.68}px`,
              animationDelay: petal.delay,
              animationDuration: petal.duration,
              background: 'radial-gradient(circle at 35% 35%, #F9D2CC 0%, #D97A73 85%)',
              borderRadius: '70% 30% 70% 30%',
              opacity: 0.72,
            }}
          />
        ))}
      </div>

      {/* Top Ornamental Gold Plaque + Lanterns + Censer */}
      <div className="relative z-10 flex flex-1 flex-col justify-between px-6 pt-3 sm:px-12">
        <div className="flex justify-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#f3d179]/75 bg-gradient-to-r from-[#5e0d12] via-[#7a1218] to-[#5e0d12] px-4 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#fde7b0] shadow-md">
            <span className="font-hanzi text-xs">靈應聖壇</span>
            <span className="h-1 w-1 rounded-full bg-[#f3d179]/75" />
            <span>Án Gian Cổ Tự</span>
          </div>
        </div>

        <div className="flex items-start justify-between">
          <LanternSvg side="left" />

          {/* Center Censer & Incense Smoke */}
          <div className="relative mt-2 flex flex-col items-center sm:mt-3">
            <div className="pointer-events-none relative h-14 w-28 overflow-visible sm:h-16">
              <svg viewBox="0 0 120 80" className="h-full w-full overflow-visible" fill="none" aria-hidden="true">
                <path
                  d="M60 76 C50 58, 72 44, 58 24 C49 12, 62 2, 56 -10"
                  stroke="#F5E2BE"
                  strokeOpacity="0.3"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  className="keo-smoke-1"
                />
                <path
                  d="M48 76 C60 60, 42 46, 52 28 C58 16, 46 6, 51 -8"
                  stroke="#D9A65A"
                  strokeOpacity="0.22"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  className="keo-smoke-2"
                />
                <path
                  d="M72 76 C62 58, 80 45, 69 27 C62 16, 76 5, 69 -9"
                  stroke="#F5E2BE"
                  strokeOpacity="0.24"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  className="keo-smoke-3"
                />
              </svg>
            </div>

            <svg
              viewBox="0 0 140 82"
              className="-mt-3 h-16 w-28 drop-shadow-[0_10px_16px_rgba(0,0,0,0.65)] sm:h-20 sm:w-32"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="wide-censer-bronze" x1="22" y1="20" x2="118" y2="74" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#E1B268" />
                  <stop offset="48%" stopColor="#8A572E" />
                  <stop offset="100%" stopColor="#3B2012" />
                </linearGradient>
              </defs>
              <line x1="60" y1="25" x2="55" y2="4" stroke="#80502C" strokeWidth="1.7" />
              <line x1="70" y1="25" x2="70" y2="2" stroke="#80502C" strokeWidth="1.9" />
              <line x1="80" y1="25" x2="85" y2="4" stroke="#80502C" strokeWidth="1.7" />
              <circle cx="55" cy="4" r="1.9" fill="#FF6E40" />
              <circle cx="70" cy="2" r="2.2" fill="#FF8452" />
              <circle cx="85" cy="4" r="1.9" fill="#FF6E40" />

              <path d="M33 36 C19 31, 19 50, 34 49" stroke="#D9A65A" strokeWidth="3.4" strokeLinecap="round" />
              <path d="M107 36 C121 31, 121 50, 106 49" stroke="#D9A65A" strokeWidth="3.4" strokeLinecap="round" />

              <ellipse cx="70" cy="27" rx="33" ry="7" fill="#462514" stroke="#D9A65A" strokeWidth="1.5" />
              <ellipse cx="70" cy="27" rx="26" ry="4" fill="#28120B" />

              <path
                d="M37 28 C33 50, 42 63, 70 63 C98 63, 107 50, 103 28 Z"
                fill="url(#wide-censer-bronze)"
                stroke="#D9A65A"
                strokeWidth="1.3"
              />
              <circle cx="70" cy="45" r="9.5" fill="#301A12" stroke="#D9A65A" strokeWidth="1.1" />
              <text x="70" y="49" textAnchor="middle" fill="#D9A65A" fontSize="11" className="font-hanzi">
                壽
              </text>

              <path d="M47 60 L41 75 L50 75 L54 62 Z" fill="#633B1E" stroke="#D9A65A" strokeWidth="1" />
              <path d="M93 60 L99 75 L90 75 L86 62 Z" fill="#633B1E" stroke="#D9A65A" strokeWidth="1" />
              <path d="M66 63 L66 77 L74 77 L74 63 Z" fill="#704423" stroke="#D9A65A" strokeWidth="1" />
            </svg>
          </div>

          <LanternSvg side="right" />
        </div>
      </div>

      {/* Wide Traditional Imperial Mahogany Wooden Altar Table */}
      <button
        type="button"
        onClick={onAltarClick}
        aria-label="Bàn thờ truyền thống với hai miếng đồng keo"
        className="group relative z-10 -mt-2 block w-full px-3 sm:px-5 text-left focus:outline-none"
      >
        <div
          className="relative rounded-t-2xl border-t-2 border-x border-[#e5c16c]/80 px-5 pb-3 pt-3 shadow-[inset_0_6px_22px_rgba(0,0,0,0.5)]"
          style={{
            background: 'linear-gradient(180deg, #6b151a 0%, #4e0c11 45%, #37070b 100%)',
          }}
        >
          <div
            className="pointer-events-none absolute inset-0 opacity-22"
            style={{
              backgroundImage:
                'repeating-linear-gradient(180deg, transparent, transparent 10px, rgba(22, 4, 6, 0.45) 11px, transparent 12px)',
            }}
          />

          <div
            className="pointer-events-none absolute left-1/2 top-1/2 h-24 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full blur-2xl transition-opacity duration-300 group-hover:opacity-95"
            style={{
              background: 'radial-gradient(circle, rgba(243,209,121,0.34) 0%, transparent 72%)',
            }}
          />

          <div className="relative z-10 flex flex-col items-center justify-center">
            <KeoBlockPairArtwork
              leftFace="am"
              rightFace="duong"
              size="lg"
              layout="altar"
              className="transition-transform duration-300 group-hover:scale-[1.03]"
            />
            <span className="mt-1.5 text-[10px] font-medium uppercase tracking-[0.2em] text-[#fde7b0]/90 sm:text-[11px]">
              Chạm bàn thờ hoặc bấm nút Xin Keo bên dưới
            </span>
          </div>
        </div>

        <div className="relative mb-2.5 flex h-6 items-center justify-between rounded-b-xl border border-t-0 border-[#e5c16c]/55 bg-gradient-to-b from-[#3d080d] to-[#260407] px-5">
          <span className="h-1 w-12 rounded-full bg-[#e5c16c]/45" />
          <span className="font-hanzi text-[11px] tracking-[0.38em] text-[#fde7b0]/75">
            誠心祈求 · 靈籤賜福
          </span>
          <span className="h-1 w-12 rounded-full bg-[#e5c16c]/45" />
        </div>
      </button>
    </div>
  );
};
