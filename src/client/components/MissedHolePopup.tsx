type MissedHolePopupProps = {
  onRetryLevel?: (() => void) | undefined;
  onOpenLeaderboard?: (() => void) | undefined;
  className?: string | undefined;
};

export const MissedHolePopup = ({
  onRetryLevel,
  onOpenLeaderboard,
  className = '',
}: MissedHolePopupProps) => {
  return (
    <div
      className={`absolute inset-0 z-30 bg-black/35 flex items-center justify-center px-3 ${className}`}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="missed-hole-title"
        className="anim-fade-slide w-full max-w-[380px] bg-[var(--surface-white)] px-4 py-4 flex flex-col items-center justify-center gap-4 shadow-[0_4px_12px_rgba(0,0,0,0.2)]"
      >
        <h2
          id="missed-hole-title"
          className="m-0 text-[28px] leading-tight font-bold tracking-tight text-[var(--text-brand)] text-center no-underline"
        >
          Missed a Hole?
        </h2>

        <div className="flex items-center justify-center gap-4 w-full">
          <button
            type="button"
            onClick={onRetryLevel}
            className="min-h-[44px] flex-1 max-w-[144px] p-0 border-0 bg-transparent flex items-center justify-center cursor-pointer transition-transform active:translate-y-[1px]"
          >
            <span className="w-full h-[30px] px-3 bg-[var(--button-bg)] text-[var(--surface-white)] text-[14px] font-semibold tracking-tight whitespace-nowrap flex items-center justify-center shadow-[0_3px_5px_rgba(0,0,0,0.45)]">
              Retry Level
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenLeaderboard}
            className="min-h-[44px] flex-1 max-w-[144px] p-0 border-0 bg-transparent flex items-center justify-center cursor-pointer transition-transform active:translate-y-[1px]"
          >
            <span className="w-full h-[30px] px-3 bg-[var(--button-bg)] text-[var(--surface-white)] text-[14px] font-semibold tracking-tight whitespace-nowrap flex items-center justify-center shadow-[0_3px_5px_rgba(0,0,0,0.45)]">
              Leaderboard
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
