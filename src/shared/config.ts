export type PlacementCompleteMode =
  | 'auto_on_last_carrot'
  | 'twist_button_confirms';

export type RevealMode = 'run_ending_only' | 'every_level';

export type ResumePolicy = 'restart_level' | 'forfeit_level';

export type GameConfig = {
  GRID_SIZE: number;
  HOLES_MIN: number;
  HOLES_MAX: number;
  EXTRA_LINK_CHANCE: number;
  LEVELS_PER_SET: number;
  MAP_CHANGES_EVERY_LEVEL: boolean;
  LEVEL_TABLE: readonly {
    readonly rabbits: number;
    readonly carrots: number;
    readonly flashMs: number;
  }[];
  RABBITS_PER_SET_GROWTH: number;
  RABBITS_MAX: number;
  FLASH_DROP_MS_PER_SET: number;
  FLASH_MIN_MS: number;
  SCORE_PER_CAUGHT_RABBIT: number;
  // Phase 3-5 flags
  PLACEMENT_COMPLETE_MODE: PlacementCompleteMode;
  SPLASH_ENTRY: 'tap';
  READY_MODE: 'auto';
  REVEAL_MODE: RevealMode;
  ONE_ATTEMPT_PER_DAY: boolean;
  // Phase 6-8 flags
  RESUME_POLICY: ResumePolicy;
  LEADERBOARD_SCOPE: 'subreddit';
  FEED_ENABLED: boolean;
  SPLASH_SHOW_DAILY_INFO: boolean;
  // Timings (ms)
  LEVEL_TEXT_MS: number;
  POP_IN_MS: number;
  POP_OUT_MS: number;
  STAGGER_MS: number;
  PLACEMENT_AUTO_DELAY_MS: number;
  RESOLVE_STAGGER_MS: number;
  RESULT_HOLD_MS: number;
  REVEAL_HOLD_MS: number;
  LEVEL_TIMER_MS: number;
};

export const config: GameConfig = {
  GRID_SIZE: 5,
  HOLES_MIN: 12,
  HOLES_MAX: 17,
  EXTRA_LINK_CHANCE: 0.18,
  LEVELS_PER_SET: 3,
  MAP_CHANGES_EVERY_LEVEL: true,
  LEVEL_TABLE: [
    { rabbits: 3, carrots: 3, flashMs: 1300 },
    { rabbits: 4, carrots: 4, flashMs: 1000 },
    { rabbits: 4, carrots: 4, flashMs: 1000 },
  ],
  RABBITS_PER_SET_GROWTH: 1,
  RABBITS_MAX: 7,
  FLASH_DROP_MS_PER_SET: 100,
  FLASH_MIN_MS: 600,
  SCORE_PER_CAUGHT_RABBIT: 1,
  PLACEMENT_COMPLETE_MODE: 'auto_on_last_carrot',
  SPLASH_ENTRY: 'tap',
  READY_MODE: 'auto',
  REVEAL_MODE: 'run_ending_only',
  ONE_ATTEMPT_PER_DAY: false,
  RESUME_POLICY: 'restart_level',
  LEADERBOARD_SCOPE: 'subreddit',
  FEED_ENABLED: true,
  SPLASH_SHOW_DAILY_INFO: false,
  LEVEL_TEXT_MS: 1500,
  POP_IN_MS: 140,
  POP_OUT_MS: 140,
  STAGGER_MS: 100,
  PLACEMENT_AUTO_DELAY_MS: 600,
  RESOLVE_STAGGER_MS: 150,
  RESULT_HOLD_MS: 1200,
  REVEAL_HOLD_MS: 2000,
  LEVEL_TIMER_MS: 60000,
};
