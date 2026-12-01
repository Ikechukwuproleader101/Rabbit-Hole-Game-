type NavBarProps = {
  carrotsPlaced: number;
  carrotsTotal: number;
  level: number;
  score: number;
  timerText?: string | undefined;
  timerUrgent?: boolean | undefined;
  showHud?: boolean | undefined;
  onOpenLeaderboard?: (() => void) | undefined;
  className?: string | undefined;
};

export const NavBar = ({
  carrotsPlaced,
  carrotsTotal,
  level,
  score,
  timerText,
  timerUrgent = false,
  showHud = true,
  onOpenLeaderboard,
  className = '',
}: NavBarProps) => {
  return (
    <header className={`w-full flex flex-col bg-[var(--bg)] ${className}`}>
      {/* Full edge-to-edge 3-tab bar across mobile and PC matching mockup */}
      <div className="grid w-full grid-cols-3 pt-1 items-end select-none">
        <div className="relative z-30 h-[40px] sm:h-[44px] bg-[var(--surface-white)] rounded-tr-[20px] sm:rounded-tr-[22px] shadow-[3px_0_6px_rgba(0,0,0,0.22)] flex items-center justify-start pl-4 sm:justify-center sm:px-4">
          <span className="text-[15px] sm:text-[17px] font-normal text-[var(--text-dark)]">
            News
          </span>
        </div>

        <button
          type="button"
          onClick={onOpenLeaderboard}
          aria-label="Leaderboard"
          className={`relative z-20 -ml-4 pl-6 sm:pl-4 h-[40px] sm:h-[44px] bg-[var(--surface-white)] rounded-tr-[20px] sm:rounded-tr-[22px] shadow-[3px_0_6px_rgba(0,0,0,0.22)] border-0 flex items-center justify-center px-3 sm:px-4 transition-colors hover:bg-[var(--panel)] ${
            onOpenLeaderboard ? 'cursor-pointer' : 'cursor-default'
          }`}
        >
          <span className="text-[15px] sm:text-[17px] font-normal text-[var(--text-dark)]">
            leaderboard
          </span>
        </button>

        <div className="relative z-10 -ml-4 pl-6 sm:pl-4 h-[40px] sm:h-[44px] bg-[var(--surface-white)] flex items-center justify-center px-3 sm:px-4">
          <span className="text-[15px] sm:text-[17px] font-normal text-[var(--text-dark)]">
            Comments
          </span>
        </div>
      </div>

      {/* Full-width horizontal brown divider line */}
      <div className="w-full h-[5px] sm:h-[6px] bg-[var(--tunnel)]" />

      {/* Live HUD strip: Carrot, Level, Score (+ slim timer bar on mobile; 4-card bar on PC) */}
      {showHud && (
        <div className="w-full max-w-[430px] sm:max-w-[780px] mx-auto px-[2.6%] sm:px-6 pt-[1.8%] sm:pt-3 pb-[1%] sm:pb-2 flex flex-col gap-1.5">
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-[3%] sm:gap-5 items-stretch">
            {/* Carrot x/y */}
            <div className="bg-[var(--surface-white)] border border-[#d6c28b] px-2 sm:px-3 py-0.5 sm:py-1.5 flex items-center justify-between gap-1 sm:gap-2 leading-none">
              <span className="text-[13px] sm:text-[20px] font-bold tracking-tight text-[var(--text-brand)] truncate">
                Carrot
              </span>
              <span
                key={`carrot-${carrotsPlaced}`}
                className={`bg-[var(--bg)] text-[var(--surface-white)] font-bold text-[12px] sm:text-[17px] px-1.5 sm:px-2.5 py-0.5 sm:py-1 min-w-[28px] sm:min-w-[44px] text-center ${
                  carrotsPlaced > 0 ? 'anim-pop' : ''
                }`}
              >
                {carrotsPlaced}/{carrotsTotal}
              </span>
            </div>

            {/* Level n */}
            <div className="bg-[var(--surface-white)] border border-[#d6c28b] px-2 sm:px-3 py-0.5 sm:py-1.5 flex items-center justify-between gap-1 sm:gap-2 leading-none">
              <span className="text-[13px] sm:text-[20px] font-bold tracking-tight text-[var(--text-brand)] truncate">
                Level
              </span>
              <span
                key={`level-${level}`}
                className="anim-pop bg-[var(--bg)] text-[var(--surface-white)] font-bold text-[12px] sm:text-[17px] px-1.5 sm:px-3 py-0.5 sm:py-1 min-w-[22px] sm:min-w-[36px] text-center"
              >
                {level}
              </span>
            </div>

            {/* Score n */}
            <div className="bg-[var(--surface-white)] border border-[#d6c28b] px-2 sm:px-3 py-0.5 sm:py-1.5 flex items-center justify-between gap-1 sm:gap-2 leading-none">
              <span className="text-[13px] sm:text-[20px] font-bold tracking-tight text-[var(--text-brand)] truncate">
                Score
              </span>
              <span className="bg-[var(--bg)] text-[var(--surface-white)] font-bold text-[12px] sm:text-[17px] px-1.5 sm:px-2.5 py-0.5 sm:py-1 min-w-[22px] sm:min-w-[38px] text-center">
                {score}
              </span>
            </div>

            {/* PC Countdown Timer (4th header card) */}
            {timerText !== undefined && (
              <div
                aria-label={`Time remaining ${timerText}`}
                className={`hidden sm:flex bg-[var(--surface-white)] border px-3 py-1.5 items-center justify-between gap-2 leading-none ${
                  timerUrgent ? 'border-[#c92a2a]' : 'border-[#d6c28b]'
                }`}
              >
                <span
                  className={`text-[18px] font-bold tracking-tight ${
                    timerUrgent ? 'text-[#c92a2a]' : 'text-[var(--text-brand)]'
                  }`}
                >
                  Time
                </span>
                <span
                  className={`font-mono tabular-nums font-bold text-[15px] px-2 py-1 text-center ${
                    timerUrgent
                      ? 'bg-[#c92a2a] text-[var(--surface-white)] anim-urgent'
                      : 'bg-[var(--bg)] text-[var(--surface-white)]'
                  }`}
                >
                  {timerText}
                </span>
              </div>
            )}
          </div>

          {/* Mobile Countdown Timer bar in header (never covers burrow or HUD badges) */}
          {timerText !== undefined && (
            <div className="sm:hidden flex items-center justify-center">
              <div
                aria-label={`Time remaining ${timerText}`}
                className={`inline-flex items-center gap-2 bg-[var(--surface-white)] border px-2.5 py-0.5 leading-none ${
                  timerUrgent ? 'border-[#c92a2a]' : 'border-[#d6c28b]'
                }`}
              >
                <span
                  className={`text-[11px] font-bold uppercase tracking-wide ${
                    timerUrgent ? 'text-[#c92a2a]' : 'text-[var(--text-brand)]'
                  }`}
                >
                  Time
                </span>
                <span
                  className={`font-mono tabular-nums font-bold text-[13px] px-1.5 py-0.5 ${
                    timerUrgent
                      ? 'bg-[#c92a2a] text-[var(--surface-white)] anim-urgent'
                      : 'bg-[var(--bg)] text-[var(--surface-white)]'
                  }`}
                >
                  {timerText}
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
