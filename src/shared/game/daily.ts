const MS_PER_DAY = 24 * 60 * 60 * 1000;

const parseUtcDate = (dateKey: string): number => {
  const parts = dateKey.split('-');
  const y = Number.parseInt(parts[0] ?? '1970', 10);
  const m = Number.parseInt(parts[1] ?? '1', 10);
  const d = Number.parseInt(parts[2] ?? '1', 10);
  return Date.UTC(y, m - 1, d);
};

export const utcDateKey = (now: Date = new Date()): string =>
  now.toISOString().slice(0, 10);

export const daysBetween = (
  startDateKey: string,
  endDateKey: string
): number => {
  const startMs = parseUtcDate(startDateKey);
  const endMs = parseUtcDate(endDateKey);
  return Math.round((endMs - startMs) / MS_PER_DAY);
};

export const puzzleNumber = (dateKey: string, launchDate: string): number =>
  Math.max(1, daysBetween(launchDate, dateKey) + 1);

export const previousDateKey = (dateKey: string): string => {
  const ms = parseUtcDate(dateKey) - MS_PER_DAY;
  return new Date(ms).toISOString().slice(0, 10);
};
