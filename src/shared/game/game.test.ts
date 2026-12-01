import { describe, expect, it } from 'vitest';
import { config } from '../config';
import {
  applyCurveball,
  centerHoleFor,
  curveballText,
  selectTarget,
} from './curveballs';
import { difficultyFor, indexInSetFor, setIndexFor } from './difficulty';
import { cellKey, sameCell } from './grid';
import { buildLevel } from './level';
import { generateMap } from './mapGen';
import { MAZE_TEMPLATES, templateToGameMap } from './mazeTemplates';
import { distancesFrom, nextStep, stepToward, walk } from './movement';
import { resolveLevel } from './resolve';
import { applyLevelResult, newRun } from './run';
import { Cell, CurveballType, GameMap, LevelData, LevelResult } from './types';

describe('Phase 1: Rabbit Hole Game Logic & Curated Maze Templates', () => {
  it('1. Same date and level give identical maps, spawns and curveballs every time', () => {
    const a = buildLevel('2026-11-25', 3);
    const b = buildLevel('2026-11-25', 3);
    expect(a).toEqual(b);
  });

  it('2. Every curated template in MAZE_TEMPLATES is valid, distinct, and 100% connected', () => {
    expect(MAZE_TEMPLATES.length).toBeGreaterThanOrEqual(5);

    const seenTemplateIds = new Set<string>();
    for (const template of MAZE_TEMPLATES) {
      expect(seenTemplateIds.has(template.id)).toBe(false);
      seenTemplateIds.add(template.id);

      const map = templateToGameMap(template);
      expect(map.holes.length).toBeGreaterThanOrEqual(config.HOLES_MIN);
      expect(map.holes.length).toBeLessThanOrEqual(config.HOLES_MAX);

      const holeKeys = new Set(map.holes.map(cellKey));
      expect(holeKeys.size).toBe(map.holes.length);

      const seenLinks = new Set<string>();
      for (const [u, v] of map.links) {
        expect(holeKeys.has(cellKey(u))).toBe(true);
        expect(holeKeys.has(cellKey(v))).toBe(true);

        const ku = cellKey(u);
        const kv = cellKey(v);
        const edge = ku < kv ? `${ku}|${kv}` : `${kv}|${ku}`;
        expect(seenLinks.has(edge)).toBe(false);
        seenLinks.add(edge);
      }

      const first = map.holes[0];
      expect(first).toBeDefined();
      if (first) {
        const dists = distancesFrom(map, first);
        expect(Object.keys(dists).length).toBe(map.holes.length);
      }
    }
  });

  it('3. Movement priority (UP, RIGHT, DOWN, LEFT) and dead-end backtracking', () => {
    const crossMap: GameMap = {
      size: 5,
      connectorStyle: 1,
      holes: [
        { row: 1, col: 2 },
        { row: 2, col: 3 },
        { row: 3, col: 2 },
        { row: 2, col: 1 },
        { row: 2, col: 2 },
      ],
      links: [
        [{ row: 2, col: 2 }, { row: 1, col: 2 }],
        [{ row: 2, col: 2 }, { row: 2, col: 3 }],
        [{ row: 2, col: 2 }, { row: 3, col: 2 }],
        [{ row: 2, col: 2 }, { row: 2, col: 1 }],
      ],
    };

    expect(nextStep(crossMap, { row: 2, col: 2 }, null)).toEqual({
      row: 1,
      col: 2,
    });
    expect(
      nextStep(crossMap, { row: 2, col: 2 }, { row: 1, col: 2 })
    ).toEqual({ row: 2, col: 3 });

    const lineMap: GameMap = {
      size: 5,
      connectorStyle: 1,
      holes: [
        { row: 2, col: 0 },
        { row: 2, col: 1 },
        { row: 2, col: 2 },
      ],
      links: [
        [{ row: 2, col: 0 }, { row: 2, col: 1 }],
        [{ row: 2, col: 1 }, { row: 2, col: 2 }],
      ],
    };
    expect(walk(lineMap, { row: 2, col: 0 }, 3)).toEqual({ row: 2, col: 1 });
    expect(stepToward(lineMap, { row: 2, col: 0 }, { row: 2, col: 2 })).toEqual({
      row: 2,
      col: 1,
    });
  });

  it('4. Every curveball type gives a valid distinct answer on levels 3, 6, 9 across 200 seeds', () => {
    const types: readonly CurveballType[] = [
      'cranky',
      'mirror',
      'social',
      'cavein',
    ];
    for (let i = 0; i < 200; i++) {
      const dateKey = `2026-03-${String((i % 28) + 1).padStart(2, '0')}`;
      for (const lvl of [3, 6, 9]) {
        const data = buildLevel(dateKey, lvl);
        expect(data.curveball).not.toBeNull();
        if (data.curveball) {
          const moved = applyCurveball(data.map, data.rabbits, data.curveball);
          const idx = data.curveball.targetIndex;
          const start = data.rabbits[idx];
          const end = moved[idx];
          expect(start).toBeDefined();
          expect(end).toBeDefined();
          if (start && end) {
            expect(sameCell(start, end)).toBe(false);
          }
          expect(new Set(moved.map(cellKey)).size).toBe(moved.length);
        }
      }
    }

    const sampleMap = generateMap('2026-11-25', 0);
    const spawns = sampleMap.holes.slice(0, 4);
    for (const type of types) {
      const targetIndex = selectTarget(spawns, type);
      const result = applyCurveball(sampleMap, spawns, {
        type,
        text: curveballText(type),
        targetIndex,
      });
      expect(result.length).toBe(spawns.length);
    }

    const center = centerHoleFor(sampleMap);
    expect(sampleMap.holes.some((h) => sameCell(h, center))).toBe(true);
  });

  it('5. resolveLevel: pass, miss, duplicate carrots ignored, too many carrots throws', () => {
    const lvl1 = buildLevel('2026-11-25', 1);
    const passRes = resolveLevel(lvl1, lvl1.rabbits);
    expect(passRes.passed).toBe(true);
    expect(passRes.missed).toBe(0);

    const shortCarrots = lvl1.rabbits.slice(0, lvl1.rabbits.length - 1);
    const missRes = resolveLevel(lvl1, shortCarrots);
    expect(missRes.passed).toBe(false);
    expect(missRes.missed).toBe(1);

    const first = lvl1.rabbits[0];
    const second = lvl1.rabbits[1];
    if (first && second) {
      const dupRes = resolveLevel(lvl1, [first, first, second]);
      expect(dupRes.missed).toBe(1);
    }

    const extraCarrots: Cell[] = [...lvl1.rabbits, { row: 0, col: 0 }];
    expect(() => resolveLevel(lvl1, extraCarrots)).toThrow();
  });

  it('6. Difficulty table, per-level template rotation, and curveball levels', () => {
    expect(difficultyFor(1)).toEqual({ rabbits: 3, carrots: 3, flashMs: 1300 });
    expect(difficultyFor(2)).toEqual({ rabbits: 4, carrots: 4, flashMs: 1000 });
    expect(difficultyFor(3)).toEqual({ rabbits: 4, carrots: 4, flashMs: 1000 });

    const d4 = difficultyFor(4);
    expect(d4.rabbits).toBe(5);
    expect(d4.carrots).toBe(5);
    expect(d4.flashMs).toBe(900);

    expect(setIndexFor(1)).toBe(0);
    expect(setIndexFor(3)).toBe(0);
    expect(setIndexFor(4)).toBe(1);
    expect(indexInSetFor(1)).toBe(1);
    expect(indexInSetFor(2)).toBe(2);
    expect(indexInSetFor(3)).toBe(3);

    const l1 = buildLevel('2026-11-25', 1);
    const l2 = buildLevel('2026-11-25', 2);
    const l3 = buildLevel('2026-11-25', 3);
    const l4 = buildLevel('2026-11-25', 4);
    const l6 = buildLevel('2026-11-25', 6);
    const l9 = buildLevel('2026-11-25', 9);

    expect(l1.map).not.toEqual(l2.map);
    expect(l2.map).not.toEqual(l3.map);
    expect(l4.map).not.toEqual(l3.map);
    expect(l1.curveball).toBeNull();
    expect(l2.curveball).toBeNull();
    expect(l3.curveball).not.toBeNull();
    expect(l6.curveball).not.toBeNull();
    expect(l9.curveball).not.toBeNull();
  });

  it('7. Run rules: passing advances level, any miss immediately fails with no saving', () => {
    const l1 = buildLevel('2026-11-25', 1);
    const l2 = buildLevel('2026-11-25', 2);

    const makeResult = (data: LevelData, missedCount: number): LevelResult => ({
      finalPositions: data.rabbits,
      caught: data.rabbits.map((_, idx) => idx >= missedCount),
      missed: missedCount,
      passed: missedCount === 0,
    });

    const passed = applyLevelResult(newRun(), makeResult(l1, 0));
    expect(passed.outcome).toBe('passed');
    expect(passed.run.level).toBe(2);
    expect(passed.run.status).toBe('playing');

    const oneMiss = applyLevelResult(passed.run, makeResult(l2, 1));
    expect(oneMiss.outcome).toBe('failed');
    expect(oneMiss.run.status).toBe('over');
    expect(oneMiss.run.level).toBe(2);
  });
});
