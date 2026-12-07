import { parseNumber } from './expr';
import { numLabel, numTex } from '../format';

/** Intervalo real. Extremos infinitos con ±Infinity (siempre abiertos). */
export type Interval = { a: number; b: number; lc: boolean; rc: boolean; aTex?: string; bTex?: string };

export const iv = (a: number, b: number, lc: boolean, rc: boolean, aTex?: string, bTex?: string): Interval => ({
  a, b, lc: isFinite(a) && lc, rc: isFinite(b) && rc, aTex, bTex,
});
export const R: Interval[] = [iv(-Infinity, Infinity, false, false)];

const EPS = 1e-9;
const same = (x: number, y: number) => (x === y) || Math.abs(x - y) < EPS * Math.max(1, Math.abs(x));

/** Ordena y fusiona intervalos solapados o contiguos */
export function normalizeSet(ivs: Interval[]): Interval[] {
  const xs = ivs.filter((i) => i.a < i.b || (same(i.a, i.b) && i.lc && i.rc)).map((i) => ({ ...i }));
  xs.sort((p, q) => p.a - q.a || (p.lc === q.lc ? 0 : p.lc ? -1 : 1));
  const out: Interval[] = [];
  for (const cur of xs) {
    const last = out[out.length - 1];
    if (last && (cur.a < last.b - EPS || (same(cur.a, last.b) && (last.rc || cur.lc)))) {
      if (cur.b > last.b + EPS || (same(cur.b, last.b) && cur.rc)) {
        if (same(cur.b, last.b)) last.rc = last.rc || cur.rc; else { last.b = cur.b; last.rc = cur.rc; last.bTex = cur.bTex; }
      }
      if (same(cur.a, last.a)) last.lc = last.lc || cur.lc;
    } else out.push(cur);
  }
  return out;
}

export const contains = (set: Interval[], x: number) =>
  set.some((i) => (x > i.a || (i.lc && same(x, i.a))) && (x < i.b || (i.rc && same(x, i.b))) && !(same(x, i.a) && !i.lc) && !(same(x, i.b) && !i.rc));

export type ParseResult = { ok: true; set: Interval[] } | { ok: false; error: string };

/** Divide por comas al nivel superior (no dentro de paréntesis de funciones) */
export function splitTop(s: string, seps = ','): string[] {
  const parts: string[] = [];
  let depth = 0, cur = '';
  for (const c of s) {
    if (c === '(' || c === '[' || c === '{') depth++;
    if (c === ')' || c === ']' || c === '}') depth--;
    if (depth === 0 && seps.includes(c)) { parts.push(cur); cur = ''; } else cur += c;
  }
  parts.push(cur);
  return parts;
}

/**
 * Acepta: "(-inf,-2] U [2/3, inf)", "R", "ℝ", "∅", "{}", "{3}", también "]a,b[" (notación francesa)
 * y separador ";" dentro del intervalo.
 */
export function parseIntervals(input: string): ParseResult {
  let s = input.trim().replace(/∞/g, 'inf').replace(/[−–]/g, '-').replace(/\s+/g, ' ');
  if (s === '') return { ok: false, error: 'empty' };
  if (/^(∅|\{\s*\}|vacio|vacío|buit|ninguno|ninguna|cap)$/i.test(s)) return { ok: true, set: [] };
  if (/^(R|ℝ|\(-inf,\s*\+?inf\))$/i.test(s)) return { ok: true, set: R };
  const pieces = s.split(/\s*(?:∪|\bU\b|\bu\b)\s*/);
  const out: Interval[] = [];
  for (let p of pieces) {
    p = p.trim();
    if (!p) return { ok: false, error: 'piece' };
    if (/^(R|ℝ)$/.test(p)) { out.push(...R); continue; }
    if (p.startsWith('{') && p.endsWith('}')) {
      for (const e of splitTop(p.slice(1, -1))) {
        const v = parseNumber(e);
        if (v === null) return { ok: false, error: e };
        out.push(iv(v, v, true, true));
      }
      continue;
    }
    const L = p[0], Rr = p[p.length - 1];
    if (!'([]'.includes(L) || !')]['.includes(Rr)) return { ok: false, error: p };
    const inner = p.slice(1, -1);
    let parts = splitTop(inner, ',;');
    if (parts.length !== 2) return { ok: false, error: p };
    const pa = parts[0].trim(), pb = parts[1].trim();
    const a = /^-\s*inf/i.test(pa) ? -Infinity : parseNumber(pa);
    const b = /^\+?\s*inf/i.test(pb) ? Infinity : parseNumber(pb);
    if (a === null || b === null) return { ok: false, error: p };
    if (a > b) return { ok: false, error: p };
    out.push(iv(a, b, L === '[', Rr === ']'));
  }
  return { ok: true, set: normalizeSet(out) };
}

export function setsEqual(x: Interval[], y: Interval[]): boolean {
  const a = normalizeSet(x), b = normalizeSet(y);
  if (a.length !== b.length) return false;
  return a.every((i, k) => {
    const j = b[k];
    return same(i.a, j.a) && same(i.b, j.b) && i.lc === j.lc && i.rc === j.rc;
  });
}

export type IntervalFeedback =
  | { kind: 'ok' }
  | { kind: 'brackets'; at: number }
  | { kind: 'extra'; x: number }
  | { kind: 'missing'; x: number };

/** Explica la diferencia con un testigo concreto */
export function compareSets(user: Interval[], want: Interval[]): IntervalFeedback {
  if (setsEqual(user, want)) return { kind: 'ok' };
  const ends = new Set<number>();
  for (const i of [...user, ...want]) { if (isFinite(i.a)) ends.add(i.a); if (isFinite(i.b)) ends.add(i.b); }
  const es = [...ends].sort((p, q) => p - q);
  // ¿mismo conjunto salvo extremos?
  for (const e of es) {
    if (contains(user, e) !== contains(want, e)) {
      const interiorSame = [e - 1e-4, e + 1e-4].every((x) => contains(user, x) === contains(want, x));
      if (interiorSame) return { kind: 'brackets', at: e };
    }
  }
  const tests: number[] = [];
  if (es.length === 0) tests.push(0, 1, -1);
  else {
    tests.push(es[0] - 1, es[es.length - 1] + 1, -1000, 1000);
    for (let k = 0; k < es.length - 1; k++) tests.push((es[k] + es[k + 1]) / 2);
    tests.push(...es);
  }
  for (const x of tests) {
    const u = contains(user, x), w = contains(want, x);
    if (u && !w) return { kind: 'extra', x };
    if (!u && w) return { kind: 'missing', x };
  }
  return { kind: 'brackets', at: es[0] ?? 0 };
}

function endTex(v: number, t?: string) {
  if (t) return t;
  return numTex(v);
}

/** LaTeX de una unión de intervalos */
export function setTex(set: Interval[]): string {
  const n = normalizeSet(set);
  if (n.length === 0) return '\\varnothing';
  if (n.length === 1 && n[0].a === -Infinity && n[0].b === Infinity) return '\\mathbb{R}';
  return n
    .map((i) => {
      if (same(i.a, i.b)) return `\\{${endTex(i.a, i.aTex)}\\}`;
      const a = i.a === -Infinity ? '-\\infty' : endTex(i.a, i.aTex);
      const b = i.b === Infinity ? '+\\infty' : endTex(i.b, i.bTex);
      return `${i.lc ? '[' : '('}${a},\\, ${b}${i.rc ? ']' : ')'}`;
    })
    .join(' \\cup ');
}

/** Texto plano (lo que escribiría el alumno) */
export function setStr(set: Interval[]): string {
  const n = normalizeSet(set);
  if (n.length === 0) return '∅';
  return n.map((i) => `${i.lc ? '[' : '('}${i.a === -Infinity ? '-inf' : numLabel(i.a)}, ${i.b === Infinity ? 'inf' : numLabel(i.b)}${i.rc ? ']' : ')'}`).join(' U ');
}

/** LaTeX para la vista previa de lo que escribe el usuario */
export function intervalsPreviewTex(input: string): string | null {
  const r = parseIntervals(input);
  if (!r.ok) return null;
  return setTex(r.set);
}

export type Crit = { v: number; tex?: string };

/**
 * Resuelve {x : pred(x)} sabiendo que pred solo puede cambiar en los puntos críticos.
 * Comprueba cada punto crítico y un punto interior de cada tramo.
 */
export function solveSet(crits: Crit[], pred: (x: number) => boolean): Interval[] {
  const cs = [...crits].filter((c) => isFinite(c.v)).sort((p, q) => p.v - q.v)
    .filter((c, i, arr) => i === 0 || !same(c.v, arr[i - 1].v));
  const out: Interval[] = [];
  const edges = [{ v: -Infinity } as Crit, ...cs, { v: Infinity } as Crit];
  for (let k = 0; k < edges.length - 1; k++) {
    const lo = edges[k], hi = edges[k + 1];
    const mid = !isFinite(lo.v) && !isFinite(hi.v) ? 0 : !isFinite(lo.v) ? hi.v - 1 : !isFinite(hi.v) ? lo.v + 1 : (lo.v + hi.v) / 2;
    if (pred(mid)) out.push(iv(lo.v, hi.v, isFinite(lo.v) && safe(pred, lo.v), isFinite(hi.v) && safe(pred, hi.v), lo.tex, hi.tex));
  }
  for (const c of cs) if (safe(pred, c.v)) out.push(iv(c.v, c.v, true, true, c.tex, c.tex));
  return normalizeSet(out);
}
const safe = (p: (x: number) => boolean, x: number) => { try { return p(x); } catch { return false; } };

/** Quita un punto de un conjunto */
export function removePoint(set: Interval[], p: number): Interval[] {
  const out: Interval[] = [];
  for (const i of set) {
    if (p > i.a && p < i.b) {
      out.push(iv(i.a, p, i.lc, false, i.aTex), iv(p, i.b, false, i.rc, undefined, i.bTex));
    } else if (same(p, i.a)) out.push({ ...i, lc: false });
    else if (same(p, i.b)) out.push({ ...i, rc: false });
    else out.push(i);
  }
  return normalizeSet(out);
}
