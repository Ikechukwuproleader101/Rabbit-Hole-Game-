import { cellKey, sameCell } from './grid';
import { Cell, GameMap } from './types';

// Requirement 3 direction priority: UP (row < curr), RIGHT (col > curr), DOWN (row > curr), LEFT (col < curr)
const directionBucket = (curr: Cell, target: Cell): number => {
  if (target.row < curr.row) return 0;
  if (target.col > curr.col) return 1;
  if (target.row > curr.row) return 2;
  return 3;
};

export const linkedNeighbours = (map: GameMap, cell: Cell): Cell[] => {
  const seen = new Set<string>();
  const adj: Cell[] = [];

  for (const [a, b] of map.links) {
    if (sameCell(a, cell)) {
      const k = cellKey(b);
      if (!seen.has(k)) {
        seen.add(k);
        adj.push(b);
      }
    } else if (sameCell(b, cell)) {
      const k = cellKey(a);
      if (!seen.has(k)) {
        seen.add(k);
        adj.push(a);
      }
    }
  }

  return adj.sort((n1, n2) => {
    const b1 = directionBucket(cell, n1);
    const b2 = directionBucket(cell, n2);
    if (b1 !== b2) return b1 - b2;
    if (n1.row !== n2.row) return n1.row - n2.row;
    return n1.col - n2.col;
  });
};

export const nextStep = (
  map: GameMap,
  at: Cell,
  previous: Cell | null
): Cell => {
  const adj = linkedNeighbours(map, at);
  if (adj.length === 0) return at;

  for (const n of adj) {
    if (!previous || !sameCell(n, previous)) {
      return n;
    }
  }
  // Dead end: only linked neighbour is previous
  return previous ?? at;
};

export const walk = (map: GameMap, start: Cell, steps: number): Cell => {
  let at = start;
  let previous: Cell | null = null;
  for (let i = 0; i < steps; i++) {
    const next = nextStep(map, at, previous);
    previous = at;
    at = next;
  }
  return at;
};

export const distancesFrom = (
  map: GameMap,
  target: Cell
): Record<string, number> => {
  const dist: Record<string, number> = { [cellKey(target)]: 0 };
  const queue: Cell[] = [target];
  let head = 0;

  while (head < queue.length) {
    const cur = queue[head];
    head += 1;
    if (!cur) continue;
    const curDist = dist[cellKey(cur)] ?? 0;

    for (const n of linkedNeighbours(map, cur)) {
      const k = cellKey(n);
      if (dist[k] === undefined) {
        dist[k] = curDist + 1;
        queue.push(n);
      }
    }
  }

  return dist;
};

export const stepToward = (map: GameMap, from: Cell, target: Cell): Cell => {
  if (sameCell(from, target)) return from;
  const dist = distancesFrom(map, target);
  const fromDist = dist[cellKey(from)];
  if (fromDist === undefined) return from;

  for (const n of linkedNeighbours(map, from)) {
    if (dist[cellKey(n)] === fromDist - 1) {
      return n;
    }
  }
  return from;
};
