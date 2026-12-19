import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C, FONT, clamp01, easeInOutCubic, easeOutCubic, lerp, prog } from '../theme';
import { T } from '../semanticTex';
import { KaTeX, SemanticKey } from '../components/KaTeX';
import { CubicArrow, StraightArrow, evalCubic } from '../components/MotionArrows';

// ═════════════════════════════════════════════════════════════════════════════
// ACT 7: METHOD 5 — THOMPSON NFA AUTOMATON (1727 frames @ 30fps)
// Beats: 0 -> 8..509, 1 -> 518..969, 2 -> 978..1710
// SIGNATURE MORPH: Pattern atoms morph into crisp circular NFA states q0..q3,
//                  proper tangent-aligned self-loops & ε-waves animate in lockstep!
// ═════════════════════════════════════════════════════════════════════════════
export const Act07ThompsonNFA: React.FC = () => {
  const frame = useCurrentFrame();

  // Beat 0: Morph rectangle pills into circles (frames 85..160)
  const circleMorph = easeInOutCubic(prog(frame, 85, 65));
  const arrowsDraw = easeOutCubic(prog(frame, 185, 55));

  // Beat 1: Initial ε-closure wave activates q0 -> q1 -> q2 simultaneously!
  const wave1 = easeOutCubic(prog(frame, 555, 42));
  const wave2 = easeOutCubic(prog(frame, 615, 42));

  // Beat 2: Character streaming: 'a' (990..1125), 'a' (1135..1270), 'b' (1280..1430) -> ACCEPT!
  const char1T = prog(frame, 995, 95);
  const char2T = prog(frame, 1140, 95);
  const char3T = prog(frame, 1285, 95);
  const acceptBurst = easeOutCubic(prog(frame, 1375, 42));
  const dualityIn = easeOutCubic(prog(frame, 1180, 48));
  const earlyExitIn = easeOutCubic(prog(frame, 1260, 48));

  // Wide full-canvas state layout (centered across 1920px!)
  const R = 52;
  const CY = 365;
  const QX = [450, 810, 1170, 1510];

  // Active state set logic synced to narration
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

  // Exact symmetric self-loop Bezier for q0 (c) and q1 (a):
  // Exits circle rim cleanly at -122° and enters rim cleanly at -58° (zero crossing!)
  const loopPts = (qx: number) => {
    const aExit = (-124 * Math.PI) / 180;
    const aEnter = (-56 * Math.PI) / 180;
    return {
      p0: { x: qx + Math.cos(aExit) * (R + 3), y: CY + Math.sin(aExit) * (R + 3) },
      p1: { x: qx - 82, y: CY - R - 135 },
      p2: { x: qx + 82, y: CY - R - 135 },
      p3: { x: qx + Math.cos(aEnter) * (R + 5), y: CY + Math.sin(aEnter) * (R + 5) },
    };
  };

  const loopQ0 = loopPts(QX[0]);
  const loopQ1 = loopPts(QX[1]);

  // Traveling glowing energy orb during character reads!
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

  // Strictly semantic duality LaTeX (q violet, curr violet, i cyan, dp teal, endCol neutral fn, TRUE emerald; brackets/ops NEUTRAL!)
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
      {/* Clean Floating Title */}
      <div style={{ position: 'absolute', left: 68, top: 42, display: 'flex', alignItems: 'baseline', gap: 18 }}>
        <span style={{ fontSize: 36, fontWeight: 800, color: C.ink, letterSpacing: '-0.02em' }}>
          Method 5 · Thompson NFA
        </span>
        <span style={{ fontFamily: FONT.mono, fontSize: 18, color: C.star, fontWeight: 700 }}>
          Parallel streaming · Instant early exit
        </span>
      </div>

      {/* Live Input Stream Ribbon at Top-Right */}
      <div
        style={{
          position: 'absolute',
          right: 68,
          top: 40,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          fontFamily: FONT.mono,
        }}
      >
        <span style={{ fontSize: 18, color: C.muted }}>Stream</span>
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
                width: 48,
                height: 48,
                borderRadius: 12,
                background: active ? `${C.p}2E` : done ? `${C.ok}1C` : C.surface,
                border: `2px solid ${active ? C.p : done ? C.ok : C.border}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 22,
                fontWeight: 800,
                color: active ? C.p : done ? C.ok : C.s,
                transform: active ? 'scale(1.12)' : 'scale(1)',
              }}
            >
              {ch}
            </div>
          );
        })}
        <div
          style={{
            marginLeft: 14,
            padding: '8px 16px',
            borderRadius: 12,
            background: C.surface,
            border: `1.5px solid ${inAccept ? C.ok : C.star}77`,
            fontSize: 18,
            fontWeight: 700,
            color: inAccept ? C.ok : C.star,
          }}
        >
          curr = {activeSetStr}
        </div>
      </div>

      {/* FULL-WIDTH SVG AUTOMATON STAGE */}
      <svg
        width={1920}
        height={620}
        viewBox="0 0 1920 620"
        style={{ position: 'absolute', left: 0, top: 60, overflow: 'visible' }}
      >
        {/* START Arrow -> q0 */}
        <StraightArrow
          p0={{ x: 255, y: CY }}
          p1={{ x: QX[0] - R - 8, y: CY }}
          progress={arrowsDraw}
          color={C.s}
          strokeWidth={3.4}
          label="START"
          labelOffset={{ x: 0, y: -24 }}
        />

        {/* Self-Loop on q0 (c) — pill positioned cleanly ABOVE apex, ZERO line crossing! */}
        <CubicArrow
          p0={loopQ0.p0}
          p1={loopQ0.p1}
          p2={loopQ0.p2}
          p3={loopQ0.p3}
          progress={arrowsDraw}
          color={C.p}
          strokeWidth={3.2}
          label="c (1+×)"
          labelOffset={{ x: 0, y: -24 }}
        />

        {/* Self-Loop on q1 (a) — glows bright amber when consuming 'a'! */}
        <CubicArrow
          p0={loopQ1.p0}
          p1={loopQ1.p1}
          p2={loopQ1.p2}
          p3={loopQ1.p3}
          progress={arrowsDraw}
          color={C.p}
          strokeWidth={char1T > 0.05 && char2T < 0.98 ? 4.4 : 3.2}
          label="a (1+×)"
          labelOffset={{ x: 0, y: -24 }}
          glow={char1T > 0.05 && char2T < 0.98}
        />

        {/* Dashed ε-skip q0 -> q1 */}
        <StraightArrow
          p0={{ x: QX[0] + R + 4, y: CY }}
          p1={{ x: QX[1] - R - 8, y: CY }}
          progress={arrowsDraw}
          color={C.star}
          strokeWidth={wave1 > 0.1 && char1T < 0.1 ? 4.0 : 3.0}
          dashed
          label="ε (0×)"
          labelOffset={{ x: 0, y: 28 }}
          glow={wave1 > 0.1 && char1T < 0.1}
        />

        {/* Dashed ε-skip q1 -> q2 */}
        <StraightArrow
          p0={{ x: QX[1] + R + 4, y: CY }}
          p1={{ x: QX[2] - R - 8, y: CY }}
          progress={arrowsDraw}
          color={C.star}
          strokeWidth={wave2 > 0.1 && char1T < 0.1 ? 4.0 : 3.0}
          dashed
          label="ε (0×)"
          labelOffset={{ x: 0, y: 28 }}
          glow={wave2 > 0.1 && char1T < 0.1}
        />

        {/* Solid 'b' transition q2 -> q3 */}
        <StraightArrow
          p0={{ x: QX[2] + R + 4, y: CY }}
          p1={{ x: QX[3] - R - 8, y: CY }}
          progress={arrowsDraw}
          color={inAccept || char3T > 0.05 ? C.ok : C.p}
          strokeWidth={char3T > 0.05 ? 4.4 : 3.2}
          label="b"
          labelOffset={{ x: 0, y: -26 }}
          glow={char3T > 0.05}
        />

        {/* NFA STATE NODES (smoothly morphing from rounded rects -> circles!) */}
        {[
          { q: 0, sub: 'c*  (col 2)', accept: false },
          { q: 1, sub: 'a*  (col 4)', accept: false },
          { q: 2, sub: 'b   (col 5)', accept: false },
          { q: 3, sub: 'ACCEPT', accept: true },
        ].map((st) => {
          const x = QX[st.q];
          const isAct = activeStates.has(st.q);
          const col = st.accept ? C.ok : isAct ? C.star : C.borderHi;
          const rx = lerp(16, R, circleMorph);
          return (
            <g key={`q-${st.q}`}>
              {/* Outer active wave halo */}
              {isAct && (
                <rect
                  x={x - R - 11}
                  y={CY - R - 11}
                  width={(R + 11) * 2}
                  height={(R + 11) * 2}
                  rx={rx + 11}
                  fill="none"
                  stroke={col}
                  strokeWidth={2.4}
                  opacity={st.accept ? 0.85 * acceptBurst : 0.55}
                />
              )}
              <rect
                x={x - R}
                y={CY - R}
                width={R * 2}
                height={R * 2}
                rx={rx}
                fill={isAct ? `${col}26` : C.surface}
                stroke={col}
                strokeWidth={isAct ? 3.4 : 2.2}
              />
              {st.accept && (
                <circle
                  cx={x}
                  cy={CY}
                  r={R - 9}
                  fill="none"
                  stroke={C.ok}
                  strokeWidth={2}
                  opacity={circleMorph}
                />
              )}
              <text
                x={x}
                y={CY + 9}
                textAnchor="middle"
                fontFamily={FONT.mono}
                fontSize={28}
                fontWeight={800}
                fill={st.accept ? C.ok : isAct ? C.ink : C.muted}
              >
                q{st.q}
              </text>
              <text
                x={x}
                y={CY + R + 34}
                textAnchor="middle"
                fontFamily={FONT.mono}
                fontSize={18}
                fontWeight={700}
                fill={st.accept ? C.ok : C.muted}
              >
                {st.sub}
              </text>
            </g>
          );
        })}

        {/* Traveling Glowing Token Pulse */}
        {orbPt && (
          <g>
            <circle cx={orbPt.x} cy={orbPt.y} r={18} fill={orbColor} opacity={0.28} />
            <circle cx={orbPt.x} cy={orbPt.y} r={9} fill={orbColor} />
          </g>
        )}
      </svg>

      {/* BOTTOM SPLIT: EXACT MATHEMATICAL DUALITY + EARLY-EXIT ADVANTAGE */}
      <div
        style={{
          position: 'absolute',
          left: 68,
          right: 68,
          top: 632,
          display: 'flex',
          gap: 36,
        }}
      >
        <div
          style={{
            flex: 1.25,
            padding: '26px 32px',
            borderRadius: 20,
            background: C.bgSoft,
            border: `1.5px solid ${C.star}55`,
            opacity: dualityIn,
            transform: `translateY(${lerp(22, 0, dualityIn)}px)`,
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          <div style={{ fontSize: 19, fontWeight: 800, color: C.star }}>
            Exact 1-to-1 Duality With Bottom-Up DP
          </div>
          <KaTeX tex={dualityTex} size={30} />
          <SemanticKey keys={['dp', 'i', 'star']} opacity={0.9} />
        </div>

        <div
          style={{
            flex: 1,
            padding: '26px 32px',
            borderRadius: 20,
            background: `${C.ok}10`,
            border: `1.5px solid ${C.ok}55`,
            opacity: earlyExitIn,
            transform: `translateY(${lerp(22, 0, earlyExitIn)}px)`,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: 12,
          }}
        >
          <div style={{ fontSize: 20, fontWeight: 800, color: C.ok }}>
            Why Production Engines (RE2, Rust) Pick NFA
          </div>
          <div style={{ fontSize: 19, color: C.neutral, lineHeight: 1.52 }}>
            Tracking the parallel state set in <span style={{ fontFamily: FONT.mono, color: C.star }}>boolean[k + 1]</span> merges duplicate paths automatically. If{' '}
            <span style={{ fontFamily: FONT.mono, color: C.bad, fontWeight: 700 }}>curr = ∅</span> mid-string, it rejects{' '}
            <strong style={{ color: C.ok }}>instantly</strong> without scanning the rest of{' '}
            <span style={{ fontFamily: FONT.mono, color: C.s, fontWeight: 700 }}>s</span>!
          </div>
        </div>
      </div>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// ACT 8: ALL 5 METHODS COMPARED — EVERY LEAP'S GAIN & CHOICE GUIDE (1496 frames)
// Beats: 0 -> 8..448, 1 -> 457..1023, 2 -> 1032..1479
// ═════════════════════════════════════════════════════════════════════════════
interface MethodRow {
  name: string;
  color: string;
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
    color: C.bad,
    timeTex: `O(2^{${T.m()} + ${T.n()}})`,
    spaceTex: `O(${T.m()} + ${T.n()})`,
    ops: 824,
    opsLabel: '824 calls',
    whyGain: 'Exact baseline — but overlapping subproblems cause exponential TLE.',
    revealAt: 45,
  },
  {
    name: '2. Top-Down byte[][] Memo',
    color: C.memo,
    timeTex: `O(${T.m()} \\cdot ${T.n()})`,
    spaceTex: `O(${T.m()} \\cdot ${T.n()})`,
    ops: 61,
    opsLabel: '61 calls (−92.6%)',
    whyGain: 'Caches each (i, j) once, skips ~60% unreachable cells, zero boxing.',
    revealAt: 225,
  },
  {
    name: '3. Bottom-Up 2D DP',
    color: C.dp,
    timeTex: `\\Theta(${T.m()} \\cdot ${T.n()})`,
    spaceTex: `\\Theta(${T.m()} \\cdot ${T.n()})`,
    ops: 81,
    opsLabel: '81 sequential ops',
    whyGain: 'Removes call-stack overhead; full table enables exact match backtracking.',
    revealAt: 485,
  },
  {
    name: '4. 1D Rolling DP (Optimal)',
    color: C.ok,
    timeTex: `\\Theta(${T.m()} \\cdot ${T.n()})`,
    spaceTex: `\\Theta(${T.n()})`,
    ops: 81,
    opsLabel: '21 B L1 cache!',
    whyGain: 'Folds matrix to 1 row + 2 scalar registers — optimal space & L1 locality.',
    revealAt: 640,
  },
  {
    name: '5. Thompson NFA Engine',
    color: C.star,
    timeTex: `O(${T.m()} \\cdot ${T.k()})`,
    spaceTex: `\\Theta(${T.k()})`,
    ops: 50,
    opsLabel: '50 ops + early exit',
    whyGain: 'Compiles k ≤ n atoms; instant abort when curr = ∅ (RE2 & Rust regex).',
    revealAt: 810,
  },
];

export const Act08AllMethodsCompare: React.FC = () => {
  const frame = useCurrentFrame();

  const choiceIn = easeOutCubic(prog(frame, 1045, 48));
  const tableShiftY = lerp(0, -18, choiceIn);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <div style={{ position: 'absolute', left: 68, top: 42, display: 'flex', alignItems: 'baseline', gap: 18 }}>
        <span style={{ fontSize: 38, fontWeight: 800, color: C.ink, letterSpacing: '-0.02em' }}>
          The Complete Evolution · All 5 Methods Compared
        </span>
        <span style={{ fontFamily: FONT.mono, fontSize: 18, color: C.muted }}>
          Benchmarked on Backtrack Bomb (<span style={{ color: C.s }}>&quot;aaaaaaab&quot;</span> vs{' '}
          <span style={{ color: C.p }}>&quot;a*a*a*c&quot;</span>)
        </span>
      </div>

      {/* CLEAN FULL-WIDTH EVOLUTION TABLE */}
      <div
        style={{
          position: 'absolute',
          left: 68,
          right: 68,
          top: 124 + tableShiftY,
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        {/* Header Row */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '320px 185px 175px 380px 1fr',
            alignItems: 'center',
            padding: '0 22px 6px',
            fontFamily: FONT.mono,
            fontSize: 14,
            fontWeight: 700,
            color: C.muted,
            letterSpacing: '0.05em',
          }}
        >
          <span>APPROACH</span>
          <span>TIME</span>
          <span>AUX SPACE</span>
          <span>WORK ON BACKTRACK BOMB (LOG SCALE)</span>
          <span>WHY IT IMPROVES</span>
        </div>

        {METHODS.map((m) => {
          const r = easeOutCubic(prog(frame, m.revealAt, 38));
          const barW = (Math.log10(m.ops + 1) / Math.log10(825)) * 100 * r;
          const isOptimal = m.name.includes('1D');
          return (
            <div
              key={m.name}
              style={{
                display: 'grid',
                gridTemplateColumns: '320px 185px 175px 380px 1fr',
                alignItems: 'center',
                padding: '15px 22px',
                borderRadius: 16,
                background: isOptimal ? `${C.ok}12` : C.bgSoft,
                border: `1.5px solid ${isOptimal ? `${C.ok}66` : C.border}`,
                opacity: r,
                transform: `translateX(${lerp(-28, 0, r)}px)`,
              }}
            >
              <span style={{ fontSize: 21, fontWeight: 800, color: m.color }}>{m.name}</span>
              <KaTeX tex={m.timeTex} size={22} display={false} />
              <KaTeX tex={m.spaceTex} size={22} display={false} />

              <div style={{ display: 'flex', alignItems: 'center', gap: 14, paddingRight: 18 }}>
                <div style={{ flex: 1, height: 14, borderRadius: 99, background: C.surface, overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${barW}%`,
                      height: '100%',
                      borderRadius: 99,
                      background: m.color,
                    }}
                  />
                </div>
                <span
                  style={{
                    minWidth: 152,
                    fontFamily: FONT.mono,
                    fontSize: 15,
                    fontWeight: 700,
                    color: m.color,
                  }}
                >
                  {m.opsLabel}
                </span>
              </div>

              <span style={{ fontSize: 17.5, color: C.neutral, lineHeight: 1.4 }}>{m.whyGain}</span>
            </div>
          );
        })}
      </div>

      {/* BOTTOM 3 DECISION PATHWAYS (Beat 2) */}
      <div
        style={{
          position: 'absolute',
          left: 68,
          right: 68,
          top: 678,
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 28,
          opacity: choiceIn,
          transform: `translateY(${lerp(28, 0, choiceIn)}px)`,
        }}
      >
        {[
          {
            title: 'Interviews & Peak L1 Speed',
            pick: '1D Rolling DP',
            color: C.ok,
            body: 'Optimal Θ(n) memory (≤ 21 B), zero recursion stack, sequential cache scans — just clear stale FALSE cells.',
          },
          {
            title: 'Sparse Patterns & Clarity',
            pick: 'Top-Down byte[][] Memo',
            color: C.memo,
            body: 'Intuitive (j + 2) lookahead skips unreachable star columns automatically with 1-byte primitive cells.',
          },
          {
            title: 'Production Regex Engines',
            pick: 'Thompson NFA Automaton',
            color: C.star,
            body: 'Streams characters in parallel across k ≤ n atoms with instant early exit on dead states — immune to ReDoS.',
          },
        ].map((c) => (
          <div
            key={c.pick}
            style={{
              padding: '24px 26px',
              borderRadius: 18,
              background: `${c.color}0E`,
              border: `1.5px solid ${c.color}66`,
            }}
          >
            <div style={{ fontSize: 15, fontWeight: 700, color: C.muted, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              {c.title}
            </div>
            <div style={{ fontSize: 26, fontWeight: 800, color: c.color, marginTop: 6 }}>{c.pick}</div>
            <div style={{ fontSize: 17.5, color: C.neutral, lineHeight: 1.48, marginTop: 10 }}>{c.body}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
