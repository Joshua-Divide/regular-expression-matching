import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C, FONT, clamp01, easeInOutCubic, easeOutCubic, lerp, prog } from '../theme';
import { T } from '../semanticTex';
import { KaTeX, SemanticKey } from '../components/KaTeX';
import { QuadArrow, StraightArrow } from '../components/MotionArrows';

// High-Contrast Chalk-on-Slate Character Tile matching Warm Slate Atelier
const Tile: React.FC<{
  ch: string;
  idx?: number;
  accent: string;
  x: number;
  y: number;
  size?: number;
  opacity?: number;
  active?: boolean;
  dim?: boolean;
  dashed?: boolean;
}> = ({
  ch,
  idx,
  accent,
  x,
  y,
  size = 108,
  opacity = 1,
  active = false,
  dim = false,
  dashed = false,
}) => {
  if (opacity <= 0.01) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: x - size / 2,
        top: y - size / 2,
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.17),
        background: active ? C.surfaceHi : C.surface,
        border: `${active ? 3 : 2}px ${dashed ? 'dashed' : 'solid'} ${active ? accent : C.borderHi}`,
        boxShadow: active ? `0 0 26px ${accent}2E` : '0 8px 20px rgba(0, 0, 0, 0.35)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: dim ? opacity * 0.35 : opacity,
        overflow: 'hidden',
      }}
    >
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 5, background: accent, opacity: active ? 1 : 0.65 }} />
      {idx !== undefined && (
        <span
          style={{
            position: 'absolute',
            top: 8,
            left: 10,
            fontFamily: FONT.mono,
            fontSize: Math.max(13, Math.round(size * 0.13)),
            color: C.muted,
            fontWeight: 600,
          }}
        >
          {idx}
        </span>
      )}
      <span
        style={{
          fontFamily: FONT.mono,
          fontSize: size * 0.44,
          fontWeight: 700,
          color: dim ? C.muted : C.ivory,
          lineHeight: 1,
          marginTop: 4,
        }}
      >
        {ch}
      </span>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// NEW ACT 5: CONTRASTING PRINCIPLES — DOTS, ANCHORS & REDUNDANT STARS (1893f)
// Beats: 0 -> 8..646, 1 -> 656..1240, 2 -> 1250..1876
// ═════════════════════════════════════════════════════════════════════════════
export const Act05ContrastingPrinciples: React.FC = () => {
  const frame = useCurrentFrame();

  // Beat 0: 3-Column Contrasting Trio (xyz/... TRUE, xy/... FALSE, xy/.*. TRUE)
  const b0Out = 1 - easeInOutCubic(prog(frame, 616, 36));
  const c1 = easeOutCubic(prog(frame, 60, 42));
  const c2 = easeOutCubic(prog(frame, 200, 42));
  const c3 = easeOutCubic(prog(frame, 375, 42));

  // Beat 1: Anchoring vs Substring Illusion ("abcd"/"d*" FALSE vs "ab"/".*b" TRUE)
  const b1In = easeOutCubic(prog(frame, 656, 36));
  const b1Out = 1 - easeInOutCubic(prog(frame, 1212, 36));
  const b1Op = b1In * b1Out;
  const b1Kill = easeOutCubic(prog(frame, 760, 40));
  const b1RightIn = easeOutCubic(prog(frame, 955, 40));
  const b1Ok = easeOutCubic(prog(frame, 1030, 42));

  // Beat 2: Redundant Identical Stars ("aaa" vs "a*a*a*" -> 10 valid partitions!)
  const b2In = easeOutCubic(prog(frame, 1250, 38));
  const b2Splits = prog(frame, 1340, 180);

  const PARTITIONS = [
    '(3, 0, 0)', '(2, 1, 0)', '(2, 0, 1)', '(1, 2, 0)', '(1, 1, 1)',
    '(1, 0, 2)', '(0, 3, 0)', '(0, 2, 1)', '(0, 1, 2)', '(0, 0, 3)',
  ];

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {/* BEAT 0: 3-WAY CONTRAST — PLAIN DOT '.' vs FLEXIBLE DOT-STAR '.*' */}
      {b0Out > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: b0Out }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 46, textAlign: 'center', fontFamily: FONT.serif, fontSize: 52, fontWeight: 600, color: C.ivory }}>
            Principle 1 · Plain Dot &apos;.&apos; vs Flexible Dot-Star &apos;.*&apos;
          </div>

          {/* 3 clean equal columns across 1920px: centers at 340, 960, 1580 */}
          {/* COLUMN 1: "xyz" vs "..." -> TRUE */}
          <div style={{ opacity: c1 }}>
            <div style={{ position: 'absolute', left: 60, width: 560, top: 146, textAlign: 'center' }}>
              <KaTeX tex={`${T.s('\\text{"xyz"}')} \\sim ${T.p('...')} \\implies ${T.ok()}`} size={33} />
            </div>
            {['x', 'y', 'z'].map((ch, k) => (
              <React.Fragment key={`c1-${k}`}>
                <Tile ch={ch} idx={k} accent={C.s} x={190 + k * 150} y={350} size={102} active />
                <Tile ch="." accent={C.p} x={190 + k * 150} y={635} size={102} active />
              </React.Fragment>
            ))}
            <div style={{ position: 'absolute', left: 85, width: 510, top: 755, fontSize: 22, color: C.muted, textAlign: 'center', lineHeight: 1.45 }}>
              3 plain dots strictly demand <strong style={{ color: C.ivory }}>3 characters</strong> — exact 1-to-1 match.
            </div>
          </div>

          <div style={{ position: 'absolute', left: 650, top: 148, bottom: 72, width: 1, background: C.border, opacity: c2 }} />

          {/* COLUMN 2: "xy" vs "..." -> FALSE */}
          <div style={{ opacity: c2 }}>
            <div style={{ position: 'absolute', left: 680, width: 560, top: 146, textAlign: 'center' }}>
              <KaTeX tex={`${T.s('\\text{"xy"}')} \\not\\sim ${T.p('...')} \\implies ${T.bad()}`} size={33} />
            </div>
            <Tile ch="x" idx={0} accent={C.s} x={810} y={350} size={102} active />
            <Tile ch="y" idx={1} accent={C.s} x={960} y={350} size={102} active />
            <Tile ch="∅" accent={C.bad} x={1110} y={350} size={102} active dashed />

            <Tile ch="." accent={C.p} x={810} y={635} size={102} active />
            <Tile ch="." accent={C.p} x={960} y={635} size={102} active />
            <Tile ch="." accent={C.bad} x={1110} y={635} size={102} active />

            <div style={{ position: 'absolute', left: 705, width: 510, top: 755, fontSize: 22, color: C.muted, textAlign: 'center', lineHeight: 1.45 }}>
              A plain dot <strong style={{ color: C.bad }}>never skips</strong> — length 2 cannot satisfy 3 mandatory dots.
            </div>
          </div>

          <div style={{ position: 'absolute', left: 1270, top: 148, bottom: 72, width: 1, background: C.border, opacity: c3 }} />

          {/* COLUMN 3: "xy" vs ".*." -> TRUE */}
          <div style={{ opacity: c3 }}>
            <div style={{ position: 'absolute', left: 1300, width: 560, top: 146, textAlign: 'center' }}>
              <KaTeX tex={`${T.s('\\text{"xy"}')} \\sim ${T.p('.')}${T.star()}${T.p('.')} \\implies ${T.ok()}`} size={33} />
            </div>
            <Tile ch="x" idx={0} accent={C.s} x={1485} y={350} size={106} active />
            <Tile ch="y" idx={1} accent={C.s} x={1675} y={350} size={106} active />

            <Tile ch=".*" accent={C.star} x={1485} y={635} size={106} active />
            <Tile ch="." accent={C.ok} x={1675} y={635} size={106} active />

            <div style={{ position: 'absolute', left: 1325, width: 510, top: 755, fontSize: 22, color: C.muted, textAlign: 'center', lineHeight: 1.45 }}>
              <span style={{ fontFamily: FONT.mono, color: C.star }}>.*</span> flexes to 1 char (<strong style={{ color: C.ivory }}>&quot;x&quot;</strong>), while mandatory <span style={{ fontFamily: FONT.mono, color: C.ok }}>&apos;.&apos;</span> claims <strong style={{ color: C.ivory }}>&quot;y&quot;</strong>!
            </div>
          </div>

          {/* All Beat 0 Arrows */}
          <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
            {[0, 1, 2].map((k) => (
              <StraightArrow key={`a1-${k}`} p0={{ x: 190 + k * 150, y: 574 }} p1={{ x: 190 + k * 150, y: 410 }} progress={c1} color={C.ok} strokeWidth={4} headSize={14} />
            ))}
            <StraightArrow p0={{ x: 810, y: 574 }} p1={{ x: 810, y: 410 }} progress={c2} color={C.ok} strokeWidth={4} headSize={14} />
            <StraightArrow p0={{ x: 960, y: 574 }} p1={{ x: 960, y: 410 }} progress={c2} color={C.ok} strokeWidth={4} headSize={14} />
            <StraightArrow p0={{ x: 1110, y: 574 }} p1={{ x: 1110, y: 410 }} progress={c2} color={C.bad} strokeWidth={4.2} headSize={15} dashed label="missing!" labelOffset={{ x: 0, y: 0 }} labelFontSize={17} glow />

            <StraightArrow p0={{ x: 1485, y: 572 }} p1={{ x: 1485, y: 412 }} progress={c3} color={C.star} strokeWidth={4.2} headSize={15} label="1×" labelOffset={{ x: -56, y: 0 }} labelFontSize={18} />
            <StraightArrow p0={{ x: 1675, y: 572 }} p1={{ x: 1675, y: 412 }} progress={c3} color={C.ok} strokeWidth={4.2} headSize={15} label="req 1×" labelOffset={{ x: 76, y: 0 }} labelFontSize={18} glow />
          </svg>
        </div>
      )}

      {/* BEAT 1: ANCHORING VS SUBSTRING ILLUSION ("abcd"/"d*" FALSE vs "ab"/".*b" TRUE) */}
      {b1Op > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: b1Op }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 48, textAlign: 'center', fontFamily: FONT.serif, fontSize: 52, fontWeight: 600, color: C.ivory }}>
            Principle 2 · Full-String Anchoring vs Substring Illusion
          </div>

          {/* LEFT HALF: "abcd" vs "d*" -> FALSE */}
          <div style={{ position: 'absolute', left: 0, width: 940, top: 146, textAlign: 'center' }}>
            <KaTeX tex={`${T.s('\\text{"abcd"}')} \\;\\not\\sim\\; ${T.p('d')}${T.star()} \\implies ${T.bad()}`} size={38} />
          </div>

          {['a', 'b', 'c', 'd'].map((ch, idx) => (
            <Tile
              key={`ab-${idx}`}
              ch={ch}
              idx={idx}
              accent={idx === 0 ? C.bad : C.dim}
              x={210 + idx * 175}
              y={350}
              size={116}
              active={idx === 0}
              dim={idx > 0 && b1Kill > 0.5}
            />
          ))}

          <Tile ch="d*" accent={C.bad} x={210} y={665} size={122} active />

          <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
            <StraightArrow
              p0={{ x: 210, y: 594 }}
              p1={{ x: 210, y: 418 }}
              progress={b1Kill}
              color={C.bad}
              strokeWidth={4.6}
              headSize={16}
              dashed
              label="'a' ≠ 'd' → DEAD!"
              labelOffset={{ x: 156, y: 0 }}
              labelFontSize={20}
              glow
            />
          </svg>

          <div
            style={{
              position: 'absolute',
              left: 410,
              top: 560,
              width: 450,
              padding: '22px 26px',
              borderRadius: 18,
              background: C.surface,
              border: `1.5px solid ${C.bad}`,
              fontSize: 22,
              color: C.ivory,
              lineHeight: 1.48,
              opacity: b1Kill,
            }}
          >
            Trailing <span style={{ fontFamily: FONT.mono, color: C.s }}>&apos;d&apos;</span> cannot save it — anchoring starts at index 0. Thompson NFA exits in <strong style={{ color: C.bad }}>1 step</strong>!
          </div>

          <div style={{ position: 'absolute', left: 950, top: 148, bottom: 72, width: 1, background: C.border, opacity: b1RightIn }} />

          {/* RIGHT HALF: "ab" vs ".*b" -> TRUE */}
          <div style={{ position: 'absolute', inset: 0, opacity: b1RightIn }}>
            <div style={{ position: 'absolute', left: 970, width: 890, top: 146, textAlign: 'center' }}>
              <KaTeX tex={`${T.s('\\text{"ab"}')} \\;\\sim\\; ${T.p('.')}${T.star()}${T.p('b')} \\implies ${T.ok()}`} size={38} />
            </div>

            <Tile ch="a" idx={0} accent={C.s} x={1270} y={350} size={124} active={b1Ok > 0.4} />
            <Tile ch="b" idx={1} accent={C.ok} x={1560} y={350} size={124} active={b1Ok > 0.4} />

            <Tile ch=".*" accent={C.star} x={1270} y={665} size={124} active={b1Ok > 0.4} />
            <Tile ch="b" accent={C.ok} x={1560} y={665} size={124} active={b1Ok > 0.4} />

            <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
              <StraightArrow p0={{ x: 1270, y: 592 }} p1={{ x: 1270, y: 422 }} progress={b1Ok} color={C.star} strokeWidth={4.4} headSize={15} label='bridges "a"' labelOffset={{ x: -116, y: 0 }} labelFontSize={20} />
              <StraightArrow p0={{ x: 1560, y: 592 }} p1={{ x: 1560, y: 422 }} progress={b1Ok} color={C.ok} strokeWidth={4.4} headSize={15} label="anchor 'b' ✓" labelOffset={{ x: 122, y: 0 }} labelFontSize={20} glow />
            </svg>

            <div style={{ position: 'absolute', left: 1030, width: 780, top: 790, fontSize: 23, color: C.muted, textAlign: 'center', lineHeight: 1.5 }}>
              To match a suffix cleanly, lead with <span style={{ fontFamily: FONT.mono, color: C.star, fontWeight: 700 }}>.*</span> so index 0 is covered legally.
            </div>
          </div>
        </div>
      )}

      {/* BEAT 2: REDUNDANT IDENTICAL STARS ("aaa" vs "a*a*a*" -> 10 VALID PARTITIONS!) */}
      {b2In > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: b2In }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 46, textAlign: 'center', fontFamily: FONT.serif, fontSize: 52, fontWeight: 600, color: C.ivory }}>
            Principle 3 · Why Redundant Stars Create Combinatorial Traps
          </div>

          <div style={{ position: 'absolute', left: 0, right: 0, top: 132, textAlign: 'center' }}>
            <KaTeX
              tex={`${T.s()} = ${T.s('\\text{"aaa"}')}, \\qquad ${T.p()} = ${T.p('a')}${T.star()}${T.p('a')}${T.star()}${T.p('a')}${T.star()} \\;\\equiv\\; ${T.p('a')}${T.star()} \\implies ${T.ok()}`}
              size={40}
            />
          </div>

          {/* 3 input 'a's + 3 identical a* atoms */}
          {[0, 1, 2].map((k) => (
            <React.Fragment key={`rs-${k}`}>
              <Tile ch="a" idx={k} accent={C.s} x={300 + k * 170} y={325} size={112} active />
              <Tile ch="a*" accent={C.star} x={1280 + k * 170} y={325} size={112} active />
            </React.Fragment>
          ))}
          <div style={{ position: 'absolute', left: 790, width: 340, top: 300, textAlign: 'center', fontFamily: FONT.mono, fontSize: 24, fontWeight: 700, color: C.p }}>
            10 valid splits →
          </div>

          {/* 2x5 Grid of ALL 10 valid partitions of 3 'a's across 3 stars */}
          <div
            style={{
              position: 'absolute',
              left: 110,
              right: 110,
              top: 446,
              display: 'grid',
              gridTemplateColumns: 'repeat(5, 1fr)',
              gap: 20,
            }}
          >
            {PARTITIONS.map((pt, idx) => {
              const show = easeOutCubic(clamp01((b2Splits * 10 - idx) * 1.4));
              return (
                <div
                  key={pt}
                  style={{
                    padding: '22px 18px',
                    borderRadius: 16,
                    background: C.surface,
                    border: `2px solid ${show > 0.7 ? C.star : C.border}`,
                    textAlign: 'center',
                    fontFamily: FONT.mono,
                    fontSize: 25,
                    fontWeight: 700,
                    color: C.ivory,
                    opacity: show,
                    transform: `translateY(${lerp(18, 0, show)}px)`,
                  }}
                >
                  {pt}
                </div>
              );
            })}
          </div>

          {/* Bottom Insight Banner */}
          <div
            style={{
              position: 'absolute',
              left: 110,
              right: 110,
              top: 716,
              padding: '28px 42px',
              borderRadius: 22,
              background: C.surfaceHi,
              border: `1.5px solid ${C.borderHi}`,
              borderLeft: `6px solid ${C.bad}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 40,
            }}
          >
            <div style={{ fontSize: 24, color: C.ivory, lineHeight: 1.5, maxWidth: 1080 }}>
              Adjacent stars multiply ways to split the exact same prefix: <strong style={{ color: C.bad }}>fatal for unmemoized backtracking</strong> when the tail mismatches, yet <strong style={{ color: C.ok }}>effortless for DP &amp; NFA</strong> because identical states merge!
            </div>
            <KaTeX tex={`\\binom{${T.m()} + ${T.k()} - 1}{${T.k()} - 1} = 10`} size={34} display={false} />
          </div>
        </div>
      )}
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// NEW ACT 6: MONOTONIC ORDER, HAND TRACE & 2-RULE MENTAL MODEL (1964 frames)
// Beats: 0 -> 8..695, 1 -> 704..1274, 2 -> 1282..1947
// ═════════════════════════════════════════════════════════════════════════════
export const Act06MentalModel: React.FC = () => {
  const frame = useCurrentFrame();

  // Beat 0: Monotonic Order ("aba"/"a*b*" FALSE vs "abab"/"a*b*a*b*" TRUE)
  const b0Out = 1 - easeInOutCubic(prog(frame, 665, 36));
  const b0Left = easeOutCubic(prog(frame, 95, 44));
  const b0Rewind = easeOutCubic(prog(frame, 235, 48));
  const b0RightIn = easeOutCubic(prog(frame, 385, 40));
  const b0RightArr = easeOutCubic(prog(frame, 460, 44));

  // Beat 1: Guided Hand Trace ("acbb" vs "a.*b" -> TRUE)
  const b1In = easeOutCubic(prog(frame, 704, 36));
  const b1Out = 1 - easeInOutCubic(prog(frame, 1244, 36));
  const b1Op = b1In * b1Out;
  const ht1 = easeOutCubic(prog(frame, 785, 40)); // anchor 'a'
  const ht2 = easeOutCubic(prog(frame, 885, 46)); // .* spans "cb"
  const ht3 = easeOutCubic(prog(frame, 1005, 44)); // literal 'b' claims s[3]

  // Beat 2: Universal 2-Rule Mental Model Synthesis Card!
  const b2In = easeOutCubic(prog(frame, 1282, 38));
  const r1In = easeOutCubic(prog(frame, 1380, 42));
  const r2In = easeOutCubic(prog(frame, 1545, 42));
  const bridgeIn = easeOutCubic(prog(frame, 1730, 44));

  const rule1Tex = `${T.match()} \\;\\land\\; ${T.fn('solve')}(${T.i()} + 1,\\; ${T.j()} + 1)`;
  const rule2Tex = `${T.fn('solve')}(${T.i()},\\; ${T.j()} + 2) \\;\\lor\\; (${T.match()} \\land ${T.fn('solve')}(${T.i()} + 1,\\; ${T.j()}))`;

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {/* BEAT 0: MONOTONIC LEFT-TO-RIGHT ORDER (NO REWIND!) */}
      {b0Out > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: b0Out }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 48, textAlign: 'center', fontFamily: FONT.serif, fontSize: 52, fontWeight: 600, color: C.ivory }}>
            Principle 4 · Strictly Left-to-Right (No Rewinding!)
          </div>

          {/* LEFT HALF: "aba" vs "a*b*" -> FALSE */}
          <div style={{ position: 'absolute', left: 0, width: 930, top: 146, textAlign: 'center' }}>
            <KaTeX tex={`${T.s('\\text{"aba"}')} \\;\\not\\sim\\; ${T.p('a')}${T.star()}${T.p('b')}${T.star()} \\implies ${T.bad()}`} size={38} />
          </div>

          <Tile ch="a" idx={0} accent={C.s} x={245} y={350} size={118} active={b0Left > 0.4} />
          <Tile ch="b" idx={1} accent={C.s} x={470} y={350} size={118} active={b0Left > 0.4} />
          <Tile ch="a" idx={2} accent={C.bad} x={695} y={350} size={118} active={b0Rewind > 0.3} />

          <Tile ch="a*" accent={C.star} x={245} y={665} size={120} active />
          <Tile ch="b*" accent={C.star} x={470} y={665} size={120} active />

          <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
            <StraightArrow p0={{ x: 245, y: 594 }} p1={{ x: 245, y: 420 }} progress={b0Left} color={C.ok} strokeWidth={4.2} headSize={15} />
            <StraightArrow p0={{ x: 470, y: 594 }} p1={{ x: 470, y: 420 }} progress={b0Left} color={C.ok} strokeWidth={4.2} headSize={15} />
            {/* Forbidden backward rewind curve dipping cleanly BELOW b* without touching it! */}
            <QuadArrow
              p0={{ x: 695, y: 420 }}
              p1={{ x: 695, y: 835 }}
              p2={{ x: 245, y: 740 }}
              progress={b0Rewind}
              color={C.bad}
              strokeWidth={4.4}
              headSize={16}
              dashed
              label="FORBIDDEN REWIND ✕"
              labelOffset={{ x: 118, y: 26 }}
              labelFontSize={19}
              glow
            />
          </svg>

          <div style={{ position: 'absolute', left: 85, width: 780, top: 860, fontSize: 23, color: C.muted, textAlign: 'center' }}>
            Once <span style={{ fontFamily: FONT.mono, color: C.star }}>b*</span> begins, <span style={{ fontFamily: FONT.mono, color: C.star }}>a*</span> is behind you forever.
          </div>

          <div style={{ position: 'absolute', left: 945, top: 148, bottom: 72, width: 1, background: C.border, opacity: b0RightIn }} />

          {/* RIGHT HALF: "abab" vs "a*b*a*b*" -> TRUE */}
          <div style={{ position: 'absolute', inset: 0, opacity: b0RightIn }}>
            <div style={{ position: 'absolute', left: 965, width: 900, top: 146, textAlign: 'center' }}>
              <KaTeX tex={`${T.s('\\text{"abab"}')} \\;\\sim\\; ${T.p('a')}${T.star()}${T.p('b')}${T.star()}${T.p('a')}${T.star()}${T.p('b')}${T.star()} \\implies ${T.ok()}`} size={36} />
            </div>

            {['a', 'b', 'a', 'b'].map((ch, idx) => (
              <React.Fragment key={`alt-${idx}`}>
                <Tile ch={ch} idx={idx} accent={C.s} x={1115 + idx * 195} y={350} size={114} active={b0RightArr > 0.4} />
                <Tile ch={`${ch}*`} accent={C.star} x={1115 + idx * 195} y={665} size={114} active={b0RightArr > 0.4} />
              </React.Fragment>
            ))}

            <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
              {[0, 1, 2, 3].map((idx) => (
                <StraightArrow
                  key={`aa-${idx}`}
                  p0={{ x: 1115 + idx * 195, y: 598 }}
                  p1={{ x: 1115 + idx * 195, y: 418 }}
                  progress={b0RightArr}
                  color={C.ok}
                  strokeWidth={4.2}
                  headSize={15}
                  label="1×"
                  labelOffset={{ x: 0, y: 0 }}
                  labelFontSize={18}
                  glow
                />
              ))}
            </svg>

            <div style={{ position: 'absolute', left: 1020, width: 800, top: 826, fontSize: 23, color: C.muted, textAlign: 'center' }}>
              Alternating input requires fresh atoms in strictly left-to-right order!
            </div>
          </div>
        </div>
      )}

      {/* BEAT 1: GUIDED HAND TRACE ("acbb" vs "a.*b" -> TRUE) */}
      {b1Op > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: b1Op }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 48, textAlign: 'center', fontFamily: FONT.serif, fontSize: 54, fontWeight: 600, color: C.ivory }}>
            Guided Hand Trace · Combining All Four Principles
          </div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 132, textAlign: 'center' }}>
            <KaTeX tex={`${T.s()} = ${T.s('\\text{"acbb"}')}, \\qquad ${T.p()} = ${T.p('a')}${T.p('.')}${T.star()}${T.p('b')} \\implies ${T.ok()}`} size={42} />
          </div>

          {/* 4 Giant Tiles for "acbb" */}
          <Tile ch="a" idx={0} accent={C.ok} x={480} y={380} size={132} active={ht1 > 0.4} />
          <Tile ch="c" idx={1} accent={C.p} x={800} y={380} size={132} active={ht2 > 0.4} />
          <Tile ch="b" idx={2} accent={C.p} x={1120} y={380} size={132} active={ht2 > 0.4} />
          <Tile ch="b" idx={3} accent={C.ok} x={1440} y={380} size={132} active={ht3 > 0.4} />

          {/* Glowing gold capsule around mixed "cb" */}
          <div
            style={{
              position: 'absolute',
              left: 800 - 82,
              top: 298,
              width: lerp(164, 484, ht2),
              height: 164,
              borderRadius: 26,
              border: `3.5px solid ${C.p}`,
              background: `${C.p}0E`,
              opacity: ht2,
              pointerEvents: 'none',
            }}
          >
            <div style={{ position: 'absolute', top: -40, left: -40, right: -40, textAlign: 'center', fontFamily: FONT.mono, fontSize: 21, fontWeight: 700, color: C.p, whiteSpace: 'nowrap' }}>
              .* absorbs mixed &quot;cb&quot; (yields 2nd &apos;b&apos;)
            </div>
          </div>

          <Tile ch="a" accent={C.ok} x={480} y={680} size={128} active={ht1 > 0.4} />
          <Tile ch=".*" accent={C.star} x={960} y={680} size={128} active={ht2 > 0.4} />
          <Tile ch="b" accent={C.ok} x={1440} y={680} size={128} active={ht3 > 0.4} />

          <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
            <StraightArrow p0={{ x: 480, y: 605 }} p1={{ x: 480, y: 455 }} progress={ht1} color={C.ok} strokeWidth={4.4} headSize={16} label="1. anchor 'a'" labelOffset={{ x: -124, y: 0 }} labelFontSize={20} glow />
            <StraightArrow p0={{ x: 960, y: 605 }} p1={{ x: 960, y: 472 }} progress={ht2} color={C.p} strokeWidth={4.4} headSize={16} label='2. eats "cb"' labelOffset={{ x: 118, y: 0 }} labelFontSize={20} glow />
            <StraightArrow p0={{ x: 1440, y: 605 }} p1={{ x: 1440, y: 455 }} progress={ht3} color={C.ok} strokeWidth={4.4} headSize={16} label="3. tail 'b' ✓" labelOffset={{ x: 124, y: 0 }} labelFontSize={20} glow />
          </svg>

          <div style={{ position: 'absolute', left: 120, right: 120, top: 834, textAlign: 'center', fontSize: 27, color: C.ivory, opacity: ht3 }}>
            Independent dots span mixed <strong style={{ color: C.p }}>&quot;cb&quot;</strong> while still yielding the second <strong style={{ color: C.ok }}>&apos;b&apos;</strong> to the trailing literal!
          </div>
        </div>
      )}

      {/* BEAT 2: THE UNIVERSAL 2-RULE MENTAL MODEL SYNTHESIS SCREEN */}
      {b2In > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: b2In }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 52, textAlign: 'center', fontFamily: FONT.serif, fontSize: 58, fontWeight: 600, color: C.ivory }}>
            Everything Collapses Into Just Two Rules
          </div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 142 }}>
            <SemanticKey keys={['s', 'i', 'p', 'j', 'star', 'match']} size={23} />
          </div>

          {/* TWO HUGE EDITORIAL RULE CARDS */}
          <div
            style={{
              position: 'absolute',
              left: 96,
              right: 96,
              top: 235,
              display: 'grid',
              gridTemplateColumns: '1fr 1.18fr',
              gap: 40,
            }}
          >
            {/* RULE 1 */}
            <div
              style={{
                padding: '44px 44px',
                borderRadius: 24,
                background: C.surface,
                border: `2px solid ${C.borderHi}`,
                borderTop: `6px solid ${C.ok}`,
                opacity: r1In,
                transform: `translateY(${lerp(28, 0, r1In)}px)`,
                display: 'flex',
                flexDirection: 'column',
                gap: 28,
              }}
            >
              <div style={{ fontFamily: FONT.mono, fontSize: 20, fontWeight: 700, color: C.ok, letterSpacing: '0.06em' }}>
                RULE 1 · LITERAL OR PLAIN DOT
              </div>
              <div style={{ fontFamily: FONT.serif, fontSize: 34, fontWeight: 600, color: C.ivory }}>
                Match 1 char &amp; advance both pointers
              </div>
              <div style={{ padding: '26px 20px', borderRadius: 16, background: C.pillBg, textAlign: 'center' }}>
                <KaTeX tex={rule1Tex} size={31} />
              </div>
              <div style={{ fontSize: 22, color: C.muted, lineHeight: 1.5 }}>
                No choice and no branching — either the current characters agree (or{' '}
                <span style={{ fontFamily: FONT.mono, color: C.p }}>p</span>[
                <span style={{ fontFamily: FONT.mono, color: C.j }}>j</span>] = &apos;.&apos;) or this path stops.
              </div>
            </div>

            {/* RULE 2 */}
            <div
              style={{
                padding: '44px 44px',
                borderRadius: 24,
                background: C.surface,
                border: `2px solid ${C.borderHi}`,
                borderTop: `6px solid ${C.star}`,
                opacity: r2In,
                transform: `translateY(${lerp(28, 0, r2In)}px)`,
                display: 'flex',
                flexDirection: 'column',
                gap: 28,
              }}
            >
              <div style={{ fontFamily: FONT.mono, fontSize: 20, fontWeight: 700, color: C.star, letterSpacing: '0.06em' }}>
                RULE 2 · KLEENE STAR ATOM (x*)
              </div>
              <div style={{ fontFamily: FONT.serif, fontSize: 34, fontWeight: 600, color: C.ivory }}>
                Fork into 0× Skip OR 1+× Eat
              </div>
              <div style={{ padding: '26px 20px', borderRadius: 16, background: C.pillBg, textAlign: 'center' }}>
                <KaTeX tex={rule2Tex} size={28} />
              </div>
              <div style={{ fontSize: 22, color: C.muted, lineHeight: 1.5 }}>
                Either bypass the atom completely (<span style={{ fontFamily: FONT.mono, color: C.j }}>j</span> + 2), or consume 1 matching char (<span style={{ fontFamily: FONT.mono, color: C.i }}>i</span> + 1) and stay on the star!
              </div>
            </div>
          </div>

          {/* BOTTOM TRANSITION BRIDGE INTO THE 5 ALGORITHMS */}
          <div
            style={{
              position: 'absolute',
              left: 96,
              right: 96,
              top: 760,
              padding: '28px 44px',
              borderRadius: 20,
              background: C.surfaceHi,
              border: `1.5px solid ${C.dp}`,
              opacity: bridgeIn,
              transform: `translateY(${lerp(20, 0, bridgeIn)}px)`,
              textAlign: 'center',
              fontSize: 26,
              color: C.ivory,
              fontWeight: 500,
            }}
          >
            Every algorithm ahead — <strong style={{ color: C.bad }}>Recursion Tree</strong>,{' '}
            <strong style={{ color: C.memo }}>Memo DFS</strong>, <strong style={{ color: C.dp }}>2D DP</strong>,{' '}
            <strong style={{ color: C.ok }}>1D Rolling DP</strong>, and <strong style={{ color: C.star }}>Thompson NFA</strong> — simply evaluates these exact two rules faster!
          </div>
        </div>
      )}
    </div>
  );
};
