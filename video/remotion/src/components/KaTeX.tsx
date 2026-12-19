import React, { useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { C } from '../theme';

interface KaTeXProps {
  tex: string;
  size?: number;
  display?: boolean;
  style?: React.CSSProperties;
}

export const KaTeX: React.FC<KaTeXProps> = ({
  tex,
  size = 32,
  display = true,
  style,
}) => {
  const html = useMemo(() => {
    return katex.renderToString(tex, {
      displayMode: display,
      throwOnError: false,
      strict: false,
      trust: true,
    });
  }, [tex, display]);

  return (
    <span
      style={{
        fontSize: size,
        color: C.neutral,
        lineHeight: 1.25,
        display: display ? 'inline-block' : 'inline',
        ...style,
      }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

// Subtle inline semantic variable legend (shows ONLY colored variable tokens, zero chrome)
const KEY_META: Record<string, { label: string; color: string; hint: string }> = {
  s: { label: 's', color: C.s, hint: 'string' },
  i: { label: 'i', color: C.i, hint: 'row idx' },
  p: { label: 'p', color: C.p, hint: 'pattern' },
  j: { label: 'j', color: C.j, hint: 'col idx' },
  dp: { label: 'dp', color: C.dp, hint: 'DP table' },
  memo: { label: 'memo', color: C.memo, hint: 'cache' },
  dfs: { label: 'dfs', color: C.memo, hint: 'recursion' },
  star: { label: 'x*', color: C.star, hint: 'Kleene atom' },
  prevDiag: { label: 'prevDiag', color: C.prevDiag, hint: 'diag reg' },
  temp: { label: 'temp', color: C.temp, hint: 'snap reg' },
  match: { label: 'match', color: C.ok, hint: 'char eq' },
};

export const SemanticKey: React.FC<{
  keys: Array<keyof typeof KEY_META>;
  opacity?: number;
}> = ({ keys, opacity = 1 }) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: 14,
      flexWrap: 'wrap',
      opacity,
    }}
  >
    {keys.map((k) => {
      const m = KEY_META[k];
      if (!m) return null;
      return (
        <div
          key={k}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 7,
            fontSize: 15,
            fontFamily: '"JetBrains Mono", monospace',
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: 99,
              background: m.color,
              boxShadow: `0 0 8px ${m.color}88`,
            }}
          />
          <span style={{ color: m.color, fontWeight: 700 }}>{m.label}</span>
          <span style={{ color: C.muted, fontSize: 13.5, fontFamily: '"Inter", sans-serif' }}>
            {m.hint}
          </span>
        </div>
      );
    })}
  </div>
);
