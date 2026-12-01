import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  InitGameResponse,
  RunOverSummary,
  RunSummary,
} from '../../shared/api';
import { config } from '../../shared/config';
import { LevelResult } from '../../shared/game/types';
import { ClientLevel, GameApi } from '../api/GameApi';
import { ApiClientError } from '../api/ServerGameApi';
import type { LevelTiming } from '../level/useLevelTimer';
import { resultHoldMsFor } from './runController';

export const useRun = (api: GameApi | null) => {
  const [initInfo, setInitInfo] = useState<InitGameResponse | null>(null);
  const [run, setRun] = useState<RunSummary | null>(null);
  const [activeLevel, setActiveLevel] = useState<ClientLevel | null>(null);
  const [summary, setSummary] = useState<RunOverSummary | null>(null);
  const [bestLevel, setBestLevel] = useState<number>(0);
  const [reloadKey, setReloadKey] = useState<number>(0);
  const [resultHoldMs, setResultHoldMs] = useState<number>(
    config.RESULT_HOLD_MS
  );
  const [lastTiming, setLastTiming] = useState<LevelTiming | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearRunTimers = useCallback(() => {
    for (const t of timersRef.current) {
      clearTimeout(t);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => clearRunTimers, [clearRunTimers]);

  const startNewRun = useCallback(async () => {
    if (!api) return;
    clearRunTimers();
    setErrorMessage(null);
    setSummary(null);
    setLastTiming(null);
    setResultHoldMs(config.RESULT_HOLD_MS);

    try {
      const res = await api.startRun();
      setRun(res.run);
      setActiveLevel(res.level);
      setBestLevel((prev) => Math.max(prev, res.run.level));
      setReloadKey((k) => k + 1);
    } catch (err) {
      if (err instanceof ApiClientError && err.code === 'already_played') {
        if (err.summary) {
          setSummary(err.summary);
          setBestLevel(err.summary.bestLevel);
          setRun({
            level: err.summary.levelReached,
            score: err.summary.score,
            status: 'over',
          });
        }
        return;
      }
      setErrorMessage('Something went wrong. Tap to retry.');
    }
  }, [api, clearRunTimers]);

  useEffect(() => {
    if (!api) return;
    let cancelled = false;
    void (async () => {
      try {
        const info = await api.init();
        if (cancelled) return;
        setInitInfo(info);
        setBestLevel(info.bestLevel);
        const res = await api.startRun();
        if (cancelled) return;
        setRun(res.run);
        setActiveLevel(res.level);
        setBestLevel((prev) => Math.max(prev, res.run.level));
        setReloadKey((k) => k + 1);
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiClientError && err.code === 'already_played') {
          if (err.summary) {
            setSummary(err.summary);
            setBestLevel(err.summary.bestLevel);
            setRun({
              level: err.summary.levelReached,
              score: err.summary.score,
              status: 'over',
            });
          }
          return;
        }
        setErrorMessage('Something went wrong. Tap to retry.');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [api]);

  const onResultReady = useCallback(
    (_level: ClientLevel, result: LevelResult, timing?: LevelTiming) => {
      if (timing) {
        setLastTiming(timing);
      }
      setResultHoldMs(resultHoldMsFor(result.passed));
    },
    []
  );

  const commitServerContinue = useCallback(async () => {
    if (!api) return;
    try {
      const res = await api.continueRun();
      setRun(res.run);
      setBestLevel((prev) => Math.max(prev, res.run.level));

      if (res.outcome === 'failed') {
        setSummary(res.summary);
        return;
      }

      setActiveLevel(res.next);
      setReloadKey((k) => k + 1);
    } catch {
      setErrorMessage('Something went wrong. Tap to retry.');
    }
  }, [api]);

  const onResultDone = useCallback(
    (_level: ClientLevel, _result: LevelResult, timing?: LevelTiming) => {
      if (timing) {
        setLastTiming(timing);
      }
      void commitServerContinue();
    },
    [commitServerContinue]
  );

  return {
    initInfo,
    run,
    activeLevel,
    summary,
    bestLevel,
    reloadKey,
    resultHoldMs,
    lastTiming,
    errorMessage,
    startNewRun,
    onResultReady,
    onResultDone,
  };
};
