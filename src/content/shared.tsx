import type { ReactNode } from 'react';
import { Md, Tex } from '../core/Tex';
import { tx, type Tx } from '../i18n/lang';
import { parseIntervals, type Interval } from '../core/parse/intervals';

/** Conjunto a partir de texto (para escribir las soluciones oficiales cómodamente) */
export function I(s: string): Interval[] {
  const r = parseIntervals(s);
  if (!r.ok) throw new Error('Bad interval literal: ' + s);
  return r.set;
}

/** Paso con texto + nodo visual */
export function S(t: Tx, node?: ReactNode): ReactNode {
  return (
    <>
      <Md t={t} />
      {node}
    </>
  );
}

/** Caja destacada con el resultado */
export function Result({ tex, t }: { tex?: string; t?: Tx }) {
  return (
    <div className="result">
      {t && <Md t={t} />}
      {tex && <Tex tex={tex} block />}
    </div>
  );
}

export const L = {
  sol: tx('**Solución:**', '**Solució:**'),
  poly: tx('Polinomio de Taylor:', 'Polinomi de Taylor:'),
};
