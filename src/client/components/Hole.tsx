import { Rabbit } from './Rabbit';

export type HoleState =
  | 'empty'
  | 'carrot'
  | 'rabbit'
  | 'caught'
  | 'escaped'
  | 'wrong';

type HoleProps = {
  state: HoleState;
  rabbitVisible?: boolean | undefined;
  onTap?: (() => void) | undefined;
  label?: string | undefined;
  className?: string | undefined;
};

export const Hole = ({
  state,
  rabbitVisible = true,
  onTap,
  label = 'Burrow hole',
  className = '',
}: HoleProps) => {
  const showRabbit =
    state === 'rabbit' || state === 'caught' || state === 'escaped';

  const content = (
    <div className="relative w-full h-full flex items-center justify-center">
      {/* Diameter 68% matches SVG circle r=34 on 100-unit cell */}
      <div
        className={`w-[68%] h-[68%] rounded-full bg-[var(--hole)] relative flex items-center justify-center transition-shadow duration-200 ${
          state === 'caught'
            ? 'ring-2 ring-[var(--surface-white)] shadow-[0_0_12px_rgba(47,158,68,0.7)]'
            : state === 'carrot'
              ? 'ring-2 ring-[#ffe066] shadow-[0_0_10px_rgba(255,224,102,0.7)]'
              : state === 'wrong'
                ? 'anim-shake ring-2 ring-[#c92a2a]'
                : ''
        }`}
      >
        {showRabbit && (
          <div
            className={`rabbit-sprite is-visible w-[310%] h-[310%] max-w-none absolute left-1/2 -translate-x-1/2 -top-[128%] z-10 transition-opacity duration-150 ${
              rabbitVisible ? 'anim-hop opacity-100' : 'opacity-55'
            } ${state === 'escaped' ? 'opacity-65' : ''}`}
          >
            <Rabbit visible={rabbitVisible} />
          </div>
        )}

        {state === 'carrot' && (
          // PLACEHOLDER: not in building blocks
          <div
            aria-label="Carrot trap"
            className="anim-pop w-[76%] h-[88%] -mt-[14%] relative z-10 flex flex-col items-center justify-center pointer-events-none"
          >
            <svg
              viewBox="0 0 24 32"
              className="w-full h-full"
              aria-hidden="true"
            >
              <path d="M12 1 L6.5 8 L17.5 8 Z" fill="#4f8f3b" />
              <path
                d="M4.5 9 Q12 6 19.5 9 L13.5 30.5 Q12 32 10.5 30.5 Z"
                fill="var(--carrot)"
              />
            </svg>
          </div>
        )}

        {state === 'caught' && (
          // PLACEHOLDER: not in building blocks
          <div
            aria-label="Caught"
            className="anim-pop absolute -bottom-1 -right-1 z-20 px-1.5 py-0.5 rounded-full bg-[#2f9e44] text-[var(--surface-white)] text-[11px] font-bold leading-none shadow"
          >
            ✓
          </div>
        )}

        {state === 'wrong' && (
          // PLACEHOLDER: not in building blocks (wrong guess X icon)
          <div
            aria-label="Wrong hole"
            className="anim-pop w-[72%] h-[72%] relative z-20 flex items-center justify-center pointer-events-none"
          >
            <svg viewBox="0 0 24 24" className="w-full h-full" aria-hidden="true">
              <circle cx="12" cy="12" r="11" fill="#c92a2a" />
              <path
                d="M7.5 7.5 L16.5 16.5 M16.5 7.5 L7.5 16.5"
                stroke="#ffffff"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
          </div>
        )}

        {state === 'escaped' && (
          // PLACEHOLDER: not in building blocks
          <div
            aria-label="Escaped"
            className="absolute inset-0.5 rounded-full border-2 border-dashed border-[var(--panel)] pointer-events-none"
          />
        )}
      </div>
    </div>
  );

  if (onTap) {
    return (
      <button
        type="button"
        onClick={onTap}
        aria-label={label}
        style={{ touchAction: 'manipulation' }}
        className={`w-full h-full min-w-[44px] min-h-[44px] p-0 border-0 bg-transparent cursor-pointer flex items-center justify-center ${className}`}
      >
        {content}
      </button>
    );
  }

  return (
    <div
      className={`w-full h-full min-w-[44px] min-h-[44px] flex items-center justify-center ${className}`}
    >
      {content}
    </div>
  );
};
