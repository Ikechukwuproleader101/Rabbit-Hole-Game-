// Answer logic. In production only the server may import this.

import { applyCurveball } from './curveballs';
import { cellKey } from './grid';
import { Cell, LevelData, LevelResult } from './types';

export const resolveLevel = (
  levelData: LevelData,
  carrots: readonly Cell[]
): LevelResult => {
  if (carrots.length > levelData.carrots) {
    throw new Error(
      `Too many carrots placed: got ${carrots.length}, max ${levelData.carrots}`
    );
  }

  const finalPositions = levelData.curveball
    ? applyCurveball(levelData.map, levelData.rabbits, levelData.curveball)
    : levelData.rabbits.map((r) => ({ ...r }));

  const carrotSet = new Set<string>(carrots.map((c) => cellKey(c)));
  const caught = finalPositions.map((pos) => carrotSet.has(cellKey(pos)));
  const missed = caught.filter((ok) => !ok).length;

  return {
    finalPositions,
    caught,
    missed,
    passed: missed === 0,
  };
};
