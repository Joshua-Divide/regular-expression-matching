import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C, FONT, easeInOutCubic, easeOutCubic, lerp, prog } from '../theme';
import { T } from '../semanticTex';
import { KaTeX } from '../components/KaTeX';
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
  size = 112,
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
        boxShadow: active ? `0 0 28px ${accent}2E` : '0 8px 22px rgba(0, 0, 0, 0.35)',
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
// NEW ACT 3: SUBTLE EXAMPLES & MULTI-STAR BRIDGES (1923 frames @ 30fps)
// Beats: 0 -> 8..529, 1 -> 538..1214, 2 -> 1223..1906
// ═════════════════════════════════════════════════════════════════════════════
export const Act03SubtleExamples: React.FC = () => {
  const frame = useCurrentFrame();

  // Beat 0: "aaca" vs "ab*a*c*a" -> TRUE (frames 0..538)
  const b0Out = 1 - easeInOutCubic(prog(frame, 502, 36));
  const a0_1 = easeOutCubic(prog(frame, 85, 36));  // a -> a
  const a0_skip = easeOutCubic(prog(frame, 155, 42)); // b* = 0x
  const a0_2 = easeOutCubic(prog(frame, 235, 36)); // a* -> a
  const a0_3 = easeOutCubic(prog(frame, 305, 36)); // c* -> c
  const a0_4 = easeOutCubic(prog(frame, 375, 36)); // a -> a

  // Beat 1: Full Zero-Yield ("aa" vs "a*aa") + Dot-Star Yield ("bbbba" vs ".*a*a") (538..1223)
  const b1In = easeOutCubic(prog(frame, 538, 36));
  const b1Out = 1 - easeInOutCubic(prog(frame, 1188, 36));
  const b1Op = b1In * b1Out;
  const b1SkipL = easeOutCubic(prog(frame, 630, 42));
  const b1MatchL = easeOutCubic(prog(frame, 705, 40));
  const b1RightIn = easeOutCubic(prog(frame, 825, 38));
  const b1DotSpan = easeOutCubic(prog(frame, 900, 44));
  const b1SkipR = easeOutCubic(prog(frame, 975, 42));
  const b1MatchR = easeOutCubic(prog(frame, 1045, 40));

  // Beat 2: Double Dot-Star Bridge ("abcde" vs "a.*c.*e") + Dual Valid Paths ("abbc" vs "a.*b*c") (1223..1923)
  const b2In = easeOutCubic(prog(frame, 1223, 38));
  const b2Bridge = easeOutCubic(prog(frame, 1300, 50));
  const b2RightIn = easeOutCubic(prog(frame, 1500, 40));
  const b2Path1 = easeOutCubic(prog(frame, 1575, 44));
  const b2Path2 = easeOutCubic(prog(frame, 1665, 44));

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {/* BEAT 0: INTERLEAVED STAR PUZZLE ("aaca" vs "ab*a*c*a" -> TRUE) */}
      {b0Out > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: b0Out }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 52, textAlign: 'center', fontFamily: FONT.serif, fontSize: 54, fontWeight: 600, color: C.ivory }}>
            Subtle Example 1 · Interleaved Star Puzzle
          </div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 132, textAlign: 'center' }}>
            <KaTeX
              tex={`${T.s()} = ${T.s('\\text{"aaca"}')}, \\qquad ${T.p()} = ${T.p('a')}${T.p('b')}${T.star()}${T.p('a')}${T.star()}${T.p('c')}${T.star()}${T.p('a')}`}
              size={40}
            />
          </div>

          {/* String s = "aaca" */}
          <Tile ch="a" idx={0} accent={C.s} x={450} y={340} size={124} active={a0_1 > 0.5} />
          <Tile ch="a" idx={1} accent={C.s} x={850} y={340} size={124} active={a0_2 > 0.5} />
          <Tile ch="c" idx={2} accent={C.s} x={1150} y={340} size={124} active={a0_3 > 0.5} />
          <Tile ch="a" idx={3} accent={C.s} x={1470} y={340} size={124} active={a0_4 > 0.5} />

          {/* Pattern atoms: [a] [b*] [a*] [c*] [a] */}
          <Tile ch="a" accent={C.p} x={450} y={665} size={122} active={a0_1 > 0.5} />
          <Tile ch="b*" accent={C.star} x={685} y={665} size={122} dim={a0_skip > 0.5} />
          <Tile ch="a*" accent={C.star} x={920} y={665} size={122} active={a0_2 > 0.5} />
          <Tile ch="c*" accent={C.star} x={1155} y={665} size={122} active={a0_3 > 0.5} />
          <Tile ch="a" accent={C.p} x={1470} y={665} size={122} active={a0_4 > 0.5} />

          <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
            <StraightArrow p0={{ x: 450, y: 594 }} p1={{ x: 450, y: 412 }} progress={a0_1} color={C.ok} strokeWidth={4.2} headSize={15} label="1×" labelOffset={{ x: -64, y: 0 }} glow />
            <QuadArrow
              p0={{ x: 520, y: 730 }}
              p1={{ x: 685, y: 805 }}
              p2={{ x: 850, y: 730 }}
              progress={a0_skip}
              color={C.star}
              strokeWidth={4.0}
              headSize={15}
              dashed
              label="b* = 0× skip"
              labelOffset={{ x: 0, y: 32 }}
              labelFontSize={19}
            />
            <StraightArrow p0={{ x: 912, y: 594 }} p1={{ x: 862, y: 412 }} progress={a0_2} color={C.p} strokeWidth={4.2} headSize={15} label="1×" labelOffset={{ x: -64, y: 0 }} glow />
            <StraightArrow p0={{ x: 1154, y: 594 }} p1={{ x: 1151, y: 412 }} progress={a0_3} color={C.p} strokeWidth={4.2} headSize={15} label="1×" labelOffset={{ x: 64, y: 0 }} glow />
            <StraightArrow p0={{ x: 1470, y: 594 }} p1={{ x: 1470, y: 412 }} progress={a0_4} color={C.ok} strokeWidth={4.2} headSize={15} label="anchor ✓" labelOffset={{ x: 96, y: 0 }} glow />
          </svg>

          <div style={{ position: 'absolute', left: 0, right: 0, top: 856, textAlign: 'center', opacity: a0_4 }}>
            <KaTeX
              tex={`${T.p('b')}${T.star()} = \\varepsilon,\\quad ${T.p('a')}${T.star()} = ${T.s('\\text{"a"}')},\\quad ${T.p('c')}${T.star()} = ${T.s('\\text{"c"}')} \\implies ${T.ok()}`}
              size={36}
            />
          </div>
        </div>
      )}

      {/* BEAT 1: FULL ZERO-COPY YIELD ("aa" vs "a*aa") + DOT-STAR YIELD ("bbbba" vs ".*a*a") */}
      {b1Op > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: b1Op }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 50, textAlign: 'center', fontFamily: FONT.serif, fontSize: 52, fontWeight: 600, color: C.ivory }}>
            Extreme Yield-Back — Stars Surrendering Everything
          </div>

          {/* LEFT HALF: "aa" vs "a*aa" */}
          <div style={{ position: 'absolute', left: 0, width: 930, top: 148, textAlign: 'center' }}>
            <KaTeX tex={`${T.s('\\text{"aa"}')} \\;\\sim\\; ${T.p('a')}${T.star()}${T.p('aa')} \\implies ${T.ok()}`} size={36} />
          </div>

          <Tile ch="a" idx={0} accent={C.s} x={470} y={345} size={116} active={b1MatchL > 0.5} />
          <Tile ch="a" idx={1} accent={C.s} x={680} y={345} size={116} active={b1MatchL > 0.5} />

          <Tile ch="a*" accent={C.star} x={240} y={640} size={114} dim={b1SkipL > 0.5} />
          <Tile ch="a" accent={C.p} x={470} y={640} size={114} active={b1MatchL > 0.5} />
          <Tile ch="a" accent={C.p} x={680} y={640} size={114} active={b1MatchL > 0.5} />

          <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
            <QuadArrow
              p0={{ x: 244, y: 708 }}
              p1={{ x: 356, y: 790 }}
              p2={{ x: 462, y: 708 }}
              progress={b1SkipL}
              color={C.star}
              strokeWidth={3.8}
              headSize={14}
              dashed
              label="a* yields ALL (0×)"
              labelOffset={{ x: 0, y: 34 }}
              labelFontSize={18}
            />
            <StraightArrow p0={{ x: 470, y: 572 }} p1={{ x: 470, y: 414 }} progress={b1MatchL} color={C.ok} strokeWidth={4.2} headSize={15} glow />
            <StraightArrow p0={{ x: 680, y: 572 }} p1={{ x: 680, y: 414 }} progress={b1MatchL} color={C.ok} strokeWidth={4.2} headSize={15} glow />
          </svg>

          <div style={{ position: 'absolute', left: 95, width: 760, top: 825, fontSize: 23, color: C.muted, textAlign: 'center', lineHeight: 1.45 }}>
            Even though <span style={{ fontFamily: FONT.mono, color: C.star }}>a*</span> matches both &apos;a&apos;s, taking <strong style={{ color: C.ivory }}>0 copies</strong> is the ONLY way both trailing literals survive.
          </div>

          <div style={{ position: 'absolute', left: 945, top: 150, bottom: 70, width: 1, background: C.border, opacity: b1RightIn }} />

          {/* RIGHT HALF: "bbbba" vs ".*a*a" */}
          <div style={{ position: 'absolute', inset: 0, opacity: b1RightIn }}>
            <div style={{ position: 'absolute', left: 960, width: 960, top: 148, textAlign: 'center' }}>
              <KaTeX tex={`${T.s('\\text{"bbbba"}')} \\;\\sim\\; ${T.p('.')}${T.star()}${T.p('a')}${T.star()}${T.p('a')} \\implies ${T.ok()}`} size={36} />
            </div>

            {['b', 'b', 'b', 'b', 'a'].map((ch, idx) => (
              <Tile
                key={`bb-${idx}`}
                ch={ch}
                idx={idx}
                accent={idx === 4 ? (b1MatchR > 0.4 ? C.ok : C.s) : C.s}
                x={1085 + idx * 144}
                y={345}
                size={108}
                active={idx < 4 ? b1DotSpan > 0.4 : b1MatchR > 0.4}
              />
            ))}

            {/* Dot-star span frame over bbbb */}
            <div
              style={{
                position: 'absolute',
                left: 1085 - 64,
                top: 274,
                width: lerp(128, 560, b1DotSpan),
                height: 142,
                borderRadius: 22,
                border: `3px solid ${C.p}`,
                background: `${C.p}0E`,
                opacity: b1DotSpan,
                pointerEvents: 'none',
              }}
            />

            <Tile ch=".*" accent={C.p} x={1265} y={640} size={114} active={b1DotSpan > 0.4} />
            <Tile ch="a*" accent={C.star} x={1465} y={640} size={114} dim={b1SkipR > 0.5} />
            <Tile ch="a" accent={C.ok} x={1661} y={640} size={114} active={b1MatchR > 0.4} />

            <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
              <StraightArrow
                p0={{ x: 1265, y: 572 }}
                p1={{ x: 1265, y: 426 }}
                progress={b1DotSpan}
                color={C.p}
                strokeWidth={4.2}
                headSize={15}
                label='eats "bbbb"'
                labelOffset={{ x: -112, y: 0 }}
                labelFontSize={19}
              />
              <QuadArrow
                p0={{ x: 1468, y: 708 }}
                p1={{ x: 1564, y: 790 }}
                p2={{ x: 1656, y: 708 }}
                progress={b1SkipR}
                color={C.star}
                strokeWidth={3.8}
                headSize={14}
                dashed
                label="a* = 0×"
                labelOffset={{ x: 0, y: 34 }}
                labelFontSize={18}
              />
              <StraightArrow
                p0={{ x: 1661, y: 572 }}
                p1={{ x: 1661, y: 412 }}
                progress={b1MatchR}
                color={C.ok}
                strokeWidth={4.2}
                headSize={15}
                label="match ✓"
                labelOffset={{ x: 96, y: 0 }}
                labelFontSize={19}
                glow
              />
            </svg>

            <div style={{ position: 'absolute', left: 1020, width: 820, top: 825, fontSize: 23, color: C.muted, textAlign: 'center', lineHeight: 1.45 }}>
              <span style={{ fontFamily: FONT.mono, color: C.p }}>.*</span> absorbs &quot;bbbb&quot;,{' '}
              <span style={{ fontFamily: FONT.mono, color: C.star }}>a*</span> drops to 0×, and literal{' '}
              <span style={{ fontFamily: FONT.mono, color: C.ok }}>&apos;a&apos;</span> claims the last char.
            </div>
          </div>
        </div>
      )}

      {/* BEAT 2: DOUBLE DOT-STAR BRIDGE ("abcde" vs "a.*c.*e") + DUAL VALID DERIVATIONS ("abbc" vs "a.*b*c") */}
      {b2In > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: b2In }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 50, textAlign: 'center', fontFamily: FONT.serif, fontSize: 52, fontWeight: 600, color: C.ivory }}>
            Wildcard Bridges &amp; Overlapping Valid Derivations
          </div>

          {/* LEFT HALF: Double Dot-Star Bridge */}
          <div style={{ position: 'absolute', left: 72, width: 830, top: 152, textAlign: 'center' }}>
            <KaTeX tex={`${T.s('\\text{"abcde"}')} \\;\\sim\\; ${T.p('a')}${T.p('.')}${T.star()}${T.p('c')}${T.p('.')}${T.star()}${T.p('e')} \\implies ${T.ok()}`} size={34} />
          </div>

          {['a', 'b', 'c', 'd', 'e'].map((ch, idx) => (
            <Tile
              key={`br-${idx}`}
              ch={ch}
              idx={idx}
              accent={idx === 2 ? C.ok : idx === 0 || idx === 4 ? C.s : C.p}
              x={190 + idx * 148}
              y={355}
              size={108}
              active={b2Bridge > 0.4}
            />
          ))}

          {[
            { ch: 'a', acc: C.p },
            { ch: '.*', acc: C.star },
            { ch: 'c', acc: C.ok },
            { ch: '.*', acc: C.star },
            { ch: 'e', acc: C.p },
          ].map((tk, idx) => (
            <Tile
              key={`bt-${idx}`}
              ch={tk.ch}
              accent={tk.acc}
              x={190 + idx * 148}
              y={655}
              size={108}
              active={b2Bridge > 0.4}
            />
          ))}

          <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
            {[0, 1, 2, 3, 4].map((idx) => (
              <StraightArrow
                key={`ba-${idx}`}
                p0={{ x: 190 + idx * 148, y: 590 }}
                p1={{ x: 190 + idx * 148, y: 420 }}
                progress={b2Bridge}
                color={idx === 2 ? C.ok : idx === 1 || idx === 3 ? C.star : C.s}
                strokeWidth={idx === 2 ? 4.8 : 3.6}
                headSize={14}
                label={idx === 2 ? 'bridge' : undefined}
                labelOffset={{ x: 0, y: 0 }}
                labelFontSize={17}
                glow={idx === 2}
              />
            ))}
          </svg>

          <div style={{ position: 'absolute', left: 95, width: 780, top: 790, fontSize: 23, color: C.muted, textAlign: 'center', lineHeight: 1.5 }}>
            Interior anchor <span style={{ fontFamily: FONT.mono, color: C.ok, fontWeight: 700 }}>&apos;c&apos;</span> pins two separate{' '}
            <span style={{ fontFamily: FONT.mono, color: C.star }}>.*</span> wildcards cleanly in place.
          </div>

          <div style={{ position: 'absolute', left: 945, top: 150, bottom: 70, width: 1, background: C.border, opacity: b2RightIn }} />

          {/* RIGHT HALF: Dual Valid Paths ("abbc" vs "a.*b*c") */}
          <div style={{ position: 'absolute', inset: 0, opacity: b2RightIn }}>
            <div style={{ position: 'absolute', left: 970, width: 880, top: 152, textAlign: 'center' }}>
              <KaTeX tex={`${T.s('\\text{"abbc"}')} \\;\\sim\\; ${T.p('a')}${T.p('.')}${T.star()}${T.p('b')}${T.star()}${T.p('c')} \\implies ${T.ok()}`} size={34} />
            </div>

            {/* Path 1 Card */}
            <div
              style={{
                position: 'absolute',
                left: 1015,
                right: 76,
                top: 270,
                padding: '30px 36px',
                borderRadius: 22,
                background: C.surface,
                border: `2px solid ${C.borderHi}`,
                borderLeft: `6px solid ${C.ok}`,
                opacity: b2Path1,
                transform: `translateX(${lerp(28, 0, b2Path1)}px)`,
              }}
            >
              <div style={{ fontFamily: FONT.mono, fontSize: 19, fontWeight: 700, color: C.ok, marginBottom: 14 }}>
                VALID DERIVATION 1
              </div>
              <KaTeX
                tex={`${T.p('a')} \\to ${T.s('\\text{"a"}')},\\quad ${T.p('.')}${T.star()} \\to ${T.s('\\text{"bb"}')},\\quad ${T.p('b')}${T.star()} \\to \\varepsilon,\\quad ${T.p('c')} \\to ${T.s('\\text{"c"}')}`}
                size={27}
              />
            </div>

            {/* Path 2 Card */}
            <div
              style={{
                position: 'absolute',
                left: 1015,
                right: 76,
                top: 470,
                padding: '30px 36px',
                borderRadius: 22,
                background: C.surface,
                border: `2px solid ${C.borderHi}`,
                borderLeft: `6px solid ${C.dp}`,
                opacity: b2Path2,
                transform: `translateX(${lerp(28, 0, b2Path2)}px)`,
              }}
            >
              <div style={{ fontFamily: FONT.mono, fontSize: 19, fontWeight: 700, color: C.dp, marginBottom: 14 }}>
                VALID DERIVATION 2
              </div>
              <KaTeX
                tex={`${T.p('a')} \\to ${T.s('\\text{"a"}')},\\quad ${T.p('.')}${T.star()} \\to ${T.s('\\text{"b"}')},\\quad ${T.p('b')}${T.star()} \\to ${T.s('\\text{"b"}')},\\quad ${T.p('c')} \\to ${T.s('\\text{"c"}')}`}
                size={27}
              />
            </div>

            <div
              style={{
                position: 'absolute',
                left: 1015,
                right: 76,
                top: 690,
                padding: '26px 34px',
                borderRadius: 20,
                background: C.surfaceHi,
                border: `1.5px solid ${C.borderHi}`,
                fontSize: 23,
                color: C.ivory,
                lineHeight: 1.52,
                opacity: b2Path2,
              }}
            >
              Multiple paths land on the exact same <span style={{ fontFamily: FONT.mono, color: C.dp }}>dp</span>[
              <span style={{ fontFamily: FONT.mono, color: C.i }}>i</span>][
              <span style={{ fontFamily: FONT.mono, color: C.j }}>j</span>] state — DP &amp; NFA merge them automatically in{' '}
              <strong style={{ color: C.ok }}>O(1)</strong>.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// NEW ACT 4: TRICKY EDGE CASES & SUBMISSION TRAPS (1875 frames @ 30fps)
// Beats: 0 -> 8..532, 1 -> 542..1157, 2 -> 1166..1858
// ═════════════════════════════════════════════════════════════════════════════
export const Act04TrickyEdgeCases: React.FC = () => {
  const frame = useCurrentFrame();

  // Beat 0: Chained Post-EOF Trailing Stars ("a" vs "ab*c*" -> TRUE)
  const b0Out = 1 - easeInOutCubic(prog(frame, 505, 36));
  const eofMatch = easeOutCubic(prog(frame, 85, 38));
  const eofSkip1 = easeOutCubic(prog(frame, 200, 44));
  const eofSkip2 = easeOutCubic(prog(frame, 305, 44));

  // Beat 1: Dot-Star Suffix Trap ("ab" vs ".*c" -> FALSE) + Min-Length Dots ("a" vs ".*..a*" -> FALSE)
  const b1In = easeOutCubic(prog(frame, 542, 36));
  const b1Out = 1 - easeInOutCubic(prog(frame, 1130, 36));
  const b1Op = b1In * b1Out;
  const sufSpan = easeOutCubic(prog(frame, 610, 42));
  const sufKill = easeOutCubic(prog(frame, 690, 40));
  const minIn = easeOutCubic(prog(frame, 800, 40));
  const minSum = easeOutCubic(prog(frame, 905, 44));

  // Beat 2: Mississippi Flip ("mis*is*p*." FALSE -> "mis*is*ip*." TRUE)
  const b2In = easeOutCubic(prog(frame, 1166, 38));
  const missFail = easeOutCubic(prog(frame, 1245, 42));
  const missFlip = easeInOutCubic(prog(frame, 1485, 55));

  const MISS_CHARS = 'mississippi'.split('');

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {/* BEAT 0: CHAINED POST-EOF TRAILING STARS ("a" vs "ab*c*" -> TRUE) */}
      {b0Out > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: b0Out }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 52, textAlign: 'center', fontFamily: FONT.serif, fontSize: 54, fontWeight: 600, color: C.ivory }}>
            Edge Case 1 · Chained Post-EOF Trailing Stars
          </div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 132, textAlign: 'center' }}>
            <KaTeX
              tex={`${T.s()} = ${T.s('\\text{"a"}')}, \\qquad ${T.p()} = ${T.p('a')}${T.p('b')}${T.star()}${T.p('c')}${T.star()} \\implies ${T.ok()}`}
              size={42}
            />
          </div>

          {/* Vertical END OF STRING Wall */}
          <div
            style={{
              position: 'absolute',
              left: 725,
              top: 245,
              height: 495,
              borderLeft: `3px dashed ${C.bad}`,
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: 14,
                top: 0,
                fontFamily: FONT.mono,
                fontSize: 19,
                fontWeight: 700,
                color: C.bad,
                whiteSpace: 'nowrap',
              }}
            >
              END OF STRING s (i = m)
            </div>
          </div>

          <Tile ch="a" idx={0} accent={C.s} x={520} y={350} size={132} active={eofMatch > 0.5} />
          <Tile ch="ε" accent={C.dim} x={980} y={350} size={116} dim dashed />
          <Tile ch="ε" accent={C.dim} x={1320} y={350} size={116} dim dashed />

          <Tile ch="a" accent={C.p} x={520} y={665} size={130} active={eofMatch > 0.5} />
          <Tile ch="b*" accent={C.star} x={980} y={665} size={130} dim={eofSkip1 > 0.5} />
          <Tile ch="c*" accent={C.star} x={1320} y={665} size={130} dim={eofSkip2 > 0.5} />

          <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
            <StraightArrow
              p0={{ x: 520, y: 588 }}
              p1={{ x: 520, y: 426 }}
              progress={eofMatch}
              color={C.ok}
              strokeWidth={4.4}
              headSize={16}
              label="match 'a'"
              labelOffset={{ x: -116, y: 0 }}
              labelFontSize={20}
              glow
            />
            <QuadArrow
              p0={{ x: 594, y: 734 }}
              p1={{ x: 785, y: 816 }}
              p2={{ x: 970, y: 736 }}
              progress={eofSkip1}
              color={C.star}
              strokeWidth={4.2}
              headSize={15}
              dashed
              label="b* = 0× past EOF"
              labelOffset={{ x: 0, y: 32 }}
              labelFontSize={19}
              glow
            />
            <QuadArrow
              p0={{ x: 990, y: 734 }}
              p1={{ x: 1155, y: 816 }}
              p2={{ x: 1316, y: 736 }}
              progress={eofSkip2}
              color={C.ok}
              strokeWidth={4.2}
              headSize={15}
              dashed
              label="c* = 0× → TRUE!"
              labelOffset={{ x: 0, y: 32 }}
              labelFontSize={19}
              glow
            />
          </svg>

          <div style={{ position: 'absolute', left: 120, right: 120, top: 862, textAlign: 'center', fontSize: 27, color: C.muted, opacity: eofSkip2 }}>
            Never stop when <span style={{ fontFamily: FONT.mono, color: C.i }}>i</span> ={' '}
            <span style={{ fontFamily: FONT.mono, color: C.s }}>m</span> — remaining{' '}
            <span style={{ fontFamily: FONT.mono, color: C.star }}>x*</span> suffix pairs can still collapse to empty!
          </div>
        </div>
      )}

      {/* BEAT 1: DOT-STAR SUFFIX TRAP ("ab" vs ".*c") + MIN-LENGTH MANDATORY DOTS ("a" vs ".*..a*") */}
      {b1Op > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: b1Op }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 50, textAlign: 'center', fontFamily: FONT.serif, fontSize: 52, fontWeight: 600, color: C.ivory }}>
            Mandatory Anchors &amp; Minimum-Length Traps
          </div>

          {/* LEFT HALF: "ab" vs ".*c" -> FALSE */}
          <div style={{ position: 'absolute', left: 0, width: 930, top: 148, textAlign: 'center' }}>
            <KaTeX tex={`${T.s('\\text{"ab"}')} \\;\\not\\sim\\; ${T.p('.')}${T.star()}${T.p('c')} \\implies ${T.bad()}`} size={38} />
          </div>

          <Tile ch="a" idx={0} accent={C.s} x={280} y={355} size={122} active={sufSpan > 0.4} />
          <Tile ch="b" idx={1} accent={C.s} x={470} y={355} size={122} active={sufSpan > 0.4} />
          <Tile ch="∅" accent={C.bad} x={700} y={355} size={122} active dashed opacity={sufKill} />

          <div
            style={{
              position: 'absolute',
              left: 280 - 74,
              top: 280,
              width: lerp(148, 338, sufSpan),
              height: 150,
              borderRadius: 24,
              border: `3px solid ${C.p}`,
              background: `${C.p}0E`,
              opacity: sufSpan,
              pointerEvents: 'none',
            }}
          />

          <Tile ch=".*" accent={C.p} x={375} y={660} size={122} active={sufSpan > 0.4} />
          <Tile ch="c" accent={C.bad} x={700} y={660} size={122} active={sufKill > 0.4} />

          <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
            <StraightArrow p0={{ x: 375, y: 588 }} p1={{ x: 375, y: 440 }} progress={sufSpan} color={C.p} strokeWidth={4.2} headSize={15} label='swallows "ab"' labelOffset={{ x: -116, y: 0 }} labelFontSize={19} />
            <StraightArrow p0={{ x: 700, y: 588 }} p1={{ x: 700, y: 428 }} progress={sufKill} color={C.bad} strokeWidth={4.4} headSize={16} dashed label="no 'c'!" labelOffset={{ x: 96, y: 0 }} labelFontSize={20} glow />
          </svg>

          <div style={{ position: 'absolute', left: 85, width: 790, top: 808, fontSize: 24, color: C.muted, textAlign: 'center', lineHeight: 1.48 }}>
            <span style={{ fontFamily: FONT.mono, color: C.p }}>.*</span> absorbs any prefix, but it can <strong style={{ color: C.ivory }}>never erase</strong> a mandatory trailing literal.
          </div>

          <div style={{ position: 'absolute', left: 945, top: 150, bottom: 70, width: 1, background: C.border, opacity: minIn }} />

          {/* RIGHT HALF: "a" vs ".*..a*" -> FALSE */}
          <div style={{ position: 'absolute', inset: 0, opacity: minIn }}>
            <div style={{ position: 'absolute', left: 970, width: 890, top: 148, textAlign: 'center' }}>
              <KaTeX tex={`${T.s('\\text{"a"}')} \\;\\not\\sim\\; ${T.p('.')}${T.star()}${T.p('..')}${T.p('a')}${T.star()} \\implies ${T.bad()}`} size={38} />
            </div>

            {[
              { ch: '.*', min: 'min 0', acc: C.star, req: false },
              { ch: '.', min: 'min 1', acc: C.bad, req: true },
              { ch: '.', min: 'min 1', acc: C.bad, req: true },
              { ch: 'a*', min: 'min 0', acc: C.star, req: false },
            ].map((tk, idx) => (
              <React.Fragment key={`ml-${idx}`}>
                <Tile ch={tk.ch} accent={tk.acc} x={1135 + idx * 192} y={390} size={126} active={tk.req} dim={!tk.req} />
                <div
                  style={{
                    position: 'absolute',
                    left: 1135 + idx * 192 - 70,
                    top: 472,
                    width: 140,
                    textAlign: 'center',
                    fontFamily: FONT.mono,
                    fontSize: 22,
                    fontWeight: 700,
                    color: tk.req ? C.bad : C.muted,
                  }}
                >
                  {tk.min}
                </div>
              </React.Fragment>
            ))}

            <div
              style={{
                position: 'absolute',
                left: 1020,
                right: 76,
                top: 590,
                padding: '34px 36px',
                borderRadius: 22,
                background: C.surface,
                border: `2px solid ${C.bad}`,
                opacity: minSum,
                transform: `translateY(${lerp(20, 0, minSum)}px)`,
                textAlign: 'center',
              }}
            >
              <KaTeX
                tex={`\\text{minLen}(${T.p()}) = 2 \\;>\\; |${T.s()}| = 1 \\implies ${T.bad()}`}
                size={31}
              />
              <div style={{ fontSize: 22, color: C.muted, marginTop: 18 }}>
                Every unstarred <span style={{ fontFamily: FONT.mono, color: C.bad, fontWeight: 700 }}>&apos;.&apos;</span> strictly consumes 1 distinct character — stars cannot rescue a too-short string.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* BEAT 2: MISSISSIPPI FLIP ("mis*is*p*." FALSE <-> "mis*is*ip*." TRUE) */}
      {b2In > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: b2In }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 46, textAlign: 'center', fontFamily: FONT.serif, fontSize: 52, fontWeight: 600, color: C.ivory }}>
            The Legendary Mississippi Trap · One Character Flips Everything
          </div>

          {/* All 11 tiles of "mississippi" cleanly across full width (x = 240..1680, 144px pitch!) */}
          {MISS_CHARS.map((ch, idx) => {
            const isCrucialI = idx === 7;
            const isDeadSuffix = idx >= 7 && missFlip < 0.5 && missFail > 0.4;
            const acc = isCrucialI
              ? missFlip >= 0.5
                ? C.ok
                : C.bad
              : isDeadSuffix
              ? C.bad
              : missFlip >= 0.5
              ? C.ok
              : C.s;
            return (
              <Tile
                key={`ms-${idx}`}
                ch={ch}
                idx={idx}
                accent={acc}
                x={240 + idx * 144}
                y={275}
                size={114}
                active={isCrucialI || missFlip >= 0.5 || isDeadSuffix}
              />
            );
          })}

          {/* Spotlight callout above index 7 ('i') */}
          <div
            style={{
              position: 'absolute',
              left: 240 + 7 * 144 - 160,
              top: 148,
              width: 320,
              textAlign: 'center',
              fontFamily: FONT.mono,
              fontSize: 21,
              fontWeight: 700,
              color: missFlip >= 0.5 ? C.ok : C.bad,
            }}
          >
            {missFlip >= 0.5 ? '▼ literal \'i\' RESTORED!' : '▼ MISSING literal \'i\'!'}
          </div>

          {/* TWO BIG COMPARISON LANES FILLING y = 415..915 CLEANLY */}
          {/* Lane 1: FALSE pattern */}
          <div
            style={{
              position: 'absolute',
              left: 96,
              right: 96,
              top: 410,
              padding: '30px 42px',
              borderRadius: 22,
              background: missFlip < 0.5 ? C.surfaceHi : C.surface,
              border: `2.5px solid ${missFlip < 0.5 ? C.bad : C.border}`,
              borderLeft: `7px solid ${C.bad}`,
              opacity: missFlip < 0.5 ? 1 : 0.42,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{ fontFamily: FONT.mono, fontSize: 20, fontWeight: 700, color: C.bad, marginBottom: 12 }}>
                WITHOUT LITERAL &apos;i&apos; BEFORE p*.
              </div>
              <KaTeX
                tex={`${T.p()} = \\text{"}${T.p('mis')}${T.star()}${T.p('is')}${T.star()}${T.p('p')}${T.star()}${T.p('.')}\\text{"} \\quad\\longrightarrow\\quad \\text{"mississ"} + ${T.bad('\\text{"i"}')} + ${T.bad('\\text{"ppi" leftover!}')}`}
                size={31}
                display={false}
              />
            </div>
            <div style={{ fontFamily: FONT.mono, fontSize: 38, fontWeight: 700, color: C.bad }}>FALSE</div>
          </div>

          {/* Lane 2: TRUE pattern (springs alive mid-Beat 2!) */}
          <div
            style={{
              position: 'absolute',
              left: 96,
              right: 96,
              top: 630,
              padding: '30px 42px',
              borderRadius: 22,
              background: missFlip >= 0.5 ? C.surfaceHi : C.surface,
              border: `2.5px solid ${missFlip >= 0.5 ? C.ok : C.border}`,
              borderLeft: `7px solid ${C.ok}`,
              opacity: 0.25 + 0.75 * missFlip,
              transform: `translateY(${lerp(24, 0, missFlip)}px)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{ fontFamily: FONT.mono, fontSize: 20, fontWeight: 700, color: C.ok, marginBottom: 12 }}>
                RESTORE SINGLE LITERAL &apos;i&apos; BEFORE p*.
              </div>
              <KaTeX
                tex={`${T.p()} = \\text{"}${T.p('mis')}${T.star()}${T.p('is')}${T.star()}${T.ok('i')}${T.p('p')}${T.star()}${T.p('.')}\\text{"} \\quad\\longrightarrow\\quad \\text{"mississ"} + ${T.ok('\\text{"i"}')} + \\text{"pp"} + \\text{"i"}`}
                size={31}
                display={false}
              />
            </div>
            <div style={{ fontFamily: FONT.mono, fontSize: 38, fontWeight: 700, color: C.ok }}>TRUE ✓</div>
          </div>
        </div>
      )}
    </div>
  );
};
