import type React from 'react';
import { config } from '../../shared/config';
import { assets } from '../assets';
import { WoodButton } from './WoodButton';

type SplashProps = {
  puzzleNumber?: number | undefined;
  streak?: number | undefined;
  onStart?: ((event: React.MouseEvent<HTMLButtonElement>) => void) | undefined;
  className?: string | undefined;
};

export const Splash = ({
  puzzleNumber,
  streak,
  onStart,
  className = '',
}: SplashProps) => {
  const showDaily =
    config.SPLASH_SHOW_DAILY_INFO && puzzleNumber !== undefined;

  return (
    <div
      className={`w-full flex-1 flex flex-col items-center justify-center gap-6 min-h-screen select-none bg-[var(--bg)] px-4 ${className}`}
    >
      <img
        src={assets.logo}
        alt="Rabbit Hole"
        className="w-[74.3%] max-w-[312px] h-auto object-contain"
      />
      <WoodButton
        label="PLAY"
        ariaLabel="Play Rabbit Hole"
        onClick={onStart}
        interactive={true}
        svgClassName="w-[172px] h-[54px]"
      />
      {showDaily && (
        // PLACEHOLDER: not in building blocks (gated behind SPLASH_SHOW_DAILY_INFO)
        <p className="m-0 text-xs font-bold text-[var(--text-brand)]">
          Rabbit Hole #{String(puzzleNumber).padStart(3, '0')}
          {streak !== undefined ? ` · Streak ${streak}` : ''}
        </p>
      )}
    </div>
  );
};
