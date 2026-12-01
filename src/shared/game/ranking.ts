const SCORE_BUCKET = 1_000_000;

export type DecodedRank = {
  levelReached: number;
  score: number;
};

// rankValue: higher is better. Score must stay below 1,000,000.
export const rankValue = (levelReached: number, score: number): number =>
  levelReached * SCORE_BUCKET + Math.min(Math.max(0, score), SCORE_BUCKET - 1);

export const decodeRankValue = (value: number): DecodedRank => {
  const safe = Math.max(0, Math.floor(value));
  const levelReached = Math.floor(safe / SCORE_BUCKET);
  const score = safe % SCORE_BUCKET;
  return { levelReached, score };
};
