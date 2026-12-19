import { interpolate, spring } from 'remotion';

export const PAL = {
  bg:       '#0b0d11',
  chrome:   '#101318',
  surface:  '#141820',
  elev:     '#1b212d',
  inset:    '#0d1016',
  line:     '#262e3d',
  lineHi:   '#3b465c',

  ink:      '#f2f4f8',
  ink2:     '#a5b0c4',
  ink3:     '#6a768d',

  s:        '#5ca8ff',
  sBg:      'rgba(92, 168, 255, 0.13)',
  sBd:      'rgba(92, 168, 255, 0.45)',

  p:        '#e8ab42',
  pBg:      'rgba(232, 171, 66, 0.13)',
  pBd:      'rgba(232, 171, 66, 0.45)',

  dp:       '#2dd4bf',
  dpBg:     'rgba(45, 212, 191, 0.13)',
  dpBd:     'rgba(45, 212, 191, 0.46)',

  star:     '#b48cff',
  starBg:   'rgba(180, 140, 255, 0.14)',
  starBd:   'rgba(180, 140, 255, 0.48)',

  dot:      '#f0875b',
  dotBg:    'rgba(240, 135, 91, 0.14)',
  dotBd:    'rgba(240, 135, 91, 0.48)',

  ok:       '#42c987',
  okBg:     'rgba(66, 201, 135, 0.14)',
  okBd:     'rgba(66, 201, 135, 0.50)',

  bad:      '#f06c7a',
  badBg:    'rgba(240, 108, 122, 0.14)',
  badBd:    'rgba(240, 108, 122, 0.50)',

  nfa:      '#8392ff',
  nfaBg:    'rgba(131, 146, 255, 0.14)',
  nfaBd:    'rgba(131, 146, 255, 0.48)',
} as const;

export const FONT = {
  sans:  '"Segoe UI", Inter, system-ui, -apple-system, sans-serif',
  serif: 'Georgia, "Times New Roman", serif',
  mono:  'Consolas, "JetBrains Mono", ui-monospace, monospace',
} as const;

export type SemanticKey = 's' | 'p' | 'dp' | 'star' | 'dot' | 'ok' | 'bad' | 'nfa';

/** Wrap ONLY semantic identifiers/concepts in KaTeX \textcolor — NEVER operators or brackets */
export function tc(key: SemanticKey, tex: string): string {
  return `\\textcolor{${PAL[key]}}{${tex}}`;
}

export interface CueRecord {
  beat: string;
  caption: string;
  startSec: number;
  endSec: number;
  startFrame: number;
  endFrame: number;
}

export interface ChapterRecord {
  num: string;
  id: string;
  eyebrow: string;
  title: string;
  audioFile: string;
  globalStartFrame: number;
  durationFrames: number;
  startSec: number;
  durationSec: number;
  cues: CueRecord[];
}

export function getBeat(cues: CueRecord[], beat: string): CueRecord {
  return cues.find((c) => c.beat === beat) ?? cues[0];
}

export function beatSpring(frame: number, startFrame: number, fps = 20, damping = 14): number {
  if (frame < startFrame) return 0;
  return spring({ frame: frame - startFrame, fps, config: { damping, stiffness: 120, mass: 0.7 } });
}

export function beatProgress(frame: number, cue: CueRecord): number {
  return interpolate(frame, [cue.startFrame, cue.endFrame], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
}

export function isBeatActive(frame: number, cue: CueRecord): boolean {
  return frame >= cue.startFrame && frame <= cue.endFrame + 8;
}

export function isBeatReached(frame: number, cue: CueRecord): boolean {
  return frame >= cue.startFrame;
}

export function fmtTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}
