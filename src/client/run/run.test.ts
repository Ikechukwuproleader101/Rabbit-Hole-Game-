import { describe, expect, it } from 'vitest';
import { config } from '../../shared/config';
import { buildLevel } from '../../shared/game/level';
import { resolveLevel } from '../../shared/game/resolve';
import { createLocalGameApi } from '../api/LocalGameApi';
import { resultHoldMsFor } from './runController';

describe('Phase 5: Run Progression & Retry Rules', () => {
  it('perfect run through levels 1 to 10 changes maps at 4, 7, 10 and shows curveballs at 3, 6, 9', async () => {
    const dateKey = '2026-11-25';
    const api = createLocalGameApi(dateKey);
    const seenMaps = new Map<number, string>();

    let { run, level: currentLevel } = await api.startRun();

    for (let lvl = 1; lvl <= 10; lvl++) {
      expect(run.level).toBe(lvl);
      seenMaps.set(lvl, JSON.stringify(currentLevel.map));

      if (lvl === 3 || lvl === 6 || lvl === 9) {
        expect(currentLevel.twistText).not.toBeNull();
      } else {
        expect(currentLevel.twistText).toBeNull();
      }

      const truth = resolveLevel(buildLevel(dateKey, lvl), []);
      const { result } = await api.submitCarrots(lvl, truth.finalPositions);
      expect(result.passed).toBe(true);

      const nextStep = await api.continueRun();
      expect(nextStep.outcome).toBe('passed');
      run = nextStep.run;
      if (nextStep.next) {
        currentLevel = nextStep.next;
      }
    }

    expect(seenMaps.get(1)).not.toBe(seenMaps.get(2));
    expect(seenMaps.get(2)).not.toBe(seenMaps.get(3));
    expect(seenMaps.get(4)).not.toBe(seenMaps.get(3));
    expect(seenMaps.get(4)).not.toBe(seenMaps.get(5));
    expect(seenMaps.get(7)).not.toBe(seenMaps.get(6));
    expect(seenMaps.get(10)).not.toBe(seenMaps.get(9));
  });

  it('any missed hole fails immediately with no forgiveness or saving', async () => {
    const dateKey = '2026-11-25';
    const api = createLocalGameApi(dateKey);
    await api.startRun();
    const full1 = buildLevel(dateKey, 1);

    const oneMiss = await api.submitCarrots(1, full1.rabbits.slice(0, full1.rabbits.length - 1));
    expect(oneMiss.result.missed).toBe(1);
    expect(oneMiss.result.passed).toBe(false);
    const ended = await api.continueRun();
    expect(ended.outcome).toBe('failed');
    expect(ended.run.status).toBe('over');
  });

  it('REVEAL_MODE controls result reveal hold durations', () => {
    expect(resultHoldMsFor(true, 'run_ending_only')).toBe(
      config.RESULT_HOLD_MS
    );
    expect(resultHoldMsFor(false, 'run_ending_only')).toBe(
      config.REVEAL_HOLD_MS
    );
    expect(resultHoldMsFor(true, 'every_level')).toBe(config.REVEAL_HOLD_MS);
  });

  it('resumes after highest completed level on fail or timeout instead of resetting to 1', async () => {
    const dateKey = '2026-11-25';
    const api = createLocalGameApi(dateKey);
    await api.startRun();

    // Complete levels 1 and 2 cleanly
    for (let lvl = 1; lvl <= 2; lvl++) {
      const truth = resolveLevel(buildLevel(dateKey, lvl), []);
      await api.submitCarrots(lvl, truth.finalPositions);
      await api.continueRun();
    }

    // Timeout on level 3 -> fails immediately, nextStartLevel = 3
    const sub3 = await api.submitCarrots(3, [], true);
    expect(sub3.result.passed).toBe(false);
    const fail3 = await api.continueRun();
    expect(fail3.outcome).toBe('failed');
    expect(fail3.summary?.timedOut).toBe(true);
    expect(fail3.summary?.nextStartLevel).toBe(3);

    // Retry loads only the failed level (level 3), not level 1
    const resumed = await api.startRun();
    expect(resumed.run.level).toBe(3);
    expect(resumed.level.level).toBe(3);
  });
});
