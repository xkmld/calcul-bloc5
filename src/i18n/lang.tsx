import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { ui, type UiKey } from './ui';

export type Lang = 'es' | 'ca';
/** Texto bilingüe. Puede contener LaTeX entre $...$ o $$...$$ */
export type Tx = { es: string; ca: string };
export const tx = (es: string, ca: string): Tx => ({ es, ca });
/** Mismo texto en ambos idiomas (fórmulas) */
export const same = (s: string): Tx => ({ es: s, ca: s });

type Ctx = { lang: Lang; setLang: (l: Lang) => void };
const LangCtx = createContext<Ctx>({ lang: 'ca', setLang: () => {} });

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem('lang') as Lang) || 'ca');
  useEffect(() => {
    localStorage.setItem('lang', lang);
    document.documentElement.lang = lang;
    document.title = ui.appTitle[lang];
  }, [lang]);
  return <LangCtx.Provider value={{ lang, setLang }}>{children}</LangCtx.Provider>;
}

export const useLang = () => useContext(LangCtx);

/** Devuelve tr(Tx|string) y t(clave de UI) */
export function useT() {
  const { lang } = useLang();
  const tr = (x: Tx | string) => (typeof x === 'string' ? x : x[lang]);
  const t = (k: UiKey) => ui[k][lang];
  return { lang, tr, t };
}
