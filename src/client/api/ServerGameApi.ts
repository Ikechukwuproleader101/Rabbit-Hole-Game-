import type {
  ApiErrorResponse,
  ClientLevel,
  ContinueRunResponse,
  FeedResponse,
  InitGameResponse,
  LeaderboardResponse,
  LeaderboardScope,
  RunOverSummary,
  StartRunResponse,
  StatsResponse,
  SubmitCarrotsResponse,
  SubscribeResponse,
} from '../../shared/api';
import type { Cell } from '../../shared/game/types';
import type { GameApi } from './GameApi';

export class ApiClientError extends Error {
  readonly code: string;
  readonly summary: RunOverSummary | undefined;

  constructor(code: string, summary?: RunOverSummary) {
    super(code);
    this.code = code;
    this.summary = summary;
  }
}

const isApiErrorBody = (val: unknown): val is ApiErrorResponse =>
  typeof val === 'object' &&
  val !== null &&
  'error' in val &&
  typeof val.error === 'string';

const requestJson = async <T>(
  url: string,
  init?: RequestInit
): Promise<T> => {
  const res = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });

  if (!res.ok) {
    const body: unknown = await res.json();
    if (isApiErrorBody(body)) {
      throw new ApiClientError(body.error, body.summary);
    }
    throw new ApiClientError(`http_${res.status}`);
  }
  const data: T = await res.json();
  return data;
};

export const createServerGameApi = (): GameApi => ({
  async init(): Promise<InitGameResponse> {
    return await requestJson<InitGameResponse>('/api/init');
  },

  async startRun(): Promise<StartRunResponse> {
    return await requestJson<StartRunResponse>('/api/run/start', {
      method: 'POST',
      body: JSON.stringify({}),
    });
  },

  async getRunLevel(): Promise<ClientLevel> {
    return await requestJson<ClientLevel>('/api/run/level');
  },

  async submitCarrots(
    level: number,
    carrots: Cell[],
    timedOut = false
  ): Promise<SubmitCarrotsResponse> {
    return await requestJson<SubmitCarrotsResponse>('/api/run/submit', {
      method: 'POST',
      body: JSON.stringify({ level, carrots, timedOut }),
    });
  },

  async continueRun(): Promise<ContinueRunResponse> {
    return await requestJson<ContinueRunResponse>('/api/run/continue', {
      method: 'POST',
      body: JSON.stringify({}),
    });
  },

  async getLeaderboard(scope: LeaderboardScope): Promise<LeaderboardResponse> {
    return await requestJson<LeaderboardResponse>(
      `/api/leaderboard?scope=${scope}`
    );
  },

  async getStats(): Promise<StatsResponse> {
    return await requestJson<StatsResponse>('/api/stats');
  },

  async getFeed(): Promise<FeedResponse> {
    return await requestJson<FeedResponse>('/api/feed');
  },

  async subscribeSubreddit(): Promise<SubscribeResponse> {
    return await requestJson<SubscribeResponse>('/api/subscribe', {
      method: 'POST',
      body: JSON.stringify({}),
    });
  },
});

export const serverGameApi: GameApi = createServerGameApi();
