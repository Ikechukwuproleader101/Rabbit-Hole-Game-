import { useMemo } from 'react';
import { config, PlacementCompleteMode } from '../../shared/config';
import { cellKey } from '../../shared/game/grid';
import { generateMap } from '../../shared/game/mapGen';
import { GameMap, LevelResult } from '../../shared/game/types';
import { ClientLevel, GameApi } from '../api/GameApi';
import { useLevel } from '../level/useLevel';
import type { LevelTiming } from '../level/useLevelTimer';
import { MapView } from '../map/MapView';
import { playHoleTapSound, startTheme } from '../sound';
import { HoleState } from './Hole';
import { InfoBar } from './InfoBar';
import { MissedHolePopup } from './MissedHolePopup';
import { NavBar } from './NavBar';

export type GameScreenVariant = 'idle' | 'noTwist' | 'twist' | 'missed';

type StaticPreviewProps = {
  variant: GameScreenVariant;
  map?: GameMap | undefined;
  showLogicOverlay?: boolean | undefined;
  className?: string | undefined;
};

type PlayableScreenProps = {
  api: GameApi;
  dateKey: string;
  levelNumber: number;
  initialLevel?: ClientLevel | null | undefined;
  reloadKey: number;
  score: number;
  placementMode: PlacementCompleteMode;
  paused?: boolean | undefined;
  resultHoldMs?: number | undefined;
  showMissedPopup?: boolean | undefined;
  showLogicOverlay?: boolean | undefined;
  errorMessage?: string | null | undefined;
  onRetryError?: (() => void) | undefined;
  onResultReady?:
    | ((
        level: ClientLevel,
        result: LevelResult,
        timing: LevelTiming
      ) => void)
    | undefined;
  onResultDone?:
    | ((
        level: ClientLevel,
        result: LevelResult,
        timing: LevelTiming
      ) => void)
    | undefined;
  onRetryLevel?: (() => void) | undefined;
  onOpenLeaderboard?: (() => void) | undefined;
  className?: string | undefined;
};

type GameScreenProps = StaticPreviewProps | PlayableScreenProps;

const TWIST_TEXT =
  'the rabbit on the left has just moved 2 spaces downwards. Sneaky!';

const isPreviewProps = (props: GameScreenProps): props is StaticPreviewProps =>
  'variant' in props;

const GameScreenPreview = ({
  variant,
  map: providedMap,
  showLogicOverlay = false,
  className = '',
}: StaticPreviewProps) => {
  const map = useMemo(
    () => providedMap ?? generateMap('2026-11-25', 0),
    [providedMap]
  );

  const holeStates = useMemo(() => {
    if (variant !== 'twist' && variant !== 'missed') {
      return {};
    }
    const states: Record<string, HoleState> = {};
    for (const h of map.holes.slice(0, 4)) {
      states[cellKey(h)] = 'rabbit';
    }
    return states;
  }, [map.holes, variant]);

  const showInfoBar = variant !== 'idle';
  const infoText = variant === 'noTwist' ? 'No Twist Yet' : TWIST_TEXT;

  return (
    <div
      className={`w-full flex flex-col items-center bg-[var(--bg)] ${className}`}
    >
      <NavBar
        carrotsPlaced={2}
        carrotsTotal={3}
        level={6}
        score={17}
      />
      <div className="relative w-full max-w-[430px] mx-auto">
        <MapView
          map={map}
          holeStates={holeStates}
          showLogicOverlay={showLogicOverlay}
          seedKey="2026-11-25:set:0"
        />
        {variant === 'missed' && <MissedHolePopup />}
      </div>
      <div className="w-full h-[5px] bg-[var(--tunnel)] sm:hidden" />
      {showInfoBar && (
        <div className="w-full max-w-[430px] mx-auto pt-[12px] pb-4 flex justify-center">
          <InfoBar text={infoText} />
        </div>
      )}
    </div>
  );
};

const PlayableGameScreen = ({
  api,
  dateKey,
  levelNumber,
  initialLevel = null,
  reloadKey,
  score,
  placementMode,
  paused = false,
  resultHoldMs = config.RESULT_HOLD_MS,
  showMissedPopup = false,
  showLogicOverlay = false,
  errorMessage: externalError = null,
  onRetryError,
  onResultReady,
  onResultDone,
  onRetryLevel,
  onOpenLeaderboard,
  className = '',
}: PlayableScreenProps) => {
  const { state, timer, errorMessage: levelError, tapHole, confirmPlacement } =
    useLevel({
      api,
      levelNumber,
      initialLevel,
      reloadKey,
      placementMode,
      paused,
      resultHoldMs,
      onResultReady,
      onResultDone,
    });

  const levelData = state.level;
  const activeError = externalError ?? levelError;

  const { holeStates, rabbitVisible } = useMemo(() => {
    const out: Record<string, HoleState> = {};
    if (!levelData) {
      return { holeStates: out, rabbitVisible: true };
    }

    if (state.phase === 'flash') {
      for (const r of levelData.rabbits) {
        out[cellKey(r)] = 'rabbit';
      }
      return { holeStates: out, rabbitVisible: state.flashSpriteVisible };
    }

    if (state.phase === 'placing' || state.phase === 'resolving') {
      // Rabbits have disappeared; show only empty holes or placed carrot markers
      for (const c of state.placed) {
        out[cellKey(c)] = 'carrot';
      }
      return { holeStates: out, rabbitVisible: false };
    }

    if (state.phase === 'result' && state.result) {
      // Mark every placed guess as wrong first; true rabbit final positions below override caught ones
      for (const c of state.placed) {
        out[cellKey(c)] = 'wrong';
      }
      state.result.finalPositions.forEach((pos, idx) => {
        const wasCaught = state.result?.caught[idx] ?? false;
        out[cellKey(pos)] = wasCaught ? 'caught' : 'escaped';
      });
      return { holeStates: out, rabbitVisible: true };
    }

    return { holeStates: out, rabbitVisible: true };
  }, [
    levelData,
    state.phase,
    state.flashSpriteVisible,
    state.placed,
    state.result,
  ]);

  const carrotsTotal = levelData ? levelData.carrots : 0;
  const showInfoBar =
    state.phase === 'placing' ||
    state.phase === 'resolving' ||
    state.phase === 'result';

  const infoText =
    levelData && levelData.twistText ? levelData.twistText : 'No Twist Yet';

  const canConfirmWithTwist =
    placementMode === 'twist_button_confirms' &&
    state.phase === 'placing' &&
    levelData !== null &&
    state.placed.length === levelData.carrots;

  const isConfirmMode = placementMode === 'twist_button_confirms';

  return (
    <div
      className={`w-full flex flex-col items-center bg-[var(--bg)] ${className}`}
    >
      <NavBar
        carrotsPlaced={state.placed.length}
        carrotsTotal={carrotsTotal}
        level={levelNumber}
        score={score}
        timerText={timer.formatted}
        timerUrgent={timer.isUrgent && state.phase === 'placing'}
        onOpenLeaderboard={onOpenLeaderboard}
      />

      <div className="relative w-full max-w-[420px] sm:max-w-[min(390px,52dvh)] mx-auto aspect-square bg-[var(--bg)] sm:my-1">
        {levelData && (
          <MapView
            map={levelData.map}
            holeStates={holeStates}
            rabbitVisible={rabbitVisible}
            onHoleTap={
              state.phase === 'placing' && !showMissedPopup
                ? (cell) => {
                    startTheme();
                    playHoleTapSound();
                    tapHole(cell);
                  }
                : undefined
            }
            showLogicOverlay={showLogicOverlay}
            seedKey={`${dateKey}:set:${levelData.setIndex}`}
            className="sm:max-w-full"
          />
        )}

        {/* // PLACEHOLDER: not in building blocks ("Level N" overlay text during ready) */}
        {state.phase === 'ready' && (
          <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none">
            <div className="anim-fade-slide bg-[var(--surface-white)] border-2 border-[var(--tunnel)] px-6 py-2.5 text-[24px] font-bold text-[var(--text-brand)]">
              Level {levelNumber}
            </div>
          </div>
        )}

        {showMissedPopup && (
          <MissedHolePopup
            onRetryLevel={onRetryLevel}
            onOpenLeaderboard={onOpenLeaderboard}
          />
        )}

        {activeError && (
          // PLACEHOLDER: not in building blocks (API retry message)
          <div className="absolute inset-0 z-40 bg-black/35 flex items-center justify-center px-6">
            <button
              type="button"
              onClick={onRetryError}
              className="bg-[var(--surface-white)] border-2 border-[var(--tunnel)] px-4 py-3 min-h-[44px] text-sm font-bold text-[var(--text-brand)] cursor-pointer"
            >
              {activeError}
            </button>
          </div>
        )}
      </div>

      {/* Bottom brown divider matches Screen2-5 on mobile; hidden on desktop PC view */}
      <div className="w-full h-[5px] bg-[var(--tunnel)] sm:hidden" />

      {showInfoBar && (
        <div className="w-full max-w-[430px] mx-auto pt-[12px] pb-4 flex flex-col items-center gap-2">
          <InfoBar
            text={infoText}
            onTwistClick={isConfirmMode ? confirmPlacement : undefined}
            twistDisabled={isConfirmMode && !canConfirmWithTwist}
          />
        </div>
      )}
    </div>
  );
};

export const GameScreen = (props: GameScreenProps) => {
  if (isPreviewProps(props)) {
    return <GameScreenPreview {...props} />;
  }
  return <PlayableGameScreen {...props} />;
};
