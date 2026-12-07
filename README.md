# Bloc 5 · Fórmula de Taylor (Bloque 5) — web interactiva

Web 100 % frontend (Vite + React + TypeScript) con:

- **Exercicis / Ejercicios**: los 5 ejercicios del Bloque 5 tal cual (polinomio de Taylor de $\cos x$ y
  $g^{(8)}(0)$ de $\cos x^2$, Taylor de orden 3, y aproximaciones de $\sin(0{,}1)$, $e^{0{,}3}$ y $\sqrt[3]{1{,}06}$
  con error $< 10^{-4}$), resueltos paso a paso (botón «Pas següent»), con un deslizador del grado $n$ que
  dibuja $P_n$ sobre la función y una tabla de cotas de Lagrange / error real. Cada apartado tiene una caja
  «Intenta-ho tu» que corrige la respuesta.
- **Generador**: 3 tipos de ejercicio con casos infinitos en 3 niveles (polinomio de Taylor, derivadas a partir
  de la serie, aproximación con error acotado). Cada caso tiene semilla
  (`#/gen/lagrange?seed=1234&level=2`) para poder repetirlo o compartirlo.
- **Pràctica / Práctica**: examen aleatorio con nota final.
- Idiomas **català / castellano** (botón CA/ES), tema claro/oscuro, **modo presentación** (tecla `P`).

## Uso

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # tests de los correctores y de todos los generadores
npm run build    # genera dist/ (estático, se puede subir a GitHub Pages / Netlify tal cual)
```

## Cómo escribir respuestas

| Tipo | Ejemplos válidos |
|---|---|
| Intervalos | `(-inf,-2] U [2/3, inf)` · `R` · `∅` · `]2,5[` · `{3}` |
| Expresiones | `3x+9` · `sqrt(3x^2+3)` · `|3x-2|` · `y = -9/2 x - 21/2` |
| Números | `2-sqrt(3)` · `31pi/36` · `ln 2` · `log(2+sqrt(3), 4)` · `log_5(7)` |
| Listas | `pi/6, 5pi/6, 3pi/2` · `x = 1, x = -2` · `∅` |
| Puntos | `(1, -2)` |
| Polinomios | `1 - x^2/2 + x^4/4!` · `1 - pi^2 x^2/4` · `1 + (x-1)/3 - (x-1)^2/9` |
| Aproximaciones | `0,0998` · `1.34984` · `0.1 - 0.1^3/6` (vale cualquier valor a menos de $10^{-k}$ del exacto) |

La corrección no compara texto: compara **conjuntos** (intervalos) y **valores numéricos**
(las expresiones se evalúan en muchos puntos), así que cualquier forma equivalente es correcta.

## Estructura (plantilla para los siguientes bloques)

```
src/
  core/          ← reutilizable: Tex, Plot, NumberLine, SignTable, UnitCircle, StepReveal,
                   MathInput, AnswerBox, parsers (parse/), fracciones, RNG con semilla
  i18n/          ← idioma (CA/ES) y textos de la interfaz
  content/
    exercises/   ← enunciados + soluciones de este bloque (agrupadas por temas)
    generators/  ← generadores de casos de este bloque
  pages/         ← Inicio, Ejercicio, Generador, Práctica
```

Para otro bloque: copiar la carpeta, cambiar `content/` y los títulos de `i18n/ui.ts`.
El progreso se guarda en `localStorage` con una clave propia del bloque (`core/progress.ts`).
