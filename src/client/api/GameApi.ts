import type {
  ClientLevel,
  ContinueRunResponse,
  FeedResponse,
  InitGameResponse,
  LeaderboardResponse,
  LeaderboardScope,
  StartRunResponse,
  StatsResponse,
  SubmitCarrotsResponse,
  SubscribeResponse,
} from '../../shared/api';
import type { Cell } from '../../shared/game/types';

export type { ClientLevel };

export type GameApi = {
  init(): Promise<InitGameResponse>;
  startRun(): Promise<StartRunResponse>;
  getRunLevel(): Promise<ClientLevel>;
  submitCarrots(
    level: number,
    carrots: Cell[],
    timedOut?: boolean
  ): Promise<SubmitCarrotsResponse>;
  continueRun(): Promise<ContinueRunResponse>;
  getLeaderboard(scope: LeaderboardScope): Promise<LeaderboardResponse>;
  getStats(): Promise<StatsResponse>;
  getFeed(): Promise<FeedResponse>;
  subscribeSubreddit?(): Promise<SubscribeResponse>;
};
