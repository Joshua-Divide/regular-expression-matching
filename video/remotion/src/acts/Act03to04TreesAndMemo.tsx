import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C, FONT, clamp01, easeInOutCubic, easeOutCubic, lerp, prog } from '../theme';
import { T } from '../semanticTex';
import { KaTeX, SemanticKey } from '../components/KaTeX';
import { CubicArrow, QuadArrow } from '../components/MotionArrows';
import { TreeNodeSpec, TreeViz } from '../components/TreeViz';

// Exact 15-node hierarchical recursion tree for "aaaaaaab" vs "a*a*a*c"
// Spans cleanly across x = 110 .. 1130 (full 1020px wide, zero wasted margins!)
const buildNaiveTree = (t0: number, t1: number, t2: number, t3: number): TreeNodeSpec[] => [
  // Depth 0
  { id: 'r', i: 0, j: 0, depth: 0, x: 610, y: 170, appearAt: t0 },
  // Depth 1
  { id: 'l', i: 0, j: 2, depth: 1, x: 360, y: 335, parentId: 'r', branch: 'skip', branchLabel: '0× (j+2)', appearAt: t1 },
  { id: 'rr', i: 1, j: 0, depth: 1, x: 860, y: 335, parentId: 'r', branch: 'eat', branchLabel: '1+× (i+1)', appearAt: t1 + 10 },
  // Depth 2
  { id: 'll', i: 0, j: 4, depth: 2, x: 235, y: 505, parentId: 'l', branch: 'skip', branchLabel: '0×', appearAt: t2 },
  { id: 'lr', i: 1, j: 2, depth: 2, x: 485, y: 505, parentId: 'l', branch: 'eat', branchLabel: '1+×', status: 'duplicate', appearAt: t2 + 8 },
  { id: 'rl', i: 1, j: 2, depth: 2, x: 735, y: 505, parentId: 'rr', branch: 'skip', branchLabel: '0×', status: 'duplicate', appearAt: t2 + 16 },
  { id: 'rrr', i: 2, j: 0, depth: 2, x: 985, y: 505, parentId: 'rr', branch: 'eat', branchLabel: '1+×', appearAt: t2 + 24 },
  // Depth 3 (8 clean evenly-spaced leaf nodes, 125px apart, 106px wide -> crisp 19px gaps!)
  { id: 'lll', i: 0, j: 6, depth: 3, x: 172, y: 675, parentId: 'll', branch: 'skip', appearAt: t3 },
  { id: 'llr', i: 1, j: 4, depth: 3, x: 297, y: 675, parentId: 'll', branch: 'eat', status: 'duplicate', appearAt: t3 + 6 },
  { id: 'lrl', i: 1, j: 4, depth: 3, x: 422, y: 675, parentId: 'lr', branch: 'skip', status: 'duplicate', appearAt: t3 + 12 },
  { id: 'lrr', i: 2, j: 2, depth: 3, x: 547, y: 675, parentId: 'lr', branch: 'eat', status: 'duplicate', appearAt: t3 + 18 },
  { id: 'rll', i: 1, j: 4, depth: 3, x: 672, y: 675, parentId: 'rl', branch: 'skip', status: 'duplicate', appearAt: t3 + 24 },
  { id: 'rlr', i: 2, j: 2, depth: 3, x: 797, y: 675, parentId: 'rl', branch: 'eat', status: 'duplicate', appearAt: t3 + 30 },
  { id: 'rrl', i: 2, j: 2, depth: 3, x: 922, y: 675, parentId: 'rrr', branch: 'skip', status: 'duplicate', appearAt: t3 + 36 },
  { id: 'rrrr', i: 3, j: 0, depth: 3, x: 1047, y: 675, parentId: 'rrr', branch: 'eat', appearAt: t3 + 42 },
];

// ═════════════════════════════════════════════════════════════════════════════
// ACT 3: METHOD 1 — NAIVE RECURSION TREE & WHY IT EXPLODES (1537 frames @ 30fps)
// Beats: 0 -> 8..488, 1 -> 497..952, 2 -> 961..1520
// ═════════════════════════════════════════════════════════════════════════════
export const Act03NaiveRecursionTree: React.FC = () => {
  const frame = useCurrentFrame();

  const treeNodes = buildNaiveTree(45, 225, 515, 650);

  const dupHighlight = easeOutCubic(prog(frame, 975, 42));
  const dupArc1 = easeOutCubic(prog(frame, 1020, 42));
  const dupArc2 = easeOutCubic(prog(frame, 1070, 42));

  // Animated exponential call counter ticking from 1 -> 824 during Beat 2
  const countT = easeInOutCubic(prog(frame, 1110, 140));
  const liveCalls = Math.round(1 + 823 * Math.pow(countT, 2.2));
  const eqEnter = easeOutCubic(prog(frame, 60, 38));
  const whyExplodeIn = easeOutCubic(prog(frame, 1040, 42));

  // Strictly semantic LaTeX: operators (=, +, <, \lor, \land), brackets (( ) [ ]), literal 1 & 2 are ALL NEUTRAL!
  const firstTex = `${T.first()} = (${T.i()} < ${T.m()}) \\land (${T.pAt(T.j())} = \\text{'.'} \\lor ${T.pAt(T.j())} = ${T.sAt(T.i())})`;
  const recTex = `${T.dfsCall(T.i(), T.j())} = \\begin{cases}
    ${T.i()} = ${T.m()} & \\text{if } ${T.j()} = ${T.n()} \\\\[6pt]
    ${T.dfsCall(T.i(), `${T.j()} + 2`)} \\lor (${T.first()} \\land ${T.dfsCall(`${T.i()} + 1`, T.j())}) & \\text{if } ${T.pAt(`${T.j()} + 1`)} = ${T.star()} \\\\[6pt]
    ${T.first()} \\land ${T.dfsCall(`${T.i()} + 1`, `${T.j()} + 1`)} & \\text{otherwise}
  \\end{cases}`;

  const boundTex = `\\text{Unique } (${T.i()},\\,${T.j()}) \\le (${T.m()} + 1)(${T.n()} + 1) = 90 \\ll 2^{${T.m()} + ${T.n()}}`;

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {/* Clean floating act title — no dashboard nav chrome */}
      <div
        style={{
          position: 'absolute',
          left: 68,
          top: 42,
          display: 'flex',
          alignItems: 'baseline',
          gap: 18,
        }}
      >
        <span style={{ fontSize: 36, fontWeight: 800, color: C.ink, letterSpacing: '-0.02em' }}>
          Method 1 · Naive Recursion Tree
        </span>
        <span style={{ fontFamily: FONT.mono, fontSize: 18, color: C.muted }}>
          <span style={{ color: C.s }}>&quot;aaaaaaab&quot;</span> vs{' '}
          <span style={{ color: C.p }}>&quot;a*a*a*c&quot;</span>
        </span>
      </div>

      {/* LEFT WIDE CANVAS: PROPER HIERARCHICAL RECURSION TREE (SVG) */}
      <svg
        width={1160}
        height={840}
        viewBox="0 0 1160 840"
        style={{ position: 'absolute', left: 20, top: 82, overflow: 'visible' }}
      >
        <TreeViz
          nodes={treeNodes}
          frame={frame}
          nodeW={108}
          nodeH={44}
          highlightDuplicates={dupHighlight}
        />

        {/* Curved equivalence arc linking twin (1, 2) nodes! */}
        <QuadArrow
          p0={{ x: 540, y: 486 }}
          p1={{ x: 610, y: 422 }}
          p2={{ x: 680, y: 486 }}
          progress={dupArc1}
          color={C.bad}
          strokeWidth={2.6}
          dashed
          label="IDENTICAL!"
          labelOffset={{ x: 0, y: -14 }}
          glow
        />

        {/* Equivalence arc linking twin (1, 4) leaf nodes */}
        <QuadArrow
          p0={{ x: 332, y: 702 }}
          p1={{ x: 360, y: 760 }}
          p2={{ x: 392, y: 702 }}
          progress={dupArc2}
          color={C.bad}
          strokeWidth={2.3}
          dashed
          label="SAME (1, 4)"
          labelOffset={{ x: 0, y: 16 }}
          labelFontSize={11.5}
        />

        {/* Equivalence arc linking twin (2, 2) leaf nodes */}
        <QuadArrow
          p0={{ x: 582, y: 702 }}
          p1={{ x: 672, y: 785 }}
          p2={{ x: 765, y: 702 }}
          progress={dupArc2}
          color={C.bad}
          strokeWidth={2.3}
          dashed
          label="SAME (2, 2)"
          labelOffset={{ x: 0, y: 16 }}
          labelFontSize={11.5}
        />
      </svg>

      {/* RIGHT COLUMN: STRICT SEMANTIC LATEX + EXPLOSION COUNTER */}
      <div
        style={{
          position: 'absolute',
          left: 1125,
          right: 40,
          top: 118,
          display: 'flex',
          flexDirection: 'column',
          gap: 24,
          opacity: eqEnter,
        }}
      >
        <SemanticKey keys={['dfs', 's', 'i', 'p', 'j', 'star', 'match']} />

        <div
          style={{
            padding: '22px 22px',
            borderRadius: 18,
            background: C.bgSoft,
            border: `1px solid ${C.border}`,
          }}
        >
          <KaTeX tex={firstTex} size={21} />
          <div style={{ height: 18 }} />
          <KaTeX tex={recTex} size={18.5} />
        </div>

        {/* Dynamic "Why Does It Explode?" Callout */}
        <div
          style={{
            opacity: whyExplodeIn,
            transform: `translateY(${lerp(24, 0, whyExplodeIn)}px)`,
            padding: '22px 24px',
            borderRadius: 18,
            background: `${C.bad}10`,
            border: `1.5px solid ${C.bad}66`,
            display: 'flex',
            flexDirection: 'column',
            gap: 15,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
            <span style={{ fontSize: 21, fontWeight: 800, color: C.bad }}>
              Why Stop Here? Overlapping Subproblems!
            </span>
            <span
              style={{
                fontFamily: FONT.mono,
                fontSize: 32,
                fontWeight: 800,
                color: C.bad,
                whiteSpace: 'nowrap',
              }}
            >
              {liveCalls} calls
            </span>
          </div>

          <KaTeX tex={boundTex} size={22} />

          <div style={{ fontSize: 18.5, color: C.muted, lineHeight: 1.48 }}>
            Exact on every edge case, but identical suffixes get re-solved exponentially — leading directly to{' '}
            <span style={{ color: C.memo, fontWeight: 700 }}>Memoization</span>.
          </div>
        </div>
      </div>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// ACT 4: METHOD 2 — TOP-DOWN byte[][] MEMO DFS (1533 frames @ 30fps)
// Beats: 0 -> 8..425, 1 -> 434..840, 2 -> 849..1516
// SIGNATURE MORPH: Tree hits (1,2) a second time -> Cache beam fires from memo[1][2]
//                  -> Entire duplicate subtree PHYSICALLY COLLAPSES to zero!
// ═════════════════════════════════════════════════════════════════════════════
const MEMO_DATA: Array<Array<number | null>> = [
  // c=0(c) 1(*)  2(a)  3(*)  4(b)  5(∅)
  [1, null, 1, null, -1, -1],
  [null, null, 1, null, -1, -1],
  [null, null, null, null, 1, -1],
  [null, null, null, null, null, 1],
];

export const Act04MemoDFS: React.FC = () => {
  const frame = useCurrentFrame();

  // Tree with duplicate subtree under 'rl' (1,2) that COLLAPSES smoothly into 'rl' during Beat 1!
  const collapse = easeInOutCubic(prog(frame, 555, 62));
  const hitBeam = easeOutCubic(prog(frame, 465, 48));
  const metricIn = easeOutCubic(prog(frame, 860, 42));
  const barShrink = easeInOutCubic(prog(frame, 935, 65));
  const skipColsGlow = easeOutCubic(prog(frame, 1140, 44));

  const memoTreeNodes: TreeNodeSpec[] = [
    { id: 'r', i: 0, j: 0, depth: 0, x: 470, y: 125, appearAt: 15, status: 'ok', ret: 'T' },
    { id: 'l', i: 0, j: 2, depth: 1, x: 260, y: 270, parentId: 'r', branch: 'skip', branchLabel: '0×', appearAt: 40, status: 'ok', ret: 'T' },
    { id: 'rr', i: 1, j: 0, depth: 1, x: 675, y: 270, parentId: 'r', branch: 'eat', branchLabel: '1+×', appearAt: 70, status: 'normal' },
    { id: 'll', i: 0, j: 4, depth: 2, x: 148, y: 420, parentId: 'l', branch: 'skip', branchLabel: '0×', appearAt: 85, ret: 'F' },
    { id: 'lr', i: 1, j: 2, depth: 2, x: 372, y: 420, parentId: 'l', branch: 'eat', branchLabel: '1+×', appearAt: 105, status: 'ok', ret: 'T' },
    // Duplicate (1,2) becomes CACHED ★ once cache beam arrives!
    {
      id: 'rl',
      i: 1,
      j: 2,
      depth: 2,
      x: 675,
      y: 420,
      parentId: 'rr',
      branch: 'skip',
      branchLabel: '0×',
      appearAt: 160,
      status: hitBeam > 0.5 ? 'cached' : 'duplicate',
      ret: hitBeam > 0.5 ? '★' : undefined,
    },
    // Redundant subtree beneath 'rl' that PHYSICALLY COLLAPSES into 'rl'! (116px center spacing, 102px wide -> clean 14px gap!)
    { id: 'p1', i: 1, j: 4, depth: 3, x: 560, y: 565, parentId: 'rl', branch: 'skip', appearAt: 205, status: 'duplicate', collapseToId: 'rl' },
    { id: 'p2', i: 2, j: 2, depth: 3, x: 790, y: 565, parentId: 'rl', branch: 'eat', appearAt: 220, status: 'duplicate', collapseToId: 'rl' },
    { id: 'p3', i: 2, j: 4, depth: 4, x: 502, y: 690, parentId: 'p1', branch: 'skip', appearAt: 245, status: 'duplicate', collapseToId: 'rl' },
    { id: 'p4', i: 3, j: 2, depth: 4, x: 618, y: 690, parentId: 'p1', branch: 'eat', appearAt: 255, status: 'duplicate', collapseToId: 'rl' },
    { id: 'p5', i: 2, j: 4, depth: 4, x: 734, y: 690, parentId: 'p2', branch: 'skip', appearAt: 265, status: 'duplicate', collapseToId: 'rl' },
    { id: 'p6', i: 3, j: 2, depth: 4, x: 850, y: 690, parentId: 'p2', branch: 'eat', appearAt: 275, status: 'duplicate', collapseToId: 'rl' },
  ];

  // Live animated counter dropping 824 -> 61
  const animCalls = Math.round(lerp(824, 61, barShrink));
  const memoBarPct = lerp(100, (61 / 824) * 100, barShrink);

  const memoTex = `${T.memo2(T.i(), T.j())} \\;\\in\\; \\{\\; \\underbrace{0}_{\\text{unseen}},\\; \\underbrace{+1}_{${T.ok()}},\\; \\underbrace{-1}_{${T.bad()}} \\;\\}`;
  const improveTex = `O(2^{${T.m()} + ${T.n()}}) \\;\\longrightarrow\\; O(${T.m()} \\cdot ${T.n()})`;

  const rowLbls = ['a', 'a', 'b', '∅'];
  const colLbls = ['c', '*', 'a', '*', 'b', '∅'];

  // Grid geometry in full-canvas SVG coordinates so cache beam flies EXACTLY from memo[1][2] to tree node (1,2)!
  const gridLeft = 1095;
  const gridTop = 278;
  const cellW = 104;
  const cellH = 74;
  const memo12X = gridLeft + 2 * cellW + cellW / 2;
  const memo12Y = gridTop + 1 * cellH + cellH / 2;

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {/* Clean floating title */}
      <div style={{ position: 'absolute', left: 68, top: 42, display: 'flex', alignItems: 'baseline', gap: 18 }}>
        <span style={{ fontSize: 36, fontWeight: 800, color: C.ink, letterSpacing: '-0.02em' }}>
          Method 2 · Top-Down Memoized DFS
        </span>
        <span style={{ fontFamily: FONT.mono, fontSize: 18, color: C.memo, fontWeight: 700 }}>
          Why solve the same (i, j) twice?
        </span>
      </div>

      {/* RIGHT SIDE: SEMANTIC MEMO FORMULA + SPARSE byte[][] GRID */}
      <div
        style={{
          position: 'absolute',
          left: 1050,
          right: 54,
          top: 106,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 14,
        }}
      >
        <KaTeX tex={memoTex} size={27} />
      </div>

      {/* Sparse byte[][] Matrix rendered in exact coordinates */}
      <div style={{ position: 'absolute', left: gridLeft, top: gridTop }}>
        {/* Column headers */}
        {colLbls.map((ch, j) => {
          const isSkippedCol = j === 1 || j === 3;
          return (
            <div
              key={`mc-${j}`}
              style={{
                position: 'absolute',
                left: j * cellW,
                top: -48,
                width: cellW - 8,
                textAlign: 'center',
                fontFamily: FONT.mono,
              }}
            >
              <div style={{ fontSize: 20, fontWeight: 800, color: isSkippedCol ? C.star : C.p }}>{ch}</div>
              <div style={{ fontSize: 13, color: C.j, fontWeight: 700 }}>{j}</div>
            </div>
          );
        })}

        {/* Row headers + Cells */}
        {MEMO_DATA.map((row, i) => (
          <React.Fragment key={`mr-${i}`}>
            <div
              style={{
                position: 'absolute',
                left: -58,
                top: i * cellH + 16,
                width: 48,
                textAlign: 'right',
                fontFamily: FONT.mono,
                display: 'flex',
                alignItems: 'baseline',
                justifyContent: 'flex-end',
                gap: 6,
              }}
            >
              <span style={{ fontSize: 20, fontWeight: 800, color: C.s }}>{rowLbls[i]}</span>
              <span style={{ fontSize: 13, color: C.i, fontWeight: 700 }}>{i}</span>
            </div>
            {row.map((val, j) => {
              const isSkippedCol = j === 1 || j === 3;
              const isTargetCell = i === 1 && j === 2;
              const highlightCell = isTargetCell && hitBeam > 0.2;
              const bg = highlightCell
                ? `${C.memo}2E`
                : val === 1
                ? `${C.ok}18`
                : val === -1
                ? `${C.bad}18`
                : isSkippedCol && skipColsGlow > 0.2
                ? `${C.star}12`
                : C.surface;
              const bd = highlightCell
                ? C.memo
                : val === 1
                ? `${C.ok}70`
                : val === -1
                ? `${C.bad}70`
                : isSkippedCol && skipColsGlow > 0.2
                ? `${C.star}55`
                : C.border;
              return (
                <div
                  key={`m-${i}-${j}`}
                  style={{
                    position: 'absolute',
                    left: j * cellW,
                    top: i * cellH,
                    width: cellW - 8,
                    height: cellH - 8,
                    borderRadius: 11,
                    background: bg,
                    border: `2px solid ${bd}`,
                    boxShadow: highlightCell ? `0 0 24px ${C.memo}66` : undefined,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: FONT.mono,
                    fontSize: 21,
                    fontWeight: 800,
                    color: val === 1 ? C.ok : val === -1 ? C.bad : C.dim,
                  }}
                >
                  {val === null ? (isSkippedCol && skipColsGlow > 0.4 ? 'skip' : '·') : val === 1 ? '+1' : '-1'}
                </div>
              );
            })}
          </React.Fragment>
        ))}

        {/* Skipped columns note */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 4 * cellH + 8,
            width: 6 * cellW,
            fontSize: 16.5,
            color: C.muted,
            opacity: 0.4 + 0.6 * skipColsGlow,
          }}
        >
          Lookahead <span style={{ fontFamily: FONT.mono, color: C.j }}>j</span> + 2 skips{' '}
          <span style={{ color: C.star, fontFamily: FONT.mono, fontWeight: 700 }}>*</span> columns completely →{' '}
          <span style={{ color: C.ok, fontWeight: 700 }}>60% of cells never even touched!</span>
        </div>
      </div>

      {/* FULL-CANVAS OVERLAY SVG: Tree (left) + Live Flying Cache-Hit Beam from memo[1][2] -> Tree node (1,2)! */}
      <svg
        width={1920}
        height={988}
        viewBox="0 0 1920 988"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'visible' }}
      >
        <g transform="translate(20, 68)">
          <TreeViz
            nodes={memoTreeNodes}
            frame={frame}
            nodeW={102}
            nodeH={44}
            collapseProgress={collapse}
            highlightDuplicates={1 - collapse}
          />
          {collapse > 0.65 && (
            <text
              x={675}
              y={484}
              textAnchor="middle"
              fontFamily={FONT.mono}
              fontSize={16}
              fontWeight={800}
              fill={C.memo}
              opacity={clamp01((collapse - 0.65) * 3)}
            >
              ENTIRE SUBTREE PRUNED ✓
            </text>
          )}
        </g>

        {/* Glowing violet Cache-Hit Beam flying from memo[1][2] directly into tree node (1,2)! */}
        <CubicArrow
          p0={{ x: memo12X - 48, y: memo12Y }}
          p1={{ x: 960, y: 240 }}
          p2={{ x: 830, y: 410 }}
          p3={{ x: 20 + 675 + 62, y: 68 + 420 }}
          progress={hitBeam}
          color={C.memo}
          strokeWidth={3.4}
          dashed
          label="O(1) CACHE HIT!"
          labelOffset={{ x: 0, y: -16 }}
          glow
        />
      </svg>

      {/* BOTTOM IMPROVEMENT METER: Visually Proving "Does It Improve?" */}
      {metricIn > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 68,
            right: 54,
            top: 668,
            padding: '22px 30px',
            borderRadius: 18,
            background: C.bgSoft,
            border: `1.5px solid ${C.memo}55`,
            opacity: metricIn,
            transform: `translateY(${lerp(24, 0, metricIn)}px)`,
            display: 'flex',
            alignItems: 'center',
            gap: 44,
          }}
        >
          <div style={{ flex: '0 0 auto' }}>
            <div style={{ fontSize: 16, fontWeight: 700, color: C.ok, marginBottom: 6 }}>
              DOES IT IMPROVE? YES — MASSIVELY
            </div>
            <KaTeX tex={improveTex} size={30} />
          </div>

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
            {/* Naive bar */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <span style={{ width: 112, fontFamily: FONT.mono, fontSize: 16, color: C.bad, fontWeight: 700 }}>
                Naive DFS
              </span>
              <div style={{ flex: 1, height: 18, borderRadius: 99, background: C.surface, overflow: 'hidden' }}>
                <div style={{ width: '100%', height: '100%', borderRadius: 99, background: C.bad }} />
              </div>
              <span style={{ width: 110, textAlign: 'right', fontFamily: FONT.mono, fontSize: 18, color: C.bad, fontWeight: 800 }}>
                824 calls
              </span>
            </div>

            {/* Shrinking Memo bar */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <span style={{ width: 112, fontFamily: FONT.mono, fontSize: 16, color: C.memo, fontWeight: 700 }}>
                Memo DFS
              </span>
              <div style={{ flex: 1, height: 18, borderRadius: 99, background: C.surface, overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${memoBarPct}%`,
                    height: '100%',
                    borderRadius: 99,
                    background: `linear-gradient(90deg, ${C.memo}, ${C.ok})`,
                  }}
                />
              </div>
              <span style={{ width: 110, textAlign: 'right', fontFamily: FONT.mono, fontSize: 18, color: C.ok, fontWeight: 800 }}>
                {animCalls} calls
              </span>
            </div>
          </div>

          <div
            style={{
              flex: '0 0 260px',
              paddingLeft: 24,
              borderLeft: `1px solid ${C.border}`,
              fontSize: 16.5,
              color: C.muted,
              lineHeight: 1.45,
            }}
          >
            Primitive <span style={{ fontFamily: FONT.mono, color: C.memo, fontWeight: 700 }}>byte[][]</span> uses{' '}
            <span style={{ color: C.ok, fontWeight: 700 }}>1 B / cell</span> with zero Java{' '}
            <span style={{ fontFamily: FONT.mono, color: C.neutral }}>Boolean</span> boxing!
          </div>
        </div>
      )}
    </div>
  );
};
