import { tx } from '../../i18n/lang';
import type { Exercise } from '../types';
import { expCase, rootCase, trigCase } from '../taylor';
import { lagrangeFields, lagrangeSteps } from '../lagrange';

const r = String.raw;

export const case3 = trigCase('sin', 0.1, 4);
export const case4 = expCase(0.3, 4);
export const case5 = rootCase(3, 1, 0.06, 4);

export const ex3: Exercise = {
  n: 3, block: 2,
  title: tx(r`Aproximar $\sin(0{,}1)$ con error $< 10^{-4}$`, r`Aproximar $\sin(0{,}1)$ amb error $< 10^{-4}$`),
  intro: tx(r`Obtened, utilizando la fórmula de Taylor, una aproximación de $\sin(0{,}1)$ con error más pequeño que $10^{-4}$.`, r`Obteniu, utilitzant la fórmula de Taylor, una aproximació de $\sin(0{,}1)$ amb error més petit que $10^{-4}$.`),
  gens: ['lagrange'],
  parts: [{
    id: '', statement: tx('', ''),
    fields: lagrangeFields(case3),
    steps: lagrangeSteps(case3, tx(
      r`Ojo: $0{,}1$ son **radianes**. Elegimos $f(x) = \sin x$ y $a = 0$ porque en 0 conocemos $\sin 0 = 0$ y $\cos 0 = 1$, y $0{,}1$ está muy cerca de 0.`,
      r`Compte: $0{,}1$ són **radiants**. Triem $f(x) = \sin x$ i $a = 0$ perquè a 0 coneixem $\sin 0 = 0$ i $\cos 0 = 1$, i $0{,}1$ és molt a prop de 0.`,
    )).concat([
      tx(r`**Nota:** $P_3 = P_4$ para el seno (el término de $x^4$ es 0), así que con $P_3$ el error es incluso $\le \frac{(0{,}1)^5}{5!} \approx 8{,}3\cdot 10^{-8}$. Con $P_1 = P_2 = x$ **no** basta: el error real de aproximar $\sin(0{,}1) \approx 0{,}1$ es $1{,}67\cdot 10^{-4} > 10^{-4}$.`,
        r`**Nota:** $P_3 = P_4$ per al sinus (el terme de $x^4$ és 0), així que amb $P_3$ l’error és fins i tot $\le \frac{(0{,}1)^5}{5!} \approx 8{,}3\cdot 10^{-8}$. Amb $P_1 = P_2 = x$ **no** n’hi ha prou: l’error real d’aproximar $\sin(0{,}1) \approx 0{,}1$ és $1{,}67\cdot 10^{-4} > 10^{-4}$.`),
    ]),
  }],
};

export const ex4: Exercise = {
  n: 4, block: 2,
  title: tx(r`Aproximar $e^{0{,}3}$ con error $< 10^{-4}$`, r`Aproximar $e^{0{,}3}$ amb error $< 10^{-4}$`),
  intro: tx(r`Obtened, utilizando la fórmula de Taylor, una aproximación de $e^{0{,}3}$ con error más pequeño que $10^{-4}$.`, r`Obteniu, utilitzant la fórmula de Taylor, una aproximació de $e^{0{,}3}$ amb error més petit que $10^{-4}$.`),
  gens: ['lagrange'],
  parts: [{
    id: '', statement: tx('', ''),
    fields: lagrangeFields(case4),
    steps: lagrangeSteps(case4, tx(
      r`Elegimos $f(x) = e^x$ y $a = 0$: todas las derivadas son $e^x$ y valen $1$ en $0$. Para acotar el resto no podemos usar $e^{0{,}3}$ (¡es justo lo que queremos calcular!): usamos algo más grande y conocido, $e^{0{,}3} < e < 3$.`,
      r`Triem $f(x) = e^x$ i $a = 0$: totes les derivades són $e^x$ i valen $1$ a $0$. Per acotar el residu no podem fer servir $e^{0{,}3}$ (és just el que volem calcular!): fem servir una cosa més gran i coneguda, $e^{0{,}3} < e < 3$.`,
    )),
  }],
};

export const ex5: Exercise = {
  n: 5, block: 2,
  title: tx(r`Aproximar $\sqrt[3]{1{,}06}$ con error $< 10^{-4}$`, r`Aproximar $\sqrt[3]{1{,}06}$ amb error $< 10^{-4}$`),
  intro: tx(r`Obtened, utilizando la fórmula de Taylor, una aproximación de $\sqrt[3]{1{,}06}$ con error más pequeño que $10^{-4}$.`, r`Obteniu, utilitzant la fórmula de Taylor, una aproximació de $\sqrt[3]{1{,}06}$ amb error més petit que $10^{-4}$.`),
  gens: ['lagrange'],
  parts: [{
    id: '', statement: tx('', ''),
    fields: lagrangeFields(case5),
    steps: lagrangeSteps(case5, tx(
      r`Elegimos $f(x) = \sqrt[3]{x} = x^{1/3}$ centrada en $a = 1$, el cubo perfecto más cercano a $1{,}06$ (ahí $\sqrt[3]{1} = 1$ y las potencias de 1 valen 1). Es lo mismo que desarrollar $(1 + t)^{1/3}$ en $t = 0$ y evaluar en $t = 0{,}06$.`,
      r`Triem $f(x) = \sqrt[3]{x} = x^{1/3}$ centrada a $a = 1$, el cub perfecte més proper a $1{,}06$ (allà $\sqrt[3]{1} = 1$ i les potències d’1 valen 1). És el mateix que desenvolupar $(1 + t)^{1/3}$ a $t = 0$ i avaluar a $t = 0{,}06$.`,
    )),
  }],
};
