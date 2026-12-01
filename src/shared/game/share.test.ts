import { describe, expect, it } from 'vitest';
import type { RunOverSummary } from '../api';
import { buildShareText } from './share';

describe('Phase 8: Share Text Generator', () => {
  it('formats short runs with green caught, red missed, and 3-digit padded puzzle number', () => {
    const summary: RunOverSummary = {
      levelReached: 4,
      score: 17,
      bestLevel: 4,
      streak: 3,
      history: [
        { level: 1, rabbits: 3, caught: 3, curveballType: null },
        { level: 2, rabbits: 4, caught: 4, curveballType: null },
        {
          level: 3,
          rabbits: 4,
          caught: 3,
          curveballType: 'cranky',
        },
        { level: 4, rabbits: 5, caught: 4, curveballType: null },
      ],
    };

    const text = buildShareText(summary, 12);
    expect(text).toBe(
      [
        'Rabbit Hole #012 🥕',
        'Level 1: 🟩🟩🟩',
        'Level 2: 🟩🟩🟩🟩',
        'Level 3 (Cranky Shift): 🟩🟩🟩🟥',
        'Level 4: 🟩🟩🟩🟩🟥',
        'Reached Level 4 | Score 17',
      ].join('\n')
    );

    const p1 = buildShareText(summary, 1);
    expect(p1.startsWith('Rabbit Hole #001 🥕')).toBe(true);
  });

  it('truncates runs longer than 12 levels to first 4, ..., and last 4 without leaking coordinates', () => {
    const history = Array.from({ length: 14 }, (_, idx) => {
      const lvl = idx + 1;
      return {
        level: lvl,
        rabbits: 4,
        caught: lvl === 14 ? 2 : 4,
        curveballType: lvl % 3 === 0 ? ('mirror' as const) : null,
      };
    });

    const summary: RunOverSummary = {
      levelReached: 14,
      score: 54,
      bestLevel: 14,
      streak: 5,
      history,
    };

    const text = buildShareText(summary, 7);
    const lines = text.split('\n');
    // header + 4 + '...' + 4 + footer = 11 lines
    expect(lines.length).toBe(11);
    expect(lines[5]).toBe('...');
    expect(lines[1]).toContain('Level 1:');
    expect(lines[4]).toContain('Level 4:');
    expect(lines[6]).toContain('Level 11:');
    expect(lines[9]).toContain('Level 14: 🟩🟩🟥🟥');
    expect(lines[10]).toBe('Reached Level 14 | Score 54');
    // No coordinate pairs or stray digits
    expect(text).not.toMatch(/\(\d+,\s*\d+\)/);
  });
});
