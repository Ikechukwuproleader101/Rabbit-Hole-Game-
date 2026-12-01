import { Hono } from 'hono';
import { context, redis, reddit } from '@devvit/web/server';
import {
  continueRun,
  getFeed,
  getLeaderboard,
  getRunLevel,
  getStats,
  initGame,
  ServerIdentity,
  startRun,
  submitCarrots,
} from '../core/gameService';
import { createMemoryStore, createRedisStore, Store } from '../store';

type ApiDeps = {
  getStore: () => Store;
  getIdentity: () => Promise<ServerIdentity>;
  getGuestKey?: () => string;
  getNow?: () => Date;
  getSubredditName?: () => string | null;
};

const defaultIdentity = async (): Promise<ServerIdentity> => {
  if (!context.userId) {
    return {};
  }
  const username =
    context.username ?? (await reddit.getCurrentUsername()) ?? 'redditor';
  return {
    userId: context.userId,
    username,
  };
};

const defaultSubredditName = (): string | null => {
  try {
    return context.subredditName ?? null;
  } catch {
    return null;
  }
};

export const createApiRouter = (deps?: Partial<ApiDeps>): Hono => {
  const router = new Hono();
  const getStore = deps?.getStore ?? (() => createRedisStore(redis));
  const getIdentity = deps?.getIdentity ?? defaultIdentity;
  const getGuestKey = deps?.getGuestKey ?? (() => context.loid ?? 'guest');
  const getNow = deps?.getNow ?? (() => new Date());
  const getSubredditName = deps?.getSubredditName ?? defaultSubredditName;

  // Transient in-memory store ONLY for logged-out guest sessions (never touches Redis)
  const guestStores = new Map<string, Store>();
  const resolveGuestStore = (): Store => {
    const k = getGuestKey();
    let s = guestStores.get(k);
    if (!s) {
      s = createMemoryStore();
      guestStores.set(k, s);
    }
    return s;
  };

  router.get('/init', async (c) => {
    const store = getStore();
    const identity = await getIdentity();
    const res = await initGame(store, identity, getNow());
    return c.json(
      {
        ...res,
        subredditName: getSubredditName(),
      },
      200
    );
  });

  router.post('/run/start', async (c) => {
    const identity = await getIdentity();
    if (!identity.userId) {
      const guestStore = resolveGuestStore();
      const out = await startRun(
        guestStore,
        { userId: 'guest', username: 'guest' },
        getNow()
      );
      if (!out.ok) {
        return c.json(out.error, 409);
      }
      return c.json(out.data, 200);
    }

    const store = getStore();
    const out = await startRun(store, identity, getNow());
    if (!out.ok) {
      return c.json(out.error, out.status === 409 ? 409 : 400);
    }
    return c.json(out.data, 200);
  });

  router.get('/run/level', async (c) => {
    const identity = await getIdentity();
    if (!identity.userId) {
      const guestStore = resolveGuestStore();
      const out = await getRunLevel(
        guestStore,
        { userId: 'guest', username: 'guest' },
        getNow()
      );
      if (!out.ok) {
        return c.json(out.error, out.status === 409 ? 409 : 400);
      }
      return c.json(out.data, 200);
    }

    const store = getStore();
    const out = await getRunLevel(store, identity, getNow());
    if (!out.ok) {
      return c.json(out.error, out.status === 409 ? 409 : 400);
    }
    return c.json(out.data, 200);
  });

  router.post('/run/submit', async (c) => {
    let rawBody: unknown;
    try {
      rawBody = await c.req.json();
    } catch {
      return c.json({ error: 'invalid_carrots' }, 400);
    }

    if (
      typeof rawBody !== 'object' ||
      rawBody === null ||
      !('level' in rawBody) ||
      typeof rawBody.level !== 'number' ||
      !('carrots' in rawBody)
    ) {
      return c.json({ error: 'invalid_carrots' }, 400);
    }

    const timedOut =
      'timedOut' in rawBody && rawBody.timedOut === true;

    const identity = await getIdentity();
    if (!identity.userId) {
      const guestStore = resolveGuestStore();
      const out = await submitCarrots(
        guestStore,
        { userId: 'guest', username: 'guest' },
        rawBody.level,
        rawBody.carrots,
        getNow(),
        timedOut
      );
      if (!out.ok) {
        return c.json(out.error, 400);
      }
      return c.json(out.data, 200);
    }

    const store = getStore();
    const out = await submitCarrots(
      store,
      identity,
      rawBody.level,
      rawBody.carrots,
      getNow(),
      timedOut
    );
    if (!out.ok) {
      return c.json(out.error, 400);
    }
    return c.json(out.data, 200);
  });

  router.post('/run/continue', async (c) => {
    const identity = await getIdentity();
    if (!identity.userId) {
      const guestStore = resolveGuestStore();
      const out = await continueRun(
        guestStore,
        { userId: 'guest', username: 'guest' },
        getNow()
      );
      if (!out.ok) {
        return c.json(out.error, 400);
      }
      return c.json(out.data, 200);
    }

    const store = getStore();
    const out = await continueRun(store, identity, getNow());
    if (!out.ok) {
      return c.json(out.error, 400);
    }
    return c.json(out.data, 200);
  });

  router.get('/leaderboard', async (c) => {
    const scopeParam = c.req.query('scope');
    const scope = scopeParam === 'all' ? 'all' : 'today';
    const store = getStore();
    const identity = await getIdentity();
    const res = await getLeaderboard(store, identity, scope, getNow());
    return c.json(res, 200);
  });

  router.get('/stats', async (c) => {
    const store = getStore();
    const identity = await getIdentity();
    const res = await getStats(store, identity, getNow());
    return c.json(res, 200);
  });

  router.get('/feed', async (c) => {
    const store = getStore();
    const res = await getFeed(store);
    return c.json(res, 200);
  });

  router.post('/subscribe', async (c) => {
    try {
      await reddit.subscribeToCurrentSubreddit();
      return c.json({ subscribed: true }, 200);
    } catch {
      return c.json({ subscribed: false }, 200);
    }
  });

  return router;
};

export const api = createApiRouter();
