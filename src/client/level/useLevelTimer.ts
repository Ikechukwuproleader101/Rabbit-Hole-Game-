import { useEffect, useRef, useState } from 'react';

export type LevelTiming = {
  timeLeftMs: number;
  timeTakenMs: number;
  timedOut: boolean;
};

export const formatCountdown = (ms: number): string => {
  const clamped = Math.max(0, ms);
  const totalCs = Math.ceil(clamped / 10);
  const minutes = Math.floor(totalCs / 6000);
  const seconds = Math.floor((totalCs % 6000) / 100);
  const centiseconds = totalCs % 100;
  return `${minutes}:${String(seconds).padStart(2, '0')}:${String(centiseconds).padStart(2, '0')}`;
};

type UseLevelTimerArgs = {
  durationMs: number;
  active: boolean;
  resetKey: string;
  onExpire: () => void;
};

export const useLevelTimer = ({
  durationMs,
  active,
  resetKey,
  onExpire,
}: UseLevelTimerArgs) => {
  const [timerState, setTimerState] = useState<{
    key: string;
    remainingMs: number;
  }>(() => ({
    key: resetKey,
    remainingMs: durationMs,
  }));

  const activeKeyRef = useRef<string>(resetKey);
  const remainingRef = useRef<number>(durationMs);
  const lastTimestampRef = useRef<number>(0);
  const expiredRef = useRef<boolean>(false);
  const onExpireRef = useRef<() => void>(onExpire);

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    if (activeKeyRef.current !== resetKey) {
      activeKeyRef.current = resetKey;
      remainingRef.current = durationMs;
      expiredRef.current = false;
    }
  }, [durationMs, resetKey]);

  useEffect(() => {
    if (activeKeyRef.current !== resetKey) {
      activeKeyRef.current = resetKey;
      remainingRef.current = durationMs;
      expiredRef.current = false;
    }

    if (!active || expiredRef.current || remainingRef.current <= 0) {
      return undefined;
    }

    let rafId = 0;
    lastTimestampRef.current = performance.now();

    const tick = (now: number) => {
      const delta = Math.max(0, now - lastTimestampRef.current);
      lastTimestampRef.current = now;
      const next = Math.max(0, remainingRef.current - delta);
      remainingRef.current = next;
      setTimerState({ key: resetKey, remainingMs: next });

      if (next <= 0) {
        if (!expiredRef.current) {
          expiredRef.current = true;
          onExpireRef.current();
        }
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [active, durationMs, resetKey]);

  const remainingMs =
    timerState.key === resetKey ? timerState.remainingMs : durationMs;

  return {
    remainingMs,
    elapsedMs: Math.max(0, durationMs - remainingMs),
    formatted: formatCountdown(remainingMs),
    isUrgent: remainingMs > 0 && remainingMs <= 10000,
  };
};
