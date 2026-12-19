import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C, FONT, clamp01, easeInOutCubic, easeOutCubic, lerp, prog } from '../theme';
import { T } from '../semanticTex';
import { KaTeX } from '../components/KaTeX';
import { CubicArrow, QuadArrow, StraightArrow, evalCubic, evalLine } from '../components/MotionArrows';
import type { BeatMeta } from '../components/CinemaStage';

// ─────────────────────────────────────────────────────────────────────────────
// Shared Warm Slate Atelier Helpers
// ─────────────────────────────────────────────────────────────────────────────
const beatBounds = (beats: BeatMeta[]) => {
  const b0 = beats[0]?.localStartFrame ?? 0;
  const b1 = beats[1]?.localStartFrame ?? 540;
  const b2 = beats[2]?.localStartFrame ?? 1080;
  const b2End = beats[2]?.localEndFrame ?? b2 + 540;
  return {
    b0,
    b1,
    b2,
    b2End,
    d0: Math.max(120, b1 - b0),
    d1: Math.max(120, b2 - b1),
    d2: Math.max(120, b2End - b2),
  };
};

// High-Contrast Pill Badge (neutral dark slate surface + colored indicator dot + Chalk Ivory text)
const StatusPill: React.FC<{
  text: string;
  accent: string;
  fontSize?: number;
  mono?: boolean;
}> = ({ text, accent, fontSize = 18, mono = true }) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 10,
      padding: '8px 18px',
      borderRadius: 999,
      background: C.pillBg,
      border: `1.5px solid ${accent}`,
      fontFamily: mono ? FONT.mono : FONT.sans,
      fontSize,
      fontWeight: 700,
      color: C.ivory,
      whiteSpace: 'nowrap',
    }}
  >
    <span style={{ width: 9, height: 9, borderRadius: 99, background: accent, flexShrink: 0 }} />
    <span>{text}</span>
  </div>
);

// Verified 5x3 DP Matrix for s = "abcd", p = "d*"
const EARLY_DP_S = ['ε', 'a', 'b', 'c', 'd'];
const EARLY_DP_P = ['ε', 'd', '*'];
const EARLY_DP_VALS: boolean[][] = [
  [true, false, true],
  [false, false, false],
  [false, false, false],
  [false, false, false],
  [false, false, false],
];
// Order of the 10 evaluated non-col-0 cells: (i, j) for i=0..4, j=1..2
const EARLY_DP_ORDER: Array<[number, number]> = [
  [0, 1], [0, 2],
  [1, 1], [1, 2],
  [2, 1], [2, 2],
  [3, 1], [3, 2],
  [4, 1], [4, 2],
];

// Verified Thompson NFA trace for s = "mississippi", p = "mis*is*p*."
// Compiled 7 atoms -> 8 states: q0(m), q1(i), q2(s*), q3(i), q4(s*), q5(p*), q6(.), q7(ACCEPT)
const MISS_CHARS = ['m', 'i', 's', 's', 'i', 's', 's', 'i', 'p', 'p', 'i'];
const MISS_STATES = [
  { q: 0, tok: 'm', star: false, accept: false },
  { q: 1, tok: 'i', star: false, accept: false },
  { q: 2, tok: 's*', star: true, accept: false },
  { q: 3, tok: 'i', star: false, accept: false },
  { q: 4, tok: 's*', star: true, accept: false },
  { q: 5, tok: 'p*', star: true, accept: false },
  { q: 6, tok: '.', star: false, accept: false },
  { q: 7, tok: 'ACCEPT', star: false, accept: true },
];
// Active set AFTER processing char index k (index 0..7) and crash at index 8
const MISS_TRACE: Array<{ active: number[]; short: string; texSet: string; note: string }> = [
  { active: [1], short: '{q1}', texSet: T.q('1'), note: "q0 consumes 'm' → lands on q1." },
  { active: [2, 3], short: '{q2,q3}', texSet: `${T.q('2')},\\,${T.q('3')}`, note: "q1 consumes 'i' → ε-closure opens {q2, q3}." },
  { active: [2, 3], short: '{q2,q3}', texSet: `${T.q('2')},\\,${T.q('3')}`, note: "q2 self-loops on 's' → wave stays {q2, q3}." },
  { active: [2, 3], short: '{q2,q3}', texSet: `${T.q('2')},\\,${T.q('3')}`, note: "q2 absorbs second 's' → wave stays {q2, q3}." },
  { active: [4, 5, 6], short: '{q4..q6}', texSet: `${T.q('4')},\\,${T.q('5')},\\,${T.q('6')}`, note: "q3 consumes 'i' → double ε-skip opens {q4, q5, q6}." },
  { active: [4, 5, 6, 7], short: '{q4..q7}', texSet: `${T.q('4')},\\,${T.q('5')},\\,${T.q('6')},\\,${T.q('7')}`, note: "q4 loops on 's' & dot q6 advances to q7 (ACCEPT)." },
  { active: [4, 5, 6, 7], short: '{q4..q7}', texSet: `${T.q('4')},\\,${T.q('5')},\\,${T.q('6')},\\,${T.q('7')}`, note: "Second 's' keeps both q4 loop and q6→q7 alive." },
  { active: [7], short: '{q7}', texSet: T.q('7'), note: "Only dot q6 survives 'i' → ONLY ACCEPT state q7 left!" },
  { active: [], short: '∅', texSet: '', note: "s[8] = 'p' hits dead end at q7 — curr collapses to ∅!" },
];

// ═════════════════════════════════════════════════════════════════════════════
// ACT 16: NFA EARLY EXIT & ReDoS DEFENSE (3 beats)
// Beat 0: 1-Step Early Exit ("abcd" vs "d*" -> FALSE) vs 5x3 DP Sweep
// Beat 1: Mid-String Abort on "mississippi" vs "mis*is*p*."
// Beat 2: ReDoS Defense: Backtracking vs Thompson NFA ("a"×30+"b" vs "a*a*a*a*a*c")
// ═════════════════════════════════════════════════════════════════════════════
export const Act16NFAEarlyExitReDoS: React.FC<{ beats: BeatMeta[] }> = ({ beats }) => {
  const frame = useCurrentFrame();
  const { b0, b1, b2, d0, d1, d2 } = beatBounds(beats);

  // Beat crossfades (zero visual collision)
  const b0Op = 1 - easeInOutCubic(prog(frame, b1 - 22, 22));
  const b1Op =
    easeOutCubic(prog(frame, b1, 24)) *
    (1 - easeInOutCubic(prog(frame, b2 - 22, 22)));
  const b2Op = easeOutCubic(prog(frame, b2, 26));

  // ── BEAT 0 TIMINGS ("abcd" vs "d*" -> FALSE) ──────────────────────────────
  const nfaDraw = easeOutCubic(prog(frame, b0 + 8, Math.min(48, d0 * 0.14)));
  const epsWave = easeOutCubic(prog(frame, b0 + d0 * 0.14, Math.min(42, d0 * 0.12)));
  const orbAttackT = prog(frame, b0 + d0 * 0.28, Math.min(54, d0 * 0.15));
  const nfaKilled = frame >= b0 + d0 * 0.41;
  const killFlash = easeOutCubic(prog(frame, b0 + d0 * 0.41, Math.min(34, d0 * 0.1)));
  const skipDimT = easeOutCubic(prog(frame, b0 + d0 * 0.48, Math.min(38, d0 * 0.12)));
  const dpSweepT = clamp01(prog(frame, b0 + d0 * 0.22, d0 * 0.62));
  const dpSweptCount = Math.min(10, Math.floor(dpSweepT * 10.99));

  // Beat 0 NFA coordinates (inside 938 x 334 SVG)
  const B0_R = 56;
  const B0_CY = 216;
  const B0_QX = [310, 690];
  const aExit = (-125 * Math.PI) / 180;
  const aEnter = (-55 * Math.PI) / 180;
  const b0Loop = {
    p0: { x: B0_QX[0] + Math.cos(aExit) * (B0_R + 6), y: B0_CY + Math.sin(aExit) * (B0_R + 6) },
    p1: { x: B0_QX[0] - 94, y: B0_CY - B0_R - 142 },
    p2: { x: B0_QX[0] + 94, y: B0_CY - B0_R - 142 },
    p3: { x: B0_QX[0] + Math.cos(aEnter) * (B0_R + 8), y: B0_CY + Math.sin(aEnter) * (B0_R + 8) },
  };
  const b0Orb =
    orbAttackT > 0.02 && orbAttackT < 0.96
      ? evalCubic(b0Loop.p0, b0Loop.p1, b0Loop.p2, b0Loop.p3, Math.min(0.48, easeOutCubic(orbAttackT) * 0.52))
      : null;

  const b0ActiveSet = new Set<number>();
  if (!nfaKilled) {
    b0ActiveSet.add(0);
    if (epsWave > 0.45) b0ActiveSet.add(1);
  }
  const b0HeaderTex = `${T.s('\\text{"abcd"}')} \\not\\sim ${T.p('\\text{"d*"}')} \\implies ${T.bad()}`;
  const b0TraceTex = nfaKilled
    ? `${T.curr()} = \\{${T.q('0')},\\,${T.q('1')}\\} \\;\\xrightarrow{${T.sAt('0')} = \\text{'a'} \\neq \\text{'d'}}\\; \\emptyset \\;\\implies\\; ${T.bad()}`
    : `${T.curr()} = \\{${T.q('0')}${epsWave > 0.45 ? `,\\,${T.q('1')}` : ''}\\} \\quad (\\text{awaiting } ${T.sAt('0')})`;

  // ── BEAT 1 TIMINGS ("mississippi" vs "mis*is*p*.") ───────────────────────
  const b1NfaDraw = easeOutCubic(prog(frame, b1 + 6, Math.min(40, d1 * 0.1)));
  // Smooth step progression from -0.5 (start) through 0..8 across 12%..74% of beat 1
  const waveProg = clamp01(prog(frame, b1 + d1 * 0.1, d1 * 0.62));
  const rawStep = lerp(-0.4, 8.6, waveProg);
  const stepIdx = Math.min(8, Math.floor(rawStep));
  const isAborted = stepIdx >= 8;
  const abortReveal = easeOutCubic(prog(frame, b1 + d1 * 0.66, Math.min(36, d1 * 0.1)));
  const activeMissSet = new Set<number>(stepIdx < 0 ? [0] : MISS_TRACE[stepIdx].active);

  const b1HeaderTex = `${T.s('\\text{"mississippi"}')} \\not\\sim ${T.p('\\text{"mis*is*p*."}')} \\implies ${T.bad()}`;
  const b1TraceTex =
    stepIdx < 0
      ? `${T.curr()} = \\{${T.q('0')}\\} \\quad (\\text{ready at } ${T.sAt('0')})`
      : isAborted
      ? `${T.curr('7')} = \\{${T.q('7')}\\} \\;\\xrightarrow{${T.sAt('8')} = \\text{'p'}}\\; ${T.curr('8')} = \\emptyset \\;\\implies\\; ${T.bad()}`
      : `${T.sAt(String(stepIdx))} = \\text{'${MISS_CHARS[stepIdx]}'} \\;\\implies\\; ${T.curr()} = \\{${MISS_TRACE[stepIdx].texSet}\\}`;

  // Beat 1 8-state NFA coordinates (inside 1776 x 268 SVG)
  const B1_R = 36;
  const B1_CY = 168;
  const b1Qx = (q: number) => 136 + q * 214;

  // ── BEAT 2 TIMINGS (ReDoS Defense) ────────────────────────────────────────
  const chartT = easeInOutCubic(prog(frame, b2 + d2 * 0.08, d2 * 0.42));
  const barT = easeOutCubic(prog(frame, b2 + d2 * 0.24, d2 * 0.34));
  const gapArrowT = easeOutCubic(prog(frame, b2 + d2 * 0.48, Math.min(44, d2 * 0.14)));
  const cardsIn = easeOutCubic(prog(frame, b2 + d2 * 0.54, Math.min(48, d2 * 0.16)));

  const b2HeroTex = `O(2^{${T.m()} + ${T.n()}}) \\;\\text{vs}\\; O(${T.m()} \\cdot ${T.k()})`;
  const b2ArrowTex = `O(2^{${T.m()} + ${T.n()}}) \\;\\to\\; O(${T.m()} \\cdot ${T.k()})`;

  // Growth chart geometry (884 x 428 SVG)
  const plotL = 86;
  const plotR = 684;
  const plotT = 36;
  const plotB = 372;
  const EXP_SUP: Record<number, string> = { 1: '¹', 3: '³', 5: '⁵', 7: '⁷', 9: '⁹' };
  const xOfM = (m: number) => plotL + ((m - 5) / 25) * (plotR - plotL);
  const yOfLog = (lg: number) => plotB - (lg / 9.5) * (plotB - plotT);
  const btLogAt = (m: number) => 1.55 + 7.45 * Math.pow((m - 5) / 25, 1.06); // ~35 -> 10^9
  const nfaLogAt = (m: number) => Math.log10(m * 5); // 25 -> 150

  const sampleCount = 36;
  const currM = lerp(5, 30, chartT);
  const btPts: string[] = [];
  const nfaPts: string[] = [];
  for (let sIdx = 0; sIdx <= sampleCount; sIdx++) {
    const mVal = lerp(5, currM, sIdx / sampleCount);
    btPts.push(`${xOfM(mVal).toFixed(1)},${yOfLog(btLogAt(mVal)).toFixed(1)}`);
    nfaPts.push(`${xOfM(mVal).toFixed(1)},${yOfLog(nfaLogAt(mVal)).toFixed(1)}`);
  }
  const btEndPt = { x: xOfM(currM), y: yOfLog(btLogAt(currM)) };
  const nfaEndPt = { x: xOfM(currM), y: yOfLog(nfaLogAt(currM)) };

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* BEAT 0: 1-STEP EARLY EXIT ("abcd" vs "d*") vs 5×3 DP SWEEP         */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      {b0Op > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: b0Op }}>
          {/* Editorial Header */}
          <div
            style={{
              position: 'absolute',
              left: 72,
              right: 72,
              top: 26,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{ fontFamily: FONT.serif, fontSize: 42, fontWeight: 600, color: C.ivory }}>
                Thompson NFA · 1-Step Early Exit
              </div>
              <div style={{ fontSize: 20, color: C.muted, marginTop: 4 }}>
                Instant rejection when active states collapse to empty — while DP sweeps the whole table
              </div>
            </div>
            <div
              style={{
                padding: '12px 26px',
                borderRadius: 16,
                background: C.surface,
                border: `1.5px solid ${C.borderHi}`,
              }}
            >
              <KaTeX tex={b0HeaderTex} size={27} display={false} />
            </div>
          </div>

          {/* Side-by-Side Comparison Stage (y = 118..948) */}
          <div
            style={{
              position: 'absolute',
              left: 72,
              right: 72,
              top: 118,
              height: 830,
              display: 'grid',
              gridTemplateColumns: '998px 1fr',
              gap: 32,
            }}
          >
            {/* LEFT PANEL: 2-STATE THOMPSON NFA (1 STEP!) */}
            <div
              style={{
                padding: '24px 30px',
                borderRadius: 22,
                background: C.surface,
                border: `1.5px solid ${nfaKilled ? C.ok : C.border}`,
                borderTop: `5px solid ${C.star}`,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontFamily: FONT.serif, fontSize: 30, fontWeight: 600, color: C.ivory }}>
                    2-State Thompson NFA
                  </div>
                  <div style={{ fontSize: 19, color: C.muted, marginTop: 2 }}>
                    Compiles <span style={{ fontFamily: FONT.mono, color: C.p }}>&quot;d*&quot;</span> into 1 star loop + ε-skip
                  </div>
                </div>
                <StatusPill
                  text={nfaKilled ? '1 STEP · 75% SKIPPED' : 'curr = {q0, q1}'}
                  accent={nfaKilled ? C.ok : C.star}
                  fontSize={18}
                />
              </div>

              {/* 2-State Automaton SVG */}
              <svg width={938} height={334} viewBox="0 0 938 334" style={{ overflow: 'visible' }}>
                <StraightArrow
                  p0={{ x: 66, y: B0_CY }}
                  p1={{ x: B0_QX[0] - B0_R - 12, y: B0_CY }}
                  progress={nfaDraw}
                  color={C.s}
                  strokeWidth={4.2}
                  headSize={14.5}
                  label="START"
                  labelOffset={{ x: 0, y: -34 }}
                  labelFontSize={18}
                />

                {/* Self-loop 'd' on q0 */}
                <CubicArrow
                  p0={b0Loop.p0}
                  p1={b0Loop.p1}
                  p2={b0Loop.p2}
                  p3={b0Loop.p3}
                  progress={nfaDraw}
                  color={nfaKilled ? C.bad : C.p}
                  strokeWidth={nfaKilled ? 4.8 : 4.0}
                  headSize={14.5}
                  label="d (1+×)"
                  labelOffset={{ x: 0, y: -30 }}
                  labelFontSize={19}
                  glow={orbAttackT > 0.05}
                />

                {/* Dashed ε-skip q0 -> q1 */}
                <StraightArrow
                  p0={{ x: B0_QX[0] + B0_R + 8, y: B0_CY }}
                  p1={{ x: B0_QX[1] - B0_R - 12, y: B0_CY }}
                  progress={nfaDraw}
                  color={nfaKilled ? C.borderHi : C.star}
                  strokeWidth={epsWave > 0.1 && !nfaKilled ? 4.8 : 3.8}
                  headSize={14.5}
                  dashed
                  label="ε (0×)"
                  labelOffset={{ x: 0, y: 38 }}
                  labelFontSize={19}
                  glow={epsWave > 0.1 && !nfaKilled}
                />

                {/* Rejection callout badge cleanly separated to right of self-loop */}
                {killFlash > 0.02 && (
                  <g opacity={killFlash}>
                    <rect
                      x={408}
                      y={54}
                      width={244}
                      height={54}
                      rx={12}
                      fill={C.pillBg}
                      stroke={C.bad}
                      strokeWidth={2.2}
                    />
                    <circle cx={432} cy={81} r={5.5} fill={C.bad} />
                    <text
                      x={544}
                      y={88}
                      textAnchor="middle"
                      fontFamily={FONT.mono}
                      fontSize={20}
                      fontWeight={700}
                      fill={C.ivory}
                    >
                      &apos;a&apos; ≠ &apos;d&apos; → DEAD
                    </text>
                  </g>
                )}

                {/* State Circles q0 & q1 (ACCEPT) */}
                {[
                  { q: 0, sub: 'd*  (atom 0)', accept: false },
                  { q: 1, sub: 'ACCEPT', accept: true },
                ].map((st) => {
                  const x = B0_QX[st.q];
                  const isAct = b0ActiveSet.has(st.q);
                  const borderCol = nfaKilled ? C.border : st.accept ? C.ok : isAct ? C.star : C.borderHi;
                  return (
                    <g key={`b0-q-${st.q}`}>
                      {isAct && (
                        <circle
                          cx={x}
                          cy={B0_CY}
                          r={B0_R + 13}
                          fill="none"
                          stroke={st.accept ? C.ok : C.star}
                          strokeWidth={2.8}
                          opacity={0.55}
                        />
                      )}
                      <circle
                        cx={x}
                        cy={B0_CY}
                        r={B0_R}
                        fill={isAct ? C.surfaceHi : C.pillBg}
                        stroke={borderCol}
                        strokeWidth={isAct ? 3.8 : 2.2}
                        opacity={nfaKilled ? 0.55 : 1}
                      />
                      {st.accept && (
                        <circle
                          cx={x}
                          cy={B0_CY}
                          r={B0_R - 10}
                          fill="none"
                          stroke={nfaKilled ? C.dim : C.ok}
                          strokeWidth={2.2}
                        />
                      )}
                      <text
                        x={x}
                        y={B0_CY + 10}
                        textAnchor="middle"
                        fontFamily={FONT.mono}
                        fontSize={31}
                        fontWeight={700}
                        fill={nfaKilled ? C.muted : C.ivory}
                      >
                        q{st.q}
                      </text>
                      <text
                        x={x}
                        y={B0_CY + B0_R + 34}
                        textAnchor="middle"
                        fontFamily={FONT.mono}
                        fontSize={19}
                        fontWeight={700}
                        fill={st.accept && !nfaKilled ? C.ok : C.muted}
                      >
                        {st.sub}
                      </text>
                    </g>
                  );
                })}

                {/* Character 'a' probe orb bouncing off the 'd' self-loop */}
                {b0Orb && (
                  <g>
                    <circle cx={b0Orb.x} cy={b0Orb.y} r={22} fill={C.bad} opacity={0.3} />
                    <circle cx={b0Orb.x} cy={b0Orb.y} r={14} fill={C.pillBg} stroke={C.bad} strokeWidth={3.5} />
                    <text
                      x={b0Orb.x}
                      y={b0Orb.y + 6}
                      textAnchor="middle"
                      fontFamily={FONT.mono}
                      fontSize={17}
                      fontWeight={700}
                      fill={C.ivory}
                    >
                      a
                    </text>
                  </g>
                )}
              </svg>

              {/* 4-Character Stream ("a" | "b c d" SKIPPED!) */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 24,
                  padding: '12px 16px',
                  borderRadius: 18,
                  background: C.pillBg,
                  border: `1.5px solid ${C.border}`,
                }}
              >
                {/* s[0] = 'a' */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
                  <div
                    style={{
                      position: 'relative',
                      width: 96,
                      height: 98,
                      borderRadius: 16,
                      background: C.surfaceHi,
                      border: `3px solid ${nfaKilled ? C.bad : C.s}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: 5,
                        background: nfaKilled ? C.bad : C.s,
                      }}
                    />
                    <span
                      style={{
                        position: 'absolute',
                        top: 8,
                        left: 10,
                        fontFamily: FONT.mono,
                        fontSize: 14,
                        color: C.muted,
                        fontWeight: 600,
                      }}
                    >
                      0
                    </span>
                    <span style={{ fontFamily: FONT.mono, fontSize: 42, fontWeight: 700, color: C.ivory, marginTop: 4 }}>
                      a
                    </span>
                  </div>
                  <span
                    style={{
                      fontFamily: FONT.mono,
                      fontSize: 16,
                      fontWeight: 700,
                      color: nfaKilled ? C.bad : C.s,
                    }}
                  >
                    {nfaKilled ? 'STEP 1 · KILL' : 'READ s[0]'}
                  </span>
                </div>

                {/* Crimson Abort Wall */}
                <div
                  style={{
                    width: 4,
                    height: 132,
                    borderRadius: 4,
                    background: nfaKilled ? C.bad : C.border,
                    opacity: nfaKilled ? 1 : 0.4,
                  }}
                />

                {/* Dimmed "bcd" group */}
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 10,
                    padding: '12px 22px',
                    borderRadius: 16,
                    border: `2px dashed ${nfaKilled ? C.ok : C.border}`,
                    background: C.surface,
                  }}
                >
                  <div style={{ display: 'flex', gap: 18 }}>
                    {['b', 'c', 'd'].map((ch, idx) => (
                      <div
                        key={`b0-sk-${ch}`}
                        style={{
                          position: 'relative',
                          width: 90,
                          height: 92,
                          borderRadius: 15,
                          background: C.pillBg,
                          border: `2px solid ${C.border}`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          opacity: lerp(1, 0.34, skipDimT),
                          overflow: 'hidden',
                        }}
                      >
                        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 4, background: C.dim }} />
                        <span
                          style={{
                            position: 'absolute',
                            top: 7,
                            left: 9,
                            fontFamily: FONT.mono,
                            fontSize: 13.5,
                            color: C.muted,
                          }}
                        >
                          {idx + 1}
                        </span>
                        <span style={{ fontFamily: FONT.mono, fontSize: 38, fontWeight: 700, color: C.ivory, marginTop: 4 }}>
                          {ch}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div style={{ opacity: Math.max(0.25, skipDimT) }}>
                    <StatusPill text="SKIPPED (3 chars never read!)" accent={C.ok} fontSize={17} mono={false} />
                  </div>
                </div>
              </div>

              {/* Live Semantic LaTeX Transition Readout */}
              <div
                style={{
                  padding: '16px 24px',
                  borderRadius: 14,
                  background: C.pillBg,
                  border: `1.5px solid ${C.border}`,
                  borderLeft: `6px solid ${nfaKilled ? C.bad : C.star}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <KaTeX tex={b0TraceTex} size={24} display={false} />
              </div>
            </div>

            {/* RIGHT PANEL: 5×3 DP TABLE SWEEP (ALL 10 CELLS!) */}
            <div
              style={{
                padding: '24px 30px',
                borderRadius: 22,
                background: C.surface,
                border: `1.5px solid ${C.border}`,
                borderTop: `5px solid ${C.dp}`,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontFamily: FONT.serif, fontSize: 30, fontWeight: 600, color: C.ivory }}>
                    5 × 3 DP Sweep
                  </div>
                  <div style={{ fontSize: 19, color: C.muted, marginTop: 2 }}>
                    Still evaluates all 10 inner cells
                  </div>
                </div>
                <StatusPill
                  text={`${dpSweptCount} / 10 cells`}
                  accent={dpSweptCount >= 4 ? C.bad : C.dp}
                  fontSize={18}
                />
              </div>

              {/* 5 × 3 Matrix */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
                {/* Column Headers */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '86px repeat(3, 1fr) 114px',
                    gap: 12,
                    alignItems: 'center',
                  }}
                >
                  <div style={{ fontFamily: FONT.mono, fontSize: 17, color: C.muted, textAlign: 'center' }}>
                    <span style={{ color: C.s }}>s</span> \ <span style={{ color: C.p }}>p</span>
                  </div>
                  {EARLY_DP_P.map((ch, j) => (
                    <div
                      key={`dp-ch-${j}`}
                      style={{
                        height: 44,
                        borderRadius: 11,
                        background: C.pillBg,
                        border: `1.5px solid ${C.border}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 8,
                        fontFamily: FONT.mono,
                        fontSize: 20,
                        fontWeight: 700,
                        color: j === 0 ? C.muted : C.p,
                      }}
                    >
                      <span>{ch}</span>
                      <span style={{ fontSize: 14, color: C.j }}>j={j}</span>
                    </div>
                  ))}
                  <div style={{ fontFamily: FONT.mono, fontSize: 14, color: C.muted, textAlign: 'center', letterSpacing: '0.05em' }}>
                    ROW
                  </div>
                </div>

                {/* 5 Matrix Rows */}
                {EARLY_DP_S.map((ch, i) => {
                  const rowReached = i === 0 || dpSweptCount >= i * 2 + 1;
                  const rowDone = dpSweptCount >= (i + 1) * 2;
                  return (
                    <div
                      key={`dp-r-${i}`}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '86px repeat(3, 1fr) 114px',
                        gap: 12,
                        alignItems: 'center',
                      }}
                    >
                      {/* Row Header */}
                      <div
                        style={{
                          height: 74,
                          borderRadius: 12,
                          background: C.pillBg,
                          border: `1.5px solid ${rowReached ? C.borderHi : C.border}`,
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontFamily: FONT.mono,
                        }}
                      >
                        <span style={{ fontSize: 21, fontWeight: 700, color: i === 0 ? C.muted : C.s }}>{ch}</span>
                        <span style={{ fontSize: 13, color: C.i }}>i={i}</span>
                      </div>

                      {/* 3 DP Cells */}
                      {[0, 1, 2].map((j) => {
                        const val = EARLY_DP_VALS[i][j];
                        const orderIdx = EARLY_DP_ORDER.findIndex(([ri, cj]) => ri === i && cj === j);
                        const revealed = j === 0 ? i === 0 || rowReached : orderIdx < dpSweptCount;
                        const isHead = orderIdx >= 0 && orderIdx === dpSweptCount - 1 && dpSweptCount < 10;
                        const isWasted = i >= 2 && j >= 1 && revealed;
                        const borderColor = isHead
                          ? C.dp
                          : val && revealed
                          ? C.ok
                          : isWasted
                          ? C.bad
                          : C.border;
                        return (
                          <div
                            key={`dp-c-${i}-${j}`}
                            style={{
                              height: 74,
                              borderRadius: 13,
                              background: isHead ? C.surfaceHi : C.pillBg,
                              border: `${isHead ? 3 : 1.8}px solid ${borderColor}`,
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              justifyContent: 'center',
                              position: 'relative',
                              opacity: revealed ? 1 : 0.35,
                            }}
                          >
                            <span
                              style={{
                                fontFamily: FONT.mono,
                                fontSize: 27,
                                fontWeight: 700,
                                color: !revealed ? C.dim : val ? C.ok : C.ivory,
                              }}
                            >
                              {revealed ? (val ? 'T' : 'F') : '·'}
                            </span>
                            {orderIdx >= 0 && revealed && (
                              <span
                                style={{
                                  position: 'absolute',
                                  top: 5,
                                  right: 8,
                                  fontFamily: FONT.mono,
                                  fontSize: 12.5,
                                  color: isWasted ? C.bad : C.muted,
                                  fontWeight: 700,
                                }}
                              >
                                #{orderIdx + 1}
                              </span>
                            )}
                          </div>
                        );
                      })}

                      {/* Row Status Tag */}
                      <div
                        style={{
                          fontFamily: FONT.mono,
                          fontSize: 15.5,
                          fontWeight: 700,
                          textAlign: 'center',
                          color: i === 0 ? C.ok : i === 1 ? C.muted : rowDone ? C.bad : C.dim,
                          opacity: rowReached ? 1 : 0.3,
                        }}
                      >
                        {i === 0 ? 'row-0 ok' : i === 1 ? 'all F' : rowDone ? 'wasted!' : 'sweeping'}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Footer Takeaway */}
              <div
                style={{
                  padding: '16px 22px',
                  borderRadius: 14,
                  background: C.pillBg,
                  border: `1.5px solid ${C.border}`,
                  borderLeft: `6px solid ${C.bad}`,
                  fontSize: 20,
                  color: C.muted,
                  lineHeight: 1.45,
                }}
              >
                Even at row 4 (<span style={{ fontFamily: FONT.mono, color: C.s }}>&apos;d&apos;</span>),{' '}
                <span style={{ fontFamily: FONT.mono, color: C.ivory, fontWeight: 600 }}>dp[3][2] = F</span> keeps{' '}
                <span style={{ fontFamily: FONT.mono, color: C.ivory, fontWeight: 600 }}>dp[4][2] = F</span>. DP sweeps{' '}
                <strong style={{ color: C.ivory }}>all 10 cells</strong>; NFA aborts at step 1.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* BEAT 1: MID-STRING ABORT ("mississippi" vs "mis*is*p*.")           */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      {b1Op > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: b1Op }}>
          {/* Editorial Header */}
          <div
            style={{
              position: 'absolute',
              left: 72,
              right: 72,
              top: 26,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{ fontFamily: FONT.serif, fontSize: 42, fontWeight: 600, color: C.ivory }}>
                Mid-String Abort · Live Active Wave
              </div>
              <div style={{ fontSize: 20, color: C.muted, marginTop: 4 }}>
                NFA wave surfs indices 0..7, exhausts pattern at q7, then slams into curr = ∅ on index 8 (&apos;p&apos;)
              </div>
            </div>
            <div
              style={{
                padding: '12px 24px',
                borderRadius: 16,
                background: C.surface,
                border: `1.5px solid ${C.borderHi}`,
              }}
            >
              <KaTeX tex={b1HeaderTex} size={25} display={false} />
            </div>
          </div>

          {/* UPPER PANEL: FULL-WIDTH 8-STATE COMPILED AUTOMATON (y = 118..388) */}
          <div
            style={{
              position: 'absolute',
              left: 72,
              right: 72,
              top: 118,
              height: 270,
              borderRadius: 22,
              background: C.surface,
              border: `1.5px solid ${isAborted ? C.bad : C.border}`,
              overflow: 'hidden',
            }}
          >
            <svg width={1776} height={270} viewBox="0 0 1776 270">
              <StraightArrow
                p0={{ x: 22, y: B1_CY }}
                p1={{ x: b1Qx(0) - B1_R - 10, y: B1_CY }}
                progress={b1NfaDraw}
                color={C.s}
                strokeWidth={3.6}
                headSize={12}
                label="IN"
                labelOffset={{ x: 0, y: -28 }}
                labelFontSize={15}
              />

              {/* Transitions between q0..q7 */}
              {[
                { from: 0, to: 1, label: 'm', dashed: false, col: C.p },
                { from: 1, to: 2, label: 'i', dashed: false, col: C.p },
                { from: 2, to: 3, label: 'ε', dashed: true, col: C.star },
                { from: 3, to: 4, label: 'i', dashed: false, col: C.p },
                { from: 4, to: 5, label: 'ε', dashed: true, col: C.star },
                { from: 5, to: 6, label: 'ε', dashed: true, col: C.star },
                { from: 6, to: 7, label: '.', dashed: false, col: C.ok },
              ].map((e) => {
                const edgeHot = activeMissSet.has(e.from) || (e.dashed && activeMissSet.has(e.to) && activeMissSet.has(e.from));
                return (
                  <StraightArrow
                    key={`m-e-${e.from}`}
                    p0={{ x: b1Qx(e.from) + B1_R + 7, y: B1_CY }}
                    p1={{ x: b1Qx(e.to) - B1_R - 10, y: B1_CY }}
                    progress={b1NfaDraw}
                    color={isAborted ? C.borderHi : e.col}
                    strokeWidth={edgeHot && !isAborted ? 4.4 : 3.2}
                    headSize={12.5}
                    dashed={e.dashed}
                    label={e.label}
                    labelOffset={{ x: 0, y: e.dashed ? 32 : -30 }}
                    labelFontSize={16}
                    glow={edgeHot && !isAborted}
                  />
                );
              })}

              {/* Self-loops on star states q2 (s*), q4 (s*), q5 (p*) */}
              {[
                { q: 2, ch: 's' },
                { q: 4, ch: 's' },
                { q: 5, ch: 'p' },
              ].map((lp) => {
                const qx = b1Qx(lp.q);
                const ex = (-126 * Math.PI) / 180;
                const en = (-54 * Math.PI) / 180;
                const hot = activeMissSet.has(lp.q) && !isAborted;
                return (
                  <CubicArrow
                    key={`m-lp-${lp.q}`}
                    p0={{ x: qx + Math.cos(ex) * (B1_R + 5), y: B1_CY + Math.sin(ex) * (B1_R + 5) }}
                    p1={{ x: qx - 66, y: B1_CY - B1_R - 104 }}
                    p2={{ x: qx + 66, y: B1_CY - B1_R - 104 }}
                    p3={{ x: qx + Math.cos(en) * (B1_R + 6), y: B1_CY + Math.sin(en) * (B1_R + 6) }}
                    progress={b1NfaDraw}
                    color={isAborted ? C.borderHi : C.p}
                    strokeWidth={hot ? 4.4 : 3.2}
                    headSize={12}
                    label={lp.ch}
                    labelOffset={{ x: 0, y: -24 }}
                    labelFontSize={16}
                    glow={hot}
                  />
                );
              })}

              {/* 8 State Circles */}
              {MISS_STATES.map((st) => {
                const x = b1Qx(st.q);
                const isAct = activeMissSet.has(st.q);
                const onlyAcceptLeft = stepIdx === 7 && st.q === 7;
                const accent = onlyAcceptLeft
                  ? C.j
                  : st.accept
                  ? C.ok
                  : isAct
                  ? C.star
                  : C.borderHi;
                return (
                  <g key={`m-q-${st.q}`}>
                    {isAct && (
                      <circle
                        cx={x}
                        cy={B1_CY}
                        r={B1_R + 10}
                        fill="none"
                        stroke={accent}
                        strokeWidth={2.6}
                        opacity={0.62}
                      />
                    )}
                    <circle
                      cx={x}
                      cy={B1_CY}
                      r={B1_R}
                      fill={isAct ? C.surfaceHi : C.pillBg}
                      stroke={isAborted ? C.border : accent}
                      strokeWidth={isAct ? 3.5 : 2}
                      opacity={isAborted ? 0.45 : 1}
                    />
                    {st.accept && (
                      <circle
                        cx={x}
                        cy={B1_CY}
                        r={B1_R - 8}
                        fill="none"
                        stroke={isAborted ? C.dim : onlyAcceptLeft ? C.j : C.ok}
                        strokeWidth={2}
                      />
                    )}
                    <text
                      x={x}
                      y={B1_CY + 8}
                      textAnchor="middle"
                      fontFamily={FONT.mono}
                      fontSize={23}
                      fontWeight={700}
                      fill={isAborted ? C.muted : C.ivory}
                    >
                      q{st.q}
                    </text>
                    <text
                      x={x}
                      y={B1_CY + B1_R + 28}
                      textAnchor="middle"
                      fontFamily={FONT.mono}
                      fontSize={16}
                      fontWeight={700}
                      fill={st.accept && !isAborted ? C.ok : C.muted}
                    >
                      {st.tok}
                    </text>
                  </g>
                );
              })}

              {/* Dead-end barrier to the right of q7 when aborted */}
              {isAborted && (
                <g opacity={abortReveal}>
                  <line
                    x1={1698}
                    y1={B1_CY - 44}
                    x2={1698}
                    y2={B1_CY + 44}
                    stroke={C.bad}
                    strokeWidth={4.5}
                    strokeLinecap="round"
                  />
                  <text
                    x={1736}
                    y={B1_CY - 6}
                    textAnchor="middle"
                    fontFamily={FONT.mono}
                    fontSize={16}
                    fontWeight={700}
                    fill={C.bad}
                  >
                    NO
                  </text>
                  <text
                    x={1736}
                    y={B1_CY + 16}
                    textAnchor="middle"
                    fontFamily={FONT.mono}
                    fontSize={16}
                    fontWeight={700}
                    fill={C.bad}
                  >
                    EDGE
                  </text>
                </g>
              )}
            </svg>
          </div>

          {/* MIDDLE HERO: FULL-WIDTH 11-CHAR STREAM RIBBON (y = 410..680) */}
          <div
            style={{
              position: 'absolute',
              left: 72,
              right: 72,
              top: 410,
              height: 270,
              padding: '18px 24px',
              borderRadius: 22,
              background: C.surface,
              border: `1.5px solid ${C.border}`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <span style={{ fontFamily: FONT.serif, fontSize: 25, fontWeight: 600, color: C.ivory }}>
                  11-Character Input Stream
                </span>
                <span style={{ fontFamily: FONT.mono, fontSize: 18, color: C.muted }}>
                  indices 0..7 surf → index 8 (&apos;p&apos;) collapses wave
                </span>
              </div>
              <StatusPill
                text={
                  isAborted
                    ? 'curr = ∅ AT INDEX 8 · ABORTED EARLY!'
                    : stepIdx < 0
                    ? 'INITIALIZING WAVE'
                    : `SURFING INDEX ${stepIdx} · curr = ${MISS_TRACE[stepIdx].short}`
                }
                accent={isAborted ? C.bad : stepIdx === 7 ? C.j : C.star}
                fontSize={17}
              />
            </div>

            {/* 11 Tiles: 0..7 active ribbon | Abort Wall | 8..10 dimmed "ppi" */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
              {/* Indices 0..7 */}
              <div style={{ display: 'flex', gap: 13 }}>
                {MISS_CHARS.slice(0, 8).map((ch, idx) => {
                  const visited = idx < stepIdx;
                  const current = idx === stepIdx;
                  const accent = current
                    ? idx === 7
                      ? C.j
                      : C.star
                    : visited
                    ? C.ok
                    : C.borderHi;
                  return (
                    <div
                      key={`ms-${idx}`}
                      style={{
                        position: 'relative',
                        width: 134,
                        height: 152,
                        borderRadius: 15,
                        background: current ? C.surfaceHi : C.pillBg,
                        border: `${current ? 3 : 1.8}px solid ${accent}`,
                        boxShadow: current ? `0 0 24px ${accent}33` : 'none',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '10px 8px 12px',
                        overflow: 'hidden',
                        transform: current ? 'translateY(-6px)' : 'none',
                      }}
                    >
                      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 5, background: accent }} />
                      <span
                        style={{
                          alignSelf: 'flex-start',
                          fontFamily: FONT.mono,
                          fontSize: 14,
                          fontWeight: 700,
                          color: current ? C.ivory : C.muted,
                          marginTop: 2,
                        }}
                      >
                        {idx}
                      </span>
                      <span style={{ fontFamily: FONT.mono, fontSize: 44, fontWeight: 700, color: C.ivory, lineHeight: 1 }}>
                        {ch}
                      </span>
                      <span
                        style={{
                          fontFamily: FONT.mono,
                          fontSize: 14.5,
                          fontWeight: 700,
                          color: current || visited ? (idx === 7 ? C.j : C.star) : C.dim,
                        }}
                      >
                        {visited || current ? MISS_TRACE[idx].short : '·'}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Crimson Abort Divider */}
              <div
                style={{
                  width: 5,
                  height: 164,
                  borderRadius: 4,
                  background: isAborted ? C.bad : C.border,
                  margin: '0 4px',
                }}
              />

              {/* Indices 8, 9, 10 ("ppi") — Dimmed & Stamped ABORTED EARLY! */}
              <div
                style={{
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 12px',
                  borderRadius: 16,
                  border: `2px dashed ${isAborted ? C.bad : C.border}`,
                  background: C.pillBg,
                }}
              >
                <div style={{ display: 'flex', gap: 12 }}>
                  {MISS_CHARS.slice(8, 11).map((ch, offset) => {
                    const idx = 8 + offset;
                    const isCrashChar = idx === 8 && isAborted;
                    const tileOp = isAborted ? (idx === 8 ? 0.72 : 0.32) : 0.85;
                    return (
                      <div
                        key={`ms-tail-${idx}`}
                        style={{
                          position: 'relative',
                          width: 132,
                          height: 124,
                          borderRadius: 14,
                          background: C.surface,
                          border: `${isCrashChar ? 2.8 : 1.6}px solid ${isCrashChar ? C.bad : C.border}`,
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '8px 8px 10px',
                          opacity: tileOp,
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            right: 0,
                            height: 4,
                            background: isCrashChar ? C.bad : C.dim,
                          }}
                        />
                        <span
                          style={{
                            alignSelf: 'flex-start',
                            fontFamily: FONT.mono,
                            fontSize: 13.5,
                            fontWeight: 700,
                            color: isCrashChar ? C.bad : C.muted,
                          }}
                        >
                          {idx}
                        </span>
                        <span style={{ fontFamily: FONT.mono, fontSize: 40, fontWeight: 700, color: C.ivory, lineHeight: 1 }}>
                          {ch}
                        </span>
                        <span
                          style={{
                            fontFamily: FONT.mono,
                            fontSize: 14,
                            fontWeight: 700,
                            color: isCrashChar ? C.bad : C.dim,
                          }}
                        >
                          {isCrashChar ? 'curr = ∅' : 'SKIPPED'}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <div
                  style={{
                    fontFamily: FONT.mono,
                    fontSize: 15.5,
                    fontWeight: 700,
                    color: isAborted ? C.bad : C.muted,
                    letterSpacing: '0.04em',
                  }}
                >
                  {isAborted ? 'ABORTED EARLY · "ppi" UNMATCHABLE' : 'TAIL "ppi" (INDICES 8–10)'}
                </div>
              </div>
            </div>
          </div>

          {/* BOTTOM 2 EDITORIAL PANELS (y = 702..948) */}
          <div
            style={{
              position: 'absolute',
              left: 72,
              right: 72,
              top: 702,
              height: 246,
              display: 'grid',
              gridTemplateColumns: '1.22fr 1fr',
              gap: 32,
            }}
          >
            {/* Left: Live State-Set Formula */}
            <div
              style={{
                padding: '26px 34px',
                borderRadius: 22,
                background: C.surface,
                border: `1.5px solid ${C.border}`,
                borderLeft: `6px solid ${isAborted ? C.bad : C.star}`,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontFamily: FONT.serif, fontSize: 28, fontWeight: 600, color: C.ivory }}>
                  {isAborted ? 'Fatal Collapse at Index 8' : 'Live NFA Wave Transition'}
                </span>
                <span style={{ fontFamily: FONT.mono, fontSize: 18, color: C.muted }}>
                  {stepIdx < 0 ? 'Start' : `Step i = ${stepIdx}`}
                </span>
              </div>
              <div
                style={{
                  padding: '14px 20px',
                  borderRadius: 14,
                  background: C.pillBg,
                  border: `1px solid ${C.border}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <KaTeX tex={b1TraceTex} size={25} display={false} />
              </div>
              <div style={{ fontSize: 20.5, color: C.muted, lineHeight: 1.4 }}>
                {stepIdx < 0 ? 'Initial epsilon-closure starts at q0.' : MISS_TRACE[stepIdx].note}
              </div>
            </div>

            {/* Right: Early-Exit Savings Comparison */}
            <div
              style={{
                padding: '26px 34px',
                borderRadius: 22,
                background: C.surface,
                border: `1.5px solid ${C.border}`,
                borderLeft: `6px solid ${C.ok}`,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ fontFamily: FONT.serif, fontSize: 28, fontWeight: 600, color: C.ivory }}>
                Why Streaming NFA Wins on Mismatches
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div
                  style={{
                    padding: '14px 18px',
                    borderRadius: 14,
                    background: C.pillBg,
                    border: `1.5px solid ${C.ok}`,
                  }}
                >
                  <div style={{ fontFamily: FONT.mono, fontSize: 15, color: C.ok, fontWeight: 700 }}>
                    THOMPSON NFA
                  </div>
                  <div style={{ fontFamily: FONT.mono, fontSize: 22, color: C.ivory, fontWeight: 700, marginTop: 4 }}>
                    Aborts at idx 8
                  </div>
                  <div style={{ fontSize: 17, color: C.muted, marginTop: 4 }}>
                    Never scans tail <span style={{ fontFamily: FONT.mono, color: C.ivory }}>&quot;pi&quot;</span>
                  </div>
                </div>
                <div
                  style={{
                    padding: '14px 18px',
                    borderRadius: 14,
                    background: C.pillBg,
                    border: `1.5px solid ${C.border}`,
                  }}
                >
                  <div style={{ fontFamily: FONT.mono, fontSize: 15, color: C.dp, fontWeight: 700 }}>
                    2D / 1D DP
                  </div>
                  <div style={{ fontFamily: FONT.mono, fontSize: 22, color: C.ivory, fontWeight: 700, marginTop: 4 }}>
                    All 11 rows
                  </div>
                  <div style={{ fontSize: 17, color: C.muted, marginTop: 4 }}>
                    110 inner cell transitions
                  </div>
                </div>
              </div>
              <div style={{ fontSize: 19.5, color: C.muted }}>
                One <span style={{ fontFamily: FONT.mono, color: C.ivory }}>if (!alive) return false;</span> saves megabytes on real logs.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* BEAT 2: ReDoS DEFENSE — BACKTRACKING vs THOMPSON NFA               */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      {b2Op > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: b2Op }}>
          {/* Editorial Header */}
          <div
            style={{
              position: 'absolute',
              left: 72,
              right: 72,
              top: 26,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{ fontFamily: FONT.serif, fontSize: 42, fontWeight: 600, color: C.ivory }}>
                ReDoS Defense · Backtracking vs Thompson NFA
              </div>
              <div style={{ fontSize: 20, color: C.muted, marginTop: 4 }}>
                Attack payload:{' '}
                <span style={{ fontFamily: FONT.mono, color: C.s, fontWeight: 700 }}>&quot;a&quot;×30 + &quot;b&quot;</span> vs{' '}
                <span style={{ fontFamily: FONT.mono, color: C.p, fontWeight: 700 }}>&quot;a*a*a*a*a*c&quot;</span>
              </div>
            </div>
            <div
              style={{
                padding: '12px 28px',
                borderRadius: 16,
                background: C.surface,
                border: `1.5px solid ${C.borderHi}`,
              }}
            >
              <KaTeX tex={b2HeroTex} size={30} display={false} />
            </div>
          </div>

          {/* MAIN STAGE: GROWTH CHART (LEFT) + LOG BARS (RIGHT) (y = 120..674) */}
          <div
            style={{
              position: 'absolute',
              left: 72,
              right: 72,
              top: 120,
              height: 554,
              display: 'grid',
              gridTemplateColumns: '944px 1fr',
              gap: 32,
            }}
          >
            {/* LEFT PANEL: ANIMATED LOG-SCALE GROWTH CHART */}
            <div
              style={{
                padding: '24px 30px',
                borderRadius: 22,
                background: C.surface,
                border: `1.5px solid ${C.border}`,
                borderTop: `5px solid ${C.bad}`,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ fontFamily: FONT.serif, fontSize: 28, fontWeight: 600, color: C.ivory }}>
                  Operations Growth Curve (Log₁₀ Scale)
                </div>
                <div style={{ display: 'flex', gap: 18, fontFamily: FONT.mono, fontSize: 16 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: C.ivory }}>
                    <span style={{ width: 12, height: 4, borderRadius: 2, background: C.bad }} /> Backtracking
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: C.ivory }}>
                    <span style={{ width: 12, height: 4, borderRadius: 2, background: C.ok }} /> Thompson NFA
                  </span>
                </div>
              </div>

              <svg width={884} height={428} viewBox="0 0 884 428">
                {/* Horizontal Log Gridlines */}
                {[1, 3, 5, 7, 9].map((exp) => {
                  const gy = yOfLog(exp);
                  return (
                    <g key={`gy-${exp}`}>
                      <line
                        x1={plotL}
                        y1={gy}
                        x2={plotR + 24}
                        y2={gy}
                        stroke={exp === 9 ? C.bad : C.border}
                        strokeWidth={exp === 9 ? 1.4 : 1}
                        strokeDasharray="6 6"
                        opacity={exp === 9 ? 0.5 : 0.8}
                      />
                      <text
                        x={plotL - 14}
                        y={gy + 6}
                        textAnchor="end"
                        fontFamily={FONT.mono}
                        fontSize={18}
                        fontWeight={600}
                        fill={exp === 9 ? C.bad : C.muted}
                      >
                        10{EXP_SUP[exp]}
                      </text>
                    </g>
                  );
                })}

                {/* Axes */}
                <line x1={plotL} y1={plotT - 6} x2={plotL} y2={plotB} stroke={C.borderHi} strokeWidth={2} />
                <line x1={plotL} y1={plotB} x2={plotR + 28} y2={plotB} stroke={C.borderHi} strokeWidth={2} />

                {/* X-Axis Ticks (m = 5..30) */}
                {[5, 10, 15, 20, 25, 30].map((mVal) => {
                  const gx = xOfM(mVal);
                  return (
                    <g key={`gx-${mVal}`}>
                      <line x1={gx} y1={plotB} x2={gx} y2={plotB + 7} stroke={C.borderHi} strokeWidth={2} />
                      <text
                        x={gx}
                        y={plotB + 28}
                        textAnchor="middle"
                        fontFamily={FONT.mono}
                        fontSize={17}
                        fontWeight={mVal === 30 ? 700 : 500}
                        fill={mVal === 30 ? C.ivory : C.muted}
                      >
                        {mVal}
                      </text>
                    </g>
                  );
                })}
                <text
                  x={(plotL + plotR) / 2}
                  y={plotB + 50}
                  textAnchor="middle"
                  fontFamily={FONT.sans}
                  fontSize={17}
                  fontWeight={600}
                  fill={C.muted}
                >
                  Number of &apos;a&apos; characters before mismatching &apos;b&apos; (length m)
                </text>

                {/* Classical Backtracking Rocket Curve */}
                {chartT > 0.01 && (
                  <>
                    <polyline
                      points={btPts.join(' ')}
                      fill="none"
                      stroke={C.bad}
                      strokeWidth={11}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      opacity={0.16}
                    />
                    <polyline
                      points={btPts.join(' ')}
                      fill="none"
                      stroke={C.bad}
                      strokeWidth={4.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <circle cx={btEndPt.x} cy={btEndPt.y} r={8.5} fill={C.ivory} stroke={C.bad} strokeWidth={4} />
                  </>
                )}

                {/* Thompson NFA Flat Linear Curve */}
                {chartT > 0.01 && (
                  <>
                    <polyline
                      points={nfaPts.join(' ')}
                      fill="none"
                      stroke={C.ok}
                      strokeWidth={11}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      opacity={0.16}
                    />
                    <polyline
                      points={nfaPts.join(' ')}
                      fill="none"
                      stroke={C.ok}
                      strokeWidth={4.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <circle cx={nfaEndPt.x} cy={nfaEndPt.y} r={8.5} fill={C.ivory} stroke={C.ok} strokeWidth={4} />
                  </>
                )}

                {/* Endpoint Callout Pills (placed in clean open zones with zero curve crossing) */}
                {chartT > 0.72 && (
                  <g opacity={clamp01((chartT - 0.72) / 0.22)}>
                    <line
                      x1={584}
                      y1={56}
                      x2={plotR - 12}
                      y2={yOfLog(9.0)}
                      stroke={C.bad}
                      strokeWidth={2}
                      strokeDasharray="5 5"
                      opacity={0.75}
                    />
                    <rect
                      x={340}
                      y={34}
                      width={244}
                      height={44}
                      rx={11}
                      fill={C.pillBg}
                      stroke={C.bad}
                      strokeWidth={2}
                    />
                    <circle cx={358} cy={56} r={5} fill={C.bad} />
                    <text
                      x={468}
                      y={62}
                      textAnchor="middle"
                      fontFamily={FONT.mono}
                      fontSize={18}
                      fontWeight={700}
                      fill={C.ivory}
                    >
                      ~10⁹ calls · HANGS
                    </text>

                    <line
                      x1={660}
                      y1={264}
                      x2={plotR - 8}
                      y2={yOfLog(nfaLogAt(30)) - 6}
                      stroke={C.ok}
                      strokeWidth={2}
                      strokeDasharray="5 5"
                      opacity={0.75}
                    />
                    <rect
                      x={400}
                      y={224}
                      width={260}
                      height={44}
                      rx={11}
                      fill={C.pillBg}
                      stroke={C.ok}
                      strokeWidth={2}
                    />
                    <circle cx={422} cy={246} r={5} fill={C.ok} />
                    <text
                      x={544}
                      y={252}
                      textAnchor="middle"
                      fontFamily={FONT.mono}
                      fontSize={18}
                      fontWeight={700}
                      fill={C.ivory}
                    >
                      ~150 ops · &lt;0.01 ms
                    </text>
                  </g>
                )}

                {/* Dramatic Gap Arrow at m = 30 */}
                <StraightArrow
                  p0={{ x: 716, y: yOfLog(nfaLogAt(30)) - 10 }}
                  p1={{ x: 716, y: yOfLog(9.0) + 12 }}
                  progress={gapArrowT}
                  color={C.p}
                  strokeWidth={3.8}
                  headSize={13.5}
                  label=">10⁶× gap"
                  labelOffset={{ x: 84, y: 0 }}
                  labelFontSize={17}
                />
              </svg>
            </div>

            {/* RIGHT PANEL: HEAD-TO-HEAD LOG-SCALE BARS */}
            <div
              style={{
                padding: '24px 30px',
                borderRadius: 22,
                background: C.surface,
                border: `1.5px solid ${C.border}`,
                borderTop: `5px solid ${C.ok}`,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ fontFamily: FONT.serif, fontSize: 28, fontWeight: 600, color: C.ivory }}>
                Engine Showdown at m = 30
              </div>

              {/* Classical Backtracking Bar Card */}
              <div
                style={{
                  padding: '20px 24px',
                  borderRadius: 18,
                  background: C.pillBg,
                  border: `1.5px solid ${C.border}`,
                  borderLeft: `6px solid ${C.bad}`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: 22, fontWeight: 700, color: C.ivory }}>Classical Backtracking</span>
                  <span style={{ fontFamily: FONT.mono, fontSize: 15.5, color: C.muted }}>PCRE · JS · Java · Python re</span>
                </div>
                <div style={{ height: 22, borderRadius: 99, background: C.surface, overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${barT * 100}%`,
                      height: '100%',
                      borderRadius: 99,
                      background: C.bad,
                    }}
                  />
                </div>
                <div style={{ fontFamily: FONT.mono, fontSize: 24, fontWeight: 700, color: C.bad }}>
                  ~10⁹ calls — server hangs!
                </div>
                <div style={{ fontSize: 19, color: C.muted, lineHeight: 1.4 }}>
                  Tries exponential star partitions before discovering trailing <span style={{ fontFamily: FONT.mono, color: C.ivory }}>&apos;b&apos; ≠ &apos;c&apos;</span>.
                </div>
              </div>

              {/* Thompson NFA Bar Card */}
              <div
                style={{
                  padding: '20px 24px',
                  borderRadius: 18,
                  background: C.pillBg,
                  border: `1.5px solid ${C.ok}`,
                  borderLeft: `6px solid ${C.ok}`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: 22, fontWeight: 700, color: C.ivory }}>Thompson NFA Engine</span>
                  <span style={{ fontFamily: FONT.mono, fontSize: 15.5, color: C.muted }}>Google RE2 · Rust regex · Go</span>
                </div>
                <div style={{ height: 22, borderRadius: 99, background: C.surface, overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${barT * (Math.log10(150) / 9) * 100}%`,
                      height: '100%',
                      borderRadius: 99,
                      background: C.ok,
                    }}
                  />
                </div>
                <div style={{ fontFamily: FONT.mono, fontSize: 24, fontWeight: 700, color: C.ok }}>
                  ~150 ops — &lt; 0.01 ms
                </div>
                <div style={{ fontSize: 19, color: C.muted, lineHeight: 1.4 }}>
                  Merges all duplicate <span style={{ fontFamily: FONT.mono, color: C.p }}>a*</span> branches inside <span style={{ fontFamily: FONT.mono, color: C.ivory }}>boolean[k + 1]</span>.
                </div>
              </div>

              {/* Semantic LaTeX Complexity Drop */}
              <div
                style={{
                  padding: '12px 20px',
                  borderRadius: 14,
                  background: C.pillBg,
                  border: `1px solid ${C.border}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <KaTeX tex={b2ArrowTex} size={26} display={false} />
              </div>
            </div>
          </div>

          {/* BOTTOM 3 EDITORIAL TAKEAWAYS (y = 698..948) */}
          <div
            style={{
              position: 'absolute',
              left: 72,
              right: 72,
              top: 698,
              height: 250,
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 28,
              opacity: cardsIn,
              transform: `translateY(${lerp(24, 0, cardsIn)}px)`,
            }}
          >
            {[
              {
                tag: 'THE VULNERABILITY',
                title: 'Catastrophic ReDoS',
                accent: C.bad,
                body: 'Overlapping quantifiers (a*a*a*a*a*) plus one failing suffix force recursive engines to backtrack through every combination — freezing production CPUs.',
              },
              {
                tag: 'THE INVARIANT',
                title: 'Set-Based Deduplication',
                accent: C.star,
                body: 'A Thompson NFA tracks at most k + 1 active states per character. Whether 1 path or 10⁹ paths reach q3, that bit is set only once.',
              },
              {
                tag: 'REAL-WORLD ENGINES',
                title: 'Guaranteed Linear Time',
                accent: C.ok,
                body: 'Google RE2, Rust regex, and Go regexp compile patterns to Thompson NFAs — guaranteeing O(m · k) runtime immune to denial-of-service inputs.',
              },
            ].map((c) => (
              <div
                key={c.title}
                style={{
                  padding: '24px 28px',
                  borderRadius: 20,
                  background: C.surface,
                  border: `1.5px solid ${C.border}`,
                  borderTop: `5px solid ${c.accent}`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <div style={{ fontFamily: FONT.mono, fontSize: 14.5, fontWeight: 700, color: c.accent, letterSpacing: '0.06em' }}>
                  {c.tag}
                </div>
                <div style={{ fontFamily: FONT.serif, fontSize: 28, fontWeight: 600, color: C.ivory }}>
                  {c.title}
                </div>
                <div style={{ fontSize: 20, color: C.muted, lineHeight: 1.46 }}>{c.body}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Code Comparison Block Helper for Act 17 (Clean Slate Atelier Contrast)
// ─────────────────────────────────────────────────────────────────────────────
const CodeSlab: React.FC<{
  kind: 'wrong' | 'fix';
  label: string;
  lines: React.ReactNode[];
  fontSize?: number;
}> = ({ kind, label, lines, fontSize = 20 }) => {
  const accent = kind === 'wrong' ? C.bad : C.ok;
  return (
    <div
      style={{
        padding: '15px 22px',
        borderRadius: 15,
        background: C.pillBg,
        border: `1.5px solid ${kind === 'fix' ? C.borderHi : C.border}`,
        borderLeft: `6px solid ${accent}`,
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
        <span style={{ width: 9, height: 9, borderRadius: 99, background: accent }} />
        <span
          style={{
            fontFamily: FONT.mono,
            fontSize: 14.5,
            fontWeight: 700,
            color: accent,
            letterSpacing: '0.06em',
          }}
        >
          {label}
        </span>
      </div>
      <div
        style={{
          fontFamily: FONT.mono,
          fontSize,
          fontWeight: 600,
          color: C.ivory,
          lineHeight: 1.48,
          whiteSpace: 'pre',
        }}
      >
        {lines.map((ln, idx) => (
          <div key={idx}>{ln}</div>
        ))}
      </div>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// ACT 17: TOP 5 LC 10 INTERVIEW PITFALLS & EXACT FIXES (3 beats)
// Beat 0: Bug 1 (Missing Row-0 Star Cascade) + Bug 2 (1-Indexing Off-By-One)
// Beat 1: Bug 3 (1D Stale TRUE Leak) + Bug 4 (Java Boolean[][] Boxing)
// Beat 2: Bug 5 (Missing NFA epsClose() After Each Char) + Full 5-Bug Checklist
// ═════════════════════════════════════════════════════════════════════════════
export const Act17InterviewPitfalls: React.FC<{ beats: BeatMeta[] }> = ({ beats }) => {
  const frame = useCurrentFrame();
  const { b0, b1, b2, d0, d1, d2 } = beatBounds(beats);

  const b0Op = 1 - easeInOutCubic(prog(frame, b1 - 22, 22));
  const b1Op =
    easeOutCubic(prog(frame, b1, 24)) *
    (1 - easeInOutCubic(prog(frame, b2 - 22, 22)));
  const b2Op = easeOutCubic(prog(frame, b2, 26));

  const activeBeatIdx = frame >= b2 - 10 ? 2 : frame >= b1 - 10 ? 1 : 0;

  // Beat 0 animations (Bugs 1 & 2)
  const bug1In = easeOutCubic(prog(frame, b0 + 8, Math.min(36, d0 * 0.12)));
  const bug1Hop1 = easeOutCubic(prog(frame, b0 + d0 * 0.16, Math.min(40, d0 * 0.14)));
  const bug1Hop2 = easeOutCubic(prog(frame, b0 + d0 * 0.28, Math.min(40, d0 * 0.14)));
  const bug2In = easeOutCubic(prog(frame, b0 + d0 * 0.42, Math.min(38, d0 * 0.14)));
  const bug2Arr = easeOutCubic(prog(frame, b0 + d0 * 0.56, Math.min(42, d0 * 0.15)));

  // Beat 1 animations (Bugs 3 & 4)
  const bug3In = easeOutCubic(prog(frame, b1 + 8, Math.min(36, d1 * 0.12)));
  const bug3FixT = easeOutCubic(prog(frame, b1 + d1 * 0.24, Math.min(40, d1 * 0.14)));
  const bug4In = easeOutCubic(prog(frame, b1 + d1 * 0.44, Math.min(38, d1 * 0.14)));
  const bug4BarT = easeOutCubic(prog(frame, b1 + d1 * 0.56, Math.min(44, d1 * 0.16)));

  // Beat 2 animations (Bug 5 + 5-Bug Checklist)
  const bug5Draw = easeOutCubic(prog(frame, b2 + 8, Math.min(38, d2 * 0.12)));
  const bug5CharA = prog(frame, b2 + d2 * 0.16, Math.min(46, d2 * 0.15));
  const bug5FixEps = easeOutCubic(prog(frame, b2 + d2 * 0.44, Math.min(48, d2 * 0.16)));
  const bug5FixEps2 = easeOutCubic(prog(frame, b2 + d2 * 0.56, Math.min(48, d2 * 0.16)));
  const checklistIn = easeOutCubic(prog(frame, b2 + d2 * 0.64, Math.min(46, d2 * 0.16)));

  // Semantic LaTeX Formulas (strictly zero colored operators, brackets, or literal digits!)
  const texBug1 = `${T.dp2('0', T.j())} = ${T.dp2('0', `${T.j()} - 2`)} \\quad\\text{if } ${T.pAt(`${T.j()} - 1`)} = ${T.star()}`;
  const texBug2 = `${T.dp2(T.i(), T.j())} \\;\\to\\; ${T.sAt(`${T.i()} - 1`)},\\; ${T.pAt(`${T.j()} - 1`)},\\; ${T.pAt(`${T.j()} - 2`)}`;
  const texBug3 = `${T.dp1(T.j())} = ${T.match()} \\land ${T.prevDiag()} \\quad (${T.ok('T')} \\to ${T.bad('F')})`;
  const texBug4 = `${T.memo2(T.i(), T.j())} \\in \\{0,\\; +1,\\; -1\\}`;
  const texBug5 = `${T.curr()} = ${T.fn('\\text{epsClose}')}(${T.next()}), \\quad ${T.curr()} = \\emptyset \\implies ${T.bad()}`;
  const texBug5Ex = `${T.s('\\text{"a"}')} \\sim ${T.p('\\text{"ab*c*"}')} \\implies ${T.ok()}`;

  // Beat 2 Mini Automaton ("a" vs "ab*c*") coordinates (inside 760 x 360 SVG)
  const M5_R = 44;
  const M5_CY = 212;
  const M5_QX = [96, 294, 492, 676];
  const aOrb =
    bug5CharA > 0.02 && bug5CharA < 0.96
      ? evalLine({ x: M5_QX[0] + M5_R, y: M5_CY }, { x: M5_QX[1] - M5_R, y: M5_CY }, easeInOutCubic(bug5CharA))
      : null;
  const m5Active = new Set<number>();
  if (bug5CharA < 0.5) {
    m5Active.add(0);
  } else {
    m5Active.add(1);
    if (bug5FixEps > 0.45) m5Active.add(2);
    if (bug5FixEps2 > 0.45) m5Active.add(3);
  }

  const TRACKER_ITEMS = [
    { id: 1, label: '#1 Row-0', beat: 0, accent: C.dp },
    { id: 2, label: '#2 Indexing', beat: 0, accent: C.i },
    { id: 3, label: '#3 1D Leak', beat: 1, accent: C.prevDiag },
    { id: 4, label: '#4 Boxing', beat: 1, accent: C.memo },
    { id: 5, label: '#5 epsClose', beat: 2, accent: C.star },
  ];

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {/* PERSISTENT EDITORIAL HEADER + 5-BUG PROGRESS TRACKER */}
      <div
        style={{
          position: 'absolute',
          left: 72,
          right: 72,
          top: 24,
          height: 76,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <div style={{ fontFamily: FONT.serif, fontSize: 42, fontWeight: 600, color: C.ivory }}>
            Top 5 LC 10 Coding Bugs &amp; Exact Fixes
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {TRACKER_ITEMS.map((item) => {
            const isCurr = item.beat === activeBeatIdx;
            const isDone = item.beat < activeBeatIdx;
            return (
              <div
                key={item.id}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '9px 16px',
                  borderRadius: 999,
                  background: isCurr ? C.surfaceHi : C.surface,
                  border: `${isCurr ? 2 : 1.5}px solid ${isCurr ? item.accent : isDone ? C.ok : C.border}`,
                  fontFamily: FONT.mono,
                  fontSize: 16.5,
                  fontWeight: 700,
                  color: isCurr || isDone ? C.ivory : C.muted,
                }}
              >
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 99,
                    background: isDone ? C.ok : isCurr ? item.accent : C.dim,
                  }}
                />
                <span>{isDone ? `✓ ${item.label}` : item.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* BEAT 0: BUG 1 (ROW-0 STAR CASCADE) + BUG 2 (1-INDEXING OFF-BY-ONE) */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      {b0Op > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 72,
            right: 72,
            top: 118,
            height: 830,
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 36,
            opacity: b0Op,
          }}
        >
          {/* BUG 1 CARD */}
          <div
            style={{
              padding: '26px 32px',
              borderRadius: 22,
              background: C.surface,
              border: `1.5px solid ${C.border}`,
              borderTop: `5px solid ${C.dp}`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              opacity: bug1In,
              transform: `translateY(${lerp(20, 0, bug1In)}px)`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <StatusPill text="BUG 1" accent={C.bad} fontSize={16} />
                <span style={{ fontFamily: FONT.serif, fontSize: 31, fontWeight: 600, color: C.ivory }}>
                  Missing Row-0 Star Cascade
                </span>
              </div>
              <span style={{ fontFamily: FONT.mono, fontSize: 16, color: C.muted }}>2D / 1D DP</span>
            </div>

            {/* Visual Mini-Diagram: Row 0 Cascade for p = "a*b*" */}
            <div
              style={{
                borderRadius: 16,
                background: C.pillBg,
                border: `1.5px solid ${C.border}`,
                padding: '12px 16px 8px',
                display: 'flex',
                flexDirection: 'column',
                gap: 4,
              }}
            >
              <div style={{ fontFamily: FONT.mono, fontSize: 15.5, fontWeight: 700, color: C.muted, paddingLeft: 6 }}>
                Row 0 (<span style={{ color: C.s }}>s = &quot;&quot;</span>, <span style={{ color: C.p }}>p = &quot;a*b*&quot;</span>) —{' '}
                <span style={{ color: C.ok }}>j − 2</span> star hops:
              </div>
              <svg width={774} height={148} viewBox="0 0 774 148">
                {['ε', 'a', '*', 'b', '*'].map((ch, j) => {
                  const bx = 54 + j * 144;
                  const by = 66;
                  const fixedT = j === 0 || (j === 2 && bug1Hop1 > 0.7) || (j === 4 && bug1Hop2 > 0.7);
                  const isStarCol = j === 2 || j === 4;
                  return (
                    <g key={`b1-r0-${j}`}>
                      <rect
                        x={bx}
                        y={by}
                        width={102}
                        height={54}
                        rx={12}
                        fill={C.surface}
                        stroke={fixedT ? C.ok : isStarCol ? C.bad : C.borderHi}
                        strokeWidth={fixedT || isStarCol ? 2.5 : 1.6}
                      />
                      <text
                        x={bx + 51}
                        y={by + 36}
                        textAnchor="middle"
                        fontFamily={FONT.mono}
                        fontSize={25}
                        fontWeight={700}
                        fill={fixedT ? C.ok : isStarCol ? C.bad : C.muted}
                      >
                        {fixedT ? 'T' : 'F'}
                      </text>
                      <text
                        x={bx + 51}
                        y={by + 74}
                        textAnchor="middle"
                        fontFamily={FONT.mono}
                        fontSize={15}
                        fontWeight={700}
                        fill={j === 0 ? C.muted : C.p}
                      >
                        {ch} (j={j})
                      </text>
                    </g>
                  );
                })}
                {/* j - 2 QuadArrows soaring cleanly in y = 6..62 */}
                <QuadArrow
                  p0={{ x: 105, y: 62 }}
                  p1={{ x: 249, y: 6 }}
                  p2={{ x: 393, y: 58 }}
                  progress={bug1Hop1}
                  color={C.ok}
                  strokeWidth={3.4}
                  headSize={12}
                  label="j − 2"
                  labelOffset={{ x: 0, y: -6 }}
                  labelFontSize={15}
                />
                <QuadArrow
                  p0={{ x: 393, y: 62 }}
                  p1={{ x: 537, y: 6 }}
                  p2={{ x: 681, y: 58 }}
                  progress={bug1Hop2}
                  color={C.ok}
                  strokeWidth={3.4}
                  headSize={12}
                  label="j − 2"
                  labelOffset={{ x: 0, y: -6 }}
                  labelFontSize={15}
                />
              </svg>
            </div>

            <CodeSlab
              kind="wrong"
              label="WRONG · ONLY ANCHORS EMPTY-TO-EMPTY"
              lines={[
                <>
                  <span style={{ color: C.dp }}>dp</span>[0][0] = <span style={{ color: C.ok }}>true</span>;{' '}
                  <span style={{ color: C.muted }}>// Missing Row-0 loop!</span>
                </>,
                <span style={{ color: C.muted }}>{'// Fails "" vs "a*b*" -> returns FALSE!'}</span>,
              ]}
            />

            <CodeSlab
              kind="fix"
              label="EXACT FIX · CASCADE STAR COLUMNS ON ROW 0"
              lines={[
                <>
                  <span style={{ color: C.star }}>for</span> (<span style={{ color: C.j }}>int j</span> = 2;{' '}
                  <span style={{ color: C.j }}>j</span> &lt;= <span style={{ color: C.p }}>n</span>;{' '}
                  <span style={{ color: C.j }}>j</span>++)
                </>,
                <>
                  {'  '}<span style={{ color: C.star }}>if</span> (<span style={{ color: C.p }}>p</span>[
                  <span style={{ color: C.j }}>j</span> - 1] == <span style={{ color: C.star }}>&apos;*&apos;</span>){' '}
                  <span style={{ color: C.dp }}>dp</span>[0][<span style={{ color: C.j }}>j</span>] ={' '}
                  <span style={{ color: C.dp }}>dp</span>[0][<span style={{ color: C.j }}>j</span> - 2];
                </>,
              ]}
            />

            <div
              style={{
                padding: '14px 20px',
                borderRadius: 14,
                background: C.pillBg,
                border: `1px solid ${C.border}`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <KaTeX tex={texBug1} size={25} display={false} />
              <div style={{ fontSize: 19, color: C.muted }}>
                Zero-match stars can match <strong style={{ color: C.ivory }}>empty s = &quot;&quot;</strong> — Row 0 must carry <span style={{ fontFamily: FONT.mono, color: C.ok }}>TRUE</span> across every <span style={{ fontFamily: FONT.mono, color: C.star }}>x*</span>.
              </div>
            </div>
          </div>

          {/* BUG 2 CARD */}
          <div
            style={{
              padding: '26px 32px',
              borderRadius: 22,
              background: C.surface,
              border: `1.5px solid ${C.border}`,
              borderTop: `5px solid ${C.i}`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              opacity: bug2In,
              transform: `translateY(${lerp(20, 0, bug2In)}px)`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <StatusPill text="BUG 2" accent={C.bad} fontSize={16} />
                <span style={{ fontFamily: FONT.serif, fontSize: 31, fontWeight: 600, color: C.ivory }}>
                  1-Indexing Off-By-One
                </span>
              </div>
              <span style={{ fontFamily: FONT.mono, fontSize: 16, color: C.muted }}>INDEX MAP</span>
            </div>

            {/* Visual Mini-Diagram: 1-Indexed DP -> 0-Indexed String/Pattern */}
            <div
              style={{
                borderRadius: 16,
                background: C.pillBg,
                border: `1.5px solid ${C.border}`,
                padding: '10px 16px',
              }}
            >
              <svg width={774} height={164} viewBox="0 0 774 164">
                {/* Top: DP cell (i, j) */}
                <rect x={286} y={10} width={202} height={46} rx={11} fill={C.surfaceHi} stroke={C.dp} strokeWidth={2.4} />
                <text x={387} y={39} textAnchor="middle" fontFamily={FONT.mono} fontSize={21} fontWeight={700} fill={C.ivory}>
                  dp[i][j] (1-idx)
                </text>

                {/* Arrows pointing down to s[i-1], p[j-2], p[j-1] */}
                <StraightArrow
                  p0={{ x: 320, y: 58 }}
                  p1={{ x: 146, y: 102 }}
                  progress={bug2Arr}
                  color={C.s}
                  strokeWidth={3.2}
                  headSize={11.5}
                />
                <StraightArrow
                  p0={{ x: 387, y: 58 }}
                  p1={{ x: 387, y: 102 }}
                  progress={bug2Arr}
                  color={C.p}
                  strokeWidth={3.2}
                  headSize={11.5}
                />
                <StraightArrow
                  p0={{ x: 454, y: 58 }}
                  p1={{ x: 628, y: 102 }}
                  progress={bug2Arr}
                  color={C.star}
                  strokeWidth={3.2}
                  headSize={11.5}
                />

                {/* Bottom 3 exact 0-indexed targets */}
                {[
                  { x: 44, label: 's[i - 1]', sub: 'current char', col: C.s },
                  { x: 286, label: 'p[j - 2]', sub: 'star anchor', col: C.p },
                  { x: 528, label: 'p[j - 1]', sub: "current / '*'", col: C.star },
                ].map((box) => (
                  <g key={box.label}>
                    <rect x={box.x} y={106} width={202} height={50} rx={11} fill={C.surface} stroke={box.col} strokeWidth={2.2} />
                    <text x={box.x + 101} y={131} textAnchor="middle" fontFamily={FONT.mono} fontSize={19} fontWeight={700} fill={C.ivory}>
                      {box.label}
                    </text>
                    <text x={box.x + 101} y={149} textAnchor="middle" fontFamily={FONT.sans} fontSize={13.5} fontWeight={600} fill={C.muted}>
                      {box.sub}
                    </text>
                  </g>
                ))}
              </svg>
            </div>

            <CodeSlab
              kind="wrong"
              label="WRONG · MIXES 1-INDEXED DP WITH 0-INDEXED ARRAYS"
              lines={[
                <>
                  <span style={{ color: C.star }}>boolean</span> <span style={{ color: C.ok }}>match</span> = (
                  <span style={{ color: C.s }}>s</span>[<span style={{ color: C.i }}>i</span>] =={' '}
                  <span style={{ color: C.p }}>p</span>[<span style={{ color: C.j }}>j</span>]);
                </>,
                <span style={{ color: C.muted }}>{'// Throws IndexOutOfBounds when i == m or j == n!'}</span>,
              ]}
            />

            <CodeSlab
              kind="fix"
              label="EXACT FIX · ALWAYS SHIFT -1 (AND -2 FOR STAR ANCHOR)"
              lines={[
                <>
                  <span style={{ color: C.star }}>char</span> sc = <span style={{ color: C.s }}>s</span>[
                  <span style={{ color: C.i }}>i</span> - 1], pc = <span style={{ color: C.p }}>p</span>[
                  <span style={{ color: C.j }}>j</span> - 1];
                </>,
                <>
                  <span style={{ color: C.muted }}>{'// When pc == \'*\', match against p[j - 2]:'}</span>
                </>,
                <>
                  <span style={{ color: C.star }}>boolean</span> starOk = (<span style={{ color: C.p }}>p</span>[
                  <span style={{ color: C.j }}>j</span> - 2] == <span style={{ color: C.p }}>&apos;.&apos;</span> ||{' '}
                  <span style={{ color: C.p }}>p</span>[<span style={{ color: C.j }}>j</span> - 2] == sc);
                </>,
              ]}
              fontSize={18.5}
            />

            <div
              style={{
                padding: '14px 20px',
                borderRadius: 14,
                background: C.pillBg,
                border: `1px solid ${C.border}`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <KaTeX tex={texBug2} size={24} display={false} />
              <div style={{ fontSize: 19, color: C.muted }}>
                DP size is <span style={{ fontFamily: FONT.mono, color: C.ivory }}>(m + 1) × (n + 1)</span> — row <span style={{ fontFamily: FONT.mono, color: C.i }}>i</span> maps to <span style={{ fontFamily: FONT.mono, color: C.s }}>s[i - 1]</span>, star&apos;s char is <span style={{ fontFamily: FONT.mono, color: C.p }}>p[j - 2]</span>.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* BEAT 1: BUG 3 (1D STALE TRUE LEAK) + BUG 4 (Boolean[][] BOXING)    */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      {b1Op > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 72,
            right: 72,
            top: 118,
            height: 830,
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 36,
            opacity: b1Op,
          }}
        >
          {/* BUG 3 CARD */}
          <div
            style={{
              padding: '26px 32px',
              borderRadius: 22,
              background: C.surface,
              border: `1.5px solid ${C.border}`,
              borderTop: `5px solid ${C.prevDiag}`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              opacity: bug3In,
              transform: `translateY(${lerp(20, 0, bug3In)}px)`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <StatusPill text="BUG 3" accent={C.bad} fontSize={16} />
                <span style={{ fontFamily: FONT.serif, fontSize: 31, fontWeight: 600, color: C.ivory }}>
                  1D Stale TRUE Leak
                </span>
              </div>
              <span style={{ fontFamily: FONT.mono, fontSize: 16, color: C.muted }}>1D ROLLING DP</span>
            </div>

            {/* Visual Mini-Diagram: Stale T leaking vs explicit T -> F clear */}
            <div
              style={{
                borderRadius: 16,
                background: C.pillBg,
                border: `1.5px solid ${C.border}`,
                padding: '16px 20px',
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontFamily: FONT.mono, fontSize: 16 }}>
                <span style={{ color: C.muted }}>In-place dp[j] when match == false:</span>
                <span style={{ color: bug3FixT > 0.5 ? C.ok : C.bad, fontWeight: 700 }}>
                  {bug3FixT > 0.5 ? 'CLEARED: T → F ✓' : 'STALE T LEAKS! ✕'}
                </span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 72px 1fr', alignItems: 'center', gap: 10 }}>
                <div
                  style={{
                    padding: '14px 16px',
                    borderRadius: 13,
                    background: C.surface,
                    border: `2px solid ${C.ok}`,
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontFamily: FONT.mono, fontSize: 14, color: C.muted }}>Row i − 1 left in RAM</div>
                  <div style={{ fontFamily: FONT.mono, fontSize: 26, fontWeight: 700, color: C.ok, marginTop: 4 }}>
                    dp[j] = TRUE
                  </div>
                </div>
                <div style={{ textAlign: 'center', fontFamily: FONT.mono, fontSize: 28, fontWeight: 700, color: bug3FixT > 0.5 ? C.ok : C.bad }}>
                  →
                </div>
                <div
                  style={{
                    padding: '14px 16px',
                    borderRadius: 13,
                    background: C.surface,
                    border: `2.5px solid ${bug3FixT > 0.5 ? C.ok : C.bad}`,
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontFamily: FONT.mono, fontSize: 14, color: C.muted }}>
                    {bug3FixT > 0.5 ? 'With explicit assign' : 'Without else branch'}
                  </div>
                  <div
                    style={{
                      fontFamily: FONT.mono,
                      fontSize: 26,
                      fontWeight: 700,
                      color: bug3FixT > 0.5 ? C.ivory : C.bad,
                      marginTop: 4,
                    }}
                  >
                    {bug3FixT > 0.5 ? 'dp[j] = FALSE' : 'dp[j] = TRUE !'}
                  </div>
                </div>
              </div>
            </div>

            <CodeSlab
              kind="wrong"
              label="WRONG · SKIPS ELSE — OLD ROW'S TRUE SURVIVES!"
              lines={[
                <>
                  <span style={{ color: C.star }}>if</span> (<span style={{ color: C.ok }}>match</span>) {'{'}
                </>,
                <>
                  {'  '}<span style={{ color: C.dp }}>dp</span>[<span style={{ color: C.j }}>j</span>] ={' '}
                  <span style={{ color: C.prevDiag }}>prevDiag</span>;{' '}
                  <span style={{ color: C.muted }}>// Stale TRUE never cleared!</span>
                </>,
                <>{'}'}</>,
              ]}
            />

            <CodeSlab
              kind="fix"
              label="EXACT FIX · ALWAYS OVERWRITE EVERY CELL (T → F)"
              lines={[
                <>
                  <span style={{ color: C.dp }}>dp</span>[0] = <span style={{ color: C.bad }}>false</span>;{' '}
                  <span style={{ color: C.muted }}>// Reset col 0 each row i ≥ 1</span>
                </>,
                <>
                  <span style={{ color: C.dp }}>dp</span>[<span style={{ color: C.j }}>j</span>] ={' '}
                  <span style={{ color: C.ok }}>match</span> &amp;&amp; <span style={{ color: C.prevDiag }}>prevDiag</span>;
                </>,
              ]}
            />

            <div
              style={{
                padding: '14px 20px',
                borderRadius: 14,
                background: C.pillBg,
                border: `1px solid ${C.border}`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <KaTeX tex={texBug3} size={25} display={false} />
              <div style={{ fontSize: 19, color: C.muted }}>
                1D rolling DP reuses the same array — every mismatch MUST explicitly overwrite <span style={{ fontFamily: FONT.mono, color: C.ivory }}>T → F</span>.
              </div>
            </div>
          </div>

          {/* BUG 4 CARD */}
          <div
            style={{
              padding: '26px 32px',
              borderRadius: 22,
              background: C.surface,
              border: `1.5px solid ${C.border}`,
              borderTop: `5px solid ${C.memo}`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              opacity: bug4In,
              transform: `translateY(${lerp(20, 0, bug4In)}px)`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <StatusPill text="BUG 4" accent={C.bad} fontSize={16} />
                <span style={{ fontFamily: FONT.serif, fontSize: 31, fontWeight: 600, color: C.ivory }}>
                  Java Boolean[][] Boxing
                </span>
              </div>
              <span style={{ fontFamily: FONT.mono, fontSize: 16, color: C.muted }}>TOP-DOWN MEMO</span>
            </div>

            {/* Visual Mini-Diagram: Boxed Boolean[][] vs 1-Byte Primitive byte[][] */}
            <div
              style={{
                borderRadius: 16,
                background: C.pillBg,
                border: `1.5px solid ${C.border}`,
                padding: '16px 22px',
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: FONT.mono, fontSize: 16 }}>
                  <span style={{ color: C.ivory, fontWeight: 700 }}>Boolean[][] (boxed refs)</span>
                  <span style={{ color: C.bad, fontWeight: 700 }}>4–8 B ref + pointer hop</span>
                </div>
                <div style={{ height: 16, borderRadius: 99, background: C.surface, overflow: 'hidden' }}>
                  <div style={{ width: `${bug4BarT * 100}%`, height: '100%', borderRadius: 99, background: C.bad }} />
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: FONT.mono, fontSize: 16 }}>
                  <span style={{ color: C.ivory, fontWeight: 700 }}>byte[][] (primitive L1-tight)</span>
                  <span style={{ color: C.ok, fontWeight: 700 }}>1 B / cell · zero boxing</span>
                </div>
                <div style={{ height: 16, borderRadius: 99, background: C.surface, overflow: 'hidden' }}>
                  <div style={{ width: `${bug4BarT * 16}%`, height: '100%', borderRadius: 99, background: C.ok }} />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'center', gap: 18, marginTop: 2 }}>
                <StatusPill text="0 = unseen" accent={C.muted} fontSize={15} />
                <StatusPill text="+1 = TRUE" accent={C.ok} fontSize={15} />
                <StatusPill text="-1 = FALSE" accent={C.bad} fontSize={15} />
              </div>
            </div>

            <CodeSlab
              kind="wrong"
              label="WRONG · HEAP POINTER ARRAY & AUTOBOXING OVERHEAD"
              lines={[
                <>
                  <span style={{ color: C.bad }}>Boolean</span>[][] <span style={{ color: C.memo }}>memo</span> ={' '}
                  <span style={{ color: C.star }}>new</span> <span style={{ color: C.bad }}>Boolean</span>[
                  <span style={{ color: C.s }}>m</span> + 1][<span style={{ color: C.p }}>n</span> + 1];
                </>,
                <span style={{ color: C.muted }}>{'// Pointer indirection + null checks + larger footprint'}</span>,
              ]}
            />

            <CodeSlab
              kind="fix"
              label="EXACT FIX · PRIMITIVE TRISTATE byte[][] (0, +1, -1)"
              lines={[
                <>
                  <span style={{ color: C.ok }}>byte</span>[][] <span style={{ color: C.memo }}>memo</span> ={' '}
                  <span style={{ color: C.star }}>new</span> <span style={{ color: C.ok }}>byte</span>[
                  <span style={{ color: C.s }}>m</span> + 1][<span style={{ color: C.p }}>n</span> + 1];
                </>,
                <>
                  <span style={{ color: C.memo }}>memo</span>[<span style={{ color: C.i }}>i</span>][
                  <span style={{ color: C.j }}>j</span>] = ans ? (<span style={{ color: C.ok }}>byte</span>) 1 : -1;
                </>,
              ]}
            />

            <div
              style={{
                padding: '14px 20px',
                borderRadius: 14,
                background: C.pillBg,
                border: `1px solid ${C.border}`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <KaTeX tex={texBug4} size={25} display={false} />
              <div style={{ fontSize: 19, color: C.muted }}>
                Contiguous <span style={{ fontFamily: FONT.mono, color: C.ivory }}>byte[][]</span> fits right inside L1 cache with zero object allocation overhead.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* BEAT 2: BUG 5 (MISSING NFA epsClose AFTER EACH CHAR) + CHECKLIST   */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      {b2Op > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: b2Op }}>
          {/* HERO BUG 5 CARD (y = 118..734) */}
          <div
            style={{
              position: 'absolute',
              left: 72,
              right: 72,
              top: 118,
              height: 616,
              padding: '24px 32px',
              borderRadius: 22,
              background: C.surface,
              border: `1.5px solid ${C.border}`,
              borderTop: `5px solid ${C.star}`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            {/* Card Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <StatusPill text="BUG 5" accent={C.bad} fontSize={16} />
                <span style={{ fontFamily: FONT.serif, fontSize: 32, fontWeight: 600, color: C.ivory }}>
                  Missing NFA epsClose() After Each Character
                </span>
              </div>
              <div
                style={{
                  padding: '8px 20px',
                  borderRadius: 12,
                  background: C.pillBg,
                  border: `1.5px solid ${C.borderHi}`,
                }}
              >
                <KaTeX tex={texBug5Ex} size={23} display={false} />
              </div>
            </div>

            {/* 2-Column Body: Code Comparison (Left) + Live NFA Proof (Right) */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.08fr 1fr', gap: 32, alignItems: 'stretch' }}>
              {/* Left: Bug vs Fix Code + Semantic LaTeX */}
              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 14 }}>
                <CodeSlab
                  kind="wrong"
                  label="WRONG · ONLY RUNS epsClose() ONCE AT START"
                  fontSize={18.5}
                  lines={[
                    <>
                      <span style={{ color: C.memo }}>epsClose</span>(<span style={{ color: C.star }}>curr</span>);{' '}
                      <span style={{ color: C.muted }}>// Breaks &quot;a&quot; vs &quot;ab*c*&quot;!</span>
                    </>,
                    <>
                      <span style={{ color: C.star }}>for</span> (char c : <span style={{ color: C.s }}>s</span>) {'{'} step(curr, next, c); swap(); {'}'}
                    </>,
                  ]}
                />

                <CodeSlab
                  kind="fix"
                  label="EXACT FIX · epsClose() BEFORE LOOP & AFTER EVERY CHAR"
                  fontSize={18.5}
                  lines={[
                    <>
                      <span style={{ color: C.memo }}>epsClose</span>(<span style={{ color: C.star }}>curr</span>);{' '}
                      <span style={{ color: C.muted }}>// 1. Before loop</span>
                    </>,
                    <>
                      <span style={{ color: C.star }}>for</span> (char c : <span style={{ color: C.s }}>s</span>) {'{'}
                    </>,
                    <>
                      {'  '}<span style={{ color: C.star }}>boolean</span> alive = step(<span style={{ color: C.star }}>curr</span>,{' '}
                      <span style={{ color: C.star }}>next</span>, c);
                    </>,
                    <>
                      {'  '}<span style={{ color: C.star }}>if</span> (!alive) <span style={{ color: C.star }}>return</span>{' '}
                      <span style={{ color: C.bad }}>false</span>; <span style={{ color: C.muted }}>// 2. Early exit!</span>
                    </>,
                    <>
                      {'  '}<span style={{ color: C.memo }}>epsClose</span>(<span style={{ color: C.star }}>next</span>);{' '}
                      <span style={{ color: C.muted }}>// 3. After EVERY char!</span>
                    </>,
                    <>
                      {'  '}swap(<span style={{ color: C.star }}>curr</span>, <span style={{ color: C.star }}>next</span>);
                    </>,
                    <>{'}'}</>,
                  ]}
                />

                <div
                  style={{
                    padding: '11px 18px',
                    borderRadius: 12,
                    background: C.pillBg,
                    border: `1px solid ${C.border}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <KaTeX tex={texBug5} size={22} display={false} />
                </div>
              </div>

              {/* Right: Animated 4-State NFA Proof ("a" vs "ab*c*") */}
              <div
                style={{
                  borderRadius: 18,
                  background: C.pillBg,
                  border: `1.5px solid ${bug5FixEps2 > 0.6 ? C.ok : C.border}`,
                  padding: '16px 20px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontFamily: FONT.serif, fontSize: 24, fontWeight: 600, color: C.ivory }}>
                    Why &quot;a&quot; vs &quot;ab*c*&quot; Breaks
                  </span>
                  <StatusPill
                    text={
                      bug5FixEps2 > 0.55
                        ? 'epsClose(next) → q3 ✓'
                        : bug5CharA > 0.7
                        ? 'STALLED AT q1 ✕'
                        : "READ s[0] = 'a'"
                    }
                    accent={bug5FixEps2 > 0.55 ? C.ok : bug5CharA > 0.7 ? C.bad : C.s}
                    fontSize={15.5}
                  />
                </div>

                <svg width={760} height={350} viewBox="0 0 760 350">
                  {/* Solid 'a' q0 -> q1 */}
                  <StraightArrow
                    p0={{ x: M5_QX[0] + M5_R + 6, y: M5_CY }}
                    p1={{ x: M5_QX[1] - M5_R - 10, y: M5_CY }}
                    progress={bug5Draw}
                    color={C.s}
                    strokeWidth={4}
                    headSize={13}
                    label="a"
                    labelOffset={{ x: 0, y: -32 }}
                    labelFontSize={18}
                    glow={bug5CharA > 0.05 && bug5CharA < 0.95}
                  />

                  {/* Self-loops b on q1, c on q2 */}
                  {[
                    { q: 1, ch: 'b' },
                    { q: 2, ch: 'c' },
                  ].map((lp) => {
                    const qx = M5_QX[lp.q];
                    const ex = (-125 * Math.PI) / 180;
                    const en = (-55 * Math.PI) / 180;
                    return (
                      <CubicArrow
                        key={`m5-lp-${lp.q}`}
                        p0={{ x: qx + Math.cos(ex) * (M5_R + 5), y: M5_CY + Math.sin(ex) * (M5_R + 5) }}
                        p1={{ x: qx - 74, y: M5_CY - M5_R - 118 }}
                        p2={{ x: qx + 74, y: M5_CY - M5_R - 118 }}
                        p3={{ x: qx + Math.cos(en) * (M5_R + 6), y: M5_CY + Math.sin(en) * (M5_R + 6) }}
                        progress={bug5Draw}
                        color={C.p}
                        strokeWidth={3.6}
                        headSize={12.5}
                        label={lp.ch}
                        labelOffset={{ x: 0, y: -26 }}
                        labelFontSize={17}
                      />
                    );
                  })}

                  {/* Dashed ε-closure wave q1 -> q2 -> q3 */}
                  <StraightArrow
                    p0={{ x: M5_QX[1] + M5_R + 6, y: M5_CY }}
                    p1={{ x: M5_QX[2] - M5_R - 10, y: M5_CY }}
                    progress={Math.max(0.35 * bug5Draw, bug5FixEps)}
                    color={bug5FixEps > 0.15 ? C.ok : C.star}
                    strokeWidth={bug5FixEps > 0.15 ? 4.6 : 3.2}
                    headSize={13}
                    dashed
                    label="ε"
                    labelOffset={{ x: 0, y: 34 }}
                    labelFontSize={18}
                    glow={bug5FixEps > 0.15}
                  />
                  <StraightArrow
                    p0={{ x: M5_QX[2] + M5_R + 6, y: M5_CY }}
                    p1={{ x: M5_QX[3] - M5_R - 10, y: M5_CY }}
                    progress={Math.max(0.35 * bug5Draw, bug5FixEps2)}
                    color={bug5FixEps2 > 0.15 ? C.ok : C.star}
                    strokeWidth={bug5FixEps2 > 0.15 ? 4.6 : 3.2}
                    headSize={13}
                    dashed
                    label="ε"
                    labelOffset={{ x: 0, y: 34 }}
                    labelFontSize={18}
                    glow={bug5FixEps2 > 0.15}
                  />

                  {/* 4 State Circles */}
                  {[
                    { q: 0, sub: 'a', accept: false },
                    { q: 1, sub: 'b*', accept: false },
                    { q: 2, sub: 'c*', accept: false },
                    { q: 3, sub: 'ACCEPT', accept: true },
                  ].map((st) => {
                    const x = M5_QX[st.q];
                    const isAct = m5Active.has(st.q);
                    const stalledHere = st.q === 1 && bug5CharA > 0.7 && bug5FixEps < 0.25;
                    const accent = stalledHere ? C.bad : st.accept && isAct ? C.ok : isAct ? C.star : C.borderHi;
                    return (
                      <g key={`m5-q-${st.q}`}>
                        {isAct && (
                          <circle
                            cx={x}
                            cy={M5_CY}
                            r={M5_R + 11}
                            fill="none"
                            stroke={accent}
                            strokeWidth={2.6}
                            opacity={0.6}
                          />
                        )}
                        <circle
                          cx={x}
                          cy={M5_CY}
                          r={M5_R}
                          fill={isAct ? C.surfaceHi : C.surface}
                          stroke={accent}
                          strokeWidth={isAct ? 3.6 : 2.2}
                        />
                        {st.accept && (
                          <circle
                            cx={x}
                            cy={M5_CY}
                            r={M5_R - 8}
                            fill="none"
                            stroke={isAct ? C.ok : C.borderHi}
                            strokeWidth={2}
                          />
                        )}
                        <text
                          x={x}
                          y={M5_CY + 9}
                          textAnchor="middle"
                          fontFamily={FONT.mono}
                          fontSize={26}
                          fontWeight={700}
                          fill={C.ivory}
                        >
                          q{st.q}
                        </text>
                        <text
                          x={x}
                          y={M5_CY + M5_R + 30}
                          textAnchor="middle"
                          fontFamily={FONT.mono}
                          fontSize={17}
                          fontWeight={700}
                          fill={st.accept && isAct ? C.ok : C.muted}
                        >
                          {st.sub}
                        </text>
                      </g>
                    );
                  })}

                  {/* Moving 'a' token orb */}
                  {aOrb && (
                    <g>
                      <circle cx={aOrb.x} cy={aOrb.y} r={18} fill={C.s} opacity={0.3} />
                      <circle cx={aOrb.x} cy={aOrb.y} r={12} fill={C.pillBg} stroke={C.s} strokeWidth={3.5} />
                      <text
                        x={aOrb.x}
                        y={aOrb.y + 5}
                        textAnchor="middle"
                        fontFamily={FONT.mono}
                        fontSize={15}
                        fontWeight={700}
                        fill={C.ivory}
                      >
                        a
                      </text>
                    </g>
                  )}
                </svg>

                <div style={{ fontSize: 19.5, color: C.muted, lineHeight: 1.4 }}>
                  {bug5FixEps2 > 0.55 ? (
                    <>
                      <strong style={{ color: C.ok }}>Fixed:</strong> trailing <span style={{ fontFamily: FONT.mono, color: C.p }}>b*c*</span> ε-skips carry <span style={{ fontFamily: FONT.mono, color: C.ivory }}>q1 → q2 → q3 (ACCEPT)</span>!
                    </>
                  ) : (
                    <>
                      <strong style={{ color: C.bad }}>Without post-char epsClose():</strong> consuming <span style={{ fontFamily: FONT.mono, color: C.s }}>&apos;a&apos;</span> strands the wave at <span style={{ fontFamily: FONT.mono, color: C.ivory }}>q1</span>, missing <span style={{ fontFamily: FONT.mono, color: C.ok }}>q3</span>!
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* BOTTOM COMPLETE 5-BUG MASTERY CHECKLIST STRIP (y = 758..948) */}
          <div
            style={{
              position: 'absolute',
              left: 72,
              right: 72,
              top: 758,
              height: 190,
              display: 'grid',
              gridTemplateColumns: 'repeat(5, 1fr)',
              gap: 18,
              opacity: checklistIn,
              transform: `translateY(${lerp(22, 0, checklistIn)}px)`,
            }}
          >
            {[
              { n: '#1', title: 'Row-0 Cascade', fix: 'dp[0][j] = dp[0][j-2]', accent: C.dp },
              { n: '#2', title: '1-Index Shift', fix: 's[i-1] & p[j-2]', accent: C.i },
              { n: '#3', title: 'Clear Stale T', fix: 'dp[j] = match && prev', accent: C.prevDiag },
              { n: '#4', title: 'Primitive Memo', fix: 'new byte[m+1][n+1]', accent: C.memo },
              { n: '#5', title: 'Post-Char ε', fix: 'epsClose(next) + exit', accent: C.star },
            ].map((item) => (
              <div
                key={item.n}
                style={{
                  padding: '18px 20px',
                  borderRadius: 18,
                  background: C.surface,
                  border: `1.5px solid ${C.border}`,
                  borderTop: `5px solid ${item.accent}`,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontFamily: FONT.mono, fontSize: 16, fontWeight: 700, color: item.accent }}>
                    {item.n}
                  </span>
                  <span style={{ fontFamily: FONT.mono, fontSize: 15, fontWeight: 700, color: C.ok }}>✓ FIXED</span>
                </div>
                <div style={{ fontFamily: FONT.serif, fontSize: 23, fontWeight: 600, color: C.ivory }}>
                  {item.title}
                </div>
                <div
                  style={{
                    padding: '9px 12px',
                    borderRadius: 10,
                    background: C.pillBg,
                    border: `1px solid ${C.border}`,
                    fontFamily: FONT.mono,
                    fontSize: 15.5,
                    fontWeight: 700,
                    color: C.ivory,
                    textAlign: 'center',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {item.fix}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
