import type { ReactNode } from 'react';
import type { Tx } from '../i18n/lang';
import type { Field } from '../core/AnswerBox';
import type { Step } from '../core/StepReveal';

export type Part = {
  id: string;          // 'a', 'b', ...
  statement: Tx;       // enunciado del apartado
  fields?: Field[];    // respuesta autocorregible (si no hay, es una demostración)
  steps: Step[];       // solución paso a paso
  widget?: ReactNode;  // visual siempre visible
};

export type Exercise = {
  n: number;
  block: number;
  title: Tx;           // título corto para el menú
  intro: Tx;           // enunciado general
  parts: Part[];
  gens: string[];      // ids de generadores relacionados
  widget?: ReactNode;
};

export type Block = { id: number; title: Tx; desc: Tx };

export const BLOCKS: Block[] = [
  { id: 1, title: { es: 'Polinomio de Taylor', ca: 'Polinomi de Taylor' }, desc: { es: 'Calcular $P_n(x) = \\sum \\frac{f^{(k)}(a)}{k!}(x-a)^k$ y usar los coeficientes para obtener derivadas: $f^{(k)}(a) = k!\\,a_k$.', ca: 'Calcular $P_n(x) = \\sum \\frac{f^{(k)}(a)}{k!}(x-a)^k$ i fer servir els coeficients per obtenir derivades: $f^{(k)}(a) = k!\\,a_k$.' } },
  { id: 2, title: { es: 'Aproximaciones con error acotado', ca: 'Aproximacions amb error acotat' }, desc: { es: 'Resto de Lagrange: elegir el grado $n$ que garantiza un error menor que $10^{-k}$ y aproximar el valor.', ca: 'Residu de Lagrange: triar el grau $n$ que garanteix un error més petit que $10^{-k}$ i aproximar el valor.' } },
];
