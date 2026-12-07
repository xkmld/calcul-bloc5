import { parseNumber, relClose } from './expr';
import { splitTop } from './intervals';

export const EMPTY_RE = /^\s*(∅|\{\s*\}|no\s*hay|ninguna?|ningun|cap|cap\s*solució|sin\s*soluci[oó]n|none|vac[ií]o|buit)\s*$/i;

/** Lista de números separados por comas o ";" (admite "x = 1, x = -2", "{1, 2}", "∅") */
export function parseNumberList(input: string): number[] | null {
  let s = input.trim();
  if (EMPTY_RE.test(s)) return [];
  s = s.replace(/^\{(.*)\}$/, '$1');
  const parts = splitTop(s, ',;').map((p) => p.trim().replace(/^x\s*=\s*/i, '')).filter((p) => p !== '');
  if (parts.length === 0) return null;
  const out: number[] = [];
  for (const p of parts) {
    const v = parseNumber(p);
    if (v === null) return null;
    out.push(v);
  }
  return out;
}

export type ListFeedback =
  | { kind: 'ok' }
  | { kind: 'extra'; v: number }
  | { kind: 'missing'; count: number }
  | { kind: 'dup' };

/** Compara conjuntos de números (sin orden) */
export function compareNumberSets(user: number[], want: number[], tol = 1e-7): ListFeedback {
  for (let i = 0; i < user.length; i++)
    for (let j = i + 1; j < user.length; j++) if (relClose(user[i], user[j], tol)) return { kind: 'dup' };
  for (const u of user) if (!want.some((w) => relClose(u, w, tol))) return { kind: 'extra', v: u };
  const missing = want.filter((w) => !user.some((u) => relClose(u, w, tol))).length;
  if (missing) return { kind: 'missing', count: missing };
  return { kind: 'ok' };
}

/** Punto (a, b) */
export function parsePoint(input: string): [number, number] | 'none' | null {
  const s = input.trim();
  if (EMPTY_RE.test(s)) return 'none';
  const inner = s.replace(/^[A-Za-z]?\s*=?\s*\(/, '(').replace(/^\((.*)\)$/, '$1');
  const parts = splitTop(inner, ',;');
  if (parts.length !== 2) return null;
  const a = parseNumber(parts[0]), b = parseNumber(parts[1]);
  if (a === null || b === null) return null;
  return [a, b];
}
