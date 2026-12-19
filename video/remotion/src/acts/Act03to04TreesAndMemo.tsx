import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C, FONT, clamp01, easeInOutCubic, easeOutCubic, lerp, prog } from '../theme';
import { T } from '../semanticTex';
import { KaTeX, SemanticKey } from '../components/KaTeX';
import { CubicArrow, QuadArrow } from '../components/MotionArrows';
import { TreeNodeSpec, TreeViz } from '../components/TreeViz';

// FULL-SCREEN 15-node hierarchical recursion tree spanning x = 145 .. 1775 (1630px wide!)
// 8 leaves spaced 232px apart with 162px wide nodes -> HUGE 70px gaps & zero crowding!
const buildFullScreenNaiveTree = (t0: number, t1: number, t2: number, t3: number): TreeNodeSpec[] => [
  // Depth 0
  { id: 'r', i: 0, j: 0, depth: 0, x: 960, y: 270, appearAt: t0 },
  // Depth 1 (165px vertical corridor!)
  { id: 'l', i: 0, j: 2, depth: 1, x: 545, y: 455, parentId: 'r', branch: 'skip', branchLabel: '0× (j + 2)', labelOffset: { x: -72, y: -12 }, appearAt: t1 },
  { id: 'rr', i: 1, j: 0, depth: 1, x: 1375, y: 455, parentId: 'r', branch: 'eat', branchLabel: '1+× (i + 1)', labelOffset: { x: 76, y: -12 }, appearAt: t1 + 10 },
  // Depth 2
  { id: 'll', i: 0, j: 4, depth: 2, x: 338, y: 645, parentId: 'l', branch: 'skip', branchLabel: '0×', labelOffset: { x: -46, y: -6 }, appearAt: t2 },
  { id: 'lr', i: 1, j: 2, depth: 2, x: 752, y: 645, parentId: 'l', branch: 'eat', branchLabel: '1+×', labelOffset: { x: 48, y: -6 }, status: 'duplicate', appearAt: t2 + 8 },
  { id: 'rl', i: 1, j: 2, depth: 2, x: 1168, y: 645, parentId: 'rr', branch: 'skip', branchLabel: '0×', labelOffset: { x: -46, y: -6 }, status: 'duplicate', appearAt: t2 + 16 },
  { id: 'rrr', i: 2, j: 0, depth: 2, x: 1582, y: 645, parentId: 'rr', branch: 'eat', branchLabel: '1+×', labelOffset: { x: 48, y: -6 }, appearAt: t2 + 24 },
  // Depth 3 (8 clean spacious leaves across full 1920px stage!)
  { id: 'lll', i: 0, j: 6, depth: 3, x: 234, y: 830, parentId: 'll', branch: 'skip', appearAt: t3 },
  { id: 'llr', i: 1, j: 4, depth: 3, x: 442, y: 830, parentId: 'll', branch: 'eat', status: 'duplicate', appearAt: t3 + 6 },
  { id: 'lrl', i: 1, j: 4, depth: 3, x: 648, y: 830, parentId: 'lr', branch: 'skip', status: 'duplicate', appearAt: t3 + 12 },
  { id: 'lrr', i: 2, j: 2, depth: 3, x: 856, y: 830, parentId: 'lr', branch: 'eat', status: 'duplicate', appearAt: t3 + 18 },
  { id: 'rll', i: 1, j: 4, depth: 3, x: 1064, y: 830, parentId: 'rl', branch: 'skip', status: 'duplicate', appearAt: t3 + 24 },
  { id: 'rlr', i: 2, j: 2, depth: 3, x: 1272, y: 830, parentId: 'rl', branch: 'eat', status: 'duplicate', appearAt: t3 + 30 },
  { id: 'rrl', i: 2, j: 2, depth: 3, x: 1478, y: 830, parentId: 'rrr', branch: 'skip', status: 'duplicate', appearAt: t3 + 36 },
  { id: 'rrrr', i: 3, j: 0, depth: 3, x: 1686, y: 830, parentId: 'rrr', branch: 'eat', appearAt: t3 + 42 },
];

// ═════════════════════════════════════════════════════════════════════════════
// ACT 3: METHOD 1 — NAIVE RECURSION TREE (1537 frames @ 30fps)
// Beats: 0 -> 8..488, 1 -> 497..952, 2 -> 961..1520
// DYNAMIC SEQUENTIAL CHOREOGRAPHY:
//   Beat 0: HUGE centered suffix recurrence (38px KaTeX) so viewer understands it effortlessly!
//   Beat 1: Formula glides cleanly into compact top reference -> 15-node Tree EXPANDS FULL-SCREEN!
//   Beat 2: Top reference transforms into Exponential Blowup Proof (824 calls) while duplicates pulse!
// ═════════════════════════════════════════════════════════════════════════════
export const Act03NaiveRecursionTree: React.FC = () => {
  const frame = useCurrentFrame();

  // Phase transition: Beat 0 (Hero Recurrence) -> Beat 1 (Docked Top + Full-Screen Tree)
  const dockT = easeInOutCubic(prog(frame, 468, 52));
  const blowupSwap = easeInOutCubic(prog(frame, 975, 44));

  const treeIn = easeOutCubic(prog(frame, 498, 36));
  const treeNodes = buildFullScreenNaiveTree(505, 555, 650, 745);

  const dupHighlight = easeOutCubic(prog(frame, 985, 42));
  const dupArc1 = easeOutCubic(prog(frame, 1025, 42));
  const dupArc2 = easeOutCubic(prog(frame, 1085, 42));

  const countT = easeInOutCubic(prog(frame, 1110, 145));
  const liveCalls = Math.round(1 + 823 * Math.pow(countT, 2.2));

  const firstTex = `${T.first()} = (${T.i()} < ${T.m()}) \\land (${T.pAt(T.j())} = \\text{'.'} \\lor ${T.pAt(T.j())} = ${T.sAt(T.i())})`;
  const recTex = `${T.dfsCall(T.i(), T.j())} = \\begin{cases}
    ${T.i()} = ${T.m()} & \\text{if } ${T.j()} = ${T.n()} \\\\[8pt]
    ${T.dfsCall(T.i(), `${T.j()} + 2`)} \\lor (${T.first()} \\land ${T.dfsCall(`${T.i()} + 1`, T.j())}) & \\text{if } ${T.pAt(`${T.j()} + 1`)} = ${T.star()} \\\\[8pt]
    ${T.first()} \\land ${T.dfsCall(`${T.i()} + 1`, `${T.j()} + 1`)} & \\text{otherwise}
  \\end{cases}`;

  const compactRefTex = `${T.dfsCall(T.i(), T.j())} = ${T.dfsCall(T.i(), `${T.j()} + 2`)} \\;\\lor\\; (${T.first()} \\land ${T.dfsCall(`${T.i()} + 1`, T.j())})`;
  const boundTex = `\\text{Unique } (${T.i()},\\,${T.j()}) \\le (${T.m()} + 1)(${T.n()} + 1) = 90 \\ll 2^{${T.m()} + ${T.n()}}`;

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {/* PHASE A (Beat 0): HUGE FULL-SCREEN SUFFIX RECURRENCE (Glides up & fades into compact top reference!) */}
      {dockT < 0.99 && (
        <div
          style={{
            position: 'absolute',
            left: 110,
            right: 110,
            top: lerp(72, -160, dockT),
            opacity: 1 - dockT,
            transform: `scale(${lerp(1, 0.88, dockT)})`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 34,
          }}
        >
          <div style={{ fontFamily: FONT.serif, fontSize: 58, fontWeight: 600, color: C.ivory }}>
            Method 1 · Top-Down Suffix Recursion
          </div>

          <SemanticKey keys={['dfs', 's', 'i', 'p', 'j', 'star', 'match']} size={22} />

          <div
            style={{
              width: '100%',
              maxWidth: 1520,
              padding: '44px 56px',
              borderRadius: 24,
              background: C.surface,
              border: `1.5px solid ${C.border}`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 32,
            }}
          >
            <KaTeX tex={firstTex} size={36} />
            <div style={{ width: '90%', height: 1, background: C.border }} />
            <KaTeX tex={recTex} size={35} />
          </div>

          <div style={{ fontSize: 27, color: C.muted, textAlign: 'center' }}>
            Forward lookahead <span style={{ fontFamily: FONT.mono, color: C.p }}>p</span>[
            <span style={{ fontFamily: FONT.mono, color: C.j }}>j</span> + 1] ={' '}
            <span style={{ fontFamily: FONT.mono, color: C.star }}>*</span> branches cleanly into{' '}
            <strong style={{ color: C.ivory }}>0× skip</strong> or <strong style={{ color: C.ivory }}>1+× eat</strong>.
          </div>
        </div>
      )}

      {/* PHASE B & C TOP REFERENCE BAR (Docked cleanly at top y=24..165 while Tree owns full canvas below!) */}
      {dockT > 0.15 && (
        <div
          style={{
            position: 'absolute',
            left: 72,
            right: 72,
            top: 28,
            height: 130,
            padding: '0 40px',
            borderRadius: 20,
            background: C.surface,
            border: `1.5px solid ${blowupSwap > 0.4 ? C.bad : C.border}`,
            opacity: clamp01((dockT - 0.15) * 1.4),
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          {blowupSwap < 0.5 ? (
            <div
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: 1 - blowupSwap * 2,
              }}
            >
              <div>
                <div style={{ fontFamily: FONT.serif, fontSize: 32, fontWeight: 600, color: C.ivory }}>
                  Naive Recursion Call Tree
                </div>
                <div style={{ fontFamily: FONT.mono, fontSize: 19, color: C.muted, marginTop: 4 }}>
                  <span style={{ color: C.s }}>&quot;aaaaaaab&quot;</span> vs{' '}
                  <span style={{ color: C.p }}>&quot;a*a*a*c&quot;</span>
                </div>
              </div>
              <KaTeX tex={compactRefTex} size={30} display={false} />
            </div>
          ) : (
            <div
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: (blowupSwap - 0.5) * 2,
              }}
            >
              <div>
                <div style={{ fontFamily: FONT.serif, fontSize: 30, fontWeight: 600, color: C.bad }}>
                  Why Stop Here? Identical States Repeat Exponentially!
                </div>
                <div style={{ marginTop: 6 }}>
                  <KaTeX tex={boundTex} size={28} display={false} />
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontFamily: FONT.mono, fontSize: 52, fontWeight: 700, color: C.bad, lineHeight: 1 }}>
                  {liveCalls} calls
                </div>
                <div style={{ fontSize: 18, color: C.muted, marginTop: 4 }}>for just 90 unique (i, j) pairs</div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* FULL-SCREEN HIERARCHICAL RECURSION TREE (y = 210..930, FULL 1920px width!) */}
      {treeIn > 0.01 && (
        <svg
          width={1920}
          height={988}
          viewBox="0 0 1920 988"
          style={{ position: 'absolute', inset: 0, opacity: treeIn, overflow: 'visible' }}
        >
          <TreeViz
            nodes={treeNodes}
            frame={frame}
            nodeW={156}
            nodeH={60}
            fontSize={24}
            highlightDuplicates={dupHighlight}
          />

          {/* Distanced equivalence arc linking twin (1, 2) nodes! */}
          <QuadArrow
            p0={{ x: 838, y: 616 }}
            p1={{ x: 960, y: 520 }}
            p2={{ x: 1082, y: 616 }}
            progress={dupArc1}
            color={C.bad}
            strokeWidth={3.6}
            headSize={14}
            dashed
            label="IDENTICAL STATE!"
            labelOffset={{ x: 0, y: -28 }}
            labelFontSize={19}
            glow
          />

          {/* Bottom distanced equivalence arcs linking twin leaves */}
          <QuadArrow
            p0={{ x: 480, y: 868 }}
            p1={{ x: 545, y: 942 }}
            p2={{ x: 610, y: 868 }}
            progress={dupArc2}
            color={C.bad}
            strokeWidth={3.2}
            headSize={13}
            dashed
            label="SAME (1, 4)"
            labelOffset={{ x: 0, y: 24 }}
            labelFontSize={17}
          />
          <QuadArrow
            p0={{ x: 902, y: 868 }}
            p1={{ x: 1064, y: 954 }}
            p2={{ x: 1226, y: 868 }}
            progress={dupArc2}
            color={C.bad}
            strokeWidth={3.2}
            headSize={13}
            dashed
            label="SAME (2, 2)"
            labelOffset={{ x: 0, y: 26 }}
            labelFontSize={17}
          />
        </svg>
      )}
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// ACT 4: METHOD 2 — TOP-DOWN byte[][] MEMO DFS (1533 frames @ 30fps)
// Beats: 0 -> 8..425, 1 -> 434..840, 2 -> 849..1516
// SIGNATURE MORPH: Cache-hit beam flies from memo[1][2] -> (1,2) ★ and COLLAPSES
//                  the entire duplicate subtree; then HUGE Improvement Proof glides in!
// ═════════════════════════════════════════════════════════════════════════════
const MEMO_DATA: Array<Array<number | null>> = [
  [1, null, 1, null, -1, -1],
  [null, null, 1, null, -1, -1],
  [null, null, null, null, 1, -1],
  [null, null, null, null, null, 1],
];

export const Act04MemoDFS: React.FC = () => {
  const frame = useCurrentFrame();

  const collapse = easeInOutCubic(prog(frame, 555, 64));
  const hitBeam = easeOutCubic(prog(frame, 465, 50));
  const metricIn = easeOutCubic(prog(frame, 860, 44));
  const barShrink = easeInOutCubic(prog(frame, 935, 68));
  const skipColsGlow = easeOutCubic(prog(frame, 1140, 44));

  // Smooth vertical lift when the huge Improvement Proof enters at Beat 2 (zero wasted space!)
  const stageLift = lerp(0, -34, metricIn);

  const memoTreeNodes: TreeNodeSpec[] = [
    { id: 'r', i: 0, j: 0, depth: 0, x: 465, y: 235, appearAt: 15, status: 'ok', ret: 'T' },
    { id: 'l', i: 0, j: 2, depth: 1, x: 255, y: 390, parentId: 'r', branch: 'skip', branchLabel: '0×', labelOffset: { x: -48, y: -6 }, appearAt: 42, status: 'ok', ret: 'T' },
    { id: 'rr', i: 1, j: 0, depth: 1, x: 675, y: 390, parentId: 'r', branch: 'eat', branchLabel: '1+×', labelOffset: { x: 52, y: -6 }, appearAt: 72, status: 'normal' },
    { id: 'll', i: 0, j: 4, depth: 2, x: 145, y: 548, parentId: 'l', branch: 'skip', branchLabel: '0×', labelOffset: { x: -44, y: -4 }, appearAt: 90, ret: 'F' },
    { id: 'lr', i: 1, j: 2, depth: 2, x: 365, y: 548, parentId: 'l', branch: 'eat', branchLabel: '1+×', labelOffset: { x: 48, y: -4 }, appearAt: 110, status: 'ok', ret: 'T' },
    {
      id: 'rl',
      i: 1,
      j: 2,
      depth: 2,
      x: 675,
      y: 548,
      parentId: 'rr',
      branch: 'skip',
      branchLabel: '0×',
      labelOffset: { x: -54, y: 0 },
      appearAt: 160,
      status: hitBeam > 0.5 ? 'cached' : 'duplicate',
      ret: hitBeam > 0.5 ? '★' : undefined,
    },
    // Redundant subtree beneath 'rl' that PHYSICALLY COLLAPSES upward into 'rl'!
    { id: 'p1', i: 1, j: 4, depth: 3, x: 550, y: 705, parentId: 'rl', branch: 'skip', appearAt: 205, status: 'duplicate', collapseToId: 'rl' },
    { id: 'p2', i: 2, j: 2, depth: 3, x: 800, y: 705, parentId: 'rl', branch: 'eat', appearAt: 220, status: 'duplicate', collapseToId: 'rl' },
    { id: 'p3', i: 2, j: 4, depth: 4, x: 472, y: 842, parentId: 'p1', branch: 'skip', appearAt: 245, status: 'duplicate', collapseToId: 'rl' },
    { id: 'p4', i: 3, j: 2, depth: 4, x: 612, y: 842, parentId: 'p1', branch: 'eat', appearAt: 255, status: 'duplicate', collapseToId: 'rl' },
    { id: 'p5', i: 2, j: 4, depth: 4, x: 752, y: 842, parentId: 'p2', branch: 'skip', appearAt: 265, status: 'duplicate', collapseToId: 'rl' },
    { id: 'p6', i: 3, j: 2, depth: 4, x: 892, y: 842, parentId: 'p2', branch: 'eat', appearAt: 275, status: 'duplicate', collapseToId: 'rl' },
  ];

  const animCalls = Math.round(lerp(824, 61, barShrink));
  const memoBarPct = lerp(100, (61 / 824) * 100, barShrink);

  const memoTex = `${T.memo2(T.i(), T.j())} \\;\\in\\; \\{\\; \\underbrace{0}_{\\text{unseen}},\\; \\underbrace{+1}_{${T.ok()}},\\; \\underbrace{-1}_{${T.bad()}} \\;\\}`;
  const improveTex = `O(2^{${T.m()} + ${T.n()}}) \\;\\longrightarrow\\; O(${T.m()} \\cdot ${T.n()})`;

  const rowLbls = ['a', 'a', 'b', '∅'];
  const colLbls = ['c', '*', 'a', '*', 'b', '∅'];

  // Large airy Memo Grid coordinates (118 x 86 cells!)
  const gridLeft = 1120;
  const gridTop = 258 + stageLift;
  const cellW = 120;
  const cellH = 88;
  const memo12X = gridLeft + 2 * cellW + (cellW - 12) / 2;
  const memo12Y = gridTop + 1 * cellH + (cellH - 12) / 2;

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {/* Clean Top Reference Header: Title + Spacious Semantic Formula */}
      <div
        style={{
          position: 'absolute',
          left: 72,
          right: 72,
          top: 28,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <div style={{ fontFamily: FONT.serif, fontSize: 44, fontWeight: 600, color: C.ivory }}>
            Method 2 · Top-Down Memoized DFS
          </div>
          <div style={{ fontSize: 22, color: C.muted, marginTop: 4 }}>
            Store every solved <span style={{ fontFamily: FONT.mono, color: C.ivory }}>(<span style={{ color: C.i }}>i</span>, <span style={{ color: C.j }}>j</span>)</span> once in a primitive{' '}
            <span style={{ fontFamily: FONT.mono, color: C.memo, fontWeight: 700 }}>byte[][]</span> cache
          </div>
        </div>
        <KaTeX tex={memoTex} size={32} display={false} />
      </div>

      {/* SPARSE byte[][] MEMO MATRIX (Neutral Dark Cells + Bright Chalk Text + Semantic Border!) */}
      <div style={{ position: 'absolute', left: gridLeft, top: gridTop }}>
        {colLbls.map((ch, j) => {
          const isSkip = j === 1 || j === 3;
          return (
            <div
              key={`mc-${j}`}
              style={{
                position: 'absolute',
                left: j * cellW,
                top: -58,
                width: cellW - 12,
                textAlign: 'center',
                fontFamily: FONT.mono,
              }}
            >
              <div style={{ fontSize: 24, fontWeight: 700, color: isSkip ? C.star : C.p }}>{ch}</div>
              <div style={{ fontSize: 16, color: C.j, fontWeight: 600 }}>{j}</div>
            </div>
          );
        })}

        {MEMO_DATA.map((row, i) => (
          <React.Fragment key={`mr-${i}`}>
            <div
              style={{
                position: 'absolute',
                left: -74,
                top: i * cellH + 18,
                width: 60,
                textAlign: 'right',
                fontFamily: FONT.mono,
                display: 'flex',
                alignItems: 'baseline',
                justifyContent: 'flex-end',
                gap: 8,
              }}
            >
              <span style={{ fontSize: 24, fontWeight: 700, color: C.s }}>{rowLbls[i]}</span>
              <span style={{ fontSize: 16, color: C.i, fontWeight: 600 }}>{i}</span>
            </div>
            {row.map((val, j) => {
              const isSkip = j === 1 || j === 3;
              const isHitCell = i === 1 && j === 2 && hitBeam > 0.2;
              const bd = isHitCell
                ? C.memo
                : val === 1
                ? C.ok
                : val === -1
                ? C.bad
                : isSkip && skipColsGlow > 0.3
                ? C.star
                : C.border;
              return (
                <div
                  key={`m-${i}-${j}`}
                  style={{
                    position: 'absolute',
                    left: j * cellW,
                    top: i * cellH,
                    width: cellW - 12,
                    height: cellH - 12,
                    borderRadius: 14,
                    background: isHitCell ? C.surfaceHi : C.surface,
                    border: `${isHitCell ? 3.2 : 2}px ${isSkip && val === null ? 'dashed' : 'solid'} ${bd}`,
                    boxShadow: isHitCell ? `0 0 28px ${C.memo}44` : undefined,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: FONT.mono,
                    fontSize: 25,
                    fontWeight: 700,
                    color: val !== null ? C.ivory : isSkip && skipColsGlow > 0.4 ? C.star : C.dim,
                  }}
                >
                  {val === null ? (isSkip && skipColsGlow > 0.4 ? 'skip' : '·') : val === 1 ? '+1' : '-1'}
                </div>
              );
            })}
          </React.Fragment>
        ))}

        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 4 * cellH + 10,
            width: 6 * cellW,
            fontSize: 20,
            color: C.muted,
            opacity: 0.45 + 0.55 * skipColsGlow,
          }}
        >
          Lookahead <span style={{ fontFamily: FONT.mono, color: C.j, fontWeight: 700 }}>j</span> + 2 skips{' '}
          <span style={{ fontFamily: FONT.mono, color: C.star, fontWeight: 700 }}>*</span> columns →{' '}
          <strong style={{ color: C.ivory }}>60% of cells never visited</strong>
        </div>
      </div>

      {/* FULL-CANVAS SVG: Tree + Flying Cache-Hit Beam from memo[1][2] -> Tree node (1, 2) ★ */}
      <svg
        width={1920}
        height={988}
        viewBox="0 0 1920 988"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'visible' }}
      >
        <g transform={`translate(18, ${stageLift.toFixed(1)})`}>
          <TreeViz
            nodes={memoTreeNodes}
            frame={frame}
            nodeW={128}
            nodeH={52}
            fontSize={21}
            collapseProgress={collapse}
            highlightDuplicates={1 - collapse}
          />
          {collapse > 0.65 && (
            <text
              x={675}
              y={612}
              textAnchor="middle"
              fontFamily={FONT.mono}
              fontSize={20}
              fontWeight={700}
              fill={C.memo}
              opacity={clamp01((collapse - 0.65) * 3)}
            >
              ENTIRE SUBTREE PRUNED ✓
            </text>
          )}
        </g>

        <CubicArrow
          p0={{ x: memo12X - 58, y: memo12Y }}
          p1={{ x: 1005, y: 245 + stageLift }}
          p2={{ x: 875, y: 500 + stageLift }}
          p3={{ x: 18 + 675 + 72, y: 548 + stageLift }}
          progress={hitBeam}
          color={C.memo}
          strokeWidth={4.2}
          headSize={15}
          dashed
          label="O(1) CACHE HIT"
          labelOffset={{ x: -30, y: -62 }}
          labelFontSize={20}
          glow
        />
      </svg>

      {/* BOTTOM FULL-WIDTH IMPROVEMENT PROOF (Large, Clean, Zero Wasted Bottom Space!) */}
      {metricIn > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 72,
            right: 72,
            top: 668,
            padding: '28px 38px',
            borderRadius: 22,
            background: C.surface,
            border: `1.5px solid ${C.borderHi}`,
            borderLeft: `6px solid ${C.memo}`,
            opacity: metricIn,
            transform: `translateY(${lerp(28, 0, metricIn)}px)`,
            display: 'flex',
            alignItems: 'center',
            gap: 48,
          }}
        >
          <div style={{ flex: '0 0 auto' }}>
            <div style={{ fontSize: 18, fontWeight: 700, color: C.ok, letterSpacing: '0.04em', marginBottom: 8 }}>
              DOES CACHING IMPROVE IT? MASSIVELY
            </div>
            <KaTeX tex={improveTex} size={38} />
          </div>

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <span style={{ width: 132, fontFamily: FONT.mono, fontSize: 20, color: C.ivory, fontWeight: 700 }}>
                Naive DFS
              </span>
              <div style={{ flex: 1, height: 24, borderRadius: 99, background: C.pillBg, overflow: 'hidden' }}>
                <div style={{ width: '100%', height: '100%', borderRadius: 99, background: C.bad }} />
              </div>
              <span style={{ width: 136, textAlign: 'right', fontFamily: FONT.mono, fontSize: 23, color: C.bad, fontWeight: 700 }}>
                824 calls
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <span style={{ width: 132, fontFamily: FONT.mono, fontSize: 20, color: C.ivory, fontWeight: 700 }}>
                Memo DFS
              </span>
              <div style={{ flex: 1, height: 24, borderRadius: 99, background: C.pillBg, overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${memoBarPct}%`,
                    height: '100%',
                    borderRadius: 99,
                    background: `linear-gradient(90deg, ${C.memo}, ${C.ok})`,
                  }}
                />
              </div>
              <span style={{ width: 136, textAlign: 'right', fontFamily: FONT.mono, fontSize: 23, color: C.ok, fontWeight: 700 }}>
                {animCalls} calls
              </span>
            </div>
          </div>

          <div
            style={{
              flex: '0 0 320px',
              paddingLeft: 30,
              borderLeft: `1px solid ${C.border}`,
              fontSize: 21,
              color: C.muted,
              lineHeight: 1.5,
            }}
          >
            Primitive <span style={{ fontFamily: FONT.mono, color: C.memo, fontWeight: 700 }}>byte[][]</span> costs{' '}
            <strong style={{ color: C.ivory }}>1 B / cell</strong> — zero Java object boxing overhead.
          </div>
        </div>
      )}
    </div>
  );
};
