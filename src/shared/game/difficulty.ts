import { config } from '../config';

export type DifficultySettings = {
  rabbits: number;
  carrots: number;
  flashMs: number;
};

export const setIndexFor = (level: number): number =>
  Math.floor((level - 1) / config.LEVELS_PER_SET);

export const indexInSetFor = (level: number): 1 | 2 | 3 => {
  const mod = ((level - 1) % config.LEVELS_PER_SET) + 1;
  if (mod === 1) return 1;
  if (mod === 2) return 2;
  return 3;
};

export const difficultyFor = (level: number): DifficultySettings => {
  const tableEntry = config.LEVEL_TABLE[level - 1];
  if (tableEntry) {
    return {
      rabbits: tableEntry.rabbits,
      carrots: tableEntry.carrots,
      flashMs: tableEntry.flashMs,
    };
  }

  const setIndex = setIndexFor(level);
  const lastTableEntry = config.LEVEL_TABLE[config.LEVEL_TABLE.length - 1];
  const baseRabbits = lastTableEntry ? lastTableEntry.rabbits : 4;
  const baseFlashMs = lastTableEntry ? lastTableEntry.flashMs : 1500;

  const rabbits = Math.min(
    config.RABBITS_MAX,
    baseRabbits + setIndex * config.RABBITS_PER_SET_GROWTH
  );
  const flashMs = Math.max(
    config.FLASH_MIN_MS,
    baseFlashMs - setIndex * config.FLASH_DROP_MS_PER_SET
  );

  return {
    rabbits,
    carrots: rabbits,
    flashMs,
  };
};
