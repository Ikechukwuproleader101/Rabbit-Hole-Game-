import './index.css';

import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { config, PlacementCompleteMode } from '../shared/config';
import { resolveGameApi } from './api/apiProvider';
import type { GameApi } from './api/GameApi';
import { preloadSpriteImages } from './assets';
import { Gallery } from './components/Gallery';
import { GameScreen } from './components/GameScreen';
import { LeaderboardScreen } from './components/LeaderboardScreen';
import { Splash } from './components/Splash';
import { useRun } from './run/useRun';
import { isThemePlaying, preloadAudio, startTheme, stopTheme } from './sound';

type Screen = 'splash' | 'game' | 'leaderboard' | 'gallery';

const getInitialScreen = (): Screen => {
  if (typeof window !== 'undefined') {
    if (import.meta.env.DEV && window.location.hash === '#gallery') {
      return 'gallery';
    }
    if (window.location.hash === '#splash') {
      return 'splash';
    }
  }
  return 'game';
};

export const App = () => {
  const [screen, setScreen] = useState<Screen>(getInitialScreen);
  const [api, setApi] = useState<GameApi | null>(null);
  const [placementMode, setPlacementMode] = useState<PlacementCompleteMode>(
    config.PLACEMENT_COMPLETE_MODE
  );
  const [showOverlay, setShowOverlay] = useState<boolean>(false);

  useEffect(() => {
    let cancelled = false;
    void resolveGameApi().then((resolved) => {
      if (!cancelled) {
        setApi(resolved);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const {
    initInfo,
    run,
    activeLevel,
    reloadKey,
    resultHoldMs,
    errorMessage,
    startNewRun,
    onResultReady,
    onResultDone,
  } = useRun(api);

  // Preload all sounds and rabbit sprites before the first level starts
  useEffect(() => {
    preloadAudio();
    preloadSpriteImages();
    return () => {
      stopTheme();
    };
  }, []);

  // Theme starts synchronously inside Start/Retry clicks; capture-phase gesture listeners handle direct game.html entry
  useEffect(() => {
    if (screen === 'gallery') {
      stopTheme();
      return;
    }
    if (screen !== 'game') return;
    if (isThemePlaying()) return;

    const unlockOnGesture = () => {
      startTheme();
      if (isThemePlaying()) {
        window.removeEventListener('click', unlockOnGesture, true);
        window.removeEventListener('pointerup', unlockOnGesture, true);
        window.removeEventListener('keydown', unlockOnGesture, true);
      }
    };
    window.addEventListener('click', unlockOnGesture, true);
    window.addEventListener('pointerup', unlockOnGesture, true);
    window.addEventListener('keydown', unlockOnGesture, true);
    return () => {
      window.removeEventListener('click', unlockOnGesture, true);
      window.removeEventListener('pointerup', unlockOnGesture, true);
      window.removeEventListener('keydown', unlockOnGesture, true);
    };
  }, [screen]);

  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const onHashChange = () => {
      if (window.location.hash === '#gallery') {
        setScreen('gallery');
      } else if (window.location.hash === '#splash') {
        setScreen('splash');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  if (screen === 'gallery' && import.meta.env.DEV) {
    return (
      <div className="min-h-screen w-full bg-[var(--bg)] pb-14">
        <Gallery />
        <div className="fixed bottom-0 inset-x-0 bg-neutral-900 text-white text-xs py-1.5 px-3 flex justify-center gap-2 z-50">
          <button
            type="button"
            onClick={() => setScreen('game')}
            className="px-2 py-0.5 rounded bg-amber-500 text-neutral-900 font-bold cursor-pointer"
          >
            Back to Game
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[var(--bg)] flex flex-col items-center">
      <main className="w-full max-w-[430px] sm:max-w-none min-h-screen flex flex-col bg-[var(--bg)] pb-12">
        {screen === 'splash' && (
          <Splash
            puzzleNumber={initInfo?.puzzleNumber}
            streak={initInfo?.streak}
            onStart={() => {
              startTheme();
              void startNewRun();
              setScreen('game');
            }}
          />
        )}

        {screen === 'leaderboard' && api && (
          <LeaderboardScreen api={api} onBack={() => setScreen('game')} />
        )}

        {screen === 'game' && errorMessage && !run && (
          // PLACEHOLDER: not in building blocks (API retry message)
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
            <button
              type="button"
              onClick={() => void startNewRun()}
              className="bg-[var(--surface-white)] border-2 border-[var(--tunnel)] px-4 py-3 min-h-[44px] text-sm font-bold text-[var(--text-brand)] cursor-pointer"
            >
              {errorMessage}
            </button>
          </div>
        )}

        {api && run && (
          <GameScreen
            api={api}
            dateKey={initInfo?.dateKey ?? '2026-11-25'}
            levelNumber={run.level}
            initialLevel={activeLevel}
            reloadKey={reloadKey}
            score={run.score}
            placementMode={placementMode}
            paused={screen !== 'game' || run.status === 'over'}
            resultHoldMs={resultHoldMs}
            showMissedPopup={run.status === 'over'}
            showLogicOverlay={showOverlay}
            errorMessage={errorMessage}
            onRetryError={() => void startNewRun()}
            onResultReady={onResultReady}
            onResultDone={onResultDone}
            onRetryLevel={() => {
              startTheme();
              void startNewRun();
            }}
            onOpenLeaderboard={() => setScreen('leaderboard')}
            className={screen !== 'game' ? 'hidden' : ''}
          />
        )}
      </main>

      {import.meta.env.DEV && screen === 'game' && (
        <div className="fixed bottom-0 inset-x-0 bg-neutral-900/95 text-white text-xs py-1.5 px-2 flex flex-wrap items-center justify-center gap-2 z-50">
          <button
            type="button"
            onClick={() => {
              startTheme();
              void startNewRun();
            }}
            className="px-2 py-1 rounded font-mono bg-neutral-800 text-amber-300 cursor-pointer"
          >
            restart
          </button>
          <button
            type="button"
            onClick={() =>
              setPlacementMode((m) =>
                m === 'auto_on_last_carrot'
                  ? 'twist_button_confirms'
                  : 'auto_on_last_carrot'
              )
            }
            className="px-2 py-1 rounded font-mono bg-neutral-800 text-neutral-200 cursor-pointer"
          >
            mode: {placementMode === 'auto_on_last_carrot' ? 'auto' : 'twist'}
          </button>
          <button
            type="button"
            onClick={() => setShowOverlay((o) => !o)}
            className={`px-2 py-1 rounded font-mono cursor-pointer ${
              showOverlay
                ? 'bg-emerald-500 text-neutral-900 font-bold'
                : 'bg-neutral-800 text-neutral-200'
            }`}
          >
            overlay
          </button>
          <button
            type="button"
            onClick={() => setScreen('gallery')}
            className="px-2 py-1 rounded font-mono bg-neutral-800 text-amber-300 cursor-pointer"
          >
            gallery
          </button>
        </div>
      )}
    </div>
  );
};

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}
