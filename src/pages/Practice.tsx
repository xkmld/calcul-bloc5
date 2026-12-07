import { useMemo, useState } from 'react';
import { useT } from '../i18n/lang';
import { GENERATORS } from '../content/generators';
import type { Level } from '../content/generators/types';
import { makeRng, randomSeed } from '../core/random';
import { Md } from '../core/Tex';
import { AnswerBox } from '../core/AnswerBox';
import { StepReveal } from '../core/StepReveal';
import { LevelPicker } from './Generator';
import { BLOCKS } from '../content/types';

type Q = { gen: number; seed: number };

export default function Practice() {
  const { t, tr } = useT();
  const [n, setN] = useState(10);
  const [level, setLevel] = useState<Level>(1);
  const [blocks, setBlocks] = useState<number[]>(BLOCKS.map((b) => b.id));
  const [qs, setQs] = useState<Q[] | null>(null);
  const [i, setI] = useState(0);
  const [results, setResults] = useState<(boolean | null)[]>([]);

  const start = () => {
    const pool = GENERATORS.map((g, k) => ({ g, k })).filter(({ g }) => blocks.includes(g.block));
    if (!pool.length) return;
    const rng = makeRng(randomSeed());
    const list: Q[] = Array.from({ length: n }, () => ({ gen: rng.pick(pool).k, seed: rng.int(1, 1e6) }));
    setQs(list); setI(0); setResults(list.map(() => null));
  };

  const q = qs?.[i];
  const problem = useMemo(() => (q ? GENERATORS[q.gen].gen(makeRng(q.seed), level) : null), [q, level]);

  if (!qs) {
    return (
      <div className="page narrow">
        <h1>🏁 {t('navPractice')}</h1>
        <p className="lead">{t('practiceIntro')}</p>
        <div className="card form">
          <div className="row gap wrap center"><b>{t('questions')}:</b>
            <div className="seg big">{[5, 10, 20].map((k) => <button key={k} className={n === k ? 'on' : ''} onClick={() => setN(k)}>{k}</button>)}</div>
          </div>
          <div className="row gap wrap center"><b>{t('level')}:</b><LevelPicker level={level} setLevel={setLevel} /></div>
          <div className="chips">
            {BLOCKS.map((b) => (
              <label key={b.id} className={'chip check' + (blocks.includes(b.id) ? ' on' : '')}>
                <input type="checkbox" checked={blocks.includes(b.id)} onChange={(e) => setBlocks(e.target.checked ? [...blocks, b.id] : blocks.filter((x) => x !== b.id))} />
                {b.id}. {tr(b.title)}
              </label>
            ))}
          </div>
          <button className="btn primary big" onClick={start} disabled={!blocks.length}>{t('start')} →</button>
        </div>
      </div>
    );
  }

  const done = i >= qs.length;
  const ok = results.filter((r) => r).length;
  if (done) {
    return (
      <div className="page narrow">
        <h1>{t('finish')}</h1>
        <div className="score-big">{ok} / {qs.length}</div>
        <div className="score-sub">{(10 * ok / qs.length).toFixed(1)} / 10</div>
        <ol className="recap">
          {qs.map((q, k) => <li key={k} className={results[k] ? 'good' : 'bad'}>{results[k] ? '✓' : '✗'} {tr(GENERATORS[q.gen].title)}</li>)}
        </ol>
        <div className="row gap center"><button className="btn primary" onClick={start}>{t('again')}</button><button className="btn" onClick={() => setQs(null)}>⚙</button></div>
      </div>
    );
  }

  return (
    <div className="page narrow">
      <div className="row gap center between">
        <h2>{t('question')} {i + 1} / {qs.length}</h2>
        <div className="dots">{results.map((r, k) => <span key={k} className={'dot' + (r === true ? ' good' : r === false ? ' bad' : '') + (k === i ? ' cur' : '')} />)}</div>
      </div>
      <div className="crumb">🎲 {tr(GENERATORS[q!.gen].title)}</div>
      <section className="part card" key={i}>
        <div className="part-st big"><Md t={problem!.statement} /></div>
        {problem!.widget}
        <AnswerBox fields={problem!.fields} resetKey={i} showAnswerButton={false}
          onResult={(r) => setResults((rs) => rs.map((x, k) => (k === i && x === null ? r : x)))} />
        {results[i] !== null && (
          <div className="sol">
            <div className="sec-label">✅ {t('solution')}</div>
            <StepReveal steps={problem!.steps} resetKey={i} />
          </div>
        )}
      </section>
      <div className="pager">
        <span />
        <button className="btn primary" onClick={() => { setResults((rs) => rs.map((x, k) => (k === i && x === null ? false : x))); setI(i + 1); }}>
          {results[i] === null ? t('skip') : t('next')} →
        </button>
      </div>
    </div>
  );
}
