import React from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { PAL } from '../theme';

interface KaTeXProps {
  tex: string;
  display?: boolean;
  fontSize?: number;
  color?: string;
  style?: React.CSSProperties;
}

export const KaTeX: React.FC<KaTeXProps> = ({
  tex,
  display = true,
  fontSize = 24,
  color = PAL.ink,
  style,
}) => {
  const html = React.useMemo(() => {
    try {
      return katex.renderToString(tex, {
        displayMode: display,
        throwOnError: false,
        strict: false,
      });
    } catch {
      return tex;
    }
  }, [tex, display]);

  return (
    <div
      style={{
        fontSize,
        color,
        lineHeight: 1.35,
        display: display ? 'block' : 'inline-block',
        ...style,
      }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};
