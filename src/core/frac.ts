/** Aritmética racional exacta para generar ejercicios "bonitos" */
export type Frac = { n: number; d: number };

const gcd = (a: number, b: number): number => {
  a = Math.abs(a); b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a || 1;
};

export const F = (n: number, d = 1): Frac => {
  if (d === 0) throw new Error('den 0');
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(n, d);
  return { n: n / g, d: d / g };
};
export const add = (a: Frac, b: Frac) => F(a.n * b.d + b.n * a.d, a.d * b.d);
export const sub = (a: Frac, b: Frac) => F(a.n * b.d - b.n * a.d, a.d * b.d);
export const mul = (a: Frac, b: Frac) => F(a.n * b.n, a.d * b.d);
export const div = (a: Frac, b: Frac) => F(a.n * b.d, a.d * b.n);
export const neg = (a: Frac) => F(-a.n, a.d);
export const val = (a: Frac) => a.n / a.d;
export const isInt = (a: Frac) => a.d === 1;
export const eq = (a: Frac, b: Frac) => a.n === b.n && a.d === b.d;

/** LaTeX de la fracción, p.ej. -\frac{2}{3} */
export function ftex(a: Frac): string {
  if (a.d === 1) return String(a.n);
  return (a.n < 0 ? '-' : '') + `\\frac{${Math.abs(a.n)}}{${a.d}}`;
}
/** Texto plano, p.ej. -2/3 */
export function fstr(a: Frac): string {
  return a.d === 1 ? String(a.n) : `${a.n}/${a.d}`;
}
