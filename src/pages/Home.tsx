import { Link } from 'react-router-dom';
import { useT } from '../i18n/lang';
import { BLOCKS } from '../content/types';
import { EXERCISES } from '../content/exercises';
import { GENERATORS } from '../content/generators';
import { Md } from '../core/Tex';
import { resetProgress, useProgress } from '../core/progress';

export default function Home() {
  const { t, tr, lang } = useT();
  const prog = useProgress();
  const totalParts = EXERCISES.reduce((s, e) => s + e.parts.filter((p) => p.fields).length, 0);
  const doneParts = Object.keys(prog.parts).length;
  return (
    <div className="page">
      <section className="hero">
        <h1>{t('appTitle')}</h1>
        <p className="lead">{t('homeIntro')}</p>
        <div className="hero-cards">
          <Link to="/ex/1" className="hcard"><b>📘 {t('navExercises')}</b><span>{lang === 'es' ? `${EXERCISES.length} ejercicios resueltos paso a paso` : `${EXERCISES.length} exercicis resolts pas a pas`}</span></Link>
          <Link to="/gen" className="hcard"><b>🎲 {t('navGenerator')}</b><span>{lang === 'es' ? `${GENERATORS.length} tipos de ejercicio infinitos` : `${GENERATORS.length} tipus d’exercici infinits`}</span></Link>
          <Link to="/practica" className="hcard"><b>🏁 {t('navPractice')}</b><span>{lang === 'es' ? 'Mezcla aleatoria con nota final' : 'Barreja aleatòria amb nota final'}</span></Link>
        </div>
        <div className="progressbar" title={t('progress')}>
          <div style={{ width: `${(100 * doneParts) / totalParts}%` }} />
          <span>{t('progress')}: {doneParts}/{totalParts} {t('allDone')}</span>
        </div>
      </section>
      {BLOCKS.map((b) => (
        <section key={b.id} className="block">
          <h2><span className="block-n">{b.id}</span> {tr(b.title)}</h2>
          <div className="muted"><Md t={b.desc} /></div>
          <div className="ex-grid">
            {EXERCISES.filter((e) => e.block === b.id).map((e) => {
              const parts = e.parts.filter((p) => p.fields);
              const done = parts.filter((p) => prog.parts[`${e.n}${p.id}`]).length;
              return (
                <Link to={`/ex/${e.n}`} key={e.n} className={'ex-card' + (parts.length && done === parts.length ? ' done' : '')}>
                  <span className="ex-n">{e.n}</span>
                  <span className="ex-t"><Md t={e.title} /></span>
                  {parts.length > 0 && <span className="ex-p">{done}/{parts.length}</span>}
                </Link>
              );
            })}
          </div>
          <div className="chips">
            {GENERATORS.filter((g) => g.block === b.id).map((g) => (
              <Link key={g.id} to={`/gen/${g.id}`} className="chip">🎲 {tr(g.title)}</Link>
            ))}
          </div>
        </section>
      ))}
      <p className="center"><button className="btn ghost small" onClick={() => { if (confirm(t('resetProgress') + '?')) resetProgress(); }}>{t('resetProgress')}</button></p>
    </div>
  );
}
