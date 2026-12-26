import { useCallback, useEffect, useRef, useState } from 'react';
import { Globe, Volume2, VolumeX } from 'lucide-react';
import {
  DEFAULT_INVITATION,
  type InvitationData,
  type Language,
  UI_COPY,
} from './data/invitation';
import { melodyPlayer } from './utils/audio';
import { requestMotionPermission } from './hooks/useParallax';
import { EnvelopeHoldReveal } from './components/EnvelopeHoldReveal';
import { PalaceHero } from './components/PalaceHero';

const STORAGE_KEY = 'atelier_vows_tamil_mahashin_v8';

function loadStoredData(): InvitationData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_INVITATION;
    const parsed = JSON.parse(raw) as Partial<InvitationData>;
    return {
      ...DEFAULT_INVITATION,
      ...parsed,
    };
  } catch {
    return DEFAULT_INVITATION;
  }
}

export default function App() {
  const [data] = useState<InvitationData>(loadStoredData);
  const [language, setLanguage] = useState<Language>('ta'); // Tamil primary / default
  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const [palaceEntering, setPalaceEntering] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const userMutedRef = useRef(false);

  const copy = UI_COPY[language];

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota issues
    }
  }, [data]);

  // Keep both Tamil and English strictly left-to-right with matching font family
  useEffect(() => {
    document.documentElement.dir = 'ltr';
    document.documentElement.lang = language;
  }, [language]);

  const attemptAutoPlay = useCallback(async () => {
    if (userMutedRef.current) return false;
    const started = await melodyPlayer.start();
    if (started && !userMutedRef.current) {
      setSoundEnabled(true);
    }
    return started;
  }, []);

  // Attempt to play the wedding song immediately on load; if blocked by browser
  // autoplay rules, start cleanly on the guest's very first interaction unless muted.
  useEffect(() => {
    let cancelled = false;
    let listenersAttached = false;

    const removeGestureListeners = () => {
      if (!listenersAttached) return;
      listenersAttached = false;
      window.removeEventListener('pointerdown', handleFirstGesture, true);
      window.removeEventListener('touchstart', handleFirstGesture, true);
      window.removeEventListener('keydown', handleFirstGesture, true);
    };

    const handleFirstGesture = (event: Event) => {
      if (userMutedRef.current) {
        removeGestureListeners();
        return;
      }
      const target = event.target;
      if (
        target instanceof Element &&
        target.closest('[data-audio-toggle="true"]')
      ) {
        return;
      }
      void melodyPlayer.start().then((started) => {
        if (cancelled) return;
        if (started && !userMutedRef.current) {
          setSoundEnabled(true);
          removeGestureListeners();
        }
      });
    };

    const attachGestureListeners = () => {
      if (listenersAttached || cancelled || userMutedRef.current) return;
      listenersAttached = true;
      window.addEventListener('pointerdown', handleFirstGesture, {
        capture: true,
        passive: true,
      });
      window.addEventListener('touchstart', handleFirstGesture, {
        capture: true,
        passive: true,
      });
      window.addEventListener('keydown', handleFirstGesture, {
        capture: true,
        passive: true,
      });
    };

    void melodyPlayer.start().then((started) => {
      if (cancelled) return;
      if (started && !userMutedRef.current) {
        setSoundEnabled(true);
      } else {
        attachGestureListeners();
      }
    });

    return () => {
      cancelled = true;
      removeGestureListeners();
      melodyPlayer.stop();
    };
  }, []);

  const handleToggleSound = () => {
    void requestMotionPermission();
    if (soundEnabled || melodyPlayer.isPlaying()) {
      userMutedRef.current = true;
      melodyPlayer.stop();
      setSoundEnabled(false);
    } else {
      userMutedRef.current = false;
      void melodyPlayer.start().then((started) => {
        setSoundEnabled(started);
      });
    }
  };

  const handleStartOpening = () => {
    setPalaceEntering(true);
    void attemptAutoPlay();
  };

  const handleReplay = () => {
    setPalaceEntering(false);
    setEnvelopeOpen(false);
  };

  const handleToggleLanguage = () => {
    void requestMotionPermission();
    setLanguage((prev) => (prev === 'ta' ? 'en' : 'ta'));
  };

  return (
    <div className="relative min-h-[100dvh] bg-[#ECE1D2] text-[#412B1B]">
      {/* Floating Bilingual Toggle (Tamil primary <-> English) */}
      <button
        type="button"
        onClick={handleToggleLanguage}
        aria-label={copy.switchLangAria}
        className="fixed top-4 left-4 z-50 inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#C5A05A]/45 bg-[#FAF4EA]/88 px-4 py-1.5 text-xs font-semibold text-[#3B2618] shadow-sm backdrop-blur-md transition-colors hover:bg-[#FAF4EA]"
      >
        <Globe className="h-3.5 w-3.5 text-[#8A612B]" />
        <span className="whitespace-nowrap">{copy.switchLangLabel}</span>
      </button>

      {/* Floating Gold Circular Audio Button at Top-Right (keeps archway pillars unobstructed) */}
      <button
        type="button"
        data-audio-toggle="true"
        onClick={handleToggleSound}
        aria-label={soundEnabled ? copy.soundOn : copy.soundOff}
        aria-pressed={soundEnabled}
        className="fixed top-4 right-4 z-50 flex h-[42px] w-[42px] items-center justify-center rounded-full bg-[#C49E4D] text-[#FAF5EC] shadow-[0_6px_18px_rgba(78,52,22,0.3)] transition-transform duration-150 hover:scale-105 active:scale-95"
      >
        {soundEnabled ? <Volume2 className="h-[18px] w-[18px]" /> : <VolumeX className="h-[18px] w-[18px]" />}
      </button>

      {/* Minimal Royal Palace Archway View with multi-layer parallax */}
      <main>
        <PalaceHero
          data={data}
          language={language}
          active={envelopeOpen}
          entering={palaceEntering}
          onReplay={handleReplay}
        />
      </main>

      {/* Press-and-Hold Ivory Embroidered Botanical Envelope with Portal Archway Reveal */}
      <EnvelopeHoldReveal
        visible={!envelopeOpen}
        language={language}
        onStartOpening={handleStartOpening}
        onOpened={() => setEnvelopeOpen(true)}
      />
    </div>
  );
}
