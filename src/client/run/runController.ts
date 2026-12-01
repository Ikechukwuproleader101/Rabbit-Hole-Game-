import { config, RevealMode } from '../../shared/config';
import { applyLevelResult, ApplyLevelOutput } from '../../shared/game/run';
import { LevelResult, RunState } from '../../shared/game/types';

export const resultHoldMsFor = (
  passed: boolean,
  mode: RevealMode = config.REVEAL_MODE
): number => {
  if (mode === 'every_level') {
    return config.REVEAL_HOLD_MS;
  }
  return passed ? config.RESULT_HOLD_MS : config.REVEAL_HOLD_MS;
};

export const resolveRunStep = (
  run: RunState,
  result: LevelResult
): ApplyLevelOutput => {
  return applyLevelResult(run, result);
};
