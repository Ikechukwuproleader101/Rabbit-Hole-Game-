import { cellKey } from '../../shared/game/grid';
import { linkedNeighbours } from '../../shared/game/movement';
import { createRng } from '../../shared/game/rng';
import { Cell, ConnectorStyle, GameMap } from '../../shared/game/types';

export const svgCenter = (index: number): number => index * 100 + 50;

export type TunnelSides = {
  up: boolean;
  right: boolean;
  down: boolean;
  left: boolean;
};

export type TunnelTileType = 'end' | 'straight' | 'corner' | 'T' | 'cross';

export type TunnelRotation = 0 | 90 | 180 | 270;

export type TunnelTile = {
  cell: Cell;
  sides: TunnelSides;
  degree: number;
  type: TunnelTileType;
  rotation: TunnelRotation;
  flip: boolean;
  style: ConnectorStyle;
};

const classifyByDegree = (
  sides: TunnelSides,
  degree: number
): { type: TunnelTileType; rotation: TunnelRotation } => {
  const { up, right, down, left } = sides;
  if (degree >= 4) return { type: 'cross', rotation: 0 };
  if (degree === 3) {
    if (!left) return { type: 'T', rotation: 0 };
    if (!up) return { type: 'T', rotation: 90 };
    if (!right) return { type: 'T', rotation: 180 };
    return { type: 'T', rotation: 270 };
  }
  if (degree === 2) {
    if (up && down) return { type: 'straight', rotation: 0 };
    if (left && right) return { type: 'straight', rotation: 90 };
    if (up && right) return { type: 'corner', rotation: 0 };
    if (right && down) return { type: 'corner', rotation: 90 };
    if (down && left) return { type: 'corner', rotation: 180 };
    return { type: 'corner', rotation: 270 };
  }
  if (up) return { type: 'end', rotation: 0 };
  if (right) return { type: 'end', rotation: 90 };
  if (down) return { type: 'end', rotation: 180 };
  if (left) return { type: 'end', rotation: 270 };
  return { type: 'end', rotation: 0 };
};

export const buildTunnelTiles = (
  map: GameMap,
  seedKey = 'default'
): TunnelTile[] => {
  return map.holes.map((cell) => {
    const neighbours = linkedNeighbours(map, cell);
    const sides: TunnelSides = {
      up: neighbours.some((n) => n.row < cell.row),
      right: neighbours.some((n) => n.col > cell.col && n.row === cell.row),
      down: neighbours.some((n) => n.row > cell.row),
      left: neighbours.some((n) => n.col < cell.col && n.row === cell.row),
    };

    // Keep track of canonical hole key
    void cellKey(cell);

    const degree = neighbours.length;
    const { type, rotation } = classifyByDegree(sides, degree);
    const rng = createRng(
      `${seedKey}:tile:${cell.row},${cell.col}:${map.connectorStyle}`
    );
    const flip = rng() < 0.5;

    return {
      cell,
      sides,
      degree,
      type,
      rotation,
      flip,
      style: map.connectorStyle,
    };
  });
};
