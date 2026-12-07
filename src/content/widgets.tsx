import { useState } from 'react';
import { Plot } from '../core/Plot';
import { Tex } from '../core/Tex';
import { useT } from '../i18n/lang';
import type { Frac } from '../core/frac';
import { approxOf, boundOf, dec, evalPoly, nStar, sci, taylorTex, tolOf, tolTex, type LCase } from './taylor';

/**
 * f y su polinomio de Taylor P_n alrededor de a, con un deslizador para el grado n.
 * `coef(j)` = coeficiente de (x − a)^j.
 */
export function TaylorWidget({ f, fTex, a = 0, coef, nMax = 10, n0 = 2, xr, yr, varTex }: {
  f: (x: number) => number; fTex: string; a?: number; coef: (j: number) => Frac; nMax?: number; n0?: number;
  xr: [number, number]; yr: [number, number]; varTex?: string;
}) {
  const { lang } = useT();
  const [n, setN] = useState(n0);
  const cs = Array.from({ length: n + 1 }, (_, j) => coef(j));
  const P = (x: number) => evalPoly(cs, x - a);
  const v = varTex ?? (a === 0 ? 'x' : `(x ${a > 0 ? '-' : '+'} ${Math.abs(a)})`);
  return (
    <div className="widget">
      <div className="row gap wrap center">
        <Tex tex="n =" />
        <input type="range" min={0} max={nMax} step={1} value={n} onChange={(e) => setN(+e.target.value)} className="slider" />
        <b>{n}</b>
      </div>
      <div className="center"><Tex tex={`P_{${n}}(x) = ${taylorTex(cs, v)}`} /></div>
      <Plot xr={xr} yr={yr} fns={[{ f, label: `y = ${fTex}` }, { f: P, label: `y = P${n}(x)`, dash: true }]} points={[{ x: a, y: f(a), color: 'var(--c3)' }]} />
      <p className="small muted">
        {lang === 'es'
          ? 'Sube el grado n: el polinomio se pega a la función en un tramo cada vez más largo alrededor del centro.'
          : 'Puja el grau n: el polinomi s’enganxa a la funció en un tram cada vegada més llarg al voltant del centre.'}
      </p>
    </div>
  );
}

/** Para cada grado n: valor de P_n(x0), cota de Lagrange y error real. Resalta el primer n que garantiza el error pedido. */
export function ErrorTable({ c }: { c: LCase }) {
  const { lang } = useT();
  const es = lang === 'es';
  const ns = nStar(c);
  const rows = Array.from({ length: ns + 2 }, (_, n) => n);
  return (
    <div className="widget">
      <div className="small muted center">
        <Tex tex={`${c.targetTex} = ${dec(c.exact, 10)}\\ldots`} /> · {es ? 'error pedido' : 'error demanat'} <Tex tex={`< ${tolTex(c.k)}`} />
      </div>
      <div className="signtable-wrap">
        <table className="signtable">
          <thead>
            <tr>
              <th><Tex tex="n" /></th>
              <th><Tex tex="P_n(x_0)" /></th>
              <th>{es ? 'cota de Lagrange' : 'cota de Lagrange'} <Tex tex="|R_n| \le" /></th>
              <th>{es ? 'error real' : 'error real'}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((n) => {
              const b = boundOf(c, n);
              const ok = b < tolOf(c);
              return (
                <tr key={n} style={n === ns ? { outline: '2px solid var(--c3)' } : undefined}>
                  <td><b>{n}</b></td>
                  <td><Tex tex={dec(approxOf(c, n), 9)} /></td>
                  <td className={ok ? 'sg-pos' : 'sg-neg'}><Tex tex={`${sci(b)} ${ok ? '<' : '\\ge'} ${tolTex(c.k)}`} /></td>
                  <td><Tex tex={sci(Math.abs(c.exact - approxOf(c, n)))} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="small muted">
        {es
          ? 'La cota de Lagrange es lo que podemos garantizar sin conocer el valor exacto; el error real (calculado aquí con la calculadora) siempre queda por debajo de la cota.'
          : 'La cota de Lagrange és el que podem garantir sense conèixer el valor exacte; l’error real (calculat aquí amb la calculadora) sempre queda per sota de la cota.'}
      </p>
    </div>
  );
}
