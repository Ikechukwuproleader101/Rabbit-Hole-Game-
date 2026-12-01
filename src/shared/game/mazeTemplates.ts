import { Cell, ConnectorStyle, GameMap, Link } from './types';

export type MazeHoleDef = {
  id: string;
  r: number;
  c: number;
};

export type MazeTemplate = {
  id: string;
  connectorStyle: ConnectorStyle;
  holes: readonly MazeHoleDef[];
  edges: readonly [string, string][];
};

export const MAZE_TEMPLATES: readonly MazeTemplate[] = [
  {
    id: 'classic_grid',
    connectorStyle: 2,
    holes: [
      { id: 'h00', r: 0, c: 0 },
      { id: 'h02', r: 0, c: 2 },
      { id: 'h04', r: 0, c: 4 },
      { id: 'h11', r: 1, c: 1 },
      { id: 'h13', r: 1, c: 3 },
      { id: 'h20', r: 2, c: 0 },
      { id: 'h22', r: 2, c: 2 },
      { id: 'h24', r: 2, c: 4 },
      { id: 'h31', r: 3, c: 1 },
      { id: 'h33', r: 3, c: 3 },
      { id: 'h40', r: 4, c: 0 },
      { id: 'h42', r: 4, c: 2 },
      { id: 'h44', r: 4, c: 4 },
    ],
    edges: [
      ['h00', 'h02'],
      ['h02', 'h04'],
      ['h00', 'h20'],
      ['h20', 'h40'],
      ['h02', 'h22'],
      ['h22', 'h42'],
      ['h04', 'h24'],
      ['h24', 'h44'],
      ['h11', 'h13'],
      ['h11', 'h31'],
      ['h13', 'h33'],
      ['h31', 'h33'],
      ['h31', 'h40'],
      ['h20', 'h22'],
      ['h22', 'h24'],
      ['h40', 'h42'],
      ['h42', 'h44'],
    ],
  },
  {
    id: 'twin_loops',
    connectorStyle: 3,
    holes: [
      { id: 'h00', r: 0, c: 0 },
      { id: 'h01', r: 0, c: 1 },
      { id: 'h03', r: 0, c: 3 },
      { id: 'h04', r: 0, c: 4 },
      { id: 'h10', r: 1, c: 0 },
      { id: 'h12', r: 1, c: 2 },
      { id: 'h14', r: 1, c: 4 },
      { id: 'h21', r: 2, c: 1 },
      { id: 'h22', r: 2, c: 2 },
      { id: 'h23', r: 2, c: 3 },
      { id: 'h30', r: 3, c: 0 },
      { id: 'h32', r: 3, c: 2 },
      { id: 'h34', r: 3, c: 4 },
      { id: 'h40', r: 4, c: 0 },
      { id: 'h41', r: 4, c: 1 },
      { id: 'h43', r: 4, c: 3 },
      { id: 'h44', r: 4, c: 4 },
    ],
    edges: [
      ['h00', 'h01'],
      ['h00', 'h10'],
      ['h01', 'h12'],
      ['h10', 'h21'],
      ['h12', 'h22'],
      ['h21', 'h22'],
      ['h03', 'h04'],
      ['h04', 'h14'],
      ['h03', 'h12'],
      ['h14', 'h23'],
      ['h22', 'h23'],
      ['h21', 'h30'],
      ['h30', 'h40'],
      ['h40', 'h41'],
      ['h41', 'h32'],
      ['h22', 'h32'],
      ['h23', 'h34'],
      ['h34', 'h44'],
      ['h43', 'h44'],
      ['h32', 'h43'],
    ],
  },
  {
    id: 'serpent_tunnel',
    connectorStyle: 1,
    holes: [
      { id: 'h00', r: 0, c: 0 },
      { id: 'h01', r: 0, c: 1 },
      { id: 'h02', r: 0, c: 2 },
      { id: 'h03', r: 0, c: 3 },
      { id: 'h04', r: 0, c: 4 },
      { id: 'h14', r: 1, c: 4 },
      { id: 'h20', r: 2, c: 0 },
      { id: 'h21', r: 2, c: 1 },
      { id: 'h22', r: 2, c: 2 },
      { id: 'h23', r: 2, c: 3 },
      { id: 'h24', r: 2, c: 4 },
      { id: 'h30', r: 3, c: 0 },
      { id: 'h40', r: 4, c: 0 },
      { id: 'h41', r: 4, c: 1 },
      { id: 'h42', r: 4, c: 2 },
      { id: 'h43', r: 4, c: 3 },
      { id: 'h44', r: 4, c: 4 },
    ],
    edges: [
      ['h00', 'h01'],
      ['h01', 'h02'],
      ['h02', 'h03'],
      ['h03', 'h04'],
      ['h04', 'h14'],
      ['h14', 'h24'],
      ['h24', 'h23'],
      ['h23', 'h22'],
      ['h22', 'h21'],
      ['h21', 'h20'],
      ['h20', 'h30'],
      ['h30', 'h40'],
      ['h40', 'h41'],
      ['h41', 'h42'],
      ['h42', 'h43'],
      ['h43', 'h44'],
    ],
  },
  {
    id: 'diamond_vault',
    connectorStyle: 4,
    holes: [
      { id: 'h02', r: 0, c: 2 },
      { id: 'h11', r: 1, c: 1 },
      { id: 'h12', r: 1, c: 2 },
      { id: 'h13', r: 1, c: 3 },
      { id: 'h20', r: 2, c: 0 },
      { id: 'h21', r: 2, c: 1 },
      { id: 'h22', r: 2, c: 2 },
      { id: 'h23', r: 2, c: 3 },
      { id: 'h24', r: 2, c: 4 },
      { id: 'h31', r: 3, c: 1 },
      { id: 'h32', r: 3, c: 2 },
      { id: 'h33', r: 3, c: 3 },
      { id: 'h42', r: 4, c: 2 },
    ],
    edges: [
      ['h02', 'h11'],
      ['h02', 'h12'],
      ['h02', 'h13'],
      ['h11', 'h20'],
      ['h11', 'h12'],
      ['h12', 'h13'],
      ['h13', 'h24'],
      ['h20', 'h21'],
      ['h21', 'h22'],
      ['h22', 'h23'],
      ['h23', 'h24'],
      ['h12', 'h22'],
      ['h22', 'h32'],
      ['h20', 'h31'],
      ['h31', 'h32'],
      ['h32', 'h33'],
      ['h24', 'h33'],
      ['h31', 'h42'],
      ['h32', 'h42'],
      ['h33', 'h42'],
    ],
  },
  {
    id: 'spiral_burrow',
    connectorStyle: 5,
    holes: [
      { id: 'h00', r: 0, c: 0 },
      { id: 'h02', r: 0, c: 2 },
      { id: 'h04', r: 0, c: 4 },
      { id: 'h10', r: 1, c: 0 },
      { id: 'h12', r: 1, c: 2 },
      { id: 'h14', r: 1, c: 4 },
      { id: 'h21', r: 2, c: 1 },
      { id: 'h22', r: 2, c: 2 },
      { id: 'h23', r: 2, c: 3 },
      { id: 'h30', r: 3, c: 0 },
      { id: 'h34', r: 3, c: 4 },
      { id: 'h40', r: 4, c: 0 },
      { id: 'h42', r: 4, c: 2 },
      { id: 'h44', r: 4, c: 4 },
    ],
    edges: [
      ['h00', 'h02'],
      ['h02', 'h04'],
      ['h00', 'h10'],
      ['h10', 'h30'],
      ['h30', 'h40'],
      ['h40', 'h42'],
      ['h42', 'h44'],
      ['h44', 'h34'],
      ['h34', 'h14'],
      ['h14', 'h04'],
      ['h02', 'h12'],
      ['h12', 'h22'],
      ['h21', 'h22'],
      ['h22', 'h23'],
      ['h21', 'h30'],
      ['h23', 'h34'],
    ],
  },
];

export const templateToGameMap = (template: MazeTemplate): GameMap => {
  const byId = new Map<string, Cell>();
  const holes: Cell[] = template.holes.map((h) => {
    const cell: Cell = { row: h.r, col: h.c };
    byId.set(h.id, cell);
    return cell;
  });

  const links: Link[] = [];
  for (const [idA, idB] of template.edges) {
    const a = byId.get(idA);
    const b = byId.get(idB);
    if (a && b) {
      links.push([a, b]);
    }
  }

  return {
    size: 5,
    holes,
    links,
    connectorStyle: template.connectorStyle,
  };
};
