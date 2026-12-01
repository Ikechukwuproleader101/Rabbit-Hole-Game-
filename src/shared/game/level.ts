import { config } from '../config';
import {
  applyCurveball,
  centerHoleFor,
  curveballText,
  selectTarget,
} from './curveballs';
import { difficultyFor, indexInSetFor, setIndexFor } from './difficulty';
import { cellKey, sameCell } from './grid';
import { generateMap } from './mapGen';
import { createRng, pick } from './rng';
import { pickSpawns } from './spawn';
import { Curveball, CurveballType, LevelData } from './types';

const CURVEBALL_TYPES: readonly CurveballType[] = [
  'cranky',
  'mirror',
  'social',
  'cavein',
];

const hasDistinctCells = (cells: readonly { row: number; col: number }[]) => {
  const seen = new Set<string>();
  for (const c of cells) {
    const k = cellKey(c);
    if (seen.has(k)) return false;
    seen.add(k);
  }
  return true;
};

export const buildLevel = (dateKey: string, level: number): LevelData => {
  const setIndex = setIndexFor(level);
  const indexInSet = indexInSetFor(level);
  const mapIndex = config.MAP_CHANGES_EVERY_LEVEL ? level - 1 : setIndex;
  const map = generateMap(dateKey, mapIndex);
  const { rabbits: rabbitCount, carrots, flashMs } = difficultyFor(level);

  for (let k = 0; k < 100; k++) {
    const rng = createRng(`${dateKey}:level:${level}:attempt:${k}`);
    const spawns = pickSpawns(map, rabbitCount, rng);

    if (indexInSet !== 3) {
      return {
        level,
        setIndex,
        indexInSet,
        map,
        rabbits: spawns,
        carrots,
        flashMs,
        curveball: null,
      };
    }

    const type = pick(rng, CURVEBALL_TYPES);
    const targetIndex = selectTarget(spawns, type);
    const startPos = spawns[targetIndex];
    if (!startPos) continue;

    if (type === 'social') {
      const rightMostIndex = selectTarget(spawns, 'cavein');
      if (rightMostIndex === targetIndex) continue;
    }

    if (type === 'cavein') {
      const center = centerHoleFor(map);
      if (sameCell(startPos, center)) continue;
    }

    const curveball: Curveball = {
      type,
      text: curveballText(type),
      targetIndex,
    };

    const finalPositions = applyCurveball(map, spawns, curveball);
    const movedPos = finalPositions[targetIndex];
    if (!movedPos) continue;
    if (sameCell(movedPos, startPos)) continue;
    if (!hasDistinctCells(finalPositions)) continue;

    return {
      level,
      setIndex,
      indexInSet,
      map,
      rabbits: spawns,
      carrots,
      flashMs,
      curveball,
    };
  }

  throw new Error(
    `Failed to build valid level for date=${dateKey}, level=${level} after 100 attempts`
  );
};
