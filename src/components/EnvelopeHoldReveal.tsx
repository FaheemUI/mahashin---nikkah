import { useCallback, useEffect, useRef, useState } from 'react';
import { ART_ASSETS, type Language, UI_COPY } from '../data/invitation';
import { useParallax, requestMotionPermission } from '../hooks/useParallax';
import { AmbientMotes } from './AmbientMotes';
import { MughalArchLayer } from './ArchwayCorridor';

interface EnvelopeHoldRevealProps {
  visible: boolean;
  language: Language;
  onStartOpening: () => void;
  onOpened: () => void;
}

const HOLD_DURATION_MS = 1400;
const RELEASE_DURATION_MS = 540;
const FLYTHROUGH_MS = 1450;

export function EnvelopeHoldReveal({
  visible,
  language,
  onStartOpening,
  onOpened,
}: EnvelopeHoldRevealProps) {
  const copy = UI_COPY[language];
  const parallax = useParallax(visible);

  const [progress, setProgress] = useState(0); // 0 = closed, 1 = flap lifted exposing tunnel
  const [holding, setHolding] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [baseImgFailed, setBaseImgFailed] = useState(false);
  const [flapImgFailed, setFlapImgFailed] = useState(false);
  const [sealImgFailed, setSealImgFailed] = useState(false);

  const progressRef = useRef(0);
  const holdingRef = useRef(false);
  const completedRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number | null>(null);
  const finishTimerRef = useRef<number | null>(null);

  const stopLoop = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    lastFrameRef.current = null;
  }, []);

  useEffect(() => {
    if (visible) {
      stopLoop();
      if (finishTimerRef.current !== null) {
        window.clearTimeout(finishTimerRef.current);
        finishTimerRef.current = null;
      }
      progressRef.current = 0;
      holdingRef.current = false;
      completedRef.current = false;
      setProgress(0);
      setHolding(false);
      setCompleting(false);
    }
    return () => {
      stopLoop();
      if (finishTimerRef.current !== null) {
        window.clearTimeout(finishTimerRef.current);
      }
    };
  }, [visible, stopLoop]);

  const stepAnimation = useCallback(
    (now: number) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
      }
      const dt = Math.min(64, now - lastFrameRef.current);
      lastFrameRef.current = now;

      const delta = holdingRef.current
        ? dt / HOLD_DURATION_MS
        : -(dt / RELEASE_DURATION_MS);

      const next = Math.max(0, Math.min(1, progressRef.current + delta));
      progressRef.current = next;
      setProgress(next);

      if (holdingRef.current && next >= 1) {
        stopLoop();
        completedRef.current = true;
        holdingRef.current = false;
        setHolding(false);
        setCompleting(true);
        onStartOpening();

        if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
          try {
            navigator.vibrate(25);
          } catch {
            // Ignore unsupported vibration
          }
        }

        finishTimerRef.current = window.setTimeout(() => {
          onOpened();
        }, FLYTHROUGH_MS);
        return;
      }

      if (!holdingRef.current && next <= 0) {
        stopLoop();
        return;
      }

      rafRef.current = window.requestAnimationFrame(stepAnimation);
    },
    [onOpened, onStartOpening, stopLoop]
  );

  const beginHold = useCallback(() => {
    if (!visible || completedRef.current) return;
    holdingRef.current = true;
    setHolding(true);
    if (rafRef.current === null) {
      lastFrameRef.current = null;
      rafRef.current = window.requestAnimationFrame(stepAnimation);
    }
  }, [visible, stepAnimation]);

  const endHold = useCallback(() => {
    if (completedRef.current) return;
    holdingRef.current = false;
    setHolding(false);
    if (progressRef.current > 0 && rafRef.current === null) {
      lastFrameRef.current = null;
      rafRef.current = window.requestAnimationFrame(stepAnimation);
    }
  }, [stepAnimation]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    void requestMotionPermission();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    beginHold();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.repeat) return;
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      beginHold();
    }
  };

  const handleKeyUp = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      endHold();
    }
  };

  if (!visible) return null;

  // Weighty luxury cubic easing for the envelope flap opening
  const eased =
    progress < 0.5
      ? 4 * progress * progress * progress
      : 1 - Math.pow(-2 * progress + 2, 3) / 2;

  const flapAngle = eased * 176;
  const flapBackfaceVisible = flapAngle > 86;
  const glowIntensity = Math.min(1, Math.pow(eased, 0.7) * 1.15);
  const sealRingCircumference = 2 * Math.PI * 52;
  const sealStrokeOffset = sealRingCircumference * (1 - progress);

  const activeParallaxFactor = completing ? 0 : 1 - eased * 0.4;
  const px = parallax.x * activeParallaxFactor;
  const py = parallax.y * activeParallaxFactor;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center overflow-hidden"
      style={{
        backgroundColor: completing ? 'rgba(236, 225, 210, 0)' : 'rgba(236, 225, 210, 1)',
        transition: `background-color ${FLYTHROUGH_MS * 0.7}ms cubic-bezier(0.22, 1, 0.36, 1)`,
        pointerEvents: completing ? 'none' : 'auto',
      }}
      aria-label={copy.holdHint}
    >
      {/* Subtle atmospheric blurred backdrop on wide desktop screens */}
      {!baseImgFailed && (
        <img
          src={ART_ASSETS.envelopeBase}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 hidden h-full w-full object-cover blur-xl sm:block"
          style={{
            transform: `translate3d(${px * -16}px, ${py * -12}px, 0) scale(1.12)`,
            opacity: completing ? 0 : 0.45,
            transition: `opacity ${FLYTHROUGH_MS * 0.65}ms cubic-bezier(0.22, 1, 0.36, 1)`,
          }}
        />
      )}

      {/* Interactive Mobile-First 9:16 Envelope Card with 3D Parallax Tilt */}
      <div
        role="button"
        tabIndex={0}
        aria-label={copy.holdHint}
        onPointerDown={handlePointerDown}
        onPointerUp={endHold}
        onPointerCancel={endHold}
        onLostPointerCapture={endHold}
        onKeyDown={handleKeyDown}
        onKeyUp={handleKeyUp}
        onContextMenu={(e) => e.preventDefault()}
        className="hold-surface relative h-[100dvh] w-full max-w-[490px] cursor-pointer overflow-hidden shadow-[0_28px_90px_rgba(68,48,32,0.24)] outline-none sm:h-[min(92dvh,860px)] sm:rounded-sm sm:border sm:border-[#C5A46A]/35"
        style={{
          perspective: '1500px',
          transform: completing
            ? 'rotateY(0deg) rotateX(0deg)'
            : `rotateY(${px * 3.5}deg) rotateX(${py * -3}deg)`,
          willChange: 'transform',
        }}
      >
        {/* ------------------------------------------------------------------ */}
        {/* INNER 3D CONCENTRIC ARCHWAY CORRIDOR (Frames 7 -> 8 -> 9 -> 10!)   */}
        {/* ------------------------------------------------------------------ */}
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden bg-[#F7ECDA]"
          aria-hidden="true"
        >
          {/* Deepest solid palace backdrop (seated bride & groom + sunset sky) */}
          <img
            src={ART_ASSETS.palaceArchHero}
            alt=""
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center will-change-transform"
            style={{
              opacity: completing ? 1 : 0.45 + eased * 0.55,
              transform: completing
                ? 'translate3d(0, 0, 0) scale(1)'
                : `translate3d(${px * -10}px, ${py * -7}px, 0) scale(${0.86 + eased * 0.08})`,
              transition: completing
                ? `transform ${FLYTHROUGH_MS}ms cubic-bezier(0.22, 1, 0.36, 1), opacity ${FLYTHROUGH_MS * 0.5}ms ease-out`
                : 'none',
            }}
          />

          {/* Innermost receding carved floral archway (3rd arch in tunnel) */}
          <MughalArchLayer
            id="inner"
            zIndex={11}
            scale={completing ? 2.55 : 0.58 + eased * 0.14}
            opacity={completing ? 0 : 0.35 + eased * 0.65}
            brightness={0.95}
            blurPx={completing ? 4 : 0}
            translateY={completing ? 0 : 4 - eased * 4}
            transition={
              completing
                ? `transform ${FLYTHROUGH_MS}ms cubic-bezier(0.32, 0.04, 0.24, 1) 240ms, opacity ${FLYTHROUGH_MS * 0.45}ms ease-in 520ms, filter ${FLYTHROUGH_MS * 0.6}ms ease-out 240ms`
                : 'none'
            }
          />

          {/* Middle receding carved floral archway (2nd arch in tunnel) */}
          <MughalArchLayer
            id="middle"
            zIndex={12}
            scale={completing ? 2.95 : 0.74 + eased * 0.18}
            opacity={completing ? 0 : 0.4 + eased * 0.6}
            brightness={0.9}
            blurPx={completing ? 5 : 0}
            translateY={completing ? 0 : 3 - eased * 3}
            transition={
              completing
                ? `transform ${FLYTHROUGH_MS * 0.92}ms cubic-bezier(0.32, 0.04, 0.24, 1) 120ms, opacity ${FLYTHROUGH_MS * 0.42}ms ease-in 380ms, filter ${FLYTHROUGH_MS * 0.5}ms ease-out 120ms`
                : 'none'
            }
          />

          {/* Outermost foreground carved floral archway (1st arch right behind flap) */}
          <MughalArchLayer
            id="outer"
            zIndex={13}
            scale={completing ? 3.55 : 0.94 + eased * 0.22}
            opacity={completing ? 0 : 0.5 + eased * 0.5}
            brightness={0.86}
            blurPx={completing ? 6 : 0}
            transition={
              completing
                ? `transform ${FLYTHROUGH_MS * 0.82}ms cubic-bezier(0.32, 0.04, 0.24, 1), opacity ${FLYTHROUGH_MS * 0.38}ms ease-in 240ms, filter ${FLYTHROUGH_MS * 0.45}ms ease-out`
                : 'none'
            }
          />

          {/* Subtle warm depth vignette inside the nested arches (no harsh flash) */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              zIndex: 14,
              opacity: completing ? 0 : glowIntensity * 0.16,
              background:
                'radial-gradient(ellipse 84% 58% at 50% 42%, rgba(255,244,218,0.45) 0%, rgba(242,208,142,0.18) 45%, rgba(255,244,218,0) 100%)',
              transition: completing
                ? `opacity ${FLYTHROUGH_MS * 0.5}ms ease-out`
                : 'none',
            }}
          />
        </div>

        {/* ------------------------------------------------------------------ */}
        {/* IVORY EMBOSSED ENVELOPE FOLDS (part smoothly as tunnel opens!)      */}
        {/* ------------------------------------------------------------------ */}
        {/* Left Fold */}
        <div
          className="pointer-events-none absolute inset-0 z-20 will-change-transform"
          style={{
            clipPath: 'polygon(0% 0%, 50% 53%, 0% 100%)',
            transform: completing
              ? 'translate3d(-72%, 12%, 0) scale(1.38)'
              : `translate3d(${px * -2}px, ${py * -1}px, 0)`,
            opacity: completing ? 0 : 1,
            transition: completing
              ? `transform ${FLYTHROUGH_MS * 0.72}ms cubic-bezier(0.22, 1, 0.36, 1), opacity ${FLYTHROUGH_MS * 0.5}ms ease-out`
              : 'none',
          }}
          aria-hidden="true"
        >
          {!baseImgFailed ? (
            <img
              src={ART_ASSETS.envelopeBase}
              alt=""
              referrerPolicy="no-referrer"
              onError={() => setBaseImgFailed(true)}
              className="h-full w-full scale-[1.06] object-cover object-left brightness-[0.95]"
            />
          ) : (
            <div className="h-full w-full bg-[#E8DEC9]" />
          )}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(125deg, rgba(110,85,58,0.12) 0%, rgba(255,247,230,0.06) 45%, rgba(84,60,36,0.22) 100%)',
            }}
          />
        </div>

        {/* Right Fold */}
        <div
          className="pointer-events-none absolute inset-0 z-20 will-change-transform"
          style={{
            clipPath: 'polygon(100% 0%, 100% 100%, 50% 53%)',
            transform: completing
              ? 'translate3d(72%, 12%, 0) scale(1.38)'
              : `translate3d(${px * -2}px, ${py * -1}px, 0)`,
            opacity: completing ? 0 : 1,
            transition: completing
              ? `transform ${FLYTHROUGH_MS * 0.72}ms cubic-bezier(0.22, 1, 0.36, 1), opacity ${FLYTHROUGH_MS * 0.5}ms ease-out`
              : 'none',
          }}
          aria-hidden="true"
        >
          {!baseImgFailed ? (
            <img
              src={ART_ASSETS.envelopeBase}
              alt=""
              referrerPolicy="no-referrer"
              className="h-full w-full -scale-x-[1.06] scale-y-[1.06] object-cover object-left brightness-[0.96]"
            />
          ) : (
            <div className="h-full w-full bg-[#E8DEC9]" />
          )}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(235deg, rgba(110,85,58,0.1) 0%, rgba(255,247,230,0.06) 45%, rgba(84,60,36,0.2) 100%)',
            }}
          />
        </div>

        {/* Bottom Pocket Fold */}
        <div
          className="pointer-events-none absolute inset-0 z-20 envelope-pocket-shadow will-change-transform"
          style={{
            clipPath: 'polygon(0% 100%, 50% 48%, 100% 100%)',
            transform: completing
              ? 'translate3d(0, 74%, 0) scale(1.35)'
              : `translate3d(${px * 2}px, ${py * 2}px, 0)`,
            opacity: completing ? 0 : 1,
            transition: completing
              ? `transform ${FLYTHROUGH_MS * 0.72}ms cubic-bezier(0.22, 1, 0.36, 1), opacity ${FLYTHROUGH_MS * 0.5}ms ease-out`
              : 'none',
          }}
          aria-hidden="true"
        >
          {!baseImgFailed ? (
            <img
              src={ART_ASSETS.envelopeBase}
              alt=""
              referrerPolicy="no-referrer"
              className="h-full w-full scale-[1.06] object-cover object-bottom brightness-[0.99]"
            />
          ) : (
            <div className="h-full w-full bg-[#EFE6D6]" />
          )}
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(180deg, rgba(255,232,178,${0.05 + glowIntensity * 0.12}) 40%, rgba(235,198,128,${glowIntensity * 0.08}) 58%, rgba(92,68,42,0.16) 100%)`,
            }}
          />
        </div>

        {/* Breathing Golden Glow beneath the wax seal when idle */}
        <div
          className="pointer-events-none absolute left-1/2 top-[48%] z-20 h-[170px] w-[260px] -translate-x-1/2 -translate-y-1/2 animate-seal-breathe"
          style={{
            opacity: completing ? 0 : undefined,
            background:
              'radial-gradient(ellipse 64% 48% at 50% 50%, rgba(255,244,196,0.92) 0%, rgba(242,198,108,0.48) 48%, rgba(242,198,108,0) 100%)',
          }}
          aria-hidden="true"
        />

        {/* Ambient Floating Gold Dust Motes */}
        <div className="pointer-events-none absolute inset-0 z-20">
          <AmbientMotes active={visible && !completing} variant="gold" />
        </div>

        {/* Hinged Top Triangular Embroidered Flap + Mauve Wax Seal */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 z-30 h-[55%] origin-top will-change-transform"
          style={{
            zIndex: flapBackfaceVisible ? 8 : 30,
            transform: completing
              ? 'translate3d(0, -100%, 0) rotateX(182deg)'
              : `translate3d(${px * 3}px, ${py * 2}px, 0) rotateX(${flapAngle}deg)`,
            opacity: completing ? 0 : 1,
            transformStyle: 'preserve-3d',
            filter: `drop-shadow(0 ${12 - eased * 7}px ${26 - eased * 10}px rgba(62, 42, 26, ${0.3 - eased * 0.16}))`,
            transition: completing
              ? `transform ${FLYTHROUGH_MS * 0.65}ms cubic-bezier(0.22, 1, 0.36, 1), opacity ${FLYTHROUGH_MS * 0.45}ms ease-out`
              : 'none',
          }}
        >
          <div
            className="relative h-full w-full overflow-hidden"
            style={{
              clipPath: 'polygon(0% 0%, 100% 0%, 50% 100%)',
            }}
          >
            {!flapImgFailed ? (
              <img
                src={ART_ASSETS.envelopeFlap}
                alt=""
                referrerPolicy="no-referrer"
                onError={() => setFlapImgFailed(true)}
                className="h-full w-full object-cover object-center brightness-[0.99] contrast-[1.03]"
                style={{
                  transform: flapBackfaceVisible ? 'scaleY(-1) scale(1.24)' : 'scale(1.24)',
                  opacity: flapBackfaceVisible ? 0.92 : 1,
                }}
              />
            ) : (
              <div className="h-full w-full bg-gradient-to-b from-[#F4EDE0] to-[#E6D9C5]" />
            )}

            <div
              className="absolute inset-0"
              style={{
                background: flapBackfaceVisible
                  ? 'linear-gradient(180deg, rgba(255,244,218,0.48) 0%, rgba(255,222,150,0.4) 100%)'
                  : `linear-gradient(${115 + px * 25}deg, rgba(255,252,242,${0.06 + eased * 0.18}) 25%, rgba(255,244,214,${0.22 + eased * 0.12}) 48%, rgba(86,60,38,0.16) 85%)`,
              }}
            />
          </div>

          {!flapBackfaceVisible && (
            <div
              className="absolute left-1/2 bottom-[-14px] flex h-[116px] w-[116px] -translate-x-1/2 items-center justify-center sm:h-[124px] sm:w-[124px]"
              style={{
                transform: `translate3d(${px * 3}px, ${py * 2}px, 0)`,
              }}
            >
              <svg
                viewBox="0 0 116 116"
                className="pointer-events-none absolute -inset-2 h-[calc(100%+16px)] w-[calc(100%+16px)] -rotate-90"
                aria-hidden="true"
              >
                <circle
                  cx="58"
                  cy="58"
                  r="52"
                  fill="none"
                  stroke="rgba(184, 143, 78, 0.28)"
                  strokeWidth="2.5"
                />
                <circle
                  cx="58"
                  cy="58"
                  r="52"
                  fill="none"
                  stroke="#C99E4E"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeDasharray={sealRingCircumference}
                  strokeDashoffset={sealStrokeOffset}
                />
              </svg>

              {holding && (
                <span
                  className="pointer-events-none absolute inset-0 rounded-full border border-[#E7C67E]/80 animate-ping"
                  aria-hidden="true"
                />
              )}

              <div
                className="wax-seal-shadow relative h-[106px] w-[106px] overflow-hidden rounded-full sm:h-[112px] sm:w-[112px]"
                style={{
                  transform: holding ? 'scale(0.945)' : 'scale(1)',
                  transition: 'transform 200ms cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              >
                {!sealImgFailed ? (
                  <img
                    src={ART_ASSETS.waxSeal}
                    alt=""
                    referrerPolicy="no-referrer"
                    onError={() => setSealImgFailed(true)}
                    className="h-full w-full scale-[1.72] object-cover object-center"
                    draggable={false}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[#B58C88] text-xs font-semibold text-[#FAF4EA]">
                    {language === 'ta' ? 'திறக்க' : 'HOLD'}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Minimal Touch-Safe Hold Prompt */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-8 z-30 flex flex-col items-center px-6 text-center transition-opacity duration-300"
          style={{
            opacity: completing ? 0 : 1,
          }}
        >
          <p
            className={`rounded-full bg-[#FAF4EA]/86 px-5 py-2 text-[13px] font-semibold tracking-[0.04em] text-[#4B3423] shadow-sm backdrop-blur-md sm:text-sm ${
              !holding ? 'animate-hold-float' : ''
            }`}
          >
            {holding && progress > 0.04 ? copy.holdingCue : copy.holdHint}
          </p>
        </div>
      </div>
    </div>
  );
}
