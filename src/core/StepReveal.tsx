import { useEffect, useState, type ReactNode } from 'react';
import { useT, type Tx } from '../i18n/lang';
import { Md } from './Tex';

export type Step = Tx | ReactNode;

/** Solución paso a paso, revelable de uno en uno (ideal para grabar vídeo) */
export function StepReveal({ steps, initial = 0, resetKey }: { steps: Step[]; initial?: number; resetKey?: unknown }) {
  const { t } = useT();
  const [shown, setShown] = useState(initial);
  useEffect(() => setShown(initial), [resetKey, initial]);
  const done = shown >= steps.length;
  return (
    <div className="steps">
      <ol className="steps-list">
        {steps.slice(0, shown).map((s, i) => (
          <li key={i} className="step fade-in">
            <span className="step-n">{i + 1}</span>
            <div className="step-body"><Md t={s} /></div>
          </li>
        ))}
      </ol>
      <div className="steps-ctrl">
        {!done && (
          <button className="btn primary" onClick={() => setShown(shown + 1)}>
            {t('nextStep')} ({shown + 1}/{steps.length}) →
          </button>
        )}
        {!done && <button className="btn" onClick={() => setShown(steps.length)}>{t('showAll')}</button>}
        {shown > 0 && <button className="btn ghost" onClick={() => setShown(0)}>{t('hideAll')}</button>}
      </div>
    </div>
  );
}
