// Dev adapter. In production the server does this.

import type {
  ClientLevel,
  ContinueRunResponse,
  FeedResponse,
  InitGameResponse,
  LeaderboardResponse,
  LeaderboardScope,
  LevelRecord,
  RunOverSummary,
  StartRunResponse,
  StatsResponse,
  SubmitCarrotsResponse,
  SubscribeResponse,
} from '../../shared/api';
import { config } from '../../shared/config';
import { utcDateKey } from '../../shared/game/daily';
import { buildLevel } from '../../shared/game/level';
import { resolveLevel } from '../../shared/game/resolve';
import { applyLevelResult, newRun } from '../../shared/game/run';
import type { Cell, LevelData, LevelResult, RunState } from '../../shared/game/types';
import type { GameApi } from './GameApi';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export const getDateKey = (): string => {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const override = params.get('date');
    if (override && DATE_RE.test(override)) {
      return override;
    }
  }
  return utcDateKey();
};

const toClientLevel = (data: LevelData): ClientLevel => ({
  level: data.level,
  setIndex: data.setIndex,
  indexInSet: data.indexInSet,
  map: data.map,
  rabbits: data.rabbits,
  carrots: data.carrots,
  flashMs: data.flashMs,
  twistText: data.curveball ? data.curveball.text : null,
});

const STORAGE_PREFIX = 'rabbit-hole:highestCompleted:';

const readSavedHighest = (dateKey: string): number => {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${dateKey}`);
    if (!raw) return 0;
    const parsed = Number.parseInt(raw, 10);
    return Number.isNaN(parsed) || parsed < 0 ? 0 : parsed;
  } catch {
    return 0;
  }
};

const writeSavedHighest = (dateKey: string, value: number): void => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(`${STORAGE_PREFIX}${dateKey}`, String(value));
  } catch {
    // Ignore storage errors in restricted environments
  }
};

export const createLocalGameApi = (fixedDateKey?: string): GameApi => {
  const dateKey = fixedDateKey ?? getDateKey();
  const persistInBrowser = fixedDateKey === undefined;
  let highestCompleted = persistInBrowser ? readSavedHighest(dateKey) : 0;
  let currentRun: RunState | null = null;
  let bestLevel = highestCompleted;
  let history: LevelRecord[] = [];
  let pending: {
    level: number;
    result: LevelResult;
    timedOut: boolean;
  } | null = null;

  return {
    async init(): Promise<InitGameResponse> {
      return {
        dateKey,
        puzzleNumber: 1,
        loggedIn: true,
        username: 'local-dev',
        bestLevel,
        streak: 1,
        run: currentRun,
        subredditName: 'rabbit_hole_game1_dev',
        nextStartLevel: highestCompleted + 1,
      };
    },

    async startRun(): Promise<StartRunResponse> {
      if (currentRun && currentRun.status === 'playing') {
        const data = buildLevel(dateKey, currentRun.level);
        return { run: { ...currentRun }, level: toClientLevel(data) };
      }
      if (
        currentRun &&
        currentRun.status === 'over' &&
        config.ONE_ATTEMPT_PER_DAY
      ) {
        throw new Error('already_played');
      }
      const startLevel = Math.max(1, highestCompleted + 1);
      currentRun = newRun(startLevel);
      history = [];
      pending = null;
      const data = buildLevel(dateKey, currentRun.level);
      return { run: { ...currentRun }, level: toClientLevel(data) };
    },

    async getRunLevel(): Promise<ClientLevel> {
      if (!currentRun || currentRun.status !== 'playing') {
        throw new Error('not_in_run');
      }
      const data = buildLevel(dateKey, currentRun.level);
      return toClientLevel(data);
    },

    async submitCarrots(
      level: number,
      carrots: Cell[],
      timedOut = false
    ): Promise<SubmitCarrotsResponse> {
      if (!currentRun || currentRun.status !== 'playing') {
        throw new Error('not_in_run');
      }
      if (pending && pending.level === level) {
        return { result: pending.result };
      }
      const data = buildLevel(dateKey, level);
      const resolved = resolveLevel(data, timedOut ? [] : carrots);
      const result: LevelResult = timedOut
        ? {
            passed: false,
            finalPositions: resolved.finalPositions,
            caught: data.rabbits.map(() => false),
            missed: data.rabbits.length,
          }
        : resolved;
      pending = { level, result, timedOut };
      return { result };
    },

    async continueRun(): Promise<ContinueRunResponse> {
      if (!currentRun || !pending) {
        throw new Error('no_pending_result');
      }
      const wasTimedOut = pending.timedOut;
      const data = buildLevel(dateKey, pending.level);
      const out = applyLevelResult(currentRun, pending.result);
      if (out.outcome === 'passed') {
        highestCompleted = Math.max(highestCompleted, pending.level);
        if (persistInBrowser) {
          writeSavedHighest(dateKey, highestCompleted);
        }
      }
      history = [
        ...history,
        {
          level: pending.level,
          rabbits: data.rabbits.length,
          caught: pending.result.caught.filter(Boolean).length,
          curveballType: data.curveball ? data.curveball.type : null,
        },
      ];
      pending = null;
      currentRun = out.run;
      if (out.run.level > bestLevel) {
        bestLevel = out.run.level;
      }

      if (out.outcome === 'failed') {
        const summary: RunOverSummary = {
          levelReached: out.run.level,
          score: out.run.score,
          bestLevel,
          streak: 1,
          history: [...history],
          nextStartLevel: Math.max(1, highestCompleted + 1),
          timedOut: wasTimedOut,
        };
        return {
          run: out.run,
          outcome: out.outcome,
          next: null,
          summary,
        };
      }

      const nextData = buildLevel(dateKey, out.run.level);
      return {
        run: out.run,
        outcome: out.outcome,
        next: toClientLevel(nextData),
        summary: null,
      };
    },

    async getLeaderboard(
      scope: LeaderboardScope
    ): Promise<LeaderboardResponse> {
      return {
        scope,
        top: currentRun
          ? [
              {
                rank: 1,
                username: 'local-dev',
                levelReached: bestLevel || currentRun.level,
                score: currentRun.score,
              },
            ]
          : [],
        own: currentRun
          ? {
              rank: 1,
              username: 'local-dev',
              levelReached: bestLevel || currentRun.level,
              score: currentRun.score,
            }
          : null,
      };
    },

    async getStats(): Promise<StatsResponse> {
      return {
        dateKey,
        runs: currentRun ? 1 : 0,
        levels: history.map((rec) => ({
          level: rec.level,
          attempts: 1,
          passes: rec.caught === rec.rabbits ? 1 : 0,
          curveballType: rec.curveballType ?? undefined,
        })),
      };
    },

    async getFeed(): Promise<FeedResponse> {
      return {
        enabled: config.FEED_ENABLED,
        items:
          config.FEED_ENABLED && currentRun && currentRun.status === 'over'
            ? [
                {
                  username: 'local-dev',
                  level: currentRun.level,
                  at: Date.now(),
                },
              ]
            : [],
      };
    },

    async subscribeSubreddit(): Promise<SubscribeResponse> {
      return { subscribed: true };
    },
  };
};

export const localGameApi: GameApi = createLocalGameApi();
