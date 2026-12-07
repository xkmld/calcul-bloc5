import { useEffect, useMemo, useRef, useState } from 'react';

export type PlotFn = { f: (x: number) => number; color?: string; width?: number; dash?: boolean; label?: string; domain?: [number, number] };
export type PlotPoint = { x: number; y: number; color?: string; label?: string; open?: boolean };
export type PlotSeg = { x1: number; y1: number; x2: number; y2: number; color?: string; dash?: boolean; width?: number };

export const COLORS = ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)', 'var(--c5)', 'var(--c6)'];

type Props = {
  fns?: PlotFn[];
  points?: PlotPoint[];
  segs?: PlotSeg[];
  vlines?: { x: number; color?: string; label?: string }[];
  shadeX?: { a: number; b: number; color?: string }[];
  xr?: [number, number];
  yr?: [number, number];
  height?: number;
  piTicks?: boolean;
  equal?: boolean;
  legend?: boolean;
};

const W = 640;

function niceStep(span: number, target = 10) {
  const raw = span / target;
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const m = raw / p;
  return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
}

/** Gráfica SVG interactiva: arrastrar para mover, rueda para zoom, doble clic para reiniciar */
export function Plot({ fns = [], points = [], segs = [], vlines = [], shadeX = [], xr = [-6, 6], yr, height = 380, piTicks = false, equal = false, legend = true }: Props) {
  const H = height;
  const initial = useMemo(() => {
    let y = yr ?? [-((xr[1] - xr[0]) * H) / W / 2, ((xr[1] - xr[0]) * H) / W / 2];
    if (equal) {
      const cy = (y[0] + y[1]) / 2, half = ((xr[1] - xr[0]) * H) / W / 2;
      y = [cy - half, cy + half];
    }
    return { x: xr, y: y as [number, number] };
  }, [xr[0], xr[1], yr?.[0], yr?.[1], H, equal]);
  const [view, setView] = useState(initial);
  useEffect(() => setView(initial), [initial]);
  const drag = useRef<{ px: number; py: number; v: typeof view } | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const [x0, x1] = view.x, [y0, y1] = view.y;
  const sx = (x: number) => ((x - x0) / (x1 - x0)) * W;
  const sy = (y: number) => H - ((y - y0) / (y1 - y0)) * H;

  const paths = fns.map((fn) => {
    const N = 900;
    let d = '';
    let prev: number | null = null;
    const lo = Math.max(x0, fn.domain?.[0] ?? -Infinity), hi = Math.min(x1, fn.domain?.[1] ?? Infinity);
    if (lo >= hi) return '';
    const ev = (x: number) => { let y: number; try { y = fn.f(x); } catch { y = NaN; } return isFinite(y) && Math.abs(y) <= 1e6 ? y : NaN; };
    // busca el borde del dominio entre a (definida o no) y b para que la curva llegue hasta el final
    const edge = (a: number, b: number) => {
      const fa = !Number.isNaN(ev(a));
      for (let k = 0; k < 30; k++) { const m = (a + b) / 2; if (!Number.isNaN(ev(m)) === fa) a = m; else b = m; }
      return fa ? a : b;
    };
    const put = (x: number, y: number, move: boolean) => {
      const Y = Math.max(-H, Math.min(2 * H, sy(y)));
      d += (move ? 'M' : 'L') + sx(x).toFixed(2) + ',' + Y.toFixed(2);
    };
    let px = lo, pDef = !Number.isNaN(ev(lo));
    for (let i = 0; i <= N; i++) {
      const x = lo + ((hi - lo) * i) / N;
      const y = ev(x);
      const def = !Number.isNaN(y);
      if (i > 0 && def !== pDef) {
        const e = edge(px, x);
        const ye = ev(e);
        if (!Number.isNaN(ye)) { if (def) { put(e, ye, true); prev = sy(ye); } else if (prev !== null) put(e, ye, false); }
      }
      pDef = def; px = x;
      if (!def) { prev = null; continue; }
      const Y = sy(y);
      if (prev !== null && Math.abs(Y - prev) > H * 1.5) prev = null;
      put(x, y, prev === null);
      prev = Y;
    }
    return d;
  });

  const stepX = piTicks ? Math.PI / (x1 - x0 > 20 ? 1 : x1 - x0 > 8 ? 2 : 4) : niceStep(x1 - x0);
  const stepY = niceStep(y1 - y0, (10 * H) / W);
  const gx: number[] = [], gy: number[] = [];
  for (let x = Math.ceil(x0 / stepX) * stepX; x <= x1; x += stepX) gx.push(x);
  for (let y = Math.ceil(y0 / stepY) * stepY; y <= y1; y += stepY) gy.push(y);
  const fmtTick = (v: number, pi: boolean) => {
    if (Math.abs(v) < 1e-9) return '0';
    if (pi) {
      const k = Math.round((v / Math.PI) * 4);
      const g = (a: number, b: number): number => (b ? g(b, a % b) : a);
      const d = g(Math.abs(k), 4), n = k / d, q = 4 / d;
      return (n === 1 ? '' : n === -1 ? '−' : String(n).replace('-', '−')) + 'π' + (q === 1 ? '' : '/' + q);
    }
    return String(+v.toPrecision(6)).replace('-', '−');
  };

  const toWorld = (e: { clientX: number; clientY: number }) => {
    const r = svgRef.current!.getBoundingClientRect();
    return { x: x0 + ((e.clientX - r.left) / r.width) * (x1 - x0), y: y1 - ((e.clientY - r.top) / r.height) * (y1 - y0) };
  };
  const onWheel = (e: React.WheelEvent) => {
    if (!e.ctrlKey && !e.shiftKey && !e.altKey) return; // no robar el scroll de la página
    e.preventDefault();
    zoomAt(toWorld(e), e.deltaY > 0 ? 1.15 : 1 / 1.15);
  };
  const zoomAt = (c: { x: number; y: number }, k: number) =>
    setView((v) => ({ x: [c.x + (v.x[0] - c.x) * k, c.x + (v.x[1] - c.x) * k], y: [c.y + (v.y[0] - c.y) * k, c.y + (v.y[1] - c.y) * k] }));

  const [hover, setHover] = useState<{ x: number; y: number } | null>(null);

  return (
    <div className="plot">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        onWheel={onWheel}
        onPointerDown={(e) => { (e.target as Element).setPointerCapture?.(e.pointerId); drag.current = { px: e.clientX, py: e.clientY, v: view }; }}
        onPointerMove={(e) => {
          setHover(toWorld(e));
          const d = drag.current;
          if (!d) return;
          const r = svgRef.current!.getBoundingClientRect();
          const dx = ((e.clientX - d.px) / r.width) * (d.v.x[1] - d.v.x[0]);
          const dy = ((e.clientY - d.py) / r.height) * (d.v.y[1] - d.v.y[0]);
          setView({ x: [d.v.x[0] - dx, d.v.x[1] - dx], y: [d.v.y[0] + dy, d.v.y[1] + dy] });
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerLeave={() => { drag.current = null; setHover(null); }}
        onDoubleClick={() => setView(initial)}
      >
        {shadeX.map((s, i) => (
          <rect key={i} x={sx(Math.max(s.a, x0))} y={0} width={Math.max(0, sx(Math.min(s.b, x1)) - sx(Math.max(s.a, x0)))} height={H} style={{ fill: s.color ?? 'var(--c1)', opacity: 0.12 }} />
        ))}
        {gx.map((x) => <line key={'gx' + x} x1={sx(x)} x2={sx(x)} y1={0} y2={H} className="grid" />)}
        {gy.map((y) => <line key={'gy' + y} y1={sy(y)} y2={sy(y)} x1={0} x2={W} className="grid" />)}
        {y0 < 0 && y1 > 0 && <line x1={0} x2={W} y1={sy(0)} y2={sy(0)} className="axis" />}
        {x0 < 0 && x1 > 0 && <line y1={0} y2={H} x1={sx(0)} x2={sx(0)} className="axis" />}
        {gx.map((x) => Math.abs(x) > 1e-9 && (
          <text key={'tx' + x} x={sx(x)} y={Math.min(H - 4, Math.max(14, sy(0) + 14))} className="tick" textAnchor="middle">{fmtTick(x, piTicks)}</text>
        ))}
        {gy.map((y) => Math.abs(y) > 1e-9 && (
          <text key={'ty' + y} x={Math.min(W - 4, Math.max(4, sx(0) - 5))} y={sy(y) + 4} className="tick" textAnchor={sx(0) - 5 < 20 ? 'start' : 'end'}>{fmtTick(y, false)}</text>
        ))}
        {vlines.map((v, i) => (
          <g key={'v' + i}>
            <line x1={sx(v.x)} x2={sx(v.x)} y1={0} y2={H} style={{ stroke: v.color ?? 'var(--muted)', strokeDasharray: '5 5', strokeWidth: 1.5 }} />
            {v.label && <text x={sx(v.x) + 4} y={14} className="tick">{v.label}</text>}
          </g>
        ))}
        {paths.map((d, i) => (
          <path key={'p' + i} d={d} fill="none" style={{ stroke: fns[i].color ?? COLORS[i % COLORS.length], strokeWidth: fns[i].width ?? 2.6, strokeDasharray: fns[i].dash ? '7 6' : undefined }} />
        ))}
        {segs.map((s, i) => (
          <line key={'s' + i} x1={sx(s.x1)} y1={sy(s.y1)} x2={sx(s.x2)} y2={sy(s.y2)} style={{ stroke: s.color ?? 'var(--fg)', strokeWidth: s.width ?? 2, strokeDasharray: s.dash ? '5 5' : undefined }} />
        ))}
        {points.map((p, i) => (
          <g key={'pt' + i}>
            <circle cx={sx(p.x)} cy={sy(p.y)} r={5.5} style={{ fill: p.open ? 'var(--bg)' : p.color ?? 'var(--fg)', stroke: p.color ?? 'var(--fg)', strokeWidth: 2 }} />
            {p.label && <text x={sx(p.x) + 8} y={sy(p.y) - 8} className="ptlabel">{p.label}</text>}
          </g>
        ))}
        {hover && (
          <text x={W - 6} y={H - 6} textAnchor="end" className="tick coords">
            ({hover.x.toFixed(2)}, {hover.y.toFixed(2)})
          </text>
        )}
      </svg>
      <div className="plot-bar">
        {legend && fns.filter((f) => f.label).length > 0 && (
          <div className="legend">
            {fns.map((f, i) => f.label && (
              <span key={i} className="lg"><i style={{ background: f.color ?? COLORS[i % COLORS.length] }} />{f.label}</span>
            ))}
          </div>
        )}
        <div className="plot-btns">
          <button className="key" onClick={() => zoomAt({ x: (x0 + x1) / 2, y: (y0 + y1) / 2 }, 1 / 1.3)}>＋</button>
          <button className="key" onClick={() => zoomAt({ x: (x0 + x1) / 2, y: (y0 + y1) / 2 }, 1.3)}>－</button>
          <button className="key" onClick={() => setView(initial)}>⟲</button>
        </div>
      </div>
    </div>
  );
}
