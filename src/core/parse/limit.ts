import { parseNumber } from './expr';

/** «No existe» en varias formas (es/ca/en) */
export const DNE_RE = /^\s*(∄|no\s*existe(ix)?|no\s*exist|dne|no)\s*$/i;

/** Quita "L =", "lim =" del principio */
export const stripLimitLhs = (s: string) => s.replace(/^\s*(l|lim|f\(x\))\s*=\s*/i, '');

/** Valor de un límite: número, ±Infinity, 'dne' (no existe) o null si no se entiende */
export function parseLimit(input: string): number | 'dne' | null {
  const s = stripLimitLhs(input).trim();
  if (!s) return null;
  if (DNE_RE.test(s)) return 'dne';
  const n = parseNumber(s);
  if (n === null || Number.isNaN(n)) return null;
  return n;
}
