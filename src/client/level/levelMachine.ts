import { sameCell } from '../../shared/game/grid';
import { Cell, LevelResult } from '../../shared/game/types';
import { ClientLevel } from '../api/GameApi';

export type LevelPhase =
  | 'loading'
  | 'ready'
  | 'flash'
  | 'placing'
  | 'resolving'
  | 'result';

export type LevelMachineState = {
  phase: LevelPhase;
  level: ClientLevel | null;
  placed: Cell[];
  result: LevelResult | null;
  errorMessage: string | null;
  flashSpriteVisible: boolean;
  timedOut: boolean;
};

export type LevelMachineEvent =
  | { type: 'RESET' }
  | { type: 'LOAD_ERROR'; message: string }
  | { type: 'LEVEL_LOADED'; level: ClientLevel }
  | { type: 'READY_DONE' }
  | { type: 'SET_FLASH_SPRITE'; visible: boolean }
  | { type: 'FLASH_DONE' }
  | { type: 'TAP_HOLE'; cell: Cell }
  | { type: 'PLACEMENT_COMPLETE' }
  | { type: 'TIMEOUT' }
  | { type: 'RESULT_RECEIVED'; result: LevelResult }
  | { type: 'RESULT_DONE' };

export const initialLevelState: LevelMachineState = {
  phase: 'loading',
  level: null,
  placed: [],
  result: null,
  errorMessage: null,
  flashSpriteVisible: false,
  timedOut: false,
};

export const levelReducer = (
  state: LevelMachineState,
  event: LevelMachineEvent
): LevelMachineState => {
  if (event.type === 'RESET') {
    return initialLevelState;
  }

  if (event.type === 'LOAD_ERROR') {
    return {
      ...state,
      errorMessage: event.message,
    };
  }

  switch (state.phase) {
    case 'loading': {
      if (event.type !== 'LEVEL_LOADED') return state;
      return {
        phase: 'ready',
        level: event.level,
        placed: [],
        result: null,
        errorMessage: null,
        flashSpriteVisible: false,
        timedOut: false,
      };
    }

    case 'ready': {
      if (event.type !== 'READY_DONE') return state;
      return {
        ...state,
        phase: 'flash',
        flashSpriteVisible: true,
      };
    }

    case 'flash': {
      if (event.type === 'SET_FLASH_SPRITE') {
        return {
          ...state,
          flashSpriteVisible: event.visible,
        };
      }
      if (event.type !== 'FLASH_DONE') return state;
      return {
        ...state,
        phase: 'placing',
        flashSpriteVisible: false,
      };
    }

    case 'placing': {
      if (!state.level) return state;

      if (event.type === 'TAP_HOLE') {
        const isHole = state.level.map.holes.some((h) =>
          sameCell(h, event.cell)
        );
        if (!isHole) return state;

        const existingIndex = state.placed.findIndex((c) =>
          sameCell(c, event.cell)
        );
        if (existingIndex >= 0) {
          const nextPlaced = state.placed.filter(
            (_, idx) => idx !== existingIndex
          );
          return {
            ...state,
            placed: nextPlaced,
          };
        }

        if (state.placed.length >= state.level.carrots) {
          return state;
        }

        return {
          ...state,
          placed: [...state.placed, event.cell],
        };
      }

      if (event.type === 'PLACEMENT_COMPLETE') {
        if (state.placed.length !== state.level.carrots) {
          return state;
        }
        return {
          ...state,
          phase: 'resolving',
          timedOut: false,
        };
      }

      if (event.type === 'TIMEOUT') {
        return {
          ...state,
          phase: 'resolving',
          timedOut: true,
        };
      }

      return state;
    }

    case 'resolving': {
      if (event.type !== 'RESULT_RECEIVED') return state;
      return {
        ...state,
        phase: 'result',
        result: event.result,
      };
    }

    case 'result': {
      if (event.type !== 'RESULT_DONE') return state;
      return state;
    }
  }
};
