import { Hono } from 'hono';
import type { UiResponse } from '@devvit/web/shared';
import { context, redis } from '@devvit/web/server';
import { createDailyPost } from '../core/post';
import { createRedisStore } from '../store';

export const menu = new Hono();

menu.post('/post-create', async (c) => {
  try {
    const store = createRedisStore(redis);
    const subredditName = context.subredditName;
    if (!subredditName) {
      return c.json<UiResponse>(
        { showToast: 'Missing subreddit context' },
        400
      );
    }

    const res = await createDailyPost(store, subredditName);
    return c.json<UiResponse>(
      {
        navigateTo: `https://reddit.com/r/${subredditName}/comments/${res.postId}`,
      },
      200
    );
  } catch (error) {
    console.error(`Error creating daily post: ${error}`);
    return c.json<UiResponse>(
      {
        showToast: 'Failed to create post',
      },
      400
    );
  }
});

menu.post('/example-form', async (c) => {
  return c.json<UiResponse>(
    {
      showForm: {
        name: 'exampleForm',
        form: {
          title: 'Example form',
          fields: [{ name: 'message', label: 'Message', type: 'string' }],
        },
      },
    },
    200
  );
});
