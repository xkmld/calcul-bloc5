import { describe, it, expect } from 'vitest';
import { parseIntervals, setsEqual, iv, compareSets, solveSet, R } from './intervals';
import { parseNumber, checkExpr, samplePoints } from './expr';
import { parseNumberList, compareNumberSets, parsePoint } from './numbers';

const P = (s: string) => { const r = parseIntervals(s); if (!r.ok) throw new Error('parse ' + s); return r.set; };

describe('intervals', () => {
  it('parses unions with fractions and sqrt', () => {
    expect(setsEqual(P('(-inf,-2] U [2/3, inf)'), [iv(-Infinity, -2, false, true), iv(2 / 3, Infinity, true, false)])).toBe(true);
    expect(setsEqual(P('(-∞,-√2) ∪ (-1,1) ∪ (sqrt(2),+∞)'), [iv(-Infinity, -Math.SQRT2, false, false), iv(-1, 1, false, false), iv(Math.SQRT2, Infinity, false, false)])).toBe(true);
    expect(setsEqual(P('R'), R)).toBe(true);
    expect(P('∅')).toEqual([]);
    expect(setsEqual(P(']2,5['), [iv(2, 5, false, false)])).toBe(true);
    expect(setsEqual(P('[-3,-2sqrt(2)] U [2sqrt(2),3]'), [iv(-3, -2 * Math.SQRT2, true, true), iv(2 * Math.SQRT2, 3, true, true)])).toBe(true);
  });
  it('merges', () => {
    expect(setsEqual(P('(0,1] U (1,2)'), P('(0,2)'))).toBe(true);
    expect(setsEqual(P('(0,1) U (1,2)'), P('(0,2)'))).toBe(false);
  });
  it('feedback', () => {
    expect(compareSets(P('(2,5)'), P('[2,5)')).kind).toBe('brackets');
    expect(compareSets(P('(2,6)'), P('(2,5)')).kind).toBe('extra');
    expect(compareSets(P('(2,4)'), P('(2,5)')).kind).toBe('missing');
  });
  it('solveSet', () => {
    const s = solveSet([{ v: -1 }, { v: 0 }, { v: 1 }], (x) => x ** 3 - x <= 0);
    expect(setsEqual(s, P('(-inf,-1] U [0,1]'))).toBe(true);
    const d = solveSet([{ v: -1 }, { v: 1 }, { v: -Math.SQRT2 }, { v: Math.SQRT2 }], (x) => Math.abs(x * x - 2) > 1e-9 && (Math.abs(x) - 1) / (x * x - 2) > 0);
    expect(setsEqual(d, P('(-inf,-sqrt(2)) U (-1,1) U (sqrt(2),inf)'))).toBe(true);
  });
});

describe('expr', () => {
  it('numbers', () => {
    expect(parseNumber('31pi/36')).toBeCloseTo(31 * Math.PI / 36);
    expect(parseNumber('2-√3')).toBeCloseTo(2 - Math.sqrt(3));
    expect(parseNumber('ln2')).toBeCloseTo(Math.log(2));
    expect(parseNumber('ln 2')).toBeCloseTo(Math.log(2));
    expect(parseNumber('log(2+sqrt(3), 4)')).toBeCloseTo(Math.log(2 + Math.sqrt(3)) / Math.log(4));
    expect(parseNumber('log_4(2+sqrt(3))')).toBeCloseTo(Math.log(2 + Math.sqrt(3)) / Math.log(4));
    expect(parseNumber('(sqrt(6)-sqrt(2))/4')).toBeCloseTo(Math.sin(Math.PI / 12));
  });
  it('expr equivalence', () => {
    const pts = samplePoints([{ a: -3, b: Infinity }]);
    expect(checkExpr('3x+9', (x) => 3 * Math.sqrt(x + 3) ** 2, pts).ok).toBe(true);
    expect(checkExpr('y = -9/2 x - 21/2', (x) => -4.5 * x - 10.5, samplePoints([{ a: -5, b: 5 }])).ok).toBe(true);
    expect(checkExpr('|3x-2|', (x) => Math.abs(3 * x - 2), samplePoints([{ a: -5, b: 5 }])).ok).toBe(true);
    expect(checkExpr('sqrt(sqrt(x+3)+3)', (x) => Math.sqrt(Math.sqrt(x + 3) + 3), pts).ok).toBe(true);
    expect(checkExpr('3x+8', (x) => 3 * x + 9, pts).ok).toBe(false);
  });
  it('lists', () => {
    expect(compareNumberSets(parseNumberList('x = 2/sqrt(3), x=-2sqrt(3)/3')!, [2 / Math.sqrt(3), -2 / Math.sqrt(3)]).kind).toBe('ok');
    expect(parseNumberList('∅')).toEqual([]);
    expect(parsePoint('(1, -2)')).toEqual([1, -2]);
    expect(compareNumberSets(parseNumberList('pi/6, 5pi/6, 3pi/2')!, [Math.PI / 6, 5 * Math.PI / 6, 1.5 * Math.PI]).kind).toBe('ok');
  });
});
