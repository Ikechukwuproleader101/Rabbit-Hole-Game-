import { reddit } from '@devvit/web/server';
import { puzzleNumber, utcDateKey } from '../../shared/game/daily';
import { APP_META_KEY, dailyPostKey, TTL_14_DAYS_SEC } from '../keys';
import { Store } from '../store';

export type DailyPostResult = {
  created: boolean;
  postId: string;
  dateKey: string;
  puzzleNumber: number;
};

export type CustomPostParams = {
  subredditName: string;
  title: string;
  entry: string;
  postData: Record<string, string>;
  styles: { backgroundColor: string };
  textFallback: { text: string };
};

export type SubmitCustomPostFn = (
  params: CustomPostParams
) => Promise<{ id: string }>;

export const createDailyPost = async (
  store: Store,
  subredditName: string,
  now: Date = new Date(),
  submitPost: SubmitCustomPostFn = (params) => reddit.submitCustomPost(params)
): Promise<DailyPostResult> => {
  const dateKey = utcDateKey(now);
  const existingPostId = await store.get(dailyPostKey(dateKey));

  let launchDate = await store.hGet(APP_META_KEY, 'launchDate');
  if (!launchDate) {
    launchDate = dateKey;
    await store.hSet(APP_META_KEY, { launchDate });
  }

  const pNum = puzzleNumber(dateKey, launchDate);

  if (existingPostId) {
    return {
      created: false,
      postId: existingPostId,
      dateKey,
      puzzleNumber: pNum,
    };
  }

  const padded = String(pNum).padStart(3, '0');
  const post = await submitPost({
    subredditName,
    title: `Rabbit Hole #${padded}`,
    entry: 'default',
    postData: {
      appDisplayName: 'Rabbit Hole',
      description:
        'A daily memory puzzle. Spot the rabbits, set your traps, beat the twist.',
      buttonLabel: 'Play',
      logo: '/building-block/Banner.png',
    },
    styles: {
      backgroundColor: '#fecb00',
    },
    textFallback: {
      text: 'Rabbit Hole — A daily memory puzzle. Spot the rabbits, set your traps, beat the twist.',
    },
  });

  await store.set(dailyPostKey(dateKey), post.id);
  await store.expire(dailyPostKey(dateKey), TTL_14_DAYS_SEC);

  return {
    created: true,
    postId: post.id,
    dateKey,
    puzzleNumber: pNum,
  };
};
