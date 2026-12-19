// Cinematic Motion Palette & Strict Semantic Color Grammar
// Rule: NEVER highlight operators (=, +, -, land, lor, etc.), brackets ([ ] ( ) { }), or plain numbers (0, 1, 2).
// Every variable, array, index, and register carries ONE unmistakable semantic color across the entire video.

export const C = {
  // Deep cinema canvas (zero dashboard card walls)
  bg: '#090C12',
  bgSoft: '#0E131E',
  surface: '#131A29',
  surfaceHi: '#1B2438',
  border: 'rgba(148, 163, 184, 0.18)',
  borderHi: 'rgba(148, 163, 184, 0.34)',

  // Neutral typography & ALL operators / brackets / literal numbers
  ink: '#EEF3FA',
  neutral: '#D6DEE9', // exact color for operators, brackets, delimiters, plain digits
  muted: '#8B98AD',
  dim: '#556175',

  // Distinct Semantic Variable / Array / Index Colors
  s: '#60A5FA',        // Sky Blue: string s, length m
  i: '#38BDF8',        // Electric Cyan: row index i (distinct from s!)
  p: '#F59E0B',        // Warm Amber: pattern p, length n, token count k
  j: '#FB923C',        // Tangerine Orange: col index j (distinct from p!)
  dp: '#2DD4BF',       // Teal: dp array / table
  memo: '#C084FC',     // Soft Violet: memo cache & dfs() function
  star: '#A78BFA',     // Indigo-Violet: Kleene '*', NFA states q_0..q_k, curr, next
  prevDiag: '#F472B6', // Rose Pink: 1D prevDiag scalar register
  temp: '#34D399',     // Mint: 1D temp scalar register
  ok: '#4ADE80',       // Emerald: match, first, TRUE, winning path
  bad: '#F87171',      // Coral Red: FALSE, mismatch, conflict, exponential blowup
} as const;

export const FONT = {
  sans: '"Inter", "Segoe UI", system-ui, -apple-system, sans-serif',
  mono: '"JetBrains Mono", "Cascadia Code", "Consolas", monospace',
} as const;

// Smooth easing helpers for fluid Remotion choreography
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
