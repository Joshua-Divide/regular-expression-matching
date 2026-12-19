import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C, FONT, clamp01, easeInOutCubic, easeOutCubic, lerp, prog } from '../theme';
import { T } from '../semanticTex';
import { KaTeX, SemanticKey } from '../components/KaTeX';
import { QuadArrow, StraightArrow } from '../components/MotionArrows';

// Exact mathematically verified DP table for s = "aab", p = "c*a*b"
const DP_TABLE: boolean[][] = [
  // ε      c      *      a      *      b
  [true,  false, true,  false, true,  false], // Row 0 (ε)
  [false, false, false, true,  true,  false], // Row 1 ('a')
  [false, false, false, false, true,  false], // Row 2 ('a')
  [false, false, false, false, false, true],  // Row 3 ('b')
];

const S_HDR = ['ε', 'a', 'a', 'b'];
const P_HDR = ['ε', 'c', '*', 'a', '*', 'b'];

// ═════════════════════════════════════════════════════════════════════════════
// ACT 5: METHOD 3 — BOTTOM-UP 2D DP MATRIX (2139 frames @ 30fps)
// Beats: 0 -> 8..542, 1 -> 551..1064, 2 -> 1072..1573, 3 -> 1582..2122
// ═════════════════════════════════════════════════════════════════════════════
export const Act05BottomUp2DDP: React.FC = () => {
  const frame = useCurrentFrame();

  // Grid geometry — airy with generous 36px vertical & 24px horizontal arrow corridors!
  const gridLeft = 158;
  const gridTop = 212;
  const cellW = 134;
  const cellH = 128;
  const boxW = 108;
  const boxH = 88;
  const cx = (j: number) => gridLeft + j * cellW + boxW / 2;
  const cy = (i: number) => gridTop + i * cellH + boxH / 2;

  // Reveal timing synchronized to narration beats
  const baseReveal = easeOutCubic(prog(frame, 555, 28));
  const row0Arc1 = easeOutCubic(prog(frame, 640, 44)); // (0,0) -> (0,2)
  const row0Arc2 = easeOutCubic(prog(frame, 755, 44)); // (0,2) -> (0,4)

  // Row-by-row fill during Beat 2 (1072..1573)
  const row1Fill = prog(frame, 1085, 85);
  const orGateFocus = easeOutCubic(prog(frame, 1170, 44)); // spotlight dp[1][4]
  const orGateSkipArr = easeOutCubic(prog(frame, 1215, 42));
  const orGateEatArr = easeOutCubic(prog(frame, 1275, 42));
  const row2Fill = prog(frame, 1380, 75);
  const row3Fill = prog(frame, 1465, 75);
  const finalDiagArr = easeOutCubic(prog(frame, 1510, 44)); // (2,4) -> (3,5)

  // Beat 3: Emerald backtrack path + "Did Row 3 ever read Row 0 or Row 1?" dim-out!
  const bt1 = easeOutCubic(prog(frame, 1605, 30)); // (0,0)->(0,2)
  const bt2 = easeOutCubic(prog(frame, 1635, 30)); // (0,2)->(0,4)
  const bt3 = easeOutCubic(prog(frame, 1665, 30)); // (0,4)->(1,4)
  const bt4 = easeOutCubic(prog(frame, 1695, 30)); // (1,4)->(2,4)
  const bt5 = easeOutCubic(prog(frame, 1725, 30)); // (2,4)->(3,5)
  const foldHint = easeInOutCubic(prog(frame, 1875, 55)); // dims Rows 0 & 1 to motivate 1D!

  const isCellRevealed = (i: number, j: number): boolean => {
    if (i === 0) {
      if (j === 0) return frame >= 555;
      if (j === 1) return frame >= 610;
      if (j === 2) return frame >= 675;
      if (j === 3) return frame >= 730;
      if (j === 4) return frame >= 790;
      return frame >= 840;
    }
    if (i === 1) return row1Fill * 6 > j;
    if (i === 2) return row2Fill * 6 > j;
    return row3Fill * 6 > j;
  };

  const winSet = new Set(['0,0', '0,2', '0,4', '1,4', '2,4', '3,5']);

  // Strictly semantic LaTeX master recurrence — ZERO colored brackets/operators/numbers!
  const masterTex = `${T.dp2(T.i(), T.j())} = \\begin{cases}
    ${T.dp2(T.i(), `${T.j()} - 2`)} \\lor (${T.match()} \\land ${T.dp2(`${T.i()} - 1`, T.j())}) & \\text{if } ${T.pAt(`${T.j()} - 1`)} = ${T.star()} \\\\[8pt]
    ${T.match()} \\land ${T.dp2(`${T.i()} - 1`, `${T.j()} - 1`)} & \\text{otherwise}
  \\end{cases}`;

  const row0Tex = `${T.dp2('0', '0')} = ${T.ok()}, \\qquad ${T.dp2('0', T.j())} = ${T.dp2('0', `${T.j()} - 2`)}`;
  const liveGateTex = `${T.dp2('1', '4')} = ${T.bad('F')} \\lor (${T.ok('T')} \\land ${T.ok('T')}) = ${T.ok()}`;

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {/* Clean Floating Title */}
      <div style={{ position: 'absolute', left: 68, top: 42, display: 'flex', alignItems: 'baseline', gap: 18 }}>
        <span style={{ fontSize: 36, fontWeight: 800, color: C.ink, letterSpacing: '-0.02em' }}>
          Method 3 · Bottom-Up 2D Dynamic Programming
        </span>
        <span style={{ fontFamily: FONT.mono, fontSize: 18, color: C.dp, fontWeight: 700 }}>
          Zero recursion stack · Sequential prefix table
        </span>
      </div>

      {/* LEFT FULL-HEIGHT MATRIX STAGE */}
      <div style={{ position: 'absolute', left: gridLeft, top: gridTop }}>
        {/* Column Headers */}
        {P_HDR.map((ch, j) => (
          <div
            key={`ph-${j}`}
            style={{
              position: 'absolute',
              left: j * cellW,
              top: -66,
              width: boxW,
              textAlign: 'center',
              fontFamily: FONT.mono,
            }}
          >
            <div
              style={{
                fontSize: 26,
                fontWeight: 800,
                color: ch === '*' ? C.star : ch === 'ε' ? C.muted : C.p,
              }}
            >
              {ch}
            </div>
            <div style={{ fontSize: 14, color: C.j, fontWeight: 700 }}>
              <span style={{ color: C.neutral }}>j = </span>
              {j}
            </div>
          </div>
        ))}

        {/* Row Headers + Cells */}
        {DP_TABLE.map((row, i) => {
          const rowDimmed = foldHint > 0.05 && i <= 1;
          const rowOp = rowDimmed ? lerp(1, 0.22, foldHint) : 1;
          return (
            <React.Fragment key={`r-${i}`}>
              <div
                style={{
                  position: 'absolute',
                  left: -94,
                  top: i * cellH + 18,
                  width: 78,
                  textAlign: 'right',
                  fontFamily: FONT.mono,
                  opacity: rowOp,
                }}
              >
                <div style={{ fontSize: 26, fontWeight: 800, color: i === 0 ? C.muted : C.s }}>
                  {S_HDR[i]}
                </div>
                <div style={{ fontSize: 14, color: C.i, fontWeight: 700 }}>
                  <span style={{ color: C.neutral }}>i = </span>
                  {i}
                </div>
              </div>

              {row.map((val, j) => {
                const rev = isCellRevealed(i, j);
                const isOrFocus = i === 1 && j === 4 && frame >= 1170 && frame < 1460;
                const isAnswer = i === 3 && j === 5 && rev;
                const onWinPath = bt5 > 0.2 && winSet.has(`${i},${j}`);

                const border = isAnswer || onWinPath
                  ? C.ok
                  : isOrFocus
                  ? C.dp
                  : rev && val
                  ? `${C.ok}75`
                  : C.border;
                const bg = isAnswer || onWinPath
                  ? `${C.ok}24`
                  : isOrFocus
                  ? `${C.dp}24`
                  : rev && val
                  ? `${C.ok}12`
                  : C.surface;

                return (
                  <div
                    key={`c-${i}-${j}`}
                    style={{
                      position: 'absolute',
                      left: j * cellW,
                      top: i * cellH,
                      width: boxW,
                      height: boxH,
                      borderRadius: 14,
                      background: bg,
                      border: `2.4px solid ${border}`,
                      boxShadow:
                        isOrFocus || isAnswer
                          ? `0 0 28px ${isAnswer ? C.ok : C.dp}44`
                          : undefined,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontFamily: FONT.mono,
                      fontSize: 32,
                      fontWeight: 800,
                      color: !rev ? C.dim : val ? C.ok : C.muted,
                      opacity: rowOp * (i === 0 && j === 0 ? 0.35 + 0.65 * baseReveal : 1),
                    }}
                  >
                    {rev ? (val ? 'T' : 'F') : '·'}
                  </div>
                );
              })}
            </React.Fragment>
          );
        })}

        {/* Bracket around Rows 2 & 3 at end of Beat 3: "ONLY 2 ROWS NEEDED!" */}
        {foldHint > 0.05 && (
          <div
            style={{
              position: 'absolute',
              left: -102,
              top: 2 * cellH - 14,
              width: 5 * cellW + boxW + 114,
              height: cellH + boxH + 28,
              borderRadius: 18,
              border: `2.5px dashed ${C.dp}`,
              background: `${C.dp}0B`,
              opacity: foldHint,
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                position: 'absolute',
                right: 16,
                bottom: -36,
                fontFamily: FONT.mono,
                fontSize: 18,
                fontWeight: 800,
                color: C.dp,
              }}
            >
              Rows 0 &amp; 1 are NEVER read again → Why store m + 1 rows?
            </div>
          </div>
        )}
      </div>

      {/* FULL-CANVAS SVG OVERLAY FOR EXACT BORDER-CLIPPED ARROWS */}
      <svg
        width={1920}
        height={988}
        viewBox="0 0 1920 988"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'visible' }}
      >
        {/* Row 0 Star-Skip Arches: (0,0)->(0,2) and (0,2)->(0,4) cleanly during Beat 1 only */}
        {frame < 1072 && (
          <>
            <QuadArrow
              p0={{ x: cx(0), y: cy(0) + boxH / 2 + 2 }}
              p1={{ x: (cx(0) + cx(2)) / 2, y: cy(0) + boxH / 2 + 54 }}
              p2={{ x: cx(2) - 4, y: cy(0) + boxH / 2 + 4 }}
              progress={row0Arc1}
              color={C.star}
              strokeWidth={3.2}
              label="c* = 0×"
              labelOffset={{ x: 0, y: 12 }}
              glow
            />
            <QuadArrow
              p0={{ x: cx(2) + 4, y: cy(0) + boxH / 2 + 2 }}
              p1={{ x: (cx(2) + cx(4)) / 2, y: cy(0) + boxH / 2 + 54 }}
              p2={{ x: cx(4) - 4, y: cy(0) + boxH / 2 + 4 }}
              progress={row0Arc2}
              color={C.star}
              strokeWidth={3.2}
              label="a* = 0×"
              labelOffset={{ x: 0, y: 12 }}
              glow
            />
          </>
        )}

        {/* Live OR-Gate Arrows into dp[1][4] during Beat 2 — clean 40px corridor! */}
        {frame >= 1200 && frame < 1575 && (
          <>
            <QuadArrow
              p0={{ x: cx(2), y: cy(1) + boxH / 2 + 2 }}
              p1={{ x: (cx(2) + cx(4)) / 2, y: cy(1) + boxH / 2 + 60 }}
              p2={{ x: cx(4) - 6, y: cy(1) + boxH / 2 + 4 }}
              progress={orGateSkipArr}
              color={C.star}
              strokeWidth={3.0}
              dashed
              label="0× skip (F)"
              labelOffset={{ x: 0, y: 12 }}
            />
            <StraightArrow
              p0={{ x: cx(4), y: cy(0) + boxH / 2 + 2 }}
              p1={{ x: cx(4), y: cy(1) - boxH / 2 - 4 }}
              progress={orGateEatArr}
              color={C.p}
              strokeWidth={3.6}
              label="1+× eat (T)"
              labelOffset={{ x: 74, y: 0 }}
              glow
            />
          </>
        )}

        {/* Final Diagonal Arrow into dp[3][5] */}
        {frame >= 1500 && frame < 1595 && (
          <StraightArrow
            p0={{ x: cx(4) + boxW / 2 - 2, y: cy(2) + boxH / 2 - 2 }}
            p1={{ x: cx(5) - boxW / 2 + 2, y: cy(3) - boxH / 2 - 2 }}
            progress={finalDiagArr}
            color={C.dp}
            strokeWidth={3.6}
            label="'b' = 'b'"
            labelOffset={{ x: 56, y: -12 }}
            glow
          />
        )}

        {/* Beat 3: Animated Emerald Winning Derivation Path */}
        {frame >= 1600 && (
          <g opacity={lerp(1, 0.32, foldHint)}>
            <QuadArrow
              p0={{ x: cx(0), y: cy(0) - boxH / 2 - 2 }}
              p1={{ x: (cx(0) + cx(2)) / 2, y: cy(0) - boxH / 2 - 48 }}
              p2={{ x: cx(2) - 4, y: cy(0) - boxH / 2 - 4 }}
              progress={bt1}
              color={C.ok}
              strokeWidth={3.6}
              glow
            />
            <QuadArrow
              p0={{ x: cx(2) + 4, y: cy(0) - boxH / 2 - 2 }}
              p1={{ x: (cx(2) + cx(4)) / 2, y: cy(0) - boxH / 2 - 48 }}
              p2={{ x: cx(4) - 4, y: cy(0) - boxH / 2 - 4 }}
              progress={bt2}
              color={C.ok}
              strokeWidth={3.6}
              glow
            />
            <StraightArrow
              p0={{ x: cx(4), y: cy(0) + boxH / 2 + 2 }}
              p1={{ x: cx(4), y: cy(1) - boxH / 2 - 4 }}
              progress={bt3}
              color={C.ok}
              strokeWidth={3.6}
              glow
            />
            <StraightArrow
              p0={{ x: cx(4), y: cy(1) + boxH / 2 + 2 }}
              p1={{ x: cx(4), y: cy(2) - boxH / 2 - 4 }}
              progress={bt4}
              color={C.ok}
              strokeWidth={3.6}
              glow
            />
            <StraightArrow
              p0={{ x: cx(4) + boxW / 2 - 2, y: cy(2) + boxH / 2 - 2 }}
              p1={{ x: cx(5) - boxW / 2 + 2, y: cy(3) - boxH / 2 - 2 }}
              progress={bt5}
              color={C.ok}
              strokeWidth={3.8}
              glow
            />
          </g>
        )}
      </svg>

      {/* RIGHT COLUMN: STRICT SEMANTIC LATEX & LIVE OR-GATE BREAKDOWN */}
      <div
        style={{
          position: 'absolute',
          left: 1002,
          right: 44,
          top: 124,
          display: 'flex',
          flexDirection: 'column',
          gap: 24,
        }}
      >
        <SemanticKey keys={['dp', 'i', 'j', 'p', 'star', 'match']} />

        <div
          style={{
            padding: '24px 24px',
            borderRadius: 18,
            background: C.bgSoft,
            border: `1px solid ${C.border}`,
            display: 'flex',
            flexDirection: 'column',
            gap: 20,
          }}
        >
          <KaTeX tex={masterTex} size={22} />
          <div style={{ height: 1, background: C.border }} />
          <KaTeX tex={row0Tex} size={22} />
        </div>

        {/* Live Boolean OR-Gate Evaluator */}
        <div
          style={{
            padding: '24px 26px',
            borderRadius: 18,
            background: `${C.dp}0F`,
            border: `1.5px solid ${C.dp}55`,
            opacity: 0.25 + 0.75 * orGateFocus,
            transform: `translateY(${lerp(18, 0, orGateFocus)}px)`,
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
          }}
        >
          <div style={{ fontSize: 19, fontWeight: 800, color: C.dp }}>
            Live Star OR-Gate at{' '}
            <span style={{ fontFamily: FONT.mono }}>
              dp[<span style={{ color: C.i }}>1</span>][<span style={{ color: C.j }}>4</span>]
            </span>
          </div>
          <div style={{ display: 'flex', gap: 16 }}>
            <div style={{ flex: 1, padding: '12px 16px', borderRadius: 12, background: C.surface, border: `1px solid ${C.star}55` }}>
              <div style={{ fontFamily: FONT.mono, fontSize: 14, color: C.star, fontWeight: 700 }}>
                0× SKIP (j - 2)
              </div>
              <div style={{ fontFamily: FONT.mono, fontSize: 19, color: C.bad, fontWeight: 800, marginTop: 4 }}>
                dp[1][2] = FALSE
              </div>
            </div>
            <div style={{ flex: 1, padding: '12px 16px', borderRadius: 12, background: C.surface, border: `1px solid ${C.p}66` }}>
              <div style={{ fontFamily: FONT.mono, fontSize: 14, color: C.p, fontWeight: 700 }}>
                1+× EAT (i - 1)
              </div>
              <div style={{ fontFamily: FONT.mono, fontSize: 19, color: C.ok, fontWeight: 800, marginTop: 4 }}>
                &apos;a&apos; = &apos;a&apos; ∧ dp[0][4] = TRUE
              </div>
            </div>
          </div>
          <div style={{ marginTop: 6, textAlign: 'center' }}>
            <KaTeX tex={liveGateTex} size={27} />
          </div>
        </div>
      </div>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// ACT 6: METHOD 4 — 1D SPACE-OPTIMIZED ROLLING DP (1687 frames @ 30fps)
// Beats: 0 -> 8..550, 1 -> 559..1094, 2 -> 1102..1670
// SIGNATURE MORPH: 2D Matrix rows 0..1 collapse vertically to 0 -> zooms into
//                  ONE live 1D row + sliding prevDiag / temp scalar registers!
// ═════════════════════════════════════════════════════════════════════════════
export const Act06Rolling1DDP: React.FC = () => {
  const frame = useCurrentFrame();

  // Beat 0: Collapse rows 0 & 1 away (frames 40..150) while expanding Ghost Row 1 + Live Row 2
  const foldT = easeInOutCubic(prog(frame, 45, 78));

  // Beat 1: Cursor slides smoothly across j = 1 -> 2 -> 3 (frames 560..1080), then locks on j = 3 for Stale T->F demo!
  const jFloat =
    frame < 560
      ? 1
      : frame < 740
      ? lerp(1, 2, easeInOutCubic(prog(frame, 610, 52)))
      : frame < 940
      ? lerp(2, 3, easeInOutCubic(prog(frame, 810, 52)))
      : 3;

  const activeJ = Math.round(jFloat);
  const isStaleMoment = frame >= 1110;
  const staleClear = easeOutCubic(prog(frame, 1145, 42));

  // Geometry for Ghost Row (Row 1: [F, F, F, T, T, F]) and Live Row (Row 2 being computed in-place)
  const rowLeft = 108;
  const cellW = 148;
  const cellH = 102;
  const ghostY = lerp(310, 260, foldT);
  const liveY = lerp(455, 505, foldT);

  const cellCenterX = (j: number) => rowLeft + j * cellW + (cellW - 14) / 2;

  const ghostVals = DP_TABLE[1]; // Row 1: [F, F, F, T, T, F]
  const liveVals = (j: number): boolean => {
    if (j < activeJ) return DP_TABLE[2][j];
    if (j === activeJ) {
      // At j=3, show stale TRUE before overwrite, then FALSE once cleared!
      if (j === 3 && (!isStaleMoment || staleClear < 0.5)) return true;
      return DP_TABLE[2][j];
    }
    return DP_TABLE[1][j]; // untouched columns still hold Row 1!
  };

  // Sliding register coordinates tracking jFloat smoothly!
  const activeCX = rowLeft + jFloat * cellW + (cellW - 14) / 2;
  const diagCX = rowLeft + (jFloat - 1) * cellW + (cellW - 14) / 2;

  const diagArrowProg = easeOutCubic(prog(frame, 660, 40));
  const snapArrowProg = easeOutCubic(prog(frame, 700, 40));
  const l1BadgeIn = easeOutCubic(prog(frame, 290, 40));

  // Strictly semantic LaTeX protocol (dp teal, prevDiag rose, temp mint, j orange, i cyan, match emerald — ALL ops/brackets NEUTRAL!)
  const snapTex = `${T.temp()} \\leftarrow ${T.dp1(T.j())} \\quad (\\text{old } ${T.dp2(`${T.i()} - 1`, T.j())})`;
  const updateTex = `${T.dp1(T.j())} = \\begin{cases}
    ${T.dp1(`${T.j()} - 2`)} \\lor (${T.match()} \\land ${T.temp()}) & ${T.pAt(`${T.j()} - 1`)} = ${T.star()} \\\\[6pt]
    ${T.match()} \\land ${T.prevDiag()} & \\text{otherwise}
  \\end{cases}`;
  const shiftTex = `${T.prevDiag()} \\leftarrow ${T.temp()}`;
  const spaceGainTex = `O(${T.m()} \\cdot ${T.n()}) \\;\\longrightarrow\\; \\Theta(${T.n()}) \\;\\le\\; 21\\text{ bytes}`;

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {/* Clean Floating Title */}
      <div style={{ position: 'absolute', left: 68, top: 42, display: 'flex', alignItems: 'baseline', gap: 18 }}>
        <span style={{ fontSize: 36, fontWeight: 800, color: C.ink, letterSpacing: '-0.02em' }}>
          Method 4 · 1D Space-Optimized Rolling DP
        </span>
        <span style={{ fontFamily: FONT.mono, fontSize: 18, color: C.ok, fontWeight: 700 }}>
          Fold m + 1 rows into ONE L1-cache array
        </span>
      </div>

      {/* Collapsed Row 0 Ghost fading & shrinking away smoothly during Beat 0 */}
      {foldT < 0.98 && (
        <div
          style={{
            position: 'absolute',
            left: rowLeft,
            top: lerp(185, 240, foldT),
            opacity: 1 - foldT,
            transform: `scaleY(${1 - foldT})`,
            transformOrigin: 'center bottom',
            display: 'flex',
            gap: 14,
          }}
        >
          {DP_TABLE[0].map((v, j) => (
            <div
              key={`c0-${j}`}
              style={{
                width: cellW - 14,
                height: 76,
                borderRadius: 12,
                background: C.surface,
                border: `1.5px solid ${C.border}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: FONT.mono,
                fontSize: 24,
                color: C.dim,
              }}
            >
              {v ? 'T' : 'F'}
            </div>
          ))}
        </div>
      )}

      {/* GHOST REFERENCE ROW (Row i - 1 = 1 — conceptually gone from RAM!) */}
      <div style={{ position: 'absolute', left: rowLeft, top: ghostY - 34, fontFamily: FONT.mono, fontSize: 15, color: C.muted }}>
        GHOST REFERENCE · PREVIOUS ROW <span style={{ color: C.i, fontWeight: 700 }}>i = 1</span> (NOT STORED IN RAM)
      </div>
      {ghostVals.map((v, j) => {
        const isDiagSrc = j === activeJ - 1 && frame >= 560;
        const isTempSrc = j === activeJ && frame >= 560;
        const bd = isDiagSrc ? C.prevDiag : isTempSrc ? C.temp : C.border;
        return (
          <div
            key={`g-${j}`}
            style={{
              position: 'absolute',
              left: rowLeft + j * cellW,
              top: ghostY,
              width: cellW - 14,
              height: cellH,
              borderRadius: 14,
              background: isDiagSrc ? `${C.prevDiag}18` : isTempSrc ? `${C.temp}16` : C.bgSoft,
              border: `2px ${isDiagSrc || isTempSrc ? 'solid' : 'dashed'} ${bd}`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: FONT.mono,
              opacity: 0.85,
            }}
          >
            <span style={{ fontSize: 14, color: C.muted }}>
              <span style={{ color: C.j }}>{j}</span>:{P_HDR[j]}
            </span>
            <span style={{ fontSize: 30, fontWeight: 800, color: v ? C.ok : C.muted, marginTop: 2 }}>
              {v ? 'T' : 'F'}
            </span>
            {isDiagSrc && (
              <span style={{ fontSize: 12.5, color: C.prevDiag, fontWeight: 800, marginTop: 2 }}>prevDiag</span>
            )}
            {isTempSrc && (
              <span style={{ fontSize: 12.5, color: C.temp, fontWeight: 800, marginTop: 2 }}>temp</span>
            )}
          </div>
        );
      })}

      {/* LIVE IN-PLACE 1D ARRAY: boolean[6] dp (label placed cleanly BELOW array so arrow corridor stays 100% clear!) */}
      <div style={{ position: 'absolute', left: rowLeft, top: liveY + cellH + 22, fontFamily: FONT.mono, fontSize: 15.5, color: C.dp, fontWeight: 700 }}>
        LIVE IN-PLACE MEMORY · boolean[6] dp · Sweeping Row <span style={{ color: C.i }}>i = 2 (&apos;a&apos;)</span>
      </div>
      {P_HDR.map((ch, j) => {
        const v = liveVals(j);
        const isCur = j === activeJ;
        const isNewZone = j < activeJ || (isCur && isStaleMoment && staleClear >= 0.5);
        const isClearedTrap = isCur && j === 3 && isStaleMoment && staleClear >= 0.5;
        const border = isClearedTrap
          ? C.bad
          : isCur
          ? C.dp
          : isNewZone
          ? `${C.dp}88`
          : `${C.p}66`;
        return (
          <div
            key={`l-${j}`}
            style={{
              position: 'absolute',
              left: rowLeft + j * cellW,
              top: liveY,
              width: cellW - 14,
              height: cellH + 10,
              borderRadius: 14,
              background: isClearedTrap ? `${C.bad}24` : isCur ? `${C.dp}1E` : C.surface,
              border: `2.6px solid ${border}`,
              boxShadow: isClearedTrap
                ? `0 0 32px ${C.bad}55`
                : isCur
                ? `0 0 26px ${C.dp}44`
                : undefined,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: FONT.mono,
            }}
          >
            <span style={{ fontSize: 14, color: C.muted }}>
              <span style={{ color: C.j, fontWeight: 700 }}>{j}</span>:{ch}
            </span>
            <span
              style={{
                fontSize: isClearedTrap ? 26 : 32,
                fontWeight: 800,
                color: isClearedTrap ? C.bad : v ? C.ok : C.muted,
                marginTop: 2,
              }}
            >
              {isClearedTrap ? 'T→F' : v ? 'T' : 'F'}
            </span>
            <span
              style={{
                fontSize: 12.5,
                fontWeight: 700,
                color: isClearedTrap ? C.bad : isNewZone ? C.dp : C.p,
                marginTop: 3,
              }}
            >
              {isClearedTrap ? 'CLEARED!' : isNewZone ? 'Row 2' : 'Row 1'}
            </span>
          </div>
        );
      })}

      {/* EXACT FLUSH ARROWS FROM GHOST ROW -> LIVE ROW */}
      <svg
        width={1920}
        height={988}
        viewBox="0 0 1920 988"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'visible' }}
      >
        {/* Diagonal prevDiag arrow: EXACTLY from Ghost[j-1] bottom-center -> Live[j] top-center! */}
        <StraightArrow
          p0={{ x: diagCX + 18, y: ghostY + cellH + 4 }}
          p1={{ x: activeCX - 18, y: liveY - 6 }}
          progress={diagArrowProg}
          color={C.prevDiag}
          strokeWidth={3.4}
          dashed
          label={`prevDiag = ${ghostVals[Math.max(0, activeJ - 1)] ? 'T' : 'F'}`}
          labelOffset={{ x: -72, y: 0 }}
          glow
        />
        {/* Vertical temp snapshot arrow: Ghost[j] bottom-center -> Live[j] top-center */}
        <StraightArrow
          p0={{ x: activeCX + 10, y: ghostY + cellH + 4 }}
          p1={{ x: activeCX + 10, y: liveY - 6 }}
          progress={snapArrowProg}
          color={C.temp}
          strokeWidth={3.0}
          label={`temp = ${ghostVals[activeJ] ? 'T' : 'F'}`}
          labelOffset={{ x: 76, y: 0 }}
        />
      </svg>

      {/* BOTTOM LEFT: L1 CACHE OPTIMALITY CALLOUT ("DOES IT IMPROVE?") */}
      <div
        style={{
          position: 'absolute',
          left: rowLeft,
          top: 684,
          width: 874,
          padding: '22px 28px',
          borderRadius: 18,
          background: `${C.ok}10`,
          border: `1.5px solid ${C.ok}55`,
          opacity: l1BadgeIn,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 24,
        }}
      >
        <div>
          <div style={{ fontSize: 16, fontWeight: 800, color: C.ok, marginBottom: 6 }}>
            DOES FOLDING TO 1D IMPROVE PERFORMANCE?
          </div>
          <KaTeX tex={spaceGainTex} size={26} />
        </div>
        <div style={{ fontSize: 17, color: C.neutral, maxWidth: 330, lineHeight: 1.45 }}>
          Entire array + 2 scalar registers fit inside <strong style={{ color: C.ok }}>1 L1 CPU cache line</strong> (64 B) — zero 2D heap allocation!
        </div>
      </div>

      {/* RIGHT COLUMN: STRICT SEMANTIC 3-STEP PROTOCOL + CRITICAL BUG GUARD */}
      <div
        style={{
          position: 'absolute',
          left: 1055,
          right: 54,
          top: 124,
          display: 'flex',
          flexDirection: 'column',
          gap: 22,
        }}
      >
        <SemanticKey keys={['dp', 'j', 'prevDiag', 'temp', 'match', 'star']} />

        <div
          style={{
            padding: '24px 26px',
            borderRadius: 18,
            background: C.bgSoft,
            border: `1px solid ${C.border}`,
            display: 'flex',
            flexDirection: 'column',
            gap: 20,
          }}
        >
          <div style={{ fontFamily: FONT.mono, fontSize: 15, color: C.temp, fontWeight: 700 }}>
            1. SNAPSHOT BEFORE OVERWRITE
          </div>
          <KaTeX tex={snapTex} size={24} />
          <div style={{ height: 1, background: C.border }} />

          <div style={{ fontFamily: FONT.mono, fontSize: 15, color: C.dp, fontWeight: 700 }}>
            2. COMPUTE NEW CELL IN-PLACE
          </div>
          <KaTeX tex={updateTex} size={24} />
          <div style={{ height: 1, background: C.border }} />

          <div style={{ fontFamily: FONT.mono, fontSize: 15, color: C.prevDiag, fontWeight: 700 }}>
            3. ROTATE DIAGONAL REGISTER FOR NEXT COLUMN
          </div>
          <KaTeX tex={shiftTex} size={25} />
        </div>

        {/* Stale T -> F Bug Alert emerging during Beat 2 */}
        <div
          style={{
            padding: '20px 24px',
            borderRadius: 18,
            background: `${C.bad}14`,
            border: `1.5px solid ${C.bad}77`,
            opacity: 0.25 + 0.75 * staleClear,
            transform: `translateY(${lerp(18, 0, staleClear)}px)`,
          }}
        >
          <div style={{ fontSize: 19, fontWeight: 800, color: C.bad, marginBottom: 8 }}>
            Critical 1D Guard: Clear Stale TRUE → FALSE!
          </div>
          <div style={{ fontSize: 17.5, color: C.neutral, lineHeight: 1.5 }}>
            In 1D DP, <span style={{ fontFamily: FONT.mono, color: C.dp }}>dp</span>[
            <span style={{ fontFamily: FONT.mono, color: C.j }}>3</span>] still holds{' '}
            <span style={{ fontFamily: FONT.mono, color: C.ok, fontWeight: 700 }}>TRUE</span> from Row 1. Always assign{' '}
            <span style={{ fontFamily: FONT.mono, color: C.bad, fontWeight: 700 }}>false</span> explicitly on mismatch!
          </div>
        </div>
      </div>
    </div>
  );
};
