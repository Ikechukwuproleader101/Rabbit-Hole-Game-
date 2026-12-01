import { describe, expect, it } from 'vitest';
import { config } from '../shared/config';
import { buildLevel } from '../shared/game/level';
import { rankValue } from '../shared/game/ranking';
import { resolveLevel } from '../shared/game/resolve';
import { ServerIdentity } from './core/gameService';
import { createDailyPost } from './core/post';
import { FEED_KEY, LB_ALL_KEY, lbDayKey, NAMES_KEY } from './keys';
import { createApiRouter } from './routes/api';
import { createMemoryStore } from './store';

describe('Phase 7: Leaderboard, Stats & Feed', () => {
  it('orders leaderboard by level first then score, returns own rank inside & outside top 10, and supports read-only logged out', async () => {
    const store = createMemoryStore();
    let identity: ServerIdentity = { userId: 't2_p12', username: 'player12' };
    const now = new Date('2026-11-25T12:00:00.000Z');
    const dateKey = '2026-11-25';

    // Populate 12 players: player 1..11 higher than player 12; ties broken by score
    for (let i = 1; i <= 12; i++) {
      const uid = `t2_p${i}`;
      await store.hSet(NAMES_KEY, { [uid]: `player${i}` });
      const level = i <= 11 ? 15 - i : 2;
      const score = i * 5;
      await store.updateMaxScore(lbDayKey(dateKey), uid, rankValue(level, score));
      await store.updateMaxScore(LB_ALL_KEY, uid, rankValue(level, score));
    }

    const app = createApiRouter({
      getStore: () => store,
      getIdentity: async () => identity,
      getNow: () => now,
    });

    // Outside top 10
    const res12 = await (await app.request('/leaderboard?scope=today')).json();
    expect(res12.top.length).toBe(10);
    expect(res12.top[0].rank).toBe(1);
    expect(res12.top[0].levelReached).toBe(14);
    expect(res12.own).toEqual({
      rank: 12,
      username: 'player12',
      levelReached: 2,
      score: 60,
    });

    // Inside top 10 (player1 has highest level 14)
    identity = { userId: 't2_p1', username: 'player1' };
    const res1 = await (await app.request('/leaderboard?scope=all')).json();
    expect(res1.own.rank).toBe(1);

    // Logged out -> read-only with own = null
    identity = {};
    const guestRes = await (await app.request('/leaderboard?scope=today')).json();
    expect(guestRes.top.length).toBe(10);
    expect(guestRes.own).toBeNull();
  });

  it('stats never return levels above reached level or curveballType for an unfinished level', async () => {
    const store = createMemoryStore();
    let identity: ServerIdentity = { userId: 't2_alice', username: 'alice' };
    const now = new Date('2026-11-25T12:00:00.000Z');

    const app = createApiRouter({
      getStore: () => store,
      getIdentity: async () => identity,
      getNow: () => now,
    });

    // Simulate another user already reaching level 5 so stats hash has L1..L5
    await store.hSet('stats:2026-11-25', {
      'L1:a': '10',
      'L1:p': '8',
      'L2:a': '8',
      'L2:p': '6',
      'L3:a': '6',
      'L3:p': '2',
      'L4:a': '2',
      'L4:p': '1',
      runs: '10',
    });

    // Logged out sees no per-level stats
    identity = {};
    const loggedOutStats = await (await app.request('/stats')).json();
    expect(loggedOutStats.levels).toEqual([]);

    // Alice starts level 1 -> only sees level 1
    identity = { userId: 't2_alice', username: 'alice' };
    await app.request('/run/start', { method: 'POST', body: '{}' });
    let stats = await (await app.request('/stats')).json();
    expect(stats.levels.map((l: { level: number }) => l.level)).toEqual([1]);

    // Pass levels 1 & 2, reach level 3 (curveball level, currently unfinished) -> no curveballType yet!
    const l1 = buildLevel('2026-11-25', 1);
    await app.request('/run/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ level: 1, carrots: l1.rabbits }),
    });
    await app.request('/run/continue', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    const l2 = buildLevel('2026-11-25', 2);
    await app.request('/run/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ level: 2, carrots: l2.rabbits }),
    });
    await app.request('/run/continue', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });

    stats = await (await app.request('/stats')).json();
    const l3Unfinished = stats.levels.find(
      (l: { level: number }) => l.level === 3
    );
    expect(l3Unfinished).toBeDefined();
    expect(l3Unfinished.curveballType).toBeUndefined();
    expect(stats.levels.some((l: { level: number }) => l.level > 3)).toBe(
      false
    );

    // Finish level 3 -> curveballType now revealed in stats
    const l3 = buildLevel('2026-11-25', 3);
    const l3Truth = resolveLevel(l3, []);
    await app.request('/run/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ level: 3, carrots: l3Truth.finalPositions }),
    });
    await app.request('/run/continue', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });

    stats = await (await app.request('/stats')).json();
    const l3Finished = stats.levels.find(
      (l: { level: number }) => l.level === 3
    );
    expect(l3Finished.curveballType).toBe(l3.curveball?.type);
  });

  it('feed returns newest first capped at 20, and honors FEED_ENABLED = false', async () => {
    const store = createMemoryStore();
    for (let i = 1; i <= 25; i++) {
      await store.zAdd(
        FEED_KEY,
        JSON.stringify({
          userId: `u${i}`,
          username: `user${i}`,
          level: i,
          dateKey: '2026-11-25',
          at: i * 1000,
        }),
        i * 1000
      );
    }

    const app = createApiRouter({
      getStore: () => store,
      getIdentity: async () => ({}),
    });

    const feedRes = await (await app.request('/feed')).json();
    expect(feedRes.enabled).toBe(true);
    expect(feedRes.items.length).toBe(20);
    expect(feedRes.items[0].username).toBe('user25');
    expect(feedRes.items[19].username).toBe('user6');

    const origFeed = config.FEED_ENABLED;
    try {
      config.FEED_ENABLED = false;
      const disabledRes = await (await app.request('/feed')).json();
      expect(disabledRes).toEqual({ enabled: false, items: [] });
    } finally {
      config.FEED_ENABLED = origFeed;
    }
  });

  it('createDailyPost uses splash custom post and deduplicates repeat runs on the same date', async () => {
    const store = createMemoryStore();
    const submitted: Array<{ title: string; entry: string }> = [];
    const submitMock = async (params: { title: string; entry: string }) => {
      submitted.push({ title: params.title, entry: params.entry });
      return { id: `post_${submitted.length}` };
    };

    const first = await createDailyPost(
      store,
      'rabbit_hole_game1_dev',
      new Date('2026-11-25T00:00:00.000Z'),
      submitMock
    );
    expect(first.created).toBe(true);
    expect(first.puzzleNumber).toBe(1);
    expect(submitted).toEqual([{ title: 'Rabbit Hole #001', entry: 'default' }]);

    // Running scheduler twice on same day creates no duplicate
    const second = await createDailyPost(
      store,
      'rabbit_hole_game1_dev',
      new Date('2026-11-25T12:00:00.000Z'),
      submitMock
    );
    expect(second.created).toBe(false);
    expect(second.postId).toBe('post_1');
    expect(submitted).toHaveLength(1);
  });
});
