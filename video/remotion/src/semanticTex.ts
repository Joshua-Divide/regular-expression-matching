import { C } from './theme';

/**
 * Strict Semantic LaTeX Builder:
 * - Colors ONLY semantic identifiers (arrays, strings, patterns, indices, functions, registers, predicates).
 * - NEVER colors operators (=, +, -, \lor, \land, \iff, \implies, \in, \leftarrow),
 *   brackets/delimiters ([ ] ( ) \{ \} ,), or plain literal numbers (0, 1, 2).
 * All uncolored symbols inherit neutral off-white C.neutral (#D6DEE9) from KaTeX wrapper.
 */
const col = (hex: string, tex: string) => `{\\color{${hex}}{${tex}}}`;

export const T = {
  // Core semantic symbols
  s: (txt = 's') => col(C.s, txt),
  m: (txt = 'm') => col(C.s, txt),
  i: (txt = 'i') => col(C.i, txt),
  p: (txt = 'p') => col(C.p, txt),
  n: (txt = 'n') => col(C.p, txt),
  k: (txt = 'k') => col(C.p, txt),
  j: (txt = 'j') => col(C.j, txt),
  dp: (txt = 'dp') => col(C.dp, txt),
  memo: (txt = 'memo') => col(C.memo, txt),
  dfs: (txt = 'dfs') => col(C.memo, txt),
  fn: (txt: string) => col(C.memo, txt),
  star: (txt = '*') => col(C.star, txt),
  q: (sub?: string) => (sub !== undefined ? `${col(C.star, 'q')}_{${sub}}` : col(C.star, 'q')),
  curr: (sub?: string) => (sub !== undefined ? `${col(C.star, 'curr')}_{${sub}}` : col(C.star, 'curr')),
  next: () => col(C.star, 'next'),
  prevDiag: () => col(C.prevDiag, 'prevDiag'),
  temp: () => col(C.temp, 'temp'),
  match: (txt = 'match') => col(C.ok, txt),
  first: () => col(C.ok, 'first'),
  ok: (txt = '\\text{TRUE}') => col(C.ok, txt),
  bad: (txt = '\\text{FALSE}') => col(C.bad, txt),
  dim: (txt: string) => col(C.muted, txt),

  // Composite accessors keeping ALL brackets, commas, and arithmetic operators strictly NEUTRAL
  sAt: (idx: string) => `${col(C.s, 's')}[${idx}]`,
  pAt: (idx: string) => `${col(C.p, 'p')}[${idx}]`,
  dp2: (iExpr: string, jExpr: string) => `${col(C.dp, 'dp')}[${iExpr}][${jExpr}]`,
  dp1: (jExpr: string) => `${col(C.dp, 'dp')}[${jExpr}]`,
  memo2: (iExpr: string, jExpr: string) => `${col(C.memo, 'memo')}[${iExpr}][${jExpr}]`,
  dfsCall: (iExpr: string, jExpr: string) => `${col(C.memo, 'dfs')}(${iExpr},\\,${jExpr})`,
};
