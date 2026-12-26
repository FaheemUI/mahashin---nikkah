import { ART_ASSETS } from '../data/invitation';

interface ArchwayLayerProps {
  id: string;
  scale: number;
  opacity: number;
  blurPx?: number;
  brightness?: number;
  translateY?: number;
  transition?: string;
  zIndex?: number;
}

/**
 * Hollow photorealistic Mughal floral archway slice using the real palace artwork
 * masked with an evenodd scalloped arch cutout. Stacking 2–3 staggered instances
 * creates the exact concentric archway fly-through tunnel from the reference clip.
 */
export function MughalArchLayer({
  id,
  scale,
  opacity,
  blurPx = 0,
  brightness = 1,
  translateY = 0,
  transition = 'none',
  zIndex = 10,
}: ArchwayLayerProps) {
  const clipId = `mughal-arch-hollow-${id}`;

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-visible will-change-transform"
      style={{
        zIndex,
        opacity,
        transform: `translate3d(0, ${translateY}%, 0) scale(${scale})`,
        filter:
          blurPx > 0 || brightness !== 1
            ? `blur(${blurPx}px) brightness(${brightness})`
            : undefined,
        transition,
      }}
      aria-hidden="true"
    >
      {/* Hidden SVG defining the exact hollow scalloped arch cutout (in objectBoundingBox coords 0..1) */}
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <clipPath id={clipId} clipPathUnits="objectBoundingBox">
            <path
              clipRule="evenodd"
              d="
                M 0 0 H 1 V 1 H 0 Z
                M 0.21 0.80
                L 0.21 0.44
                C 0.21 0.40, 0.25 0.37, 0.23 0.33
                C 0.22 0.29, 0.27 0.25, 0.31 0.23
                C 0.31 0.19, 0.36 0.16, 0.41 0.16
                C 0.43 0.13, 0.47 0.11, 0.50 0.085
                C 0.53 0.11, 0.57 0.13, 0.59 0.16
                C 0.64 0.16, 0.69 0.19, 0.69 0.23
                C 0.73 0.25, 0.78 0.29, 0.77 0.33
                C 0.75 0.37, 0.79 0.40, 0.79 0.44
                L 0.79 0.80
                L 0.21 0.80
                Z
              "
            />
          </clipPath>
        </defs>
      </svg>

      {/* Real floral rose-garland & chandelier sandstone archway with hollow transparent center */}
      <div
        className="h-full w-full"
        style={{
          clipPath: `url(#${clipId})`,
          WebkitClipPath: `url(#${clipId})`,
          filter: 'drop-shadow(0 10px 28px rgba(48, 28, 12, 0.55))',
        }}
      >
        <img
          src={ART_ASSETS.palaceArchHero}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center"
        />
      </div>

      {/* Subtle carved warm gold halo tracing the hollow arch rim */}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <path
          fill="none"
          stroke="rgba(255, 224, 152, 0.45)"
          strokeWidth="0.45"
          d="
            M 21 80
            L 21 44
            C 21 40, 25 37, 23 33
            C 22 29, 27 25, 31 23
            C 31 19, 36 16, 41 16
            C 43 13, 47 11, 50 8.5
            C 53 11, 57 13, 59 16
            C 64 16, 69 19, 69 23
            C 73 25, 78 29, 77 33
            C 75 37, 79 40, 79 44
            L 79 80
          "
        />
      </svg>
    </div>
  );
}
