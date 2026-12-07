import { useEffect, useState } from 'react';
import { NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { useLang, useT } from './i18n/lang';
import Home from './pages/Home';
import ExercisePage from './pages/Exercise';
import GeneratorPage, { GeneratorIndex } from './pages/Generator';
import Practice from './pages/Practice';

export default function App() {
  const { t } = useT();
  const { lang, setLang } = useLang();
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  const [present, setPresent] = useState(false);
  const loc = useLocation();
  useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem('theme', theme); }, [theme]);
  useEffect(() => { document.body.classList.toggle('present', present); }, [present]);
  useEffect(() => { window.scrollTo(0, 0); }, [loc.pathname]);
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') return;
      if (e.key === 'p' && !e.ctrlKey && !e.metaKey) setPresent((x) => !x);
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);
  return (
    <div className="app">
      <header className="topbar">
        <NavLink to="/" className="brand">
          <span className="brand-mark">∫</span>
          <span>
            <span className="brand-title">{t('appTitle')}</span>
            <span className="brand-sub">{t('appSubtitle')}</span>
          </span>
        </NavLink>
        <nav className="nav">
          <NavLink to="/" end>{t('navHome')}</NavLink>
          <NavLink to="/ex/1" className={() => (loc.pathname.startsWith('/ex') ? 'active' : '')}>{t('navExercises')}</NavLink>
          <NavLink to="/gen">{t('navGenerator')}</NavLink>
          <NavLink to="/practica">{t('navPractice')}</NavLink>
        </nav>
        <div className="tools">
          <div className="seg" role="group" aria-label="language">
            <button className={lang === 'ca' ? 'on' : ''} onClick={() => setLang('ca')}>CA</button>
            <button className={lang === 'es' ? 'on' : ''} onClick={() => setLang('es')}>ES</button>
          </div>
          <button className="icon" title={t('theme')} onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? '☀' : '☾'}</button>
          <button className={'icon' + (present ? ' on' : '')} title={t('presentation') + ' (P)'} onClick={() => setPresent(!present)}>⛶</button>
        </div>
      </header>
      <main className="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/ex/:n" element={<ExercisePage />} />
          <Route path="/gen" element={<GeneratorIndex />} />
          <Route path="/gen/:id" element={<GeneratorPage />} />
          <Route path="/practica" element={<Practice />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
    </div>
  );
}
