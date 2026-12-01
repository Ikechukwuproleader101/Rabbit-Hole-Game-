import { Hono } from 'hono';
import { context, redis } from '@devvit/web/server';
import { createDailyPost } from '../core/post';
import { createRedisStore } from '../store';

export const scheduler = new Hono();

scheduler.post('/daily-post', async (c) => {
  try {
    const store = createRedisStore(redis);
    const subredditName = context.subredditName;
    if (!subredditName) {
      return c.json({ error: 'Missing subreddit context' }, 400);
    }

    const res = await createDailyPost(store, subredditName);
    return c.json(res, 200);
  } catch (error) {
    console.error(`Scheduled daily post failed: ${error}`);
    return c.json({ error: 'Failed to create daily post' }, 500);
  }
});
