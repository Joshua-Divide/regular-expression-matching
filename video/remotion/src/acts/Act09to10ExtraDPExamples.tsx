import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C, FONT, easeInOutCubic, easeOutCubic, lerp, prog } from '../theme';
import { T } from '../semanticTex';
import { KaTeX, SemanticKey } from '../components/KaTeX';
import { EdgePill, QuadArrow, StraightArrow } from '../components/MotionArrows';
import type { BeatMeta } from '../components/CinemaStage';

// ─────────────────────────────────────────────────────────────────────────────
// EXACT VERIFIED MATHEMATICAL DP TRUTH TABLES
// ─────────────────────────────────────────────────────────────────────────────

// Act 9: s = "aaa", p = "a*a" (4 × 4 Greedy Yield-Back Grid)
const YIELD_S = ['ε', 'a', 'a', 'a'];
const YIELD_P = ['ε', 'a', '*', 'a'];
const YIELD_DP: boolean[][] = [
  [true,  false, true, false], // Row 0 (ε)
  [false, true,  true, true],  // Row 1 (a)
  [false, false, true, true],  // Row 2 (a)
  [false, false, true, true],  // Row 3 (a)
];

// Act 10 Left: s = "a", p = "ab*c*" (2 × 6 Post-EOF Star Cascade Grid)
const EOF_S = ['ε', 'a'];
const EOF_P = ['ε', 'a', 'b', '*', 'c', '*'];
const EOF_DP: boolean[][] = [
  [true,  false, false, false, false, false], // Row 0 (ε)
  [false, true,  false, true,  false, true],  // Row 1 (a)
];

// Act 10 Right: s = "ab", p = ".*c" (3 × 4 Dead Suffix Anchor Grid)
const SUFFIX_S = ['ε', 'a', 'b'];
const SUFFIX_P = ['ε', '.', '*', 'c'];
const SUFFIX_DP: boolean[][] = [
  [true,  false, true, false], // Row 0 (ε)
  [false, true,  true, false], // Row 1 (a)
  [false, false, true, false], // Row 2 (b)
];

// ═════════════════════════════════════════════════════════════════════════════
// ACT 9: HANDS-ON DP MATRIX II — GREEDY YIELD-BACK ("aaa" vs "a*a")
// Full-canvas 4 × 4 2D DP grid with wide 104px H / 74px V arrow corridors
// paired with a live editorial derivation ledger on the right.
// ═════════════════════════════════════════════════════════════════════════════
export const Act09DPYieldBack: React.FC<{ beats: BeatMeta[] }> = ({ beats }) => {
  const frame = useCurrentFrame();

  const b0 = beats[0]?.localStartFrame ?? 8;
  const b1 = beats[1]?.localStartFrame ?? 488;
  const b2 = beats[2]?.localStartFrame ?? 959;
  const b0End = beats[0]?.localEndFrame ?? b1 - 9;
  const b1End = beats[1]?.localEndFrame ?? b2 - 9;
  const b2End = beats[2]?.localEndFrame ?? b2 + 600;

  const d0 = Math.max(90, b0End - b0);
  const d1 = Math.max(90, b1End - b1);
  const d2 = Math.max(120, b2End - b2);

  // Beat 0: Matrix entry & Row 0 base anchor + star-skip arc (0,0) -> (0,2)
  const stageIn = easeOutCubic(prog(frame, b0, 26));
  const row0BaseIn = easeOutCubic(prog(frame, b0 + Math.round(d0 * 0.05), 26));
  const row0ArcProg = easeOutCubic(prog(frame, b0 + Math.round(d0 * 0.26), 44));
  const row0ArcFadeOut = 1 - easeInOutCubic(prog(frame, b1 - 6, 22));

  // Beat 1: Row 1 dual simultaneous futures (0,2)->(1,2) & (0,2)->(1,3)
  const b1EatArr = easeOutCubic(prog(frame, b1 + Math.round(d1 * 0.22), 42));
  const b1TailArr = easeOutCubic(prog(frame, b1 + Math.round(d1 * 0.46), 42));
  const b1ArrowsFadeOut = 1 - easeInOutCubic(prog(frame, b2 - 6, 22));

  // Beat 2: Row 2 & Row 3 reveal, greedy trap dp[3][2], heroic yield-back (2,2)->(3,3), full winning chain
  const row2Fill = prog(frame, b2 + Math.round(d2 * 0.03), Math.max(36, Math.round(d2 * 0.13)));
  const row3PreFill = prog(frame, b2 + Math.round(d2 * 0.17), Math.max(28, Math.round(d2 * 0.09)));
  const greedyDropArr = easeOutCubic(prog(frame, b2 + Math.round(d2 * 0.22), 34));
  const greedyPillIn = easeOutCubic(prog(frame, b2 + Math.round(d2 * 0.24), 26));

  const yieldDiagArr = easeOutCubic(prog(frame, b2 + Math.round(d2 * 0.34), 44));
  const answerLit = easeOutCubic(prog(frame, b2 + Math.round(d2 * 0.43), 26));

  // Winning derivation chain: (0,0) -> (0,2) -> (1,2) -> (2,2) -> (3,3)
  const chainStart = b2 + Math.round(d2 * 0.54);
  const chain1 = easeOutCubic(prog(frame, chainStart, 30));
  const chain2 = easeOutCubic(prog(frame, chainStart + 28, 26));
  const chain3 = easeOutCubic(prog(frame, chainStart + 54, 26));
  const chainActive = easeOutCubic(prog(frame, chainStart + 68, 28));

  const isCellRevealed = (i: number, j: number): boolean => {
    if (i === 0) {
      if (j === 0) return frame >= b0 + Math.round(d0 * 0.05);
      if (j === 1) return frame >= b0 + Math.round(d0 * 0.18);
      if (j === 2) return frame >= b0 + Math.round(d0 * 0.34);
      return frame >= b0 + Math.round(d0 * 0.56);
    }
    if (i === 1) {
      if (j === 0) return frame >= b1 + Math.round(d1 * 0.05);
      if (j === 1) return frame >= b1 + Math.round(d1 * 0.13);
      if (j === 2) return frame >= b1 + Math.round(d1 * 0.31);
      return frame >= b1 + Math.round(d1 * 0.55);
    }
    if (i === 2) {
      return row2Fill * 4 > j;
    }
    // Row 3: reveal j=0,1,2 first, then dp[3][3] on heroic yield-back diagonal
    if (j <= 2) return row3PreFill * 3 > j;
    return frame >= b2 + Math.round(d2 * 0.43);
  };

  // MASSIVE 4 × 4 MATRIX GEOMETRY
  // boxW = 162, cellW = 266 -> 104px horizontal corridors!
  // boxH = 104, cellH = 178 -> 74px vertical corridors!
  const gridLeft = 224;
  const gridTop = 256;
  const cellW = 266;
  const cellH = 178;
  const boxW = 162;
  const boxH = 104;
  const cx = (j: number) => gridLeft + j * cellW + boxW / 2;
  const cy = (i: number) => gridTop + i * cellH + boxH / 2;

  const winCells = new Set(['0,0', '0,2', '1,2', '2,2', '3,3']);

  const activePhase =
    frame >= chainStart ? 'chain' : frame >= b2 ? 'yield' : frame >= b1 ? 'dual' : 'row0';

  // Strictly semantic KaTeX expressions (neutral operators, brackets, and digits)
  const topTex =
    activePhase === 'row0'
      ? `${T.dp2('0', '0')} = ${T.ok('T')}, \\quad ${T.dp2('0', '2')} = ${T.dp2('0', '0')} = ${T.ok('T')}`
      : activePhase === 'dual'
      ? `${T.dp2('1', '2')} = ${T.ok('T')} \\quad\\land\\quad ${T.dp2('1', '3')} = ${T.ok('T')}`
      : `${T.dp2('3', '3')} = (${T.sAt('2')} = ${T.pAt('2')}) \\land ${T.dp2('2', '2')} = ${T.ok()}`;

  const card0Eq = `${T.dp2('0', '2')} = ${T.dp2('0', '0')} = ${T.ok('T')}`;

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', opacity: stageIn }}>
      {/* TOP EDITORIAL REFERENCE BANNER */}
      <div
        style={{
          position: 'absolute',
          left: 72,
          right: 72,
          top: 24,
          height: 118,
          padding: '0 38px',
          borderRadius: 20,
          background: C.surface,
          border: `1.5px solid ${activePhase === 'chain' ? C.ok : C.border}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <div style={{ fontFamily: FONT.serif, fontSize: 33, fontWeight: 600, color: C.ivory }}>
            {activePhase === 'row0'
              ? 'Hands-On Grid II · Greedy Yield-Back Matrix'
              : activePhase === 'dual'
              ? 'Row 1 Tracks BOTH Simultaneous Futures'
              : activePhase === 'yield'
              ? 'Row 3 · Greedy Dead-End vs Automatic Yield-Back'
              : 'Winning Derivation Chain · Zero Backtracking Needed'}
          </div>
          <div style={{ fontFamily: FONT.mono, fontSize: 19, color: C.muted, marginTop: 4 }}>
            <span style={{ color: C.s, fontWeight: 700 }}>s = &quot;aaa&quot;</span> ·{' '}
            <span style={{ color: C.p, fontWeight: 700 }}>p = &quot;a*a&quot;</span> ·{' '}
            <span>4 × 4 Prefix DP Grid</span>
          </div>
        </div>

        <KaTeX tex={topTex} size={30} display={false} />
      </div>

      {/* FULL-HEIGHT 4 × 4 2D DP MATRIX */}
      <div style={{ position: 'absolute', left: gridLeft, top: gridTop }}>
        {/* Column Headers */}
        {YIELD_P.map((ch, j) => (
          <div
            key={`yph-${j}`}
            style={{
              position: 'absolute',
              left: j * cellW,
              top: -82,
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
        {YIELD_DP.map((row, i) => (
          <React.Fragment key={`yr-${i}`}>
            <div
              style={{
                position: 'absolute',
                left: -142,
                top: i * cellH + 19,
                width: 112,
                textAlign: 'right',
                fontFamily: FONT.mono,
              }}
            >
              <div style={{ fontSize: 34, fontWeight: 700, color: i === 0 ? C.muted : C.s }}>
                {YIELD_S[i]}
              </div>
              <div style={{ fontSize: 18, color: C.i, fontWeight: 600 }}>
                <span style={{ color: C.muted }}>i = </span>
                {i}
              </div>
            </div>

            {row.map((val, j) => {
              const rev = isCellRevealed(i, j);
              const isRow0SkipTarget = i === 0 && j === 2 && frame < b1 && rev;
              const isDualEat = i === 1 && j === 2 && frame >= b1 && frame < b2 && rev;
              const isDualTail = i === 1 && j === 3 && frame >= b1 && frame < b2 && rev;
              const isGreedyTrap = i === 3 && j === 2 && frame >= b2 && rev;
              const isYieldSrc = i === 2 && j === 2 && yieldDiagArr > 0.05;
              const isAnswer = i === 3 && j === 3 && answerLit > 0.05;
              const onWinChain = chainActive > 0.25 && winCells.has(`${i},${j}`);

              const borderColor =
                isAnswer || onWinChain || isYieldSrc
                  ? C.ok
                  : isGreedyTrap
                  ? C.p
                  : isDualTail
                  ? C.i
                  : isDualEat
                  ? C.p
                  : isRow0SkipTarget
                  ? C.star
                  : rev && val
                  ? `${C.ok}8C`
                  : C.border;

              const isEmphasized =
                isAnswer ||
                onWinChain ||
                isYieldSrc ||
                isGreedyTrap ||
                isDualEat ||
                isDualTail ||
                isRow0SkipTarget;

              const glowColor =
                isAnswer || onWinChain
                  ? `${C.ok}40`
                  : isGreedyTrap || isDualEat
                  ? `${C.p}34`
                  : isDualTail
                  ? `${C.i}34`
                  : isRow0SkipTarget
                  ? `${C.star}34`
                  : undefined;

              return (
                <div
                  key={`yc-${i}-${j}`}
                  style={{
                    position: 'absolute',
                    left: j * cellW,
                    top: i * cellH,
                    width: boxW,
                    height: boxH,
                    borderRadius: 18,
                    background: isEmphasized ? C.surfaceHi : C.surface,
                    border: `${isEmphasized ? 3.4 : 2}px solid ${borderColor}`,
                    boxShadow: glowColor ? `0 0 32px ${glowColor}` : undefined,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: FONT.mono,
                    fontSize: 44,
                    fontWeight: 700,
                    color: !rev ? C.dim : val ? C.ivory : C.muted,
                    opacity: i === 0 && j === 0 ? 0.35 + 0.65 * row0BaseIn : 1,
                    overflow: 'hidden',
                  }}
                >
                  {isEmphasized && (
                    <div
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: 4,
                        background: borderColor,
                      }}
                    />
                  )}
                  {rev ? (val ? 'T' : 'F') : '·'}
                </div>
              );
            })}
          </React.Fragment>
        ))}
      </div>

      {/* WIDE-CORRIDOR SVG ARROWS & CALLOUT PILLS */}
      <svg
        width={1920}
        height={992}
        viewBox="0 0 1920 992"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'visible' }}
      >
        {/* Beat 0: Bold Violet Curved QuadArrow (0,0) -> (0,2) cleanly in Row 0->1 corridor */}
        {row0ArcProg > 0.01 && row0ArcFadeOut > 0.01 && (
          <QuadArrow
            p0={{ x: cx(0), y: cy(0) + boxH / 2 + 8 }}
            p1={{ x: (cx(0) + cx(2)) / 2, y: cy(0) + boxH / 2 + 60 }}
            p2={{ x: cx(2) - 10, y: cy(0) + boxH / 2 + 10 }}
            progress={row0ArcProg}
            opacity={row0ArcFadeOut}
            color={C.star}
            strokeWidth={4.2}
            headSize={15}
            label="a* = 0×"
            labelOffset={{ x: 0, y: 0 }}
            labelFontSize={20}
            glow
          />
        )}

        {/* Beat 1: Simultaneous Dual Futures from (0,2) */}
        {frame >= b1 && b1ArrowsFadeOut > 0.01 && (
          <>
            <StraightArrow
              p0={{ x: cx(2), y: cy(0) + boxH / 2 + 7 }}
              p1={{ x: cx(2), y: cy(1) - boxH / 2 - 9 }}
              progress={b1EatArr}
              opacity={b1ArrowsFadeOut}
              color={C.p}
              strokeWidth={4.4}
              headSize={15}
              label="a* eats 1×"
              labelOffset={{ x: -138, y: 1 }}
              labelFontSize={20}
              glow
            />
            <StraightArrow
              p0={{ x: cx(2) + boxW / 2 + 6, y: cy(0) + boxH / 2 + 5 }}
              p1={{ x: cx(3) - boxW / 2 - 8, y: cy(1) - boxH / 2 - 7 }}
              progress={b1TailArr}
              opacity={b1ArrowsFadeOut}
              color={C.i}
              strokeWidth={4.4}
              headSize={15}
              label="a* = 0×, tail 'a'"
              labelOffset={{ x: 165, y: 0 }}
              labelFontSize={20}
              glow
            />
          </>
        )}

        {/* Beat 2: Greedy Drop (2,2) -> (3,2) + "greedy ate all 3 'a's" pill below (3,2) */}
        {greedyDropArr > 0.01 && (
          <StraightArrow
            p0={{ x: cx(2), y: cy(2) + boxH / 2 + 7 }}
            p1={{ x: cx(2), y: cy(3) - boxH / 2 - 9 }}
            progress={greedyDropArr}
            opacity={lerp(0.95, 0.55, chainActive)}
            color={C.p}
            strokeWidth={4.0}
            headSize={14}
            dashed
          />
        )}
        {greedyPillIn > 0.01 && (
          <EdgePill
            x={cx(2)}
            y={cy(3) + boxH / 2 + 30}
            text="greedy ate all 3 'a's"
            color={C.p}
            opacity={greedyPillIn}
            fontSize={19}
          />
        )}

        {/* Beat 2: Winning Derivation Chain Links 1..3: (0,0) -> (0,2) -> (1,2) -> (2,2) */}
        {chain1 > 0.01 && (
          <QuadArrow
            p0={{ x: cx(0), y: cy(0) + boxH / 2 + 8 }}
            p1={{ x: (cx(0) + cx(2) - 24) / 2, y: cy(0) + boxH / 2 + 60 }}
            p2={{ x: cx(2) - 24, y: cy(0) + boxH / 2 + 10 }}
            progress={chain1}
            color={C.ok}
            strokeWidth={4.4}
            headSize={15}
            label="a* = 0×"
            labelOffset={{ x: -16, y: 0 }}
            labelFontSize={20}
            glow
          />
        )}
        {chain2 > 0.01 && (
          <StraightArrow
            p0={{ x: cx(2), y: cy(0) + boxH / 2 + 7 }}
            p1={{ x: cx(2), y: cy(1) - boxH / 2 - 9 }}
            progress={chain2}
            color={C.ok}
            strokeWidth={4.4}
            headSize={15}
            glow
          />
        )}
        {chain3 > 0.01 && (
          <StraightArrow
            p0={{ x: cx(2), y: cy(1) + boxH / 2 + 7 }}
            p1={{ x: cx(2), y: cy(2) - boxH / 2 - 9 }}
            progress={chain3}
            color={C.ok}
            strokeWidth={4.4}
            headSize={15}
            glow
          />
        )}

        {/* Beat 2: Heroic Glowing Emerald Diagonal Arrow (2,2) -> (3,3) */}
        {yieldDiagArr > 0.01 && (
          <StraightArrow
            p0={{ x: cx(2) + boxW / 2 + 6, y: cy(2) + boxH / 2 + 5 }}
            p1={{ x: cx(3) - boxW / 2 - 8, y: cy(3) - boxH / 2 - 7 }}
            progress={yieldDiagArr}
            color={C.ok}
            strokeWidth={4.8}
            headSize={16}
            label="yielded 3rd 'a' ✓"
            labelOffset={{ x: 165, y: 0 }}
            labelFontSize={20}
            glow
          />
        )}
      </svg>

      {/* RIGHT LIVE DERIVATION & YIELD-BACK LEDGER (Balanced Full-Canvas Composition) */}
      <div
        style={{
          position: 'absolute',
          left: 1284,
          right: 72,
          top: 174,
          height: 762,
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
        }}
      >
        {/* Clean Semantic Legend Strip */}
        <div
          style={{
            padding: '14px 18px',
            borderRadius: 16,
            background: C.surface,
            border: `1.5px solid ${C.border}`,
          }}
        >
          <SemanticKey keys={['s', 'p', 'dp', 'star', 'match']} size={18} />
        </div>

        {/* Step 1 Card: Row 0 Base Anchor & Star Skip */}
        <div
          style={{
            padding: '18px 24px',
            borderRadius: 18,
            background: activePhase === 'row0' ? C.surfaceHi : C.surface,
            border: `1.5px solid ${activePhase === 'row0' ? C.star : C.border}`,
            borderLeft: `5px solid ${C.star}`,
            opacity: activePhase === 'row0' ? 1 : 0.78,
          }}
        >
          <div
            style={{
              fontFamily: FONT.mono,
              fontSize: 15,
              fontWeight: 700,
              color: C.star,
              letterSpacing: '0.06em',
              marginBottom: 8,
            }}
          >
            STEP 1 · ROW 0 STAR CASCADE
          </div>
          <div style={{ fontSize: 20, color: C.ivory, lineHeight: 1.42, marginBottom: 10 }}>
            Anchor empty prefix{' '}
            <span style={{ fontFamily: FONT.mono, color: C.dp, fontWeight: 700 }}>dp[0][0]</span>,
            then hop across{' '}
            <span style={{ fontFamily: FONT.mono, color: C.star, fontWeight: 700 }}>a*</span> with
            zero copies.
          </div>
          <KaTeX tex={card0Eq} size={23} display={false} />
        </div>

        {/* Step 2 Card: Simultaneous Dual Futures in Row 1 */}
        <div
          style={{
            padding: '18px 24px',
            borderRadius: 18,
            background: activePhase === 'dual' ? C.surfaceHi : C.surface,
            border: `1.5px solid ${activePhase === 'dual' ? C.i : C.border}`,
            borderLeft: `5px solid ${C.i}`,
            opacity: frame >= b1 ? (activePhase === 'dual' ? 1 : 0.82) : 0.36,
          }}
        >
          <div
            style={{
              fontFamily: FONT.mono,
              fontSize: 15,
              fontWeight: 700,
              color: C.i,
              letterSpacing: '0.06em',
              marginBottom: 8,
            }}
          >
            STEP 2 · TWO SIMULTANEOUS FUTURES
          </div>
          <div style={{ fontSize: 19, color: C.muted, lineHeight: 1.4, marginBottom: 12 }}>
            From <span style={{ fontFamily: FONT.mono, color: C.ivory }}>(0, 2)</span>, Row 1 keeps
            both choices alive at once:
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '9px 14px',
                borderRadius: 12,
                background: C.pillBg,
                border: `1px solid ${C.border}`,
                fontFamily: FONT.mono,
                fontSize: 17,
              }}
            >
              <span style={{ width: 10, height: 10, borderRadius: 99, background: C.p, flexShrink: 0 }} />
              <span style={{ color: C.ivory, fontWeight: 700 }}>(0,2) → (1,2)</span>
              <span style={{ color: C.muted }}>a* eats 1× (&quot;a&quot; vs &quot;a*&quot;)</span>
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '9px 14px',
                borderRadius: 12,
                background: C.pillBg,
                border: `1px solid ${C.border}`,
                fontFamily: FONT.mono,
                fontSize: 17,
              }}
            >
              <span style={{ width: 10, height: 10, borderRadius: 99, background: C.i, flexShrink: 0 }} />
              <span style={{ color: C.ivory, fontWeight: 700 }}>(0,2) → (1,3)</span>
              <span style={{ color: C.muted }}>a* = 0×, tail &apos;a&apos;</span>
            </div>
          </div>
        </div>

        {/* Step 3 Card: Greedy vs Yield-Back + Winning Chain */}
        <div
          style={{
            flex: 1,
            padding: '18px 24px',
            borderRadius: 18,
            background: frame >= b2 ? C.surfaceHi : C.surface,
            border: `1.5px solid ${frame >= b2 ? C.ok : C.border}`,
            borderLeft: `5px solid ${C.ok}`,
            opacity: frame >= b2 ? 1 : 0.36,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div
              style={{
                fontFamily: FONT.mono,
                fontSize: 15,
                fontWeight: 700,
                color: C.ok,
                letterSpacing: '0.06em',
                marginBottom: 8,
              }}
            >
              STEP 3 · AUTOMATIC YIELD-BACK
            </div>
            <div style={{ fontSize: 19, color: C.ivory, lineHeight: 1.44 }}>
              Greedy fills{' '}
              <span style={{ fontFamily: FONT.mono, color: C.p, fontWeight: 700 }}>dp[3][2]</span>{' '}
              (ate all 3 &apos;a&apos;s), but{' '}
              <span style={{ fontFamily: FONT.mono, color: C.ok, fontWeight: 700 }}>dp[3][3]</span>{' '}
              reads diagonal{' '}
              <span style={{ fontFamily: FONT.mono, color: C.ok, fontWeight: 700 }}>dp[2][2]</span>{' '}
              — yielding the 3rd &apos;a&apos; to the literal tail!
            </div>
          </div>

          <div
            style={{
              padding: '12px 16px',
              borderRadius: 14,
              background: C.pillBg,
              border: `1.5px solid ${chainActive > 0.2 ? C.ok : C.border}`,
              boxShadow: chainActive > 0.2 ? `0 0 24px ${C.ok}2A` : undefined,
              opacity: 0.4 + 0.6 * chainActive,
            }}
          >
            <div
              style={{
                fontFamily: FONT.mono,
                fontSize: 13.5,
                fontWeight: 700,
                color: C.ok,
                letterSpacing: '0.06em',
                marginBottom: 5,
              }}
            >
              WINNING DERIVATION CHAIN
            </div>
            <div style={{ fontFamily: FONT.mono, fontSize: 18, fontWeight: 700, color: C.ivory }}>
              (0,0) → (0,2) → (1,2) → (2,2) → (3,3) ✓
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// ACT 10: HANDS-ON DP MATRIX III — POST-EOF SKIP vs DEAD SUFFIX ANCHOR
// Side-by-side live DP matrices ("a" vs "ab*c*" | "ab" vs ".*c") with wide
// >=62px corridors + full-width bottom 3 Iconic DP Signatures synthesis card.
// ═════════════════════════════════════════════════════════════════════════════
export const Act10DPPostEOFAndSuffix: React.FC<{ beats: BeatMeta[] }> = ({ beats }) => {
  const frame = useCurrentFrame();

  const b0 = beats[0]?.localStartFrame ?? 8;
  const b1 = beats[1]?.localStartFrame ?? 598;
  const b2 = beats[2]?.localStartFrame ?? 1088;
  const b0End = beats[0]?.localEndFrame ?? b1 - 8;
  const b1End = beats[1]?.localEndFrame ?? b2 - 9;
  const b2End = beats[2]?.localEndFrame ?? b2 + 540;

  const d0 = Math.max(90, b0End - b0);
  const d1 = Math.max(90, b1End - b1);
  const d2 = Math.max(120, b2End - b2);

  const stageIn = easeOutCubic(prog(frame, b0, 24));

  // ── BEAT 0: Left Matrix ("a" vs "ab*c*", 2 × 6) ───────────────────────────
  const lRow0Fill = prog(frame, b0 + Math.round(d0 * 0.04), Math.max(36, Math.round(d0 * 0.14)));
  const lDiagArr = easeOutCubic(prog(frame, b0 + Math.round(d0 * 0.24), 42));
  const lSkip1Arr = easeOutCubic(prog(frame, b0 + Math.round(d0 * 0.45), 46));
  const lSkip2Arr = easeOutCubic(prog(frame, b0 + Math.round(d0 * 0.68), 46));
  const lAnswerLit = easeOutCubic(prog(frame, b0 + Math.round(d0 * 0.78), 26));

  const isLeftRevealed = (i: number, j: number): boolean => {
    if (i === 0) return lRow0Fill * 6 > j;
    if (j === 0) return frame >= b0 + Math.round(d0 * 0.20);
    if (j === 1) return frame >= b0 + Math.round(d0 * 0.32);
    if (j === 2) return frame >= b0 + Math.round(d0 * 0.41);
    if (j === 3) return frame >= b0 + Math.round(d0 * 0.55);
    if (j === 4) return frame >= b0 + Math.round(d0 * 0.64);
    return frame >= b0 + Math.round(d0 * 0.78);
  };

  // ── BEAT 1: Right Matrix ("ab" vs ".*c", 3 × 4) ───────────────────────────
  const rFocus = easeOutCubic(prog(frame, b1, 28));
  const rArc0 = easeOutCubic(prog(frame, b1 + Math.round(d1 * 0.10), 40));
  const rEat1 = easeOutCubic(prog(frame, b1 + Math.round(d1 * 0.30), 38));
  const rKill1 = easeOutCubic(prog(frame, b1 + Math.round(d1 * 0.38), 36));
  const rEat2 = easeOutCubic(prog(frame, b1 + Math.round(d1 * 0.54), 38));
  const rKill2 = easeOutCubic(prog(frame, b1 + Math.round(d1 * 0.62), 36));
  const rDeadColLit = easeOutCubic(prog(frame, b1 + Math.round(d1 * 0.74), 28));

  const isRightRevealed = (i: number, j: number): boolean => {
    if (frame < b1) return false;
    if (i === 0) {
      if (j <= 1) return frame >= b1 + Math.round(d1 * 0.04);
      if (j === 2) return frame >= b1 + Math.round(d1 * 0.17);
      return frame >= b1 + Math.round(d1 * 0.22);
    }
    if (i === 1) {
      if (j <= 1) return frame >= b1 + Math.round(d1 * 0.27);
      if (j === 2) return frame >= b1 + Math.round(d1 * 0.36);
      return frame >= b1 + Math.round(d1 * 0.44);
    }
    if (j <= 1) return frame >= b1 + Math.round(d1 * 0.51);
    if (j === 2) return frame >= b1 + Math.round(d1 * 0.60);
    return frame >= b1 + Math.round(d1 * 0.69);
  };

  // Subtle rhythmic pulse on crimson dead column when flashing
  const flashPulse = (startF: number) => {
    const dt = frame - startF;
    if (dt < 0) return 0;
    return Math.exp(-dt / 32) * (0.55 + 0.45 * Math.cos(dt * 0.35));
  };
  const col3Flash0 = flashPulse(b1 + Math.round(d1 * 0.22));
  const col3Flash1 = flashPulse(b1 + Math.round(d1 * 0.44));
  const col3Flash2 = flashPulse(b1 + Math.round(d1 * 0.69));

  // ── BEAT 2: Bottom Synthesis Card Stagger ─────────────────────────────────
  const synthIn = easeOutCubic(prog(frame, b2, 30));
  const sig1In = easeOutCubic(prog(frame, b2 + Math.round(d2 * 0.06), 30));
  const sig2In = easeOutCubic(prog(frame, b2 + Math.round(d2 * 0.22), 30));
  const sig3In = easeOutCubic(prog(frame, b2 + Math.round(d2 * 0.38), 30));

  // ── EXACT PIXEL GEOMETRY (ZERO OVERLAP, >=62px CORRIDORS EVERYWHERE) ──────
  // Left Panel: x = 48..1076 (w=1028), y = 132..678 (h=546)
  // Left Matrix: 6 cols (boxW=92, cellW=154 -> 62px H gap), 2 rows (boxH=92, cellH=184 -> 92px V gap)
  const lGridLeft = 180;
  const lGridTop = 290;
  const lCellW = 154;
  const lCellH = 184;
  const lBoxW = 92;
  const lBoxH = 92;
  const lcx = (j: number) => lGridLeft + j * lCellW + lBoxW / 2;
  const lcy = (i: number) => lGridTop + i * lCellH + lBoxH / 2;

  // Right Panel: x = 1108..1872 (w=764), y = 132..678 (h=546)
  // Right Matrix: 4 cols (boxW=98, cellW=166 -> 68px H gap), 3 rows (boxH=82, cellH=144 -> 62px V gap)
  const rGridLeft = 1234;
  const rGridTop = 272;
  const rCellW = 166;
  const rCellH = 144;
  const rBoxW = 98;
  const rBoxH = 82;
  const rcx = (j: number) => rGridLeft + j * rCellW + rBoxW / 2;
  const rcy = (i: number) => rGridTop + i * rCellH + rBoxH / 2;

  const leftPanelOpacity = frame < b1 ? 1 : frame < b2 ? 0.86 : 1;
  const rightPanelOpacity = frame < b1 ? 0.42 : lerp(0.42, 1, rFocus);

  const activeBeatIdx = frame >= b2 ? 2 : frame >= b1 ? 1 : 0;

  // Strictly Semantic KaTeX (neutral operators, brackets, and literal digits)
  const headerTex =
    activeBeatIdx === 0
      ? `${T.dp2('1', '1')} = ${T.ok('T')} \\;\\longrightarrow\\; ${T.dp2('1', '3')} = ${T.ok('T')} \\;\\longrightarrow\\; ${T.dp2('1', '5')} = ${T.ok('T')}`
      : activeBeatIdx === 1
      ? `${T.dp2('2', '2')} = ${T.ok('T')}, \\quad ${T.dp2('2', '3')} = (${T.sAt('1')} = ${T.pAt('2')}) \\land ${T.dp2('1', '2')} = ${T.bad()}`
      : `${T.dp2(T.m(), T.n())} \\in \\{${T.ok('T')},\\, ${T.bad('F')}\\}`;

  const beat0BottomEq = `${T.dp2('1', T.j())} = ${T.dp2('1', `${T.j()} - 2`)} \\quad (${T.pAt(`${T.j()} - 1`)} = ${T.star()})`;
  const beat1BottomEq = `${T.dp2(T.i(), '3')} = (${T.sAt(`${T.i()} - 1`)} = ${T.pAt('2')}) \\land ${T.dp2(`${T.i()} - 1`, '2')} = ${T.bad('F')}`;

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', opacity: stageIn }}>
      {/* TOP COMPACT REFERENCE HEADER (y = 20..116) */}
      <div
        style={{
          position: 'absolute',
          left: 48,
          right: 48,
          top: 20,
          height: 96,
          padding: '0 34px',
          borderRadius: 18,
          background: C.surface,
          border: `1.5px solid ${
            activeBeatIdx === 0 ? C.star : activeBeatIdx === 1 ? C.bad : C.dp
          }`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <div style={{ fontFamily: FONT.serif, fontSize: 31, fontWeight: 600, color: C.ivory }}>
            Hands-On Grid III · Post-EOF Star Skip vs Dead Suffix Anchor
          </div>
          <div style={{ fontFamily: FONT.mono, fontSize: 17.5, color: C.muted, marginTop: 2 }}>
            <span style={{ color: C.ok, fontWeight: 700 }}>&quot;a&quot; / &quot;ab*c*&quot; → TRUE</span>
            {'   ·   '}
            <span style={{ color: C.bad, fontWeight: 700 }}>&quot;ab&quot; / &quot;.*c&quot; → FALSE</span>
          </div>
        </div>

        <KaTeX tex={headerTex} size={27} display={false} />
      </div>

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* LEFT PANEL: 2 × 6 MATRIX (s = "a", p = "ab*c*")                     */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <div
        style={{
          position: 'absolute',
          left: 48,
          top: 132,
          width: 1028,
          height: 546,
          borderRadius: 22,
          background: 'rgba(27, 29, 38, 0.56)',
          border: `1.5px solid ${
            activeBeatIdx === 0 ? C.star : lAnswerLit > 0.5 ? `${C.ok}80` : C.border
          }`,
          opacity: leftPanelOpacity,
        }}
      >
        {/* Left Panel Title Bar */}
        <div
          style={{
            position: 'absolute',
            left: 28,
            right: 28,
            top: 16,
            height: 48,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 16 }}>
            <span style={{ fontFamily: FONT.serif, fontSize: 27, fontWeight: 600, color: C.ivory }}>
              Post-EOF Star Cascade
            </span>
            <span style={{ fontFamily: FONT.mono, fontSize: 18, color: C.muted }}>
              <span style={{ color: C.s, fontWeight: 700 }}>s = &quot;a&quot;</span> ·{' '}
              <span style={{ color: C.p, fontWeight: 700 }}>p = &quot;ab*c*&quot;</span>
            </span>
          </div>

          <div
            style={{
              padding: '6px 16px',
              borderRadius: 999,
              background: C.surfaceHi,
              border: `1.5px solid ${lAnswerLit > 0.4 ? C.ok : C.borderHi}`,
              fontFamily: FONT.mono,
              fontSize: 17,
              fontWeight: 700,
              color: lAnswerLit > 0.4 ? C.ok : C.muted,
            }}
          >
            dp[1][5] = {lAnswerLit > 0.4 ? 'TRUE' : '?'}
          </div>
        </div>
      </div>

      {/* Left Matrix Headers & Cells (Stage-Absolute Coordinates) */}
      <div style={{ position: 'absolute', left: lGridLeft, top: lGridTop, opacity: leftPanelOpacity }}>
        {EOF_P.map((ch, j) => (
          <div
            key={`lph-${j}`}
            style={{
              position: 'absolute',
              left: j * lCellW,
              top: -70,
              width: lBoxW,
              textAlign: 'center',
              fontFamily: FONT.mono,
            }}
          >
            <div
              style={{
                fontSize: 29,
                fontWeight: 700,
                color: ch === '*' ? C.star : ch === 'ε' ? C.muted : C.p,
              }}
            >
              {ch}
            </div>
            <div style={{ fontSize: 16, color: C.j, fontWeight: 600 }}>
              <span style={{ color: C.muted }}>j=</span>
              {j}
            </div>
          </div>
        ))}

        {EOF_DP.map((row, i) => (
          <React.Fragment key={`lr-${i}`}>
            <div
              style={{
                position: 'absolute',
                left: -108,
                top: i * lCellH + 17,
                width: 84,
                textAlign: 'right',
                fontFamily: FONT.mono,
              }}
            >
              <div style={{ fontSize: 29, fontWeight: 700, color: i === 0 ? C.muted : C.s }}>
                {EOF_S[i]}
              </div>
              <div style={{ fontSize: 16, color: C.i, fontWeight: 600 }}>
                <span style={{ color: C.muted }}>i=</span>
                {i}
              </div>
            </div>

            {row.map((val, j) => {
              const rev = isLeftRevealed(i, j);
              const isAnswer = i === 1 && j === 5 && rev;
              const isSkipStop = i === 1 && (j === 1 || j === 3) && rev;
              const isOrigin = i === 0 && j === 0 && rev;

              const borderCol = isAnswer
                ? C.ok
                : isSkipStop
                ? C.star
                : isOrigin
                ? `${C.ok}A0`
                : C.border;

              const emph = isAnswer || isSkipStop || isOrigin;

              return (
                <div
                  key={`lc-${i}-${j}`}
                  style={{
                    position: 'absolute',
                    left: j * lCellW,
                    top: i * lCellH,
                    width: lBoxW,
                    height: lBoxH,
                    borderRadius: 16,
                    background: emph ? C.surfaceHi : C.surface,
                    border: `${emph ? 3.2 : 2}px solid ${borderCol}`,
                    boxShadow: isAnswer
                      ? `0 0 34px ${C.ok}44`
                      : isSkipStop
                      ? `0 0 22px ${C.star}28`
                      : undefined,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: FONT.mono,
                    fontSize: 38,
                    fontWeight: 700,
                    color: !rev ? C.dim : val ? C.ivory : C.muted,
                    overflow: 'hidden',
                  }}
                >
                  {emph && (
                    <div
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: 4,
                        background: borderCol,
                      }}
                    />
                  )}
                  {rev ? (val ? 'T' : 'F') : '·'}
                </div>
              );
            })}
          </React.Fragment>
        ))}
      </div>

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* RIGHT PANEL: 3 × 4 MATRIX (s = "ab", p = ".*c")                     */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <div
        style={{
          position: 'absolute',
          left: 1108,
          top: 132,
          width: 764,
          height: 546,
          borderRadius: 22,
          background: 'rgba(27, 29, 38, 0.56)',
          border: `1.5px solid ${
            activeBeatIdx === 1 ? C.bad : rDeadColLit > 0.5 ? `${C.bad}80` : C.border
          }`,
          opacity: rightPanelOpacity,
        }}
      >
        {/* Right Panel Title Bar */}
        <div
          style={{
            position: 'absolute',
            left: 26,
            right: 26,
            top: 16,
            height: 48,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
            <span style={{ fontFamily: FONT.serif, fontSize: 27, fontWeight: 600, color: C.ivory }}>
              Dead Suffix Anchor
            </span>
            <span style={{ fontFamily: FONT.mono, fontSize: 18, color: C.muted }}>
              <span style={{ color: C.s, fontWeight: 700 }}>s = &quot;ab&quot;</span> ·{' '}
              <span style={{ color: C.p, fontWeight: 700 }}>p = &quot;.*c&quot;</span>
            </span>
          </div>

          <div
            style={{
              padding: '6px 15px',
              borderRadius: 999,
              background: C.surfaceHi,
              border: `1.5px solid ${rDeadColLit > 0.4 ? C.bad : C.borderHi}`,
              fontFamily: FONT.mono,
              fontSize: 17,
              fontWeight: 700,
              color: rDeadColLit > 0.4 ? C.bad : C.muted,
            }}
          >
            dp[2][3] = {rDeadColLit > 0.4 ? 'FALSE' : '?'}
          </div>
        </div>
      </div>

      {/* Right Matrix Headers & Cells (Stage-Absolute Coordinates) */}
      <div style={{ position: 'absolute', left: rGridLeft, top: rGridTop, opacity: rightPanelOpacity }}>
        {/* Column 3 Crimson Dead-Suffix Frame */}
        {rDeadColLit > 0.05 && (
          <div
            style={{
              position: 'absolute',
              left: 3 * rCellW - 10,
              top: -4,
              width: rBoxW + 20,
              height: 2 * rCellH + rBoxH + 14,
              borderRadius: 20,
              border: `2.5px dashed ${C.bad}`,
              opacity: rDeadColLit * 0.85,
              pointerEvents: 'none',
            }}
          />
        )}

        {SUFFIX_P.map((ch, j) => (
          <div
            key={`rph-${j}`}
            style={{
              position: 'absolute',
              left: j * rCellW,
              top: -68,
              width: rBoxW,
              textAlign: 'center',
              fontFamily: FONT.mono,
            }}
          >
            <div
              style={{
                fontSize: 29,
                fontWeight: 700,
                color:
                  j === 3 && rDeadColLit > 0.2
                    ? C.bad
                    : ch === '*'
                    ? C.star
                    : ch === 'ε'
                    ? C.muted
                    : C.p,
              }}
            >
              {ch}
            </div>
            <div style={{ fontSize: 16, color: C.j, fontWeight: 600 }}>
              <span style={{ color: C.muted }}>j=</span>
              {j}
            </div>
          </div>
        ))}

        {SUFFIX_DP.map((row, i) => (
          <React.Fragment key={`rr-${i}`}>
            <div
              style={{
                position: 'absolute',
                left: -102,
                top: i * rCellH + 13,
                width: 80,
                textAlign: 'right',
                fontFamily: FONT.mono,
              }}
            >
              <div style={{ fontSize: 29, fontWeight: 700, color: i === 0 ? C.muted : C.s }}>
                {SUFFIX_S[i]}
              </div>
              <div style={{ fontSize: 16, color: C.i, fontWeight: 600 }}>
                <span style={{ color: C.muted }}>i=</span>
                {i}
              </div>
            </div>

            {row.map((val, j) => {
              const rev = isRightRevealed(i, j);
              const isDotStarSpine = j === 2 && rev;
              const isDeadCol = j === 3 && rev;
              const isDeadAnswer = i === 2 && j === 3 && rev;
              const rowFlash = i === 0 ? col3Flash0 : i === 1 ? col3Flash1 : col3Flash2;

              const borderCol = isDeadCol
                ? C.bad
                : isDotStarSpine
                ? C.ok
                : rev && val
                ? `${C.ok}8C`
                : C.border;

              const emph = isDotStarSpine || isDeadCol;

              return (
                <div
                  key={`rc-${i}-${j}`}
                  style={{
                    position: 'absolute',
                    left: j * rCellW,
                    top: i * rCellH,
                    width: rBoxW,
                    height: rBoxH,
                    borderRadius: 16,
                    background: emph ? C.surfaceHi : C.surface,
                    border: `${
                      isDeadCol ? (3.2 + rowFlash * 1.4).toFixed(1) : emph ? 3.2 : 2
                    }px solid ${borderCol}`,
                    boxShadow: isDeadCol
                      ? `0 0 ${Math.round(24 + rowFlash * 22)}px ${C.bad}${
                          isDeadAnswer ? '55' : '38'
                        }`
                      : isDotStarSpine
                      ? `0 0 26px ${C.ok}32`
                      : undefined,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: FONT.mono,
                    fontSize: 36,
                    fontWeight: 700,
                    // Clean Warm Slate Atelier contrast: Chalk Ivory T, warm muted F on dark slate!
                    color: !rev ? C.dim : val ? C.ivory : C.muted,
                    overflow: 'hidden',
                  }}
                >
                  {emph && (
                    <div
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: 4,
                        background: borderCol,
                      }}
                    />
                  )}
                  {rev ? (val ? 'T' : 'F') : '·'}
                </div>
              );
            })}
          </React.Fragment>
        ))}
      </div>

      {/* FULL-STAGE SVG ARROW LAYER FOR BOTH MATRICES */}
      <svg
        width={1920}
        height={992}
        viewBox="0 0 1920 992"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'visible' }}
      >
        {/* LEFT MATRIX ARROWS (Beat 0) */}
        <g opacity={leftPanelOpacity}>
          {/* Diagonal (0,0) -> (1,1): 'a' = 'a' */}
          <StraightArrow
            p0={{ x: lcx(0) + lBoxW / 2 + 5, y: lcy(0) + lBoxH / 2 + 6 }}
            p1={{ x: lcx(1) - lBoxW / 2 - 6, y: lcy(1) - lBoxH / 2 - 7 }}
            progress={lDiagArr}
            color={C.ok}
            strokeWidth={4.2}
            headSize={15}
            label="'a' = 'a'"
            labelOffset={{ x: 112, y: 0 }}
            labelFontSize={20}
            glow
          />
          {/* Chained Violet QuadArrow #1: (1,1) -> (1,3) (b* = 0×) */}
          <QuadArrow
            p0={{ x: lcx(1), y: lcy(1) + lBoxH / 2 + 8 }}
            p1={{ x: (lcx(1) + lcx(3) - 12) / 2, y: lcy(1) + lBoxH / 2 + 104 }}
            p2={{ x: lcx(3) - 12, y: lcy(1) + lBoxH / 2 + 10 }}
            progress={lSkip1Arr}
            color={C.star}
            strokeWidth={4.2}
            headSize={15}
            label="b* = 0×"
            labelOffset={{ x: 0, y: 0 }}
            labelFontSize={20}
            glow
          />
          {/* Chained Violet QuadArrow #2: (1,3) -> (1,5) (c* = 0×) */}
          <QuadArrow
            p0={{ x: lcx(3) + 12, y: lcy(1) + lBoxH / 2 + 8 }}
            p1={{ x: (lcx(3) + 12 + lcx(5) - 6) / 2, y: lcy(1) + lBoxH / 2 + 104 }}
            p2={{ x: lcx(5) - 6, y: lcy(1) + lBoxH / 2 + 10 }}
            progress={lSkip2Arr}
            color={C.star}
            strokeWidth={4.2}
            headSize={15}
            label="c* = 0×"
            labelOffset={{ x: 0, y: 0 }}
            labelFontSize={20}
            glow
          />
        </g>

        {/* RIGHT MATRIX ARROWS (Beat 1) */}
        {frame >= b1 && (
          <g opacity={rightPanelOpacity}>
            {/* Row 0 Skip: (0,0) -> (0,2) (.* = 0×) */}
            <QuadArrow
              p0={{ x: rcx(0), y: rcy(0) + rBoxH / 2 + 6 }}
              p1={{ x: (rcx(0) + rcx(2) - 27) / 2, y: rcy(0) + rBoxH / 2 + 54 }}
              p2={{ x: rcx(2) - 27, y: rcy(0) + rBoxH / 2 + 8 }}
              progress={rArc0}
              color={C.star}
              strokeWidth={4.2}
              headSize={15}
              label=".* = 0×"
              labelOffset={{ x: -102, y: 0 }}
              labelFontSize={20}
              glow
            />
            {/* Col 2 Emerald Spine: (0,2) -> (1,2) & (1,2) -> (2,2) */}
            <StraightArrow
              p0={{ x: rcx(2), y: rcy(0) + rBoxH / 2 + 6 }}
              p1={{ x: rcx(2), y: rcy(1) - rBoxH / 2 - 7 }}
              progress={rEat1}
              color={C.ok}
              strokeWidth={4.4}
              headSize={15}
              label="eat 'a'"
              labelOffset={{ x: -94, y: 1 }}
              labelFontSize={20}
              glow
            />
            <StraightArrow
              p0={{ x: rcx(2), y: rcy(1) + rBoxH / 2 + 6 }}
              p1={{ x: rcx(2), y: rcy(2) - rBoxH / 2 - 7 }}
              progress={rEat2}
              color={C.ok}
              strokeWidth={4.4}
              headSize={15}
              label="eat 'b'"
              labelOffset={{ x: -94, y: 1 }}
              labelFontSize={20}
              glow
            />
            {/* Col 3 Crimson Mismatch Arrows: (0,2) -> (1,3) & (1,2) -> (2,3) */}
            <StraightArrow
              p0={{ x: rcx(2) + rBoxW / 2 + 5, y: rcy(0) + rBoxH / 2 + 4 }}
              p1={{ x: rcx(3) - rBoxW / 2 - 6, y: rcy(1) - rBoxH / 2 - 5 }}
              progress={rKill1}
              color={C.bad}
              strokeWidth={4.2}
              headSize={15}
              dashed
              label="'a'≠'c'"
              labelOffset={{ x: 96, y: 1 }}
              labelFontSize={20}
            />
            <StraightArrow
              p0={{ x: rcx(2) + rBoxW / 2 + 5, y: rcy(1) + rBoxH / 2 + 4 }}
              p1={{ x: rcx(3) - rBoxW / 2 - 6, y: rcy(2) - rBoxH / 2 - 5 }}
              progress={rKill2}
              color={C.bad}
              strokeWidth={4.2}
              headSize={15}
              dashed
              label="'b'≠'c'"
              labelOffset={{ x: 96, y: 1 }}
              labelFontSize={20}
            />
          </g>
        )}
      </svg>

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* FULL-WIDTH BOTTOM SYNTHESIS & LIVE TAKEAWAY CARD (y = 700..914)     */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      {activeBeatIdx < 2 ? (
        <div
          style={{
            position: 'absolute',
            left: 48,
            right: 48,
            top: 700,
            height: 214,
            padding: '0 42px',
            borderRadius: 22,
            background: C.surface,
            border: `1.5px solid ${activeBeatIdx === 0 ? C.star : C.bad}`,
            borderLeft: `6px solid ${activeBeatIdx === 0 ? C.star : C.bad}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 44,
          }}
        >
          <div style={{ maxWidth: 940 }}>
            <div
              style={{
                fontFamily: FONT.mono,
                fontSize: 16,
                fontWeight: 700,
                color: activeBeatIdx === 0 ? C.star : C.bad,
                letterSpacing: '0.07em',
                marginBottom: 10,
              }}
            >
              {activeBeatIdx === 0
                ? 'POST-EOF SIGNATURE · HORIZONTAL ROW-END SKIP'
                : 'DEAD SUFFIX SIGNATURE · MANDATORY LITERAL ANCHOR'}
            </div>
            <div style={{ fontSize: 25, color: C.ivory, lineHeight: 1.44 }}>
              {activeBeatIdx === 0 ? (
                <>
                  Even after <span style={{ fontFamily: FONT.mono, color: C.s, fontWeight: 700 }}>s</span>{' '}
                  ends at Row 1, the DP sweep keeps hopping across every trailing{' '}
                  <span style={{ fontFamily: FONT.mono, color: C.star, fontWeight: 700 }}>x*</span>{' '}
                  atom — chaining{' '}
                  <span style={{ fontFamily: FONT.mono, color: C.ok, fontWeight: 700 }}>
                    (1,1) → (1,3) → (1,5)
                  </span>{' '}
                  to TRUE.
                </>
              ) : (
                <>
                  Wildcard <span style={{ fontFamily: FONT.mono, color: C.ok, fontWeight: 700 }}>.*</span>{' '}
                  turns Column 2 emerald all the way down, yet mandatory literal{' '}
                  <span style={{ fontFamily: FONT.mono, color: C.p, fontWeight: 700 }}>&apos;c&apos;</span>{' '}
                  fails every character — freezing Column 3 all FALSE.
                </>
              )}
            </div>
          </div>

          <div
            style={{
              padding: '22px 30px',
              borderRadius: 16,
              background: C.pillBg,
              border: `1.5px solid ${C.borderHi}`,
              flexShrink: 0,
            }}
          >
            <KaTeX
              tex={activeBeatIdx === 0 ? beat0BottomEq : beat1BottomEq}
              size={28}
              display={false}
            />
          </div>
        </div>
      ) : (
        <div
          style={{
            position: 'absolute',
            left: 48,
            right: 48,
            top: 700,
            height: 214,
            padding: '18px 26px',
            borderRadius: 22,
            background: C.surface,
            border: `1.5px solid ${C.borderHi}`,
            opacity: synthIn,
            transform: `translateY(${lerp(14, 0, synthIn)}px)`,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div
              style={{
                fontFamily: FONT.mono,
                fontSize: 16,
                fontWeight: 700,
                color: C.dp,
                letterSpacing: '0.08em',
              }}
            >
              THE 3 ICONIC DP MATRIX SIGNATURES
            </div>
            <div style={{ fontSize: 18, color: C.muted }}>
              Every Regular Expression DP table reduces to combinations of these three visual patterns
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr 1fr',
              gap: 20,
            }}
          >
            {[
              {
                num: '1.',
                title: 'Row-0 & Vertical Star',
                example: '"aab" / "c*a*b"',
                desc: 'Empty stars hop across Row 0 via dp[0][j−2]; matching stars cascade straight down column j.',
                accent: C.star,
                progVal: sig1In,
              },
              {
                num: '2.',
                title: 'Diagonal Yield-Back',
                example: '"aaa" / "a*a"',
                desc: 'Greedy drops down column j, while a trailing literal reads dp[i−1][j−1] diagonally to reclaim a char.',
                accent: C.ok,
                progVal: sig2In,
              },
              {
                num: '3.',
                title: 'Post-EOF vs Dead Suffix',
                example: '"a"/"ab*c*" vs "ab"/".*c"',
                desc: 'Horizontal trailing x* hops to T after EOF, while an unmatched literal freezes the final column to F.',
                accent: C.bad,
                progVal: sig3In,
              },
            ].map((card) => (
              <div
                key={card.title}
                style={{
                  padding: '13px 18px',
                  borderRadius: 15,
                  background: C.surfaceHi,
                  border: `1.5px solid ${C.border}`,
                  borderTop: `4px solid ${card.accent}`,
                  opacity: card.progVal,
                  transform: `translateY(${lerp(10, 0, card.progVal)}px)`,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'baseline',
                    justifyContent: 'space-between',
                    gap: 10,
                    marginBottom: 7,
                  }}
                >
                  <div style={{ fontFamily: FONT.serif, fontSize: 20.5, fontWeight: 600, color: C.ivory }}>
                    <span style={{ color: card.accent, fontFamily: FONT.mono, marginRight: 6 }}>
                      {card.num}
                    </span>
                    {card.title}
                  </div>
                  <div
                    style={{
                      fontFamily: FONT.mono,
                      fontSize: 13,
                      fontWeight: 700,
                      color: C.p,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {card.example}
                  </div>
                </div>
                <div style={{ fontSize: 16.5, color: C.muted, lineHeight: 1.4 }}>{card.desc}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
