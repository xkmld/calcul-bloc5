import { create, all, type EvalFunction } from 'mathjs';

export const math = create(all, {});
// ln como logaritmo natural; log(x) natural, log(x, b) en base b
math.import({ ln: (x: number) => Math.log(x) }, { override: true });

/** Normaliza lo que escribe el usuario a sintaxis de mathjs */
export function normalize(input: string): string {
  let s = input.trim();
  s = s
    .replace(/[−–]/g, '-')
    .replace(/[·×]/g, '*')
    .replace(/÷/g, '/')
    .replace(/π/g, 'pi')
    .replace(/∞/g, 'inf')
    .replace(/√\s*\(/g, 'sqrt(')
    .replace(/∛\s*\(/g, 'cbrt(')
    .replace(/√\s*([0-9a-z.]+)/gi, 'sqrt($1)')
    .replace(/∛\s*([0-9a-z.]+)/gi, 'cbrt($1)')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/\binf(inity)?\b/gi, 'Infinity')
    .replace(/\bsen\b/g, 'sin')
    .replace(/\btg\b/g, 'tan')
    .replace(/\bcotg\b/g, 'cot')
    .replace(/\bcosec\b/g, 'csc')
    .replace(/\barcsin\b/g, 'asin')
    .replace(/\barccos\b/g, 'acos')
    .replace(/\barctan\b/g, 'atan')
    .replace(/\blog_?\{?(\d+(?:\.\d+)?)\}?\s*\(([^()]*(?:\([^()]*\)[^()]*)*)\)/g, 'log($2, $1)')
    .replace(/\blog(\d+)\s*\(/g, 'LOGB$1(');
  // logN(...) -> log(..., N)  (p.ej. log5(x) )
  s = s.replace(/LOGB(\d+)\(([^()]*(?:\([^()]*\)[^()]*)*)\)/g, 'log($2, $1)');
  // "ln 2", "sin x" -> ln(2), sin(x)
  s = s.replace(/\b(ln|log|sin|cos|tan|cot|sec|csc|sqrt|cbrt|exp)\s*(-?[0-9.]+(?:pi)?|x|pi|e)\b(?!\s*\()/g, '$1($2)');
  s = absBars(s);
  return s;
}

/** |x| -> abs(x) decidiendo si cada barra abre o cierra */
function absBars(s: string): string {
  if (!s.includes('|')) return s;
  let out = '';
  let depth = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c !== '|') { out += c; continue; }
    const prev = out.trimEnd().slice(-1);
    const opens = depth === 0 || prev === '' || /[+\-*/^(,=<>]/.test(prev);
    if (opens) { out += 'abs('; depth++; } else { out += ')'; depth--; }
  }
  return out;
}

const cache = new Map<string, EvalFunction | null>();
export function compile(input: string): EvalFunction | null {
  const k = input;
  if (cache.has(k)) return cache.get(k)!;
  let res: EvalFunction | null = null;
  try {
    const node = math.parse(normalize(input));
    res = node.compile();
  } catch {
    res = null;
  }
  cache.set(k, res);
  return res;
}

/** Evalúa como número real; NaN si complejo / error */
export function evalReal(f: EvalFunction, scope: Record<string, number> = {}): number {
  try {
    const v = f.evaluate({ ...scope });
    if (typeof v === 'number') return v;
    if (v && typeof v === 'object' && 're' in v) {
      return Math.abs((v as any).im) < 1e-12 ? (v as any).re : NaN;
    }
    if (typeof v === 'boolean') return NaN;
    return Number(v);
  } catch {
    return NaN;
  }
}

/** Número sin variables (p.ej. "2-sqrt(3)", "31pi/36"). null si no se entiende. */
export function parseNumber(input: string): number | null {
  if (!input.trim()) return null;
  const f = compile(input);
  if (!f) return null;
  const v = evalReal(f);
  return Number.isNaN(v) ? null : v;
}

/** Convierte a LaTeX para la vista previa */
export function toTex(input: string): string | null {
  try {
    return math.parse(normalize(input)).toTex({ parenthesis: 'auto', implicit: 'hide' })
      .replace(/\\mathrm{Infinity}/g, '\\infty').replace(/Infinity/g, '\\infty');
  } catch {
    return null;
  }
}

export const relClose = (a: number, b: number, tol = 1e-7) =>
  Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));

export type ExprCheck =
  | { ok: true }
  | { ok: false; reason: 'parse' }
  | { ok: false; reason: 'differs'; x: number; got: number; want: number };

/** Quita "y =" o "f(x) =" del principio */
export function stripLhs(s: string) {
  return s.replace(/^\s*(y|f\s*\(\s*x\s*\)|f\^?-1\s*\(\s*x\s*\)|f⁻¹\s*\(\s*x\s*\)|g\s*\(\s*x\s*\))\s*=\s*/i, '');
}

/** Compara la expresión del usuario con la esperada muestreando en los puntos dados */
export function checkExpr(input: string, expected: (x: number) => number, samples: number[]): ExprCheck {
  const f = compile(stripLhs(input));
  if (!f) return { ok: false, reason: 'parse' };
  let compared = 0;
  for (const x of samples) {
    const want = expected(x);
    if (!isFinite(want)) continue;
    const got = evalReal(f, { x });
    compared++;
    if (!isFinite(got) || !relClose(got, want, 1e-6)) {
      // buscar un x "bonito" (entero o medio) para explicar el error
      const lo = Math.min(...samples), hi = Math.max(...samples);
      for (const k of [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 8, 10, 0.5, -0.5, 1.5, -1.5]) {
        if (k < lo || k > hi) continue;
        const w = expected(k);
        if (!isFinite(w)) continue;
        const g = evalReal(f, { x: k });
        if (!isFinite(g) || !relClose(g, w, 1e-6)) return { ok: false, reason: 'differs', x: k, got: g, want: w };
      }
      return { ok: false, reason: 'differs', x, got, want };
    }
  }
  if (compared === 0) return { ok: false, reason: 'parse' };
  return { ok: true };
}

/** Puntos de muestreo dentro de una unión de intervalos */
export function samplePoints(ivs: { a: number; b: number }[], n = 24): number[] {
  const pts: number[] = [];
  for (const iv of ivs) {
    const a = isFinite(iv.a) ? iv.a : (isFinite(iv.b) ? iv.b - 12 : -6);
    const b = isFinite(iv.b) ? iv.b : a + 12;
    const k = Math.max(4, Math.round(n / ivs.length));
    for (let i = 0; i < k; i++) {
      const t = (i + 0.5) / k;
      // un poco irregular para evitar coincidencias
      pts.push(a + (b - a) * (t + 0.013 * Math.sin(i * 7.1)));
    }
  }
  return pts;
}
