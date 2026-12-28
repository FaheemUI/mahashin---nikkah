import { type CSSProperties, useCallback, useEffect, useRef, useState } from 'react';
import { CalendarPlus, ChevronDown, MapPin, RotateCcw } from 'lucide-react';
import {
  ART_ASSETS,
  DUA_CONTENT,
  EVENT_SCHEDULE,
  type InvitationData,
  type Language,
  UI_COPY,
  getLocalizedDateParts,
} from '../data/invitation';
import { useParallax } from '../hooks/useParallax';
import { AmbientMotes } from './AmbientMotes';
import { SaveTheDateModal } from './SaveTheDateModal';
import { VenueMapModal } from './VenueMapModal';

interface PalaceHeroProps {
  data: InvitationData;
  language: Language;
  active: boolean;
  entering: boolean;
  onReplay: () => void;
}

type HeroSection = 'ceremony' | 'schedule' | 'events' | 'dua' | 'thanks';

// 7 native scroll-snap stops:
// 0: Invitation | 1: Date & Venue | 2: 11:00 AM | 3: 11:30 AM | 4: 12:30 PM | 5: Dua | 6: Thanks Scroll
const TOTAL_STOPS = 7;
const MAX_STOP = TOTAL_STOPS - 1;

const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));

const SECTION_TO_STOP: Record<HeroSection, number> = {
  ceremony: 0,
  schedule: 1,
  events: 2,
  dua: 5,
  thanks: 6,
};

const ROW_HEIGHT_PX = 72;
const ROW_GAP_PX = 9;
const ROW_PITCH_PX = ROW_HEIGHT_PX + ROW_GAP_PX;

export function PalaceHero({
  data,
  language,
  active,
  entering,
  onReplay,
}: PalaceHeroProps) {
  const copy = UI_COPY[language];
  const parallax = useParallax(active);
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const scrollRafRef = useRef<number | null>(null);

  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [bismillahImgFailed, setBismillahImgFailed] = useState(false);
  const [arrived, setArrived] = useState(false);
  const [rackFocusDone, setRackFocusDone] = useState(false);
  const [introDone, setIntroDone] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [saveOpen, setSaveOpen] = useState(false);
  const modalOpen = mapOpen || saveOpen;

  const [scrollPos, setScrollPos] = useState(0); // continuous 0..6
  const [thanksPlayKey, setThanksPlayKey] = useState(0);
  const thanksTriggeredRef = useRef(false);

  const dateParts = getLocalizedDateParts(data.weddingDateIso, language);

  // Reveal the invitation text smoothly right as the palace archway settles into view
  useEffect(() => {
    if (active) {
      setArrived(true);
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const tReveal = window.setTimeout(() => setRackFocusDone(true), reducedMotion ? 30 : 120);
      const tIntro = window.setTimeout(() => setIntroDone(true), reducedMotion ? 80 : 2500);
      return () => {
        window.clearTimeout(tReveal);
        window.clearTimeout(tIntro);
      };
    }
    if (!entering) {
      setArrived(false);
      setRackFocusDone(false);
      setIntroDone(false);
      setScrollPos(0);
      thanksTriggeredRef.current = false;
      if (scrollerRef.current) {
        scrollerRef.current.scrollTop = 0;
      }
    }
  }, [active, entering]);

  // Continuous native scroll listener for silky 60fps parallax & timeline progress
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;

    const updateFromScroll = () => {
      scrollRafRef.current = null;
      const h = el.clientHeight || 1;
      const next = clamp(el.scrollTop / h, 0, MAX_STOP);
      setScrollPos(next);

      if (next >= 5.35 && !thanksTriggeredRef.current) {
        thanksTriggeredRef.current = true;
        setThanksPlayKey((k) => k + 1);
      } else if (next < 4.7 && thanksTriggeredRef.current) {
        thanksTriggeredRef.current = false;
      }
    };

    const onScroll = () => {
      if (scrollRafRef.current !== null) return;
      scrollRafRef.current = window.requestAnimationFrame(updateFromScroll);
    };

    el.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      el.removeEventListener('scroll', onScroll);
      if (scrollRafRef.current !== null) {
        window.cancelAnimationFrame(scrollRafRef.current);
        scrollRafRef.current = null;
      }
    };
  }, []);

  const scrollToStop = useCallback((stopIndex: number) => {
    const el = scrollerRef.current;
    if (!el) return;
    const h = el.clientHeight || 1;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollTo({
      top: clamp(stopIndex, 0, MAX_STOP) * h,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  }, []);

  const activeSection: HeroSection =
    scrollPos < 0.5
      ? 'ceremony'
      : scrollPos < 1.5
        ? 'schedule'
        : scrollPos < 4.5
          ? 'events'
          : scrollPos < 5.5
            ? 'dua'
            : 'thanks';

  const reveal = (isCurrent: boolean, delayMs: number, kind: 'word' | 'title' | 'divider' = 'word') => {
    if (!rackFocusDone || !isCurrent) return { className: '', style: undefined };
    return {
      className: `${kind}-reveal`,
      style: { animationDelay: `${delayMs}ms` },
    };
  };

  // Continuous multi-layer parallax blending tilt/mouse + vertical scroll journey
  const scrollNorm = scrollPos / MAX_STOP;
  const bgShiftX = parallax.x * -11;
  const bgShiftY = parallax.y * -8 - scrollPos * 5.5;
  const bgScale = 1.0 + scrollNorm * 0.085;
  const haloShiftY = parallax.y * 1.5 - scrollPos * 3.5;
  const motesShiftY = scrollPos * -14;
  const textShiftX = parallax.x * 4.5;
  const textShiftY = parallax.y * 4;

  // Per-section continuous transition values
  const ceremonyOpacity = clamp(1 - scrollPos * 1.55);
  const ceremonyY = -scrollPos * 34;

  const scheduleDist = scrollPos - 1;
  const scheduleOpacity = clamp(1 - Math.abs(scheduleDist) * 1.65);
  const scheduleY = -scheduleDist * 30;

  // Event Schedule: ALL 3 rows enter together immediately at section start,
  // and scrolling smoothly moves the gold indicator through 11:00 -> 11:30 -> 12:30
  const eventsEnter = clamp((scrollPos - 1.38) / 0.5);
  const eventsExit = clamp((scrollPos - 4.12) / 0.5);
  const eventsOpacity = eventsEnter * (1 - eventsExit);
  const eventsY = (1 - eventsEnter) * 26 - eventsExit * 28;
  const eventProgress = clamp((scrollPos - 2) / 2, 0, 1); // 0..1 across 11:00 -> 11:30 -> 12:30
  const activeEventIdx = scrollPos < 2.5 ? 0 : scrollPos < 3.5 ? 1 : 2;
  const eventsInteractive = eventsOpacity > 0.5;

  const duaDist = scrollPos - 5;
  const duaOpacity = clamp(1 - Math.abs(duaDist) * 1.65);
  const duaY = -duaDist * 28;

  const thanksDist = scrollPos - 6;
  const thanksOpacity = clamp(1 - Math.abs(thanksDist) * 1.7);
  const thanksY = -thanksDist * 24;
  const scrollUnfurlActive = rackFocusDone && scrollPos >= 5.35;

  const showScrollCue = introDone && scrollPos < 0.25 && !modalOpen;
  const overallProgress = clamp(scrollNorm, 0, 1);

  return (
    <section className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden bg-[#ECE1D2] sm:px-6 sm:py-6">
      {/* Atmospheric desktop backdrop with gentle counter-parallax */}
      {!heroImgFailed && (
        <img
          src={ART_ASSETS.palaceArchHero}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 hidden h-full w-full object-cover opacity-40 blur-2xl sm:block will-change-transform"
          style={{
            transform: `translate3d(${parallax.x * -18}px, ${parallax.y * -14 - scrollPos * 7}px, 0) scale(${1.14 + scrollNorm * 0.06})`,
          }}
        />
      )}

      {/* Main 9:16 Royal Palace Archway Card (full-bleed on mobile, centerpiece on desktop) */}
      <div className="relative w-full max-w-[490px] overflow-hidden bg-[#F4E5D2] shadow-[0_24px_80px_rgba(52,32,20,0.24)] sm:rounded-sm sm:border sm:border-[#C59D5D]/35">
        {/* Native Vertical Scroll-Snap Container with Sticky Visual Stage */}
        <div
          ref={scrollerRef}
          tabIndex={-1}
          aria-label="Wedding invitation story"
          className={`relative h-[100dvh] w-full no-scrollbar snap-y snap-mandatory overscroll-contain outline-none sm:h-[min(92dvh,860px)] ${
            rackFocusDone && !modalOpen ? 'overflow-y-auto' : 'overflow-y-hidden'
          }`}
          style={{ touchAction: rackFocusDone && !modalOpen ? 'pan-y' : 'none' }}
        >
          {/* Sticky Pinned Visual Stage — stays locked to the card frame while scrolling */}
          <div className="sticky top-0 z-0 h-[100dvh] w-full overflow-hidden sm:h-[min(92dvh,860px)]">
            {/* Layer 0: Sunset Palace Artwork — crisp settle + continuous scroll & tilt parallax */}
            {!heroImgFailed ? (
              <div
                className={`h-full w-full will-change-transform ${
                  arrived ? 'animate-arch-rack-focus' : ''
                }`}
              >
                <img
                  src={ART_ASSETS.palaceArchHero}
                  alt="Royal scalloped palace archway with blush and ivory roses overlooking a sunset pool and seated bride and groom"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="h-full w-full object-cover object-center will-change-transform"
                  style={{
                    transform: rackFocusDone
                      ? `translate3d(${bgShiftX}px, ${bgShiftY}px, 0) scale(${bgScale})`
                      : 'translate3d(0, 0, 0)',
                  }}
                />
              </div>
            ) : (
              <div className="h-full w-full bg-gradient-to-b from-[#F5DEC6] via-[#EBCBA9] to-[#C8A286]" />
            )}

            {/* Layer 1: Soft atmospheric sky halo with gentle scroll parallax */}
            <div
              className="pointer-events-none absolute inset-x-[8%] top-[22%] bottom-[36%] palace-sky-halo will-change-transform"
              style={{
                transform: `translate3d(${parallax.x * 2}px, ${haloShiftY}px, 0) scale(${1 + scrollNorm * 0.06})`,
              }}
              aria-hidden="true"
            />

            {/* Layer 1b: Subtle tilt- & scroll-reactive golden foil light glint */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background: `radial-gradient(ellipse 68% 48% at ${50 + parallax.x * 28}% ${40 + parallax.y * 24 + scrollNorm * 14}%, rgba(255,247,222,0.2) 0%, rgba(255,232,175,0.07) 42%, rgba(255,245,220,0) 76%)`,
                mixBlendMode: 'soft-light',
              }}
              aria-hidden="true"
            />

            {/* Layer 2: Drifting Golden Bokeh Motes & Floating Blush Rose Petals with counter-scroll parallax */}
            <div
              className="pointer-events-none absolute -inset-y-24 inset-x-0 will-change-transform"
              style={{
                transform: `translate3d(0, ${motesShiftY}px, 0)`,
              }}
              aria-hidden="true"
            >
              <AmbientMotes active={active || entering} variant="palace" />
            </div>

            {/* Layer 3: Foreground Floating Typography centered strictly inside clear Nikkah archway sky */}
            <div
              className="absolute inset-x-[8%] top-[23%] bottom-[37%] flex flex-col items-center justify-center text-center text-[#3D2616] will-change-transform"
              style={{
                transform: `translate3d(${textShiftX}px, ${textShiftY}px, 0)`,
                opacity: rackFocusDone ? 1 : 0,
                transition: 'opacity 180ms ease-out',
              }}
              aria-live="polite"
            >
              {/* Stop 0: Invitation & Couple Details — staggered reveal on entry */}
              <div
                className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-1 will-change-[opacity,transform]"
                style={{
                  opacity: ceremonyOpacity,
                  transform: `translate3d(0, ${ceremonyY}px, 0)`,
                  visibility: ceremonyOpacity <= 0.01 ? 'hidden' : 'visible',
                }}
              >
                {data.showBlessing && (
                  !bismillahImgFailed ? (
                    <img
                      src={ART_ASSETS.bismillahCalligraphy}
                      alt="بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ"
                      referrerPolicy="no-referrer"
                      onError={() => setBismillahImgFailed(true)}
                      className={`mb-2.5 h-10 w-auto max-w-[240px] object-contain opacity-[0.92] select-none sm:h-12 sm:max-w-[270px] ${
                        reveal(true, 0, 'title').className
                      }`}
                      style={reveal(true, 0, 'title').style}
                      draggable={false}
                    />
                  ) : (
                    <p
                      lang="ar"
                      dir="rtl"
                      className={`font-arabic mb-2.5 text-[28px] font-bold leading-none text-[#3D2616] sm:text-[32px] ${
                        reveal(true, 0, 'title').className
                      }`}
                      style={reveal(true, 0, 'title').style}
                    >
                      بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ
                    </p>
                  )
                )}

                <p
                  className={`max-w-[300px] text-[#523722] ${
                    language === 'ta'
                      ? 'text-[14px] font-semibold leading-snug sm:text-[15.5px]'
                      : 'text-[13.5px] font-semibold tracking-[0.07em] uppercase leading-snug sm:text-[15px]'
                  } ${reveal(true, 520, 'word').className}`}
                  style={reveal(true, 520, 'word').style}
                >
                  {data.invitationLead[language]}
                </p>

                <h1
                  className={`mt-1.5 leading-tight text-[#8C5E26] ${
                    language === 'ta'
                      ? 'text-[29px] font-bold sm:text-[34px]'
                      : 'font-script text-[clamp(2.85rem,11vw,3.9rem)] font-normal'
                  } ${reveal(true, 900, 'title').className}`}
                  style={{
                    textShadow: '0 1px 10px rgba(255,249,235,0.75)',
                    ...reveal(true, 900, 'title').style,
                  }}
                >
                  {data.ceremonyTitle[language]}
                </h1>

                <p
                  className={`mt-2 max-w-[305px] leading-snug text-[#5E402A] sm:max-w-[340px] ${
                    language === 'ta'
                      ? 'text-[13.5px] font-semibold sm:text-[15px]'
                      : 'text-[15px] font-medium italic sm:text-[16.5px]'
                  } ${reveal(true, 1480, 'word').className}`}
                  style={reveal(true, 1480, 'word').style}
                >
                  {data.daughterLead[language]}
                </p>

                <p
                  className={`mt-3 font-bold leading-snug text-[#331E11] ${
                    language === 'ta'
                      ? 'text-[20px] sm:text-[23px]'
                      : 'text-[20.5px] tracking-[0.02em] sm:text-[23.5px]'
                  } ${reveal(true, 1900, 'word').className}`}
                  style={reveal(true, 1900, 'word').style}
                >
                  {data.groomName[language]}
                </p>

                <span
                  className={`font-script my-1.5 text-[30px] leading-none text-[#9B6D30] sm:text-[34px] ${
                    reveal(true, 2050, 'word').className
                  }`}
                  style={reveal(true, 2050, 'word').style}
                >
                  {copy.andSymbol}
                </span>

                <p
                  className={`font-bold leading-snug text-[#331E11] ${
                    language === 'ta'
                      ? 'text-[20px] sm:text-[23px]'
                      : 'text-[20.5px] tracking-[0.02em] sm:text-[23.5px]'
                  } ${reveal(true, 2160, 'word').className}`}
                  style={reveal(true, 2160, 'word').style}
                >
                  {data.brideName[language]}
                </p>
              </div>

              {/* Stop 1: Date, Time & Venue */}
              <div
                className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-1 will-change-[opacity,transform]"
                style={{
                  opacity: scheduleOpacity,
                  transform: `translate3d(0, ${scheduleY}px, 0)`,
                  visibility: scheduleOpacity <= 0.01 ? 'hidden' : 'visible',
                }}
              >
                <p
                  className={`text-[#4A311E] ${
                    language === 'ta'
                      ? 'text-[17.5px] font-semibold sm:text-[19.5px]'
                      : 'text-[16px] font-semibold tracking-[0.11em] uppercase sm:text-[18px]'
                  }`}
                >
                  {dateParts.weekday}
                </p>

                <div className="mt-1 flex flex-col items-center leading-none">
                  <span className="text-[16px] font-semibold tracking-[0.14em] text-[#7A5427] tabular-nums sm:text-[17.5px]">
                    {dateParts.year}
                  </span>
                  <span className="mt-0.5 text-[58px] font-bold leading-none text-[#8A5D24] tabular-nums sm:text-[68px]">
                    {dateParts.dayNum}
                  </span>
                  <span
                    className={`mt-1 text-[#3E2718] ${
                      language === 'ta'
                        ? 'text-[21px] font-semibold sm:text-[24px]'
                        : 'text-[21px] font-semibold tracking-[0.1em] uppercase sm:text-[24px]'
                    }`}
                  >
                    {dateParts.month}
                  </span>
                </div>

                <p className="mt-2.5 text-[19.5px] font-semibold text-[#3C2516] tabular-nums sm:text-[22px]">
                  {data.timeDisplay[language] || dateParts.fallbackTime}
                </p>

                <div className="my-3 h-px w-20 bg-[#B99352]/75" aria-hidden="true" />

                <p
                  className={`text-[#765228] ${
                    language === 'ta'
                      ? 'text-[13.5px] font-semibold sm:text-[15px]'
                      : 'text-[13.5px] font-semibold tracking-[0.09em] uppercase sm:text-[15px]'
                  }`}
                >
                  {copy.venueLabel}:
                </p>
                <p
                  className={`mt-1 max-w-[312px] font-bold leading-snug text-[#331E11] sm:max-w-[350px] ${
                    language === 'ta'
                      ? 'text-[18px] sm:text-[20.5px]'
                      : 'text-[18.5px] tracking-[0.02em] sm:text-[21px]'
                  }`}
                >
                  {data.venueName[language]}
                </p>
                <p
                  className={`mt-0.5 text-[#4E3624] ${
                    language === 'ta'
                      ? 'text-[15.5px] font-semibold sm:text-[17.5px]'
                      : 'text-[15.5px] font-medium tracking-[0.04em] sm:text-[17.5px]'
                  }`}
                >
                  {data.venueCity[language]}
                </p>
              </div>

              {/* Stops 2–4: Event Schedule — ALL items appear together immediately; scroll drives the active gold indicator */}
              <div
                className="absolute inset-0 flex flex-col items-center justify-center px-0.5 will-change-[opacity,transform]"
                style={{
                  opacity: eventsOpacity,
                  transform: `translate3d(0, ${eventsY}px, 0)`,
                  visibility: eventsOpacity <= 0.01 ? 'hidden' : 'visible',
                  pointerEvents: eventsInteractive ? 'auto' : 'none',
                }}
              >
                <h2
                  className={`mb-2.5 leading-tight text-[#8C5E26] ${
                    language === 'ta'
                      ? 'text-[23px] font-bold sm:text-[26px]'
                      : 'font-script text-[39px] font-normal sm:text-[45px]'
                  }`}
                  style={{ textShadow: '0 1px 10px rgba(255,249,235,0.75)' }}
                >
                  {copy.eventsTitle}
                </h2>

                <div className="relative w-full max-w-[312px] rounded-2xl border border-[#C59E55]/42 bg-[#FDF7EC]/80 px-3.5 py-2.5 shadow-[0_10px_28px_rgba(68,42,16,0.12)] backdrop-blur-[3px] sm:max-w-[348px] sm:px-4 sm:py-3">
                  <div className="relative pl-6">
                    {/* Continuous background vertical timeline track */}
                    <span
                      className="pointer-events-none absolute left-[7px] w-[2px] rounded-full bg-[#C59E55]/28"
                      style={{
                        top: `${ROW_HEIGHT_PX / 2}px`,
                        height: `${ROW_PITCH_PX * 2}px`,
                      }}
                      aria-hidden="true"
                    />
                    {/* Animated gold fill line driven smoothly by scrollPos */}
                    <span
                      className="pointer-events-none absolute left-[7px] w-[2px] origin-top rounded-full bg-gradient-to-b from-[#D2A959] to-[#9A6B26] will-change-transform"
                      style={{
                        top: `${ROW_HEIGHT_PX / 2}px`,
                        height: `${ROW_PITCH_PX * 2}px`,
                        transform: `scaleY(${eventProgress})`,
                      }}
                      aria-hidden="true"
                    />

                    {/* Gliding soft ivory highlight pill behind active timing */}
                    <span
                      className="pointer-events-none absolute left-6 right-0 top-0 rounded-xl border border-[#C59E55]/50 bg-[#FFFBF2]/95 shadow-[0_4px_14px_rgba(120,82,30,0.14)] will-change-transform"
                      style={{
                        height: `${ROW_HEIGHT_PX}px`,
                        transform: `translate3d(0, ${eventProgress * ROW_PITCH_PX * 2}px, 0)`,
                      }}
                      aria-hidden="true"
                    />

                    {/* Gliding luminous active dot traveling down the timeline rail */}
                    <span
                      className="pointer-events-none absolute left-[2px] z-10 h-3 w-3 rounded-full border-2 border-[#FFFBF2] bg-[#B68534] shadow-[0_0_0_3px_rgba(197,155,78,0.28)] will-change-transform"
                      style={{
                        top: `${ROW_HEIGHT_PX / 2 - 6}px`,
                        transform: `translate3d(0, ${eventProgress * ROW_PITCH_PX * 2}px, 0)`,
                      }}
                      aria-hidden="true"
                    />

                    {/* Quiet rail marker dots centered exactly on each timing row */}
                    {EVENT_SCHEDULE.map((item, idx) => (
                      <span
                        key={`dot-${item.time}`}
                        className="pointer-events-none absolute left-[5px] h-1.5 w-1.5 rounded-full bg-[#B99352]/65"
                        style={{
                          top: `${ROW_HEIGHT_PX / 2 + idx * ROW_PITCH_PX - 3}px`,
                        }}
                        aria-hidden="true"
                      />
                    ))}

                    {/* All 3 schedule items rendered together from the very moment the section enters */}
                    <div className="relative z-10 flex flex-col" style={{ gap: `${ROW_GAP_PX}px` }}>
                      {EVENT_SCHEDULE.map((item, idx) => {
                        const isActive = activeEventIdx === idx;
                        return (
                          <button
                            key={item.time}
                            type="button"
                            onClick={() => scrollToStop(2 + idx)}
                            className="flex w-full items-center rounded-xl px-3 py-1.5 text-left transition-colors"
                            style={{ height: `${ROW_HEIGHT_PX}px` }}
                          >
                            <div className="flex min-w-0 flex-col justify-center gap-0.5">
                              <span
                                className={`text-[12.5px] font-bold tracking-[0.08em] tabular-nums transition-colors duration-300 sm:text-[13.5px] ${
                                  isActive ? 'text-[#8C5D1E]' : 'text-[#8C6A44]/75'
                                }`}
                              >
                                {item.time}
                              </span>
                              <span
                                className={`leading-[1.32] transition-colors duration-300 ${
                                  language === 'ta'
                                    ? 'text-[14px] font-semibold sm:text-[15px]'
                                    : 'text-[14.5px] font-semibold sm:text-[15.5px]'
                                } ${isActive ? 'text-[#2D1A0E]' : 'text-[#5C412B]/80'}`}
                              >
                                {item.label[language]}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Stop 5: Dua (துஆ) */}
              <div
                className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-0.5 will-change-[opacity,transform]"
                style={{
                  opacity: duaOpacity,
                  transform: `translate3d(0, ${duaY}px, 0)`,
                  visibility: duaOpacity <= 0.01 ? 'hidden' : 'visible',
                }}
              >
                <h2
                  className={`mb-2.5 leading-tight text-[#8C5E26] ${
                    language === 'ta'
                      ? 'text-[23px] font-bold sm:text-[26px]'
                      : 'font-script text-[39px] font-normal sm:text-[45px]'
                  }`}
                  style={{ textShadow: '0 1px 10px rgba(255,249,235,0.75)' }}
                >
                  {copy.duaTitle}
                </h2>

                <div className="w-full max-w-[314px] rounded-2xl border border-[#C59E55]/42 bg-[#FDF7EC]/84 px-4 py-4 text-center shadow-[0_10px_28px_rgba(68,42,16,0.12)] backdrop-blur-[3px] sm:max-w-[352px] sm:px-5 sm:py-5">
                  <p
                    lang="ar"
                    dir="rtl"
                    className="font-arabic text-balance text-[19.5px] font-bold leading-[1.7] text-[#2F1B0E] sm:text-[22px]"
                  >
                    {DUA_CONTENT.arabic}
                  </p>

                  <div className="mx-auto my-2.5 h-px w-14 bg-[#B99352]/70" aria-hidden="true" />

                  <p
                    className={`leading-snug text-[#6B4A2B] ${
                      language === 'ta'
                        ? 'text-[12.5px] font-semibold sm:text-[13.5px]'
                        : 'text-[13.5px] font-medium italic sm:text-[14.5px]'
                    }`}
                  >
                    {DUA_CONTENT.transliteration[language]}
                  </p>

                  <p
                    className={`mt-2.5 leading-snug text-[#3B2516] ${
                      language === 'ta'
                        ? 'text-[12.5px] font-semibold sm:text-[13.5px]'
                        : 'text-[14px] font-medium sm:text-[15px]'
                    }`}
                  >
                    {DUA_CONTENT.meaning[language]}
                  </p>
                </div>
              </div>

              {/* Stop 6: Royal Top-to-Bottom Unfurling Scroll — Advance Thanks Note */}
              <div
                className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-0.5 will-change-[opacity,transform]"
                style={{
                  opacity: thanksOpacity,
                  transform: `translate3d(0, ${thanksY}px, 0)`,
                  visibility: thanksOpacity <= 0.01 ? 'hidden' : 'visible',
                }}
              >
                <div className="relative flex w-full max-w-[298px] flex-col items-center sm:max-w-[328px]">
                  {/* Top Ornate Gold Scroll Roller */}
                  <div className="relative z-20 flex w-[108%] items-center" aria-hidden="true">
                    <span className="h-4 w-2.5 shrink-0 rounded-full border border-[#8E6628]/80 bg-gradient-to-b from-[#EAD092] via-[#C19344] to-[#7D5720] shadow-sm" />
                    <span className="h-2.5 flex-1 bg-gradient-to-b from-[#F4DFAA] via-[#C99B4C] to-[#8C6425] shadow-[0_2px_6px_rgba(68,42,16,0.28)]" />
                    <span className="h-4 w-2.5 shrink-0 rounded-full border border-[#8E6628]/80 bg-gradient-to-b from-[#EAD092] via-[#C19344] to-[#7D5720] shadow-sm" />
                  </div>

                  {/* Parchment Scroll Sheet unfurling cleanly from top to bottom */}
                  <div className="relative w-full">
                    <div
                      key={scrollUnfurlActive ? `scroll-${thanksPlayKey}` : 'scroll-idle'}
                      className={`relative w-full overflow-hidden border-x border-[#C49E5A]/55 bg-gradient-to-b from-[#F7EBD6]/96 via-[#FDF7EC]/96 to-[#F1E0C4]/96 px-5 py-6 shadow-[0_14px_30px_rgba(66,40,18,0.18)] backdrop-blur-[2px] sm:px-6 sm:py-7 ${
                        scrollUnfurlActive ? 'animate-scroll-unfurl' : ''
                      }`}
                    >
                      <div
                        className="pointer-events-none absolute inset-1.5 border border-[#C59E55]/35"
                        aria-hidden="true"
                      />

                      <div className="relative flex flex-col items-center text-center">
                        <h2
                          className={`leading-tight text-[#8C5E26] ${
                            language === 'ta'
                              ? 'text-[23px] font-bold sm:text-[26px]'
                              : 'font-script text-[39px] font-normal sm:text-[45px]'
                          }`}
                        >
                          {copy.thanksTitle}
                        </h2>

                        <div
                          className="my-3 h-px w-14 bg-[#B99352]/75"
                          aria-hidden="true"
                        />

                        <p
                          className={`max-w-[266px] leading-relaxed text-[#422B1B] sm:max-w-[292px] ${
                            language === 'ta'
                              ? 'text-[14px] font-semibold sm:text-[15.5px]'
                              : 'text-[15.5px] font-medium italic sm:text-[17px]'
                          }`}
                        >
                          {copy.thanksMessage}
                        </p>

                        <p
                          className={`mt-4 text-[#7A5427] ${
                            language === 'ta'
                              ? 'text-[13px] font-semibold sm:text-[14px]'
                              : 'text-[13.5px] font-semibold tracking-[0.06em] sm:text-[14.5px]'
                          }`}
                        >
                          {copy.thanksClosing}
                        </p>
                        <p
                          className={`mt-1 font-bold leading-snug text-[#331E11] ${
                            language === 'ta'
                              ? 'text-[17px] sm:text-[19px]'
                              : 'text-[17.5px] tracking-[0.02em] sm:text-[19.5px]'
                          }`}
                        >
                          {data.groomName[language]}
                        </p>
                        <span
                          className="font-script my-0.5 text-[24px] leading-none text-[#9B6D30] sm:text-[26px]"
                          aria-hidden="true"
                        >
                          {copy.andSymbol}
                        </span>
                        <p
                          className={`font-bold leading-snug text-[#331E11] ${
                            language === 'ta'
                              ? 'text-[17px] sm:text-[19px]'
                              : 'text-[17.5px] tracking-[0.02em] sm:text-[19.5px]'
                          }`}
                        >
                          {data.brideName[language]}
                        </p>
                      </div>
                    </div>

                    {/* Gliding Bottom Gold Roller following the unfurl edge downward */}
                    <div
                      key={scrollUnfurlActive ? `roller-${thanksPlayKey}` : 'roller-idle'}
                      className={`pointer-events-none absolute -inset-x-[4%] top-0 z-20 flex h-full items-start ${
                        scrollUnfurlActive ? 'animate-scroll-roller' : ''
                      }`}
                      style={
                        {
                          '--scroll-drop': 'calc(100% - 10px)',
                        } as CSSProperties
                      }
                      aria-hidden="true"
                    >
                      <div className="flex w-full items-center">
                        <span className="h-4 w-2.5 shrink-0 rounded-full border border-[#8E6628]/80 bg-gradient-to-b from-[#EAD092] via-[#C19344] to-[#7D5720] shadow-sm" />
                        <span className="h-2.5 flex-1 bg-gradient-to-b from-[#F4DFAA] via-[#C99B4C] to-[#8C6425] shadow-[0_4px_10px_rgba(68,42,16,0.3)]" />
                        <span className="h-4 w-2.5 shrink-0 rounded-full border border-[#8E6628]/80 bg-gradient-to-b from-[#EAD092] via-[#C19344] to-[#7D5720] shadow-sm" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 7 Invisible Snap Slides overlaid cleanly with pointer-events-none so clicks pass straight through */}
          <div
            className="pointer-events-none relative z-10 -mt-[100dvh] sm:-mt-[min(92dvh,860px)]"
            aria-hidden="true"
          >
            {Array.from({ length: TOTAL_STOPS }).map((_, idx) => (
              <div
                key={idx}
                className="h-[100dvh] w-full snap-start snap-always sm:h-[min(92dvh,860px)]"
              />
            ))}
          </div>
        </div>

        {/* Gentle Scroll Cue positioned cleanly above the raised mobile-app bottom controls */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-[calc(174px+env(safe-area-inset-bottom))] z-20 flex justify-center transition-opacity duration-500 sm:bottom-[146px]"
          style={{ opacity: showScrollCue ? 1 : 0 }}
          aria-hidden="true"
        >
          <div className="animate-scroll-hint inline-flex items-center gap-1 rounded-full border border-[#C7A062]/35 bg-[#FAF4EA]/94 px-3.5 py-1.5 text-[12px] font-semibold text-[#5E402A] shadow-sm backdrop-blur-sm sm:text-[12.5px]">
            <span>{copy.scrollHint}</span>
            <ChevronDown className="h-4 w-4 text-[#8C5E26]" />
          </div>
        </div>

        {/* Layer 4: Fixed Bottom Mobile-App Navigation Dock & Action Buttons (clears Netlify floating badge) */}
        <div
          className="absolute inset-x-0 bottom-[calc(64px+env(safe-area-inset-bottom))] z-30 flex flex-col items-center gap-2 px-2.5 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] sm:bottom-6 sm:gap-2.5 sm:px-3.5"
          style={{
            opacity: rackFocusDone ? 1 : 0,
            transform: rackFocusDone ? 'translateY(0)' : 'translateY(14px)',
            transitionDelay: '220ms',
          }}
        >
          <nav
            aria-label="Invitation sections"
            className="relative flex w-full max-w-[460px] items-center gap-0.5 overflow-x-auto no-scrollbar rounded-full border border-[#C7A062]/50 bg-[#FAF4EA]/94 p-1 shadow-[0_8px_24px_rgba(52,32,16,0.18)] backdrop-blur-md"
          >
            {(
              [
                ['ceremony', copy.invitationTab],
                ['schedule', copy.dateVenueTab],
                ['events', copy.eventsTab],
                ['dua', copy.duaTab],
                ['thanks', copy.thanksTab],
              ] as const
            ).map(([section, label]) => (
              <button
                key={section}
                type="button"
                onClick={() => scrollToStop(SECTION_TO_STOP[section])}
                className={`min-h-[40px] flex-auto shrink-0 whitespace-nowrap rounded-full px-2 py-1.5 font-semibold transition-all active:scale-[0.96] min-[390px]:px-2.5 sm:min-h-[44px] sm:px-3 ${
                  language === 'ta'
                    ? 'text-[10.5px] min-[390px]:text-[11px] min-[420px]:text-[11.5px] sm:text-[12.5px]'
                    : 'text-[11px] min-[390px]:text-[12px] min-[420px]:text-[12.5px] sm:text-[13px]'
                } ${
                  activeSection === section
                    ? 'bg-[#6F4E37] text-[#FAF5EC] shadow-[0_3px_10px_rgba(68,42,16,0.28)]'
                    : 'text-[#5A422F] hover:text-[#2D1E13]'
                }`}
              >
                {label}
              </button>
            ))}

            {/* Continuous golden scroll progress hairline */}
            <span
              className="pointer-events-none absolute inset-x-4 bottom-0 h-[2px] origin-left rounded-full bg-[#C59B4E]/85"
              style={{ transform: `scaleX(${overallProgress})` }}
              aria-hidden="true"
            />
          </nav>

          <div className="flex w-full max-w-[460px] items-center justify-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setSaveOpen(true)}
              className={`inline-flex min-h-[42px] flex-auto items-center justify-center gap-1.5 rounded-full border border-[#FAF5EC]/18 bg-[#2C1E14]/76 px-2.5 py-2 font-semibold text-[#FAF5EC] shadow-[0_6px_18px_rgba(32,18,8,0.28)] backdrop-blur-md transition-all hover:bg-[#2C1E14]/90 active:scale-[0.97] sm:min-h-[46px] sm:gap-2 sm:px-3.5 ${
                language === 'ta'
                  ? 'text-[10.5px] min-[390px]:text-[11px] min-[420px]:text-[11.5px] sm:text-[12.5px]'
                  : 'text-[11.5px] min-[390px]:text-[12px] min-[420px]:text-[12.5px] sm:text-[13px]'
              }`}
            >
              <CalendarPlus className="h-4 w-4 shrink-0 sm:h-[18px] sm:w-[18px]" />
              <span className="whitespace-nowrap">{copy.saveTheDate}</span>
            </button>

            <button
              type="button"
              onClick={() => setMapOpen(true)}
              className={`inline-flex min-h-[42px] flex-auto items-center justify-center gap-1.5 rounded-full border border-[#FAF5EC]/18 bg-[#2C1E14]/76 px-2.5 py-2 font-semibold text-[#FAF5EC] shadow-[0_6px_18px_rgba(32,18,8,0.28)] backdrop-blur-md transition-all hover:bg-[#2C1E14]/90 active:scale-[0.97] sm:min-h-[46px] sm:gap-2 sm:px-3.5 ${
                language === 'ta'
                  ? 'text-[10.5px] min-[390px]:text-[11px] min-[420px]:text-[11.5px] sm:text-[12.5px]'
                  : 'text-[11.5px] min-[390px]:text-[12px] min-[420px]:text-[12.5px] sm:text-[13px]'
              }`}
            >
              <MapPin className="h-4 w-4 shrink-0 sm:h-[18px] sm:w-[18px]" />
              <span className="whitespace-nowrap">{copy.openMaps}</span>
            </button>

            <button
              type="button"
              onClick={onReplay}
              className={`inline-flex min-h-[42px] flex-auto items-center justify-center gap-1.5 rounded-full border border-[#FAF5EC]/18 bg-[#2C1E14]/76 px-2.5 py-2 font-semibold text-[#FAF5EC] shadow-[0_6px_18px_rgba(32,18,8,0.28)] backdrop-blur-md transition-all hover:bg-[#2C1E14]/90 active:scale-[0.97] sm:min-h-[46px] sm:gap-2 sm:px-3.5 ${
                language === 'ta'
                  ? 'text-[10.5px] min-[390px]:text-[11px] min-[420px]:text-[11.5px] sm:text-[12.5px]'
                  : 'text-[11.5px] min-[390px]:text-[12px] min-[420px]:text-[12.5px] sm:text-[13px]'
              }`}
            >
              <RotateCcw className="h-4 w-4 shrink-0 sm:h-[18px] sm:w-[18px]" />
              <span className="whitespace-nowrap">{copy.replay}</span>
            </button>
          </div>
        </div>
      </div>

      <SaveTheDateModal
        open={saveOpen}
        data={data}
        language={language}
        onClose={() => setSaveOpen(false)}
      />

      <VenueMapModal
        open={mapOpen}
        data={data}
        language={language}
        onClose={() => setMapOpen(false)}
      />
    </section>
  );
}
