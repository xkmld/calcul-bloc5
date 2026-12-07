import { useEffect, useState } from 'react';
import { MathInput, type InputMode } from './MathInput';
import { Md, Tex } from './Tex';
import { useT, tx, type Tx } from '../i18n/lang';
import { compareSets, parseIntervals, setTex, type Interval } from './parse/intervals';
import { checkExpr, relClose, samplePoints } from './parse/expr';
import { compareNumberSets, parseNumberList, parsePoint } from './parse/numbers';
import { parseNumber } from './parse/expr';
import { parseLimit } from './parse/limit';
import { numLabel } from './format';

export type Field =
  | { kind: 'interval'; label?: Tx; want: Interval[] }
  | { kind: 'expr'; label?: Tx; want: (x: number) => number; domain: { a: number; b: number }[]; prefixTex?: string; wantTex: string }
  | { kind: 'number'; label?: Tx; want: number; tol?: number; wantTex: string; prefixTex?: string }
  | { kind: 'list'; label?: Tx; want: number[]; tol?: number; wantTex: string }
  | { kind: 'point'; label?: Tx; want: [number, number] | null; wantTex: string }
  | { kind: 'choice'; label?: Tx; options: Tx[]; want: number }
  /** Límite: número, ±∞ (Infinity) o null = «no existe» */
  | { kind: 'limit'; label?: Tx; want: number | null; wantTex: string; prefixTex?: string };

type Fb = { ok: boolean; msg?: Tx };

const fmt = (x: number) => numLabel(x);

export function checkField(f: Field, v: string): Fb {
  if (f.kind !== 'choice' && v.trim() === '') return { ok: false, msg: tx('Falta escribir la respuesta.', 'Falta escriure la resposta.') };
  if (f.kind === 'choice' && v === '') return { ok: false, msg: tx('Elige una opción.', 'Tria una opció.') };
  const PARSE = tx('No entiendo la respuesta: revisa la sintaxis (mira la vista previa).', 'No entenc la resposta: revisa la sintaxi (mira la vista prèvia).');
  switch (f.kind) {
    case 'interval': {
      const r = parseIntervals(v);
      if (!r.ok) return { ok: false, msg: PARSE };
      const c = compareSets(r.set, f.want);
      if (c.kind === 'ok') return { ok: true };
      if (c.kind === 'brackets') return { ok: false, msg: tx(`Casi: revisa si el extremo $x=${fmt(c.at)}$ va incluido (corchete) o no (paréntesis).`, `Gairebé: revisa si l'extrem $x=${fmt(c.at)}$ hi va inclòs (claudàtor) o no (parèntesi).`) };
      if (c.kind === 'extra') return { ok: false, msg: tx(`Tu conjunto contiene $x=${fmt(c.x)}$, que no debería estar.`, `El teu conjunt conté $x=${fmt(c.x)}$, que no hi hauria de ser.`) };
      return { ok: false, msg: tx(`Te falta algún tramo: por ejemplo $x=${fmt(c.x)}$ debería estar.`, `Et falta algun tram: per exemple $x=${fmt(c.x)}$ hi hauria de ser.`) };
    }
    case 'expr': {
      const r = checkExpr(v, f.want, samplePoints(f.domain));
      if (r.ok) return { ok: true };
      if (r.reason === 'parse') return { ok: false, msg: PARSE };
      return { ok: false, msg: tx(`Para $x=${fmt(r.x)}$ tu expresión vale $${isFinite(r.got) ? fmt(r.got) : '\\text{(no definida)}'}$, pero debería valer $${fmt(r.want)}$.`, `Per a $x=${fmt(r.x)}$ la teva expressió val $${isFinite(r.got) ? fmt(r.got) : '\\text{(no definida)}'}$, però hauria de valer $${fmt(r.want)}$.`) };
    }
    case 'number': {
      // admite coma decimal: «0,0998» (en una respuesta numérica la coma no separa nada)
      const n = parseNumber(v.replace(/^\s*[a-zA-Z]\s*=\s*/, '').replace(/(\d),(\d)/g, '$1.$2'));
      if (n === null) return { ok: false, msg: PARSE };
      return relClose(n, f.want, f.tol ?? 1e-7) ? { ok: true } : { ok: false };
    }
    case 'list': {
      const l = parseNumberList(v);
      if (l === null) return { ok: false, msg: PARSE };
      const c = compareNumberSets(l, f.want, f.tol);
      if (c.kind === 'ok') return { ok: true };
      if (c.kind === 'dup') return { ok: false, msg: tx('Has repetido una solución.', 'Has repetit una solució.') };
      if (c.kind === 'extra') return { ok: false, msg: tx(`$${fmt(c.v)}$ no es solución (¿has comprobado el dominio?).`, `$${fmt(c.v)}$ no és solució (has comprovat el domini?).`) };
      return { ok: false, msg: tx(`Te ${c.count === 1 ? 'falta 1 solución' : `faltan ${c.count} soluciones`}.`, `Et ${c.count === 1 ? 'falta 1 solució' : `falten ${c.count} solucions`}.`) };
    }
    case 'point': {
      const p = parsePoint(v);
      if (p === null) return { ok: false, msg: PARSE };
      if (p === 'none' || f.want === null) return { ok: p === 'none' && f.want === null };
      return { ok: relClose(p[0], f.want[0]) && relClose(p[1], f.want[1]) };
    }
    case 'choice':
      return { ok: Number(v) === f.want };
    case 'limit': {
      const l = parseLimit(v);
      if (l === null) return { ok: false, msg: PARSE };
      const w = f.want;
      if (w === null) {
        if (l === 'dne') return { ok: true };
        return { ok: false, msg: tx('¿Coinciden los dos límites laterales?', 'Coincideixen els dos límits laterals?') };
      }
      if (l === 'dne') return { ok: false, msg: tx('El límite sí existe (puede ser $\\pm\\infty$).', 'El límit sí que existeix (pot ser $\\pm\\infty$).') };
      if (!isFinite(w)) {
        if (l === w) return { ok: true };
        if (l === -w) return { ok: false, msg: tx('Revisa el **signo** del infinito.', 'Revisa el **signe** de l’infinit.') };
        return { ok: false, msg: tx('El límite es infinito.', 'El límit és infinit.') };
      }
      if (!isFinite(l)) return { ok: false, msg: tx('El límite es un número finito.', 'El límit és un nombre finit.') };
      const ok = w === 0 ? Math.abs(l) < 1e-12 : Math.abs(l - w) <= 1e-7 * Math.abs(w);
      return { ok };
    }
  }
}

const modeOf = (f: Field): InputMode => (f.kind === 'choice' ? 'number' : f.kind);

export function wantTexOf(f: Field, tr: (x: Tx) => string): string {
  if (f.kind === 'interval') return setTex(f.want);
  if (f.kind === 'choice') return `\\text{${tr(f.options[f.want])}}`;
  return f.wantTex;
}

/** Caja de respuesta autocorregida con uno o varios campos */
export function AnswerBox({ fields, onResult, resetKey, showAnswerButton = true }: {
  fields: Field[]; onResult?: (ok: boolean) => void; resetKey?: unknown; showAnswerButton?: boolean;
}) {
  const { t, tr, lang } = useT();
  const [vals, setVals] = useState<string[]>(() => fields.map(() => ''));
  const [fbs, setFbs] = useState<(Fb | null)[]>(() => fields.map(() => null));
  const [reveal, setReveal] = useState(false);
  useEffect(() => { setVals(fields.map(() => '')); setFbs(fields.map(() => null)); setReveal(false); }, [resetKey]); // eslint-disable-line

  const check = () => {
    const r = fields.map((f, i) => checkField(f, vals[i]));
    setFbs(r);
    onResult?.(r.every((x) => x.ok));
  };
  const allOk = fbs.every((f) => f?.ok);
  return (
    <div className={'answerbox' + (fbs[0] ? (allOk ? ' ok' : ' ko') : '')}>
      {fields.map((f, i) => (
        <div className="field" key={i}>
          {f.label && <div className="field-label"><Md t={f.label} /></div>}
          {f.kind === 'choice' ? (
            <div className="choices">
              {f.options.map((o, k) => (
                <button key={k} type="button" className={'btn choice' + (vals[i] === String(k) ? ' sel' : '')}
                  onClick={() => setVals(vals.map((x, j) => (j === i ? String(k) : x)))}>
                  <Md t={o} />
                </button>
              ))}
            </div>
          ) : (
            <MathInput mode={modeOf(f)} value={vals[i]} prefixTex={'prefixTex' in f ? f.prefixTex : undefined}
              onChange={(v) => setVals(vals.map((x, j) => (j === i ? v : x)))} onEnter={check} />
          )}
          {fbs[i] && (
            <div className={'fb ' + (fbs[i]!.ok ? 'good' : 'bad')}>
              {fbs[i]!.ok ? '✓ ' + t('correct') : '✗ ' + t('incorrect')}
              {fbs[i]!.msg && <span className="fb-msg"> — <Md t={fbs[i]!.msg!} /></span>}
            </div>
          )}
          {reveal && <div className="reveal small">→ <Tex tex={wantTexOf(f, tr)} /></div>}
        </div>
      ))}
      <div className="row gap">
        <button className="btn primary" onClick={check}>{t('check')}</button>
        {showAnswerButton && (
          <button className="btn ghost" onClick={() => setReveal(!reveal)}>
            {reveal ? (lang === 'es' ? 'Ocultar respuesta' : 'Amaga la resposta') : (lang === 'es' ? 'Ver respuesta' : 'Mostra la resposta')}
          </button>
        )}
      </div>
    </div>
  );
}
