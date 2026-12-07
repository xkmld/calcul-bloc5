import type { ReactNode } from 'react';
import type { Tx } from '../../i18n/lang';
import type { Field } from '../../core/AnswerBox';
import type { Step } from '../../core/StepReveal';
import type { Rng } from '../../core/random';

export type Level = 1 | 2 | 3;
/** meta: solo para los tests (expresión en texto, centro y coeficientes de Taylor esperados) */
export type Problem = { statement: Tx; fields: Field[]; steps: Step[]; widget?: ReactNode; meta?: { expr: string; a: number; coefs: number[] } };
export type Generator = { id: string; block: number; ex: number[]; title: Tx; desc: Tx; gen: (rng: Rng, level: Level) => Problem };
