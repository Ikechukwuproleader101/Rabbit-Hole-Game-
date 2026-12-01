import { cellKey } from '../../shared/game/grid';
import { Cell, GameMap } from '../../shared/game/types';
import { Hole, HoleState } from '../components/Hole';
import { svgCenter } from './tunnels';
import { TunnelLayer } from './TunnelLayer';

type MapViewProps = {
  map: GameMap;
  holeStates?: Partial<Record<string, HoleState>> | undefined;
  rabbitVisible?: boolean | undefined;
  onHoleTap?: ((cell: Cell) => void) | undefined;
  showLogicOverlay?: boolean | undefined;
  seedKey?: string | undefined;
  className?: string | undefined;
};

export const MapView = ({
  map,
  holeStates = {},
  rabbitVisible = true,
  onHoleTap,
  showLogicOverlay = false,
  seedKey = 'default',
  className = '',
}: MapViewProps) => {
  return (
    <div
      className={`relative w-full max-w-[420px] aspect-square mx-auto bg-[var(--bg)] select-none ${className}`}
      style={{ touchAction: 'manipulation' }}
    >
      {/* Single 500x500 crisp vector board matching Requirement 1.1 */}
      <svg
        viewBox="0 0 500 500"
        preserveAspectRatio="xMidYMid meet"
        className="burrow-svg w-full h-full block"
        aria-hidden="true"
      >
        {/* Layer 1: Decorative background roots & pebbles strictly in outer earth margins */}
        <g fill="#4f4212" opacity={0.35}>
          <circle cx="52" cy="14" r="2.8" />
          <circle cx="68" cy="19" r="1.8" />
          <circle cx="282" cy="13" r="2.4" />
          <circle cx="436" cy="15" r="2.6" />
          <circle cx="66" cy="487" r="3" />
          <circle cx="96" cy="483" r="2" />
          <circle cx="294" cy="488" r="2.5" />
          <circle cx="408" cy="484" r="2.8" />
        </g>
        <g
          fill="none"
          stroke="#4f4212"
          strokeWidth={1.6}
          strokeLinecap="round"
          opacity={0.32}
        >
          <path d="M 96 6 L 93 18 M 93 13 L 86 19" />
          <path d="M 455 6 L 452 20 M 452 14 L 462 21 M 454 11 L 444 17" />
        </g>

        {/* Layer 2: Crisp tunnel paths directly from template edges */}
        <TunnelLayer map={map} seedKey={seedKey} />

        {/* Layer 2b: Subtle highlight glow along tunnels connected to selected or matched holes */}
        <g fill="none" strokeLinecap="round" className="pointer-events-none">
          {map.links.map(([a, b], idx) => {
            const stateA = holeStates[cellKey(a)];
            const stateB = holeStates[cellKey(b)];
            const isMatched = stateA === 'caught' || stateB === 'caught';
            const isSelected = stateA === 'carrot' || stateB === 'carrot';
            if (!isMatched && !isSelected) return null;
            return (
              <line
                key={`glow-${idx}`}
                x1={svgCenter(a.col)}
                y1={svgCenter(a.row)}
                x2={svgCenter(b.col)}
                y2={svgCenter(b.row)}
                stroke={isMatched ? '#40c057' : '#ffe066'}
                strokeOpacity={0.28}
                strokeWidth={46}
              />
            );
          })}
        </g>

        {/* Layer 3: Burrow hole circles (r = 34) */}
        <g fill="var(--hole)">
          {map.holes.map((h) => {
            const st = holeStates[cellKey(h)];
            return (
              <circle
                key={cellKey(h)}
                cx={svgCenter(h.col)}
                cy={svgCenter(h.row)}
                r={34}
                stroke={
                  st === 'caught'
                    ? '#40c057'
                    : st === 'carrot'
                      ? '#ffe066'
                      : undefined
                }
                strokeWidth={st === 'caught' || st === 'carrot' ? 4 : undefined}
                strokeOpacity={0.85}
              />
            );
          })}
        </g>

        {/* Dev-only logic overlay */}
        {showLogicOverlay && import.meta.env.DEV && (
          <g
            fill="none"
            stroke="#00ff88"
            strokeWidth={4}
            strokeLinecap="round"
          >
            {map.links.map(([a, b], idx) => (
              <line
                key={`dbg-${idx}`}
                x1={svgCenter(a.col)}
                y1={svgCenter(a.row)}
                x2={svgCenter(b.col)}
                y2={svgCenter(b.row)}
              />
            ))}
          </g>
        )}
      </svg>

      {/* Layer 4: Interactive hole hit targets & overlays aligned to exact cx/cy */}
      <div className="absolute inset-0 z-10 pointer-events-none">
        {map.holes.map((cell) => {
          const key = cellKey(cell);
          const state = holeStates[key] ?? 'empty';
          const leftPct = (svgCenter(cell.col) / 500) * 100;
          const topPct = (svgCenter(cell.row) / 500) * 100;

          return (
            <div
              key={key}
              className="absolute w-[20%] h-[20%] -translate-x-1/2 -translate-y-1/2 pointer-events-auto"
              style={{ left: `${leftPct}%`, top: `${topPct}%` }}
            >
              <Hole
                state={state}
                rabbitVisible={rabbitVisible}
                onTap={onHoleTap ? () => onHoleTap(cell) : undefined}
                label={`Hole row ${cell.row + 1} column ${cell.col + 1}`}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};
