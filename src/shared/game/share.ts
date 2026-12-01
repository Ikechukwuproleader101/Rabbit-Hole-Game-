import type { LevelRecord, RunOverSummary } from '../api';
import type { CurveballType } from './types';

const curveballLabel = (type: CurveballType): string => {
  switch (type) {
    case 'cranky':
      return 'Cranky Shift';
    case 'mirror':
      return 'Mirror Hop';
    case 'social':
      return 'Social Hop';
    case 'cavein':
      return 'Cave-In';
  }
};

const formatLevelLine = (rec: LevelRecord): string => {
  const caught = Math.max(0, Math.min(rec.caught, rec.rabbits));
  const missedCount = Math.max(0, rec.rabbits - caught);
  const emojis = '🟩'.repeat(caught) + '🟥'.repeat(missedCount);

  if (rec.curveballType) {
    return `Level ${rec.level} (${curveballLabel(rec.curveballType)}): ${emojis}`;
  }
  return `Level ${rec.level}: ${emojis}`;
};

export const buildShareText = (
  summary: RunOverSummary,
  puzzleNumber: number
): string => {
  const padded = String(Math.max(1, puzzleNumber)).padStart(3, '0');
  const header = `Rabbit Hole #${padded} 🥕`;
  const lines = summary.history.map(formatLevelLine);

  const visibleLines =
    lines.length > 12
      ? [...lines.slice(0, 4), '...', ...lines.slice(-4)]
      : lines;

  const footer = `Reached Level ${summary.levelReached} | Score ${summary.score}`;
  return [header, ...visibleLines, footer].join('\n');
};
