import { describe, expect, it } from 'vitest';
import { cellKey } from '../../shared/game/grid';
import { generateMap } from '../../shared/game/mapGen';
import { linkedNeighbours } from '../../shared/game/movement';
import { buildTunnelTiles, TunnelSides } from './tunnels';

const sideCount = (s: TunnelSides): number =>
  (s.up ? 1 : 0) + (s.right ? 1 : 0) + (s.down ? 1 : 0) + (s.left ? 1 : 0);

describe('Phase 3: Map Renderer & Tunnel Tiles', () => {
  it('matches map.links across 200 seeds with directional sides matching template edges', () => {
    for (let i = 0; i < 200; i++) {
      const dateKey = `2026-04-${String((i % 28) + 1).padStart(2, '0')}`;
      const setIndex = i % 10;
      const map = generateMap(dateKey, setIndex);
      const tiles = buildTunnelTiles(map, `${dateKey}:set:${setIndex}`);

      expect(tiles.length).toBe(map.holes.length);

      for (const tile of tiles) {
        const adj = linkedNeighbours(map, tile.cell);
        expect(tile.degree).toBe(adj.length);
        expect(tile.sides.up).toBe(adj.some((n) => n.row < tile.cell.row));
        expect(tile.sides.right).toBe(
          adj.some((n) => n.col > tile.cell.col && n.row === tile.cell.row)
        );
        expect(tile.sides.down).toBe(adj.some((n) => n.row > tile.cell.row));
        expect(tile.sides.left).toBe(
          adj.some((n) => n.col < tile.cell.col && n.row === tile.cell.row)
        );
        expect(sideCount(tile.sides)).toBeLessThanOrEqual(adj.length);
      }

      // Every link connects two valid map holes
      const holeSet = new Set(map.holes.map(cellKey));
      for (const [a, b] of map.links) {
        expect(holeSet.has(cellKey(a))).toBe(true);
        expect(holeSet.has(cellKey(b))).toBe(true);
      }
    }
  });

  it('produces identical tiles for the same map and seedKey', () => {
    const map = generateMap('2026-11-25', 0);
    const a = buildTunnelTiles(map, '2026-11-25:set:0');
    const b = buildTunnelTiles(map, '2026-11-25:set:0');
    expect(a).toEqual(b);
  });
});
