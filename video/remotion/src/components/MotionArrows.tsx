import React from 'react';
import { C, FONT, clamp01 } from '../theme';

export interface Pt {
  x: number;
  y: number;
}

// Exact Bezier point & tangent angle evaluators (guarantees arrow tips ride smoothly at exact tangent!)
export function evalLine(p0: Pt, p1: Pt, t: number): { x: number; y: number; angle: number } {
  const c = clamp01(t);
  return {
    x: p0.x + (p1.x - p0.x) * c,
    y: p0.y + (p1.y - p0.y) * c,
    angle: (Math.atan2(p1.y - p0.y, p1.x - p0.x) * 180) / Math.PI,
  };
}

export function evalQuad(p0: Pt, p1: Pt, p2: Pt, t: number): { x: number; y: number; angle: number } {
  const c = clamp01(t);
  const u = 1 - c;
  const x = u * u * p0.x + 2 * u * c * p1.x + c * c * p2.x;
  const y = u * u * p0.y + 2 * u * c * p1.y + c * c * p2.y;
  const dx = 2 * u * (p1.x - p0.x) + 2 * c * (p2.x - p1.x);
  const dy = 2 * u * (p1.y - p0.y) + 2 * c * (p2.y - p1.y);
  return { x, y, angle: (Math.atan2(dy, dx) * 180) / Math.PI };
}

export function evalCubic(
  p0: Pt,
  p1: Pt,
  p2: Pt,
  p3: Pt,
  t: number
): { x: number; y: number; angle: number } {
  const c = clamp01(t);
  const u = 1 - c;
  const x =
    u * u * u * p0.x +
    3 * u * u * c * p1.x +
    3 * u * c * c * p2.x +
    c * c * c * p3.x;
  const y =
    u * u * u * p0.y +
    3 * u * u * c * p1.y +
    3 * u * c * c * p2.y +
    c * c * c * p3.y;
  const dx =
    3 * u * u * (p1.x - p0.x) +
    6 * u * c * (p2.x - p1.x) +
    3 * c * c * (p3.x - p2.x);
  const dy =
    3 * u * u * (p1.y - p0.y) +
    6 * u * c * (p2.y - p1.y) +
    3 * c * c * (p3.y - p2.y);
  return { x, y, angle: (Math.atan2(dy, dx) * 180) / Math.PI };
}

// Compute exact truncated cubic sub-curve from t=0..progress via De Casteljau's algorithm!
// Why De Casteljau? Because BOTH solid AND dashed curves grow cleanly from start -> tip with ZERO dash jitter!
export function trimCubic(p0: Pt, p1: Pt, p2: Pt, p3: Pt, t: number): string {
  const c = clamp01(t);
  if (c <= 0.001) return `M ${p0.x.toFixed(1)} ${p0.y.toFixed(1)}`;
  const lerpP = (a: Pt, b: Pt): Pt => ({ x: a.x + (b.x - a.x) * c, y: a.y + (b.y - a.y) * c });
  const q0 = lerpP(p0, p1);
  const q1 = lerpP(p1, p2);
  const q2 = lerpP(p2, p3);
  const r0 = lerpP(q0, q1);
  const r1 = lerpP(q1, q2);
  const s0 = lerpP(r0, r1);
  return `M ${p0.x.toFixed(1)} ${p0.y.toFixed(1)} C ${q0.x.toFixed(1)} ${q0.y.toFixed(1)}, ${r0.x.toFixed(1)} ${r0.y.toFixed(1)}, ${s0.x.toFixed(1)} ${s0.y.toFixed(1)}`;
}

export function trimQuad(p0: Pt, p1: Pt, p2: Pt, t: number): string {
  const c = clamp01(t);
  if (c <= 0.001) return `M ${p0.x.toFixed(1)} ${p0.y.toFixed(1)}`;
  const q0 = { x: p0.x + (p1.x - p0.x) * c, y: p0.y + (p1.y - p0.y) * c };
  const q1 = { x: p1.x + (p2.x - p1.x) * c, y: p1.y + (p2.y - p1.y) * c };
  const s0 = { x: q0.x + (q1.x - q0.x) * c, y: q0.y + (q1.y - q0.y) * c };
  return `M ${p0.x.toFixed(1)} ${p0.y.toFixed(1)} Q ${q0.x.toFixed(1)} ${q0.y.toFixed(1)} ${s0.x.toFixed(1)} ${s0.y.toFixed(1)}`;
}

const ArrowTip: React.FC<{
  x: number;
  y: number;
  angle: number;
  color: string;
  size?: number;
  opacity?: number;
}> = ({ x, y, angle, color, size = 10, opacity = 1 }) => (
  <polygon
    points={`0,0 ${-size},${-size * 0.56} ${-size * 0.72},0 ${-size},${size * 0.56}`}
    fill={color}
    opacity={opacity}
    transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${angle.toFixed(1)})`}
  />
);

export const EdgePill: React.FC<{
  x: number;
  y: number;
  text: string;
  color: string;
  opacity?: number;
  fontSize?: number;
}> = ({ x, y, text, color, opacity = 1, fontSize = 13.5 }) => {
  const padX = 9;
  const w = Math.max(36, text.length * (fontSize * 0.62) + padX * 2);
  const h = fontSize + 10;
  return (
    <g opacity={opacity}>
      <rect
        x={x - w / 2}
        y={y - h / 2}
        width={w}
        height={h}
        rx={6}
        fill={C.bg}
        stroke={color}
        strokeOpacity={0.55}
        strokeWidth={1.3}
      />
      <text
        x={x}
        y={y + fontSize * 0.36}
        textAnchor="middle"
        fontFamily={FONT.mono}
        fontSize={fontSize}
        fontWeight={700}
        fill={color}
      >
        {text}
      </text>
    </g>
  );
};

/**
 * Fluid Animated Cubic Bezier Arrow — draws cleanly from p0 to p3 using De Casteljau
 * with a razor-sharp arrowhead riding the live moving tip.
 */
export const CubicArrow: React.FC<{
  p0: Pt;
  p1: Pt;
  p2: Pt;
  p3: Pt;
  progress?: number;
  color: string;
  strokeWidth?: number;
  dashed?: boolean;
  opacity?: number;
  headSize?: number;
  label?: string;
  labelOffset?: Pt;
  labelFontSize?: number;
  glow?: boolean;
}> = ({
  p0,
  p1,
  p2,
  p3,
  progress = 1,
  color,
  strokeWidth = 2.6,
  dashed = false,
  opacity = 1,
  headSize = 11,
  label,
  labelOffset = { x: 0, y: 0 },
  labelFontSize = 13.5,
  glow = false,
}) => {
  const c = clamp01(progress);
  if (c <= 0.01 || opacity <= 0.01) return null;
  const d = trimCubic(p0, p1, p2, p3, c);
  const tip = evalCubic(p0, p1, p2, p3, c);
  const mid = evalCubic(p0, p1, p2, p3, 0.5);
  const labelOp = clamp01((c - 0.45) / 0.35) * opacity;

  return (
    <g opacity={opacity}>
      {glow && (
        <path
          d={d}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth + 5}
          strokeLinecap="round"
          opacity={0.22}
        />
      )}
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={dashed ? '7 5' : undefined}
      />
      <ArrowTip
        x={tip.x}
        y={tip.y}
        angle={tip.angle}
        color={color}
        size={headSize}
        opacity={clamp01(c * 4)}
      />
      {label && (
        <EdgePill
          x={mid.x + labelOffset.x}
          y={mid.y + labelOffset.y}
          text={label}
          color={color}
          opacity={labelOp}
          fontSize={labelFontSize}
        />
      )}
    </g>
  );
};

/**
 * Fluid Animated Quadratic Bezier Arrow (great for DP row-skip arches & curved arcs).
 */
export const QuadArrow: React.FC<{
  p0: Pt;
  p1: Pt;
  p2: Pt;
  progress?: number;
  color: string;
  strokeWidth?: number;
  dashed?: boolean;
  opacity?: number;
  headSize?: number;
  label?: string;
  labelOffset?: Pt;
  labelFontSize?: number;
  glow?: boolean;
}> = ({
  p0,
  p1,
  p2,
  progress = 1,
  color,
  strokeWidth = 2.6,
  dashed = false,
  opacity = 1,
  headSize = 11,
  label,
  labelOffset = { x: 0, y: 0 },
  labelFontSize = 13.5,
  glow = false,
}) => {
  const c = clamp01(progress);
  if (c <= 0.01 || opacity <= 0.01) return null;
  const d = trimQuad(p0, p1, p2, c);
  const tip = evalQuad(p0, p1, p2, c);
  const mid = evalQuad(p0, p1, p2, 0.5);
  const labelOp = clamp01((c - 0.45) / 0.35) * opacity;

  return (
    <g opacity={opacity}>
      {glow && (
        <path
          d={d}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth + 5}
          strokeLinecap="round"
          opacity={0.22}
        />
      )}
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={dashed ? '7 5' : undefined}
      />
      <ArrowTip
        x={tip.x}
        y={tip.y}
        angle={tip.angle}
        color={color}
        size={headSize}
        opacity={clamp01(c * 4)}
      />
      {label && (
        <EdgePill
          x={mid.x + labelOffset.x}
          y={mid.y + labelOffset.y}
          text={label}
          color={color}
          opacity={labelOp}
          fontSize={labelFontSize}
        />
      )}
    </g>
  );
};

/**
 * Fluid Animated Straight Arrow with exact border-clipped tip.
 */
export const StraightArrow: React.FC<{
  p0: Pt;
  p1: Pt;
  progress?: number;
  color: string;
  strokeWidth?: number;
  dashed?: boolean;
  opacity?: number;
  headSize?: number;
  label?: string;
  labelOffset?: Pt;
  labelFontSize?: number;
  glow?: boolean;
}> = ({
  p0,
  p1,
  progress = 1,
  color,
  strokeWidth = 2.6,
  dashed = false,
  opacity = 1,
  headSize = 11,
  label,
  labelOffset = { x: 0, y: 0 },
  labelFontSize = 13.5,
  glow = false,
}) => {
  const c = clamp01(progress);
  if (c <= 0.01 || opacity <= 0.01) return null;
  const tip = evalLine(p0, p1, c);
  const mid = evalLine(p0, p1, 0.5);
  const labelOp = clamp01((c - 0.45) / 0.35) * opacity;

  return (
    <g opacity={opacity}>
      {glow && (
        <line
          x1={p0.x}
          y1={p0.y}
          x2={tip.x}
          y2={tip.y}
          stroke={color}
          strokeWidth={strokeWidth + 5}
          strokeLinecap="round"
          opacity={0.22}
        />
      )}
      <line
        x1={p0.x}
        y1={p0.y}
        x2={tip.x}
        y2={tip.y}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={dashed ? '7 5' : undefined}
      />
      <ArrowTip
        x={tip.x}
        y={tip.y}
        angle={tip.angle}
        color={color}
        size={headSize}
        opacity={clamp01(c * 4)}
      />
      {label && (
        <EdgePill
          x={mid.x + labelOffset.x}
          y={mid.y + labelOffset.y}
          text={label}
          color={color}
          opacity={labelOp}
          fontSize={labelFontSize}
        />
      )}
    </g>
  );
};
