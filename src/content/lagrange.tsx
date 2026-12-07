import { tx } from '../i18n/lang';
import type { Field } from '../core/AnswerBox';
import type { Step } from '../core/StepReveal';
import { approxOf, boundOf, coefsOf, dec, nStar, sci, taylorTex, tolOf, tolTex, type LCase } from './taylor';
import { ErrorTable } from './widgets';

const r = String.raw;
const dname = (j: number) => (j <= 3 ? `f${"'".repeat(j)}` : `f^{(${j})}`);

/** Campos: grado mínimo n y aproximación (se acepta cualquier valor a menos de 10^{-k} del exacto) */
export function lagrangeFields(c: LCase): Field[] {
  const n = nStar(c);
  const tol = tolOf(c) / Math.max(1, Math.abs(c.exact)) * 0.999;
  return [
    {
      kind: 'number', want: n, wantTex: String(n), prefixTex: 'n =',
      label: tx(r`Grado $n$ mínimo del polinomio de Taylor para que la cota de Lagrange garantice error $< ${tolTex(c.k)}$:`, r`Grau $n$ mínim del polinomi de Taylor perquè la cota de Lagrange garanteixi error $< ${tolTex(c.k)}$:`),
    },
    {
      kind: 'number', want: c.exact, tol, wantTex: `${dec(approxOf(c, n), 9)}`, prefixTex: `${c.targetTex} \\approx`,
      label: tx(r`Aproximación de $${c.targetTex}$ (decimales con punto o coma):`, r`Aproximació de $${c.targetTex}$ (decimals amb punt o coma):`),
    },
  ];
}

/** Solución paso a paso: Taylor + resto de Lagrange + elección del grado + cálculo */
export function lagrangeSteps(c: LCase, intro?: Step): Step[] {
  const n = nStar(c);
  const hT = dec(c.h, 6), x0T = dec(c.x0, 6);
  const derivs = Array.from({ length: n + 2 }, (_, j) => j)
    .filter((j) => j >= 1)
    .map((j) => `${dname(j)}(x) &= ${c.derivTex(j)}`).join(r` \\ `);
  const rows = Array.from({ length: n + 1 }, (_, k) => k).map((k) => {
    const b = boundOf(c, k), ok = b < tolOf(c);
    const hp = c.h < 0 ? `|${hT}|` : hT;
    return r`n = ${k}: & \quad |R_{${k}}| \le ${c.Mval(k + 1)}\cdot\dfrac{(${hp})^{${k + 1}}}{${k + 1}!} \approx ${sci(b)} & ${ok ? r`< ${tolTex(c.k)} \ \checkmark` : r`\ge ${tolTex(c.k)}`}`;
  }).join(r` \\ `);
  const cs = coefsOf(c, n);
  const hv = `(${hT})`;
  const Pn = approxOf(c, n);
  const center = c.a === 0
    ? tx(r`Usamos el polinomio de Taylor de $f(x) = ${c.fTex}$ en $a = 0$ (Maclaurin) y lo evaluamos en $x_0 = ${x0T}$.`, r`Fem servir el polinomi de Taylor de $f(x) = ${c.fTex}$ a $a = 0$ (Maclaurin) i l’avaluem a $x_0 = ${x0T}$.`)
    : tx(r`Usamos $f(x) = ${c.fTex}$ centrada en $a = ${c.aTex}$ (donde sabemos calcular todo exactamente) y la evaluamos en $x_0 = ${x0T}$, es decir, $h = x_0 - a = ${hT}$.`, r`Fem servir $f(x) = ${c.fTex}$ centrada a $a = ${c.aTex}$ (on sabem calcular-ho tot exactament) i l’avaluem a $x_0 = ${x0T}$, és a dir, $h = x_0 - a = ${hT}$.`);
  const steps: Step[] = [];
  if (intro) steps.push(intro);
  steps.push(
    tx(`${center.es}\n\n**Fórmula de Taylor con resto de Lagrange:** $$f(x_0) = P_n(x_0) + R_n, \\qquad R_n = \\frac{f^{(n+1)}(c)}{(n+1)!}\\,(x_0 - a)^{n+1}$$ para algún $c$ entre $a$ y $x_0$. El error que cometemos al tomar $P_n(x_0)$ es $|R_n|$.`,
      `${center.ca}\n\n**Fórmula de Taylor amb residu de Lagrange:** $$f(x_0) = P_n(x_0) + R_n, \\qquad R_n = \\frac{f^{(n+1)}(c)}{(n+1)!}\\,(x_0 - a)^{n+1}$$ per a algun $c$ entre $a$ i $x_0$. L’error que cometem en prendre $P_n(x_0)$ és $|R_n|$.`),
    tx(r`Derivadas: $$\begin{aligned} ${derivs} \end{aligned}$$`, r`Derivades: $$\begin{aligned} ${derivs} \end{aligned}$$`),
    tx(r`No conocemos $c$, así que **acotamos** la derivada en el peor caso. Por ejemplo, $$${c.Mtex(n + 1)}$$ (y del mismo modo para las otras derivadas).`,
      r`No coneixem $c$, així que **acotem** la derivada en el pitjor cas. Per exemple, $$${c.Mtex(n + 1)}$$ (i de la mateixa manera per a les altres derivades).`),
    tx(r`Probamos grados $n = 0, 1, 2, \dots$ hasta que la cota baje de $${tolTex(c.k)}$: $$\begin{array}{lll} ${rows} \end{array}$$`,
      r`Provem graus $n = 0, 1, 2, \dots$ fins que la cota baixi de $${tolTex(c.k)}$: $$\begin{array}{lll} ${rows} \end{array}$$`),
    tx(r`Basta el polinomio de grado **$n = ${n}$**: $$P_{${n}}(x) = ${taylorTex(cs, c.a === 0 ? 'x' : `(x - ${c.aTex})`)}$$`,
      r`N’hi ha prou amb el polinomi de grau **$n = ${n}$**: $$P_{${n}}(x) = ${taylorTex(cs, c.a === 0 ? 'x' : `(x - ${c.aTex})`)}$$`),
    tx(r`Evaluamos en $x_0$: $$P_{${n}}(${x0T}) = ${taylorTex(cs, hv)} = ${dec(Pn, 9)}$$`,
      r`Avaluem a $x_0$: $$P_{${n}}(${x0T}) = ${taylorTex(cs, hv)} = ${dec(Pn, 9)}$$`),
    tx(r`$$\boxed{${c.targetTex} \approx ${dec(Pn, 9)}}$$ con error $< ${tolTex(c.k)}$. (Comprobación con la calculadora: $${c.targetTex} = ${dec(c.exact, 10)}\ldots$, error real $\approx ${sci(Math.abs(c.exact - Pn))}$.)`,
      r`$$\boxed{${c.targetTex} \approx ${dec(Pn, 9)}}$$ amb error $< ${tolTex(c.k)}$. (Comprovació amb la calculadora: $${c.targetTex} = ${dec(c.exact, 10)}\ldots$, error real $\approx ${sci(Math.abs(c.exact - Pn))}$.)`),
    <ErrorTable c={c} />,
  );
  return steps;
}
