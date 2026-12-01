export type Rng = () => number;

// FNV-1a 32-bit hash
export const hashString = (s: string): number => {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
};

// Mulberry32 PRNG returning floats in [0, 1)
export const createRng = (seed: string | number): Rng => {
  let state = typeof seed === 'string' ? hashString(seed) : seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

// Inclusive integer in [min, max]
export const randInt = (rng: Rng, min: number, max: number): number => {
  if (max < min) {
    throw new Error(`Invalid randInt bounds: ${min}..${max}`);
  }
  return min + Math.floor(rng() * (max - min + 1));
};

export const shuffle = <T>(rng: Rng, items: readonly T[]): T[] => {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const current = arr[i];
    const target = arr[j];
    if (current !== undefined && target !== undefined) {
      arr[i] = target;
      arr[j] = current;
    }
  }
  return arr;
};

export const pick = <T>(rng: Rng, items: readonly T[]): T => {
  if (items.length === 0) {
    throw new Error('Cannot pick from empty array');
  }
  const idx = Math.floor(rng() * items.length);
  const item = items[idx];
  if (item === undefined) {
    throw new Error('Picked undefined element');
  }
  return item;
};
