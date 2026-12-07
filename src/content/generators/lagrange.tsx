import { tx } from '../../i18n/lang';
import type { Generator, Level, Problem } from './types';
import type { Rng } from '../../core/random';
import { expCase, isRobust, lnCase, nStar, rootCase, tolTex, trigCase, type LCase } from '../taylor';
import { lagrangeFields, lagrangeSteps } from '../lagrange';

function pickCase(rng: Rng, level: Level): LCase {
  const k = rng.pick([3, 4, 4, 5]);
  if (level === 1) return expCase(rng.pick([0.1, 0.2, 0.3, 0.4, 0.5, -0.1, -0.2, -0.3, -0.4, -0.5]), k);
  if (level === 2) return trigCase(rng.pick(['sin', 'cos'] as const), rng.pick([0.1, 0.2, 0.3, 0.4, 0.5]), rng.pick([3, 4, 5, 6]));
  if (rng.bool(0.3)) return lnCase(rng.pick([0.02, 0.04, 0.05, 0.1, 0.2]), k);
  const q = rng.pick([2, 3] as const);
  const s = q === 2 ? rng.pick([1, 2, 3, 4, 5]) : rng.pick([1, 2, 3]);
  return rootCase(q, s, rng.pick([0.02, 0.03, 0.05, 0.06, 0.1, 0.2]), k);
}

/** Solo casos en que el grado mínimo no depende de cómo se acote la derivada */
function gen(rng: Rng, level: Level): Problem {
  let c = pickCase(rng, level);
  for (let i = 0; i < 300 && !(isRobust(c) && nStar(c) <= 6); i++) c = pickCase(rng, level);
  if (!(isRobust(c) && nStar(c) <= 6)) c = expCase(0.3, 4);
  return {
    statement: tx(`Usando la fórmula de Taylor, obtén una aproximación de $${c.targetTex}$ con error menor que $${tolTex(c.k)}$.`,
      `Utilitzant la fórmula de Taylor, obtén una aproximació de $${c.targetTex}$ amb error més petit que $${tolTex(c.k)}$.`),
    fields: lagrangeFields(c),
    steps: lagrangeSteps(c),
  };
}

export const lagrangeGen: Generator = {
  id: 'lagrange', block: 2, ex: [3, 4, 5],
  title: tx('Aproximar con error < 10⁻ᵏ', 'Aproximar amb error < 10⁻ᵏ'),
  desc: tx('Resto de Lagrange. Nivel 1: $e^h$. Nivel 2: $\\sin h$, $\\cos h$. Nivel 3: raíces y logaritmos centrados en $a \\ne 0$.', 'Residu de Lagrange. Nivell 1: $e^h$. Nivell 2: $\\sin h$, $\\cos h$. Nivell 3: arrels i logaritmes centrats a $a \\ne 0$.'),
  gen,
};
