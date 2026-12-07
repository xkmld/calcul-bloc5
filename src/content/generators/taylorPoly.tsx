import { tx } from '../../i18n/lang';
import type { Generator, Problem } from './types';
import { F, div, ftex, mul, sub, val, type Frac } from '../../core/frac';
import { Plot } from '../../core/Plot';
import type { Rng } from '../../core/random';
import { BASE, baseTex, evalPoly, fact, falling, fpow, monoTex, taylorTex, type BaseId } from '../taylor';

const r = String.raw;

/** expresión en texto (mathjs) de base(u) — solo para los tests */
export const baseExpr = (b: BaseId, u: string) =>
  ({ exp: `exp(${u})`, sin: `sin(${u})`, cos: `cos(${u})`, ln1p: `log(1 + ${u})`, geom: `1/(1 - ${u})` })[b];
const LBL = tx('Polinomio de Taylor (puedes dejar fracciones y factoriales):', 'Polinomi de Taylor (pots deixar fraccions i factorials):');
const FORMULA = tx(r`$P_n(x) = \displaystyle\sum_{k=0}^{n} \frac{f^{(k)}(a)}{k!}(x - a)^k$`, r`$P_n(x) = \displaystyle\sum_{k=0}^{n} \frac{f^{(k)}(a)}{k!}(x - a)^k$`);

function problem(fTex: string, f: (x: number) => number, a: number, n: number, cs: Frac[], steps: Problem['steps'], xr: [number, number], expr: string): Problem {
  const v = a === 0 ? 'x' : `(x ${a > 0 ? '-' : '+'} ${Math.abs(a)})`;
  const P = (x: number) => evalPoly(cs, x - a);
  const ys = [-1, -0.5, 0, 0.5, 1].map((t) => f(a + t * (xr[1] - xr[0]) / 4)).filter(isFinite);
  const lo = Math.min(...ys), hi = Math.max(...ys), pad = Math.max(1, (hi - lo) * 0.6);
  return {
    statement: tx(`Calcula el polinomio de Taylor de grado ${n} de $f(x) = ${fTex}$ en $x = ${a}$.`, `Calcula el polinomi de Taylor de grau ${n} de $f(x) = ${fTex}$ a $x = ${a}$.`),
    fields: [{ kind: 'expr', label: LBL, prefixTex: `P_{${n}}(x) =`, want: P, domain: [{ a: a - 1, b: a + 1 }], wantTex: taylorTex(cs, v) }],
    steps: [
      ...steps,
      tx(r`$$\boxed{P_{${n}}(x) = ${taylorTex(cs, v)}}$$`, r`$$\boxed{P_{${n}}(x) = ${taylorTex(cs, v)}}$$`),
      <Plot xr={xr} yr={[lo - pad, hi + pad]} fns={[{ f, label: 'y = f(x)' }, { f: P, label: `y = P${n}(x)`, dash: true }]} points={[{ x: a, y: f(a), color: 'var(--c3)' }]} />,
    ],
    meta: { expr, a, coefs: cs.map(val) },
  };
}

/** Tabla k | f^{(k)}(a) | coeficiente */
function table(a: number, cs: Frac[]) {
  const ks = cs.map((_, k) => k);
  const tt = r`\begin{array}{c|${'c'.repeat(cs.length)}} k & ${ks.join(' & ')} \\ \hline f^{(k)}(${a}) & ${cs.map((c, k) => ftex(mul(c, F(fact(k))))).join(' & ')} \\ \frac{f^{(k)}(${a})}{k!} & ${cs.map((c) => ftex(c)).join(' & ')} \end{array}`;
  return tx(r`Coeficientes: $$${tt}$$`, r`Coeficients: $$${tt}$$`);
}

/** Nivel 1: base(kx) en 0, derivando */
function level1(rng: Rng): Problem {
  const b: BaseId = rng.pick(['exp', 'sin', 'cos', 'ln1p', 'geom'] as const);
  const k = b === 'ln1p' || b === 'geom' ? rng.pick([1, -1, 2, -2]) : rng.pick([1, -1, 2, -2, 3]);
  const n = rng.pick([3, 4, 5]);
  const cs = Array.from({ length: n + 1 }, (_, j) => mul(BASE[b].coef(j), fpow(F(k), j)));
  const fTex = baseTex(b, k);
  const derivs: Record<BaseId, string> = {
    exp: `f^{(k)}(x) = ${k === 1 ? '' : `(${k})^k`} e^{${monoTex(k)}}`,
    sin: r`f^{(k)}(0) = ${k === 1 ? '' : `(${k})^k \\cdot `}\sin^{(k)}(0), \qquad \sin^{(k)}(0) = 0,\ 1,\ 0,\ -1,\ 0,\ 1,\ \dots`,
    cos: r`f^{(k)}(0) = ${k === 1 ? '' : `(${k})^k \\cdot `}\cos^{(k)}(0), \qquad \cos^{(k)}(0) = 1,\ 0,\ -1,\ 0,\ 1,\ 0,\ \dots`,
    ln1p: r`f^{(k)}(x) = \frac{(-1)^{k+1}(k-1)!\,(${k})^k}{(1 ${k > 0 ? '+' : '-'} ${monoTex(Math.abs(k))})^k} \quad (k \ge 1)`,
    geom: r`f^{(k)}(x) = \frac{k!\,(${k})^k}{(1 ${k > 0 ? '-' : '+'} ${monoTex(Math.abs(k))})^{k+1}}`,
  };
  const R = b === 'ln1p' || b === 'geom' ? 0.9 / Math.abs(k) : 6 / Math.abs(k);
  return problem(fTex, (x) => BASE[b].f(k * x), 0, n, cs, [
    tx(`Fórmula: ${FORMULA.es} con $a = 0$.`, `Fórmula: ${FORMULA.ca} amb $a = 0$.`),
    tx(r`Derivamos (regla de la cadena: cada derivada saca un factor $${k}$): $$${derivs[b]}$$`, r`Derivem (regla de la cadena: cada derivada treu un factor $${k}$): $$${derivs[b]}$$`),
    table(0, cs),
  ], [-R, R], baseExpr(b, `${k}*x`));
}

/** Nivel 2: sustitución u = c x^m o producto x^p · base(x), usando series conocidas */
function level2(rng: Rng): Problem {
  const b: BaseId = rng.pick(['exp', 'sin', 'cos', 'ln1p', 'geom'] as const);
  if (rng.bool()) {
    const m = 2, c = rng.pick([1, -1, 2, -2, 3]);
    const n = rng.pick([4, 6, 8]);
    const cs = Array.from({ length: n + 1 }, (_, j) => (j % m === 0 ? mul(BASE[b].coef(j / m), fpow(F(c), j / m)) : F(0)));
    const u = monoTex(c, m);
    const R = b === 'ln1p' || b === 'geom' ? Math.sqrt(0.9 / Math.abs(c)) : 2.5;
    return problem(baseTex(b, c, m), (x) => BASE[b].f(c * x ** m), 0, n, cs, [
      tx(r`En lugar de derivar, usamos una serie conocida: $$${BASE[b].seriesTex}$$`, r`En lloc de derivar, fem servir una sèrie coneguda: $$${BASE[b].seriesTex}$$`),
      tx(r`Sustituimos $u = ${u}$ y nos quedamos con las potencias de $x$ de grado $\le ${n}$ (por la **unicidad** del polinomio de Taylor, lo que sale es el polinomio buscado).`,
        r`Substituïm $u = ${u}$ i ens quedem amb les potències de $x$ de grau $\le ${n}$ (per la **unicitat** del polinomi de Taylor, el que surt és el polinomi buscat).`),
    ], [-R, R], baseExpr(b, `${c}*x^${m}`));
  }
  const p = rng.pick([1, 2]), n = rng.pick([4, 5]);
  const cs = Array.from({ length: n + 1 }, (_, j) => (j < p ? F(0) : BASE[b].coef(j - p)));
  const R = b === 'ln1p' || b === 'geom' ? 0.9 : 4;
  return problem(`${monoTex(1, p)}\\,${baseTex(b, 1)}`, (x) => x ** p * BASE[b].f(x), 0, n, cs, [
    tx(r`Usamos la serie conocida $$${BASE[b].seriesTex}$$ con $u = x$ y la multiplicamos por $${monoTex(1, p)}$: cada término sube $${p}$ grados.`,
      r`Fem servir la sèrie coneguda $$${BASE[b].seriesTex}$$ amb $u = x$ i la multipliquem per $${monoTex(1, p)}$: cada terme puja $${p}$ graus.`),
    tx(r`Para grado $${n}$ basta la serie de la base hasta grado $${n - p}$: $$${taylorTex(Array.from({ length: n - p + 1 }, (_, j) => BASE[b].coef(j)))} \;\longrightarrow\; \cdot\, ${monoTex(1, p)}$$`,
      r`Per a grau $${n}$ n’hi ha prou amb la sèrie de la base fins a grau $${n - p}$: $$${taylorTex(Array.from({ length: n - p + 1 }, (_, j) => BASE[b].coef(j)))} \;\longrightarrow\; \cdot\, ${monoTex(1, p)}$$`),
  ], [-R, R], `x^${p} * ${baseExpr(b, 'x')}`);
}

/** Nivel 3: centro a ≠ 0 (raíces, 1/x, ln x) */
function level3(rng: Rng): Problem {
  const kind = rng.pick(['sqrt', 'cbrt', 'inv', 'ln'] as const);
  const n = rng.pick([2, 3, 3]);
  let a: number, expr: string, fTex: string, f: (x: number) => number, coef: (j: number) => Frac, dTex: (j: number) => string, why: ReturnType<typeof tx>;
  if (kind === 'ln') {
    a = 1; expr = 'log(x)'; fTex = r`\ln x`; f = Math.log;
    coef = (j) => (j === 0 ? F(0) : F(j % 2 ? 1 : -1, j));
    dTex = (j) => (j === 1 ? r`\frac{1}{x}` : `${j % 2 ? '' : '-'}\\frac{${fact(j - 1)}}{x^{${j}}}`);
    why = tx(r`$\ln 1 = 0$ y las derivadas de $\ln x$ son potencias de $\frac1x$.`, r`$\ln 1 = 0$ i les derivades de $\ln x$ són potències de $\frac1x$.`);
  } else {
    const q = kind === 'sqrt' ? 2 : kind === 'cbrt' ? 3 : -1;
    const s = kind === 'sqrt' ? rng.pick([1, 2, 3]) : kind === 'cbrt' ? rng.pick([1, 2]) : rng.pick([1, 2, -1, 3]);
    a = q === -1 ? s : s ** q;
    expr = q === -1 ? '1/x' : `x^(1/${q})`;
    const rr = q === -1 ? F(-1) : F(1, q);
    // a^{r-j}
    const aPow = (j: number) => (q === -1 ? fpow(F(a), -1 - j) : fpow(F(s), 1 - q * j));
    coef = (j) => div(mul(falling(rr, j), aPow(j)), F(fact(j)));
    const ex = (j: number) => { const e = sub(rr, F(j)); return e.d === 1 ? `${e.n}` : `${e.n}/${e.d}`; };
    dTex = (j) => `${ftex(falling(rr, j))}\\,x^{${ex(j)}}`;
    fTex = q === 2 ? r`\sqrt{x}` : q === 3 ? r`\sqrt[3]{x}` : r`\dfrac{1}{x}`;
    f = q === -1 ? (x) => 1 / x : (x) => Math.sign(x) * Math.abs(x) ** (1 / q);
    why = q === -1
      ? tx(r`Escribimos $\frac1x = x^{-1}$ y derivamos como potencia.`, r`Escrivim $\frac1x = x^{-1}$ i derivem com a potència.`)
      : tx(r`Escribimos $${fTex} = x^{1/${q}}$ y derivamos como potencia; en $a = ${a}$ la raíz es exacta: $${q === 2 ? `\\sqrt{${a}}` : `\\sqrt[3]{${a}}`} = ${s}$.`, r`Escrivim $${fTex} = x^{1/${q}}$ i derivem com a potència; a $a = ${a}$ l’arrel és exacta: $${q === 2 ? `\\sqrt{${a}}` : `\\sqrt[3]{${a}}`} = ${s}$.`);
  }
  const cs = Array.from({ length: n + 1 }, (_, j) => coef(j));
  const derivs = Array.from({ length: n }, (_, i) => `f^{(${i + 1})}(x) &= ${dTex(i + 1)}`).join(r` \\ `);
  const w = kind === 'inv' ? Math.min(2.5, Math.abs(a) * 0.95) : kind === 'ln' ? 0.95 : Math.min(3, a * 0.95);
  return problem(fTex, f, a, n, cs, [
    tx(`Fórmula: ${FORMULA.es} con $a = ${a}$. ${why.es}`, `Fórmula: ${FORMULA.ca} amb $a = ${a}$. ${why.ca}`),
    tx(r`Derivadas: $$\begin{aligned} ${derivs} \end{aligned}$$`, r`Derivades: $$\begin{aligned} ${derivs} \end{aligned}$$`),
    table(a, cs),
  ], [a - w, a + w], expr);
}

export const taylorPolyGen: Generator = {
  id: 'taylorPoly', block: 1, ex: [1, 2],
  title: tx('Polinomio de Taylor', 'Polinomi de Taylor'),
  desc: tx('Nivel 1: derivando en 0. Nivel 2: con series conocidas (sustitución y producto). Nivel 3: centrado en $a \\ne 0$.', 'Nivell 1: derivant a 0. Nivell 2: amb sèries conegudes (substitució i producte). Nivell 3: centrat a $a \\ne 0$.'),
  gen: (rng, level) => (level === 1 ? level1(rng) : level === 2 ? level2(rng) : level3(rng)),
};

