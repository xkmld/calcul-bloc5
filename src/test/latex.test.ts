import { describe, it, expect } from 'vitest';
import katex from 'katex';
import { isValidElement } from 'react';
import { EXERCISES } from '../content/exercises';
import { GENERATORS } from '../content/generators';
import { BLOCKS } from '../content/types';
import { makeRng } from '../core/random';

const SPLIT = /(\$\$[\s\S]+?\$\$|\$[^$]+?\$)/g;

/** Recoge todo el LaTeX (entre $...$ en textos Tx, y props tex/wantTex/prefixTex) de un árbol de contenido */
function collect(x: unknown, out: string[], seen = new Set<unknown>()) {
  if (x === null || x === undefined || typeof x === 'function') return;
  if (typeof x === 'string') return;
  if (typeof x !== 'object' || seen.has(x)) return;
  seen.add(x);
  if (isValidElement(x)) { collect((x as any).props, out, seen); return; }
  if (Array.isArray(x)) { x.forEach((y) => collect(y, out, seen)); return; }
  const o = x as Record<string, unknown>;
  if (typeof o.es === 'string' && typeof o.ca === 'string') {
    for (const s of [o.es, o.ca]) for (const m of s.match(SPLIT) ?? []) out.push(m.startsWith('$$') ? m.slice(2, -2) : m.slice(1, -1));
    return;
  }
  for (const [k, v] of Object.entries(o)) {
    if ((k === 'tex' || k === 'wantTex' || k === 'prefixTex' || k === 'fTex' || k === 'gTex') && typeof v === 'string') out.push(v);
    else collect(v, out, seen);
  }
}

const bad = (texs: string[]) => texs.filter((t) => { try { katex.renderToString(t, { throwOnError: true, strict: false }); return false; } catch { return true; } });

describe('LaTeX válido', () => {
  it('ejercicios y bloques', () => {
    const out: string[] = [];
    collect([EXERCISES, BLOCKS], out);
    expect(out.length).toBeGreaterThan(60);
    expect(bad(out)).toEqual([]);
  });
  for (const g of GENERATORS) {
    it(`generador ${g.id}`, () => {
      const out: string[] = [];
      collect(g.desc, out);
      for (const level of [1, 2, 3] as const) for (let seed = 1; seed <= 60; seed++) collect(g.gen(makeRng(seed * 31 + level), level), out);
      expect(bad(out)).toEqual([]);
    }, 60000);
  }
});
