import { describe, it, expect } from 'vitest';
import { complex, compile, derivative, parse, type Complex, type MathNode } from 'mathjs';
import { EXERCISES } from '../content/exercises';
import { GENERATORS } from '../content/generators';
import { checkField, type Field } from '../core/AnswerBox';
import { makeRng } from '../core/random';
import { setStr } from '../core/parse/intervals';
import { case3, case4, case5 } from '../content/exercises/block2';
import { BASE, approxOf, boundOf, expCase, fact, isRobust, lnCase, nStar, rootCase, trigCase, type BaseId } from '../content/taylor';
import { val } from '../core/frac';

/** Respuestas tal como las escribiría un alumno, por ejercicio/apartado/campo */
const STUDENT: Record<string, string[]> = {
  '1a': ['1 - x^2/2 + x^4/4! - x^6/6!'],
  '1b': ['1/24', '1680'],
  '2': ['1 - pi^2 x^2/4'],
  '3': ['3', '0,0998'],
  '4': ['4', '1.34984'],
  '5': ['2', '1.0196'],
};

const ex = (n: number) => EXERCISES.find((e) => e.n === n)!;
const field = (n: number, id: string, i: number) => ex(n).parts.find((p) => p.id === id)!.fields![i];

describe('ejercicios oficiales', () => {
  for (const e of EXERCISES) {
    for (const p of e.parts) {
      if (!p.fields) continue;
      const key = `${e.n}${p.id}`;
      it(`ej ${key}`, () => {
        const ans = STUDENT[key];
        expect(ans, 'falta respuesta de prueba ' + key).toBeDefined();
        expect(ans.length).toBe(p.fields!.length);
        p.fields!.forEach((f, i) => {
          const r = checkField(f, ans[i]);
          expect(r.ok, `${key} campo ${i}: "${ans[i]}"`).toBe(true);
        });
      });
    }
  }
  it('acepta otras formas equivalentes', () => {
    expect(checkField(field(1, 'a', 0), 'y = 1 - 0.5x^2 + x^4/24 - x^6/720').ok).toBe(true);
    expect(checkField(field(1, 'b', 1), '8!/24').ok).toBe(true);
    expect(checkField(field(2, '', 0), '1-(pi^2/4)*x^2').ok).toBe(true);
    expect(checkField(field(3, '', 1), '0.1 - 0.1^3/6').ok).toBe(true);
    expect(checkField(field(3, '', 1), '0.09983').ok).toBe(true);
    expect(checkField(field(4, '', 1), '1 + 0.3 + 0.3^2/2 + 0.3^3/6 + 0.3^4/24').ok).toBe(true);
    expect(checkField(field(5, '', 1), '1 + 0.06/3 - 0.06^2/9').ok).toBe(true);
  });
  it('rechaza respuestas erróneas típicas', () => {
    expect(checkField(field(1, 'a', 0), '1 - x^2/2 + x^4/24').ok).toBe(false);          // falta x^6
    expect(checkField(field(1, 'a', 0), '1 - x^2/2 + x^4/24 + x^6/720').ok).toBe(false); // signo
    expect(checkField(field(1, 'b', 1), '1/24').ok).toBe(false);
    expect(checkField(field(1, 'b', 1), '40320').ok).toBe(false);
    expect(checkField(field(2, '', 0), '1 - pi^2 x^2/8').ok).toBe(false);                // olvidar el -π²x²/8
    expect(checkField(field(3, '', 0), '1').ok).toBe(false);
    expect(checkField(field(3, '', 1), '0.1').ok).toBe(false);                           // error 1,67e-4
    expect(checkField(field(4, '', 0), '3').ok).toBe(false);
    expect(checkField(field(4, '', 1), '1.35').ok).toBe(false);                          // error 1,4e-4
    expect(checkField(field(4, '', 1), '1.3495').ok).toBe(false);                        // P3: error 3,6e-4
    expect(checkField(field(5, '', 1), '1.02').ok).toBe(false);                          // P1: error 3,9e-4
  });
});

/** Derivadas simbólicas (mathjs), compiladas una vez: dfs[k](x) = f^{(k)}(x) */
function derivFns(expr: string, n: number): ((x: number) => number)[] {
  let node: MathNode = parse(expr);
  const out: ((x: number) => number)[] = [];
  for (let k = 0; k <= n; k++) {
    const c = node.compile();
    out.push((x) => c.evaluate({ x }));
    if (k < n) node = derivative(node, 'x');
  }
  return out;
}
const derivs = (expr: string, a: number, n: number) => derivFns(expr, n).map((d) => d(a));

/** Coeficientes de Taylor por la fórmula integral de Cauchy (evaluando f en complejos): independiente del generador */
function cauchyCoefs(expr: string, a: number, n: number, rho: number, N = 128): number[] {
  const f = compile(expr);
  const out: number[] = [];
  const vals: Complex[] = [];
  for (let m = 0; m < N; m++) {
    const th = (2 * Math.PI * m) / N;
    vals.push(f.evaluate({ x: complex(a + rho * Math.cos(th), rho * Math.sin(th)) }) as Complex);
  }
  for (let k = 0; k <= n; k++) {
    let re = 0;
    for (let m = 0; m < N; m++) {
      const th = (2 * Math.PI * m) / N;
      const v = typeof vals[m] === 'number' ? complex(vals[m] as unknown as number, 0) : vals[m];
      re += v.re * Math.cos(k * th) + v.im * Math.sin(k * th);
    }
    out.push(re / N / rho ** k);
  }
  return out;
}
const close = (a: number, b: number, tol = 1e-8) => expect(Math.abs(a - b), `${a} vs ${b}`).toBeLessThan(tol * Math.max(1, Math.abs(b)));

describe('verificación de las soluciones (derivación simbólica independiente)', () => {
  it('ej 1: P6 de cos x y g^(8)(0) = 1680', () => {
    const d = derivs('cos(x)', 0, 6);
    [1, 0, -1 / 2, 0, 1 / 24, 0, -1 / 720].forEach((c, k) => close(d[k] / fact(k), c));
    const g = derivs('cos(x^2)', 0, 8);
    close(g[8], 1680, 1e-9);
    close(g[4], -12, 1e-9);
    for (const k of [1, 2, 3, 5, 6, 7]) close(g[k], 0);
  });
  it('ej 2: P3 = 1 − π²x²/4', () => {
    const d = derivs('cos(pi*x/2) - pi^2*x^2/8', 0, 3);
    close(d[0], 1); close(d[1], 0); close(d[2] / 2, -(Math.PI ** 2) / 4); close(d[3], 0);
  });
  it('ej 3, 4, 5: grado mínimo, cota y aproximación', () => {
    expect([nStar(case3), nStar(case4), nStar(case5)]).toEqual([3, 4, 2]);
    for (const c of [case3, case4, case5]) expect(isRobust(c)).toBe(true);
    close(approxOf(case3, 3), 0.1 - 0.001 / 6, 1e-12);
    close(approxOf(case4, 4), 1.3498375, 1e-12);
    close(approxOf(case5, 2), 1.0196, 1e-12);
    expect(Math.abs(Math.sin(0.1) - approxOf(case3, 3))).toBeLessThan(1e-4);
    expect(Math.abs(Math.exp(0.3) - approxOf(case4, 4))).toBeLessThan(1e-4);
    expect(Math.abs(Math.cbrt(1.06) - approxOf(case5, 2))).toBeLessThan(1e-4);
    // con un grado menos el error REAL ya pasa de 10^-4 (el grado mínimo no es discutible)
    expect(Math.abs(Math.sin(0.1) - approxOf(case3, 2))).toBeGreaterThan(1e-4);
    expect(Math.abs(Math.exp(0.3) - approxOf(case4, 3))).toBeGreaterThan(1e-4);
    expect(Math.abs(Math.cbrt(1.06) - approxOf(case5, 1))).toBeGreaterThan(1e-4);
    // cotas que aparecen en los pasos
    close(boundOf(case3, 2), 0.001 / 6); close(boundOf(case4, 3), 3 * 0.3 ** 4 / 24); close(boundOf(case5, 1), 4e-4); close(boundOf(case5, 2), (10 / 27 / 6) * 0.06 ** 3);
  });
  it('series conocidas y casos de Lagrange contra derivadas simbólicas', () => {
    const ex: Record<BaseId, string> = { exp: 'exp(x)', sin: 'sin(x)', cos: 'cos(x)', ln1p: 'log(1+x)', geom: '1/(1-x)' };
    for (const b of Object.keys(ex) as BaseId[]) {
      const d = derivs(ex[b], 0, 7);
      d.forEach((v, k) => close(val(BASE[b].coef(k)), v / fact(k)));
    }
    const cases = [
      { c: expCase(0.3, 4), e: 'exp(x)' }, { c: trigCase('cos', 0.2, 5), e: 'cos(x)' }, { c: lnCase(0.1, 4), e: 'log(x)' },
      { c: rootCase(2, 2, 0.1, 4), e: 'sqrt(x)' }, { c: rootCase(3, 2, 0.05, 4), e: 'x^(1/3)' }, { c: rootCase(3, 1, 0.06, 4), e: 'x^(1/3)' },
    ];
    for (const { c, e } of cases) {
      const d = derivs(e, c.a, 5);
      d.forEach((v, k) => close(val(c.coef(k)), v / fact(k)));
      // M(j) acota |f^(j)| y m(j) queda por debajo, en todo el intervalo entre a y x0
      const dfs = derivFns(e, 5);
      for (let j = 1; j <= 5; j++) {
        for (let t = 0; t <= 1; t += 0.125) {
          const v = Math.abs(dfs[j](c.a + t * c.h));
          expect(v, `${e} j=${j}`).toBeLessThanOrEqual(c.M(j) * (1 + 1e-12));
          expect(v, `${e} j=${j}`).toBeGreaterThanOrEqual(c.m(j) * (1 - 1e-12));
        }
      }
    }
  });
});

function studentString(f: Field): string | null {
  switch (f.kind) {
    case 'interval': { const s = setStr(f.want); return /\d\.\d/.test(s) ? null : s; }
    case 'number': return f.want.toPrecision(17);
    case 'list': return f.want.length ? f.want.map((w) => w.toPrecision(17)).join(', ') : '∅';
    case 'limit': return f.want === null ? 'no existe' : f.want === Infinity ? 'inf' : f.want === -Infinity ? '-inf' : f.want.toPrecision(17);
    case 'point': return f.want === null ? '∅' : `(${f.want[0]}, ${f.want[1]})`;
    case 'choice': return String(f.want);
    case 'expr': return null;
  }
}

describe('generadores', () => {
  for (const g of GENERATORS) {
    for (const level of [1, 2, 3] as const) {
      it(`${g.id} nivel ${level}`, () => {
        for (let seed = 1; seed <= 400; seed++) {
          const p = g.gen(makeRng(seed * 7919 + level), level);
          expect(p.fields.length).toBeGreaterThan(0);
          expect(p.steps.length).toBeGreaterThan(0);
          for (const f of p.fields) {
            if (f.kind === 'number') expect(isFinite(f.want), `${g.id} L${level} seed ${seed}`).toBe(true);
            if (f.kind === 'expr') {
              expect(f.domain.length).toBeGreaterThan(0);
              expect(isFinite(f.want(1.3))).toBe(true);
              // el propio wantTex, pasado a texto, debe ser aceptado
            }
            const s = studentString(f);
            if (s !== null) expect(checkField(f, s).ok, `${g.id} L${level} seed ${seed}: ${s}`).toBe(true);
          }
          const txt = JSON.stringify([p.statement, p.fields.map((f) => ('wantTex' in f ? f.wantTex : ''))]);
          expect(txt, `${g.id} L${level} seed ${seed}`).not.toMatch(/undefined|NaN|\+ -|- -|Infinity/);
        }
      });
    }
  }
});

describe('generadores: coeficientes contra la fórmula integral de Cauchy', () => {
  for (const id of ['taylorPoly', 'derivAt0']) {
    for (const level of [1, 2, 3] as const) {
      it(`${id} nivel ${level}`, () => {
        const g = GENERATORS.find((x) => x.id === id)!;
        for (let seed = 1; seed <= 200; seed++) {
          const p = g.gen(makeRng(seed * 104729 + level), level);
          expect(p.meta, 'meta').toBeDefined();
          const { expr, a, coefs } = p.meta!;
          const d = cauchyCoefs(expr, a, coefs.length - 1, a === 0 ? 0.2 : 0.4 * Math.abs(a));
          d.forEach((v, k) => expect(Math.abs(coefs[k] - v), `${expr} k=${k}: ${coefs[k]} vs ${v}`).toBeLessThan(1e-7 * Math.max(1, Math.abs(v))));
          // el polinomio que corrige el campo es el de esos coeficientes
          const fe = p.fields.find((f) => f.kind === 'expr') as Extract<Field, { kind: 'expr' }> | undefined;
          if (fe) for (const x of [a - 0.7, a + 0.3, a + 0.9]) close(fe.want(x), coefs.reduce((s, c, k) => s + c * (x - a) ** k, 0), 1e-9);
          const fn = p.fields.filter((f) => f.kind === 'number') as Extract<Field, { kind: 'number' }>[];
          if (fn.length === 2) { const j = coefs.length - 1; close(fn[1].want, coefs[j] * fact(j), 1e-9); close(fn[0].want, coefs[j], 1e-12); }
        }
      });
    }
  }
  it('lagrange: grado mínimo indiscutible y aproximación dentro del error', () => {
    const g = GENERATORS.find((x) => x.id === 'lagrange')!;
    for (const level of [1, 2, 3] as const) {
      for (let seed = 1; seed <= 300; seed++) {
        const p = g.gen(makeRng(seed * 13 + level), level);
        const [fn, fa] = p.fields as Extract<Field, { kind: 'number' }>[];
        expect(fn.want).toBeGreaterThanOrEqual(1);
        expect(fn.want).toBeLessThanOrEqual(6);
        // el valor del wantTex (P_n(x0) mostrado) cumple el error pedido
        const shown = Number(fa.wantTex.replace('{,}', '.'));
        const tol = Number(p.statement.es.match(/10\^\{-(\d)\}/)![1]);
        expect(Math.abs(shown - fa.want), `seed ${seed} L${level}`).toBeLessThan(10 ** -tol);
        expect(checkField(fa, shown.toFixed(9)).ok).toBe(true);
      }
    }
  });
});
