import { useEffect, useState } from 'react';

/** Progreso guardado en localStorage (clave propia de esta lista) */
const KEY = 'llista5-progress-v1';
export type Progress = { parts: Record<string, boolean>; gens: Record<string, { ok: number; tot: number; best: number }> };

const load = (): Progress => {
  try { return { parts: {}, gens: {}, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { parts: {}, gens: {} }; }
};
const save = (p: Progress) => { localStorage.setItem(KEY, JSON.stringify(p)); window.dispatchEvent(new Event('progress')); };

export function markPart(key: string) { const p = load(); if (!p.parts[key]) { p.parts[key] = true; save(p); } }
export function recordGen(id: string, ok: boolean, streak: number) {
  const p = load();
  const g = p.gens[id] ?? { ok: 0, tot: 0, best: 0 };
  g.tot++; if (ok) g.ok++; g.best = Math.max(g.best, streak);
  p.gens[id] = g; save(p);
}
export function resetProgress() { save({ parts: {}, gens: {} }); }

export function useProgress(): Progress {
  const [p, setP] = useState(load);
  useEffect(() => {
    const h = () => setP(load());
    window.addEventListener('progress', h);
    window.addEventListener('storage', h);
    return () => { window.removeEventListener('progress', h); window.removeEventListener('storage', h); };
  }, []);
  return p;
}
