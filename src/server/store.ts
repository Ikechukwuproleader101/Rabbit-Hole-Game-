import type { RedisClient } from '@devvit/redis';

export type ZEntry = {
  member: string;
  score: number;
};

export type Store = {
  get(key: string): Promise<string | undefined>;
  set(key: string, value: string): Promise<void>;
  hGet(key: string, field: string): Promise<string | undefined>;
  hGetAll(key: string): Promise<Record<string, string>>;
  hSet(key: string, fieldValues: Record<string, string>): Promise<void>;
  hIncrBy(key: string, field: string, value: number): Promise<number>;
  expire(key: string, seconds: number): Promise<void>;
  zAdd(key: string, member: string, score: number): Promise<void>;
  zScore(key: string, member: string): Promise<number | undefined>;
  zRevRank(key: string, member: string): Promise<number | undefined>;
  zTop(key: string, count: number): Promise<ZEntry[]>;
  zCard(key: string): Promise<number>;
  zRemRangeByRank(key: string, start: number, stop: number): Promise<number>;
  updateMaxScore(key: string, member: string, score: number): Promise<boolean>;
};

export const createRedisStore = (client: RedisClient): Store => ({
  async get(key) {
    return await client.get(key);
  },
  async set(key, value) {
    await client.set(key, value);
  },
  async hGet(key, field) {
    return await client.hGet(key, field);
  },
  async hGetAll(key) {
    return await client.hGetAll(key);
  },
  async hSet(key, fieldValues) {
    await client.hSet(key, fieldValues);
  },
  async hIncrBy(key, field, value) {
    return await client.hIncrBy(key, field, value);
  },
  async expire(key, seconds) {
    await client.expire(key, seconds);
  },
  async zAdd(key, member, score) {
    await client.zAdd(key, { member, score });
  },
  async zScore(key, member) {
    return await client.zScore(key, member);
  },
  async zRevRank(key, member) {
    const rank = await client.zRank(key, member);
    if (rank === undefined) return undefined;
    const card = await client.zCard(key);
    return card - 1 - rank;
  },
  async zTop(key, count) {
    if (count <= 0) return [];
    return await client.zRange(key, 0, count - 1, {
      by: 'rank',
      reverse: true,
    });
  },
  async zCard(key) {
    return await client.zCard(key);
  },
  async zRemRangeByRank(key, start, stop) {
    return await client.zRemRangeByRank(key, start, stop);
  },
  async updateMaxScore(key, member, score) {
    const tx = await client.watch(key);
    const current = await client.zScore(key, member);
    if (current !== undefined && current >= score) {
      await tx.unwatch();
      return false;
    }
    await tx.multi();
    await tx.zAdd(key, { member, score });
    await tx.exec();
    return true;
  },
});

export const createMemoryStore = (): Store => {
  const strings = new Map<string, string>();
  const hashes = new Map<string, Record<string, string>>();
  const zsets = new Map<string, Map<string, number>>();
  const expirations = new Map<string, number>();

  const sortedDesc = (key: string): ZEntry[] => {
    const map = zsets.get(key);
    if (!map) return [];
    return Array.from(map.entries())
      .map(([member, score]) => ({ member, score }))
      .sort((a, b) =>
        b.score !== a.score ? b.score - a.score : a.member.localeCompare(b.member)
      );
  };

  return {
    async get(key) {
      return strings.get(key);
    },
    async set(key, value) {
      strings.set(key, value);
    },
    async hGet(key, field) {
      return hashes.get(key)?.[field];
    },
    async hGetAll(key) {
      return { ...(hashes.get(key) ?? {}) };
    },
    async hSet(key, fieldValues) {
      const existing = hashes.get(key) ?? {};
      hashes.set(key, { ...existing, ...fieldValues });
    },
    async hIncrBy(key, field, value) {
      const existing = hashes.get(key) ?? {};
      const cur = Number.parseInt(existing[field] ?? '0', 10);
      const next = (Number.isNaN(cur) ? 0 : cur) + value;
      hashes.set(key, { ...existing, [field]: String(next) });
      return next;
    },
    async expire(key, seconds) {
      expirations.set(key, seconds);
    },
    async zAdd(key, member, score) {
      let map = zsets.get(key);
      if (!map) {
        map = new Map<string, number>();
        zsets.set(key, map);
      }
      map.set(member, score);
    },
    async zScore(key, member) {
      return zsets.get(key)?.get(member);
    },
    async zRevRank(key, member) {
      const list = sortedDesc(key);
      const idx = list.findIndex((e) => e.member === member);
      return idx >= 0 ? idx : undefined;
    },
    async zTop(key, count) {
      if (count <= 0) return [];
      return sortedDesc(key).slice(0, count);
    },
    async zCard(key) {
      return zsets.get(key)?.size ?? 0;
    },
    async zRemRangeByRank(key, start, stop) {
      const map = zsets.get(key);
      if (!map) return 0;
      // Ascending order just like Redis ZREMRANGEBYRANK
      const asc = Array.from(map.entries())
        .map(([member, score]) => ({ member, score }))
        .sort((a, b) =>
          a.score !== b.score
            ? a.score - b.score
            : a.member.localeCompare(b.member)
        );
      const s = start < 0 ? Math.max(0, asc.length + start) : start;
      const e = stop < 0 ? asc.length + stop : Math.min(asc.length - 1, stop);
      let removed = 0;
      for (let i = s; i <= e && i < asc.length; i++) {
        const item = asc[i];
        if (item) {
          map.delete(item.member);
          removed += 1;
        }
      }
      return removed;
    },
    async updateMaxScore(key, member, score) {
      let map = zsets.get(key);
      if (!map) {
        map = new Map<string, number>();
        zsets.set(key, map);
      }
      const cur = map.get(member);
      if (cur !== undefined && cur >= score) {
        return false;
      }
      map.set(member, score);
      return true;
    },
  };
};
