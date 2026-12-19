import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, FONT, clamp01, easeInOutCubic, easeOutCubic, lerp, prog } from '../theme';
import { T } from '../semanticTex';
import { KaTeX, SemanticKey } from '../components/KaTeX';
import { QuadArrow, StraightArrow } from '../components/MotionArrows';

// Reusable clean character tile with spring physics
const CharTile: React.FC<{
  ch: string;
  idx?: number;
  color: string;
  x: number;
  y: number;
  size?: number;
  scale?: number;
  opacity?: number;
  glow?: boolean;
  dim?: boolean;
  highlightBorder?: string;
}> = ({
  ch,
  idx,
  color,
  x,
  y,
  size = 76,
  scale = 1,
  opacity = 1,
  glow = false,
  dim = false,
  highlightBorder,
}) => {
  if (opacity <= 0.01) return null;
  const bd = highlightBorder ?? (glow ? color : `${color}55`);
  return (
    <div
      style={{
        position: 'absolute',
        left: x - size / 2,
        top: y - size / 2,
        width: size,
        height: size,
        borderRadius: 16,
        background: glow ? `${color}22` : C.surface,
        border: `2px solid ${bd}`,
        boxShadow: glow ? `0 0 26px ${color}38` : '0 8px 24px rgba(0,0,0,0.35)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        transform: `scale(${scale})`,
        opacity: dim ? opacity * 0.35 : opacity,
      }}
    >
      {idx !== undefined && (
        <span
          style={{
            position: 'absolute',
            top: 5,
            left: 9,
            fontFamily: FONT.mono,
            fontSize: 13,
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
          fontSize: size * 0.48,
          fontWeight: 800,
          color: dim ? C.muted : color,
          lineHeight: 1,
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

  // Kinetic opening title that glides smoothly up & fades out as examples own the stage
  const titleIn = spring({ frame, fps, config: { damping: 16, stiffness: 90 } });
  const titleExit = easeInOutCubic(prog(frame, 365, 42));
  const titleY = lerp(310, 120, titleExit);
  const titleOp = titleIn * (1 - titleExit);

  // Formal semantic formula enters mid-Beat 0, then glides gracefully to top-center for Beats 1-2
  const eqIn = easeOutCubic(prog(frame, 85, 36));
  const eqDock = easeInOutCubic(prog(frame, 370, 45));
  const eqY = lerp(495, 76, eqDock);
  const eqScale = lerp(1.06, 0.78, eqDock);

  // Wildcard & Star floating callouts in Beat 0, dissolve cleanly before Beat 1
  const ruleIn = easeOutCubic(prog(frame, 185, 34));
  const ruleOut = 1 - easeInOutCubic(prog(frame, 365, 36));
  const ruleOp = ruleIn * ruleOut;

  // Beat 1: Full-string anchoring ("aa" vs "a" -> FALSE)
  const b1In = easeOutCubic(prog(frame, 405, 34));
  const b1Out = 1 - easeInOutCubic(prog(frame, 695, 36));
  const b1Op = b1In * b1Out;
  const b1Arr1 = easeOutCubic(prog(frame, 465, 36));
  const b1Wall = easeOutCubic(prog(frame, 535, 32));
  const b1Verdict = spring({ frame: Math.max(0, frame - 585), fps, config: { damping: 14 } });

  // Beat 2: Two side-by-side transforming demos ("aa" vs "a*" -> TRUE, then "ab" vs ".*" -> TRUE)
  const b2LeftIn = easeOutCubic(prog(frame, 720, 34));
  const b2Expand = easeInOutCubic(prog(frame, 785, 42));
  const b2LeftArr = easeOutCubic(prog(frame, 830, 34));

  const b2RightIn = easeOutCubic(prog(frame, 895, 34));
  const b2DotExpand = easeInOutCubic(prog(frame, 955, 42));
  const b2RightArr = easeOutCubic(prog(frame, 1000, 34));

  const formalTex = `${T.fn('isMatch')}(${T.s()},\\,${T.p()}) = ${T.ok()} \\iff ${T.p()} \\text{ generates entire } ${T.s()}`;

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {/* Opening Kinetic Hero Title (no fixed header chrome!) */}
      {titleOp > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: titleY,
            textAlign: 'center',
            opacity: titleOp,
            transform: `scale(${0.92 + 0.08 * titleIn})`,
          }}
        >
          <div
            style={{
              fontSize: 74,
              fontWeight: 800,
              letterSpacing: '-0.03em',
              color: C.ink,
              lineHeight: 1.08,
            }}
          >
            Regular Expression Matching
          </div>
          <div style={{ marginTop: 18, fontSize: 26, color: C.muted, fontWeight: 400 }}>
            From naive trees to L1-cache DP and Thompson&apos;s NFA
          </div>
        </div>
      )}

      {/* Morphing Formal Semantic LaTeX Equation */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: eqY,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 14,
          opacity: eqIn,
          transform: `scale(${eqScale})`,
          transformOrigin: 'center top',
        }}
      >
        <KaTeX tex={formalTex} size={40} />
        <SemanticKey keys={['s', 'p', 'star']} opacity={0.85} />
      </div>

      {/* Beat 0: Floating Wildcard & Star Mechanics */}
      {ruleOp > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 660,
            display: 'flex',
            justifyContent: 'center',
            gap: 64,
            opacity: ruleOp,
            transform: `translateY(${lerp(24, 0, ruleIn)}px)`,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 20,
              padding: '18px 30px',
              borderRadius: 18,
              background: C.surface,
              border: `1.5px solid ${C.p}44`,
            }}
          >
            <span style={{ fontFamily: FONT.mono, fontSize: 42, fontWeight: 800, color: C.p }}>.</span>
            <div>
              <div style={{ fontSize: 22, fontWeight: 700, color: C.ink }}>Dot Wildcard</div>
              <div style={{ fontSize: 17, color: C.muted, marginTop: 3 }}>
                Matches any single character <span style={{ color: C.s, fontFamily: FONT.mono }}>a–z</span>
              </div>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 20,
              padding: '18px 30px',
              borderRadius: 18,
              background: C.surface,
              border: `1.5px solid ${C.star}55`,
            }}
          >
            <span style={{ fontFamily: FONT.mono, fontSize: 42, fontWeight: 800, color: C.star }}>x*</span>
            <div>
              <div style={{ fontSize: 22, fontWeight: 700, color: C.ink }}>Kleene Star</div>
              <div style={{ fontSize: 17, color: C.muted, marginTop: 3 }}>
                0, 1, 2, ... copies of preceding char
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Beat 1: Full-String Anchoring Demo ("aa" vs "a" -> FALSE) */}
      {b1Op > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: b1Op }}>
          {/* String row s = "aa" */}
          <div
            style={{
              position: 'absolute',
              left: 560,
              top: 310,
              fontFamily: FONT.mono,
              fontSize: 24,
              fontWeight: 700,
              color: C.s,
            }}
          >
            s = &quot;aa&quot;
          </div>
          <CharTile ch="a" idx={0} color={C.s} x={860} y={330} size={92} glow={b1Arr1 > 0.5} />
          <CharTile
            ch="a"
            idx={1}
            color={b1Wall > 0.3 ? C.bad : C.s}
            x={984}
            y={330}
            size={92}
            glow={b1Wall > 0.3}
          />

          {/* Pattern row p = "a" */}
          <div
            style={{
              position: 'absolute',
              left: 560,
              top: 560,
              fontFamily: FONT.mono,
              fontSize: 24,
              fontWeight: 700,
              color: C.p,
            }}
          >
            p = &quot;a&quot;
          </div>
          <CharTile ch="a" idx={0} color={C.p} x={860} y={580} size={92} glow={b1Arr1 > 0.5} />

          {/* Missing token ghost slot + anchoring wall */}
          <div
            style={{
              position: 'absolute',
              left: 984 - 46,
              top: 580 - 46,
              width: 92,
              height: 92,
              borderRadius: 16,
              border: `2px dashed ${C.bad}`,
              background: `${C.bad}14`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: FONT.mono,
              fontSize: 32,
              fontWeight: 800,
              color: C.bad,
              opacity: b1Wall,
              transform: `scale(${0.85 + 0.15 * b1Wall})`,
            }}
          >
            ∅
          </div>

          <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
            <StraightArrow
              p0={{ x: 860, y: 530 }}
              p1={{ x: 860, y: 382 }}
              progress={b1Arr1}
              color={C.ok}
              strokeWidth={3.4}
              label="match"
              glow
            />
            <StraightArrow
              p0={{ x: 984, y: 530 }}
              p1={{ x: 984, y: 382 }}
              progress={b1Wall}
              color={C.bad}
              strokeWidth={3.4}
              dashed
              label="leftover!"
              glow
            />
          </svg>

          {/* Verdict KaTeX gliding in on right */}
          {frame > 580 && (
            <div
              style={{
                position: 'absolute',
                left: 1160,
                top: 410,
                opacity: clamp01(b1Verdict),
                transform: `translateX(${lerp(36, 0, clamp01(b1Verdict))}px)`,
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
              }}
            >
              <KaTeX
                tex={`${T.s('\\text{"aa"}')} \\not\\sim ${T.p('\\text{"a"}')} \\implies ${T.bad()}`}
                size={36}
              />
              <div style={{ fontSize: 21, color: C.muted, maxWidth: 460, lineHeight: 1.45 }}>
                Full-string anchoring rejects partial matches — every character of{' '}
                <span style={{ color: C.s, fontFamily: FONT.mono, fontWeight: 700 }}>s</span> must be covered.
              </div>
            </div>
          )}
        </div>
      )}

      {/* Beat 2: Live Star Expansion ("aa" vs "a*") + Wildcard Expansion ("ab" vs ".*") */}
      {b2LeftIn > 0.01 && (
        <div style={{ position: 'absolute', inset: 0 }}>
          {/* LEFT STAGE: "aa" vs "a*" */}
          <div style={{ position: 'absolute', inset: 0, opacity: b2LeftIn }}>
            <div
              style={{
                position: 'absolute',
                left: 140,
                top: 235,
                fontSize: 22,
                fontWeight: 700,
                color: C.ink,
              }}
            >
              Kleene Star Expansion
            </div>
            <CharTile ch="a" idx={0} color={C.s} x={350} y={355} size={86} glow={b2LeftArr > 0.6} />
            <CharTile ch="a" idx={1} color={C.s} x={476} y={355} size={86} glow={b2LeftArr > 0.6} />

            {/* Fused a* atom at bottom expanding into 2 clones */}
            <CharTile
              ch="a*"
              color={C.star}
              x={413}
              y={665}
              size={86}
              glow
            />
            {/* Expanded clones flying upward */}
            <CharTile
              ch="a"
              color={C.p}
              x={lerp(413, 350, b2Expand)}
              y={lerp(665, 520, b2Expand)}
              size={72}
              opacity={b2Expand}
              glow={b2LeftArr > 0.5}
            />
            <CharTile
              ch="a"
              color={C.p}
              x={lerp(413, 476, b2Expand)}
              y={lerp(665, 520, b2Expand)}
              size={72}
              opacity={b2Expand}
              glow={b2LeftArr > 0.5}
            />

            <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
              <QuadArrow
                p0={{ x: 392, y: 620 }}
                p1={{ x: 342, y: 590 }}
                p2={{ x: 350, y: 559 }}
                progress={b2Expand}
                color={C.star}
                strokeWidth={2.5}
              />
              <QuadArrow
                p0={{ x: 434, y: 620 }}
                p1={{ x: 484, y: 590 }}
                p2={{ x: 476, y: 559 }}
                progress={b2Expand}
                color={C.star}
                strokeWidth={2.5}
              />
              <StraightArrow
                p0={{ x: 350, y: 482 }}
                p1={{ x: 350, y: 403 }}
                progress={b2LeftArr}
                color={C.ok}
                strokeWidth={3.2}
                glow
              />
              <StraightArrow
                p0={{ x: 476, y: 482 }}
                p1={{ x: 476, y: 403 }}
                progress={b2LeftArr}
                color={C.ok}
                strokeWidth={3.2}
                glow
              />
            </svg>

            <div
              style={{
                position: 'absolute',
                left: 140,
                top: 765,
                width: 560,
                textAlign: 'center',
                opacity: b2LeftArr,
              }}
            >
              <KaTeX
                tex={`${T.p('a')}${T.star()} \\xrightarrow{2\\times} ${T.s('\\text{"aa"}')} \\implies ${T.ok()}`}
                size={30}
              />
            </div>
          </div>

          {/* Vertical Hairline Divider */}
          <div
            style={{
              position: 'absolute',
              left: 960,
              top: 235,
              bottom: 110,
              width: 1,
              background: C.border,
              opacity: b2RightIn,
            }}
          />

          {/* RIGHT STAGE: "ab" vs ".*" */}
          <div style={{ position: 'absolute', inset: 0, opacity: b2RightIn }}>
            <div
              style={{
                position: 'absolute',
                left: 1090,
                top: 235,
                fontSize: 22,
                fontWeight: 700,
                color: C.ink,
              }}
            >
              Wildcard Dot-Star (Independent Copies)
            </div>
            <CharTile ch="a" idx={0} color={C.s} x={1350} y={355} size={86} glow={b2RightArr > 0.6} />
            <CharTile ch="b" idx={1} color={C.s} x={1476} y={355} size={86} glow={b2RightArr > 0.6} />

            <CharTile ch=".*" color={C.star} x={1413} y={665} size={86} glow />

            <CharTile
              ch={b2RightArr > 0.4 ? 'a' : '.'}
              color={b2RightArr > 0.4 ? C.ok : C.p}
              x={lerp(1413, 1350, b2DotExpand)}
              y={lerp(665, 520, b2DotExpand)}
              size={72}
              opacity={b2DotExpand}
              glow={b2RightArr > 0.4}
            />
            <CharTile
              ch={b2RightArr > 0.4 ? 'b' : '.'}
              color={b2RightArr > 0.4 ? C.ok : C.p}
              x={lerp(1413, 1476, b2DotExpand)}
              y={lerp(665, 520, b2DotExpand)}
              size={72}
              opacity={b2DotExpand}
              glow={b2RightArr > 0.4}
            />

            <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
              <QuadArrow
                p0={{ x: 1392, y: 620 }}
                p1={{ x: 1342, y: 590 }}
                p2={{ x: 1350, y: 559 }}
                progress={b2DotExpand}
                color={C.star}
                strokeWidth={2.5}
              />
              <QuadArrow
                p0={{ x: 1434, y: 620 }}
                p1={{ x: 1484, y: 590 }}
                p2={{ x: 1476, y: 559 }}
                progress={b2DotExpand}
                color={C.star}
                strokeWidth={2.5}
              />
              <StraightArrow
                p0={{ x: 1350, y: 482 }}
                p1={{ x: 1350, y: 403 }}
                progress={b2RightArr}
                color={C.ok}
                strokeWidth={3.2}
                glow
              />
              <StraightArrow
                p0={{ x: 1476, y: 482 }}
                p1={{ x: 1476, y: 403 }}
                progress={b2RightArr}
                color={C.ok}
                strokeWidth={3.2}
                glow
              />
            </svg>

            <div
              style={{
                position: 'absolute',
                left: 1120,
                top: 765,
                width: 600,
                textAlign: 'center',
                opacity: b2RightArr,
              }}
            >
              <KaTeX
                tex={`${T.p('.')}${T.star()} \\xrightarrow{2\\times} ${T.p('..')} \\sim ${T.s('\\text{"ab"}')} \\implies ${T.ok()}`}
                size={30}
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

  // Beat 0: Raw chars "c", "*", "a", "*", "b" physically glide & fuse into 3 atoms!
  const b0Out = 1 - easeInOutCubic(prog(frame, 415, 36));
  const fuse = easeInOutCubic(prog(frame, 145, 58));
  const setEqIn = easeOutCubic(prog(frame, 235, 36));

  // Starting X positions for raw 5 chars centered around x=960
  const rawX = [660, 810, 960, 1110, 1260];
  // Fused positions: (c, *) -> 720, (a, *) -> 960, (b) -> 1200
  const xC = lerp(rawX[0], 695, fuse);
  const xS1 = lerp(rawX[1], 745, fuse);
  const xA = lerp(rawX[2], 935, fuse);
  const xS2 = lerp(rawX[3], 985, fuse);
  const xB = lerp(rawX[4], 1200, fuse);

  // Beat 1: Greedy Yield-Back Trap ("aaa" vs "a*a")
  const b1In = easeOutCubic(prog(frame, 452, 34));
  const b1Out = 1 - easeInOutCubic(prog(frame, 830, 34));
  const b1Op = b1In * b1Out;
  // Phase A (greedy eats all 3): 490..625 -> collision at 625..685
  // Phase B (yield 1 back to 2): 685..745 -> emerald match at 745..830
  const greedyReach = easeOutCubic(prog(frame, 495, 48));
  const hitWall = easeOutCubic(prog(frame, 575, 28)) * (1 - easeOutCubic(prog(frame, 680, 26)));
  const yieldBack = easeInOutCubic(prog(frame, 685, 48));
  const bracketW = lerp(120, lerp(392, 256, yieldBack), greedyReach);
  const finalOk = easeOutCubic(prog(frame, 740, 34));

  // Beat 2: Empty-String Row-0 Cascade ("b" vs "a*c*b") + Repeated-Star Bomb Preview
  const b2In = easeOutCubic(prog(frame, 865, 36));
  const b2Skip1 = easeOutCubic(prog(frame, 935, 36));
  const b2Skip2 = easeOutCubic(prog(frame, 995, 36));
  const b2FinalB = easeOutCubic(prog(frame, 1055, 34));
  const b2RightIn = easeOutCubic(prog(frame, 1130, 38));
  const b2Fan = easeOutCubic(prog(frame, 1195, 45));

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
              top: 110,
              textAlign: 'center',
              fontSize: 44,
              fontWeight: 800,
              color: C.ink,
              letterSpacing: '-0.02em',
            }}
          >
            A Star Never Stands Alone — It Fuses Into an Atom
          </div>

          {/* Fusion glow capsules behind fused pairs */}
          <div
            style={{
              position: 'absolute',
              left: 720 - 82,
              top: 390 - 58,
              width: 164,
              height: 116,
              borderRadius: 24,
              background: `${C.star}1A`,
              border: `2.5px solid ${C.star}`,
              boxShadow: `0 0 36px ${C.star}33`,
              opacity: fuse,
              transform: `scale(${0.86 + 0.14 * fuse})`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 960 - 82,
              top: 390 - 58,
              width: 164,
              height: 116,
              borderRadius: 24,
              background: `${C.star}1A`,
              border: `2.5px solid ${C.star}`,
              boxShadow: `0 0 36px ${C.star}33`,
              opacity: fuse,
              transform: `scale(${0.86 + 0.14 * fuse})`,
            }}
          />

          <CharTile ch="c" color={C.p} x={xC} y={390} size={86} highlightBorder={fuse > 0.6 ? 'transparent' : undefined} />
          <CharTile ch="*" color={C.star} x={xS1} y={390} size={86} highlightBorder={fuse > 0.6 ? 'transparent' : undefined} />
          <CharTile ch="a" color={C.p} x={xA} y={390} size={86} highlightBorder={fuse > 0.6 ? 'transparent' : undefined} />
          <CharTile ch="*" color={C.star} x={xS2} y={390} size={86} highlightBorder={fuse > 0.6 ? 'transparent' : undefined} />
          <CharTile ch="b" color={C.p} x={xB} y={390} size={86} glow={fuse > 0.6} />

          {/* Token index labels emerging underneath */}
          <div style={{ opacity: fuse }}>
            <div style={{ position: 'absolute', left: 720 - 80, top: 472, width: 160, textAlign: 'center', fontFamily: FONT.mono, fontSize: 18, color: C.star, fontWeight: 700 }}>
              Atom 0 · 0+ copies
            </div>
            <div style={{ position: 'absolute', left: 960 - 80, top: 472, width: 160, textAlign: 'center', fontFamily: FONT.mono, fontSize: 18, color: C.star, fontWeight: 700 }}>
              Atom 1 · 0+ copies
            </div>
            <div style={{ position: 'absolute', left: 1200 - 80, top: 472, width: 160, textAlign: 'center', fontFamily: FONT.mono, fontSize: 18, color: C.p, fontWeight: 700 }}>
              Atom 2 · exact 1×
            </div>
          </div>

          {/* Semantic Kleene closure LaTeX */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 600,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 18,
              opacity: setEqIn,
              transform: `translateY(${lerp(20, 0, setEqIn)}px)`,
            }}
          >
            <KaTeX
              tex={`${T.p('x')}${T.star()} \\;\\in\\; \\{\\,\\varepsilon,\\; ${T.p('\\text{"x"}')},\\; ${T.p('\\text{"xx"}')},\\; ${T.p('\\text{"xxx"}')},\\; \\dots\\,\\}`}
              size={38}
            />
            <div style={{ fontSize: 22, color: C.muted }}>
              Length{' '}
              <span style={{ color: C.p, fontFamily: FONT.mono, fontWeight: 700 }}>n = 5</span> characters collapse into only{' '}
              <span style={{ color: C.star, fontFamily: FONT.mono, fontWeight: 700 }}>k = 3</span> indivisible decisions.
            </div>
          </div>
        </div>
      )}

      {/* BEAT 1: WHY GREEDY FAILS — LIVE YIELD-BACK ANIMATION ("aaa" vs "a*a") */}
      {b1Op > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: b1Op }}>
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 86,
              textAlign: 'center',
              fontSize: 44,
              fontWeight: 800,
              color: C.ink,
            }}
          >
            Why Doesn&apos;t a Simple Greedy Loop Work?
          </div>
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 152,
              textAlign: 'center',
            }}
          >
            <KaTeX
              tex={`${T.s()} = ${T.s('\\text{"aaa"}')}, \\qquad ${T.p()} = ${T.p('a')}${T.star()}${T.p('a')}`}
              size={34}
            />
          </div>

          {/* String s = "aaa" tiles */}
          <CharTile ch="a" idx={0} color={C.s} x={730} y={365} size={102} glow />
          <CharTile ch="a" idx={1} color={C.s} x={866} y={365} size={102} glow />
          <CharTile
            ch="a"
            idx={2}
            color={finalOk > 0.4 ? C.ok : hitWall > 0.2 ? C.bad : C.s}
            x={1002}
            y={365}
            size={102}
            glow
          />

          {/* Dynamic sweeping span bracket for a* */}
          <div
            style={{
              position: 'absolute',
              left: 730 - 56,
              top: 280,
              width: bracketW,
              height: 170,
              borderRadius: 20,
              border: `3px solid ${hitWall > 0.3 ? C.bad : C.star}`,
              background: hitWall > 0.3 ? `${C.bad}14` : `${C.star}12`,
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: -36,
                left: 12,
                fontFamily: FONT.mono,
                fontSize: 19,
                fontWeight: 700,
                color: hitWall > 0.3 ? C.bad : C.star,
                whiteSpace: 'nowrap',
              }}
            >
              {yieldBack > 0.5 ? 'a* yields 1 back → eats 2×' : 'Greedy a* eats ALL 3×'}
            </div>
          </div>

          {/* Pattern atoms at bottom: [a*] and [a] */}
          <CharTile ch="a*" color={C.star} x={798} y={635} size={96} glow />
          <CharTile
            ch="a"
            color={finalOk > 0.4 ? C.ok : hitWall > 0.3 ? C.bad : C.p}
            x={1002}
            y={635}
            size={96}
            glow
          />

          {/* Ghost empty slot at x=1138 when greedy ate all 3 */}
          <div
            style={{
              position: 'absolute',
              left: 1138 - 51,
              top: 365 - 51,
              width: 102,
              height: 102,
              borderRadius: 16,
              border: `2px dashed ${C.bad}`,
              background: `${C.bad}16`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: FONT.mono,
              fontSize: 34,
              fontWeight: 800,
              color: C.bad,
              opacity: hitWall,
            }}
          >
            EOF!
          </div>

          <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
            {/* Greedy collision arrow from trailing 'a' -> EOF */}
            <QuadArrow
              p0={{ x: 1030, y: 585 }}
              p1={{ x: 1110, y: 510 }}
              p2={{ x: 1134, y: 422 }}
              progress={hitWall}
              color={C.bad}
              strokeWidth={3.4}
              dashed
              label="blocked!"
              glow
            />
            {/* Yield-back match arrow from trailing 'a' -> s[2] */}
            <StraightArrow
              p0={{ x: 1002, y: 583 }}
              p1={{ x: 1002, y: 422 }}
              progress={finalOk}
              color={C.ok}
              strokeWidth={3.6}
              label="yielded 'a' ✓"
              glow
            />
          </svg>

          {/* Status takeaway */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 765,
              textAlign: 'center',
              fontSize: 25,
              fontWeight: 600,
              color: finalOk > 0.4 ? C.ok : hitWall > 0.3 ? C.bad : C.muted,
            }}
          >
            {finalOk > 0.4
              ? 'Yielding one copy back unlocks the exact full-string match — greedy cannot see the future!'
              : hitWall > 0.3
              ? 'Greedy consumed every \'a\', leaving NOTHING for the required trailing \'a\'!'
              : 'Testing greedy expansion of a* across "aaa"...'}
          </div>
        </div>
      )}

      {/* BEAT 2: EMPTY CASCADE ("b" vs "a*c*b") + BACKTRACK BOMB PREVIEW */}
      {b2In > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: b2In }}>
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 84,
              textAlign: 'center',
              fontSize: 42,
              fontWeight: 800,
              color: C.ink,
            }}
          >
            Multiple Star Choices Force True Branching
          </div>

          {/* LEFT: Empty-String Cascade ("b" vs "a*c*b") */}
          <div
            style={{
              position: 'absolute',
              left: 110,
              top: 200,
              fontSize: 24,
              fontWeight: 700,
              color: C.star,
            }}
          >
            Empty Cascade: <span style={{ color: C.s, fontFamily: FONT.mono }}>&quot;b&quot;</span> vs{' '}
            <span style={{ color: C.p, fontFamily: FONT.mono }}>&quot;a*c*b&quot;</span>
          </div>

          <CharTile ch="ε" color={C.muted} x={240} y={365} size={78} dim />
          <CharTile ch="ε" color={C.muted} x={410} y={365} size={78} dim />
          <CharTile ch="b" idx={0} color={C.s} x={580} y={365} size={88} glow={b2FinalB > 0.5} />

          <CharTile ch="a*" color={C.star} x={240} y={565} size={86} dim={b2Skip1 > 0.6} />
          <CharTile ch="c*" color={C.star} x={410} y={565} size={86} dim={b2Skip2 > 0.6} />
          <CharTile ch="b" color={C.p} x={580} y={565} size={86} glow={b2FinalB > 0.5} />

          <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
            <QuadArrow
              p0={{ x: 240, y: 612 }}
              p1={{ x: 325, y: 685 }}
              p2={{ x: 406, y: 614 }}
              progress={b2Skip1}
              color={C.star}
              strokeWidth={2.8}
              dashed
              label="0× skip"
              labelOffset={{ x: 0, y: 12 }}
            />
            <QuadArrow
              p0={{ x: 414, y: 612 }}
              p1={{ x: 495, y: 685 }}
              p2={{ x: 576, y: 614 }}
              progress={b2Skip2}
              color={C.star}
              strokeWidth={2.8}
              dashed
              label="0× skip"
              labelOffset={{ x: 0, y: 12 }}
            />
            <StraightArrow
              p0={{ x: 580, y: 518 }}
              p1={{ x: 580, y: 414 }}
              progress={b2FinalB}
              color={C.ok}
              strokeWidth={3.6}
              label="match ✓"
              glow
            />
          </svg>

          <div
            style={{
              position: 'absolute',
              left: 110,
              top: 720,
              width: 620,
              fontSize: 20,
              color: C.muted,
              lineHeight: 1.5,
              opacity: b2FinalB,
            }}
          >
            Leading stars vanish cleanly via <span style={{ color: C.star, fontFamily: FONT.mono, fontWeight: 700 }}>0×</span> skips — so both{' '}
            <span style={{ color: C.p, fontFamily: FONT.mono }}>a*</span> and{' '}
            <span style={{ color: C.p, fontFamily: FONT.mono }}>c*</span> match empty string{' '}
            <span style={{ fontFamily: FONT.mono, color: C.neutral }}>ε</span>.
          </div>

          {/* Divider */}
          <div
            style={{
              position: 'absolute',
              left: 880,
              top: 200,
              bottom: 120,
              width: 1,
              background: C.border,
              opacity: b2RightIn,
            }}
          />

          {/* RIGHT: Repeated Stars / Backtrack Bomb Preview */}
          <div style={{ position: 'absolute', inset: 0, opacity: b2RightIn }}>
            <div
              style={{
                position: 'absolute',
                left: 980,
                top: 200,
                fontSize: 24,
                fontWeight: 700,
                color: C.bad,
              }}
            >
              Repeated Stars &amp; Ambiguous Splits
            </div>

            <div style={{ position: 'absolute', left: 980, top: 268 }}>
              <KaTeX
                tex={`${T.s()} = ${T.s('\\text{"aaaaaaab"}')}, \\quad ${T.p()} = ${T.p('a')}${T.star()}${T.p('a')}${T.star()}${T.p('a')}${T.star()}${T.p('c')}`}
                size={30}
              />
            </div>

            {/* Fan of competing split arrows showing exponential ambiguity */}
            <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
              {[
                { x2: 1080, lbl: '0, 0, 7' },
                { x2: 1260, lbl: '2, 3, 2' },
                { x2: 1440, lbl: '4, 1, 2' },
                { x2: 1620, lbl: '1, 5, 1' },
              ].map((b, idx) => (
                <QuadArrow
                  key={b.lbl}
                  p0={{ x: 1350, y: 365 }}
                  p1={{ x: (1350 + b.x2) / 2, y: 455 }}
                  p2={{ x: b.x2, y: 555 }}
                  progress={clamp01((b2Fan - idx * 0.1) * 1.4)}
                  color={C.bad}
                  strokeWidth={2.5}
                  dashed
                  label={b.lbl}
                  labelFontSize={13}
                />
              ))}
            </svg>

            <div
              style={{
                position: 'absolute',
                left: 980,
                top: 590,
                width: 740,
                fontSize: 22,
                color: C.neutral,
                lineHeight: 1.55,
                opacity: b2Fan,
              }}
            >
              How many <span style={{ color: C.s, fontFamily: FONT.mono }}>&apos;a&apos;</span>s belong to each{' '}
              <span style={{ color: C.star, fontFamily: FONT.mono }}>a*</span>? You can&apos;t decide locally — every star creates a genuine fork:
              <div style={{ marginTop: 14, display: 'flex', gap: 28, fontFamily: FONT.mono, fontSize: 20 }}>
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
