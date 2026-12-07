import { Tex } from './Tex';

export type SignRow = { tex: string; f: (x: number) => number };

/** Tabla de signos: columnas = tramos y puntos críticos */
export function SignTable({ crits, rows, result }: { crits: { v: number; tex: string }[]; rows: SignRow[]; result?: SignRow }) {
  const cs = [...crits].sort((a, b) => a.v - b.v);
  const cols: { kind: 'iv' | 'pt'; x: number; tex: string }[] = [];
  cs.forEach((c, i) => {
    const lo = i === 0 ? c.v - 1 : (cs[i - 1].v + c.v) / 2;
    cols.push({ kind: 'iv', x: lo, tex: '' });
    cols.push({ kind: 'pt', x: c.v, tex: c.tex });
  });
  cols.push({ kind: 'iv', x: cs.length ? cs[cs.length - 1].v + 1 : 0, tex: '' });
  const sign = (f: (x: number) => number, x: number, pt: boolean) => {
    let v: number;
    try { v = f(x); } catch { v = NaN; }
    if (!isFinite(v)) return <span className="sg-na">∄</span>;
    if (pt && Math.abs(v) < 1e-9) return <span className="sg-0">0</span>;
    return v > 0 ? <span className="sg-pos">+</span> : <span className="sg-neg">−</span>;
  };
  const all = result ? [...rows, result] : rows;
  return (
    <div className="signtable-wrap">
      <table className="signtable">
        <thead>
          <tr>
            <th></th>
            {cols.map((c, i) => (
              <th key={i} className={c.kind}>{c.kind === 'pt' ? <Tex tex={c.tex} /> : ''}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {all.map((r, ri) => (
            <tr key={ri} className={result && ri === all.length - 1 ? 'result' : ''}>
              <th><Tex tex={r.tex} /></th>
              {cols.map((c, i) => <td key={i} className={c.kind}>{sign(r.f, c.x, c.kind === 'pt')}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
