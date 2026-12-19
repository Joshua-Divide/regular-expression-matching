import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C, FONT, clamp01, easeInOutCubic, easeOutCubic, lerp, prog } from '../theme';
import { T } from '../semanticTex';
import { KaTeX, SemanticKey } from '../components/KaTeX';
import { QuadArrow, StraightArrow } from '../components/MotionArrows';

// Exact verified DP matrix for s = "aab", p = "c*a*b"
const DP_TABLE: boolean[][] = [
  [true,  false, true,  false, true,  false], // Row 0 (ε)
  [false, false, false, true,  true,  false], // Row 1 ('a')
  [false, false, false, false, true,  false], // Row 2 ('a')
  [false, false, false, false, false, true],  // Row 3 ('b')
];

const S_HDR = ['ε', 'a', 'a', 'b'];
const P_HDR = ['ε', 'c', '*', 'a', '*', 'b'];

// ═════════════════════════════════════════════════════════════════════════════
// ACT 5: METHOD 3 — BOTTOM-UP 2D DP (2139 frames @ 30fps)
// Beats: 0 -> 8..542, 1 -> 551..1064, 2 -> 1072..1573, 3 -> 1582..2122
// DYNAMIC SEQUENTIAL CHOREOGRAPHY:
//   Beat 0: HUGE Full-Screen Master Recurrence (42px KaTeX!) so viewer absorbs it cleanly!
//   Beat 1-3: Formula glides into crisp compact top reference -> 2D Matrix EXPANDS FULL-CANVAS
//             with MASSIVE 70px horizontal & 64px vertical arrow corridors!
// ═════════════════════════════════════════════════════════════════════════════
export const Act05BottomUp2DDP: React.FC = () => {
  const frame = useCurrentFrame();

  // Smooth transition from Beat 0 Hero Formula -> Beat 1..3 Full-Screen Matrix!
  const dockT = easeInOutCubic(prog(frame, 520, 52));
  const matIn = easeOutCubic(prog(frame, 545, 38));

  // MASSIVE FULL-CANVAS MATRIX GEOMETRY (6 cols × 226px = 1356px wide centered!)
  // Cell box = 152 × 100 -> leaves HUGE 74px horizontal & 68px vertical arrow corridors!!
  const gridLeft = 310;
  const gridTop = 262;
  const cellW = 226;
  const cellH = 168;
  const boxW = 152;
  const boxH = 100;
  const cx = (j: number) => gridLeft + j * cellW + boxW / 2;
  const cy = (i: number) => gridTop + i * cellH + boxH / 2;

  const baseReveal = easeOutCubic(prog(frame, 565, 30));
  const row0Arc1 = easeOutCubic(prog(frame, 645, 44));
  const row0Arc2 = easeOutCubic(prog(frame, 765, 44));

  const row1Fill = prog(frame, 1085, 85);
  const orGateSkipArr = easeOutCubic(prog(frame, 1205, 44));
  const orGateEatArr = easeOutCubic(prog(frame, 1270, 44));
  const row2Fill = prog(frame, 1385, 75);
  const row3Fill = prog(frame, 1465, 75);
  const finalDiagArr = easeOutCubic(prog(frame, 1510, 44));

  const bt1 = easeOutCubic(prog(frame, 1605, 30));
  const bt2 = easeOutCubic(prog(frame, 1635, 30));
  const bt3 = easeOutCubic(prog(frame, 1665, 30));
  const bt4 = easeOutCubic(prog(frame, 1695, 30));
  const bt5 = easeOutCubic(prog(frame, 1725, 30));
  const foldHint = easeInOutCubic(prog(frame, 1875, 55));

  const isCellRevealed = (i: number, j: number): boolean => {
    if (i === 0) {
      if (j === 0) return frame >= 565;
      if (j === 1) return frame >= 615;
      if (j === 2) return frame >= 680;
      if (j === 3) return frame >= 735;
      if (j === 4) return frame >= 800;
      return frame >= 850;
    }
    if (i === 1) return row1Fill * 6 > j;
    if (i === 2) return row2Fill * 6 > j;
    return row3Fill * 6 > j;
  };

  const winSet = new Set(['0,0', '0,2', '0,4', '1,4', '2,4', '3,5']);

  const masterTex = `${T.dp2(T.i(), T.j())} = \\begin{cases}
    ${T.dp2(T.i(), `${T.j()} - 2`)} \\lor (${T.match()} \\land ${T.dp2(`${T.i()} - 1`, T.j())}) & \\text{if } ${T.pAt(`${T.j()} - 1`)} = ${T.star()} \\\\[10pt]
    ${T.match()} \\land ${T.dp2(`${T.i()} - 1`, `${T.j()} - 1`)} & \\text{otherwise}
  \\end{cases}`;

  const row0Tex = `${T.dp2('0', '0')} = ${T.ok()}, \\qquad ${T.dp2('0', T.j())} = ${T.dp2('0', `${T.j()} - 2`)}`;
  const liveGateTex = `${T.dp2('1', '4')} = ${T.bad('F')} \\lor (${T.ok('T')} \\land ${T.ok('T')}) = ${T.ok()}`;

  // Dynamic compact reference shown at the top during Matrix Walkthrough
  const topMode =
    frame >= 1860 ? 'fold' : frame >= 1585 ? 'backtrack' : frame >= 1170 && frame < 1500 ? 'orgate' : 'row0';

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {/* PHASE A (Beat 0): HUGE CENTERED MASTER RECURRENCE (Glides cleanly out as Matrix expands!) */}
      {dockT < 0.99 && (
        <div
          style={{
            position: 'absolute',
            left: 110,
            right: 110,
            top: lerp(68, -170, dockT),
            opacity: 1 - dockT,
            transform: `scale(${lerp(1, 0.9, dockT)})`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 32,
          }}
        >
          <div style={{ fontFamily: FONT.serif, fontSize: 58, fontWeight: 600, color: C.ivory }}>
            Method 3 · Bottom-Up 2D Dynamic Programming
          </div>

          <SemanticKey keys={['dp', 'i', 'j', 'p', 'star', 'match']} size={23} />

          <div
            style={{
              width: '100%',
              maxWidth: 1560,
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
            <KaTeX tex={masterTex} size={40} />
            <div style={{ width: '88%', height: 1, background: C.border }} />
            <KaTeX tex={row0Tex} size={34} />
          </div>

          <div style={{ fontSize: 27, color: C.muted, textAlign: 'center' }}>
            Eliminates recursion call-stack overhead — fills every prefix match sequentially in RAM.
          </div>
        </div>
      )}

      {/* PHASE B (Beats 1-3): COMPACT TOP REFERENCE RIBBON */}
      {dockT > 0.15 && (
        <div
          style={{
            position: 'absolute',
            left: 72,
            right: 72,
            top: 26,
            height: 122,
            padding: '0 40px',
            borderRadius: 20,
            background: C.surface,
            border: `1.5px solid ${topMode === 'fold' ? C.dp : C.border}`,
            opacity: clamp01((dockT - 0.15) * 1.4),
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ fontFamily: FONT.serif, fontSize: 32, fontWeight: 600, color: C.ivory }}>
              {topMode === 'fold'
                ? 'Look at the Arrows — Earlier Rows Are Never Read Again!'
                : topMode === 'backtrack'
                ? 'Winning Derivation Path Traced Back to Origin'
                : topMode === 'orgate'
                ? 'Star OR-Gate · Evaluating dp[1][4]'
                : 'Row 0 Base Anchor & Star Cascade'}
            </div>
            <div style={{ fontFamily: FONT.mono, fontSize: 19, color: C.muted, marginTop: 4 }}>
              <span style={{ color: C.s }}>s = &quot;aab&quot;</span> ·{' '}
              <span style={{ color: C.p }}>p = &quot;c*a*b&quot;</span>
            </div>
          </div>

          <div>
            {topMode === 'orgate' ? (
              <KaTeX tex={liveGateTex} size={32} display={false} />
            ) : topMode === 'fold' ? (
              <div style={{ fontFamily: FONT.mono, fontSize: 24, fontWeight: 700, color: C.dp }}>
                Row <span style={{ color: C.i }}>i</span> only depends on Row <span style={{ color: C.i }}>i</span> − 1 → Fold to 1D!
              </div>
            ) : (
              <KaTeX tex={row0Tex} size={30} display={false} />
            )}
          </div>
        </div>
      )}

      {/* FULL-CANVAS MASSIVE 2D DP MATRIX (Clean Dark Cells + Bright Chalk Ivory Values!) */}
      {matIn > 0.01 && (
        <div style={{ position: 'absolute', left: gridLeft, top: gridTop, opacity: matIn }}>
          {/* Column Headers */}
          {P_HDR.map((ch, j) => (
            <div
              key={`ph-${j}`}
              style={{
                position: 'absolute',
                left: j * cellW,
                top: -80,
                width: boxW,
                textAlign: 'center',
                fontFamily: FONT.mono,
              }}
            >
              <div
                style={{
                  fontSize: 34,
                  fontWeight: 700,
                  color: ch === '*' ? C.star : ch === 'ε' ? C.muted : C.p,
                }}
              >
                {ch}
              </div>
              <div style={{ fontSize: 18, color: C.j, fontWeight: 600 }}>
                <span style={{ color: C.muted }}>j = </span>
                {j}
              </div>
            </div>
          ))}

          {/* Row Headers + Cells */}
          {DP_TABLE.map((row, i) => {
            const rowDimmed = foldHint > 0.05 && i <= 1;
            const rowOp = rowDimmed ? lerp(1, 0.2, foldHint) : 1;
            return (
              <React.Fragment key={`r-${i}`}>
                <div
                  style={{
                    position: 'absolute',
                    left: -134,
                    top: i * cellH + 18,
                    width: 106,
                    textAlign: 'right',
                    fontFamily: FONT.mono,
                    opacity: rowOp,
                  }}
                >
                  <div style={{ fontSize: 34, fontWeight: 700, color: i === 0 ? C.muted : C.s }}>
                    {S_HDR[i]}
                  </div>
                  <div style={{ fontSize: 18, color: C.i, fontWeight: 600 }}>
                    <span style={{ color: C.muted }}>i = </span>
                    {i}
                  </div>
                </div>

                {row.map((val, j) => {
                  const rev = isCellRevealed(i, j);
                  const isOrFocus = i === 1 && j === 4 && frame >= 1170 && frame < 1465;
                  const isAnswer = i === 3 && j === 5 && rev;
                  const onWinPath = bt5 > 0.2 && winSet.has(`${i},${j}`);

                  const accent = isAnswer || onWinPath
                    ? C.ok
                    : isOrFocus
                    ? C.dp
                    : rev && val
                    ? `${C.ok}99`
                    : C.border;

                  return (
                    <div
                      key={`c-${i}-${j}`}
                      style={{
                        position: 'absolute',
                        left: j * cellW,
                        top: i * cellH,
                        width: boxW,
                        height: boxH,
                        borderRadius: 18,
                        background: isAnswer || onWinPath || isOrFocus ? C.surfaceHi : C.surface,
                        border: `${isAnswer || onWinPath || isOrFocus ? 3.4 : 2}px solid ${accent}`,
                        boxShadow:
                          isOrFocus || isAnswer
                            ? `0 0 32px ${isAnswer ? C.ok : C.dp}38`
                            : undefined,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontFamily: FONT.mono,
                        fontSize: 42,
                        fontWeight: 700,
                        // CRISP BRIGHT CHALK IVORY FOR T, WARM MUTED FOR F (never muddy green-on-green!)
                        color: !rev ? C.dim : val ? C.ivory : C.muted,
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

          {/* Highlight Frame around Rows 2 & 3 when explaining 2D -> 1D fold */}
          {foldHint > 0.05 && (
            <div
              style={{
                position: 'absolute',
                left: -146,
                top: 2 * cellH - 22,
                width: 5 * cellW + boxW + 174,
                height: cellH + boxH + 44,
                borderRadius: 24,
                border: `3px dashed ${C.dp}`,
                background: `${C.dp}0A`,
                opacity: foldHint,
                pointerEvents: 'none',
              }}
            />
          )}
        </div>
      )}

      {/* MASSIVE DISTANCED ARROWS IN WIDE 68px CORRIDORS */}
      {matIn > 0.01 && (
        <svg
          width={1920}
          height={988}
          viewBox="0 0 1920 988"
          style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: matIn, overflow: 'visible' }}
        >
          {/* Beat 1: Row 0 Star-Skip Arches cleanly cruising inside 68px gap below Row 0! */}
          {frame < 1072 && (
            <>
              <QuadArrow
                p0={{ x: cx(0), y: cy(0) + boxH / 2 + 8 }}
                p1={{ x: (cx(0) + cx(2)) / 2, y: cy(0) + boxH / 2 + 82 }}
                p2={{ x: cx(2) - 8, y: cy(0) + boxH / 2 + 10 }}
                progress={row0Arc1}
                color={C.star}
                strokeWidth={4.2}
                headSize={15}
                label="c* = 0×"
                labelOffset={{ x: 0, y: 24 }}
                labelFontSize={20}
                glow
              />
              <QuadArrow
                p0={{ x: cx(2) + 8, y: cy(0) + boxH / 2 + 8 }}
                p1={{ x: (cx(2) + cx(4)) / 2, y: cy(0) + boxH / 2 + 82 }}
                p2={{ x: cx(4) - 8, y: cy(0) + boxH / 2 + 10 }}
                progress={row0Arc2}
                color={C.star}
                strokeWidth={4.2}
                headSize={15}
                label="a* = 0×"
                labelOffset={{ x: 0, y: 24 }}
                labelFontSize={20}
                glow
              />
            </>
          )}

          {/* Beat 2: Live Star OR-Gate at dp[1][4] — Huge Clear Corridors! */}
          {frame >= 1195 && frame < 1575 && (
            <>
              <QuadArrow
                p0={{ x: cx(2), y: cy(1) + boxH / 2 + 8 }}
                p1={{ x: (cx(2) + cx(4)) / 2, y: cy(1) + boxH / 2 + 86 }}
                p2={{ x: cx(4) - 10, y: cy(1) + boxH / 2 + 10 }}
                progress={orGateSkipArr}
                color={C.star}
                strokeWidth={4.0}
                headSize={15}
                dashed
                label="0× skip (F)"
                labelOffset={{ x: 0, y: 26 }}
                labelFontSize={20}
              />
              <StraightArrow
                p0={{ x: cx(4), y: cy(0) + boxH / 2 + 6 }}
                p1={{ x: cx(4), y: cy(1) - boxH / 2 - 8 }}
                progress={orGateEatArr}
                color={C.p}
                strokeWidth={4.4}
                headSize={15}
                label="1+× eat ('a' = 'a')"
                labelOffset={{ x: 158, y: 0 }}
                labelFontSize={20}
                glow
              />
            </>
          )}

          {/* Final Diagonal Arrow into dp[3][5] */}
          {frame >= 1500 && frame < 1595 && (
            <StraightArrow
              p0={{ x: cx(4) + boxW / 2 + 4, y: cy(2) + boxH / 2 + 2 }}
              p1={{ x: cx(5) - boxW / 2 - 6, y: cy(3) - boxH / 2 - 4 }}
              progress={finalDiagArr}
              color={C.dp}
              strokeWidth={4.4}
              headSize={15}
              label="'b' = 'b'"
              labelOffset={{ x: 96, y: -16 }}
              labelFontSize={20}
              glow
            />
          )}

          {/* Beat 3: Emerald Winning Derivation Path */}
          {frame >= 1600 && (
            <g opacity={lerp(1, 0.35, foldHint)}>
              <QuadArrow
                p0={{ x: cx(0), y: cy(0) + boxH / 2 + 8 }}
                p1={{ x: (cx(0) + cx(2)) / 2, y: cy(0) + boxH / 2 + 72 }}
                p2={{ x: cx(2) - 8, y: cy(0) + boxH / 2 + 10 }}
                progress={bt1}
                color={C.ok}
                strokeWidth={4.4}
                headSize={15}
                glow
              />
              <QuadArrow
                p0={{ x: cx(2) + 8, y: cy(0) + boxH / 2 + 8 }}
                p1={{ x: (cx(2) + cx(4)) / 2, y: cy(0) + boxH / 2 + 72 }}
                p2={{ x: cx(4) - 8, y: cy(0) + boxH / 2 + 10 }}
                progress={bt2}
                color={C.ok}
                strokeWidth={4.4}
                headSize={15}
                glow
              />
              <StraightArrow
                p0={{ x: cx(4), y: cy(0) + boxH / 2 + 6 }}
                p1={{ x: cx(4), y: cy(1) - boxH / 2 - 8 }}
                progress={bt3}
                color={C.ok}
                strokeWidth={4.4}
                headSize={15}
                glow
              />
              <StraightArrow
                p0={{ x: cx(4), y: cy(1) + boxH / 2 + 6 }}
                p1={{ x: cx(4), y: cy(2) - boxH / 2 - 8 }}
                progress={bt4}
                color={C.ok}
                strokeWidth={4.4}
                headSize={15}
                glow
              />
              <StraightArrow
                p0={{ x: cx(4) + boxW / 2 + 4, y: cy(2) + boxH / 2 + 2 }}
                p1={{ x: cx(5) - boxW / 2 - 6, y: cy(3) - boxH / 2 - 4 }}
                progress={bt5}
                color={C.ok}
                strokeWidth={4.6}
                headSize={16}
                glow
              />
            </g>
          )}
        </svg>
      )}
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// ACT 6: METHOD 4 — 1D SPACE-OPTIMIZED ROLLING DP (1687 frames @ 30fps)
// Beats: 0 -> 8..550, 1 -> 559..1094, 2 -> 1102..1670
// FULL-WIDTH CHOREOGRAPHY:
//   Top band: Clean horizontal 3-step semantic protocol (glides in at Beat 1!)
//   Middle: MASSIVE full-width Ghost Row + 190px open arrow corridor + Live 1D Row!
//   Bottom: Spacious L1 Cache Gain -> Critical Stale T->F Guard banner!
// ═════════════════════════════════════════════════════════════════════════════
export const Act06Rolling1DDP: React.FC = () => {
  const frame = useCurrentFrame();

  const foldT = easeInOutCubic(prog(frame, 42, 76));
  const protoIn = easeOutCubic(prog(frame, 555, 44));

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
  const staleClear = easeOutCubic(prog(frame, 1145, 44));

  // MASSIVE FULL-WIDTH 1D ARRAY (6 cells × 254px = 1524px wide centered!)
  const rowLeft = 206;
  const cellW = 254;
  const boxW = 224;
  const cellH = 114;
  const ghostY = lerp(290, 264, foldT);
  const liveY = lerp(475, 565, foldT); // HUGE 187px unobstructed vertical arrow corridor!

  const activeCX = rowLeft + jFloat * cellW + boxW / 2;
  const diagCX = rowLeft + (jFloat - 1) * cellW + boxW / 2;

  const ghostVals = DP_TABLE[1]; // Row 1: [F, F, F, T, T, F]
  const liveVals = (j: number): boolean => {
    if (j < activeJ) return DP_TABLE[2][j];
    if (j === activeJ) {
      if (j === 3 && (!isStaleMoment || staleClear < 0.5)) return true;
      return DP_TABLE[2][j];
    }
    return DP_TABLE[1][j];
  };

  const diagArrowProg = easeOutCubic(prog(frame, 650, 40));
  const snapArrowProg = easeOutCubic(prog(frame, 695, 40));
  const l1BadgeIn = easeOutCubic(prog(frame, 230, 40));

  const snapTex = `${T.temp()} \\leftarrow ${T.dp1(T.j())}`;
  const updateTex = `${T.dp1(T.j())} = ${T.match()} \\land ${T.prevDiag()}`;
  const shiftTex = `${T.prevDiag()} \\leftarrow ${T.temp()}`;
  const spaceGainTex = `O(${T.m()} \\cdot ${T.n()}) \\;\\longrightarrow\\; \\Theta(${T.n()}) \\;\\le\\; 21\\text{ bytes}`;

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {/* TOP BAND: Title (Beat 0) -> Morphs smoothly into Horizontal 3-Step Protocol Reference (Beats 1-2)! */}
      <div
        style={{
          position: 'absolute',
          left: 72,
          right: 72,
          top: 28,
          height: 126,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <div style={{ fontFamily: FONT.serif, fontSize: 44, fontWeight: 600, color: C.ivory }}>
            Method 4 · 1D Rolling DP
          </div>
          <div style={{ fontSize: 21, color: C.muted, marginTop: 4 }}>
            Sweeping Row <span style={{ fontFamily: FONT.mono, color: C.i, fontWeight: 700 }}>i = 2 (&apos;a&apos;)</span> in-place over ONE{' '}
            <span style={{ fontFamily: FONT.mono, color: C.dp, fontWeight: 700 }}>boolean[6]</span> row
          </div>
        </div>

        {/* Clean Horizontal 3-Step Semantic Protocol Pill Strip */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 22,
            opacity: protoIn,
            transform: `translateY(${lerp(-16, 0, protoIn)}px)`,
          }}
        >
          {[
            { step: '1. SNAPSHOT', tex: snapTex, accent: C.temp },
            { step: '2. UPDATE', tex: updateTex, accent: C.dp },
            { step: '3. ROTATE', tex: shiftTex, accent: C.prevDiag },
          ].map((s) => (
            <div
              key={s.step}
              style={{
                padding: '12px 22px',
                borderRadius: 16,
                background: C.surface,
                border: `1.5px solid ${C.border}`,
                borderTop: `4px solid ${s.accent}`,
                textAlign: 'center',
              }}
            >
              <div style={{ fontFamily: FONT.mono, fontSize: 13.5, color: C.muted, fontWeight: 700, marginBottom: 4 }}>
                {s.step}
              </div>
              <KaTeX tex={s.tex} size={24} display={false} />
            </div>
          ))}
        </div>
      </div>

      {/* Collapsing Row 0 shrinking cleanly away in Beat 0 */}
      {foldT < 0.98 && (
        <div
          style={{
            position: 'absolute',
            left: rowLeft,
            top: lerp(180, 245, foldT),
            opacity: (1 - foldT) * 0.7,
            transform: `scaleY(${1 - foldT})`,
            transformOrigin: 'center bottom',
            display: 'flex',
            gap: cellW - boxW,
          }}
        >
          {DP_TABLE[0].map((v, j) => (
            <div
              key={`c0-${j}`}
              style={{
                width: boxW,
                height: 74,
                borderRadius: 14,
                background: C.surface,
                border: `1.5px solid ${C.border}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: FONT.mono,
                fontSize: 28,
                color: C.dim,
              }}
            >
              {v ? 'T' : 'F'}
            </div>
          ))}
        </div>
      )}

      {/* GHOST REFERENCE ROW (Row i - 1 = 1) */}
      <div
        style={{
          position: 'absolute',
          left: rowLeft,
          top: ghostY - 38,
          fontFamily: FONT.mono,
          fontSize: 19,
          color: C.muted,
        }}
      >
        GHOST REFERENCE · PREVIOUS ROW <span style={{ color: C.i, fontWeight: 700 }}>i = 1</span> (FREED FROM RAM)
      </div>
      {ghostVals.map((v, j) => {
        const isDiagSrc = j === activeJ - 1 && frame >= 560;
        const isTempSrc = j === activeJ && frame >= 560;
        const accent = isDiagSrc ? C.prevDiag : isTempSrc ? C.temp : C.border;
        return (
          <div
            key={`g-${j}`}
            style={{
              position: 'absolute',
              left: rowLeft + j * cellW,
              top: ghostY,
              width: boxW,
              height: cellH,
              borderRadius: 18,
              background: isDiagSrc || isTempSrc ? C.surfaceHi : C.surface,
              border: `${isDiagSrc || isTempSrc ? 3 : 2}px ${isDiagSrc || isTempSrc ? 'solid' : 'dashed'} ${accent}`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: FONT.mono,
            }}
          >
            <span style={{ fontSize: 18, color: C.muted }}>
              <span style={{ color: C.j, fontWeight: 700 }}>{j}</span> : {P_HDR[j]}
            </span>
            <span style={{ fontSize: 38, fontWeight: 700, color: v ? C.ivory : C.muted, lineHeight: 1.15 }}>
              {v ? 'T' : 'F'}
            </span>
            {isDiagSrc && (
              <span style={{ fontSize: 16, color: C.prevDiag, fontWeight: 700 }}>prevDiag</span>
            )}
            {isTempSrc && (
              <span style={{ fontSize: 16, color: C.temp, fontWeight: 700 }}>temp</span>
            )}
          </div>
        );
      })}

      {/* LIVE IN-PLACE 1D ARRAY: boolean[6] dp */}
      {P_HDR.map((ch, j) => {
        const v = liveVals(j);
        const isCur = j === activeJ;
        const isNewZone = j < activeJ || (isCur && isStaleMoment && staleClear >= 0.5);
        const isClearedTrap = isCur && j === 3 && isStaleMoment && staleClear >= 0.5;
        const accent = isClearedTrap
          ? C.bad
          : isCur
          ? C.dp
          : isNewZone
          ? `${C.dp}88`
          : `${C.p}77`;

        return (
          <div
            key={`l-${j}`}
            style={{
              position: 'absolute',
              left: rowLeft + j * cellW,
              top: liveY,
              width: boxW,
              height: cellH + 14,
              borderRadius: 18,
              background: isClearedTrap || isCur ? C.surfaceHi : C.surface,
              border: `${isClearedTrap || isCur ? 3.5 : 2}px solid ${accent}`,
              boxShadow: isClearedTrap
                ? `0 0 36px ${C.bad}44`
                : isCur
                ? `0 0 28px ${C.dp}38`
                : undefined,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: FONT.mono,
              overflow: 'hidden',
            }}
          >
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 5, background: accent }} />
            <span style={{ fontSize: 18, color: C.muted, marginTop: 4 }}>
              <span style={{ color: C.j, fontWeight: 700 }}>{j}</span> : {ch}
            </span>
            <span
              style={{
                fontSize: isClearedTrap ? 34 : 40,
                fontWeight: 700,
                color: isClearedTrap ? C.bad : v ? C.ivory : C.muted,
                lineHeight: 1.15,
              }}
            >
              {isClearedTrap ? 'T → F' : v ? 'T' : 'F'}
            </span>
            <span
              style={{
                fontSize: 16,
                fontWeight: 700,
                color: isClearedTrap ? C.bad : isNewZone ? C.dp : C.p,
              }}
            >
              {isClearedTrap ? 'CLEARED!' : isNewZone ? 'Row 2 (New)' : 'Row 1 (Old)'}
            </span>
          </div>
        );
      })}

      {/* HUGE UNOBSTRUCTED 187px ARROW CORRIDOR BETWEEN GHOST ROW & LIVE ROW! */}
      <svg
        width={1920}
        height={988}
        viewBox="0 0 1920 988"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'visible' }}
      >
        <StraightArrow
          p0={{ x: diagCX + 34, y: ghostY + cellH + 10 }}
          p1={{ x: activeCX - 34, y: liveY - 10 }}
          progress={diagArrowProg}
          color={C.prevDiag}
          strokeWidth={4.4}
          headSize={16}
          dashed
          label={`prevDiag = ${ghostVals[Math.max(0, activeJ - 1)] ? 'T' : 'F'}`}
          labelOffset={{ x: -124, y: 0 }}
          labelFontSize={20}
          glow
        />
        <StraightArrow
          p0={{ x: activeCX + 18, y: ghostY + cellH + 10 }}
          p1={{ x: activeCX + 18, y: liveY - 10 }}
          progress={snapArrowProg}
          color={C.temp}
          strokeWidth={4.2}
          headSize={16}
          label={`temp = ${ghostVals[activeJ] ? 'T' : 'F'}`}
          labelOffset={{ x: 118, y: 0 }}
          labelFontSize={20}
        />
      </svg>

      {/* BOTTOM FULL-WIDTH IMPACT BANNER: L1 Cache Gain (Beats 0-1) -> Stale T->F Guard (Beat 2)! */}
      <div
        style={{
          position: 'absolute',
          left: 72,
          right: 72,
          top: 744,
          height: 176,
          padding: '0 44px',
          borderRadius: 22,
          background: C.surface,
          border: `1.5px solid ${staleClear > 0.4 ? C.bad : C.borderHi}`,
          borderLeft: `6px solid ${staleClear > 0.4 ? C.bad : C.ok}`,
          opacity: l1BadgeIn,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 44,
        }}
      >
        {staleClear < 0.45 ? (
          <>
            <div>
              <div style={{ fontSize: 18, fontWeight: 700, color: C.ok, letterSpacing: '0.04em', marginBottom: 8 }}>
                DOES FOLDING TO 1D IMPROVE PERFORMANCE?
              </div>
              <KaTeX tex={spaceGainTex} size={38} display={false} />
            </div>
            <div style={{ fontSize: 24, color: C.muted, maxWidth: 740, lineHeight: 1.5 }}>
              The entire array + 2 scalar registers fit inside{' '}
              <strong style={{ color: C.ivory }}>one single 64-byte L1 CPU cache line</strong> — eliminating 2D heap allocations completely.
            </div>
          </>
        ) : (
          <>
            <div>
              <div style={{ fontFamily: FONT.serif, fontSize: 34, fontWeight: 600, color: C.bad, marginBottom: 8 }}>
                Critical 1D Safety Guard: Overwrite Stale TRUE → FALSE!
              </div>
              <div style={{ fontSize: 24, color: C.ivory, lineHeight: 1.45 }}>
                In 1D DP, <span style={{ fontFamily: FONT.mono, color: C.dp, fontWeight: 700 }}>dp</span>[
                <span style={{ fontFamily: FONT.mono, color: C.j, fontWeight: 700 }}>3</span>] still holds{' '}
                <strong style={{ color: C.ok }}>TRUE</strong> from Row 1. Always write explicit{' '}
                <strong style={{ color: C.bad }}>false</strong> on mismatch!
              </div>
            </div>
            <KaTeX tex={spaceGainTex} size={32} display={false} />
          </>
        )}
      </div>
    </div>
  );
};
