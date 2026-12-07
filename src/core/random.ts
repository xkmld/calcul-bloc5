/** RNG con semilla (mulberry32) para casos reproducibles */
export type Rng = {
  next: () => number;
  int: (a: number, b: number) => number;
  intNZ: (a: number, b: number) => number;
  pick: <T>(xs: readonly T[]) => T;
  bool: (p?: number) => boolean;
  shuffle: <T>(xs: T[]) => T[];
  sign: () => 1 | -1;
};

export function makeRng(seed: number): Rng {
  let s = seed >>> 0;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (a: number, b: number) => a + Math.floor(next() * (b - a + 1));
  const rng: Rng = {
    next,
    int,
    intNZ: (a, b) => { let v = 0; while (v === 0) v = int(a, b); return v; },
    pick: (xs) => xs[Math.floor(next() * xs.length)],
    bool: (p = 0.5) => next() < p,
    shuffle: (xs) => {
      const a = [...xs];
      for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
      return a;
    },
    sign: () => (next() < 0.5 ? -1 : 1),
  };
  return rng;
}

export const randomSeed = () => Math.floor(Math.random() * 1e6);
