import React from 'react';
import { C, FONT, clamp01, easeOutCubic, lerp } from '../theme';
import { CubicArrow } from './MotionArrows';

export interface TreeNodeSpec {
  id: string;
  i: number;
  j: number;
  depth: number;
  x: number;
  y: number;
  parentId?: string;
  branch?: 'skip' | 'eat';
  branchLabel?: string;
  labelOffset?: { x: number; y: number };
  status?: 'normal' | 'duplicate' | 'cached' | 'ok' | 'pruned';
  ret?: 'T' | 'F' | '★';
  appearAt: number;
  collapseToId?: string;
}

interface TreeVizProps {
  nodes: TreeNodeSpec[];
  frame: number;
  nodeW?: number;
  nodeH?: number;
  fontSize?: number;
  collapseProgress?: number;
  highlightDuplicates?: number;
}

/**
 * Editorial Full-Scale Hierarchical Recursion Tree:
 * - Clean neutral slate node fill (#1B1D26) + crisp semantic ring (NEVER same-color box + text!)
 * - Strict semantic index coloring: '(' ',' ')' Chalk Ivory, i = Glacier Sky, j = Warm Apricot
 * - Distanced, larger cubic Bezier arrows (8px border clearance, 13.5px arrowheads, 18px labels!)
 */
export const TreeViz: React.FC<TreeVizProps> = ({
  nodes,
  frame,
  nodeW = 148,
  nodeH = 58,
  fontSize = 23,
  collapseProgress = 0,
  highlightDuplicates = 0,
}) => {
  const byId = new Map<string, TreeNodeSpec>();
  nodes.forEach((n) => byId.set(n.id, n));

  const getPos = (nd: TreeNodeSpec): { x: number; y: number; scale: number; op: number } => {
    const enter = easeOutCubic(clamp01((frame - nd.appearAt) / 14));
    let x = nd.x;
    let y = nd.y;
    let scale = 0.8 + 0.2 * enter;
    let op = enter;

    if (nd.collapseToId && collapseProgress > 0) {
      const target = byId.get(nd.collapseToId);
      if (target) {
        const c = easeOutCubic(collapseProgress);
        x = lerp(nd.x, target.x, c);
        y = lerp(nd.y, target.y, c);
        scale *= lerp(1, 0.24, c);
        op *= lerp(1, 0, clamp01(c * 1.15));
      }
    }
    return { x, y, scale, op };
  };

  return (
    <g>
      {nodes.map((nd) => {
        if (!nd.parentId) return null;
        const parent = byId.get(nd.parentId);
        if (!parent) return null;
        const pPos = getPos(parent);
        const cPos = getPos(nd);
        const edgeProg = easeOutCubic(clamp01((frame - (nd.appearAt - 10)) / 18));
        if (edgeProg <= 0.01 || Math.min(pPos.op, cPos.op) <= 0.01) return null;

        // Generous 8px exit clearance and 10px target arrow clearance!
        const sy = pPos.y + (nodeH / 2) * pPos.scale + 7;
        const ey = cPos.y - (nodeH / 2) * cPos.scale - 9;
        const dy = Math.max(36, ey - sy);

        const isDupEdge = nd.status === 'duplicate' && highlightDuplicates > 0.2;
        const isPrunedEdge = Boolean(nd.collapseToId);
        const stroke =
          nd.status === 'cached'
            ? C.memo
            : isDupEdge
            ? C.bad
            : nd.branch === 'skip'
            ? C.star
            : C.p;

        const defaultOffset =
          nd.labelOffset ??
          (nd.branch === 'skip' ? { x: -34, y: -4 } : { x: 34, y: -4 });

        return (
          <CubicArrow
            key={`edge-${parent.id}-${nd.id}`}
            p0={{ x: pPos.x, y: sy }}
            p1={{ x: pPos.x, y: sy + dy * 0.46 }}
            p2={{ x: cPos.x, y: ey - dy * 0.46 }}
            p3={{ x: cPos.x, y: ey }}
            progress={edgeProg}
            color={stroke}
            strokeWidth={isDupEdge ? 3.8 : 3.2}
            dashed={nd.status === 'cached' || isPrunedEdge}
            opacity={Math.min(pPos.op, cPos.op) * (isPrunedEdge ? 0.78 : 0.94)}
            headSize={13}
            label={nd.branchLabel}
            labelOffset={defaultOffset}
            labelFontSize={16.5}
            glow={isDupEdge || nd.status === 'cached'}
          />
        );
      })}

      {nodes.map((nd) => {
        const pos = getPos(nd);
        if (pos.op <= 0.01) return null;

        const isDup = nd.status === 'duplicate' && highlightDuplicates > 0.1;
        const isCached = nd.status === 'cached';
        const isOk = nd.status === 'ok';

        const accent = isCached
          ? C.memo
          : isDup
          ? C.bad
          : isOk
          ? C.ok
          : C.borderHi;

        const w = nodeW;
        const h = nodeH;

        return (
          <g
            key={nd.id}
            transform={`translate(${pos.x.toFixed(1)}, ${pos.y.toFixed(1)}) scale(${pos.scale.toFixed(3)})`}
            opacity={pos.op}
          >
            {(isDup || isCached) && (
              <rect
                x={-w / 2 - 6}
                y={-h / 2 - 6}
                width={w + 12}
                height={h + 12}
                rx={16}
                fill="none"
                stroke={accent}
                strokeWidth={2}
                opacity={isCached ? 0.55 : 0.48 * highlightDuplicates}
              />
            )}
            {/* Clean neutral slate card — bright chalk/semantic text ALWAYS pops with high contrast! */}
            <rect
              x={-w / 2}
              y={-h / 2}
              width={w}
              height={h}
              rx={12}
              fill={isCached || isDup || isOk ? C.surfaceHi : C.surface}
              stroke={accent}
              strokeWidth={isCached || isDup || isOk ? 2.8 : 1.8}
              strokeDasharray={isCached ? '7 4' : undefined}
            />
            <text
              x={0}
              y={fontSize * 0.34}
              textAnchor="middle"
              fontFamily={FONT.mono}
              fontSize={fontSize}
              fontWeight={700}
            >
              <tspan fill={C.neutral}>(</tspan>
              <tspan fill={C.i}>{nd.i}</tspan>
              <tspan fill={C.neutral}>, </tspan>
              <tspan fill={C.j}>{nd.j}</tspan>
              <tspan fill={C.neutral}>)</tspan>
              {nd.ret && (
                <tspan fill={nd.ret === '★' ? C.memo : nd.ret === 'T' ? C.ok : C.bad}>
                  {' '}
                  {nd.ret}
                </tspan>
              )}
            </text>
          </g>
        );
      })}
    </g>
  );
};
