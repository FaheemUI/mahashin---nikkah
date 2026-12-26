import { ART_ASSETS } from '../data/invitation';

const TARGET_VOLUME = 0.85;
const FADE_DURATION_MS = 900;
const FADE_STEP_MS = 45;

/**
 * Looping HTML5 audio player for the wedding song MP3 with gentle fade-in
 * and safe autoplay-rejection handling for desktop and mobile browsers.
 */
class WeddingSongPlayer {
  private audio: HTMLAudioElement | null = null;
  private fadeTimer: number | null = null;
  private playToken = 0;

  private ensureAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (!this.audio) {
      const audio = new Audio(ART_ASSETS.weddingSong);
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = 0;
      this.audio = audio;
    }
    return this.audio;
  }

  private clearFade() {
    if (this.fadeTimer !== null) {
      window.clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
  }

  private fadeIn(audio: HTMLAudioElement) {
    this.clearFade();
    const steps = Math.max(1, Math.round(FADE_DURATION_MS / FADE_STEP_MS));
    const startVol = Math.min(audio.volume, TARGET_VOLUME);
    let step = 0;

    if (startVol >= TARGET_VOLUME) {
      audio.volume = TARGET_VOLUME;
      return;
    }

    this.fadeTimer = window.setInterval(() => {
      step += 1;
      const progress = Math.min(1, step / steps);
      audio.volume = startVol + (TARGET_VOLUME - startVol) * progress;
      if (progress >= 1) {
        this.clearFade();
      }
    }, FADE_STEP_MS);
  }

  async start(): Promise<boolean> {
    const audio = this.ensureAudio();
    if (!audio) return false;
    const token = ++this.playToken;

    if (!audio.paused && !audio.ended) {
      this.fadeIn(audio);
      return true;
    }

    try {
      audio.volume = Math.min(audio.volume, 0.05);
      await audio.play();
      if (token !== this.playToken) {
        audio.pause();
        audio.volume = 0;
        return false;
      }
      this.fadeIn(audio);
      return true;
    } catch {
      if (token === this.playToken) {
        this.clearFade();
      }
      return false;
    }
  }

  stop() {
    this.playToken += 1;
    this.clearFade();
    if (!this.audio) return;
    this.audio.pause();
    this.audio.volume = 0;
  }

  isPlaying(): boolean {
    return Boolean(this.audio && !this.audio.paused && !this.audio.ended);
  }
}

export const melodyPlayer = new WeddingSongPlayer();
