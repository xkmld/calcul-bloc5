import { normalizeSet, type Interval } from './parse/intervals';
import { numLabel } from './format';

/** Recta real (escala ordinal: puntos críticos equiespaciados) con el conjunto sombreado */
export function NumberLine({ set, extra = [], labels = {} }: { set: Interval[]; extra?: number[]; labels?: Record<string, string> }) {
  const n = normalizeSet(set);
  const ptsSet = new Set<number>(extra);
  n.forEach((i) => { if (isFinite(i.a)) ptsSet.add(i.a); if (isFinite(i.b)) ptsSet.add(i.b); });
  const pts = [...ptsSet].sort((a, b) => a - b).filter((v, i, arr) => i === 0 || Math.abs(v - arr[i - 1]) > 1e-9);
  const W = 640, H = 74, pad = 110, y = 34;
  const k = pts.length;
  const pos = (v: number): number => {
    if (v === -Infinity) return 10;
    if (v === Infinity) return W - 10;
    const idx = pts.findIndex((p) => Math.abs(p - v) < 1e-9);
    if (idx >= 0) return k === 1 ? W / 2 : pad + ((W - 2 * pad) * idx) / (k - 1);
    // interpolar entre críticos
    let j = pts.findIndex((p) => p > v);
    if (j === -1) return W - pad / 2;
    if (j === 0) return pad / 2;
    const a = pts[j - 1], b = pts[j];
    return pos(a) + ((v - a) / (b - a)) * (pos(b) - pos(a));
  };
  const lab = (v: number) => labels[String(v)] ?? numLabel(v);
  return (
    <svg className="numberline" viewBox={`0 0 ${W} ${H}`}>
      <defs>
        <marker id="arr" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto"><path d="M0,0 L10,5 L0,10 z" className="nl-arrow" /></marker>
      </defs>
      <line x1={4} x2={W - 4} y1={y} y2={y} className="nl-axis" markerEnd="url(#arr)" />
      {n.map((i, j) => (
        <line key={j} x1={pos(i.a)} x2={pos(i.b)} y1={y} y2={y} className="nl-set" />
      ))}
      {pts.map((p) => {
        const inSet = n.some((i) => (Math.abs(i.a - p) < 1e-9 && i.lc) || (Math.abs(i.b - p) < 1e-9 && i.rc) || (p > i.a && p < i.b));
        return (
          <g key={p}>
            <circle cx={pos(p)} cy={y} r={6} className={inSet ? 'nl-closed' : 'nl-open'} />
            <text x={pos(p)} y={y + 26} textAnchor="middle" className="nl-label">{lab(p)}</text>
          </g>
        );
      })}
      <text x={14} y={y - 12} className="nl-label small">−∞</text>
      <text x={W - 30} y={y - 12} className="nl-label small">+∞</text>
    </svg>
  );
}
