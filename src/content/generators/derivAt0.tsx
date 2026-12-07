import { tx } from '../../i18n/lang';
import type { Generator, Problem } from './types';
import { F, ftex, mul, val, type Frac } from '../../core/frac';
import type { Rng } from '../../core/random';
import { BASE, baseTex, fact, fpow, monoTex, taylorTex, type BaseId } from '../taylor';
import { baseExpr } from './taylorPoly';

const r = String.raw;
const BASES: BaseId[] = ['exp', 'sin', 'cos', 'ln1p', 'geom'];

/** g tiene coeficientes cs (hasta grado j); pide g^{(j)}(0) */
function build(gTex: string, cs: Frac[], j: number, how: ReturnType<typeof tx>, expr: string): Problem {
  const aj = cs[j];
  const ans = mul(aj, F(fact(j)));
  if (ans.d !== 1) throw new Error('derivada no entera');
  return {
    statement: tx(`Sea $g(x) = ${gTex}$. Calcula $g^{(${j})}(0)$ usando el polinomio de Taylor (sin derivar ${j} veces).`, `Sigui $g(x) = ${gTex}$. Calcula $g^{(${j})}(0)$ fent servir el polinomi de Taylor (sense derivar ${j} vegades).`),
    fields: [
      { kind: 'number', label: tx(`Coeficiente de $x^{${j}}$:`, `Coeficient de $x^{${j}}$:`), prefixTex: `a_{${j}} =`, want: val(aj), wantTex: ftex(aj) },
      { kind: 'number', label: tx(`Valor de $g^{(${j})}(0)$:`, `Valor de $g^{(${j})}(0)$:`), prefixTex: `g^{(${j})}(0) =`, want: ans.n, wantTex: String(ans.n) },
    ],
    steps: [
      tx(r`Los coeficientes del polinomio de Taylor en 0 son $a_k = \dfrac{g^{(k)}(0)}{k!}$, luego $$g^{(k)}(0) = k!\cdot a_k.$$ Basta encontrar el coeficiente de $x^{${j}}$.`,
        r`Els coeficients del polinomi de Taylor a 0 són $a_k = \dfrac{g^{(k)}(0)}{k!}$, per tant $$g^{(k)}(0) = k!\cdot a_k.$$ N’hi ha prou de trobar el coeficient de $x^{${j}}$.`),
      how,
      tx(r`$$g(x) = ${taylorTex(cs)} + \cdots$$ El coeficiente de $x^{${j}}$ es $a_{${j}} = ${ftex(aj)}$.`, r`$$g(x) = ${taylorTex(cs)} + \cdots$$ El coeficient de $x^{${j}}$ és $a_{${j}} = ${ftex(aj)}$.`),
      tx(r`$$g^{(${j})}(0) = ${j}!\cdot ${aj.n < 0 ? `\\left(${ftex(aj)}\\right)` : ftex(aj)} = ${fact(j)}\cdot ${aj.n < 0 ? `\\left(${ftex(aj)}\\right)` : ftex(aj)} = \boxed{${ans.n}}$$${aj.n === 0 ? r` (no hay término de grado ${j}).` : ''}`,
        r`$$g^{(${j})}(0) = ${j}!\cdot ${aj.n < 0 ? `\\left(${ftex(aj)}\\right)` : ftex(aj)} = ${fact(j)}\cdot ${aj.n < 0 ? `\\left(${ftex(aj)}\\right)` : ftex(aj)} = \boxed{${ans.n}}$$${aj.n === 0 ? r` (no hi ha terme de grau ${j}).` : ''}`),
    ],
    meta: { expr, a: 0, coefs: cs.map(val) },
  };
}

const known = (b: BaseId, u: string) => tx(r`Serie conocida: $$${BASE[b].seriesTex}$$ Sustituimos $u = ${u}$.`, r`Sèrie coneguda: $$${BASE[b].seriesTex}$$ Substituïm $u = ${u}$.`);

/** base(k x^m) hasta grado j */
function subst(b: BaseId, k: number, m: number, j: number): Frac[] {
  return Array.from({ length: j + 1 }, (_, i) => (i % m === 0 ? mul(BASE[b].coef(i / m), fpow(F(k), i / m)) : F(0)));
}

function level1(rng: Rng): Problem {
  const b = rng.pick(BASES);
  const k = rng.pick([2, -2, 3, -1]);
  const j = rng.int(2, 6);
  return build(baseTex(b, k), subst(b, k, 1, j), j, known(b, monoTex(k)), baseExpr(b, `${k}*x`));
}

function level2(rng: Rng): Problem {
  const b = rng.pick(BASES);
  const k = rng.pick([1, 1, -1, 2, -2]);
  const i = rng.int(2, 4);
  const j = rng.bool(0.85) ? 2 * i : 2 * i - 1;
  return build(baseTex(b, k, 2), subst(b, k, 2, j), j, known(b, monoTex(k, 2)), baseExpr(b, `${k}*x^2`));
}

function level3(rng: Rng): Problem {
  const b = rng.pick(BASES);
  if (rng.bool()) {
    const k = rng.pick([1, -1, 2]);
    const i = rng.int(2, 3);
    const j = 3 * i;
    return build(baseTex(b, k, 3), subst(b, k, 3, j), j, known(b, monoTex(k, 3)), baseExpr(b, `${k}*x^3`));
  }
  const p = rng.pick([1, 2, 3]), k = rng.pick([1, -1, 2]);
  const j = p + rng.int(2, 4);
  const base = subst(b, k, 1, j - p);
  const cs = Array.from({ length: j + 1 }, (_, i) => (i < p ? F(0) : base[i - p]));
  return build(`${monoTex(1, p)}\\,${baseTex(b, k)}`, cs, j, tx(
    r`Serie conocida: $$${BASE[b].seriesTex}$$ Sustituimos $u = ${monoTex(k)}$ y multiplicamos por $${monoTex(1, p)}$ (cada potencia sube $${p}$ grados).`,
    r`Sèrie coneguda: $$${BASE[b].seriesTex}$$ Substituïm $u = ${monoTex(k)}$ i multipliquem per $${monoTex(1, p)}$ (cada potència puja $${p}$ graus).`,
  ), `x^${p} * ${baseExpr(b, `${k}*x`)}`);
}

export const derivAt0Gen: Generator = {
  id: 'derivAt0', block: 1, ex: [1],
  title: tx('Derivadas a partir de la serie', 'Derivades a partir de la sèrie'),
  desc: tx('Como en el ej. 1: $g^{(k)}(0) = k!\\,a_k$ leyendo el coeficiente en una serie conocida.', 'Com a l’ex. 1: $g^{(k)}(0) = k!\\,a_k$ llegint el coeficient en una sèrie coneguda.'),
  gen: (rng, level) => (level === 1 ? level1(rng) : level === 2 ? level2(rng) : level3(rng)),
};
