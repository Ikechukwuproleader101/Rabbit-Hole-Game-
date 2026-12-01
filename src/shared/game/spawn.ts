import { Rng, shuffle } from './rng';
import { Cell, GameMap } from './types';

export const pickSpawns = (
  map: GameMap,
  count: number,
  rng: Rng
): Cell[] => {
  if (map.holes.length <= 1) {
    throw new Error('Map must have more than 1 hole for spawning');
  }
  const capped = Math.min(count, map.holes.length - 1);
  return shuffle(rng, map.holes).slice(0, capped);
};
