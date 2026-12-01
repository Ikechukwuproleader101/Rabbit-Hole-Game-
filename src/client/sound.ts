import { assets } from './assets';

type AudioOptions = {
  loop?: boolean;
  volume?: number;
};

let preloaded = false;

// Web Audio API primary engine (survives async callbacks once unlocked by any user gesture)
let audioCtx: AudioContext | null = null;
const decodedBuffers = new Map<string, AudioBuffer>();
const decodingPromises = new Map<string, Promise<AudioBuffer | null>>();
let themeBufferSource: AudioBufferSourceNode | null = null;
let themeGainNode: GainNode | null = null;
let themeWanted = false;
const activeSfxSources = new Map<string, AudioBufferSourceNode>();

// HTMLAudioElement fallback when Web Audio API or fetch decoding is unavailable
let themeHtmlAudio: HTMLAudioElement | null = null;
let themeHtmlStartPending = false;
let holeTapHtmlAudio: HTMLAudioElement | null = null;
let matchHtmlAudio: HTMLAudioElement | null = null;
let loseHtmlAudio: HTMLAudioElement | null = null;

const getAudioContext = (): AudioContext | null => {
  if (audioCtx) return audioCtx;
  if (typeof window === 'undefined' || typeof window.AudioContext !== 'function') {
    return null;
  }
  try {
    audioCtx = new window.AudioContext();
    return audioCtx;
  } catch {
    return null;
  }
};

const fetchAndDecode = (src: string, ctx: AudioContext): Promise<AudioBuffer | null> => {
  const cached = decodedBuffers.get(src);
  if (cached) return Promise.resolve(cached);

  const existing = decodingPromises.get(src);
  if (existing) return existing;

  if (typeof fetch !== 'function') {
    return Promise.resolve(null);
  }

  const promise = fetch(src)
    .then((res) => {
      if (!res.ok) return null;
      return res.arrayBuffer();
    })
    .then((buf) => {
      if (!buf) return null;
      return ctx.decodeAudioData(buf);
    })
    .then((decoded) => {
      if (decoded) {
        decodedBuffers.set(src, decoded);
      }
      return decoded;
    })
    .catch(() => null);

  decodingPromises.set(src, promise);
  return promise;
};

const startBufferTheme = (ctx: AudioContext, buffer: AudioBuffer): void => {
  if (themeBufferSource || !themeWanted) return;
  try {
    if (!themeGainNode) {
      themeGainNode = ctx.createGain();
      themeGainNode.gain.value = 0.32;
      themeGainNode.connect(ctx.destination);
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.connect(themeGainNode);
    source.onended = () => {
      if (themeBufferSource === source) {
        themeBufferSource = null;
      }
    };
    themeBufferSource = source;
    source.start(0);
  } catch {
    themeBufferSource = null;
  }
};

const createHtmlAudio = (
  src: string,
  options?: AudioOptions
): HTMLAudioElement | null => {
  if (typeof Audio === 'undefined') return null;
  try {
    const audio = new Audio(src);
    audio.preload = 'auto';
    if (options?.loop !== undefined) {
      audio.loop = options.loop;
    }
    if (options?.volume !== undefined) {
      audio.volume = options.volume;
    }
    if (typeof audio.load === 'function') {
      audio.load();
    }
    return audio;
  } catch {
    return null;
  }
};

const ensureThemeHtmlAudio = (): HTMLAudioElement | null => {
  if (!themeHtmlAudio) {
    themeHtmlAudio = createHtmlAudio(assets.musicBg, {
      loop: true,
      volume: 0.32,
    });
  }
  return themeHtmlAudio;
};

const ensureHoleTapHtmlAudio = (): HTMLAudioElement | null => {
  if (!holeTapHtmlAudio) {
    holeTapHtmlAudio = createHtmlAudio(assets.soundHoleTap);
  }
  return holeTapHtmlAudio;
};

const ensureMatchHtmlAudio = (): HTMLAudioElement | null => {
  if (!matchHtmlAudio) {
    matchHtmlAudio = createHtmlAudio(assets.soundWin);
  }
  return matchHtmlAudio;
};

const ensureLoseHtmlAudio = (): HTMLAudioElement | null => {
  if (!loseHtmlAudio) {
    loseHtmlAudio = createHtmlAudio(assets.soundLose);
  }
  return loseHtmlAudio;
};

const playHtmlSfx = (audio: HTMLAudioElement | null): void => {
  if (!audio) return;
  try {
    audio.pause();
    audio.currentTime = 0;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      void playPromise.catch(() => {
        // Ignore browser autoplay restrictions or interrupted playback
      });
    }
  } catch {
    // Ignore audio errors in restricted environments
  }
};

const playSfxBySrc = (
  src: string,
  getFallbackHtml: () => HTMLAudioElement | null
): void => {
  const ctx = getAudioContext();
  if (ctx) {
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {
        // Ignore autoplay restrictions
      });
    }
    const buf = decodedBuffers.get(src);
    if (buf) {
      try {
        const prev = activeSfxSources.get(src);
        if (prev) {
          try {
            prev.stop();
            prev.disconnect();
          } catch {
            // Ignore already-stopped source
          }
          activeSfxSources.delete(src);
        }
        const source = ctx.createBufferSource();
        source.buffer = buf;
        source.connect(ctx.destination);
        source.onended = () => {
          if (activeSfxSources.get(src) === source) {
            activeSfxSources.delete(src);
          }
        };
        activeSfxSources.set(src, source);
        source.start(0);
        return;
      } catch {
        // Fall through to HTMLAudioElement fallback
      }
    } else {
      void fetchAndDecode(src, ctx);
    }
  }

  playHtmlSfx(getFallbackHtml());
};

export const preloadAudio = (): void => {
  if (preloaded) return;
  preloaded = true;

  const ctx = getAudioContext();
  if (ctx) {
    for (const src of [
      assets.musicBg,
      assets.soundHoleTap,
      assets.soundWin,
      assets.soundLose,
    ]) {
      void fetchAndDecode(src, ctx);
    }
  }

  if (typeof Audio !== 'undefined') {
    ensureThemeHtmlAudio();
    ensureHoleTapHtmlAudio();
    ensureMatchHtmlAudio();
    ensureLoseHtmlAudio();
  }
};

export const isThemePlaying = (): boolean => {
  if (themeBufferSource && audioCtx?.state === 'running') {
    return true;
  }
  return Boolean(themeHtmlAudio && !themeHtmlAudio.paused);
};

export const startTheme = (): void => {
  preloadAudio();
  themeWanted = true;

  const ctx = getAudioContext();
  if (ctx) {
    const startWhenReady = () => {
      if (!themeWanted || themeBufferSource) return;
      const cached = decodedBuffers.get(assets.musicBg);
      if (cached) {
        if (ctx.state === 'running') {
          startBufferTheme(ctx, cached);
        }
        return;
      }
      void fetchAndDecode(assets.musicBg, ctx).then((decoded) => {
        if (decoded && themeWanted && ctx.state === 'running') {
          startBufferTheme(ctx, decoded);
        }
      });
    };

    if (ctx.state === 'suspended') {
      void ctx
        .resume()
        .then(() => {
          startWhenReady();
        })
        .catch(() => {
          // Will retry on next user gesture
        });
    } else {
      startWhenReady();
    }
    return;
  }

  const audio = ensureThemeHtmlAudio();
  if (!audio) return;
  if (!audio.paused || themeHtmlStartPending) return;

  themeHtmlStartPending = true;
  try {
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      void playPromise
        .catch(() => {
          // Fail quietly when blocked by browser autoplay rules; next user gesture retries cleanly
        })
        .finally(() => {
          themeHtmlStartPending = false;
        });
    } else {
      themeHtmlStartPending = false;
    }
  } catch {
    themeHtmlStartPending = false;
  }
};

export const stopTheme = (): void => {
  themeWanted = false;
  themeHtmlStartPending = false;

  if (themeBufferSource) {
    try {
      themeBufferSource.stop();
      themeBufferSource.disconnect();
    } catch {
      // Ignore already-stopped source
    }
    themeBufferSource = null;
  }

  if (!themeHtmlAudio) return;
  try {
    themeHtmlAudio.pause();
    themeHtmlAudio.currentTime = 0;
  } catch {
    // Ignore audio errors in restricted environments
  }
};

export const playHoleTapSound = (): void => {
  playSfxBySrc(assets.soundHoleTap, ensureHoleTapHtmlAudio);
};

export const playMatch = (): void => {
  playSfxBySrc(assets.soundWin, ensureMatchHtmlAudio);
};

export const playLose = (): void => {
  playSfxBySrc(assets.soundLose, ensureLoseHtmlAudio);
};

export const resetAudioForTesting = (): void => {
  stopTheme();
  preloaded = false;
  audioCtx = null;
  decodedBuffers.clear();
  decodingPromises.clear();
  themeGainNode = null;
  activeSfxSources.clear();
  themeHtmlAudio = null;
  themeHtmlStartPending = false;
  holeTapHtmlAudio = null;
  matchHtmlAudio = null;
  loseHtmlAudio = null;
};
