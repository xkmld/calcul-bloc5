import katex from 'katex';
import { isValidElement, useMemo, type ReactNode } from 'react';
import { useT, type Tx } from '../i18n/lang';

export function Tex({ tex, block = false }: { tex: string; block?: boolean }) {
  const html = useMemo(
    () => katex.renderToString(tex, { throwOnError: false, displayMode: block, strict: false, trust: false }),
    [tex, block],
  );
  return block ? <div className="tex-block" dangerouslySetInnerHTML={{ __html: html }} />
    : <span className="tex" dangerouslySetInnerHTML={{ __html: html }} />;
}

const SPLIT = /(\$\$[\s\S]+?\$\$|\$[^$]+?\$)/g;

/**
 * Trozos de un párrafo -> nodos. `**` activa/desactiva la negrita y puede envolver fórmulas
 * (p. ej. `**En $x = 1$:**`), porque el estado se arrastra entre texto y LaTeX.
 */
function renderParts(parts: string[], key: string, bold: { on: boolean }): ReactNode[] {
  const out: ReactNode[] = [];
  const wrap = (n: ReactNode, k: string) => (bold.on ? <strong key={k}>{n}</strong> : <span key={k}>{n}</span>);
  parts.forEach((p, i) => {
    if (p.startsWith('$$')) { out.push(<Tex key={`${key}${i}`} tex={p.slice(2, -2)} block />); return; }
    if (p.startsWith('$')) { out.push(wrap(<Tex tex={p.slice(1, -1)} />, `${key}${i}`)); return; }
    p.split('\n').forEach((line, li) => {
      if (li) out.push(<br key={`${key}${i}br${li}`} />);
      line.split('**').forEach((seg, si) => {
        if (si) bold.on = !bold.on;
        if (seg) out.push(wrap(seg, `${key}${i}-${li}-${si}`));
      });
    });
  });
  return out;
}

/** Texto con LaTeX entre $...$ (inline) y $$...$$ (bloque). Párrafos con línea en blanco. */
export function MdText({ text }: { text: string }) {
  const paras = text.split(/\n\s*\n/);
  if (paras.length === 1 && !text.includes('$$') && !text.includes('\n')) {
    return <span className="md-inline">{renderParts(text.split(SPLIT).filter((p) => p !== ''), 'i', { on: false })}</span>;
  }
  return (
    <>
      {paras.map((para, pi) => {
        const parts = para.split(SPLIT).filter((p) => p !== '');
        const hasBlockOnly = parts.length === 1 && parts[0].startsWith('$$');
        return <div key={pi} className={hasBlockOnly ? '' : 'md-p'}>{renderParts(parts, `p${pi}-`, { on: false })}</div>;
      })}
    </>
  );
}

export const isTx = (x: unknown): x is Tx =>
  !!x && typeof x === 'object' && !isValidElement(x) && 'es' in (x as any) && 'ca' in (x as any);

/** Renderiza Tx (bilingüe con LaTeX), string o un nodo React */
export function Md({ t }: { t: Tx | string | ReactNode }) {
  const { tr } = useT();
  if (typeof t === 'string') return <MdText text={t} />;
  if (isTx(t)) return <MdText text={tr(t)} />;
  return <>{t}</>;
}
