import { taylorPolyGen } from './taylorPoly';
import { derivAt0Gen } from './derivAt0';
import { lagrangeGen } from './lagrange';
import type { Generator } from './types';

export const GENERATORS: Generator[] = [taylorPolyGen, derivAt0Gen, lagrangeGen];
export const genById = (id: string) => GENERATORS.find((g) => g.id === id);
