import { Link, useParams } from 'react-router-dom';
import { useT } from '../i18n/lang';
import { EXERCISES } from '../content/exercises';
import { BLOCKS, type Part } from '../content/types';
import { genById } from '../content/generators';
import { Md } from '../core/Tex';
import { AnswerBox } from '../core/AnswerBox';
import { StepReveal } from '../core/StepReveal';
import { markPart, useProgress } from '../core/progress';

function Sidebar({ current }: { current: number }) {
  const { tr } = useT();
  const prog = useProgress();
  return (
    <aside className="sidebar">
      {BLOCKS.map((b) => (
        <div key={b.id} className="sb-block">
          <div className="sb-title">{b.id}. {tr(b.title)}</div>
          {EXERCISES.filter((e) => e.block === b.id).map((e) => {
            const parts = e.parts.filter((p) => p.fields);
            const done = parts.length > 0 && parts.every((p) => prog.parts[`${e.n}${p.id}`]);
            return (
              <Link key={e.n} to={`/ex/${e.n}`} className={'sb-item' + (e.n === current ? ' on' : '') + (done ? ' done' : '')}>
                <span className="sb-n">{e.n}</span> <Md t={e.title} />
              </Link>
            );
          })}
        </div>
      ))}
    </aside>
  );
}

function PartView({ n, part }: { n: number; part: Part }) {
  const { t } = useT();
  const prog = useProgress();
  const key = `${n}${part.id}`;
  const hasStatement = part.statement.es.trim() !== '';
  return (
    <section className="part card">
      {(part.id || hasStatement) && (
        <div className="part-head">
          {part.id && <span className={'part-id' + (prog.parts[key] ? ' done' : '')}>{part.id})</span>}
          {hasStatement && <div className="part-st"><Md t={part.statement} /></div>}
        </div>
      )}
      {part.widget}
      {part.fields ? (
        <div className="try">
          <div className="sec-label">✍️ {t('tryIt')}</div>
          <AnswerBox fields={part.fields} onResult={(ok) => ok && markPart(key)} resetKey={key} />
        </div>
      ) : (
        <p className="muted small">{t('proofNote')}</p>
      )}
      <div className="sol">
        <div className="sec-label">✅ {t('solution')}</div>
        <StepReveal steps={part.steps} resetKey={key} />
      </div>
    </section>
  );
}

export default function ExercisePage() {
  const { n } = useParams();
  const { t, tr } = useT();
  const idx = EXERCISES.findIndex((e) => String(e.n) === n);
  const ex = EXERCISES[idx] ?? EXERCISES[0];
  const prev = EXERCISES[idx - 1], next = EXERCISES[idx + 1];
  const block = BLOCKS.find((b) => b.id === ex.block)!;
  return (
    <div className="with-sidebar">
      <Sidebar current={ex.n} />
      <div className="page">
        <div className="crumb">{block.id}. {tr(block.title)}</div>
        <h1 className="ex-title">{t('exercise')} {ex.n} <span className="muted">· <Md t={ex.title} /></span></h1>
        {ex.intro.es.trim() && <div className="intro card"><Md t={ex.intro} /></div>}
        {ex.widget && <div className="card">{ex.widget}</div>}
        {ex.parts.map((p) => <PartView key={`${ex.n}-${p.id}`} n={ex.n} part={p} />)}
        {ex.gens.length > 0 && (
          <div className="card gens">
            <div className="sec-label">🎲 {t('practiceThis')}</div>
            <div className="chips">
              {ex.gens.map((id) => { const g = genById(id)!; return <Link key={id} to={`/gen/${id}`} className="chip">{tr(g.title)}</Link>; })}
            </div>
          </div>
        )}
        <div className="pager">
          {prev ? <Link className="btn" to={`/ex/${prev.n}`}>← {t('exercise')} {prev.n}</Link> : <span />}
          {next ? <Link className="btn primary" to={`/ex/${next.n}`}>{t('exercise')} {next.n} →</Link> : <Link className="btn primary" to="/practica">{t('navPractice')} →</Link>}
        </div>
      </div>
    </div>
  );
}
