import React, { useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { C, FONT } from '../theme';

interface KaTeXProps {
  tex: string;
  size?: number;
  display?: boolean;
  style?: React.CSSProperties;
}

export const KaTeX: React.FC<KaTeXProps> = ({
  tex,
  size = 38,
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
        lineHeight: 1.28,
        display: display ? 'inline-block' : 'inline',
        ...style,
      }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

const KEY_META: Record<string, { label: string; color: string; hint: string }> = {
  s: { label: 's', color: C.s, hint: 'string' },
  i: { label: 'i', color: C.i, hint: 'row index' },
  p: { label: 'p', color: C.p, hint: 'pattern' },
  j: { label: 'j', color: C.j, hint: 'col index' },
  dp: { label: 'dp', color: C.dp, hint: 'DP array' },
  memo: { label: 'memo', color: C.memo, hint: 'cache' },
  dfs: { label: 'dfs', color: C.memo, hint: 'recursion' },
  star: { label: 'x*', color: C.star, hint: 'Kleene star' },
  prevDiag: { label: 'prevDiag', color: C.prevDiag, hint: 'diagonal' },
  temp: { label: 'temp', color: C.temp, hint: 'snapshot' },
  match: { label: 'match', color: C.ok, hint: 'char match' },
};

// Readable, airy inline semantic legend (clean ivory labels + subtle colored dots — zero box clutter)
export const SemanticKey: React.FC<{
  keys: Array<keyof typeof KEY_META>;
  size?: number;
  opacity?: number;
}> = ({ keys, size = 20, opacity = 1 }) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 24,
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
            gap: 9,
            fontSize: size,
          }}
        >
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: 99,
              background: m.color,
            }}
          />
          <span style={{ color: m.color, fontFamily: FONT.mono, fontWeight: 700 }}>{m.label}</span>
          <span style={{ color: C.muted, fontFamily: FONT.sans, fontSize: size * 0.88, fontWeight: 500 }}>
            {m.hint}
          </span>
        </div>
      );
    })}
  </div>
);
