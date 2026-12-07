import { F, ftex, type Frac } from './frac';

/** Coeficiente delante de una potencia: 1 -> '', -1 -> '-' */
function coefTex(c: Frac, isFirst: boolean, withVar: boolean): string {
  const neg = c.n < 0;
  const abs = F(Math.abs(c.n), c.d);
  let body = withVar && abs.n === 1 && abs.d === 1 ? '' : ftex(abs);
  const sign = neg ? '-' : isFirst ? '' : '+';
  return (isFirst ? sign : ` ${sign} `) + body;
}

/** Polinomio en x a partir de coeficientes (grado alto primero). Acepta number o Frac. */
export function polyTex(coefs: (number | Frac)[], v = 'x'): string {
  const cs = coefs.map((c) => (typeof c === 'number' ? F(c) : c));
  const deg = cs.length - 1;
  let out = '';
  cs.forEach((c, i) => {
    if (c.n === 0) return;
    const p = deg - i;
    const varPart = p === 0 ? '' : p === 1 ? v : `${v}^{${p}}`;
    out += coefTex(c, out === '', p > 0) + varPart;
  });
  return out === '' ? '0' : out;
}

/** Texto plano para mathjs */
export function polyStr(coefs: (number | Frac)[], v = 'x'): string {
  const cs = coefs.map((c) => (typeof c === 'number' ? F(c) : c));
  const deg = cs.length - 1;
  const parts: string[] = [];
  cs.forEach((c, i) => {
    if (c.n === 0) return;
    const p = deg - i;
    const vp = p === 0 ? '' : p === 1 ? v : `${v}^${p}`;
    parts.push(`(${c.n}/${c.d})${vp ? '*' + vp : ''}`);
  });
  return parts.length ? parts.join(' + ') : '0';
}

/** (x - r) en LaTeX con r fracción */
export function factorTex(r: Frac, v = 'x'): string {
  if (r.n === 0) return v;
  if (r.d === 1) return r.n > 0 ? `(${v} - ${r.n})` : `(${v} + ${-r.n})`;
  // (dx - n)
  const n = r.n;
  return n > 0 ? `(${r.d}${v} - ${n})` : `(${r.d}${v} + ${-n})`;
}

/** Recta y = mx + n en LaTeX */
export function lineTex(m: Frac, n: Frac): string {
  if (m.n === 0) return `y = ${ftex(n)}`;
  const mPart = coefTex(m, true, true) + 'x';
  const nPart = n.n === 0 ? '' : n.n > 0 ? ` + ${ftex(n)}` : ` - ${ftex(F(-n.n, n.d))}`;
  return `y = ${mPart}${nPart}`;
}

/** Signo con número: +3 / -3 para escribir "x + 3" */
export function signed(n: number | Frac): string {
  const f = typeof n === 'number' ? F(n) : n;
  if (f.n === 0) return '';
  return f.n > 0 ? ` + ${ftex(f)}` : ` - ${ftex(F(-f.n, f.d))}`;
}

const near = (a: number, b: number) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a));

/** Intenta reconocer un número como LaTeX exacto: enteros, fracciones, raíces, múltiplos de raíz */
export function numTex(v: number): string {
  if (v === Infinity) return '+\\infty';
  if (v === -Infinity) return '-\\infty';
  const s = v < 0 ? '-' : '';
  const a = Math.abs(v);
  for (let q = 1; q <= 60; q++) {
    const p = Math.round(a * q);
    if (near(a, p / q)) return s + (q === 1 ? `${p}` : `\\frac{${p}}{${q}}`);
  }
  // a = (p/q) sqrt(r)
  for (let r = 2; r <= 200; r++) {
    if (Number.isInteger(Math.sqrt(r))) continue;
    if (hasSquareFactor(r)) continue;
    const k = a / Math.sqrt(r);
    for (let q = 1; q <= 24; q++) {
      const p = Math.round(k * q);
      if (p > 0 && near(k, p / q)) {
        const num = (p === 1 ? '' : p) + `\\sqrt{${r}}`;
        return s + (q === 1 ? num : `\\frac{${num}}{${q}}`);
      }
    }
  }
  // múltiplo racional de pi
  const pt = piTex(v, 72);
  if (pt) return pt;
  return (Math.round(v * 1000) / 1000).toString();
}

function hasSquareFactor(r: number) {
  for (let k = 2; k * k <= r; k++) if (r % (k * k) === 0) return true;
  return false;
}

/** v como múltiplo racional de pi, p.ej. \frac{3\pi}{4}. null si no lo es. */
export function piTex(v: number, maxDen = 72): string | null {
  const k = v / Math.PI;
  for (let q = 1; q <= maxDen; q++) {
    const p = Math.round(k * q);
    if (near(k, p / q)) {
      if (p === 0) return '0';
      const s = p < 0 ? '-' : '';
      const ap = Math.abs(p);
      const num = (ap === 1 ? '' : ap) + '\\pi';
      return s + (q === 1 ? num : `\\frac{${num}}{${q}}`);
    }
  }
  return null;
}

/** Texto plano corto para etiquetas en SVG */
export function numLabel(v: number): string {
  if (!isFinite(v)) return v > 0 ? '+∞' : '−∞';
  const s = v < 0 ? '−' : '';
  const a = Math.abs(v);
  for (let q = 1; q <= 24; q++) {
    const p = Math.round(a * q);
    if (near(a, p / q)) return s + (q === 1 ? `${p}` : `${p}/${q}`);
  }
  for (let r = 2; r <= 99; r++) {
    if (Number.isInteger(Math.sqrt(r)) || hasSquareFactor(r)) continue;
    const k = a / Math.sqrt(r);
    for (let q = 1; q <= 12; q++) {
      const p = Math.round(k * q);
      if (p > 0 && near(k, p / q)) return s + (p === 1 ? '' : p) + `√${r}` + (q === 1 ? '' : `/${q}`);
    }
  }
  return (Math.round(v * 100) / 100).toString();
}
