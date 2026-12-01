import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { assets } from './assets';
import {
  isThemePlaying,
  playHoleTapSound,
  playLose,
  playMatch,
  preloadAudio,
  resetAudioForTesting,
  startTheme,
  stopTheme,
} from './sound';

type CreatedAudio = {
  src: string;
  preload: string;
  loop: boolean;
  volume: number;
  currentTime: number;
  paused: boolean;
  loadCalls: number;
  playCalls: number;
  pauseCalls: number;
};

const created: CreatedAudio[] = [];
let rejectNextPlay = false;

class FakeAudio {
  src: string;
  preload = '';
  loop = false;
  volume = 1;
  currentTime = 0;
  paused = true;
  loadCalls = 0;
  playCalls = 0;
  pauseCalls = 0;

  constructor(src: string) {
    this.src = src;
    created.push(this);
  }

  load(): void {
    this.loadCalls += 1;
  }

  play(): Promise<void> {
    this.playCalls += 1;
    if (rejectNextPlay) {
      rejectNextPlay = false;
      this.paused = true;
      return Promise.reject(new Error('NotAllowedError'));
    }
    this.paused = false;
    return Promise.resolve();
  }

  pause(): void {
    this.pauseCalls += 1;
    this.paused = true;
  }
}

describe('sound module', () => {
  beforeEach(() => {
    created.length = 0;
    rejectNextPlay = false;
    resetAudioForTesting();
    vi.stubGlobal('Audio', FakeAudio);
  });

  afterEach(() => {
    resetAudioForTesting();
    vi.unstubAllGlobals();
  });

  it('preloads all four audio assets once up front', () => {
    preloadAudio();
    preloadAudio();

    expect(created).toHaveLength(4);
    expect(created.map((a) => a.src)).toEqual([
      assets.musicBg,
      assets.soundHoleTap,
      assets.soundWin,
      assets.soundLose,
    ]);
    for (const audio of created) {
      expect(audio.preload).toBe('auto');
      expect(audio.loadCalls).toBe(1);
    }
  });

  it('keeps theme as a single looping instance across repeated starts and stops', async () => {
    preloadAudio();
    const theme = created.find((a) => a.src === assets.musicBg);
    expect(theme).toBeDefined();
    expect(theme?.loop).toBe(true);
    expect(theme?.volume).toBe(0.32);

    startTheme();
    startTheme();
    await Promise.resolve();

    expect(theme?.playCalls).toBe(1);
    expect(isThemePlaying()).toBe(true);
    expect(created.filter((a) => a.src === assets.musicBg)).toHaveLength(1);

    stopTheme();
    expect(theme?.pauseCalls).toBe(1);
    expect(theme?.currentTime).toBe(0);
    expect(isThemePlaying()).toBe(false);

    startTheme();
    await Promise.resolve();
    expect(theme?.playCalls).toBe(2);
    expect(isThemePlaying()).toBe(true);
  });

  it('fails quietly when browser autoplay blocks playback and recovers on retry', async () => {
    preloadAudio();
    const theme = created.find((a) => a.src === assets.musicBg);
    rejectNextPlay = true;

    expect(() => startTheme()).not.toThrow();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(isThemePlaying()).toBe(false);

    startTheme();
    await Promise.resolve();
    expect(theme?.playCalls).toBe(2);
    expect(isThemePlaying()).toBe(true);
  });

  it('pauses and resets currentTime to 0 before restarting tap, win, and lose sounds', () => {
    preloadAudio();
    const match = created.find((a) => a.src === assets.soundWin);
    const lose = created.find((a) => a.src === assets.soundLose);
    const tap = created.find((a) => a.src === assets.soundHoleTap);
    expect(match).toBeDefined();
    expect(lose).toBeDefined();
    expect(tap).toBeDefined();

    if (match) match.currentTime = 1.4;
    playMatch();
    expect(match?.pauseCalls).toBe(1);
    expect(match?.currentTime).toBe(0);
    expect(match?.playCalls).toBe(1);

    if (lose) lose.currentTime = 0.7;
    playLose();
    expect(lose?.pauseCalls).toBe(1);
    expect(lose?.currentTime).toBe(0);
    expect(lose?.playCalls).toBe(1);

    if (tap) tap.currentTime = 0.2;
    playHoleTapSound();
    expect(tap?.pauseCalls).toBe(1);
    expect(tap?.currentTime).toBe(0);
    expect(tap?.playCalls).toBe(1);
  });

  it('uses Web Audio API buffers and restarts playing SFX cleanly when AudioContext is available', async () => {
    let resumeCalls = 0;
    let startedSources = 0;
    let stoppedSources = 0;
    let decodedCount = 0;

    class FakeAudioContext {
      state: AudioContextState = 'suspended';
      destination = {};
      async resume(): Promise<void> {
        resumeCalls += 1;
        this.state = 'running';
      }
      async decodeAudioData(): Promise<{ duration: number }> {
        decodedCount += 1;
        return { duration: 1 };
      }
      createGain() {
        return {
          gain: { value: 1 },
          connect: () => undefined,
        };
      }
      createBufferSource() {
        return {
          buffer: null,
          loop: false,
          onended: null,
          connect: () => undefined,
          start: () => {
            startedSources += 1;
          },
          stop: () => {
            stoppedSources += 1;
          },
          disconnect: () => undefined,
        };
      }
    }

    vi.stubGlobal('window', { AudioContext: FakeAudioContext });
    vi.stubGlobal('fetch', async () => ({
      ok: true,
      arrayBuffer: async () => new ArrayBuffer(8),
    }));

    preloadAudio();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(decodedCount).toBe(4);

    startTheme();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(resumeCalls).toBe(1);
    expect(isThemePlaying()).toBe(true);

    playMatch();
    playMatch();
    expect(stoppedSources).toBe(1);
    expect(startedSources).toBeGreaterThanOrEqual(3);
  });
});
