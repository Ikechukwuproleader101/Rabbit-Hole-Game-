import { useMemo } from 'react';
import { createRng } from '../../shared/game/rng';
import { Cell, ConnectorStyle, GameMap } from '../../shared/game/types';
import { svgCenter } from './tunnels';

type TunnelLayerProps = {
  map: GameMap;
  seedKey?: string | undefined;
};

const buildEdgePath = (
  a: Cell,
  b: Cell,
  style: ConnectorStyle,
  flipSign: number
): string => {
  const x1 = svgCenter(a.col);
  const y1 = svgCenter(a.row);
  const x2 = svgCenter(b.col);
  const y2 = svgCenter(b.row);

  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;

  if (style === 1 || style === 4) {
    return `M ${x1} ${y1} L ${x2} ${y2}`;
  }

  if (style === 2) {
    // Classic bowed curve matching Screen3.png
    const bend = (len >= 180 ? 18 : 10) * flipSign;
    return `M ${x1} ${y1} Q ${mx + nx * bend} ${my + ny * bend} ${x2} ${y2}`;
  }

  if (style === 3) {
    const bend = 12 * flipSign;
    const c1x = x1 + dx * 0.35 + nx * bend;
    const c1y = y1 + dy * 0.35 + ny * bend;
    const c2x = x1 + dx * 0.65 - nx * bend;
    const c2y = y1 + dy * 0.65 - ny * bend;
    return `M ${x1} ${y1} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${x2} ${y2}`;
  }

  // Style 5: subtle smooth curve
  const bend = 14 * flipSign;
  const c1x = x1 + dx * 0.3 + nx * bend;
  const c1y = y1 + dy * 0.3 + ny * bend;
  const c2x = x1 + dx * 0.7 - nx * bend * 0.8;
  const c2y = y1 + dy * 0.7 - ny * bend * 0.8;
  return `M ${x1} ${y1} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${x2} ${y2}`;
};

export const TunnelLayer = ({
  map,
  seedKey = 'default',
}: TunnelLayerProps) => {
  const paths = useMemo(() => {
    const rng = createRng(`${seedKey}:svg:${map.connectorStyle}`);
    return map.links.map(([a, b]) => {
      const flipSign = rng() < 0.5 ? 1 : -1;
      return buildEdgePath(a, b, map.connectorStyle, flipSign);
    });
  }, [map, seedKey]);

  return (
    <g
      fill="none"
      stroke="var(--tunnel)"
      strokeWidth={38}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths.map((d, idx) => (
        <path key={`edge-${idx}`} d={d} />
      ))}
    </g>
  );
};
