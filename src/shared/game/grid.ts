import { config } from '../config';
import { Cell } from './types';

// Fixed priority order: UP, RIGHT, DOWN, LEFT
const DIRECTIONS: readonly Cell[] = [
  { row: -1, col: 0 },
  { row: 0, col: 1 },
  { row: 1, col: 0 },
  { row: 0, col: -1 },
];

export const neighbours = (cell: Cell): Cell[] => {
  const out: Cell[] = [];
  for (const d of DIRECTIONS) {
    const row = cell.row + d.row;
    const col = cell.col + d.col;
    if (
      row >= 0 &&
      row < config.GRID_SIZE &&
      col >= 0 &&
      col < config.GRID_SIZE
    ) {
      out.push({ row, col });
    }
  }
  return out;
};

export const cellKey = (cell: Cell): string => `${cell.row},${cell.col}`;

export const sameCell = (a: Cell, b: Cell): boolean =>
  a.row === b.row && a.col === b.col;

export const manhattan = (a: Cell, b: Cell): number =>
  Math.abs(a.row - b.row) + Math.abs(a.col - b.col);
