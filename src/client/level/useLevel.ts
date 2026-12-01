import { useCallback, useEffect, useReducer, useRef } from 'react';
import { config, PlacementCompleteMode } from '../../shared/config';
import { Cell, LevelResult } from '../../shared/game/types';
import { ClientLevel, GameApi } from '../api/GameApi';
import { playLose, playMatch } from '../sound';
import { initialLevelState, levelReducer } from './levelMachine';
import { LevelTiming, useLevelTimer } from './useLevelTimer';

type UseLevelArgs = {
  api: GameApi;
  levelNumber: number;
  initialLevel?: ClientLevel | null | undefined;
  reloadKey: number;
  placementMode: PlacementCompleteMode;
  paused?: boolean | undefined;
  resultHoldMs?: number | undefined;
  onResultReady?:
    | ((
        level: ClientLevel,
        result: LevelResult,
        timing: LevelTiming
      ) => void)
    | undefined;
  onResultDone?:
    | ((
        level: ClientLevel,
        result: LevelResult,
        timing: LevelTiming
      ) => void)
    | undefined;
};

export const useLevel = ({
  api,
  levelNumber,
  initialLevel = null,
  reloadKey,
  placementMode,
  paused = false,
  resultHoldMs = config.RESULT_HOLD_MS,
  onResultReady,
  onResultDone,
}: UseLevelArgs) => {
  const [state, dispatch] = useReducer(levelReducer, initialLevelState);
  const requestIdRef = useRef<number>(0);
  const timingRef = useRef<LevelTiming>({
    timeLeftMs: config.LEVEL_TIMER_MS,
    timeTakenMs: 0,
    timedOut: false,
  });

  const handleTimerExpire = useCallback(() => {
    dispatch({ type: 'TIMEOUT' });
  }, []);

  const timer = useLevelTimer({
    durationMs: config.LEVEL_TIMER_MS,
    active: state.phase === 'placing' && !paused && !state.errorMessage,
    resetKey: `${levelNumber}:${reloadKey}`,
    onExpire: handleTimerExpire,
  });

  useEffect(() => {
    timingRef.current = {
      timeLeftMs: timer.remainingMs,
      timeTakenMs: timer.elapsedMs,
      timedOut: state.timedOut,
    };
  }, [timer.remainingMs, timer.elapsedMs, state.timedOut]);

  // 1. Load level whenever levelNumber, reloadKey, or initialLevel changes
  useEffect(() => {
    const reqId = ++requestIdRef.current;
    dispatch({ type: 'RESET' });

    if (initialLevel && initialLevel.level === levelNumber) {
      dispatch({ type: 'LEVEL_LOADED', level: initialLevel });
      return undefined;
    }

    let cancelled = false;
    void api
      .getRunLevel()
      .then((lvl) => {
        if (!cancelled && requestIdRef.current === reqId) {
          dispatch({ type: 'LEVEL_LOADED', level: lvl });
        }
      })
      .catch(() => {
        if (!cancelled && requestIdRef.current === reqId) {
          dispatch({
            type: 'LOAD_ERROR',
            message: 'Something went wrong. Tap to retry.',
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [api, levelNumber, initialLevel, reloadKey]);

  // 2. Single state-owned timer per phase
  useEffect(() => {
    if (state.phase === 'ready') {
      const timerId = setTimeout(() => {
        dispatch({ type: 'READY_DONE' });
      }, config.LEVEL_TEXT_MS);
      return () => clearTimeout(timerId);
    }

    if (state.phase === 'flash' && state.level) {
      const total = state.level.flashMs;
      // Sequence: 1. Appear (0..fadeStart), 2. Show faded (fadeStart..total), 3. Disappear (FLASH_DONE)
      const fadeStart = Math.max(200, Math.floor(total * 0.7));

      const tFadeOut = setTimeout(() => {
        dispatch({ type: 'SET_FLASH_SPRITE', visible: false });
      }, fadeStart);

      const timerId = setTimeout(() => {
        dispatch({ type: 'FLASH_DONE' });
      }, total);

      return () => {
        clearTimeout(tFadeOut);
        clearTimeout(timerId);
      };
    }

    if (
      state.phase === 'placing' &&
      state.level &&
      placementMode === 'auto_on_last_carrot' &&
      state.placed.length === state.level.carrots
    ) {
      const timerId = setTimeout(() => {
        dispatch({ type: 'PLACEMENT_COMPLETE' });
      }, config.PLACEMENT_AUTO_DELAY_MS);
      return () => clearTimeout(timerId);
    }

    if (state.phase === 'result' && state.level && state.result) {
      const lvl = state.level;
      const res = state.result;
      const timing = timingRef.current;
      const timerId = setTimeout(() => {
        dispatch({ type: 'RESULT_DONE' });
        onResultDone?.(lvl, res, timing);
      }, resultHoldMs);
      return () => clearTimeout(timerId);
    }

    return undefined;
  }, [
    state.phase,
    state.level,
    state.placed.length,
    state.result,
    placementMode,
    resultHoldMs,
    onResultDone,
  ]);

  // 3. Submit carrots when entering resolving state and play win/miss sound immediately
  useEffect(() => {
    if (state.phase !== 'resolving' || !state.level) return;

    const reqId = requestIdRef.current;
    const currentLevel = state.level;
    let cancelled = false;

    void api
      .submitCarrots(currentLevel.level, state.placed, state.timedOut)
      .then(({ result }) => {
        if (!cancelled && requestIdRef.current === reqId) {
          if (result.passed) {
            playMatch();
          } else {
            playLose();
          }
          dispatch({ type: 'RESULT_RECEIVED', result });
          onResultReady?.(currentLevel, result, timingRef.current);
        }
      })
      .catch(() => {
        if (!cancelled && requestIdRef.current === reqId) {
          dispatch({
            type: 'LOAD_ERROR',
            message: 'Something went wrong. Tap to retry.',
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [api, state.phase, state.level, state.placed, state.timedOut, onResultReady]);

  const tapHole = useCallback((cell: Cell) => {
    dispatch({ type: 'TAP_HOLE', cell });
  }, []);

  const confirmPlacement = useCallback(() => {
    if (placementMode === 'twist_button_confirms') {
      dispatch({ type: 'PLACEMENT_COMPLETE' });
    }
  }, [placementMode]);

  return {
    state,
    timer,
    errorMessage: state.errorMessage,
    tapHole,
    confirmPlacement,
  };
};
