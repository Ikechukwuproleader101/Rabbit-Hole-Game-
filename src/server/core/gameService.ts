import {
  ApiErrorResponse,
  ClientLevel,
  ContinueRunResponse,
  FeedItem,
  FeedResponse,
  InitGameResponse,
  LeaderboardEntry,
  LeaderboardResponse,
  LeaderboardScope,
  LevelRecord,
  LevelStatsEntry,
  RunOverSummary,
  RunSummary,
  StartRunResponse,
  StatsResponse,
  SubmitCarrotsResponse,
} from '../../shared/api';
import { config } from '../../shared/config';
import {
  previousDateKey,
  puzzleNumber,
  utcDateKey,
} from '../../shared/game/daily';
import { cellKey } from '../../shared/game/grid';
import { buildLevel } from '../../shared/game/level';
import { decodeRankValue, rankValue } from '../../shared/game/ranking';
import { resolveLevel } from '../../shared/game/resolve';
import { applyLevelResult, newRun } from '../../shared/game/run';
import { Cell, LevelData, LevelResult } from '../../shared/game/types';
import {
  APP_META_KEY,
  bestKey,
  FEED_KEY,
  LB_ALL_KEY,
  lbDayKey,
  NAMES_KEY,
  runKey,
  statsKey,
  streakKey,
  TTL_14_DAYS_SEC,
} from '../keys';
import { Store } from '../store';

export type ServerIdentity = {
  userId?: string | undefined;
  username?: string | undefined;
};

type PendingResult = {
  level: number;
  result: LevelResult;
  timedOut?: boolean | undefined;
};

type ServiceOutcome<T> =
  | { ok: true; data: T }
  | { ok: false; status: number; error: ApiErrorResponse };

export const toClientLevel = (data: LevelData): ClientLevel => ({
  level: data.level,
  setIndex: data.setIndex,
  indexInSet: data.indexInSet,
  map: data.map,
  rabbits: data.rabbits,
  carrots: data.carrots,
  flashMs: data.flashMs,
  twistText: data.curveball ? data.curveball.text : null,
});

const parseIntSafe = (val: string | undefined, fallback = 0): number => {
  if (!val) return fallback;
  const n = Number.parseInt(val, 10);
  return Number.isNaN(n) ? fallback : n;
};

const parseHistory = (raw: string | undefined): LevelRecord[] => {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is LevelRecord =>
        typeof item === 'object' && item !== null && 'level' in item
    );
  } catch {
    return [];
  }
};

const parsePending = (raw: string | undefined): PendingResult | null => {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      'level' in parsed &&
      'result' in parsed
    ) {
      return parsed as PendingResult;
    }
    return null;
  } catch {
    return null;
  }
};

const parseRunSummary = (hash: Record<string, string>): RunSummary | null => {
  if (!hash.level || !hash.status) return null;
  return {
    level: parseIntSafe(hash.level, 1),
    score: parseIntSafe(hash.score, 0),
    status: hash.status === 'over' ? 'over' : 'playing',
  };
};

const activeStreakCount = (
  streakHash: Record<string, string>,
  todayKey: string
): number => {
  const count = parseIntSafe(streakHash.count, 0);
  const lastDate = streakHash.lastDate;
  if (!lastDate) return 0;
  if (lastDate === todayKey || lastDate === previousDateKey(todayKey)) {
    return count;
  }
  return 0;
};

const updateStreakOnSubmit = async (
  store: Store,
  userId: string,
  dateKey: string
): Promise<number> => {
  const key = streakKey(userId);
  const hash = await store.hGetAll(key);
  const lastDate = hash.lastDate;
  const currentCount = parseIntSafe(hash.count, 0);

  if (lastDate === dateKey) {
    return currentCount;
  }

  const nextCount =
    lastDate === previousDateKey(dateKey) ? currentCount + 1 : 1;

  await store.hSet(key, {
    count: String(nextCount),
    lastDate: dateKey,
  });
  return nextCount;
};

export const finalizeRun = async (
  store: Store,
  dateKey: string,
  userId: string,
  username: string,
  nowMs: number = Date.now()
): Promise<RunOverSummary> => {
  const rKey = runKey(dateKey, userId);
  const hash = await store.hGetAll(rKey);
  const levelReached = parseIntSafe(hash.level, 1);
  const score = parseIntSafe(hash.score, 0);
  const history = parseHistory(hash.history);

  const bestHash = await store.hGetAll(bestKey(userId));
  let bestLevel = parseIntSafe(bestHash.bestLevel, 0);
  const bestScore = parseIntSafe(bestHash.bestScore, 0);

  const streakHash = await store.hGetAll(streakKey(userId));
  const streak = activeStreakCount(streakHash, dateKey);
  const highestCompleted = parseIntSafe(hash.highestCompleted, 0);
  const nextStartLevel = Math.max(1, highestCompleted + 1);
  const timedOut = hash.timedOut === '1';

  if (hash.finalized === '1') {
    return {
      levelReached,
      score,
      bestLevel: Math.max(bestLevel, levelReached),
      streak,
      history,
      nextStartLevel,
      timedOut,
    };
  }

  await store.hSet(rKey, {
    status: 'over',
    finalized: '1',
    servedLevel: '',
    updatedAt: String(nowMs),
  });
  await store.expire(rKey, TTL_14_DAYS_SEC);

  const newRank = rankValue(levelReached, score);
  const oldBestRank = rankValue(bestLevel, bestScore);
  if (newRank > oldBestRank) {
    bestLevel = levelReached;
    await store.hSet(bestKey(userId), {
      bestLevel: String(levelReached),
      bestScore: String(score),
      bestDateKey: dateKey,
    });
  }

  const dayLb = lbDayKey(dateKey);
  await store.updateMaxScore(dayLb, userId, newRank);
  await store.expire(dayLb, TTL_14_DAYS_SEC);
  await store.updateMaxScore(LB_ALL_KEY, userId, newRank);

  const feedEntry = JSON.stringify({
    userId,
    username,
    level: levelReached,
    dateKey,
    at: nowMs,
  });
  await store.zAdd(FEED_KEY, feedEntry, nowMs);
  const feedSize = await store.zCard(FEED_KEY);
  if (feedSize > 50) {
    await store.zRemRangeByRank(FEED_KEY, 0, feedSize - 51);
  }

  const sKey = statsKey(dateKey);
  await store.hIncrBy(sKey, 'runs', 1);
  await store.expire(sKey, TTL_14_DAYS_SEC);

  return {
    levelReached,
    score,
    bestLevel,
    streak,
    history,
    nextStartLevel,
    timedOut,
  };
};

const forfeitUnfinishedLevel = async (
  store: Store,
  dateKey: string,
  userId: string,
  username: string,
  levelNumber: number,
  nowMs: number
): Promise<RunOverSummary> => {
  const rKey = runKey(dateKey, userId);
  const hash = await store.hGetAll(rKey);
  const history = parseHistory(hash.history);
  const levelData = buildLevel(dateKey, levelNumber);
  const forfeitResult = resolveLevel(levelData, []);

  const sKey = statsKey(dateKey);
  await store.hIncrBy(sKey, `L${levelNumber}:a`, 1);
  await store.expire(sKey, TTL_14_DAYS_SEC);
  await updateStreakOnSubmit(store, userId, dateKey);

  const nextHistory: LevelRecord[] = [
    ...history,
    {
      level: levelNumber,
      rabbits: levelData.rabbits.length,
      caught: 0,
      curveballType: levelData.curveball ? levelData.curveball.type : null,
    },
  ];

  await store.hSet(rKey, {
    status: 'over',
    servedLevel: '',
    pending: '',
    history: JSON.stringify(nextHistory),
    updatedAt: String(nowMs),
  });

  void forfeitResult;
  return await finalizeRun(store, dateKey, userId, username, nowMs);
};

export const initGame = async (
  store: Store,
  identity: ServerIdentity,
  now: Date = new Date()
): Promise<InitGameResponse> => {
  const dateKey = utcDateKey(now);
  const launchDate =
    (await store.hGet(APP_META_KEY, 'launchDate')) ?? dateKey;
  const pNum = puzzleNumber(dateKey, launchDate);

  if (!identity.userId) {
    return {
      dateKey,
      puzzleNumber: pNum,
      loggedIn: false,
      username: null,
      bestLevel: 0,
      streak: 0,
      run: null,
    };
  }

  const username = identity.username ?? 'redditor';
  await store.hSet(NAMES_KEY, { [identity.userId]: username });

  const [bestHash, streakHash, runHash] = await Promise.all([
    store.hGetAll(bestKey(identity.userId)),
    store.hGetAll(streakKey(identity.userId)),
    store.hGetAll(runKey(dateKey, identity.userId)),
  ]);

  return {
    dateKey,
    puzzleNumber: pNum,
    loggedIn: true,
    username,
    bestLevel: parseIntSafe(bestHash.bestLevel, 0),
    streak: activeStreakCount(streakHash, dateKey),
    run: parseRunSummary(runHash),
    nextStartLevel: Math.max(1, parseIntSafe(runHash.highestCompleted, 0) + 1),
  };
};

export const startRun = async (
  store: Store,
  identity: ServerIdentity,
  now: Date = new Date()
): Promise<ServiceOutcome<StartRunResponse>> => {
  const dateKey = utcDateKey(now);
  const nowMs = now.getTime();

  // Guest user: stateless level 1 without persistence
  if (!identity.userId) {
    return {
      ok: true,
      data: {
        run: newRun(),
        level: toClientLevel(buildLevel(dateKey, 1)),
      },
    };
  }

  const userId = identity.userId;
  const username = identity.username ?? 'redditor';
  await store.hSet(NAMES_KEY, { [userId]: username });

  const rKey = runKey(dateKey, userId);
  const hash = await store.hGetAll(rKey);
  const existing = parseRunSummary(hash);

  if (existing && existing.status === 'playing') {
    const pending = parsePending(hash.pending);
    if (
      hash.servedLevel === String(existing.level) &&
      pending === null &&
      config.RESUME_POLICY === 'forfeit_level'
    ) {
      const summary = await forfeitUnfinishedLevel(
        store,
        dateKey,
        userId,
        username,
        existing.level,
        nowMs
      );
      return {
        ok: false,
        status: 409,
        error: {
          error: config.ONE_ATTEMPT_PER_DAY ? 'already_played' : 'not_in_run',
          summary,
        },
      };
    }

    await store.hSet(rKey, {
      servedLevel: String(existing.level),
      updatedAt: String(nowMs),
    });
    return {
      ok: true,
      data: {
        run: existing,
        level: toClientLevel(buildLevel(dateKey, existing.level)),
      },
    };
  }

  if (existing && existing.status === 'over' && config.ONE_ATTEMPT_PER_DAY) {
    const summary = await finalizeRun(store, dateKey, userId, username, nowMs);
    return {
      ok: false,
      status: 409,
      error: {
        error: 'already_played',
        summary,
      },
    };
  }

  const highestCompleted = parseIntSafe(hash.highestCompleted, 0);
  const startLevel = Math.max(1, highestCompleted + 1);
  const fresh = newRun(startLevel);
  await store.hSet(rKey, {
    level: String(fresh.level),
    score: String(fresh.score),
    status: fresh.status,
    startedAt: String(nowMs),
    updatedAt: String(nowMs),
    history: '[]',
    pending: '',
    servedLevel: String(fresh.level),
    finalized: '0',
    timedOut: '0',
    highestCompleted: String(highestCompleted),
  });
  await store.expire(rKey, TTL_14_DAYS_SEC);

  return {
    ok: true,
    data: {
      run: fresh,
      level: toClientLevel(buildLevel(dateKey, fresh.level)),
    },
  };
};

export const getRunLevel = async (
  store: Store,
  identity: ServerIdentity,
  now: Date = new Date()
): Promise<ServiceOutcome<ClientLevel>> => {
  const dateKey = utcDateKey(now);
  const nowMs = now.getTime();

  if (!identity.userId) {
    return {
      ok: false,
      status: 400,
      error: { error: 'not_in_run' },
    };
  }

  const userId = identity.userId;
  const username = identity.username ?? 'redditor';
  const rKey = runKey(dateKey, userId);
  const hash = await store.hGetAll(rKey);
  const existing = parseRunSummary(hash);

  if (!existing || existing.status !== 'playing') {
    return {
      ok: false,
      status: 400,
      error: { error: 'not_in_run' },
    };
  }

  const pending = parsePending(hash.pending);
  if (
    hash.servedLevel === String(existing.level) &&
    pending === null &&
    config.RESUME_POLICY === 'forfeit_level'
  ) {
    const summary = await forfeitUnfinishedLevel(
      store,
      dateKey,
      userId,
      username,
      existing.level,
      nowMs
    );
    return {
      ok: false,
      status: 409,
      error: {
        error: 'not_in_run',
        summary,
      },
    };
  }

  await store.hSet(rKey, {
    servedLevel: String(existing.level),
    updatedAt: String(nowMs),
  });

  return {
    ok: true,
    data: toClientLevel(buildLevel(dateKey, existing.level)),
  };
};

const validateCarrots = (levelData: LevelData, carrots: unknown): carrots is Cell[] => {
  if (!Array.isArray(carrots) || carrots.length !== levelData.carrots) {
    return false;
  }
  const activeHoleKeys = new Set(levelData.map.holes.map(cellKey));
  const seen = new Set<string>();
  for (const item of carrots) {
    if (
      typeof item !== 'object' ||
      item === null ||
      typeof item.row !== 'number' ||
      typeof item.col !== 'number' ||
      !Number.isInteger(item.row) ||
      !Number.isInteger(item.col)
    ) {
      return false;
    }
    const k = cellKey(item);
    if (!activeHoleKeys.has(k) || seen.has(k)) {
      return false;
    }
    seen.add(k);
  }
  return true;
};

const resolveSubmission = (
  levelData: LevelData,
  carrots: unknown,
  timedOut: boolean
): LevelResult | null => {
  if (timedOut) {
    const resolved = resolveLevel(levelData, []);
    return {
      passed: false,
      finalPositions: resolved.finalPositions,
      caught: levelData.rabbits.map(() => false),
      missed: levelData.rabbits.length,
    };
  }
  if (!validateCarrots(levelData, carrots)) {
    return null;
  }
  return resolveLevel(levelData, carrots);
};

export const submitCarrots = async (
  store: Store,
  identity: ServerIdentity,
  levelNumber: number,
  carrots: unknown,
  now: Date = new Date(),
  timedOut = false
): Promise<ServiceOutcome<SubmitCarrotsResponse>> => {
  const dateKey = utcDateKey(now);
  const nowMs = now.getTime();

  // Guest user: stateless validation & resolution
  if (!identity.userId) {
    const levelData = buildLevel(dateKey, levelNumber);
    const result = resolveSubmission(levelData, carrots, timedOut);
    if (!result) {
      return {
        ok: false,
        status: 400,
        error: { error: 'invalid_carrots' },
      };
    }
    return {
      ok: true,
      data: { result },
    };
  }

  const userId = identity.userId;
  const username = identity.username ?? 'redditor';
  const rKey = runKey(dateKey, userId);
  const hash = await store.hGetAll(rKey);
  const existing = parseRunSummary(hash);
  const pending = parsePending(hash.pending);

  if (pending && pending.level === levelNumber) {
    // 6.4.2: second submit returns stored result without recomputing
    return {
      ok: true,
      data: {
        result: pending.result,
      },
    };
  }

  if (!existing || existing.status !== 'playing') {
    return {
      ok: false,
      status: 400,
      error: { error: 'not_in_run' },
    };
  }

  if (levelNumber !== existing.level) {
    return {
      ok: false,
      status: 400,
      error: { error: 'wrong_level' },
    };
  }

  const levelData = buildLevel(dateKey, levelNumber);
  const result = resolveSubmission(levelData, carrots, timedOut);
  if (!result) {
    return {
      ok: false,
      status: 400,
      error: { error: 'invalid_carrots' },
    };
  }

  await updateStreakOnSubmit(store, userId, dateKey);

  const sKey = statsKey(dateKey);
  await store.hIncrBy(sKey, `L${levelNumber}:a`, 1);
  if (result.passed) {
    await store.hIncrBy(sKey, `L${levelNumber}:p`, 1);
  }
  await store.expire(sKey, TTL_14_DAYS_SEC);

  const pendingPayload: PendingResult = {
    level: levelNumber,
    result,
    timedOut,
  };

  await store.hSet(rKey, {
    pending: JSON.stringify(pendingPayload),
    servedLevel: '',
    timedOut: timedOut ? '1' : '0',
    updatedAt: String(nowMs),
  });

  // Any missed level fails immediately and finalizes the run
  if (!result.passed) {
    const out = applyLevelResult(existing, result);
    const history = parseHistory(hash.history);
    const nextHistory: LevelRecord[] = [
      ...history,
      {
        level: levelNumber,
        rabbits: levelData.rabbits.length,
        caught: result.caught.filter(Boolean).length,
        curveballType: levelData.curveball ? levelData.curveball.type : null,
      },
    ];
    await store.hSet(rKey, {
      score: String(out.run.score),
      history: JSON.stringify(nextHistory),
      status: 'over',
      updatedAt: String(nowMs),
    });
    await finalizeRun(store, dateKey, userId, username, nowMs);
  }

  return {
    ok: true,
    data: { result },
  };
};

export const continueRun = async (
  store: Store,
  identity: ServerIdentity,
  now: Date = new Date()
): Promise<ServiceOutcome<ContinueRunResponse>> => {
  const dateKey = utcDateKey(now);
  const nowMs = now.getTime();

  if (!identity.userId) {
    return {
      ok: false,
      status: 400,
      error: { error: 'not_in_run' },
    };
  }

  const userId = identity.userId;
  const username = identity.username ?? 'redditor';
  const rKey = runKey(dateKey, userId);
  const hash = await store.hGetAll(rKey);
  const existing = parseRunSummary(hash);
  const pending = parsePending(hash.pending);

  if (!existing) {
    return {
      ok: false,
      status: 400,
      error: { error: 'not_in_run' },
    };
  }

  if (!pending) {
    return {
      ok: false,
      status: 400,
      error: { error: 'no_pending_result' },
    };
  }

  const levelData = buildLevel(dateKey, pending.level);

  // If already finalized on submit, return finalized summary cleanly
  if (hash.finalized === '1') {
    await store.hSet(rKey, { pending: '', updatedAt: String(nowMs) });
    const summary = await finalizeRun(store, dateKey, userId, username, nowMs);
    return {
      ok: true,
      data: {
        run: existing,
        outcome: 'failed',
        next: null,
        summary,
      },
    };
  }

  const out = applyLevelResult(existing, pending.result);

  const prevHighest = parseIntSafe(hash.highestCompleted, 0);
  const nextHighest =
    out.outcome === 'passed'
      ? Math.max(prevHighest, pending.level)
      : prevHighest;

  const history = parseHistory(hash.history);
  const nextHistory: LevelRecord[] = [
    ...history,
    {
      level: pending.level,
      rabbits: levelData.rabbits.length,
      caught: pending.result.caught.filter(Boolean).length,
      curveballType: levelData.curveball ? levelData.curveball.type : null,
    },
  ];

  await store.hSet(rKey, {
    level: String(out.run.level),
    score: String(out.run.score),
    status: out.run.status,
    history: JSON.stringify(nextHistory),
    pending: '',
    servedLevel: out.run.status === 'playing' ? String(out.run.level) : '',
    highestCompleted: String(nextHighest),
    updatedAt: String(nowMs),
  });
  await store.expire(rKey, TTL_14_DAYS_SEC);

  if (out.outcome === 'failed') {
    const summary = await finalizeRun(store, dateKey, userId, username, nowMs);
    return {
      ok: true,
      data: {
        run: out.run,
        outcome: out.outcome,
        next: null,
        summary,
      },
    };
  }

  return {
    ok: true,
    data: {
      run: out.run,
      outcome: out.outcome,
      next: toClientLevel(buildLevel(dateKey, out.run.level)),
      summary: null,
    },
  };
};

export const getLeaderboard = async (
  store: Store,
  identity: ServerIdentity,
  scope: LeaderboardScope,
  now: Date = new Date()
): Promise<LeaderboardResponse> => {
  const dateKey = utcDateKey(now);
  const key = scope === 'all' ? LB_ALL_KEY : lbDayKey(dateKey);

  const rawTop = await store.zTop(key, 10);
  const names = await store.hGetAll(NAMES_KEY);

  const top: LeaderboardEntry[] = rawTop.map((entry, idx) => {
    const decoded = decodeRankValue(entry.score);
    return {
      rank: idx + 1,
      username: names[entry.member] ?? 'redditor',
      levelReached: decoded.levelReached,
      score: decoded.score,
    };
  });

  let own: LeaderboardEntry | null = null;
  if (identity.userId) {
    const [revRank, ownScore] = await Promise.all([
      store.zRevRank(key, identity.userId),
      store.zScore(key, identity.userId),
    ]);
    if (revRank !== undefined && ownScore !== undefined) {
      const decoded = decodeRankValue(ownScore);
      own = {
        rank: revRank + 1,
        username: names[identity.userId] ?? identity.username ?? 'redditor',
        levelReached: decoded.levelReached,
        score: decoded.score,
      };
    }
  }

  return {
    scope,
    top,
    own,
  };
};

export const getStats = async (
  store: Store,
  identity: ServerIdentity,
  now: Date = new Date()
): Promise<StatsResponse> => {
  const dateKey = utcDateKey(now);
  const sHash = await store.hGetAll(statsKey(dateKey));
  const runs = parseIntSafe(sHash.runs, 0);

  if (!identity.userId) {
    return { dateKey, runs, levels: [] };
  }

  const runHash = await store.hGetAll(runKey(dateKey, identity.userId));
  const summary = parseRunSummary(runHash);
  const history = parseHistory(runHash.history);

  const highestFromHistory = history.reduce(
    (max, rec) => Math.max(max, rec.level),
    0
  );
  const maxReached = Math.max(highestFromHistory, summary?.level ?? 0);

  if (maxReached <= 0) {
    return { dateKey, runs, levels: [] };
  }

  const finishedMap = new Map<number, LevelRecord>();
  for (const rec of history) {
    finishedMap.set(rec.level, rec);
  }

  const levels: LevelStatsEntry[] = [];
  for (let lvl = 1; lvl <= maxReached; lvl++) {
    const attempts = parseIntSafe(sHash[`L${lvl}:a`], 0);
    const passes = parseIntSafe(sHash[`L${lvl}:p`], 0);
    const finishedRec = finishedMap.get(lvl);

    const entry: LevelStatsEntry = {
      level: lvl,
      attempts,
      passes,
    };
    if (finishedRec && finishedRec.curveballType !== null) {
      entry.curveballType = finishedRec.curveballType;
    }
    levels.push(entry);
  }

  return {
    dateKey,
    runs,
    levels,
  };
};

export const getFeed = async (store: Store): Promise<FeedResponse> => {
  if (!config.FEED_ENABLED) {
    return { enabled: false, items: [] };
  }

  const raw = await store.zTop(FEED_KEY, 20);
  const items: FeedItem[] = [];
  for (const row of raw) {
    try {
      const parsed: unknown = JSON.parse(row.member);
      if (
        typeof parsed === 'object' &&
        parsed !== null &&
        'username' in parsed &&
        'level' in parsed &&
        'at' in parsed &&
        typeof parsed.username === 'string' &&
        typeof parsed.level === 'number' &&
        typeof parsed.at === 'number'
      ) {
        items.push({
          username: parsed.username,
          level: parsed.level,
          at: parsed.at,
        });
      }
    } catch {
      // Ignore malformed feed entry
    }
  }

  return {
    enabled: true,
    items,
  };
};
