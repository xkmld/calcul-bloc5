import { piTex } from './format';
import { Tex } from './Tex';

/** Circunferencia goniométrica con ángulos marcados y rectas auxiliares */
export function UnitCircle({ angles, hline, vline, size = 340 }: { angles: { v: number; color?: string; label?: string }[]; hline?: number; vline?: number; size?: number }) {
  const S = 340, c = S / 2, r = 120;
  const X = (x: number) => c + r * x, Y = (y: number) => c - r * y;
  return (
    <div className="unitcircle">
      <svg viewBox={`0 0 ${S} ${S}`} style={{ maxWidth: size }}>
        <line x1={10} x2={S - 10} y1={c} y2={c} className="axis" />
        <line y1={10} y2={S - 10} x1={c} x2={c} className="axis" />
        <circle cx={c} cy={c} r={r} className="uc" />
        {hline !== undefined && <line x1={10} x2={S - 10} y1={Y(hline)} y2={Y(hline)} style={{ stroke: 'var(--c3)', strokeDasharray: '6 5', strokeWidth: 2 }} />}
        {vline !== undefined && <line y1={10} y2={S - 10} x1={X(vline)} x2={X(vline)} style={{ stroke: 'var(--c4)', strokeDasharray: '6 5', strokeWidth: 2 }} />}
        {angles.map((a, i) => {
          const px = X(Math.cos(a.v)), py = Y(Math.sin(a.v));
          const lx = X(1.32 * Math.cos(a.v)), ly = Y(1.32 * Math.sin(a.v));
          return (
            <g key={i}>
              <line x1={c} y1={c} x2={px} y2={py} style={{ stroke: a.color ?? 'var(--c1)', strokeWidth: 2.5 }} />
              <circle cx={px} cy={py} r={6} style={{ fill: a.color ?? 'var(--c1)' }} />
              <foreignObject x={lx - 34} y={ly - 16} width={68} height={34}>
                <div className="uc-label"><Tex tex={a.label ?? piTex(a.v) ?? a.v.toFixed(2)} /></div>
              </foreignObject>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
