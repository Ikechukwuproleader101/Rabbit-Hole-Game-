export const TTL_14_DAYS_SEC = 14 * 24 * 60 * 60;

export const runKey = (dateKey: string, userId: string): string =>
  `run:${dateKey}:${userId}`;

export const bestKey = (userId: string): string => `best:${userId}`;

export const streakKey = (userId: string): string => `streak:${userId}`;

export const lbDayKey = (dateKey: string): string => `lb:day:${dateKey}`;

export const LB_ALL_KEY = 'lb:all';

export const NAMES_KEY = 'names';

export const FEED_KEY = 'feed';

export const statsKey = (dateKey: string): string => `stats:${dateKey}`;

export const APP_META_KEY = 'app:meta';

export const dailyPostKey = (dateKey: string): string => `post:day:${dateKey}`;
