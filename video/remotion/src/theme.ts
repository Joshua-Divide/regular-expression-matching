// Warm Slate Atelier Palette & Editorial Contrast System
// 1. Inside text of boxes/tiles is ALWAYS crisp Chalk Ivory (#F4F1EA) on neutral slate (#1B1D26)
//    — NEVER muddy same-color text on same-color tinted box!
// 2. Operators (=, +, -, land, lor, etc.), brackets ([ ] ( ) { }), and literal digits (0, 1, 2)
//    stay strictly neutral Chalk Ivory (#F4F1EA) — NEVER highlighted.
// 3. Semantic variable roles use a refined, harmonious, non-neon studio palette.

export const C = {
  // Warm studio obsidian canvas & neutral elevated surfaces
  bg: '#111217',
  bgCenter: '#171922',
  surface: '#1B1D26',
  surfaceHi: '#242733',
  pillBg: '#15171F',
  border: '#2E3240',
  borderHi: '#454B5F',

  // Primary chalk ivory text & neutral math ink
  ivory: '#F4F1EA',
  neutral: '#E8E4DC', // operators, brackets, delimiters, plain digits
  muted: '#A6A299',
  dim: '#636675',

  // Harmonious, refined, non-neon semantic variable accents
  s: '#76A9E0',        // Slate Cerulean: string s, length m
  i: '#9AD4DF',        // Glacier Sky: row index i (distinct from s)
  p: '#E3B45A',        // Warm Honey Gold: pattern p, length n, token count k
  j: '#E08C60',        // Warm Apricot: col index j (distinct from p)
  dp: '#66C2A5',       // Verdigris Sage: dp array / table
  memo: '#B69CE8',     // Soft Wisteria: memo cache & dfs()
  star: '#8E9FE8',     // Periwinkle Iris: Kleene '*', NFA states q_0..q_k, curr, next
  prevDiag: '#E08CA3', // Dusty Rose: 1D prevDiag scalar register
  temp: '#78CEB0',     // Seafoam Mint: 1D temp scalar register
  ok: '#6EC890',       // Sage Emerald: match, first, TRUE, winning path
  bad: '#DF6E70',      // Terracotta Crimson: FALSE, mismatch, conflict
} as const;

export const FONT = {
  serif: '"Newsreader", Georgia, serif',
  sans: '"Plus Jakarta Sans", system-ui, -apple-system, sans-serif',
  mono: '"JetBrains Mono", Consolas, monospace',
} as const;

export const easeOutCubic = (t: number): number => {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
};

export const easeInOutCubic = (t: number): number => {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
};

export const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

export const prog = (frame: number, start: number, dur: number): number =>
  clamp01((frame - start) / Math.max(1, dur));

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
