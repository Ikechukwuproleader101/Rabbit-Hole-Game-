import { config } from '../config';
import { LevelResult, RunState } from './types';

export type LevelOutcome = 'passed' | 'failed';

export type ApplyLevelOutput = {
  run: RunState;
  outcome: LevelOutcome;
};

export const newRun = (startLevel = 1): RunState => ({
  level: Math.max(1, startLevel),
  score: 0,
  status: 'playing',
});

export const applyLevelResult = (
  run: RunState,
  result: LevelResult
): ApplyLevelOutput => {
  const caughtCount = result.caught.filter(Boolean).length;
  const nextScore = run.score + caughtCount * config.SCORE_PER_CAUGHT_RABBIT;

  if (result.passed) {
    return {
      run: {
        level: run.level + 1,
        score: nextScore,
        status: 'playing',
      },
      outcome: 'passed',
    };
  }

  return {
    run: {
      level: run.level,
      score: nextScore,
      status: 'over',
    },
    outcome: 'failed',
  };
};
