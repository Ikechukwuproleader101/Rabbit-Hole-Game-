import {
  Cell,
  CurveballType,
  GameMap,
  LevelResult,
  RunState,
} from './game/types';
import type { LevelOutcome } from './game/run';

export type ClientLevel = {
  level: number;
  setIndex: number;
  indexInSet: 1 | 2 | 3;
  map: GameMap;
  rabbits: Cell[];
  carrots: number;
  flashMs: number;
  twistText: string | null;
};

export type RunSummary = RunState;

export type LevelRecord = {
  level: number;
  rabbits: number;
  caught: number;
  curveballType: CurveballType | null;
};

export type RunOverSummary = {
  levelReached: number;
  score: number;
  bestLevel: number;
  streak: number;
  history: LevelRecord[];
  nextStartLevel?: number | undefined;
  timedOut?: boolean | undefined;
};

export type InitGameResponse = {
  dateKey: string;
  puzzleNumber: number;
  loggedIn: boolean;
  username: string | null;
  bestLevel: number;
  streak: number;
  run: RunSummary | null;
  subredditName?: string | null | undefined;
  nextStartLevel?: number | undefined;
};

export type StartRunResponse = {
  run: RunSummary;
  level: ClientLevel;
};

export type SubmitCarrotsRequest = {
  level: number;
  carrots: Cell[];
  timedOut?: boolean | undefined;
};

export type SubscribeResponse = {
  subscribed: boolean;
};

export type SubmitCarrotsResponse = {
  result: LevelResult;
};

export type ContinueRunResponse = {
  run: RunSummary;
  outcome: LevelOutcome;
  next: ClientLevel | null;
  summary: RunOverSummary | null;
};

export type ApiErrorCode =
  | 'not_in_run'
  | 'wrong_level'
  | 'already_submitted'
  | 'invalid_carrots'
  | 'already_played'
  | 'no_pending_result';

export type ApiErrorResponse = {
  error: ApiErrorCode | string;
  summary?: RunOverSummary | undefined;
};

export type LeaderboardScope = 'today' | 'all';

export type LeaderboardEntry = {
  rank: number;
  username: string;
  levelReached: number;
  score: number;
};

export type LeaderboardResponse = {
  scope: LeaderboardScope;
  top: LeaderboardEntry[];
  own: LeaderboardEntry | null;
};

export type LevelStatsEntry = {
  level: number;
  attempts: number;
  passes: number;
  curveballType?: CurveballType | undefined;
};

export type StatsResponse = {
  dateKey: string;
  runs: number;
  levels: LevelStatsEntry[];
};

export type FeedItem = {
  username: string;
  level: number;
  at: number;
};

export type FeedResponse = {
  enabled: boolean;
  items: FeedItem[];
};
