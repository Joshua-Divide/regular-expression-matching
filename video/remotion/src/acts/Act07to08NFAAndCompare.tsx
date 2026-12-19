import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C, FONT, easeInOutCubic, easeOutCubic, lerp, prog } from '../theme';
import { T } from '../semanticTex';
import { KaTeX, SemanticKey } from '../components/KaTeX';
import { CubicArrow, StraightArrow, evalCubic } from '../components/MotionArrows';

// ═════════════════════════════════════════════════════════════════════════════
// ACT 7: METHOD 5 — THOMPSON NFA AUTOMATON (1727 frames @ 30fps)
// Beats: 0 -> 8..509, 1 -> 518..969, 2 -> 978..1710
// FULL-CANVAS GIANT AUTOMATON (R=68 circles, huge 155px self-loops, distanced 21px pills!)
// ═════════════════════════════════════════════════════════════════════════════
export const Act07ThompsonNFA: React.FC = () => {
  const frame = useCurrentFrame();

  const circleMorph = easeInOutCubic(prog(frame, 85, 65));
  const arrowsDraw = easeOutCubic(prog(frame, 185, 55));

  const wave1 = easeOutCubic(prog(frame, 555, 42));
  const wave2 = easeOutCubic(prog(frame, 615, 42));

  const char1T = prog(frame, 995, 95);
  const char2T = prog(frame, 1140, 95);
  const char3T = prog(frame, 1285, 95);
  const acceptBurst = easeOutCubic(prog(frame, 1375, 42));
  const dualityIn = easeOutCubic(prog(frame, 1180, 48));
  const earlyExitIn = easeOutCubic(prog(frame, 1260, 48));

  // Huge full-canvas automaton spanning x = 355 .. 1615!
  const R = 66;
  const CY = 365;
  const QX = [380, 790, 1200, 1590];

  const inAccept = char3T > 0.78;
  const activeStates = new Set<number>();
  if (inAccept) {
    activeStates.add(3);
  } else if (char1T > 0.15) {
    activeStates.add(1);
    activeStates.add(2);
  } else {
    activeStates.add(0);
    if (wave1 > 0.45) activeStates.add(1);
    if (wave2 > 0.45) activeStates.add(2);
  }

  // Exact symmetric tangent-aligned self-loops with generous clearance above circle rim!
  const loopPts = (qx: number) => {
    const aExit = (-125 * Math.PI) / 180;
    const aEnter = (-55 * Math.PI) / 180;
    return {
      p0: { x: qx + Math.cos(aExit) * (R + 6), y: CY + Math.sin(aExit) * (R + 6) },
      p1: { x: qx - 106, y: CY - R - 165 },
      p2: { x: qx + 106, y: CY - R - 165 },
      p3: { x: qx + Math.cos(aEnter) * (R + 8), y: CY + Math.sin(aEnter) * (R + 8) },
    };
  };

  const loopQ0 = loopPts(QX[0]);
  const loopQ1 = loopPts(QX[1]);

  let orbPt: { x: number; y: number } | null = null;
  let orbColor: string = C.p;
  if (char1T > 0.02 && char1T < 0.98) {
    orbPt = evalCubic(loopQ1.p0, loopQ1.p1, loopQ1.p2, loopQ1.p3, easeInOutCubic(char1T));
    orbColor = C.p;
  } else if (char2T > 0.02 && char2T < 0.98) {
    orbPt = evalCubic(loopQ1.p0, loopQ1.p1, loopQ1.p2, loopQ1.p3, easeInOutCubic(char2T));
    orbColor = C.p;
  } else if (char3T > 0.02 && char3T < 0.98) {
    const t = easeInOutCubic(char3T);
    orbPt = { x: lerp(QX[2] + R, QX[3] - R, t), y: CY };
    orbColor = C.ok;
  }

  const dualityTex = `${T.q()} \\in ${T.curr(T.i())} \\;\\iff\\; ${T.dp2(T.i(), `\\text{endCol}(${T.q()})`)} = ${T.ok()}`;

  const activeSetStr = inAccept
    ? '{q3}'
    : char1T > 0.15
    ? '{q1, q2}'
    : wave2 > 0.45
    ? '{q0, q1, q2}'
    : wave1 > 0.45
    ? '{q0, q1}'
    : '{q0}';

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {/* Clean Editorial Header + Live Input Stream */}
      <div
        style={{
          position: 'absolute',
          left: 72,
          right: 72,
          top: 32,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <div style={{ fontFamily: FONT.serif, fontSize: 44, fontWeight: 600, color: C.ivory }}>
            Method 5 · Thompson NFA Automaton
          </div>
          <div style={{ fontSize: 21, color: C.muted, marginTop: 4 }}>
            Parallel state-wave streaming · Instant early rejection
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontFamily: FONT.mono }}>
          <span style={{ fontSize: 20, color: C.muted }}>Input</span>
          {['a', 'a', 'b'].map((ch, idx) => {
            const active =
              (idx === 0 && char1T > 0.05 && char1T < 0.98) ||
              (idx === 1 && char2T > 0.05 && char2T < 0.98) ||
              (idx === 2 && char3T > 0.05 && char3T < 0.98);
            const done =
              (idx === 0 && char1T >= 0.98) ||
              (idx === 1 && char2T >= 0.98) ||
              (idx === 2 && char3T >= 0.98);
            return (
              <div
                key={`st-${idx}`}
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 14,
                  background: active ? C.surfaceHi : C.surface,
                  border: `2.5px solid ${active ? C.p : done ? C.ok : C.border}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 26,
                  fontWeight: 700,
                  color: C.ivory,
                  transform: active ? 'scale(1.1)' : 'scale(1)',
                }}
              >
                {ch}
              </div>
            );
          })}
          <div
            style={{
              marginLeft: 14,
              padding: '12px 22px',
              borderRadius: 14,
              background: C.surface,
              border: `2px solid ${inAccept ? C.ok : C.star}`,
              fontSize: 21,
              fontWeight: 700,
              color: C.ivory,
            }}
          >
            <span style={{ color: C.star }}>curr</span> = {activeSetStr}
          </div>
        </div>
      </div>

      {/* GIANT FULL-WIDTH AUTOMATON SVG */}
      <svg
        width={1920}
        height={600}
        viewBox="0 0 1920 600"
        style={{ position: 'absolute', left: 0, top: 68, overflow: 'visible' }}
      >
        <StraightArrow
          p0={{ x: 145, y: CY }}
          p1={{ x: QX[0] - R - 12, y: CY }}
          progress={arrowsDraw}
          color={C.s}
          strokeWidth={4.2}
          headSize={15}
          label="START"
          labelOffset={{ x: 0, y: -36 }}
          labelFontSize={19}
        />

        {/* Self-loop q0 ('c') — pill cleanly distanced 34px above curve apex! */}
        <CubicArrow
          p0={loopQ0.p0}
          p1={loopQ0.p1}
          p2={loopQ0.p2}
          p3={loopQ0.p3}
          progress={arrowsDraw}
          color={C.p}
          strokeWidth={4.0}
          headSize={15}
          label="c (1+×)"
          labelOffset={{ x: 0, y: -34 }}
          labelFontSize={20}
        />

        {/* Self-loop q1 ('a') */}
        <CubicArrow
          p0={loopQ1.p0}
          p1={loopQ1.p1}
          p2={loopQ1.p2}
          p3={loopQ1.p3}
          progress={arrowsDraw}
          color={C.p}
          strokeWidth={char1T > 0.05 && char2T < 0.98 ? 5.0 : 4.0}
          headSize={15}
          label="a (1+×)"
          labelOffset={{ x: 0, y: -34 }}
          labelFontSize={20}
          glow={char1T > 0.05 && char2T < 0.98}
        />

        {/* Dashed ε-skips with generous 42px label distance below */}
        <StraightArrow
          p0={{ x: QX[0] + R + 8, y: CY }}
          p1={{ x: QX[1] - R - 12, y: CY }}
          progress={arrowsDraw}
          color={C.star}
          strokeWidth={wave1 > 0.1 && char1T < 0.1 ? 4.8 : 3.8}
          headSize={15}
          dashed
          label="ε (0×)"
          labelOffset={{ x: 0, y: 40 }}
          labelFontSize={20}
          glow={wave1 > 0.1 && char1T < 0.1}
        />

        <StraightArrow
          p0={{ x: QX[1] + R + 8, y: CY }}
          p1={{ x: QX[2] - R - 12, y: CY }}
          progress={arrowsDraw}
          color={C.star}
          strokeWidth={wave2 > 0.1 && char1T < 0.1 ? 4.8 : 3.8}
          headSize={15}
          dashed
          label="ε (0×)"
          labelOffset={{ x: 0, y: 40 }}
          labelFontSize={20}
          glow={wave2 > 0.1 && char1T < 0.1}
        />

        {/* Solid 'b' transition q2 -> q3 */}
        <StraightArrow
          p0={{ x: QX[2] + R + 8, y: CY }}
          p1={{ x: QX[3] - R - 12, y: CY }}
          progress={arrowsDraw}
          color={inAccept || char3T > 0.05 ? C.ok : C.p}
          strokeWidth={char3T > 0.05 ? 5.0 : 4.0}
          headSize={15}
          label="b"
          labelOffset={{ x: 0, y: -38 }}
          labelFontSize={21}
          glow={char3T > 0.05}
        />

        {/* Clean Neutral Slate State Circles with Crisp Chalk Ivory Text */}
        {[
          { q: 0, sub: 'c*  (col 2)', accept: false },
          { q: 1, sub: 'a*  (col 4)', accept: false },
          { q: 2, sub: 'b   (col 5)', accept: false },
          { q: 3, sub: 'ACCEPT', accept: true },
        ].map((st) => {
          const x = QX[st.q];
          const isAct = activeStates.has(st.q);
          const accent = st.accept ? C.ok : isAct ? C.star : C.borderHi;
          const rx = lerp(22, R, circleMorph);
          return (
            <g key={`q-${st.q}`}>
              {isAct && (
                <rect
                  x={x - R - 14}
                  y={CY - R - 14}
                  width={(R + 14) * 2}
                  height={(R + 14) * 2}
                  rx={rx + 14}
                  fill="none"
                  stroke={accent}
                  strokeWidth={2.8}
                  opacity={st.accept ? 0.85 * acceptBurst : 0.55}
                />
              )}
              <rect
                x={x - R}
                y={CY - R}
                width={R * 2}
                height={R * 2}
                rx={rx}
                fill={isAct ? C.surfaceHi : C.surface}
                stroke={accent}
                strokeWidth={isAct ? 3.8 : 2.4}
              />
              {st.accept && (
                <circle
                  cx={x}
                  cy={CY}
                  r={R - 11}
                  fill="none"
                  stroke={C.ok}
                  strokeWidth={2.2}
                  opacity={circleMorph}
                />
              )}
              <text
                x={x}
                y={CY + 11}
                textAnchor="middle"
                fontFamily={FONT.mono}
                fontSize={34}
                fontWeight={700}
                fill={C.ivory}
              >
                q{st.q}
              </text>
              <text
                x={x}
                y={CY + R + 40}
                textAnchor="middle"
                fontFamily={FONT.mono}
                fontSize={21}
                fontWeight={700}
                fill={st.accept ? C.ok : C.muted}
              >
                {st.sub}
              </text>
            </g>
          );
        })}

        {orbPt && (
          <g>
            <circle cx={orbPt.x} cy={orbPt.y} r={22} fill={orbColor} opacity={0.28} />
            <circle cx={orbPt.x} cy={orbPt.y} r={11} fill={C.ivory} stroke={orbColor} strokeWidth={4} />
          </g>
        )}
      </svg>

      {/* BOTTOM EDITORIAL PANELS FILLING y = 635..925 CLEANLY */}
      <div
        style={{
          position: 'absolute',
          left: 72,
          right: 72,
          top: 638,
          display: 'grid',
          gridTemplateColumns: '1.22fr 1fr',
          gap: 36,
        }}
      >
        <div
          style={{
            padding: '32px 40px',
            borderRadius: 22,
            background: C.surface,
            border: `1.5px solid ${C.border}`,
            borderLeft: `6px solid ${C.star}`,
            opacity: dualityIn,
            transform: `translateY(${lerp(24, 0, dualityIn)}px)`,
            display: 'flex',
            flexDirection: 'column',
            gap: 22,
          }}
        >
          <div style={{ fontFamily: FONT.serif, fontSize: 30, fontWeight: 600, color: C.ivory }}>
            Exact 1-to-1 Duality With Bottom-Up DP
          </div>
          <KaTeX tex={dualityTex} size={36} />
          <SemanticKey keys={['dp', 'i', 'star']} size={19} opacity={0.95} />
        </div>

        <div
          style={{
            padding: '32px 40px',
            borderRadius: 22,
            background: C.surface,
            border: `1.5px solid ${C.border}`,
            borderLeft: `6px solid ${C.ok}`,
            opacity: earlyExitIn,
            transform: `translateY(${lerp(24, 0, earlyExitIn)}px)`,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: 16,
          }}
        >
          <div style={{ fontFamily: FONT.serif, fontSize: 30, fontWeight: 600, color: C.ivory }}>
            Why RE2 &amp; Rust Regex Use Thompson NFA
          </div>
          <div style={{ fontSize: 23, color: C.muted, lineHeight: 1.52 }}>
            Tracking the parallel set in{' '}
            <span style={{ fontFamily: FONT.mono, color: C.ivory, fontWeight: 600 }}>boolean[k + 1]</span> merges duplicate paths automatically. If{' '}
            <span style={{ fontFamily: FONT.mono, color: C.bad, fontWeight: 700 }}>curr = ∅</span> mid-string, it rejects{' '}
            <strong style={{ color: C.ok }}>instantly</strong> without scanning the rest of{' '}
            <span style={{ fontFamily: FONT.mono, color: C.s, fontWeight: 700 }}>s</span>.
          </div>
        </div>
      </div>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// ACT 8: ALL 5 METHODS COMPARED (1496 frames @ 30fps)
// Beats: 0 -> 8..448, 1 -> 457..1023, 2 -> 1032..1479
// ═════════════════════════════════════════════════════════════════════════════
interface MethodRow {
  name: string;
  accent: string;
  timeTex: string;
  spaceTex: string;
  ops: number;
  opsLabel: string;
  whyGain: string;
  revealAt: number;
}

const METHODS: MethodRow[] = [
  {
    name: '1. Naive Recursion',
    accent: C.bad,
    timeTex: `O(2^{${T.m()} + ${T.n()}})`,
    spaceTex: `O(${T.m()} + ${T.n()})`,
    ops: 824,
    opsLabel: '824 calls',
    whyGain: 'Exact baseline — overlapping subproblems explode exponentially.',
    revealAt: 42,
  },
  {
    name: '2. Top-Down byte[][] Memo',
    accent: C.memo,
    timeTex: `O(${T.m()} \\cdot ${T.n()})`,
    spaceTex: `O(${T.m()} \\cdot ${T.n()})`,
    ops: 61,
    opsLabel: '61 calls (−92.6%)',
    whyGain: 'Caches each (i, j) once, skips ~60% unreachable cells, zero boxing.',
    revealAt: 225,
  },
  {
    name: '3. Bottom-Up 2D DP',
    accent: C.dp,
    timeTex: `\\Theta(${T.m()} \\cdot ${T.n()})`,
    spaceTex: `\\Theta(${T.m()} \\cdot ${T.n()})`,
    ops: 81,
    opsLabel: '81 sequential ops',
    whyGain: 'Removes call-stack overhead; full table supports exact backtracking.',
    revealAt: 485,
  },
  {
    name: '4. 1D Rolling DP (Optimal)',
    accent: C.ok,
    timeTex: `\\Theta(${T.m()} \\cdot ${T.n()})`,
    spaceTex: `\\Theta(${T.n()})`,
    ops: 81,
    opsLabel: '21 B L1 cache!',
    whyGain: 'Folds matrix to 1 row + 2 scalar registers — optimal space & L1 speed.',
    revealAt: 640,
  },
  {
    name: '5. Thompson NFA Engine',
    accent: C.star,
    timeTex: `O(${T.m()} \\cdot ${T.k()})`,
    spaceTex: `\\Theta(${T.k()})`,
    ops: 50,
    opsLabel: '50 ops + early exit',
    whyGain: 'Compiles k ≤ n atoms; instant abort on curr = ∅ (RE2 & Rust regex).',
    revealAt: 810,
  },
];

export const Act08AllMethodsCompare: React.FC = () => {
  const frame = useCurrentFrame();
  const choiceIn = easeOutCubic(prog(frame, 1045, 48));

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <div
        style={{
          position: 'absolute',
          left: 72,
          right: 72,
          top: 32,
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: 'space-between',
        }}
      >
        <span style={{ fontFamily: FONT.serif, fontSize: 46, fontWeight: 600, color: C.ivory }}>
          The Complete Evolution · All 5 Methods Compared
        </span>
        <span style={{ fontFamily: FONT.mono, fontSize: 20, color: C.muted }}>
          Backtrack Bomb: <span style={{ color: C.s }}>&quot;aaaaaaab&quot;</span> vs{' '}
          <span style={{ color: C.p }}>&quot;a*a*a*c&quot;</span>
        </span>
      </div>

      {/* AIRY HIGH-CONTRAST COMPARISON TABLE (y = 104..586) */}
      <div
        style={{
          position: 'absolute',
          left: 72,
          right: 72,
          top: 104,
          display: 'flex',
          flexDirection: 'column',
          gap: 11,
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '335px 180px 160px 400px 1fr',
            alignItems: 'center',
            padding: '0 24px 4px',
            fontFamily: FONT.mono,
            fontSize: 14.5,
            fontWeight: 700,
            color: C.muted,
            letterSpacing: '0.05em',
          }}
        >
          <span>METHOD</span>
          <span>TIME</span>
          <span>AUX SPACE</span>
          <span>BACKTRACK BOMB WORK (LOG)</span>
          <span>WHY IT IMPROVES</span>
        </div>

        {METHODS.map((m) => {
          const r = easeOutCubic(prog(frame, m.revealAt, 38));
          const barW = (Math.log10(m.ops + 1) / Math.log10(825)) * 100 * r;
          const isOpt = m.name.includes('1D');
          return (
            <div
              key={m.name}
              style={{
                display: 'grid',
                gridTemplateColumns: '335px 180px 160px 400px 1fr',
                alignItems: 'center',
                padding: '13px 24px',
                borderRadius: 15,
                background: isOpt ? C.surfaceHi : C.surface,
                border: `1.5px solid ${isOpt ? C.ok : C.border}`,
                borderLeft: `6px solid ${m.accent}`,
                opacity: r,
                transform: `translateX(${lerp(-28, 0, r)}px)`,
              }}
            >
              <span style={{ fontSize: 22, fontWeight: 700, color: C.ivory }}>{m.name}</span>
              <KaTeX tex={m.timeTex} size={24} display={false} />
              <KaTeX tex={m.spaceTex} size={24} display={false} />

              <div style={{ display: 'flex', alignItems: 'center', gap: 15, paddingRight: 18 }}>
                <div style={{ flex: 1, height: 16, borderRadius: 99, background: C.pillBg, overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${barW}%`,
                      height: '100%',
                      borderRadius: 99,
                      background: m.accent,
                    }}
                  />
                </div>
                <span
                  style={{
                    minWidth: 164,
                    fontFamily: FONT.mono,
                    fontSize: 17,
                    fontWeight: 700,
                    color: m.accent,
                  }}
                >
                  {m.opsLabel}
                </span>
              </div>

              <span style={{ fontSize: 18.5, color: C.muted, lineHeight: 1.35 }}>{m.whyGain}</span>
            </div>
          );
        })}
      </div>

      {/* LARGE DECISION PATHWAYS FILLING y = 656..934 WITH CLEAN 56px GAP BELOW ROW 5 */}
      <div
        style={{
          position: 'absolute',
          left: 72,
          right: 72,
          top: 660,
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 32,
          opacity: choiceIn,
          transform: `translateY(${lerp(28, 0, choiceIn)}px)`,
        }}
      >
        {[
          {
            title: 'Interviews & Peak L1 Speed',
            pick: '1D Rolling DP',
            accent: C.ok,
            body: 'Optimal Θ(n) memory (≤ 21 B), zero call stack, sequential cache streaming — just clear stale FALSE cells.',
          },
          {
            title: 'Sparse Patterns & Clarity',
            pick: 'Top-Down byte[][] Memo',
            accent: C.memo,
            body: 'Intuitive (j + 2) lookahead skips unreachable star columns automatically with 1-byte primitive storage.',
          },
          {
            title: 'Production Regex Engines',
            pick: 'Thompson NFA Automaton',
            accent: C.star,
            body: 'Streams characters in parallel across k ≤ n atoms with instant early exit on dead states — immune to ReDoS.',
          },
        ].map((c) => (
          <div
            key={c.pick}
            style={{
              padding: '28px 32px',
              borderRadius: 20,
              background: C.surface,
              border: `1.5px solid ${C.border}`,
              borderTop: `5px solid ${c.accent}`,
            }}
          >
            <div style={{ fontSize: 16, fontWeight: 700, color: C.muted, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              {c.title}
            </div>
            <div style={{ fontFamily: FONT.serif, fontSize: 32, fontWeight: 600, color: C.ivory, marginTop: 8 }}>
              {c.pick}
            </div>
            <div style={{ fontSize: 20.5, color: C.muted, lineHeight: 1.5, marginTop: 12 }}>{c.body}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
