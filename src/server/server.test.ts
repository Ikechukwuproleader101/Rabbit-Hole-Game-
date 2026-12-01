import { describe, expect, it } from 'vitest';
import { config } from '../shared/config';
import { utcDateKey } from '../shared/game/daily';
import { buildLevel } from '../shared/game/level';
import { rankValue } from '../shared/game/ranking';
import { resolveLevel } from '../shared/game/resolve';
import { finalizeRun, ServerIdentity } from './core/gameService';
import { FEED_KEY, LB_ALL_KEY, lbDayKey, streakKey } from './keys';
import { createApiRouter } from './routes/api';
import { createMemoryStore } from './store';

const makeHarness = (
  identity: ServerIdentity = { userId: 't2_user1', username: 'alice' },
  fixedDate = '2026-11-25'
) => {
  const store = createMemoryStore();
  let currentNow = new Date(`${fixedDate}T12:00:00.000Z`);
  let currentIdentity = identity;

  const app = createApiRouter({
    getStore: () => store,
    getIdentity: async () => currentIdentity,
    getNow: () => currentNow,
  });

  const get = (path: string) => app.request(path, { method: 'GET' });
  const post = (path: string, body: unknown) =>
    app.request(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

  return {
    store,
    app,
    get,
    post,
    setNow: (isoDate: string) => {
      currentNow = new Date(`${isoDate}T12:00:00.000Z`);
    },
    setIdentity: (next: ServerIdentity) => {
      currentIdentity = next;
    },
    dateKey: () => utcDateKey(currentNow),
  };
};

describe('Phase 6: Server Routes, Redis Rules & Authoritative State', () => {
  it('runs start, resume, and retry rules with ONE_ATTEMPT_PER_DAY both false and true', async () => {
    const h = makeHarness();

    const s1 = await (await h.post('/run/start', {})).json();
    expect(s1.run.level).toBe(1);
    expect('finalPositions' in s1.level).toBe(false);
    expect('targetIndex' in s1.level).toBe(false);

    // Resuming returns same run & level
    const resumed = await (await h.post('/run/start', {})).json();
    expect(resumed.run.level).toBe(1);

    const lvlRes = await (await h.get('/run/level')).json();
    expect(lvlRes.level).toBe(1);
    expect('finalPositions' in lvlRes).toBe(false);
    expect('targetIndex' in lvlRes).toBe(false);

    // Fail level 1 immediately
    await h.post('/run/submit', { level: 1, carrots: [{ row: 0, col: 0 }, { row: 0, col: 1 }, { row: 0, col: 2 }].slice(0, 3) });
    const map1 = s1.level.map;
    const rabbitKeys = new Set(s1.level.rabbits.map((c: { row: number; col: number }) => `${c.row},${c.col}`));
    const nonRabbitHoles = map1.holes.filter((c: { row: number; col: number }) => !rabbitKeys.has(`${c.row},${c.col}`));
    await h.post('/run/submit', { level: 1, carrots: nonRabbitHoles.slice(0, 3) });
    await h.post('/run/continue', {});

    // Start new run allowed when ONE_ATTEMPT_PER_DAY = false
    const restarted = await h.post('/run/start', {});
    expect(restarted.status).toBe(200);

    // Now test ONE_ATTEMPT_PER_DAY = true after finishing a run
    const origFlag = config.ONE_ATTEMPT_PER_DAY;
    try {
      config.ONE_ATTEMPT_PER_DAY = true;
      await h.post('/run/submit', { level: 1, carrots: nonRabbitHoles.slice(0, 3) });
      const blocked = await h.post('/run/start', {});
      expect(blocked.status).toBe(409);
      const errBody = await blocked.json();
      expect(errBody.error).toBe('already_played');
      expect(errBody.summary).toBeDefined();
    } finally {
      config.ONE_ATTEMPT_PER_DAY = origFlag;
    }
  });

  it('validates submit errors, idempotent double-submit, and ignores client userId/date/score', async () => {
    const h = makeHarness();

    // Not in run
    const noRun = await h.post('/run/submit', { level: 1, carrots: [] });
    expect(noRun.status).toBe(400);
    expect((await noRun.json()).error).toBe('not_in_run');

    // Start run ignoring spoofed fields
    const startRes = await h.post('/run/start', {
      userId: 't2_hacker',
      dateKey: '1999-01-01',
      score: 99999,
    });
    expect(startRes.status).toBe(200);
    const startJson = await startRes.json();
    expect(startJson.run.score).toBe(0);

    const initJson = await (await h.get('/init')).json();
    expect(initJson.dateKey).toBe('2026-11-25');

    // Wrong level
    const wrongLvl = await h.post('/run/submit', { level: 2, carrots: [] });
    expect(wrongLvl.status).toBe(400);
    expect((await wrongLvl.json()).error).toBe('wrong_level');

    // Wrong count / duplicate / off-map carrots -> invalid_carrots
    const dupCarrots = await h.post('/run/submit', {
      level: 1,
      carrots: [startJson.level.rabbits[0], startJson.level.rabbits[0], startJson.level.rabbits[1]],
    });
    expect(dupCarrots.status).toBe(400);
    expect((await dupCarrots.json()).error).toBe('invalid_carrots');

    // Valid submit then second submit with different carrots returns FIRST stored result
    const firstSubmit = await h.post('/run/submit', {
      level: 1,
      carrots: startJson.level.rabbits,
    });
    expect(firstSubmit.status).toBe(200);
    const firstJson = await firstSubmit.json();
    expect(firstJson.result.passed).toBe(true);

    const diffHoles = startJson.level.map.holes.slice(0, 3);
    const secondSubmit = await h.post('/run/submit', {
      level: 1,
      carrots: diffHoles,
    });
    expect(secondSubmit.status).toBe(200);
    expect(await secondSubmit.json()).toEqual(firstJson);
  });

  it('plays full 1..10 run through endpoints with curveballs, and immediately fails on 1-miss', async () => {
    const h = makeHarness();
    await h.post('/run/start', {});

    for (let lvl = 1; lvl <= 10; lvl++) {
      const levelData = buildLevel('2026-11-25', lvl);
      const truth = resolveLevel(levelData, []);
      const sub = await (
        await h.post('/run/submit', {
          level: lvl,
          carrots: truth.finalPositions,
        })
      ).json();
      expect(sub.result.passed).toBe(true);

      const cont = await (
        await h.post('/run/continue', {})
      ).json();
      expect(cont.outcome).toBe('passed');
      expect(cont.run.level).toBe(lvl + 1);
      if (lvl + 1 === 3 || lvl + 1 === 6 || lvl + 1 === 9) {
        expect(cont.next.twistText).not.toBeNull();
      }
    }

    // Fresh user: missing 1 hole fails immediately
    h.setIdentity({ userId: 't2_miss', username: 'bob' });
    const s = await (await h.post('/run/start', {})).json();
    const map1 = s.level.map;
    const rabbitKeys = new Set(
      s.level.rabbits.map((c: { row: number; col: number }) => `${c.row},${c.col}`)
    );
    const nonRabbit = map1.holes.find(
      (c: { row: number; col: number }) => !rabbitKeys.has(`${c.row},${c.col}`)
    );
    const oneShort = [...s.level.rabbits.slice(0, 2), nonRabbit];

    const sub1 = await (
      await h.post('/run/submit', { level: 1, carrots: oneShort })
    ).json();
    expect(sub1.result.passed).toBe(false);
    const contFailed = await (
      await h.post('/run/continue', {})
    ).json();
    expect(contFailed.outcome).toBe('failed');
    expect(contFailed.run.status).toBe('over');
    expect(contFailed.run.level).toBe(1);
  });

  it('finalizeRun is idempotent, updates best-of-day only when higher, maintains streaks, and trims feed to 50', async () => {
    const h = makeHarness();

    // Consecutive day streak: day 1 -> day 2 -> gap to day 4
    await h.post('/run/start', {});
    const l1 = buildLevel('2026-11-25', 1);
    await h.post('/run/submit', { level: 1, carrots: l1.rabbits });
    await h.post('/run/continue', {});

    // Same day submit leaves streak at 1
    let sHash = await h.store.hGetAll(streakKey('t2_user1'));
    expect(sHash.count).toBe('1');

    // Consecutive day -> count 2
    h.setNow('2026-11-26');
    await h.post('/run/start', {});
    const l1Day2 = buildLevel('2026-11-26', 1);
    await h.post('/run/submit', { level: 1, carrots: l1Day2.rabbits });
    sHash = await h.store.hGetAll(streakKey('t2_user1'));
    expect(sHash.count).toBe('2');

    // Gap -> resets to 1
    h.setNow('2026-11-28');
    await h.post('/run/start', {});
    const l1Day4 = buildLevel('2026-11-28', 1);
    await h.post('/run/submit', { level: 1, carrots: l1Day4.rabbits });
    sHash = await h.store.hGetAll(streakKey('t2_user1'));
    expect(sHash.count).toBe('1');

    // Best-of-day & finalizeRun idempotency
    await h.store.updateMaxScore(lbDayKey('2026-11-28'), 't2_user1', rankValue(5, 10));
    await h.store.updateMaxScore(LB_ALL_KEY, 't2_user1', rankValue(5, 10));
    await h.store.updateMaxScore(lbDayKey('2026-11-28'), 't2_user1', rankValue(3, 999));
    expect(await h.store.zScore(lbDayKey('2026-11-28'), 't2_user1')).toBe(
      rankValue(5, 10)
    );

    const f1 = await finalizeRun(h.store, '2026-11-28', 't2_user1', 'alice', 1000);
    const f2 = await finalizeRun(h.store, '2026-11-28', 't2_user1', 'alice', 2000);
    expect(f1).toEqual(f2);
    expect(await h.store.zScore(LB_ALL_KEY, 't2_user1')).toBe(
      rankValue(5, 10)
    );

    // Feed capped at 50 entries
    for (let i = 0; i < 60; i++) {
      h.setIdentity({ userId: `t2_u_${i}`, username: `u_${i}` });
      const s = await (await h.post('/run/start', {})).json();
      const nonRabbits = s.level.map.holes.filter(
        (c: { row: number; col: number }) =>
          !s.level.rabbits.some(
            (r: { row: number; col: number }) => r.row === c.row && r.col === c.col
          )
      );
      await h.post('/run/submit', {
        level: 1,
        carrots: nonRabbits.slice(0, 3),
      });
    }
    expect(await h.store.zCard(FEED_KEY)).toBeLessThanOrEqual(50);
  });

  it('enforces both RESUME_POLICY options (restart_level and forfeit_level)', async () => {
    const orig = config.RESUME_POLICY;
    try {
      const h = makeHarness();
      await h.post('/run/start', {});

      config.RESUME_POLICY = 'restart_level';
      const restartRes = await h.get('/run/level');
      expect(restartRes.status).toBe(200);

      config.RESUME_POLICY = 'forfeit_level';
      const forfeited = await h.get('/run/level');
      expect(forfeited.status).toBe(409);
      const body = await forfeited.json();
      expect(body.error).toBe('not_in_run');
      expect(body.summary).toBeDefined();
    } finally {
      config.RESUME_POLICY = orig;
    }
  });

  it('resumes retry at highest completed level + 1 (beat 5, fail 6 -> restart at 6) and handles timeout fail', async () => {
    const h = makeHarness({ userId: 't2_resume', username: 'charlie' });
    await h.post('/run/start', {});

    for (let lvl = 1; lvl <= 5; lvl++) {
      const truth = resolveLevel(buildLevel('2026-11-25', lvl), []);
      await h.post('/run/submit', { level: lvl, carrots: truth.finalPositions });
      await h.post('/run/continue', {});
    }

    // Timeout / lose on level 6
    const sub6 = await (
      await h.post('/run/submit', { level: 6, carrots: [], timedOut: true })
    ).json();
    expect(sub6.result.passed).toBe(false);

    const cont6 = await (
      await h.post('/run/continue', {})
    ).json();
    expect(cont6.outcome).toBe('failed');
    expect(cont6.summary.timedOut).toBe(true);
    expect(cont6.summary.nextStartLevel).toBe(6);

    const retry = await (await h.post('/run/start', {})).json();
    expect(retry.run.level).toBe(6);
    expect(retry.level.level).toBe(6);
  });
});
