import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useT } from '../i18n/lang';
import { GENERATORS, genById } from '../content/generators';
import type { Level } from '../content/generators/types';
import { BLOCKS } from '../content/types';
import { makeRng, randomSeed } from '../core/random';
import { Md } from '../core/Tex';
import { AnswerBox } from '../core/AnswerBox';
import { StepReveal } from '../core/StepReveal';
import { recordGen, useProgress } from '../core/progress';

export function LevelPicker({ level, setLevel }: { level: Level; setLevel: (l: Level) => void }) {
  const { t } = useT();
  return (
    <div className="seg big" role="group">
      {([1, 2, 3] as Level[]).map((l) => (
        <button key={l} className={level === l ? 'on' : ''} onClick={() => setLevel(l)}>{t(l === 1 ? 'easy' : l === 2 ? 'medium' : 'hard')}</button>
      ))}
    </div>
  );
}

export function GeneratorIndex() {
  const { t, tr } = useT();
  const prog = useProgress();
  return (
    <div className="page">
      <h1>{t('generators')}</h1>
      {BLOCKS.map((b) => (
        <section key={b.id} className="block">
          <h2><span className="block-n">{b.id}</span> {tr(b.title)}</h2>
          <div className="gen-grid">
            {GENERATORS.filter((g) => g.block === b.id).map((g) => {
              const s = prog.gens[g.id];
              return (
                <Link key={g.id} to={`/gen/${g.id}`} className="gen-card">
                  <b>🎲 {tr(g.title)}</b>
                  <span className="muted small"><Md t={g.desc} /></span>
                  <span className="small">{t('exercise')} {g.ex.join(', ')}{s ? ` · ${t('score')}: ${s.ok}/${s.tot}` : ''}</span>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

export default function GeneratorPage() {
  const { id } = useParams();
  const { t, tr } = useT();
  const g = genById(id ?? '') ?? GENERATORS[0];
  const [sp, setSp] = useSearchParams();
  const seed = Number(sp.get('seed')) || 0;
  const level = (Number(sp.get('level')) || 1) as Level;
  const [streak, setStreak] = useState(0);
  const [answered, setAnswered] = useState<string | null>(null);
  const realSeed = seed || 1;
  useEffect(() => { if (!seed) setSp({ seed: String(randomSeed()), level: String(level) }, { replace: true }); }, [seed]); // eslint-disable-line
  const problem = useMemo(() => g.gen(makeRng(realSeed * 31 + level), level), [g, realSeed, level]);
  const caseKey = `${g.id}-${realSeed}-${level}`;
  const next = () => setSp({ seed: String(randomSeed()), level: String(level) });
  const onResult = (ok: boolean) => {
    if (answered === caseKey) return; // solo cuenta el primer intento
    setAnswered(caseKey);
    const s = ok ? streak + 1 : 0;
    setStreak(s);
    recordGen(g.id, ok, s);
  };
  const stats = useProgress().gens[g.id];
  return (
    <div className="page">
      <div className="crumb"><Link to="/gen">{t('generators')}</Link> · {t('exercise')} {g.ex.map((n, i) => <span key={n}>{i ? ', ' : ''}<Link to={`/ex/${n}`}>{n}</Link></span>)}</div>
      <h1>🎲 {tr(g.title)}</h1>
      <div className="muted"><Md t={g.desc} /></div>
      <div className="gen-bar card">
        <LevelPicker level={level} setLevel={(l) => setSp({ seed: String(randomSeed()), level: String(l) })} />
        <button className="btn primary" onClick={next}>↻ {t('newCase')}</button>
        <label className="small muted seed">
          {t('seed')}:{' '}
          <input type="number" value={realSeed} onChange={(e) => setSp({ seed: e.target.value, level: String(level) }, { replace: true })} />
        </label>
        <span className="stat">🔥 {t('streak')}: <b>{streak}</b></span>
        {stats && <span className="stat">{t('score')}: <b>{stats.ok}/{stats.tot}</b></span>}
      </div>
      <section className="part card" key={caseKey}>
        <div className="part-st big"><Md t={problem.statement} /></div>
        {problem.widget}
        <div className="try">
          <div className="sec-label">✍️ {t('tryIt')}</div>
          <AnswerBox fields={problem.fields} onResult={onResult} resetKey={caseKey} />
        </div>
        <div className="sol">
          <div className="sec-label">✅ {t('solution')}</div>
          <StepReveal steps={problem.steps} resetKey={caseKey} />
        </div>
      </section>
      <div className="pager"><span /><button className="btn primary" onClick={next}>{t('newCase')} →</button></div>
    </div>
  );
}
