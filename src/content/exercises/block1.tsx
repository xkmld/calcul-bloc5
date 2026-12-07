import { tx } from '../../i18n/lang';
import type { Exercise } from '../types';
import { S } from '../shared';
import { Plot } from '../../core/Plot';
import { BASE } from '../taylor';
import { TaylorWidget } from '../widgets';

const r = String.raw;

const taylorFormula = tx(
  r`**Polinomio de Taylor** de grado $n$ de $f$ en $x = a$: $$P_n(x) = f(a) + f'(a)(x - a) + \frac{f''(a)}{2!}(x - a)^2 + \cdots + \frac{f^{(n)}(a)}{n!}(x - a)^n = \sum_{k=0}^{n} \frac{f^{(k)}(a)}{k!}(x - a)^k$$ En $a = 0$ (Maclaurin) queda $\displaystyle P_n(x) = \sum_{k=0}^{n} \frac{f^{(k)}(0)}{k!}\,x^k$.`,
  r`**Polinomi de Taylor** de grau $n$ de $f$ a $x = a$: $$P_n(x) = f(a) + f'(a)(x - a) + \frac{f''(a)}{2!}(x - a)^2 + \cdots + \frac{f^{(n)}(a)}{n!}(x - a)^n = \sum_{k=0}^{n} \frac{f^{(k)}(a)}{k!}(x - a)^k$$ A $a = 0$ (Maclaurin) queda $\displaystyle P_n(x) = \sum_{k=0}^{n} \frac{f^{(k)}(0)}{k!}\,x^k$.`,
);

const P6 = (x: number) => 1 - x ** 2 / 2 + x ** 4 / 24 - x ** 6 / 720;
const g = (x: number) => Math.cos(x * x);
const gPoly = (x: number) => P6(x * x);

export const ex1: Exercise = {
  n: 1, block: 1,
  title: tx(r`Taylor de $\cos x$ y $g^{(8)}(0)$ de $\cos x^2$`, r`Taylor de $\cos x$ i $g^{(8)}(0)$ de $\cos x^2$`),
  intro: tx(
    r`Calcula el polinomio de Taylor de grado 6 de la función $f(x) = \cos x$ en el punto $x = 0$. Utilizando la fórmula anterior, calcula $g^{(8)}(0)$ de la función $g(x) = \cos x^2$.`,
    r`Calcula el polinomi de Taylor de grau 6 de la funció $f(x) = \cos x$ en el punt $x = 0$. Utilitzant la fórmula anterior, calcula $g^{(8)}(0)$ de la funció $g(x) = \cos x^2$.`,
  ),
  gens: ['taylorPoly', 'derivAt0'],
  parts: [
    {
      id: 'a',
      statement: tx(r`Polinomio de Taylor de grado 6 de $f(x) = \cos x$ en $x = 0$.`, r`Polinomi de Taylor de grau 6 de $f(x) = \cos x$ a $x = 0$.`),
      widget: <TaylorWidget f={Math.cos} fTex="cos x" coef={BASE.cos.coef} nMax={14} n0={6} xr={[-8, 8]} yr={[-3, 3]} />,
      fields: [
        { kind: 'expr', label: tx('Polinomio (puedes usar factoriales, p. ej. «x^4/4!»):', 'Polinomi (pots fer servir factorials, p. ex. «x^4/4!»):'), prefixTex: 'P_6(x) =', want: P6, domain: [{ a: -2, b: 2 }], wantTex: r`1 - \frac{x^2}{2} + \frac{x^4}{24} - \frac{x^6}{720}` },
      ],
      steps: [
        taylorFormula,
        tx(r`Derivamos $f(x) = \cos x$: las derivadas se repiten cada 4. $$\begin{array}{c|ccccccc} k & 0 & 1 & 2 & 3 & 4 & 5 & 6 \\ \hline f^{(k)}(x) & \cos x & -\sin x & -\cos x & \sin x & \cos x & -\sin x & -\cos x \\ f^{(k)}(0) & 1 & 0 & -1 & 0 & 1 & 0 & -1 \end{array}$$`,
          r`Derivem $f(x) = \cos x$: les derivades es repeteixen cada 4. $$\begin{array}{c|ccccccc} k & 0 & 1 & 2 & 3 & 4 & 5 & 6 \\ \hline f^{(k)}(x) & \cos x & -\sin x & -\cos x & \sin x & \cos x & -\sin x & -\cos x \\ f^{(k)}(0) & 1 & 0 & -1 & 0 & 1 & 0 & -1 \end{array}$$`),
        tx(r`Las derivadas impares se anulan en 0 (el coseno es **par**: solo aparecen potencias pares). Sustituimos: $$P_6(x) = 1 + 0\cdot x - \frac{1}{2!}x^2 + 0\cdot x^3 + \frac{1}{4!}x^4 + 0\cdot x^5 - \frac{1}{6!}x^6$$`,
          r`Les derivades senars s’anul·len a 0 (el cosinus és **parell**: només surten potències parells). Substituïm: $$P_6(x) = 1 + 0\cdot x - \frac{1}{2!}x^2 + 0\cdot x^3 + \frac{1}{4!}x^4 + 0\cdot x^5 - \frac{1}{6!}x^6$$`),
        tx(r`$$\boxed{P_6(x) = 1 - \frac{x^2}{2} + \frac{x^4}{24} - \frac{x^6}{720}}$$ Mueve el deslizador de arriba hasta $n = 6$ para verlo pegado a $\cos x$.`,
          r`$$\boxed{P_6(x) = 1 - \frac{x^2}{2} + \frac{x^4}{24} - \frac{x^6}{720}}$$ Mou el lliscador de dalt fins a $n = 6$ per veure’l enganxat a $\cos x$.`),
      ],
    },
    {
      id: 'b',
      statement: tx(r`Usando el apartado anterior, $g^{(8)}(0)$ para $g(x) = \cos x^2$.`, r`Fent servir l’apartat anterior, $g^{(8)}(0)$ per a $g(x) = \cos x^2$.`),
      fields: [
        { kind: 'number', label: tx(r`Coeficiente de $x^8$ en el polinomio de Taylor de $g$:`, r`Coeficient de $x^8$ al polinomi de Taylor de $g$:`), prefixTex: 'a_8 =', want: 1 / 24, wantTex: r`\frac{1}{24}` },
        { kind: 'number', label: tx(r`Valor de $g^{(8)}(0)$:`, r`Valor de $g^{(8)}(0)$:`), prefixTex: 'g^{(8)}(0) =', want: 1680, wantTex: '1680' },
      ],
      steps: [
        tx(r`Derivar $\cos x^2$ ocho veces a mano sería larguísimo. La idea: **los coeficientes del polinomio de Taylor son** $a_k = \dfrac{g^{(k)}(0)}{k!}$, así que si conocemos el polinomio, conocemos las derivadas: $$g^{(k)}(0) = k!\cdot a_k.$$`,
          r`Derivar $\cos x^2$ vuit vegades a mà seria llarguíssim. La idea: **els coeficients del polinomi de Taylor són** $a_k = \dfrac{g^{(k)}(0)}{k!}$, així que si coneixem el polinomi, coneixem les derivades: $$g^{(k)}(0) = k!\cdot a_k.$$`),
        tx(r`Del apartado anterior, $\cos t = 1 - \dfrac{t^2}{2} + \dfrac{t^4}{24} - \dfrac{t^6}{720} + o(t^6)$. Sustituimos $t = x^2$: $$\cos x^2 = 1 - \frac{x^4}{2} + \frac{x^8}{24} - \frac{x^{12}}{720} + o(x^{12})$$`,
          r`De l’apartat anterior, $\cos t = 1 - \dfrac{t^2}{2} + \dfrac{t^4}{24} - \dfrac{t^6}{720} + o(t^6)$. Substituïm $t = x^2$: $$\cos x^2 = 1 - \frac{x^4}{2} + \frac{x^8}{24} - \frac{x^{12}}{720} + o(x^{12})$$`),
        tx(r`Como el polinomio de Taylor es **único** (es el único polinomio de ese grado que aproxima así a $g$ en 0), este es el polinomio de Taylor de grado 12 de $g$. El coeficiente de $x^8$ es $$a_8 = \frac{1}{24}.$$`,
          r`Com que el polinomi de Taylor és **únic** (és l’únic polinomi d’aquest grau que aproxima així $g$ a 0), aquest és el polinomi de Taylor de grau 12 de $g$. El coeficient de $x^8$ és $$a_8 = \frac{1}{24}.$$`),
        S(tx(r`$$\frac{g^{(8)}(0)}{8!} = \frac{1}{24} \Rightarrow g^{(8)}(0) = \frac{8!}{24} = \frac{40320}{24} = \boxed{1680}$$ (De paso: $g^{(k)}(0) = 0$ para todo $k$ que no sea múltiplo de 4, y por ejemplo $g^{(4)}(0) = 4!\cdot\left(-\tfrac12\right) = -12$.)`,
          r`$$\frac{g^{(8)}(0)}{8!} = \frac{1}{24} \Rightarrow g^{(8)}(0) = \frac{8!}{24} = \frac{40320}{24} = \boxed{1680}$$ (De passada: $g^{(k)}(0) = 0$ per a tot $k$ que no sigui múltiple de 4, i per exemple $g^{(4)}(0) = 4!\cdot\left(-\tfrac12\right) = -12$.)`),
          <Plot xr={[-2.6, 2.6]} yr={[-1.6, 1.6]} fns={[{ f: g, label: 'y = cos x²' }, { f: gPoly, label: 'y = 1 − x⁴/2 + x⁸/24 − x¹²/720', dash: true }]} />),
      ],
    },
  ],
};

const PI = Math.PI;
const f2 = (x: number) => Math.cos((PI * x) / 2) - (PI * PI * x * x) / 8;
const P3 = (x: number) => 1 - (PI * PI * x * x) / 4;

export const ex2: Exercise = {
  n: 2, block: 1,
  title: tx(r`Taylor de orden 3 de $\cos\frac{\pi x}{2} - \frac{\pi^2x^2}{8}$`, r`Taylor d’ordre 3 de $\cos\frac{\pi x}{2} - \frac{\pi^2x^2}{8}$`),
  intro: tx(
    r`Consideremos la función $$f(x) = \cos\left(\frac{\pi x}{2}\right) - \frac{\pi^2 x^2}{8}.$$ Determinad el polinomio de Taylor de orden 3 de la función $f$ centrado en $x = 0$.`,
    r`Considerem la funció $$f(x) = \cos\left(\frac{\pi x}{2}\right) - \frac{\pi^2 x^2}{8}.$$ Determineu el polinomi de Taylor d’ordre 3 de la funció $f$ centrat en $x = 0$.`,
  ),
  gens: ['taylorPoly'],
  parts: [
    {
      id: '', statement: tx('', ''),
      fields: [
        { kind: 'expr', label: tx('Polinomio de Taylor de orden 3 (escribe π como «pi»):', 'Polinomi de Taylor d’ordre 3 (escriu π com «pi»):'), prefixTex: 'P_3(x) =', want: P3, domain: [{ a: -2, b: 2 }], wantTex: r`1 - \frac{\pi^2}{4}x^2` },
      ],
      steps: [
        taylorFormula,
        tx(r`Necesitamos $f(0), f'(0), f''(0), f'''(0)$. Recuerda la regla de la cadena: $\left(\cos\frac{\pi x}{2}\right)' = -\frac{\pi}{2}\sin\frac{\pi x}{2}$. $$\begin{aligned} f(x) &= \cos\tfrac{\pi x}{2} - \tfrac{\pi^2}{8}x^2 & f(0) &= 1 \\ f'(x) &= -\tfrac{\pi}{2}\sin\tfrac{\pi x}{2} - \tfrac{\pi^2}{4}x & f'(0) &= 0 \\ f''(x) &= -\tfrac{\pi^2}{4}\cos\tfrac{\pi x}{2} - \tfrac{\pi^2}{4} & f''(0) &= -\tfrac{\pi^2}{2} \\ f'''(x) &= \tfrac{\pi^3}{8}\sin\tfrac{\pi x}{2} & f'''(0) &= 0 \end{aligned}$$`,
          r`Necessitem $f(0), f'(0), f''(0), f'''(0)$. Recorda la regla de la cadena: $\left(\cos\frac{\pi x}{2}\right)' = -\frac{\pi}{2}\sin\frac{\pi x}{2}$. $$\begin{aligned} f(x) &= \cos\tfrac{\pi x}{2} - \tfrac{\pi^2}{8}x^2 & f(0) &= 1 \\ f'(x) &= -\tfrac{\pi}{2}\sin\tfrac{\pi x}{2} - \tfrac{\pi^2}{4}x & f'(0) &= 0 \\ f''(x) &= -\tfrac{\pi^2}{4}\cos\tfrac{\pi x}{2} - \tfrac{\pi^2}{4} & f''(0) &= -\tfrac{\pi^2}{2} \\ f'''(x) &= \tfrac{\pi^3}{8}\sin\tfrac{\pi x}{2} & f'''(0) &= 0 \end{aligned}$$`),
        tx(r`$$P_3(x) = 1 + 0\cdot x + \frac{-\pi^2/2}{2!}\,x^2 + \frac{0}{3!}\,x^3 \quad\Rightarrow\quad \boxed{P_3(x) = 1 - \frac{\pi^2}{4}x^2}$$ El término de $x^3$ sale 0: el polinomio de **orden 3** tiene, en realidad, grado 2 (es lógico: $f$ es par, solo tiene potencias pares).`,
          r`$$P_3(x) = 1 + 0\cdot x + \frac{-\pi^2/2}{2!}\,x^2 + \frac{0}{3!}\,x^3 \quad\Rightarrow\quad \boxed{P_3(x) = 1 - \frac{\pi^2}{4}x^2}$$ El terme de $x^3$ surt 0: el polinomi d’**ordre 3** té, en realitat, grau 2 (és lògic: $f$ és parella, només té potències parells).`),
        S(tx(r`**Comprobación con series conocidas:** con $u = \frac{\pi x}{2}$, $\cos u = 1 - \frac{u^2}{2} + \frac{u^4}{24} - \cdots$, $$\cos\tfrac{\pi x}{2} = 1 - \frac{\pi^2 x^2}{8} + \frac{\pi^4 x^4}{384} - \cdots \Rightarrow f(x) = 1 - \frac{\pi^2x^2}{8} - \frac{\pi^2x^2}{8} + \frac{\pi^4x^4}{384} - \cdots = 1 - \frac{\pi^2}{4}x^2 + \frac{\pi^4}{384}x^4 - \cdots$$ Hasta orden 3 queda lo mismo. ✓`,
          r`**Comprovació amb sèries conegudes:** amb $u = \frac{\pi x}{2}$, $\cos u = 1 - \frac{u^2}{2} + \frac{u^4}{24} - \cdots$, $$\cos\tfrac{\pi x}{2} = 1 - \frac{\pi^2 x^2}{8} + \frac{\pi^4 x^4}{384} - \cdots \Rightarrow f(x) = 1 - \frac{\pi^2x^2}{8} - \frac{\pi^2x^2}{8} + \frac{\pi^4x^4}{384} - \cdots = 1 - \frac{\pi^2}{4}x^2 + \frac{\pi^4}{384}x^4 - \cdots$$ Fins a ordre 3 queda el mateix. ✓`),
          <Plot xr={[-3, 3]} yr={[-6, 2]} fns={[{ f: f2, label: 'y = f(x)' }, { f: P3, label: 'y = 1 − π²x²/4', dash: true }]} points={[{ x: 0, y: 1, color: 'var(--c3)' }]} />),
      ],
    },
  ],
};
