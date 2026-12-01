import type React from 'react';
import { useId } from 'react';

type WoodButtonProps = {
  label: string;
  ariaLabel?: string | undefined;
  onClick?: ((event: React.MouseEvent<HTMLButtonElement>) => void) | undefined;
  disabled?: boolean | undefined;
  interactive?: boolean | undefined;
  className?: string | undefined;
  svgClassName?: string | undefined;
};

const PLANK_PATH =
  'M 6 5 L 174 7 L 173 18 L 167 21 L 173 24 L 169 50 L 11 50 L 9 39 L 15 36 L 8 33 Z';

export const WoodButton = ({
  label,
  ariaLabel,
  onClick,
  disabled = false,
  interactive = true,
  className = '',
  svgClassName = 'w-full h-full',
}: WoodButtonProps) => {
  const rawId = useId();
  const clipId = `wood-plank-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const isClickable = interactive && !disabled;

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel ?? label}
      className={`relative inline-flex items-center justify-center p-0 border-0 bg-transparent select-none min-h-[44px] ${
        isClickable
          ? 'cursor-pointer transition-transform duration-100 hover:brightness-105 hover:-translate-y-[1px] active:translate-y-[1px] active:brightness-95'
          : disabled
            ? 'cursor-not-allowed opacity-75'
            : 'cursor-default'
      } ${className}`}
    >
      <svg
        viewBox="0 0 180 56"
        aria-hidden="true"
        className={`block overflow-visible drop-shadow-[0_3px_2px_rgba(0,0,0,0.28)] ${svgClassName}`}
      >
        <defs>
          <clipPath id={clipId}>
            <path d={PLANK_PATH} />
          </clipPath>
        </defs>

        {/* Main plank face */}
        <path d={PLANK_PATH} fill="#ba6844" />

        {/* Inner wood shading and grain clipped to plank silhouette */}
        <g clipPath={`url(#${clipId})`}>
          {/* Top highlight bevel */}
          <path d="M 4 4 L 176 6 L 176 12 L 4 10 Z" fill="#cf815d" />
          {/* Bottom & lower-right shadow bevel */}
          <path d="M 8 44 L 172 44 L 172 52 L 8 52 Z" fill="#994e31" />
          <path d="M 164 6 L 176 6 L 174 52 L 164 52 Z" fill="#a25335" />

          {/* Wood grain lines and notch splits */}
          <path
            d="M 16 14 Q 65 11 118 14 Q 146 16 165 13"
            fill="none"
            stroke="#9c5032"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.7"
          />
          <path
            d="M 14 22 Q 33 18 50 22"
            fill="none"
            stroke="#9c5032"
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.55"
          />
          <path
            d="M 15 36 L 27 35"
            fill="none"
            stroke="#7e3f25"
            strokeWidth="1.7"
            strokeLinecap="round"
            opacity="0.85"
          />
          <path
            d="M 167 21 L 155 22"
            fill="none"
            stroke="#7e3f25"
            strokeWidth="1.7"
            strokeLinecap="round"
            opacity="0.85"
          />
          <path
            d="M 32 42 Q 86 45 144 42"
            fill="none"
            stroke="#8f472b"
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.6"
          />
          <path
            d="M 118 36 Q 140 34 159 37"
            fill="none"
            stroke="#9c5032"
            strokeWidth="1.3"
            strokeLinecap="round"
            opacity="0.5"
          />
        </g>

        {/* Crisp outer wood outline */}
        <path
          d={PLANK_PATH}
          fill="none"
          stroke="#7e3f25"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />

        {/* Centered cream label */}
        <text
          x="90"
          y="29"
          textAnchor="middle"
          dominantBaseline="central"
          fill="#fae6cc"
          fontFamily="'Trebuchet MS', 'Segoe UI', system-ui, sans-serif"
          fontWeight="900"
          fontSize="24"
          letterSpacing="1.2"
        >
          {label}
        </text>
      </svg>
    </button>
  );
};
