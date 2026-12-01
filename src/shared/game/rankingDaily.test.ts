import { describe, expect, it } from 'vitest';
import { daysBetween, previousDateKey, puzzleNumber } from './daily';
import { decodeRankValue, rankValue } from './ranking';

describe('Phase 6 shared helpers: ranking & daily', () => {
  it('rankValue encodes and decodes round-trip, prioritizing levelReached over score', () => {
    const lowLvlHighScore = rankValue(3, 999);
    const highLvlLowScore = rankValue(4, 0);
    expect(highLvlLowScore).toBeGreaterThan(lowLvlHighScore);

    const sameLvlLower = rankValue(5, 10);
    const sameLvlHigher = rankValue(5, 11);
    expect(sameLvlHigher).toBeGreaterThan(sameLvlLower);

    expect(decodeRankValue(rankValue(12, 47))).toEqual({
      levelReached: 12,
      score: 47,
    });
  });

  it('puzzleNumber counts UTC days from launchDate starting at #1', () => {
    expect(daysBetween('2026-11-25', '2026-11-25')).toBe(0);
    expect(puzzleNumber('2026-11-25', '2026-11-25')).toBe(1);
    expect(puzzleNumber('2026-11-28', '2026-11-25')).toBe(4);
    expect(previousDateKey('2026-11-01')).toBe('2026-10-31');
  });
});
