import {
  Component,
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ErrorInfo,
  type ReactNode,
} from 'react';
import {
  mergeGoddessConfig,
  type GoddessAnimationState,
  type GoddessModelConfig,
} from './goddessConfig';

const LazyGoddessCanvasCore = lazy(() => import('./GoddessCanvasCore'));

interface WebGLErrorBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

interface WebGLErrorBoundaryState {
  hasError: boolean;
}

class GoddessWebGLErrorBoundary extends Component<
  WebGLErrorBoundaryProps,
  WebGLErrorBoundaryState
> {
  state: WebGLErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): WebGLErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.warn('[DivineGoddessCanvas] WebGL scene fallback triggered:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export interface DivineGoddessCanvasProps {
  /** Override any configurable GLB path, theme variant, scale, or cel shader preset */
  config?: Partial<GoddessModelConfig>;
  /** Current skeletal pose/animation state */
  animationState?: GoddessAnimationState;
  /** Optional cursor parallax [-1..1] */
  pointerParallax?: { x: number; y: number };
  /** Enable interactive drag orbit on canvas */
  allowOrbit?: boolean;
  /** Responsive layout variant flag (auto-detected if omitted) */
  isMobile?: boolean;
  /** Additional container CSS classes */
  className?: string;
  /** Optional accessible label */
  ariaLabel?: string;
}

/**
 * Reusable, lazy-loaded Genshin-inspired 3D Goddess Character component.
 * Renders a lightweight placeholder preview ONLY until the lazy R3F/GLB scene mounts,
 * and pauses the WebGL frameloop automatically when scrolled out of the viewport.
 */
export function DivineGoddessCanvas({
  config: configOverrides,
  animationState = 'idle',
  pointerParallax = { x: 0, y: 0 },
  allowOrbit = true,
  isMobile: isMobileProp,
  className = '',
  ariaLabel = 'Nữ Thần Tiên Tri 3D Kami no Sū',
}: DivineGoddessCanvasProps) {
  const cfg = useMemo(() => mergeGoddessConfig(configOverrides), [configOverrides]);
  const containerRef = useRef<HTMLDivElement>(null);
  const [hasEnteredViewport, setHasEnteredViewport] = useState(false);
  const [isInView, setIsInView] = useState(true);
  const [isSceneReady, setIsSceneReady] = useState(false);
  const [detectedMobile, setDetectedMobile] = useState(false);

  // Detect responsive viewport once cleanly without layout thrash
  useEffect(() => {
    if (typeof isMobileProp === 'boolean') return;
    const mq = window.matchMedia('(max-width: 1023px)');
    const sync = () => setDetectedMobile(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, [isMobileProp]);

  // Lazy-mount 3D canvas near viewport AND pause frameloop when scrolled away
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setHasEnteredViewport(true);
      setIsInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setHasEnteredViewport(true);
          }
          setIsInView(entry.isIntersecting);
        }
      },
      { rootMargin: '260px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleSceneReady = useCallback(() => {
    setIsSceneReady(true);
  }, []);

  const isMobile = typeof isMobileProp === 'boolean' ? isMobileProp : detectedMobile;

  // Loading / WebGL-error visual fallback (crossfaded out once live 3D GLB renders)
  const loadingFallback = (
    <div className="relative h-full w-full flex items-center justify-center">
      <img
        src={cfg.fallbackImageUrl}
        alt={ariaLabel}
        loading="lazy"
        decoding="async"
        className="h-full w-full object-contain object-center select-none"
        style={{
          maskImage:
            'radial-gradient(ellipse 50% 48% at 50% 48%, rgba(0,0,0,1) 50%, rgba(0,0,0,0) 96%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 50% 48% at 50% 48%, rgba(0,0,0,1) 50%, rgba(0,0,0,0) 96%)',
        }}
      />
      {!isSceneReady && (
        <span className="sr-only">Đang triệu hồi hình tượng 3D...</span>
      )}
    </div>
  );

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={ariaLabel}
      className={`relative h-full w-full ${className}`}
    >
      {/* Loading placeholder shown ONLY until the live 3D GLB character mounts */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ease-out ${
          isSceneReady ? 'opacity-0' : 'opacity-100'
        }`}
      >
        {loadingFallback}
      </div>

      {/* Live lazy-loaded R3F 3D character scene */}
      {hasEnteredViewport && (
        <div
          className={`relative h-full w-full transition-opacity duration-700 ease-out ${
            isSceneReady ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <GoddessWebGLErrorBoundary fallback={loadingFallback}>
            <Suspense fallback={null}>
              <LazyGoddessCanvasCore
                config={cfg}
                animationState={animationState}
                pointerParallax={pointerParallax}
                allowOrbit={allowOrbit}
                isMobile={isMobile}
                isInView={isInView}
                onReady={handleSceneReady}
              />
            </Suspense>
          </GoddessWebGLErrorBoundary>
        </div>
      )}
    </div>
  );
}
