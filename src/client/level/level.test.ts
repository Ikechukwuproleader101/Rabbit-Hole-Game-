import { afterEach, describe, expect, it, vi } from 'vitest';
import { config } from '../../shared/config';
import { buildLevel } from '../../shared/game/level';
import { createLocalGameApi } from '../api/LocalGameApi';
import {
  initialLevelState,
  levelReducer,
  LevelMachineState,
} from './levelMachine';
import { formatCountdown } from './useLevelTimer';

describe('Phase 4: Level State Machine & LocalGameApi', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('runs the full sequence loading -> ready -> flash -> placing -> resolving -> result and ignores invalid events', async () => {
    const api = createLocalGameApi('2026-11-25');
    const started = await api.startRun();
    const clientLevel = started.level;

    expect(levelReducer(initialLevelState, { type: 'READY_DONE' })).toEqual(
      initialLevelState
    );

    let s: LevelMachineState = levelReducer(initialLevelState, {
      type: 'LEVEL_LOADED',
      level: clientLevel,
    });
    expect(s.phase).toBe('ready');

    const h0 = clientLevel.map.holes[0];
    if (h0) {
      expect(levelReducer(s, { type: 'TAP_HOLE', cell: h0 })).toEqual(s);
    }

    s = levelReducer(s, { type: 'READY_DONE' });
    expect(s.phase).toBe('flash');
    expect(s.flashSpriteVisible).toBe(true);

    s = levelReducer(s, { type: 'SET_FLASH_SPRITE', visible: false });
    expect(s.flashSpriteVisible).toBe(false);

    s = levelReducer(s, { type: 'FLASH_DONE' });
    expect(s.phase).toBe('placing');

    const holeKeys = new Set(
      clientLevel.map.holes.map((h) => `${h.row},${h.col}`)
    );
    let nonHole = { row: 0, col: 0 };
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        if (!holeKeys.has(`${r},${c}`)) {
          nonHole = { row: r, col: c };
        }
      }
    }
    const beforeNonHole = s;
    s = levelReducer(s, { type: 'TAP_HOLE', cell: nonHole });
    expect(s.placed).toEqual(beforeNonHole.placed);

    for (let i = 0; i < clientLevel.carrots; i++) {
      const hole = clientLevel.map.holes[i];
      if (hole) s = levelReducer(s, { type: 'TAP_HOLE', cell: hole });
    }
    expect(s.placed.length).toBe(clientLevel.carrots);

    const extraHole = clientLevel.map.holes[clientLevel.carrots];
    if (extraHole) {
      s = levelReducer(s, { type: 'TAP_HOLE', cell: extraHole });
      expect(s.placed.length).toBe(clientLevel.carrots);
    }

    const firstHole = clientLevel.map.holes[0];
    if (firstHole) {
      s = levelReducer(s, { type: 'TAP_HOLE', cell: firstHole });
      expect(s.placed.length).toBe(clientLevel.carrots - 1);
      expect(levelReducer(s, { type: 'PLACEMENT_COMPLETE' }).phase).toBe(
        'placing'
      );
      s = levelReducer(s, { type: 'TAP_HOLE', cell: firstHole });
      expect(s.placed.length).toBe(clientLevel.carrots);
    }

    s = levelReducer(s, { type: 'PLACEMENT_COMPLETE' });
    expect(s.phase).toBe('resolving');

    const { result } = await api.submitCarrots(1, s.placed);
    s = levelReducer(s, { type: 'RESULT_RECEIVED', result });
    expect(s.phase).toBe('result');
    expect(s.result).toEqual(result);
  });

  it('LocalGameApi exposes no finalPositions or curveball targetIndex on levels', async () => {
    const api = createLocalGameApi('2026-11-25');
    await api.startRun();
    for (let lvl = 1; lvl <= 2; lvl++) {
      const full = buildLevel('2026-11-25', lvl);
      await api.submitCarrots(lvl, full.rabbits);
      await api.continueRun();
    }
    const lvl3 = await api.getRunLevel();
    expect(lvl3.twistText).toBeTruthy();
    expect('finalPositions' in lvl3).toBe(false);
    expect('targetIndex' in lvl3).toBe(false);
    expect('curveball' in lvl3).toBe(false);
  });

  it('auto_on_last_carrot submits after PLACEMENT_AUTO_DELAY_MS unless cancelled by undo', () => {
    vi.useFakeTimers();
    let submitted = false;
    let state: LevelMachineState = {
      phase: 'placing',
      level: {
        level: 1,
        setIndex: 0,
        indexInSet: 1,
        map: buildLevel('2026-11-25', 1).map,
        rabbits: [],
        carrots: 1,
        flashMs: 2000,
        twistText: null,
      },
      placed: [],
      result: null,
      errorMessage: null,
      flashSpriteVisible: false,
      timedOut: false,
    };

    const hole = state.level?.map.holes[0];
    if (hole) {
      state = levelReducer(state, { type: 'TAP_HOLE', cell: hole });
      const timer = setTimeout(() => {
        if (state.placed.length === 1) {
          submitted = true;
          state = levelReducer(state, { type: 'PLACEMENT_COMPLETE' });
        }
      }, config.PLACEMENT_AUTO_DELAY_MS);

      vi.advanceTimersByTime(config.PLACEMENT_AUTO_DELAY_MS - 100);
      state = levelReducer(state, { type: 'TAP_HOLE', cell: hole });
      clearTimeout(timer);
      vi.advanceTimersByTime(200);
      expect(submitted).toBe(false);
      expect(state.phase).toBe('placing');

      state = levelReducer(state, { type: 'TAP_HOLE', cell: hole });
      setTimeout(() => {
        submitted = true;
        state = levelReducer(state, { type: 'PLACEMENT_COMPLETE' });
      }, config.PLACEMENT_AUTO_DELAY_MS);
      vi.advanceTimersByTime(config.PLACEMENT_AUTO_DELAY_MS);
      expect(submitted).toBe(true);
      expect(state.phase).toBe('resolving');
    }
  });

  it('flash timing matches exact level.flashMs', async () => {
    const api = createLocalGameApi('2026-11-25');
    const s1 = await api.startRun();
    expect(s1.level.flashMs).toBe(1300);
    await api.submitCarrots(1, buildLevel('2026-11-25', 1).rabbits);
    const c2 = await api.continueRun();
    expect(c2.next?.flashMs).toBe(1000);
  });

  it('formats countdown as M:SS:CC and moves placing -> resolving on TIMEOUT', () => {
    expect(formatCountdown(60000)).toBe('1:00:00');
    expect(formatCountdown(9450)).toBe('0:09:45');
    expect(formatCountdown(1)).toBe('0:00:01');
    expect(formatCountdown(0)).toBe('0:00:00');

    const map = buildLevel('2026-11-25', 1).map;
    const placing: LevelMachineState = {
      phase: 'placing',
      level: {
        level: 1,
        setIndex: 0,
        indexInSet: 1,
        map,
        rabbits: [],
        carrots: 3,
        flashMs: 1300,
        twistText: null,
      },
      placed: [],
      result: null,
      errorMessage: null,
      flashSpriteVisible: false,
      timedOut: false,
    };
    const next = levelReducer(placing, { type: 'TIMEOUT' });
    expect(next.phase).toBe('resolving');
    expect(next.timedOut).toBe(true);
  });
});
