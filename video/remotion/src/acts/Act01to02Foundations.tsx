import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, FONT, clamp01, easeInOutCubic, easeOutCubic, lerp, prog } from '../theme';
import { T } from '../semanticTex';
import { KaTeX, SemanticKey } from '../components/KaTeX';
import { QuadArrow, StraightArrow } from '../components/MotionArrows';

/**
 * High-Contrast Editorial Character Tile:
 * - Clean neutral dark slate body (#1B1D26 / #242733)
 * - Bright Chalk Ivory (#F4F1EA) character inside — NEVER same-color text on same-color box!
 * - Semantic accent appears cleanly as a crisp top indicator bar + subtle border ring.
 */
const Tile: React.FC<{
  ch: string;
  idx?: number;
  accent: string;
  x: number;
  y: number;
  size?: number;
  scale?: number;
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
  scale = 1,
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
        borderRadius: 20,
        background: active ? C.surfaceHi : C.surface,
        border: `${active ? 3 : 2}px ${dashed ? 'dashed' : 'solid'} ${active ? accent : C.borderHi}`,
        boxShadow: active ? `0 0 30px ${accent}2E` : '0 10px 26px rgba(0, 0, 0, 0.35)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        transform: `scale(${scale})`,
        opacity: dim ? opacity * 0.36 : opacity,
        overflow: 'hidden',
      }}
    >
      {/* Clean semantic top accent stripe */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 5,
          background: accent,
          opacity: active ? 1 : 0.65,
        }}
      />
      {idx !== undefined && (
        <span
          style={{
            position: 'absolute',
            top: 10,
            left: 12,
            fontFamily: FONT.mono,
            fontSize: 16,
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
          fontSize: size * 0.46,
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
// ACT 1: THE PROBLEM & SIMPLE CASES (1121 frames @ 30fps)
// Beats: 0 -> 8..393, 1 -> 402..708, 2 -> 717..1104
// ═════════════════════════════════════════════════════════════════════════════
export const Act01ProblemSimple: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Beat 0: Editorial Hero Title -> dissolves out cleanly before Beat 1
  const titleIn = spring({ frame, fps, config: { damping: 16, stiffness: 85 } });
  const titleExit = easeInOutCubic(prog(frame, 360, 44));
  const titleOp = titleIn * (1 - titleExit);

  // Formal Semantic LaTeX: Huge center hero (y=390, 50px) -> glides cleanly to top reference (y=46, 36px)!
  const eqIn = easeOutCubic(prog(frame, 75, 38));
  const eqDock = easeInOutCubic(prog(frame, 365, 48));
  const eqY = lerp(395, 46, eqDock);
  const eqScale = lerp(1.0, 0.72, eqDock);

  // Beat 0 rule cards (generous size filling y=620..840)
  const ruleIn = easeOutCubic(prog(frame, 180, 36));
  const ruleOp = ruleIn * (1 - titleExit);

  // Beat 1: Full-String Anchoring ("aa" vs "a" -> FALSE) — MASSIVE full-stage focus!
  const b1In = easeOutCubic(prog(frame, 405, 36));
  const b1Out = 1 - easeInOutCubic(prog(frame, 692, 36));
  const b1Op = b1In * b1Out;
  const b1Arr1 = easeOutCubic(prog(frame, 462, 38));
  const b1Wall = easeOutCubic(prog(frame, 535, 36));
  const b1Verdict = easeOutCubic(prog(frame, 585, 36));

  // Beat 2: Huge Side-by-Side Expansion ("aa" vs "a*" and "ab" vs ".*") filling y=210..920!
  const b2LeftIn = easeOutCubic(prog(frame, 718, 36));
  const b2Expand = easeInOutCubic(prog(frame, 778, 44));
  const b2LeftArr = easeOutCubic(prog(frame, 828, 36));

  const b2RightIn = easeOutCubic(prog(frame, 890, 36));
  const b2DotExpand = easeInOutCubic(prog(frame, 950, 44));
  const b2RightArr = easeOutCubic(prog(frame, 998, 36));

  const formalTex = `${T.fn('isMatch')}(${T.s()},\\,${T.p()}) = ${T.ok()} \\iff ${T.p()} \\text{ generates entire } ${T.s()}`;

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {/* Beat 0 Hero Title (Editorial Serif) */}
      {titleOp > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: lerp(155, 65, titleExit),
            textAlign: 'center',
            opacity: titleOp,
            transform: `scale(${0.94 + 0.06 * titleIn})`,
          }}
        >
          <div
            style={{
              fontFamily: FONT.serif,
              fontSize: 88,
              fontWeight: 600,
              letterSpacing: '-0.02em',
              color: C.ivory,
              lineHeight: 1.06,
            }}
          >
            Regular Expression Matching
          </div>
          <div style={{ marginTop: 20, fontSize: 30, color: C.muted, fontWeight: 400 }}>
            Why greedy fails, how caching tames recursion, and the path to L1-cache DP &amp; NFA
          </div>
        </div>
      )}

      {/* Morphing Formal Reference Equation (Hero Center -> Clean Top Reference Strip) */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: eqY,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 18,
          opacity: eqIn,
          transform: `scale(${eqScale})`,
          transformOrigin: 'center top',
        }}
      >
        <KaTeX tex={formalTex} size={50} />
        <SemanticKey keys={['s', 'p', 'star']} size={22} opacity={lerp(1, 0, eqDock)} />
      </div>

      {/* Beat 0: Two Generous Feature Cards filling Lower Stage */}
      {ruleOp > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 150,
            right: 150,
            top: 640,
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 44,
            opacity: ruleOp,
            transform: `translateY(${lerp(28, 0, ruleIn)}px)`,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 30,
              padding: '32px 38px',
              borderRadius: 22,
              background: C.surface,
              border: `1.5px solid ${C.border}`,
              borderLeft: `6px solid ${C.p}`,
            }}
          >
            <span style={{ fontFamily: FONT.mono, fontSize: 64, fontWeight: 700, color: C.p, lineHeight: 1 }}>.</span>
            <div>
              <div style={{ fontSize: 28, fontWeight: 700, color: C.ivory }}>Dot Wildcard</div>
              <div style={{ fontSize: 22, color: C.muted, marginTop: 8, lineHeight: 1.4 }}>
                Matches any single character in{' '}
                <span style={{ color: C.s, fontFamily: FONT.mono, fontWeight: 600 }}>s</span>
              </div>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 30,
              padding: '32px 38px',
              borderRadius: 22,
              background: C.surface,
              border: `1.5px solid ${C.border}`,
              borderLeft: `6px solid ${C.star}`,
            }}
          >
            <span style={{ fontFamily: FONT.mono, fontSize: 58, fontWeight: 700, color: C.star, lineHeight: 1 }}>x*</span>
            <div>
              <div style={{ fontSize: 28, fontWeight: 700, color: C.ivory }}>Kleene Star</div>
              <div style={{ fontSize: 22, color: C.muted, marginTop: 8, lineHeight: 1.4 }}>
                Repeats preceding char 0, 1, 2, ... times
              </div>
            </div>
          </div>
        </div>
      )}

      {/* BEAT 1: MASSIVE FULL-STAGE ANCHORING DEMO ("aa" vs "a" -> FALSE) */}
      {b1Op > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: b1Op }}>
          {/* String s = "aa" */}
          <div
            style={{
              position: 'absolute',
              left: 190,
              top: 298,
              fontFamily: FONT.mono,
              fontSize: 32,
              fontWeight: 700,
              color: C.s,
            }}
          >
            s <span style={{ color: C.neutral }}>=</span> &quot;aa&quot;
          </div>
          <Tile ch="a" idx={0} accent={C.s} x={560} y={320} size={136} active={b1Arr1 > 0.4} />
          <Tile
            ch="a"
            idx={1}
            accent={b1Wall > 0.3 ? C.bad : C.s}
            x={760}
            y={320}
            size={136}
            active={b1Wall > 0.3}
          />

          {/* Pattern p = "a" (generous 380px vertical arrow distance!) */}
          <div
            style={{
              position: 'absolute',
              left: 190,
              top: 688,
              fontFamily: FONT.mono,
              fontSize: 32,
              fontWeight: 700,
              color: C.p,
            }}
          >
            p <span style={{ color: C.neutral }}>=</span> &quot;a&quot;
          </div>
          <Tile ch="a" idx={0} accent={C.p} x={560} y={710} size={136} active={b1Arr1 > 0.4} />
          <Tile
            ch="∅"
            accent={C.bad}
            x={760}
            y={710}
            size={136}
            active={b1Wall > 0.3}
            dashed
            opacity={b1Wall}
          />

          {/* Distanced, Bold Vertical Arrows with Offset Ivory Pills */}
          <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
            <StraightArrow
              p0={{ x: 560, y: 632 }}
              p1={{ x: 560, y: 398 }}
              progress={b1Arr1}
              color={C.ok}
              strokeWidth={4.4}
              headSize={16}
              label="match"
              labelOffset={{ x: -96, y: 0 }}
              labelFontSize={21}
              glow
            />
            <StraightArrow
              p0={{ x: 760, y: 632 }}
              p1={{ x: 760, y: 398 }}
              progress={b1Wall}
              color={C.bad}
              strokeWidth={4.4}
              headSize={16}
              dashed
              label="leftover 'a'"
              labelOffset={{ x: 122, y: 0 }}
              labelFontSize={21}
              glow
            />
          </svg>

          {/* Right Verdict Panel (Generous Scale) */}
          <div
            style={{
              position: 'absolute',
              left: 1055,
              right: 90,
              top: 380,
              opacity: b1Verdict,
              transform: `translateX(${lerp(36, 0, b1Verdict)}px)`,
              display: 'flex',
              flexDirection: 'column',
              gap: 28,
            }}
          >
            <KaTeX
              tex={`${T.s('\\text{"aa"}')} \\not\\sim ${T.p('\\text{"a"}')} \\implies ${T.bad()}`}
              size={50}
            />
            <div style={{ fontSize: 28, color: C.muted, lineHeight: 1.5 }}>
              Full-string anchoring rejects partial matches — every single character of{' '}
              <span style={{ color: C.s, fontFamily: FONT.mono, fontWeight: 700 }}>s</span> must be covered from start to end.
            </div>
          </div>
        </div>
      )}

      {/* BEAT 2: HUGE SIDE-BY-SIDE STAR & WILDCARD EXPANSIONS */}
      {b2LeftIn > 0.01 && (
        <div style={{ position: 'absolute', inset: 0 }}>
          {/* LEFT: "aa" vs "a*" */}
          <div style={{ position: 'absolute', inset: 0, opacity: b2LeftIn }}>
            <div
              style={{
                position: 'absolute',
                left: 0,
                width: 960,
                top: 175,
                textAlign: 'center',
                fontFamily: FONT.serif,
                fontSize: 36,
                fontWeight: 600,
                color: C.ivory,
              }}
            >
              Kleene Star Expansion
            </div>

            <Tile ch="a" idx={0} accent={C.s} x={370} y={325} size={118} active={b2LeftArr > 0.5} />
            <Tile ch="a" idx={1} accent={C.s} x={590} y={325} size={118} active={b2LeftArr > 0.5} />

            <Tile ch="a*" accent={C.star} x={480} y={715} size={118} active />
            <Tile
              ch="a"
              accent={C.p}
              x={lerp(480, 370, b2Expand)}
              y={lerp(715, 535, b2Expand)}
              size={98}
              opacity={b2Expand}
              active={b2LeftArr > 0.5}
            />
            <Tile
              ch="a"
              accent={C.p}
              x={lerp(480, 590, b2Expand)}
              y={lerp(715, 535, b2Expand)}
              size={98}
              opacity={b2Expand}
              active={b2LeftArr > 0.5}
            />

            <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
              <QuadArrow
                p0={{ x: 446, y: 650 }}
                p1={{ x: 364, y: 626 }}
                p2={{ x: 370, y: 594 }}
                progress={b2Expand}
                color={C.star}
                strokeWidth={3.6}
                headSize={13}
              />
              <QuadArrow
                p0={{ x: 514, y: 650 }}
                p1={{ x: 596, y: 626 }}
                p2={{ x: 590, y: 594 }}
                progress={b2Expand}
                color={C.star}
                strokeWidth={3.6}
                headSize={13}
              />
              <StraightArrow
                p0={{ x: 370, y: 478 }}
                p1={{ x: 370, y: 394 }}
                progress={b2LeftArr}
                color={C.ok}
                strokeWidth={4.2}
                headSize={15}
                glow
              />
              <StraightArrow
                p0={{ x: 590, y: 478 }}
                p1={{ x: 590, y: 394 }}
                progress={b2LeftArr}
                color={C.ok}
                strokeWidth={4.2}
                headSize={15}
                glow
              />
            </svg>

            <div style={{ position: 'absolute', left: 0, width: 960, top: 830, textAlign: 'center', opacity: b2LeftArr }}>
              <KaTeX
                tex={`${T.p('a')}${T.star()} \\xrightarrow{2\\times} ${T.s('\\text{"aa"}')} \\implies ${T.ok()}`}
                size={40}
              />
            </div>
          </div>

          <div
            style={{
              position: 'absolute',
              left: 960,
              top: 175,
              bottom: 65,
              width: 1,
              background: C.border,
              opacity: b2RightIn,
            }}
          />

          {/* RIGHT: "ab" vs ".*" */}
          <div style={{ position: 'absolute', inset: 0, opacity: b2RightIn }}>
            <div
              style={{
                position: 'absolute',
                left: 960,
                width: 960,
                top: 175,
                textAlign: 'center',
                fontFamily: FONT.serif,
                fontSize: 36,
                fontWeight: 600,
                color: C.ivory,
              }}
            >
              Wildcard Dot-Star (Independent Copies)
            </div>

            <Tile ch="a" idx={0} accent={C.s} x={1330} y={325} size={118} active={b2RightArr > 0.5} />
            <Tile ch="b" idx={1} accent={C.s} x={1550} y={325} size={118} active={b2RightArr > 0.5} />

            <Tile ch=".*" accent={C.star} x={1440} y={715} size={118} active />
            <Tile
              ch={b2RightArr > 0.4 ? 'a' : '.'}
              accent={b2RightArr > 0.4 ? C.ok : C.p}
              x={lerp(1440, 1330, b2DotExpand)}
              y={lerp(715, 535, b2DotExpand)}
              size={98}
              opacity={b2DotExpand}
              active={b2RightArr > 0.4}
            />
            <Tile
              ch={b2RightArr > 0.4 ? 'b' : '.'}
              accent={b2RightArr > 0.4 ? C.ok : C.p}
              x={lerp(1440, 1550, b2DotExpand)}
              y={lerp(715, 535, b2DotExpand)}
              size={98}
              opacity={b2DotExpand}
              active={b2RightArr > 0.4}
            />

            <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
              <QuadArrow
                p0={{ x: 1406, y: 650 }}
                p1={{ x: 1324, y: 626 }}
                p2={{ x: 1330, y: 594 }}
                progress={b2DotExpand}
                color={C.star}
                strokeWidth={3.6}
                headSize={13}
              />
              <QuadArrow
                p0={{ x: 1474, y: 650 }}
                p1={{ x: 1556, y: 626 }}
                p2={{ x: 1550, y: 594 }}
                progress={b2DotExpand}
                color={C.star}
                strokeWidth={3.6}
                headSize={13}
              />
              <StraightArrow
                p0={{ x: 1330, y: 478 }}
                p1={{ x: 1330, y: 394 }}
                progress={b2RightArr}
                color={C.ok}
                strokeWidth={4.2}
                headSize={15}
                glow
              />
              <StraightArrow
                p0={{ x: 1550, y: 478 }}
                p1={{ x: 1550, y: 394 }}
                progress={b2RightArr}
                color={C.ok}
                strokeWidth={4.2}
                headSize={15}
                glow
              />
            </svg>

            <div style={{ position: 'absolute', left: 960, width: 960, top: 830, textAlign: 'center', opacity: b2RightArr }}>
              <KaTeX
                tex={`${T.p('.')}${T.star()} \\xrightarrow{2\\times} ${T.p('..')} \\sim ${T.s('\\text{"ab"}')} \\implies ${T.ok()}`}
                size={40}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// ACT 2: ATOMIC x* QUANTIFIERS & WHY GREEDY FAILS (1436 frames @ 30fps)
// Beats: 0 -> 8..442, 1 -> 452..854, 2 -> 863..1419
// ═════════════════════════════════════════════════════════════════════════════
export const Act02AtomsAndGreedyFail: React.FC = () => {
  const frame = useCurrentFrame();

  // Beat 0: Physical Fusion of c*a*b (huge 124px tiles filling the full canvas!)
  const b0Out = 1 - easeInOutCubic(prog(frame, 412, 38));
  const fuse = easeInOutCubic(prog(frame, 145, 58));
  const setEqIn = easeOutCubic(prog(frame, 230, 38));

  const rawX = [500, 730, 960, 1190, 1420];
  const xC = lerp(rawX[0], 560, fuse);
  const xS1 = lerp(rawX[1], 684, fuse);
  const xA = lerp(rawX[2], 930, fuse);
  const xS2 = lerp(rawX[3], 1054, fuse);
  const xB = lerp(rawX[4], 1340, fuse);

  // Beat 1: Greedy Yield-Back Trap ("aaa" vs "a*a") — Massive full-canvas simulation!
  const b1In = easeOutCubic(prog(frame, 452, 36));
  const b1Out = 1 - easeInOutCubic(prog(frame, 828, 36));
  const b1Op = b1In * b1Out;
  const greedyReach = easeOutCubic(prog(frame, 495, 48));
  const hitWall = easeOutCubic(prog(frame, 575, 28)) * (1 - easeOutCubic(prog(frame, 680, 26)));
  const yieldBack = easeInOutCubic(prog(frame, 685, 48));
  const bracketW = lerp(160, lerp(560, 366, yieldBack), greedyReach);
  const finalOk = easeOutCubic(prog(frame, 740, 36));

  // Beat 2: Empty-String Cascade ("b" vs "a*c*b") + Backtrack Bomb
  const b2In = easeOutCubic(prog(frame, 864, 36));
  const b2Skip1 = easeOutCubic(prog(frame, 932, 38));
  const b2Skip2 = easeOutCubic(prog(frame, 995, 38));
  const b2FinalB = easeOutCubic(prog(frame, 1055, 36));
  const b2RightIn = easeOutCubic(prog(frame, 1125, 38));
  const b2Fan = easeOutCubic(prog(frame, 1190, 48));

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {/* BEAT 0: PHYSICAL FUSION OF c*a*b */}
      {b0Out > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: b0Out }}>
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 86,
              textAlign: 'center',
              fontFamily: FONT.serif,
              fontSize: 56,
              fontWeight: 600,
              color: C.ivory,
            }}
          >
            A Star Never Stands Alone — It Fuses Into an Atom
          </div>

          {/* Fused Atom Capsules */}
          {[622, 992].map((cx) => (
            <div
              key={cx}
              style={{
                position: 'absolute',
                left: cx - 134,
                top: 300,
                width: 268,
                height: 158,
                borderRadius: 28,
                background: C.surfaceHi,
                border: `3px solid ${C.star}`,
                boxShadow: `0 0 36px ${C.star}28`,
                opacity: fuse,
                transform: `scale(${0.88 + 0.12 * fuse})`,
              }}
            />
          ))}

          <Tile ch="c" accent={C.p} x={xC} y={379} size={116} active={fuse < 0.6} />
          <Tile ch="*" accent={C.star} x={xS1} y={379} size={116} active={fuse < 0.6} />
          <Tile ch="a" accent={C.p} x={xA} y={379} size={116} active={fuse < 0.6} />
          <Tile ch="*" accent={C.star} x={xS2} y={379} size={116} active={fuse < 0.6} />
          <Tile ch="b" accent={C.p} x={xB} y={379} size={116} active />

          <div style={{ opacity: fuse }}>
            <div style={{ position: 'absolute', left: 622 - 120, top: 482, width: 240, textAlign: 'center', fontFamily: FONT.mono, fontSize: 22, color: C.star, fontWeight: 700 }}>
              Atom 0 · 0+ copies
            </div>
            <div style={{ position: 'absolute', left: 992 - 120, top: 482, width: 240, textAlign: 'center', fontFamily: FONT.mono, fontSize: 22, color: C.star, fontWeight: 700 }}>
              Atom 1 · 0+ copies
            </div>
            <div style={{ position: 'absolute', left: 1340 - 120, top: 482, width: 240, textAlign: 'center', fontFamily: FONT.mono, fontSize: 22, color: C.p, fontWeight: 700 }}>
              Atom 2 · exact 1×
            </div>
          </div>

          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 635,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 26,
              opacity: setEqIn,
              transform: `translateY(${lerp(24, 0, setEqIn)}px)`,
            }}
          >
            <KaTeX
              tex={`${T.p('x')}${T.star()} \\;\\in\\; \\{\\,\\varepsilon,\\; ${T.p('\\text{"x"}')},\\; ${T.p('\\text{"xx"}')},\\; ${T.p('\\text{"xxx"}')},\\; \\dots\\,\\}`}
              size={48}
            />
            <div style={{ fontSize: 28, color: C.muted }}>
              Length{' '}
              <span style={{ color: C.p, fontFamily: FONT.mono, fontWeight: 700 }}>n</span> = 5 characters collapse into only{' '}
              <span style={{ color: C.star, fontFamily: FONT.mono, fontWeight: 700 }}>k</span> = 3 indivisible decisions.
            </div>
          </div>
        </div>
      )}

      {/* BEAT 1: WHY GREEDY FAILS ("aaa" vs "a*a") */}
      {b1Op > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: b1Op }}>
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 52,
              textAlign: 'center',
              fontFamily: FONT.serif,
              fontSize: 54,
              fontWeight: 600,
              color: C.ivory,
            }}
          >
            Why Doesn&apos;t a Simple Greedy Loop Work?
          </div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 132, textAlign: 'center' }}>
            <KaTeX
              tex={`${T.s()} = ${T.s('\\text{"aaa"}')}, \\qquad ${T.p()} = ${T.p('a')}${T.star()}${T.p('a')}`}
              size={42}
            />
          </div>

          {/* String s = "aaa" tiles (HUGE 136px tiles, generous 65px air below equation!) */}
          <Tile ch="a" idx={0} accent={C.s} x={640} y={408} size={136} active />
          <Tile ch="a" idx={1} accent={C.s} x={834} y={408} size={136} active />
          <Tile
            ch="a"
            idx={2}
            accent={finalOk > 0.4 ? C.ok : hitWall > 0.2 ? C.bad : C.s}
            x={1028}
            y={408}
            size={136}
            active
          />
          <Tile
            ch="EOF"
            accent={C.bad}
            x={1240}
            y={408}
            size={136}
            active
            dashed
            opacity={hitWall}
          />

          {/* Sweeping Span Frame around a* */}
          <div
            style={{
              position: 'absolute',
              left: 640 - 82,
              top: 312,
              width: bracketW,
              height: 192,
              borderRadius: 26,
              border: `3.5px solid ${hitWall > 0.3 ? C.bad : C.star}`,
              background: hitWall > 0.3 ? `${C.bad}14` : `${C.star}10`,
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: -42,
                left: 12,
                fontFamily: FONT.mono,
                fontSize: 22,
                fontWeight: 700,
                color: hitWall > 0.3 ? C.bad : C.star,
                whiteSpace: 'nowrap',
              }}
            >
              {yieldBack > 0.5 ? 'a* yields 1 back → covers 2×' : 'Greedy a* grabs ALL 3×'}
            </div>
          </div>

          {/* Pattern atoms at bottom */}
          <Tile ch="a*" accent={C.star} x={737} y={730} size={132} active />
          <Tile
            ch="a"
            accent={finalOk > 0.4 ? C.ok : hitWall > 0.3 ? C.bad : C.p}
            x={1028}
            y={730}
            size={132}
            active
          />

          <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
            <QuadArrow
              p0={{ x: 1094, y: 666 }}
              p1={{ x: 1215, y: 585 }}
              p2={{ x: 1236, y: 486 }}
              progress={hitWall}
              color={C.bad}
              strokeWidth={4.2}
              headSize={16}
              dashed
              label="no char left!"
              labelOffset={{ x: 118, y: 12 }}
              labelFontSize={21}
              glow
            />
            <StraightArrow
              p0={{ x: 1028, y: 654 }}
              p1={{ x: 1028, y: 486 }}
              progress={finalOk}
              color={C.ok}
              strokeWidth={4.4}
              headSize={16}
              label="yielded 'a' ✓"
              labelOffset={{ x: 128, y: 0 }}
              labelFontSize={21}
              glow
            />
          </svg>

          <div
            style={{
              position: 'absolute',
              left: 120,
              right: 120,
              top: 854,
              textAlign: 'center',
              fontSize: 29,
              fontWeight: 600,
              color: finalOk > 0.4 ? C.ok : hitWall > 0.3 ? C.bad : C.muted,
            }}
          >
            {finalOk > 0.4
              ? 'Yielding one copy back unlocks the full-string match — greedy cannot see the future.'
              : hitWall > 0.3
              ? 'Greedy consumed every \'a\', starving the required trailing literal \'a\'!'
              : 'Testing greedy expansion of a* across "aaa"...'}
          </div>
        </div>
      )}

      {/* BEAT 2: EMPTY CASCADE ("b" vs "a*c*b") + REPEATED STARS */}
      {b2In > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: b2In }}>
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 60,
              textAlign: 'center',
              fontFamily: FONT.serif,
              fontSize: 52,
              fontWeight: 600,
              color: C.ivory,
            }}
          >
            Empty Cascades &amp; Ambiguous Splits Force True Branching
          </div>

          {/* LEFT: Empty-String Cascade */}
          <div style={{ position: 'absolute', left: 96, top: 175, fontSize: 27, fontWeight: 700, color: C.ivory }}>
            Empty Cascade:{' '}
            <span style={{ color: C.s, fontFamily: FONT.mono }}>&quot;b&quot;</span> vs{' '}
            <span style={{ color: C.p, fontFamily: FONT.mono }}>&quot;a*c*b&quot;</span>
          </div>

          <Tile ch="ε" accent={C.dim} x={210} y={345} size={104} dim />
          <Tile ch="ε" accent={C.dim} x={450} y={345} size={104} dim />
          <Tile ch="b" idx={0} accent={C.s} x={690} y={345} size={116} active={b2FinalB > 0.4} />

          <Tile ch="a*" accent={C.star} x={210} y={605} size={114} dim={b2Skip1 > 0.6} />
          <Tile ch="c*" accent={C.star} x={450} y={605} size={114} dim={b2Skip2 > 0.6} />
          <Tile ch="b" accent={C.p} x={690} y={605} size={114} active={b2FinalB > 0.4} />

          <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
            <QuadArrow
              p0={{ x: 214, y: 672 }}
              p1={{ x: 330, y: 765 }}
              p2={{ x: 444, y: 674 }}
              progress={b2Skip1}
              color={C.star}
              strokeWidth={3.8}
              headSize={14}
              dashed
              label="0× skip"
              labelOffset={{ x: 0, y: 34 }}
              labelFontSize={18}
            />
            <QuadArrow
              p0={{ x: 456, y: 672 }}
              p1={{ x: 570, y: 765 }}
              p2={{ x: 684, y: 674 }}
              progress={b2Skip2}
              color={C.star}
              strokeWidth={3.8}
              headSize={14}
              dashed
              label="0× skip"
              labelOffset={{ x: 0, y: 34 }}
              labelFontSize={18}
            />
            <StraightArrow
              p0={{ x: 690, y: 538 }}
              p1={{ x: 690, y: 414 }}
              progress={b2FinalB}
              color={C.ok}
              strokeWidth={4.4}
              headSize={15}
              label="match ✓"
              labelOffset={{ x: 96, y: 0 }}
              labelFontSize={20}
              glow
            />
          </svg>

          <div
            style={{
              position: 'absolute',
              left: 96,
              top: 810,
              width: 720,
              fontSize: 23,
              color: C.muted,
              lineHeight: 1.48,
              opacity: b2FinalB,
            }}
          >
            Leading stars vanish cleanly across empty string{' '}
            <span style={{ color: C.ivory, fontFamily: FONT.mono }}>ε</span> without consuming input.
          </div>

          <div
            style={{
              position: 'absolute',
              left: 920,
              top: 175,
              bottom: 65,
              width: 1,
              background: C.border,
              opacity: b2RightIn,
            }}
          />

          {/* RIGHT: Repeated-Star Ambiguity */}
          <div style={{ position: 'absolute', inset: 0, opacity: b2RightIn }}>
            <div style={{ position: 'absolute', left: 995, top: 175, fontSize: 27, fontWeight: 700, color: C.bad }}>
              Repeated Stars &amp; Ambiguous Splits
            </div>

            <div style={{ position: 'absolute', left: 995, top: 248 }}>
              <KaTeX
                tex={`${T.s()} = ${T.s('\\text{"aaaaaaab"}')}, \\quad ${T.p()} = ${T.p('a')}${T.star()}${T.p('a')}${T.star()}${T.p('a')}${T.star()}${T.p('c')}`}
                size={36}
              />
            </div>

            <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
              {[
                { x2: 1090, lbl: '0, 0, 7', ox: -36 },
                { x2: 1300, lbl: '2, 3, 2', ox: -16 },
                { x2: 1510, lbl: '4, 1, 2', ox: 16 },
                { x2: 1720, lbl: '1, 5, 1', ox: 36 },
              ].map((b, idx) => (
                <QuadArrow
                  key={b.lbl}
                  p0={{ x: 1405, y: 356 }}
                  p1={{ x: (1405 + b.x2) / 2, y: 475 }}
                  p2={{ x: b.x2, y: 605 }}
                  progress={clamp01((b2Fan - idx * 0.1) * 1.4)}
                  color={C.bad}
                  strokeWidth={3.6}
                  headSize={14}
                  dashed
                  label={b.lbl}
                  labelOffset={{ x: b.ox, y: 12 }}
                  labelFontSize={18}
                />
              ))}
            </svg>

            <div
              style={{
                position: 'absolute',
                left: 995,
                right: 85,
                top: 662,
                fontSize: 25,
                color: C.ivory,
                lineHeight: 1.55,
                opacity: b2Fan,
              }}
            >
              You cannot pick copy counts locally — every star creates two systematic branches:
              <div style={{ marginTop: 22, display: 'flex', gap: 38, fontFamily: FONT.mono, fontSize: 23 }}>
                <span style={{ color: C.star, fontWeight: 700 }}>← Skip 0× (ignore atom)</span>
                <span style={{ color: C.p, fontWeight: 700 }}>Eat 1+× (stay on star) →</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
