import { MAZE_TEMPLATES, templateToGameMap } from './mazeTemplates';
import { hashString } from './rng';
import { GameMap } from './types';

export const generateMap = (dateKey: string, mapIndex: number): GameMap => {
  const count = MAZE_TEMPLATES.length;
  const dayOffset = hashString(dateKey) % count;
  const safeIndex = ((mapIndex % count) + count) % count;
  const templateIndex = (dayOffset + safeIndex) % count;
  const template = MAZE_TEMPLATES[templateIndex] ?? MAZE_TEMPLATES[0];
  if (!template) {
    throw new Error('MAZE_TEMPLATES is empty');
  }
  return templateToGameMap(template);
};
