import { useRef } from 'react';
import { Tex } from './Tex';
import { intervalsPreviewTex, splitTop } from './parse/intervals';
import { toTex } from './parse/expr';
import { EMPTY_RE } from './parse/numbers';
import { DNE_RE, stripLimitLhs } from './parse/limit';
import { useT } from '../i18n/lang';

export type InputMode = 'interval' | 'expr' | 'number' | 'list' | 'point' | 'limit';

const KEYS: Record<InputMode, [string, string][]> = {
  interval: [['(', '('], ['[', '['], [')', ')'], [']', ']'], [',', ', '], ['∪', ' U '], ['∞', 'inf'], ['−∞', '-inf'], ['√', 'sqrt('], ['/', '/'], ['ℝ', 'R'], ['∅', '∅']],
  expr: [['x', 'x'], ['x²', 'x^2'], ['^', '^'], ['√', 'sqrt('], ['∛', 'cbrt('], ['|·|', '|'], ['π', 'pi'], ['e', 'e'], ['ln', 'ln('], ['(', '('], [')', ')'], ['/', '/']],
  number: [['√', 'sqrt('], ['π', 'pi'], ['e', 'e'], ['ln', 'ln('], ['log_b', 'log(,b)'], ['^', '^'], ['(', '('], [')', ')'], ['/', '/']],
  list: [['√', 'sqrt('], ['π', 'pi'], ['ln', 'ln('], ['log_b', 'log(,b)'], ['^', '^'], ['(', '('], [')', ')'], ['/', '/'], [',', ', '], ['∅', '∅']],
  limit: [['+∞', 'inf'], ['−∞', '-inf'], ['∄', '∄'], ['√', 'sqrt('], ['π', 'pi'], ['e', 'e'], ['ln', 'ln('], ['^', '^'], ['(', '('], [')', ')'], ['/', '/']],
  point: [['(', '('], [')', ')'], [',', ', '], ['√', 'sqrt('], ['/', '/'], ['∅', '∅']],
};

export function previewTex(mode: InputMode, v: string): string | null {
  if (!v.trim()) return null;
  if (mode === 'interval') return intervalsPreviewTex(v);
  if (mode === 'limit') {
    const w = stripLimitLhs(v);
    return DNE_RE.test(w) ? '\\nexists' : toTex(w);
  }
  if (mode === 'list' || mode === 'point') {
    if (EMPTY_RE.test(v)) return '\\varnothing';
    const inner = mode === 'point' ? v.trim().replace(/^\((.*)\)$/, '$1') : v.replace(/^\{(.*)\}$/, '$1');
    const parts = splitTop(inner, ',;').map((p) => toTex(p.trim().replace(/^x\s*=\s*/i, '')));
    if (parts.some((p) => p === null)) return null;
    return mode === 'point' ? `\\left(${parts.join(',\\ ')}\\right)` : parts.join(',\\quad ');
  }
  return toTex(v.replace(/^\s*(y|f\s*\(\s*x\s*\)|f\^?-1\s*\(\s*x\s*\))\s*=\s*/i, ''));
}

export function MathInput({
  value, onChange, mode, onEnter, prefixTex, placeholder,
}: {
  value: string; onChange: (v: string) => void; mode: InputMode; onEnter?: () => void; prefixTex?: string; placeholder?: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const { t } = useT();
  const insert = (s: string) => {
    const el = ref.current;
    if (!el) return onChange(value + s);
    const a = el.selectionStart ?? value.length, b = el.selectionEnd ?? value.length;
    let ins = s, caret = s.length;
    if (s === 'log(,b)') { ins = 'log(, )'; caret = 4; }
    const nv = value.slice(0, a) + ins + value.slice(b);
    onChange(nv);
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(a + caret, a + caret); });
  };
  const tex = previewTex(mode, value);
  return (
    <div className="mathinput">
      <div className="mi-row">
        {prefixTex && <span className="mi-prefix"><Tex tex={prefixTex} /></span>}
        <input
          ref={ref}
          className="mi-input"
          value={value}
          spellCheck={false}
          autoComplete="off"
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') onEnter?.(); }}
        />
      </div>
      <div className="mi-keys">
        {KEYS[mode].map(([label, ins]) => (
          <button key={label} type="button" className="key" onMouseDown={(e) => e.preventDefault()} onClick={() => insert(ins)} title={ins}>
            {label}
          </button>
        ))}
        <button type="button" className="key ghost" onClick={() => onChange('')} title="clear">⌫</button>
      </div>
      <div className={'mi-preview' + (value.trim() && !tex ? ' bad' : '')}>
        <span className="muted small">{t('preview')}: </span>
        {tex ? <Tex tex={(prefixTex ? prefixTex + ' ' : '') + tex} /> : value.trim() ? <span className="small">?</span> : null}
      </div>
    </div>
  );
}
