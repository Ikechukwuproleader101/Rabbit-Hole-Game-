// Answer logic. In production only the server may import this.

import { cellKey, manhattan, sameCell } from './grid';
import { stepToward, walk } from './movement';
import { Cell, Curveball, CurveballType, GameMap } from './types';

export const curveballText = (type: CurveballType): string => {
  switch (type) {
    case 'cranky':
      return 'The top-most rabbit got cranky and moved 3 steps along the tunnel.';
    case 'mirror':
      return 'The bottom-most rabbit panicked and jumped to the horizontally mirrored hole.';
    case 'social':
      return 'The left-most rabbit got lonely and moved 1 step closer to the right-most rabbit along the shortest tunnel path.';
    case 'cavein':
      return "A tunnel collapsed! The right-most rabbit's hole is blocked, so it retreated 1 step toward the center of the board.";
  }
};

export const centerHoleFor = (map: GameMap): Cell => {
  const center: Cell = { row: 2, col: 2 };
  const first = map.holes[0];
  if (!first) {
    throw new Error('Map has no holes');
  }
  let best = first;
  let bestDist = manhattan(first, center);

  for (let i = 1; i < map.holes.length; i++) {
    const hole = map.holes[i];
    if (!hole) continue;
    const dist = manhattan(hole, center);
    if (
      dist < bestDist ||
      (dist === bestDist &&
        (hole.row < best.row ||
          (hole.row === best.row && hole.col < best.col)))
    ) {
      best = hole;
      bestDist = dist;
    }
  }
  return best;
};

const pickExtremum = (
  rabbits: readonly Cell[],
  isBetter: (candidate: Cell, current: Cell) => boolean
): number => {
  const first = rabbits[0];
  if (!first) {
    throw new Error('No rabbits to select target from');
  }
  let bestIndex = 0;
  let bestCell = first;

  for (let i = 1; i < rabbits.length; i++) {
    const candidate = rabbits[i];
    if (!candidate) continue;
    if (isBetter(candidate, bestCell)) {
      bestIndex = i;
      bestCell = candidate;
    }
  }
  return bestIndex;
};

export const selectTarget = (
  rabbits: readonly Cell[],
  type: CurveballType
): number => {
  switch (type) {
    case 'cranky':
      // top-most: smallest row, ties to smallest col
      return pickExtremum(
        rabbits,
        (a, b) => a.row < b.row || (a.row === b.row && a.col < b.col)
      );
    case 'mirror':
      // bottom-most: largest row, ties to smallest col
      return pickExtremum(
        rabbits,
        (a, b) => a.row > b.row || (a.row === b.row && a.col < b.col)
      );
    case 'social':
      // left-most: smallest col, ties to smallest row
      return pickExtremum(
        rabbits,
        (a, b) => a.col < b.col || (a.col === b.col && a.row < b.row)
      );
    case 'cavein':
      // right-most: largest col, ties to smallest row
      return pickExtremum(
        rabbits,
        (a, b) => a.col > b.col || (a.col === b.col && a.row < b.row)
      );
  }
};

const mirroredDestination = (map: GameMap, start: Cell): Cell => {
  const targetCol = map.size - 1 - start.col;
  const exact: Cell = { row: start.row, col: targetCol };
  if (map.holes.some((h) => sameCell(h, exact))) {
    return exact;
  }

  const rowHoles = map.holes.filter((h) => h.row === start.row);
  const firstRowHole = rowHoles[0];
  if (!firstRowHole) return start;

  let best = firstRowHole;
  let bestDist = Math.abs(firstRowHole.col - targetCol);
  for (let i = 1; i < rowHoles.length; i++) {
    const hole = rowHoles[i];
    if (!hole) continue;
    const dist = Math.abs(hole.col - targetCol);
    if (dist < bestDist || (dist === bestDist && hole.col < best.col)) {
      best = hole;
      bestDist = dist;
    }
  }
  return best;
};

export const applyCurveball = (
  map: GameMap,
  rabbits: readonly Cell[],
  curveball: Curveball
): Cell[] => {
  const result = rabbits.map((r) => ({ ...r }));
  const start = result[curveball.targetIndex];
  if (!start) {
    throw new Error(`Invalid targetIndex ${curveball.targetIndex}`);
  }

  let moved = start;
  switch (curveball.type) {
    case 'cranky':
      moved = walk(map, start, 3);
      break;
    case 'mirror':
      moved = mirroredDestination(map, start);
      break;
    case 'social': {
      const rightMostIndex = selectTarget(rabbits, 'cavein');
      const rightMost = rabbits[rightMostIndex];
      if (!rightMost) {
        throw new Error('Missing right-most rabbit');
      }
      moved = stepToward(map, start, rightMost);
      break;
    }
    case 'cavein': {
      const center = centerHoleFor(map);
      moved = stepToward(map, start, center);
      break;
    }
  }

  result[curveball.targetIndex] = moved;

  // Ensure every cell key remains well-formed
  void cellKey(moved);
  return result;
};
