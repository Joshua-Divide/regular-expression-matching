import React from 'react';
import { C, FONT, clamp01, easeOutCubic, lerp } from '../theme';
import { CubicArrow } from './MotionArrows';

export interface TreeNodeSpec {
  id: string;
  i: number;
  j: number;
  depth: number;
  x: number; // exact layout x
  y: number; // exact layout y
  parentId?: string;
  branch?: 'skip' | 'eat';
  branchLabel?: string;
  status?: 'normal' | 'duplicate' | 'cached' | 'ok' | 'pruned';
  ret?: 'T' | 'F' | '★';
  appearAt: number; // local frame when node enters
  collapseToId?: string; // optional ancestor/target to collapse into when pruned!
}

interface TreeVizProps {
  nodes: TreeNodeSpec[];
  frame: number;
  nodeW?: number;
  nodeH?: number;
  collapseProgress?: number; // 0 = expanded, 1 = pruned nodes collapsed smoothly into collapseToId
  highlightDuplicates?: number; // 0..1 intensity
  showPrefix?: boolean; // show "dfs" or just "(i, j)"
}

/**
 * Proper Hierarchical Recursion Tree Renderer:
 * - Exact bottom-center -> top-center vertical-tangent cubic Bezier edges with moving arrowheads
 * - Semantic coloring inside EVERY node: '(' & ',' & ')' strictly NEUTRAL, i = Cyan, j = Orange!
 * - Supports live animated subtree collapse (for visually proving Memoization pruning!)
 */
export const TreeViz: React.FC<TreeVizProps> = ({
  nodes,
  frame,
  nodeW = 112,
  nodeH = 44,
  collapseProgress = 0,
  highlightDuplicates = 0,
  showPrefix = false,
}) => {
  const byId = new Map<string, TreeNodeSpec>();
  nodes.forEach((n) => byId.set(n.id, n));

  const getPos = (nd: TreeNodeSpec): { x: number; y: number; scale: number; op: number } => {
    const enter = easeOutCubic(clamp01((frame - nd.appearAt) / 14));
    let x = nd.x;
    let y = nd.y;
    let scale = 0.78 + 0.22 * enter;
    let op = enter;

    if (nd.collapseToId && collapseProgress > 0) {
      const target = byId.get(nd.collapseToId);
      if (target) {
        const c = easeOutCubic(collapseProgress);
        x = lerp(nd.x, target.x, c);
        y = lerp(nd.y, target.y, c);
        scale *= lerp(1, 0.28, c);
        op *= lerp(1, 0, clamp01(c * 1.15));
      }
    }
    return { x, y, scale, op };
  };

  return (
    <g>
      {/* Edges drawn first underneath nodes */}
      {nodes.map((nd) => {
        if (!nd.parentId) return null;
        const parent = byId.get(nd.parentId);
        if (!parent) return null;
        const pPos = getPos(parent);
        const cPos = getPos(nd);
        const edgeProg = easeOutCubic(clamp01((frame - (nd.appearAt - 8)) / 16));
        if (edgeProg <= 0.01 || Math.min(pPos.op, cPos.op) <= 0.01) return null;

        const sy = pPos.y + (nodeH / 2) * pPos.scale + 2;
        const ey = cPos.y - (nodeH / 2) * cPos.scale - 3;
        const dy = Math.max(24, ey - sy);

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

        return (
          <CubicArrow
            key={`edge-${parent.id}-${nd.id}`}
            p0={{ x: pPos.x, y: sy }}
            p1={{ x: pPos.x, y: sy + dy * 0.48 }}
            p2={{ x: cPos.x, y: ey - dy * 0.48 }}
            p3={{ x: cPos.x, y: ey }}
            progress={edgeProg}
            color={stroke}
            strokeWidth={isDupEdge ? 3.0 : 2.3}
            dashed={nd.status === 'cached' || isPrunedEdge}
            opacity={Math.min(pPos.op, cPos.op) * (isPrunedEdge ? 0.72 : 0.92)}
            headSize={9.5}
            label={nd.branchLabel}
            labelFontSize={12}
            glow={isDupEdge || nd.status === 'cached'}
          />
        );
      })}

      {/* Nodes rendered cleanly on top */}
      {nodes.map((nd) => {
        const pos = getPos(nd);
        if (pos.op <= 0.01) return null;

        const isDup = nd.status === 'duplicate' && highlightDuplicates > 0.1;
        const isCached = nd.status === 'cached';
        const isOk = nd.status === 'ok';

        const stroke = isCached
          ? C.memo
          : isDup
          ? C.bad
          : isOk
          ? C.ok
          : C.borderHi;
        const fill = isCached
          ? 'rgba(192, 132, 252, 0.18)'
          : isDup
          ? `rgba(248, 113, 113, ${0.14 + 0.14 * highlightDuplicates})`
          : isOk
          ? 'rgba(74, 222, 128, 0.13)'
          : C.surface;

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
                x={-w / 2 - 5}
                y={-h / 2 - 5}
                width={w + 10}
                height={h + 10}
                rx={13}
                fill="none"
                stroke={stroke}
                strokeWidth={1.8}
                opacity={isCached ? 0.6 : 0.55 * highlightDuplicates}
              />
            )}
            <rect
              x={-w / 2}
              y={-h / 2}
              width={w}
              height={h}
              rx={10}
              fill={fill}
              stroke={stroke}
              strokeWidth={isCached || isDup ? 2.4 : 1.7}
              strokeDasharray={isCached ? '6 4' : undefined}
            />
            {/* Semantic coloring: dfs = violet, '(' ',' ')' = neutral, i = cyan, j = orange! */}
            <text
              x={0}
              y={6}
              textAnchor="middle"
              fontFamily={FONT.mono}
              fontSize={showPrefix ? 16.5 : 18}
              fontWeight={700}
            >
              {showPrefix && <tspan fill={C.memo}>dfs</tspan>}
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
