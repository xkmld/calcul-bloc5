/**
 * Matemática del bloque: polinomios de Taylor con coeficientes racionales exactos
 * y aproximaciones con el resto de Lagrange.
 */
import { F, div, mul, sub, val, type Frac } from '../core/frac';

export const fact = (n: number) => { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; };

export const fpow = (a: Frac, n: number): Frac => {
  let r = F(1);
  for (let i = 0; i < Math.abs(n); i++) r = mul(r, a);
  return n < 0 ? div(F(1), r) : r;
};

/** r(r-1)···(r-j+1) (factorial descendente, exacto) */
export const falling = (r: Frac, j: number): Frac => {
  let p = F(1);
  for (let i = 0; i < j; i++) p = mul(p, sub(r, F(i)));
  return p;
};

/* ---------------- Series conocidas en u = 0 ---------------- */

export type BaseId = 'exp' | 'sin' | 'cos' | 'ln1p' | 'geom';

export const BASE: Record<BaseId, { coef: (j: number) => Frac; f: (u: number) => number; seriesTex: string }> = {
  exp: { coef: (j) => F(1, fact(j)), f: Math.exp, seriesTex: String.raw`e^u = 1 + u + \frac{u^2}{2!} + \frac{u^3}{3!} + \frac{u^4}{4!} + \cdots` },
  sin: { coef: (j) => (j % 2 ? F((j - 1) % 4 === 0 ? 1 : -1, fact(j)) : F(0)), f: Math.sin, seriesTex: String.raw`\sin u = u - \frac{u^3}{3!} + \frac{u^5}{5!} - \frac{u^7}{7!} + \cdots` },
  cos: { coef: (j) => (j % 2 ? F(0) : F(j % 4 === 0 ? 1 : -1, fact(j))), f: Math.cos, seriesTex: String.raw`\cos u = 1 - \frac{u^2}{2!} + \frac{u^4}{4!} - \frac{u^6}{6!} + \cdots` },
  ln1p: { coef: (j) => (j === 0 ? F(0) : F(j % 2 ? 1 : -1, j)), f: (u) => Math.log(1 + u), seriesTex: String.raw`\ln(1 + u) = u - \frac{u^2}{2} + \frac{u^3}{3} - \frac{u^4}{4} + \cdots` },
  geom: { coef: () => F(1), f: (u) => 1 / (1 - u), seriesTex: String.raw`\frac{1}{1 - u} = 1 + u + u^2 + u^3 + u^4 + \cdots` },
};

/** k·x^m en LaTeX ('2x', '-x^{2}', 'x') */
export const monoTex = (k: number, m = 1, v = 'x') => {
  const p = m === 1 ? v : `${v}^{${m}}`;
  return (k === 1 ? '' : k === -1 ? '-' : String(k)) + p;
};

/** LaTeX de base(u) con u = k·x^m */
export function baseTex(b: BaseId, k: number, m = 1): string {
  const u = monoTex(k, m);
  const abs = monoTex(Math.abs(k), m);
  switch (b) {
    case 'exp': return `e^{${u}}`;
    case 'sin': return k === 1 && m === 1 ? '\\sin x' : `\\sin(${u})`;
    case 'cos': return k === 1 && m === 1 ? '\\cos x' : `\\cos(${u})`;
    case 'ln1p': return `\\ln(1 ${k > 0 ? '+' : '-'} ${abs})`;
    case 'geom': return `\\dfrac{1}{1 ${k > 0 ? '-' : '+'} ${abs}}`;
  }
}

/** Polinomio de Taylor ordenado por grados crecientes: 1 - \frac{x^{2}}{2} + ... */
export function taylorTex(cs: Frac[], v = 'x'): string {
  let out = '';
  cs.forEach((c, k) => {
    if (c.n === 0) return;
    const pw = k === 0 ? '' : k === 1 ? v : `${v}^{${k}}`;
    const an = Math.abs(c.n);
    let term: string;
    if (k === 0) term = c.d === 1 ? `${an}` : `\\frac{${an}}{${c.d}}`;
    else if (c.d === 1) term = (an === 1 ? '' : `${an}`) + pw;
    else term = `\\frac{${an === 1 ? '' : an}${pw}}{${c.d}}`;
    out += out === '' ? (c.n < 0 ? '-' : '') + term : (c.n < 0 ? ' - ' : ' + ') + term;
  });
  return out || '0';
}

/** Texto plano (para escribir respuestas en los tests) */
export function taylorStr(cs: Frac[], v = 'x'): string {
  const parts = cs.map((c, k) => (c.n === 0 ? '' : `(${c.n}/${c.d})${k === 0 ? '' : `*${v}^${k}`}`)).filter(Boolean);
  return parts.length ? parts.join(' + ') : '0';
}

export const evalPoly = (cs: Frac[], t: number) => cs.reduce((s, c, k) => s + val(c) * t ** k, 0);

/* ---------------- números decimales «a la europea» ---------------- */

/** 0.0998333 -> 0{,}0998333 (LaTeX) */
export const dec = (v: number, d = 8) => {
  let s = (Math.abs(v) < 1e-12 ? 0 : v).toFixed(d);
  if (s.includes('.')) s = s.replace(/0+$/, '').replace(/\.$/, '');
  return s.replace('.', '{,}');
};
/** 0.000166 -> 1{,}67\cdot 10^{-4} */
export const sci = (v: number) => {
  if (v === 0) return '0';
  const [m, e] = v.toExponential(2).split('e');
  const mm = m.replace(/\.?0+$/, '').replace('.', '{,}');
  return `${mm === '1' ? '' : mm + '\\cdot '}10^{${Number(e)}}`;
};
/** 10^{-4} */
export const tolTex = (k: number) => `10^{-${k}}`;

/* ---------------- aproximación con el resto de Lagrange ---------------- */

export type LCase = {
  fTex: string;             // 'e^x'
  a: number; aTex: string;  // centro
  h: number;                // x0 = a + h
  x0: number;
  targetTex: string;        // 'e^{0{,}3}'
  exact: number;
  coef: (j: number) => Frac;             // coeficiente de Taylor en a
  derivTex: (j: number) => string;       // f^{(j)}(x)
  /** cota superior (la «de clase») de |f^{(j)}(c)| con c entre a y x0, con su justificación */
  M: (j: number) => number;
  Mtex: (j: number) => string;
  Mval: (j: number) => string;           // la cota M en LaTeX
  /** cota inferior de |f^{(j)}(c)|: sirve para saber que n−1 NO basta con ninguna acotación */
  m: (j: number) => number;
  k: number;                // error < 10^{-k}
};

export const tolOf = (c: LCase) => 10 ** -c.k;
export const boundOf = (c: LCase, n: number) => (c.M(n + 1) * Math.abs(c.h) ** (n + 1)) / fact(n + 1);
export const lowerOf = (c: LCase, n: number) => (c.m(n + 1) * Math.abs(c.h) ** (n + 1)) / fact(n + 1);
export const approxOf = (c: LCase, n: number) => { let s = 0; for (let j = 0; j <= n; j++) s += val(c.coef(j)) * c.h ** j; return s; };
export const coefsOf = (c: LCase, n: number) => Array.from({ length: n + 1 }, (_, j) => c.coef(j));

/** Menor grado n cuya cota de Lagrange es < 10^{-k} */
export function nStar(c: LCase, nMax = 12): number {
  for (let n = 0; n <= nMax; n++) if (boundOf(c, n) < tolOf(c)) return n;
  return -1;
}

/** El grado mínimo no depende de cómo se acote: con n* − 1 ni la cota más fina baja de 10^{-k} */
export function isRobust(c: LCase): boolean {
  const n = nStar(c);
  return n >= 1 && lowerOf(c, n - 1) >= tolOf(c) && Math.abs(c.exact - approxOf(c, n)) < tolOf(c);
}

const hTexOf = (h: number) => dec(h, 6);

/** e^x en 0, evaluada en h */
export function expCase(h: number, k: number): LCase {
  return {
    fTex: 'e^x', a: 0, aTex: '0', h, x0: h, targetTex: `e^{${hTexOf(h)}}`, exact: Math.exp(h), k,
    coef: (j) => F(1, fact(j)),
    derivTex: () => 'e^x',
    M: () => (h > 0 ? 3 : 1),
    Mval: () => (h > 0 ? '3' : '1'),
    Mtex: () => (h > 0 ? `0 < c < ${hTexOf(h)} \\Rightarrow e^c < e^{${hTexOf(h)}} < e < 3` : `${hTexOf(h)} < c < 0 \\Rightarrow e^c < e^0 = 1`),
    m: () => (h > 0 ? 1 : Math.exp(h)),
  };
}

/** sin x o cos x en 0, evaluadas en h */
export function trigCase(fn: 'sin' | 'cos', h: number, k: number): LCase {
  const cyc = fn === 'sin' ? ['\\sin x', '\\cos x', '-\\sin x', '-\\cos x'] : ['\\cos x', '-\\sin x', '-\\cos x', '\\sin x'];
  const isSin = (j: number) => (fn === 'sin' ? j % 2 === 0 : j % 2 === 1); // f^{(j)} = ±sin
  return {
    fTex: `\\${fn} x`, a: 0, aTex: '0', h, x0: h, targetTex: `\\${fn}(${hTexOf(h)})`, exact: Math[fn](h), k,
    coef: BASE[fn].coef,
    derivTex: (j) => cyc[j % 4],
    M: () => 1,
    Mval: () => '1',
    Mtex: (j) => `|f^{(${j})}(c)| = |\\${isSin(j) ? 'sin' : 'cos'} c| \\le 1`,
    m: (j) => (isSin(j) ? 0 : Math.cos(Math.abs(h))),
  };
}

/** raíz q-ésima x^{1/q} centrada en a = s^q (cuadrado/cubo perfecto), evaluada en a + h con h > 0 */
export function rootCase(q: 2 | 3, s: number, h: number, k: number): LCase {
  const a = s ** q, r = F(1, q), x0 = +(a + h).toFixed(6);
  const rootT = (x: string) => (q === 2 ? `\\sqrt{${x}}` : `\\sqrt[3]{${x}}`);
  // a^{r - j} = s^{1 - q j}
  const aPow = (j: number) => fpow(F(s), 1 - q * j);
  const expT = (j: number) => { const e = sub(r, F(j)); return e.d === 1 ? `${e.n}` : `${e.n < 0 ? '-' : ''}${Math.abs(e.n)}/${e.d}`; };
  const fracT = (f: Frac) => (f.d === 1 ? `${f.n}` : `${f.n < 0 ? '-' : ''}\\frac{${Math.abs(f.n)}}{${f.d}}`);
  return {
    fTex: rootT('x'), a, aTex: String(a), h, x0, targetTex: rootT(dec(x0, 6)), exact: x0 ** (1 / q), k,
    coef: (j) => div(mul(falling(r, j), aPow(j)), F(fact(j))),
    derivTex: (j) => (j === 0 ? rootT('x') : `${fracT(falling(r, j))}\\,x^{${expT(j)}}`),
    M: (j) => Math.abs(val(falling(r, j))) * val(aPow(j)),
    Mval: (j) => { const fj = falling(r, j); return fracT(mul(F(Math.abs(fj.n), fj.d), aPow(j))); },
    Mtex: (j) => {
      const fj = falling(r, j); const af = F(Math.abs(fj.n), fj.d);
      const bound = mul(af, aPow(j));
      return `c > ${a} \\Rightarrow |f^{(${j})}(c)| = ${fracT(af)}\\,c^{${expT(j)}} < ${fracT(af)}\\cdot ${a}^{${expT(j)}} = ${fracT(bound)}`;
    },
    m: (j) => Math.abs(val(falling(r, j))) * x0 ** (val(r) - j),
  };
}

/** ln x centrada en 1, evaluada en 1 + h con h > 0 */
export function lnCase(h: number, k: number): LCase {
  const x0 = +(1 + h).toFixed(6);
  return {
    fTex: '\\ln x', a: 1, aTex: '1', h, x0, targetTex: `\\ln(${dec(x0, 6)})`, exact: Math.log(x0), k,
    coef: (j) => (j === 0 ? F(0) : F(j % 2 ? 1 : -1, j)),
    derivTex: (j) => (j === 0 ? '\\ln x' : j === 1 ? '\\frac{1}{x}' : `${j % 2 ? '' : '-'}\\frac{${fact(j - 1)}}{x^{${j}}}`),
    M: (j) => fact(j - 1),
    Mval: (j) => String(fact(j - 1)),
    Mtex: (j) => `c > 1 \\Rightarrow |f^{(${j})}(c)| = \\frac{${fact(j - 1)}}{c^{${j}}} < ${fact(j - 1)}`,
    m: (j) => fact(j - 1) / x0 ** j,
  };
}
