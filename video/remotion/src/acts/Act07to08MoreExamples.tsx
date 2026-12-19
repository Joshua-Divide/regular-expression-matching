import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C, FONT, easeInOutCubic, easeOutCubic, lerp, prog } from '../theme';
import { T } from '../semanticTex';
import type { BeatMeta } from '../components/CinemaStage';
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
        boxShadow: active ? `0 0 26px ${accent}2E` : '0 8px 20px rgba(0, 0, 0, 0.35)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: dim ? opacity * 0.35 : opacity,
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
          background: accent,
          opacity: active ? 1 : 0.65,
        }}
      />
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

// High-Contrast Editorial Tag Pill (dark neutral capsule + colored indicator dot + ivory ink)
const TagPill: React.FC<{
  text: string;
  accent: string;
  x: number;
  y: number;
  opacity?: number;
  fontSize?: number;
}> = ({ text, accent, x, y, opacity = 1, fontSize = 18 }) => {
  if (opacity <= 0.01) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: 'translate(-50%, -50%)',
        display: 'inline-flex',
        alignItems: 'center',
        gap: 9,
        padding: '7px 16px',
        borderRadius: 999,
        background: C.pillBg,
        border: `1.5px solid ${accent}`,
        boxShadow: '0 6px 18px rgba(0, 0, 0, 0.38)',
        opacity,
        whiteSpace: 'nowrap',
      }}
    >
      <span
        style={{
          width: 8,
          height: 8,
          borderRadius: 99,
          background: accent,
          flexShrink: 0,
        }}
      />
      <span
        style={{
          fontFamily: FONT.mono,
          fontSize,
          fontWeight: 700,
          color: C.ivory,
          lineHeight: 1,
        }}
      >
        {text}
      </span>
    </div>
  );
};

// Dynamic beat-relative progress helper (stays 100% synced regardless of exact audio length)
const beatStep = (
  frame: number,
  beatStart: number,
  beatDur: number,
  frac: number,
  maxAnimFrames = 42
): number => {
  const start = beatStart + Math.round(beatDur * frac);
  const dur = Math.max(18, Math.min(maxAnimFrames, Math.round(beatDur * 0.12)));
  return easeOutCubic(prog(frame, start, dur));
};

// ═════════════════════════════════════════════════════════════════════════════
// ACT 7: DEEP MULTI-STAR WALKTHROUGHS & SELECTIVE COLLAPSES (3 Beats)
// ═════════════════════════════════════════════════════════════════════════════
export const Act07DeepMultiStar: React.FC<{ beats: BeatMeta[] }> = ({ beats }) => {
  const frame = useCurrentFrame();

  const b0 = beats[0]?.localStartFrame ?? 8;
  const b1 = beats[1]?.localStartFrame ?? 560;
  const b2 = beats[2]?.localStartFrame ?? 1140;

  const d0 = Math.max(120, (beats[0]?.localEndFrame ?? b1 - 8) - b0);
  const d1 = Math.max(120, (beats[1]?.localEndFrame ?? b2 - 8) - b1);
  const d2 = Math.max(120, (beats[2]?.localEndFrame ?? b2 + 560) - b2);

  // Beat crossfades
  const b0Out = 1 - easeInOutCubic(prog(frame, b1 - 32, 32));
  const b1In = easeOutCubic(prog(frame, b1, 34));
  const b1Out = 1 - easeInOutCubic(prog(frame, b2 - 32, 32));
  const b1Op = b1In * b1Out;
  const b2In = easeOutCubic(prog(frame, b2, 34));

  // Beat 0: Multi-Star Coordination ("aabcbcb" vs "a*.*b*c*b" -> TRUE)
  const m0_aStar = beatStep(frame, b0, d0, 0.12, 40);
  const m0_dotStar = beatStep(frame, b0, d0, 0.28, 42);
  const m0_bSkip = beatStep(frame, b0, d0, 0.44, 42);
  const m0_cStar = beatStep(frame, b0, d0, 0.58, 38);
  const m0_tailB = beatStep(frame, b0, d0, 0.70, 38);

  // Beat 1: Interior Anchor Split ("abcbccba" vs "a.*b*c.*a" -> TRUE)
  const m1_cands = beatStep(frame, b1, d1, 0.14, 40);
  const m1_anchor = beatStep(frame, b1, d1, 0.36, 42);
  const m1_left = beatStep(frame, b1, d1, 0.50, 42);
  const m1_skipB = beatStep(frame, b1, d1, 0.60, 40);
  const m1_right = beatStep(frame, b1, d1, 0.70, 42);

  // Beat 2: Mandatory Tail Yield ("aaaab" vs "a*a*b*c*b" -> TRUE)
  const m2_aaaa = beatStep(frame, b2, d2, 0.14, 42);
  const m2_skipB = beatStep(frame, b2, d2, 0.34, 42);
  const m2_skipC = beatStep(frame, b2, d2, 0.52, 42);
  const m2_tailB = beatStep(frame, b2, d2, 0.68, 40);

  const S0_CHARS = ['a', 'a', 'b', 'c', 'b', 'c', 'b'];
  const S1_CHARS = ['a', 'b', 'c', 'b', 'c', 'c', 'b', 'a'];
  const S2_CHARS = ['a', 'a', 'a', 'a', 'b'];

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {/* BEAT 0: MULTI-STAR COORDINATION ("aabcbcb" vs "a*.*b*c*b" -> TRUE) */}
      {b0Out > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: b0Out }}>
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 46,
              textAlign: 'center',
              fontFamily: FONT.serif,
              fontSize: 52,
              fontWeight: 600,
              color: C.ivory,
            }}
          >
            Deep Walkthrough 1 · Multi-Star Coordination
          </div>

          <div style={{ position: 'absolute', left: 0, right: 0, top: 122, textAlign: 'center' }}>
            <KaTeX
              tex={`${T.s()} = ${T.s('\\text{"aabcbcb"}')}, \\qquad ${T.p()} = ${T.p('a')}${T.star()}${T.p('.')}${T.star()}${T.p('b')}${T.star()}${T.p('c')}${T.star()}${T.ok('b')} \\implies ${T.ok()}`}
              size={38}
            />
          </div>

          {/* Row 1: s = "aabcbcb" (7 crisp tiles, x = 300..1620, pitch = 220) */}
          <div
            style={{
              position: 'absolute',
              left: 118,
              top: 312,
              fontFamily: FONT.mono,
              fontSize: 28,
              fontWeight: 700,
              color: C.s,
            }}
          >
            s
          </div>
          {S0_CHARS.map((ch, idx) => {
            const x = 300 + idx * 220;
            const isAA = idx <= 1;
            const isBCB = idx >= 2 && idx <= 4;
            const isC = idx === 5;
            const isTailB = idx === 6;
            const accent = isAA
              ? C.s
              : isBCB
              ? C.p
              : isC
              ? C.p
              : C.ok;
            const active =
              (isAA && m0_aStar > 0.35) ||
              (isBCB && m0_dotStar > 0.35) ||
              (isC && m0_cStar > 0.35) ||
              (isTailB && m0_tailB > 0.35);
            return <Tile key={`b0-s-${idx}`} ch={ch} idx={idx} accent={accent} x={x} y={330} size={118} active={active} />;
          })}

          {/* Capsule 1: a* spans "aa" (idx 0..1, x = 300..520) */}
          <div
            style={{
              position: 'absolute',
              left: 300 - 72,
              top: 254,
              width: lerp(144, 364, m0_aStar),
              height: 152,
              borderRadius: 24,
              border: `3px solid ${C.s}`,
              background: `${C.s}0E`,
              opacity: m0_aStar,
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: -36,
                left: -20,
                right: -20,
                textAlign: 'center',
                fontFamily: FONT.mono,
                fontSize: 19,
                fontWeight: 700,
                color: C.s,
                whiteSpace: 'nowrap',
              }}
            >
              a* spans &quot;aa&quot;
            </div>
          </div>

          {/* Capsule 2: .* spans "bcb" (idx 2..4, x = 740..1180) */}
          <div
            style={{
              position: 'absolute',
              left: 740 - 72,
              top: 254,
              width: lerp(144, 584, m0_dotStar),
              height: 152,
              borderRadius: 24,
              border: `3px solid ${C.p}`,
              background: `${C.p}0E`,
              opacity: m0_dotStar,
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: -36,
                left: -20,
                right: -20,
                textAlign: 'center',
                fontFamily: FONT.mono,
                fontSize: 19,
                fontWeight: 700,
                color: C.p,
                whiteSpace: 'nowrap',
              }}
            >
              .* spans mixed &quot;bcb&quot;
            </div>
          </div>

          {/* Row 2: p = "a*.*b*c*b" (5 atomic tiles) */}
          <div
            style={{
              position: 'absolute',
              left: 118,
              top: 608,
              fontFamily: FONT.mono,
              fontSize: 28,
              fontWeight: 700,
              color: C.p,
            }}
          >
            p
          </div>
          <Tile ch="a*" accent={C.s} x={410} y={626} size={118} active={m0_aStar > 0.35} />
          <Tile ch=".*" accent={C.p} x={920} y={626} size={118} active={m0_dotStar > 0.35} />
          <Tile ch="b*" accent={C.star} x={1170} y={626} size={118} dim={m0_bSkip > 0.45} />
          <Tile ch="c*" accent={C.p} x={1400} y={626} size={118} active={m0_cStar > 0.35} />
          <Tile ch="b" accent={C.ok} x={1620} y={626} size={118} active={m0_tailB > 0.35} />

          {/* Beat 0 Arrows */}
          <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
            <StraightArrow
              p0={{ x: 410, y: 558 }}
              p1={{ x: 410, y: 414 }}
              progress={m0_aStar}
              color={C.s}
              strokeWidth={4.4}
              headSize={15}
              label='2× "aa"'
              labelOffset={{ x: -94, y: 0 }}
              labelFontSize={18}
              glow
            />
            <StraightArrow
              p0={{ x: 920, y: 558 }}
              p1={{ x: 955, y: 414 }}
              progress={m0_dotStar}
              color={C.p}
              strokeWidth={4.4}
              headSize={15}
              label='3× "bcb"'
              labelOffset={{ x: -104, y: 0 }}
              labelFontSize={18}
              glow
            />
            <QuadArrow
              p0={{ x: 978, y: 694 }}
              p1={{ x: 1170, y: 794 }}
              p2={{ x: 1346, y: 694 }}
              progress={m0_bSkip}
              color={C.star}
              strokeWidth={4.2}
              headSize={15}
              dashed
              label="b* = 0× skip"
              labelOffset={{ x: 0, y: 34 }}
              labelFontSize={18}
              glow
            />
            <StraightArrow
              p0={{ x: 1400, y: 558 }}
              p1={{ x: 1400, y: 398 }}
              progress={m0_cStar}
              color={C.p}
              strokeWidth={4.4}
              headSize={15}
              label="1× 'c'"
              labelOffset={{ x: -84, y: 0 }}
              labelFontSize={18}
              glow
            />
            <StraightArrow
              p0={{ x: 1620, y: 558 }}
              p1={{ x: 1620, y: 398 }}
              progress={m0_tailB}
              color={C.ok}
              strokeWidth={4.5}
              headSize={15}
              label="tail 'b' ✓"
              labelOffset={{ x: 110, y: 0 }}
              labelFontSize={18}
              glow
            />
          </svg>

          {/* Bottom Synthesis Banner */}
          <div
            style={{
              position: 'absolute',
              left: 110,
              right: 110,
              top: 836,
              padding: '22px 40px',
              borderRadius: 20,
              background: C.surfaceHi,
              border: `1.5px solid ${C.borderHi}`,
              borderLeft: `6px solid ${C.ok}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              opacity: m0_tailB,
              transform: `translateY(${lerp(14, 0, m0_tailB)}px)`,
            }}
          >
            <KaTeX
              tex={`${T.p('a')}${T.star()} = ${T.s('\\text{"aa"}')},\\quad ${T.p('.')}${T.star()} = ${T.s('\\text{"bcb"}')},\\quad ${T.p('b')}${T.star()} = \\varepsilon,\\quad ${T.p('c')}${T.star()} = ${T.s('\\text{"c"}')},\\quad ${T.p('b')} = ${T.ok('\\text{"b"}')}`}
              size={27}
              display={false}
            />
            <div style={{ fontFamily: FONT.mono, fontSize: 34, fontWeight: 700, color: C.ok }}>TRUE</div>
          </div>
        </div>
      )}

      {/* BEAT 1: INTERIOR ANCHOR SPLIT ("abcbccba" vs "a.*b*c.*a" -> TRUE) */}
      {b1Op > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: b1Op }}>
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 44,
              textAlign: 'center',
              fontFamily: FONT.serif,
              fontSize: 52,
              fontWeight: 600,
              color: C.ivory,
            }}
          >
            Deep Walkthrough 2 · Interior Anchor Split
          </div>

          <div style={{ position: 'absolute', left: 0, right: 0, top: 108, textAlign: 'center' }}>
            <KaTeX
              tex={`${T.s()} = ${T.s('\\text{"abcbccba"}')}, \\qquad ${T.p()} = ${T.p('a')}${T.p('.')}${T.star()}${T.p('b')}${T.star()}${T.ok('c')}${T.p('.')}${T.star()}${T.p('a')} \\implies ${T.ok()}`}
              size={38}
            />
          </div>

          {/* 3 Candidate 'c' Callout Pills (indices 2, 4, 5) above Row 1 */}
          <TagPill
            text={m1_anchor > 0.5 ? 'c[2] (alt)' : 'c[2] ?'}
            accent={C.p}
            x={654}
            y={240}
            opacity={m1_cands * (1 - 0.45 * m1_anchor)}
            fontSize={16}
          />
          <TagPill
            text={m1_anchor > 0.45 ? '▼ anchor c[4] ✓' : 'c[4] ?'}
            accent={m1_anchor > 0.45 ? C.ok : C.p}
            x={1062}
            y={240}
            opacity={m1_cands}
            fontSize={16}
          />
          <TagPill
            text={m1_anchor > 0.5 ? 'c[5] (alt)' : 'c[5] ?'}
            accent={C.p}
            x={1276}
            y={240}
            opacity={m1_cands * (1 - 0.45 * m1_anchor)}
            fontSize={16}
          />

          {/* Row 1: 8 full-width tiles of s = "abcbccba" (x = 246..1674, pitch = 204) */}
          <div
            style={{
              position: 'absolute',
              left: 96,
              top: 324,
              fontFamily: FONT.mono,
              fontSize: 28,
              fontWeight: 700,
              color: C.s,
            }}
          >
            s
          </div>
          {S1_CHARS.map((ch, idx) => {
            const x = 246 + idx * 204;
            const isCandidateC = idx === 2 || idx === 4 || idx === 5;
            const isWinC = idx === 4;
            const isEdgeA = idx === 0 || idx === 7;
            const isLeftSpan = idx >= 1 && idx <= 3;
            const isRightSpan = idx >= 5 && idx <= 6;

            let accent: string = C.s;
            if (isWinC && m1_anchor > 0.35) accent = C.ok;
            else if (isCandidateC && m1_cands > 0.3 && m1_anchor < 0.5) accent = C.p;
            else if (isEdgeA && (idx === 0 ? m1_left > 0.35 : m1_right > 0.35)) accent = C.ok;
            else if (isLeftSpan && m1_left > 0.35) accent = C.p;
            else if (isRightSpan && m1_right > 0.35) accent = C.p;

            const active =
              (isCandidateC && m1_cands > 0.3) ||
              (isWinC && m1_anchor > 0.3) ||
              ((idx === 0 || isLeftSpan) && m1_left > 0.35) ||
              ((idx === 7 || isRightSpan) && m1_right > 0.35);

            return <Tile key={`b1-s-${idx}`} ch={ch} idx={idx} accent={accent} x={x} y={342} size={112} active={active} />;
          })}

          {/* Capsule 1: .* spans "bcb" (idx 1..3, x = 450..858) */}
          <div
            style={{
              position: 'absolute',
              left: 450 - 68,
              top: 268,
              width: lerp(136, 544, m1_left),
              height: 148,
              borderRadius: 24,
              border: `3px solid ${C.p}`,
              background: `${C.p}0E`,
              opacity: m1_left,
              pointerEvents: 'none',
            }}
          />

          {/* Capsule 2: .* spans "cb" (idx 5..6, x = 1266..1470) */}
          <div
            style={{
              position: 'absolute',
              left: 1266 - 68,
              top: 268,
              width: lerp(136, 340, m1_right),
              height: 148,
              borderRadius: 24,
              border: `3px solid ${C.p}`,
              background: `${C.p}0E`,
              opacity: m1_right,
              pointerEvents: 'none',
            }}
          />

          {/* Row 2: 6 pattern atoms of p = "a.*b*c.*a" */}
          <div
            style={{
              position: 'absolute',
              left: 96,
              top: 608,
              fontFamily: FONT.mono,
              fontSize: 28,
              fontWeight: 700,
              color: C.p,
            }}
          >
            p
          </div>
          <Tile ch="a" accent={C.ok} x={246} y={626} size={110} active={m1_left > 0.35} />
          <Tile ch=".*" accent={C.p} x={605} y={626} size={110} active={m1_left > 0.35} />
          <Tile ch="b*" accent={C.star} x={845} y={626} size={110} dim={m1_skipB > 0.45} />
          <Tile ch="c" accent={C.ok} x={1062} y={626} size={110} active={m1_anchor > 0.35} />
          <Tile ch=".*" accent={C.p} x={1368} y={626} size={110} active={m1_right > 0.35} />
          <Tile ch="a" accent={C.ok} x={1674} y={626} size={110} active={m1_right > 0.35} />

          {/* Beat 1 Arrows */}
          <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
            <StraightArrow
              p0={{ x: 246, y: 560 }}
              p1={{ x: 246, y: 408 }}
              progress={m1_left}
              color={C.ok}
              strokeWidth={4.2}
              headSize={15}
              label="1× 'a'"
              labelOffset={{ x: -82, y: 0 }}
              labelFontSize={18}
              glow
            />
            <StraightArrow
              p0={{ x: 605, y: 560 }}
              p1={{ x: 648, y: 424 }}
              progress={m1_left}
              color={C.p}
              strokeWidth={4.4}
              headSize={15}
              label='.* = "bcb"'
              labelOffset={{ x: -110, y: 0 }}
              labelFontSize={18}
              glow
            />
            <QuadArrow
              p0={{ x: 662, y: 688 }}
              p1={{ x: 852, y: 788 }}
              p2={{ x: 1006, y: 688 }}
              progress={m1_skipB}
              color={C.star}
              strokeWidth={4.2}
              headSize={15}
              dashed
              label="b* = 0× skip"
              labelOffset={{ x: 0, y: 36 }}
              labelFontSize={18}
              glow
            />
            <StraightArrow
              p0={{ x: 1062, y: 560 }}
              p1={{ x: 1062, y: 408 }}
              progress={m1_anchor}
              color={C.ok}
              strokeWidth={4.6}
              headSize={16}
              label="anchor c[4]"
              labelOffset={{ x: -118, y: 0 }}
              labelFontSize={18}
              glow
            />
            <StraightArrow
              p0={{ x: 1368, y: 560 }}
              p1={{ x: 1368, y: 424 }}
              progress={m1_right}
              color={C.p}
              strokeWidth={4.4}
              headSize={15}
              label='.* = "cb"'
              labelOffset={{ x: -104, y: 0 }}
              labelFontSize={18}
              glow
            />
            <StraightArrow
              p0={{ x: 1674, y: 560 }}
              p1={{ x: 1674, y: 408 }}
              progress={m1_right}
              color={C.ok}
              strokeWidth={4.2}
              headSize={15}
              label="tail 'a' ✓"
              labelOffset={{ x: 104, y: 0 }}
              labelFontSize={18}
              glow
            />
          </svg>

          {/* Bottom Insight Banner */}
          <div
            style={{
              position: 'absolute',
              left: 96,
              right: 96,
              top: 830,
              padding: '22px 38px',
              borderRadius: 20,
              background: C.surfaceHi,
              border: `1.5px solid ${C.borderHi}`,
              borderLeft: `6px solid ${C.ok}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 32,
              opacity: m1_cands,
            }}
          >
            <div style={{ fontSize: 22, color: C.ivory, lineHeight: 1.45, maxWidth: 940 }}>
              Three <span style={{ fontFamily: FONT.mono, color: C.p, fontWeight: 700 }}>&apos;c&apos;</span> indices (2, 4, 5) defeat greedy scans — the 2-choice model evaluates every interior split and locks onto{' '}
              <strong style={{ color: C.ok }}>c[4]</strong>!
            </div>
            <KaTeX
              tex={`${T.s('\\text{"a"}')} + ${T.p('\\text{"bcb"}')} + \\varepsilon + ${T.ok('\\text{"c"}')} + ${T.p('\\text{"cb"}')} + ${T.s('\\text{"a"}')} \\implies ${T.ok()}`}
              size={24}
              display={false}
            />
          </div>
        </div>
      )}

      {/* BEAT 2: MANDATORY TAIL YIELD ("aaaab" vs "a*a*b*c*b" -> TRUE) */}
      {b2In > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: b2In }}>
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 46,
              textAlign: 'center',
              fontFamily: FONT.serif,
              fontSize: 52,
              fontWeight: 600,
              color: C.ivory,
            }}
          >
            Deep Walkthrough 3 · Mandatory Tail Yield
          </div>

          <div style={{ position: 'absolute', left: 0, right: 0, top: 112, textAlign: 'center' }}>
            <KaTeX
              tex={`${T.s()} = ${T.s('\\text{"aaaab"}')}, \\qquad ${T.p()} = ${T.p('a')}${T.star()}${T.p('a')}${T.star()}${T.p('b')}${T.star()}${T.p('c')}${T.star()}${T.ok('b')} \\implies ${T.ok()}`}
              size={39}
            />
          </div>

          {/* Row 1: 5 symmetric tiles of s = "aaaab" (x = 390, 675, 960, 1245, 1530) */}
          <div
            style={{
              position: 'absolute',
              left: 164,
              top: 312,
              fontFamily: FONT.mono,
              fontSize: 28,
              fontWeight: 700,
              color: C.s,
            }}
          >
            s
          </div>
          {S2_CHARS.map((ch, idx) => {
            const x = 390 + idx * 285;
            const isB = idx === 4;
            return (
              <Tile
                key={`b2-s-${idx}`}
                ch={ch}
                idx={idx}
                accent={isB ? C.ok : C.s}
                x={x}
                y={330}
                size={120}
                active={isB ? m2_tailB > 0.35 : m2_aaaa > 0.35}
              />
            );
          })}

          {/* Capsule around "aaaa" (idx 0..3, x = 390..1245) */}
          <div
            style={{
              position: 'absolute',
              left: 390 - 72,
              top: 254,
              width: lerp(144, 999, m2_aaaa),
              height: 152,
              borderRadius: 24,
              border: `3px solid ${C.s}`,
              background: `${C.s}0E`,
              opacity: m2_aaaa,
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: -38,
                left: 0,
                right: 0,
                textAlign: 'center',
                fontFamily: FONT.mono,
                fontSize: 20,
                fontWeight: 700,
                color: C.s,
                whiteSpace: 'nowrap',
              }}
            >
              a*a* absorbs &quot;aaaa&quot; (any split summing to 4)
            </div>
          </div>

          {/* Row 2: 5 symmetric atoms of p = "a*a*b*c*b" */}
          <div
            style={{
              position: 'absolute',
              left: 164,
              top: 602,
              fontFamily: FONT.mono,
              fontSize: 28,
              fontWeight: 700,
              color: C.p,
            }}
          >
            p
          </div>
          <Tile ch="a*" accent={C.s} x={390} y={620} size={118} active={m2_aaaa > 0.35} />
          <Tile ch="a*" accent={C.s} x={675} y={620} size={118} active={m2_aaaa > 0.35} />
          <Tile ch="b*" accent={C.star} x={960} y={620} size={118} dim={m2_skipB > 0.45} />
          <Tile ch="c*" accent={C.star} x={1245} y={620} size={118} dim={m2_skipC > 0.45} />
          <Tile ch="b" accent={C.ok} x={1530} y={620} size={118} active={m2_tailB > 0.35} />

          {/* Beat 2 Arrows */}
          <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
            <StraightArrow
              p0={{ x: 390, y: 552 }}
              p1={{ x: 390, y: 416 }}
              progress={m2_aaaa}
              color={C.s}
              strokeWidth={4.4}
              headSize={15}
              label='e.g. "aa"'
              labelOffset={{ x: -102, y: 0 }}
              labelFontSize={18}
              glow
            />
            <StraightArrow
              p0={{ x: 675, y: 552 }}
              p1={{ x: 675, y: 416 }}
              progress={m2_aaaa}
              color={C.s}
              strokeWidth={4.4}
              headSize={15}
              label='e.g. "aa"'
              labelOffset={{ x: 102, y: 0 }}
              labelFontSize={18}
              glow
            />
            {/* Chained violet 0× skip arch 1 underneath b* */}
            <QuadArrow
              p0={{ x: 736, y: 678 }}
              p1={{ x: 920, y: 796 }}
              p2={{ x: 1100, y: 686 }}
              progress={m2_skipB}
              color={C.star}
              strokeWidth={4.2}
              headSize={15}
              dashed
              label="b* = 0× skip"
              labelOffset={{ x: 0, y: 36 }}
              labelFontSize={18}
              glow
            />
            {/* Chained violet 0× skip arch 2 underneath c* -> lands at literal 'b' */}
            <QuadArrow
              p0={{ x: 1108, y: 686 }}
              p1={{ x: 1285, y: 796 }}
              p2={{ x: 1462, y: 676 }}
              progress={m2_skipC}
              color={C.star}
              strokeWidth={4.2}
              headSize={15}
              dashed
              label="c* = 0× skip"
              labelOffset={{ x: 0, y: 36 }}
              labelFontSize={18}
              glow
            />
            <StraightArrow
              p0={{ x: 1530, y: 552 }}
              p1={{ x: 1530, y: 400 }}
              progress={m2_tailB}
              color={C.ok}
              strokeWidth={4.6}
              headSize={16}
              label="tail 'b' ✓"
              labelOffset={{ x: 112, y: 0 }}
              labelFontSize={19}
              glow
            />
          </svg>

          {/* Bottom Synthesis Banner */}
          <div
            style={{
              position: 'absolute',
              left: 110,
              right: 110,
              top: 836,
              padding: '22px 40px',
              borderRadius: 20,
              background: C.surfaceHi,
              border: `1.5px solid ${C.borderHi}`,
              borderLeft: `6px solid ${C.ok}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 36,
              opacity: m2_tailB,
              transform: `translateY(${lerp(14, 0, m2_tailB)}px)`,
            }}
          >
            <div style={{ fontSize: 23, color: C.ivory, lineHeight: 1.48, maxWidth: 1120 }}>
              Even though <span style={{ fontFamily: FONT.mono, color: C.star, fontWeight: 700 }}>b*</span> could eat{' '}
              <span style={{ fontFamily: FONT.mono, color: C.s }}>&apos;b&apos;</span>, BOTH{' '}
              <span style={{ fontFamily: FONT.mono, color: C.star, fontWeight: 700 }}>b*</span> and{' '}
              <span style={{ fontFamily: FONT.mono, color: C.star, fontWeight: 700 }}>c*</span> must chain{' '}
              <strong style={{ color: C.ivory }}>0× skips</strong> so mandatory tail{' '}
              <strong style={{ color: C.ok }}>&apos;b&apos;</strong> claims s[4]!
            </div>
            <KaTeX
              tex={`${T.p('b')}${T.star()} = ${T.p('c')}${T.star()} = \\varepsilon \\implies ${T.ok()}`}
              size={28}
              display={false}
            />
          </div>
        </div>
      )}
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// ACT 8: DECEPTIVE FALSE POSITIVES & BOUNDARY AUDITS (3 Beats)
// ═════════════════════════════════════════════════════════════════════════════
export const Act08FalsePositives: React.FC<{ beats: BeatMeta[] }> = ({ beats }) => {
  const frame = useCurrentFrame();

  const b0 = beats[0]?.localStartFrame ?? 8;
  const b1 = beats[1]?.localStartFrame ?? 540;
  const b2 = beats[2]?.localStartFrame ?? 1120;

  const d0 = Math.max(120, (beats[0]?.localEndFrame ?? b1 - 8) - b0);
  const d1 = Math.max(120, (beats[1]?.localEndFrame ?? b2 - 8) - b1);
  const d2 = Math.max(120, (beats[2]?.localEndFrame ?? b2 + 540) - b2);

  // Beat crossfades
  const b0Out = 1 - easeInOutCubic(prog(frame, b1 - 32, 32));
  const b1In = easeOutCubic(prog(frame, b1, 34));
  const b1Out = 1 - easeInOutCubic(prog(frame, b2 - 32, 32));
  const b1Op = b1In * b1Out;
  const b2In = easeOutCubic(prog(frame, b2, 34));

  // Beat 0: Deceptive Tail Mismatch ("aaab" vs "a*b*a" -> FALSE)
  const f0_aSpan = beatStep(frame, b0, d0, 0.14, 42);
  const f0_bMatch = beatStep(frame, b0, d0, 0.34, 40);
  const f0_starve = beatStep(frame, b0, d0, 0.56, 42);

  // Beat 1: Min-Length Trio (3 Equal Columns)
  const f1_c1 = beatStep(frame, b1, d1, 0.12, 42);
  const f1_c2 = beatStep(frame, b1, d1, 0.38, 42);
  const f1_c3 = beatStep(frame, b1, d1, 0.64, 42);

  // Beat 2: Both Endpoints Anchored (2 Halves)
  const f2_leftKill = beatStep(frame, b2, d2, 0.16, 42);
  const f2_rightIn = beatStep(frame, b2, d2, 0.42, 40);
  const f2_rightMatch = beatStep(frame, b2, d2, 0.52, 40);
  const f2_rightOrphan = beatStep(frame, b2, d2, 0.68, 42);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {/* BEAT 0: DECEPTIVE TAIL MISMATCH ("aaab" vs "a*b*a" -> FALSE) */}
      {b0Out > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: b0Out }}>
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 46,
              textAlign: 'center',
              fontFamily: FONT.serif,
              fontSize: 52,
              fontWeight: 600,
              color: C.ivory,
            }}
          >
            False Positive 1 · Deceptive Tail Mismatch
          </div>

          <div style={{ position: 'absolute', left: 0, right: 0, top: 112, textAlign: 'center' }}>
            <KaTeX
              tex={`${T.s()} = ${T.s('\\text{"aaab"}')}, \\qquad ${T.p()} = ${T.p('a')}${T.star()}${T.p('b')}${T.star()}${T.bad('a')} \\implies ${T.bad()}`}
              size={40}
            />
          </div>

          {/* Vertical END OF STRING (EOF) Wall */}
          <div
            style={{
              position: 'absolute',
              left: 1190,
              top: 236,
              height: 484,
              borderLeft: `3px dashed ${C.bad}`,
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: 14,
                top: -4,
                fontFamily: FONT.mono,
                fontSize: 18,
                fontWeight: 700,
                color: C.bad,
                whiteSpace: 'nowrap',
              }}
            >
              END OF STRING (i = m)
            </div>
          </div>

          {/* Row 1: "aaab" (uniform pitch = 220) + EOF Ghost ∅ */}
          <div
            style={{
              position: 'absolute',
              left: 170,
              top: 332,
              fontFamily: FONT.mono,
              fontSize: 28,
              fontWeight: 700,
              color: C.s,
            }}
          >
            s
          </div>
          {['a', 'a', 'a', 'b'].map((ch, idx) => {
            const x = 360 + idx * 220;
            const isB = idx === 3;
            return (
              <Tile
                key={`fp0-s-${idx}`}
                ch={ch}
                idx={idx}
                accent={isB ? C.ok : C.s}
                x={x}
                y={350}
                size={124}
                active={isB ? f0_bMatch > 0.35 : f0_aSpan > 0.35}
              />
            );
          })}

          {/* Capsule around "aaa" (idx 0..2, x = 360..800) */}
          <div
            style={{
              position: 'absolute',
              left: 360 - 76,
              top: 274,
              width: lerp(152, 592, f0_aSpan),
              height: 152,
              borderRadius: 24,
              border: `3px solid ${C.s}`,
              background: `${C.s}0E`,
              opacity: f0_aSpan,
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: -36,
                left: 0,
                right: 0,
                textAlign: 'center',
                fontFamily: FONT.mono,
                fontSize: 19,
                fontWeight: 700,
                color: C.s,
                whiteSpace: 'nowrap',
              }}
            >
              a* covers &quot;aaa&quot;
            </div>
          </div>

          {/* EOF Ghost Tile ∅ */}
          <div
            style={{
              position: 'absolute',
              left: 1490 - 90,
              top: 256,
              width: 180,
              textAlign: 'center',
              fontFamily: FONT.mono,
              fontSize: 18,
              fontWeight: 700,
              color: C.bad,
              opacity: f0_starve,
            }}
          >
            EOF (∅)
          </div>
          <Tile ch="∅" accent={C.bad} x={1490} y={350} size={124} active dashed opacity={f0_starve} />

          {/* Row 2: p = "a*b*a" */}
          <div
            style={{
              position: 'absolute',
              left: 170,
              top: 632,
              fontFamily: FONT.mono,
              fontSize: 28,
              fontWeight: 700,
              color: C.p,
            }}
          >
            p
          </div>
          <Tile ch="a*" accent={C.s} x={580} y={650} size={124} active={f0_aSpan > 0.35} />
          <Tile ch="b*" accent={C.ok} x={1020} y={650} size={124} active={f0_bMatch > 0.35} />
          <Tile ch="a" accent={C.bad} x={1490} y={650} size={124} active={f0_starve > 0.3} />

          {/* Beat 0 Arrows */}
          <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
            <StraightArrow
              p0={{ x: 580, y: 578 }}
              p1={{ x: 580, y: 434 }}
              progress={f0_aSpan}
              color={C.s}
              strokeWidth={4.5}
              headSize={16}
              label='3× "aaa"'
              labelOffset={{ x: -108, y: 0 }}
              labelFontSize={19}
              glow
            />
            <StraightArrow
              p0={{ x: 1020, y: 578 }}
              p1={{ x: 1020, y: 422 }}
              progress={f0_bMatch}
              color={C.ok}
              strokeWidth={4.5}
              headSize={16}
              label="1× 'b'"
              labelOffset={{ x: -94, y: 0 }}
              labelFontSize={19}
              glow
            />
            <StraightArrow
              p0={{ x: 1490, y: 578 }}
              p1={{ x: 1490, y: 422 }}
              progress={f0_starve}
              color={C.bad}
              strokeWidth={4.8}
              headSize={16}
              dashed
              label="starved 'a'!"
              labelOffset={{ x: 126, y: 0 }}
              labelFontSize={20}
              glow
            />
          </svg>

          {/* Bottom Verdict Card */}
          <div
            style={{
              position: 'absolute',
              left: 120,
              right: 120,
              top: 790,
              padding: '26px 40px',
              borderRadius: 20,
              background: C.surfaceHi,
              border: `1.5px solid ${C.borderHi}`,
              borderLeft: `6px solid ${C.bad}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 36,
              opacity: f0_starve,
              transform: `translateY(${lerp(16, 0, f0_starve)}px)`,
            }}
          >
            <div style={{ fontSize: 23, color: C.ivory, lineHeight: 1.5, maxWidth: 1320 }}>
              <strong style={{ color: C.bad }}>No yield-back can save it:</strong>{' '}
              <span style={{ fontFamily: FONT.mono, color: C.s }}>a*b*</span> finishes all of{' '}
              <span style={{ fontFamily: FONT.mono, color: C.s }}>&quot;aaab&quot;</span>, and even yielding{' '}
              <span style={{ fontFamily: FONT.mono, color: C.ivory }}>&apos;b&apos;</span> cannot satisfy mandatory trailing{' '}
              <span style={{ fontFamily: FONT.mono, color: C.bad }}>&apos;a&apos;</span>!
            </div>
            <div style={{ fontFamily: FONT.mono, fontSize: 38, fontWeight: 700, color: C.bad }}>FALSE</div>
          </div>
        </div>
      )}

      {/* BEAT 1: MIN-LENGTH TRIO (3 EQUAL COLUMNS) */}
      {b1Op > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: b1Op }}>
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 44,
              textAlign: 'center',
              fontFamily: FONT.serif,
              fontSize: 50,
              fontWeight: 600,
              color: C.ivory,
            }}
          >
            False Positive 2 · Minimum-Length Trio (2 Mandatory Dots)
          </div>

          {/* COLUMN 1: "a" vs ".*..c*" -> FALSE (len 1 < 2) */}
          <div style={{ opacity: f1_c1 }}>
            <div style={{ position: 'absolute', left: 50, width: 580, top: 122, textAlign: 'center' }}>
              <KaTeX
                tex={`${T.s('\\text{"a"}')} \\not\\sim ${T.p('.')}${T.star()}${T.p('..')}${T.p('c')}${T.star()} \\implies ${T.bad()}`}
                size={30}
              />
            </div>
            <TagPill text="len 1 < minLen 2" accent={C.bad} x={340} y={234} fontSize={18} />

            {/* s tiles: "a" + ∅ */}
            <Tile ch="a" idx={0} accent={C.s} x={276} y={344} size={94} active />
            <Tile ch="∅" accent={C.bad} x={404} y={344} size={94} active dashed />

            {/* p tiles: [.*] [.] [.] [c*] */}
            <Tile ch=".*" accent={C.star} x={148} y={594} size={94} dim />
            <Tile ch="." accent={C.ok} x={276} y={594} size={94} active />
            <Tile ch="." accent={C.bad} x={404} y={594} size={94} active />
            <Tile ch="c*" accent={C.star} x={532} y={594} size={94} dim />

            <div style={{ position: 'absolute', left: 108, width: 80, top: 656, textAlign: 'center', fontFamily: FONT.mono, fontSize: 17, fontWeight: 700, color: C.muted }}>
              0×
            </div>
            <div style={{ position: 'absolute', left: 492, width: 80, top: 656, textAlign: 'center', fontFamily: FONT.mono, fontSize: 17, fontWeight: 700, color: C.muted }}>
              0×
            </div>

            <div
              style={{
                position: 'absolute',
                left: 68,
                width: 544,
                top: 774,
                padding: '22px 26px',
                borderRadius: 18,
                background: C.surface,
                border: `1.5px solid ${C.borderHi}`,
                borderTop: `4px solid ${C.bad}`,
                fontSize: 22,
                color: C.muted,
                textAlign: 'center',
                lineHeight: 1.48,
              }}
            >
              Two unstarred dots strictly demand <strong style={{ color: C.ivory }}>2 characters</strong> — stars cannot rescue <strong style={{ color: C.bad }}>len 1 &lt; 2</strong>.
            </div>
          </div>

          <div style={{ position: 'absolute', left: 650, top: 136, bottom: 72, width: 1, background: C.border, opacity: f1_c2 }} />

          {/* COLUMN 2: "ab" vs ".*..c*" -> TRUE (.. covers "ab", stars 0×) */}
          <div style={{ opacity: f1_c2 }}>
            <div style={{ position: 'absolute', left: 670, width: 580, top: 122, textAlign: 'center' }}>
              <KaTeX
                tex={`${T.s('\\text{"ab"}')} \\sim ${T.p('.')}${T.star()}${T.p('..')}${T.p('c')}${T.star()} \\implies ${T.ok()}`}
                size={30}
              />
            </div>
            <TagPill text="len 2 = minLen 2 ✓" accent={C.ok} x={960} y={234} fontSize={18} />

            <Tile ch="a" idx={0} accent={C.s} x={896} y={344} size={94} active />
            <Tile ch="b" idx={1} accent={C.s} x={1024} y={344} size={94} active />

            <Tile ch=".*" accent={C.star} x={768} y={594} size={94} dim />
            <Tile ch="." accent={C.ok} x={896} y={594} size={94} active />
            <Tile ch="." accent={C.ok} x={1024} y={594} size={94} active />
            <Tile ch="c*" accent={C.star} x={1152} y={594} size={94} dim />

            <div
              style={{
                position: 'absolute',
                left: 688,
                width: 544,
                top: 774,
                padding: '22px 26px',
                borderRadius: 18,
                background: C.surface,
                border: `1.5px solid ${C.borderHi}`,
                borderTop: `4px solid ${C.ok}`,
                fontSize: 22,
                color: C.muted,
                textAlign: 'center',
                lineHeight: 1.48,
              }}
            >
              Exact floor: <span style={{ fontFamily: FONT.mono, color: C.ok, fontWeight: 700 }}>..</span> covers{' '}
              <strong style={{ color: C.ivory }}>&quot;ab&quot;</strong> while both{' '}
              <span style={{ fontFamily: FONT.mono, color: C.star }}>.*</span> and{' '}
              <span style={{ fontFamily: FONT.mono, color: C.star }}>c*</span> skip <strong style={{ color: C.ivory }}>0×</strong>!
            </div>
          </div>

          <div style={{ position: 'absolute', left: 1270, top: 136, bottom: 72, width: 1, background: C.border, opacity: f1_c3 }} />

          {/* COLUMN 3: "abc" vs ".*..c*" -> TRUE (.* = "a", .. = "bc", c* = 0×) */}
          <div style={{ opacity: f1_c3 }}>
            <div style={{ position: 'absolute', left: 1290, width: 580, top: 122, textAlign: 'center' }}>
              <KaTeX
                tex={`${T.s('\\text{"abc"}')} \\sim ${T.p('.')}${T.star()}${T.p('..')}${T.p('c')}${T.star()} \\implies ${T.ok()}`}
                size={30}
              />
            </div>
            <TagPill text="len 3 ≥ minLen 2 ✓" accent={C.ok} x={1580} y={234} fontSize={18} />

            <Tile ch="a" idx={0} accent={C.star} x={1388} y={344} size={94} active />
            <Tile ch="b" idx={1} accent={C.s} x={1516} y={344} size={94} active />
            <Tile ch="c" idx={2} accent={C.s} x={1644} y={344} size={94} active />

            <Tile ch=".*" accent={C.star} x={1388} y={594} size={94} active />
            <Tile ch="." accent={C.ok} x={1516} y={594} size={94} active />
            <Tile ch="." accent={C.ok} x={1644} y={594} size={94} active />
            <Tile ch="c*" accent={C.star} x={1772} y={594} size={94} dim />

            <div
              style={{
                position: 'absolute',
                left: 1308,
                width: 544,
                top: 774,
                padding: '22px 26px',
                borderRadius: 18,
                background: C.surface,
                border: `1.5px solid ${C.borderHi}`,
                borderTop: `4px solid ${C.ok}`,
                fontSize: 22,
                color: C.muted,
                textAlign: 'center',
                lineHeight: 1.48,
              }}
            >
              <span style={{ fontFamily: FONT.mono, color: C.star, fontWeight: 700 }}>.*</span> covers{' '}
              <strong style={{ color: C.ivory }}>&quot;a&quot;</strong>,{' '}
              <span style={{ fontFamily: FONT.mono, color: C.ok, fontWeight: 700 }}>..</span> covers{' '}
              <strong style={{ color: C.ivory }}>&quot;bc&quot;</strong>, and{' '}
              <span style={{ fontFamily: FONT.mono, color: C.star }}>c*</span> skips 0×!
            </div>
          </div>

          {/* All Beat 1 Trio Arrows */}
          <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
            {/* Col 1 */}
            <StraightArrow
              p0={{ x: 276, y: 538 }}
              p1={{ x: 276, y: 400 }}
              progress={f1_c1}
              color={C.ok}
              strokeWidth={4.2}
              headSize={14}
              label="1×"
              labelOffset={{ x: -56, y: 0 }}
              labelFontSize={17}
            />
            <StraightArrow
              p0={{ x: 404, y: 538 }}
              p1={{ x: 404, y: 400 }}
              progress={f1_c1}
              color={C.bad}
              strokeWidth={4.4}
              headSize={15}
              dashed
              label="missing!"
              labelOffset={{ x: 84, y: 0 }}
              labelFontSize={17}
              glow
            />

            {/* Col 2 */}
            <StraightArrow
              p0={{ x: 896, y: 538 }}
              p1={{ x: 896, y: 400 }}
              progress={f1_c2}
              color={C.ok}
              strokeWidth={4.2}
              headSize={14}
              label="1×"
              labelOffset={{ x: -54, y: 0 }}
              labelFontSize={17}
              glow
            />
            <StraightArrow
              p0={{ x: 1024, y: 538 }}
              p1={{ x: 1024, y: 400 }}
              progress={f1_c2}
              color={C.ok}
              strokeWidth={4.2}
              headSize={14}
              label="1×"
              labelOffset={{ x: 54, y: 0 }}
              labelFontSize={17}
              glow
            />
            <QuadArrow
              p0={{ x: 768, y: 650 }}
              p1={{ x: 832, y: 728 }}
              p2={{ x: 890, y: 650 }}
              progress={f1_c2}
              color={C.star}
              strokeWidth={4.0}
              headSize={14}
              dashed
              label=".* = 0×"
              labelOffset={{ x: -16, y: 34 }}
              labelFontSize={16}
            />
            <QuadArrow
              p0={{ x: 1030, y: 650 }}
              p1={{ x: 1091, y: 728 }}
              p2={{ x: 1152, y: 650 }}
              progress={f1_c2}
              color={C.star}
              strokeWidth={4.0}
              headSize={14}
              dashed
              label="c* = 0×"
              labelOffset={{ x: 16, y: 34 }}
              labelFontSize={16}
            />

            {/* Col 3 */}
            <StraightArrow
              p0={{ x: 1388, y: 538 }}
              p1={{ x: 1388, y: 400 }}
              progress={f1_c3}
              color={C.star}
              strokeWidth={4.2}
              headSize={14}
              label="1×"
              labelOffset={{ x: -52, y: 0 }}
              labelFontSize={17}
              glow
            />
            <StraightArrow
              p0={{ x: 1516, y: 538 }}
              p1={{ x: 1516, y: 400 }}
              progress={f1_c3}
              color={C.ok}
              strokeWidth={4.2}
              headSize={14}
              glow
            />
            <StraightArrow
              p0={{ x: 1644, y: 538 }}
              p1={{ x: 1644, y: 400 }}
              progress={f1_c3}
              color={C.ok}
              strokeWidth={4.2}
              headSize={14}
              label='.. = "bc"'
              labelOffset={{ x: 86, y: 0 }}
              labelFontSize={16}
              glow
            />
            <QuadArrow
              p0={{ x: 1650, y: 650 }}
              p1={{ x: 1711, y: 728 }}
              p2={{ x: 1772, y: 650 }}
              progress={f1_c3}
              color={C.star}
              strokeWidth={4.0}
              headSize={14}
              dashed
              label="c* = 0×"
              labelOffset={{ x: 0, y: 34 }}
              labelFontSize={16}
            />
          </svg>
        </div>
      )}

      {/* BEAT 2: BOTH ENDPOINTS ANCHORED (2 HALVES) */}
      {b2In > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: b2In }}>
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 46,
              textAlign: 'center',
              fontFamily: FONT.serif,
              fontSize: 52,
              fontWeight: 600,
              color: C.ivory,
            }}
          >
            False Positive 3 · Both Endpoints Are Strictly Anchored
          </div>

          {/* LEFT HALF: "caab" vs "a*b" -> FALSE (leading 'c' fails at index 0!) */}
          <div style={{ position: 'absolute', left: 40, width: 880, top: 120, textAlign: 'center' }}>
            <KaTeX
              tex={`${T.s('\\text{"caab"}')} \\;\\not\\sim\\; ${T.p('a')}${T.star()}${T.p('b')} \\implies ${T.bad()}`}
              size={38}
            />
          </div>

          <div
            style={{
              position: 'absolute',
              left: 201 - 120,
              top: 230,
              width: 240,
              textAlign: 'center',
              fontFamily: FONT.mono,
              fontSize: 18,
              fontWeight: 700,
              color: C.bad,
              opacity: f2_leftKill,
            }}
          >
            ▼ DEAD AT INDEX 0
          </div>

          {['c', 'a', 'a', 'b'].map((ch, idx) => (
            <Tile
              key={`fp2-l-${idx}`}
              ch={ch}
              idx={idx}
              accent={idx === 0 ? C.bad : C.dim}
              x={201 + idx * 186}
              y={322}
              size={112}
              active={idx === 0}
              dim={idx > 0 && f2_leftKill > 0.45}
            />
          ))}

          <Tile ch="a*" accent={C.bad} x={201} y={576} size={112} active />
          <Tile ch="b" accent={C.p} x={460} y={576} size={112} dim={f2_leftKill > 0.45} />

          <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
            <StraightArrow
              p0={{ x: 201, y: 510 }}
              p1={{ x: 201, y: 388 }}
              progress={f2_leftKill}
              color={C.bad}
              strokeWidth={4.6}
              headSize={16}
              dashed
              label="'c' ≠ 'a' → DEAD!"
              labelOffset={{ x: 158, y: 0 }}
              labelFontSize={19}
              glow
            />
          </svg>

          <div
            style={{
              position: 'absolute',
              left: 72,
              width: 816,
              top: 758,
              padding: '24px 32px',
              borderRadius: 20,
              background: C.surface,
              border: `1.5px solid ${C.borderHi}`,
              borderLeft: `6px solid ${C.bad}`,
              opacity: f2_leftKill,
            }}
          >
            <div style={{ fontFamily: FONT.mono, fontSize: 18, fontWeight: 700, color: C.bad, letterSpacing: '0.05em', marginBottom: 10 }}>
              START ANCHOR TRAP · INDEX 0
            </div>
            <div style={{ fontSize: 22, color: C.ivory, lineHeight: 1.48 }}>
              Matching suffix <span style={{ fontFamily: FONT.mono, color: C.s }}>&quot;aab&quot;</span> is unreachable — leading{' '}
              <span style={{ fontFamily: FONT.mono, color: C.bad, fontWeight: 700 }}>&apos;c&apos;</span> fails both{' '}
              <span style={{ fontFamily: FONT.mono, color: C.star }}>a*</span> and skipped{' '}
              <span style={{ fontFamily: FONT.mono, color: C.p }}>&apos;b&apos;</span> at index 0!
            </div>
          </div>

          <div style={{ position: 'absolute', left: 960, top: 138, bottom: 64, width: 1, background: C.border, opacity: f2_rightIn }} />

          {/* RIGHT HALF: "abbc" vs "a*b*d*" -> FALSE (orphan 'c' uncovered!) */}
          <div style={{ position: 'absolute', inset: 0, opacity: f2_rightIn }}>
            <div style={{ position: 'absolute', left: 990, width: 890, top: 120, textAlign: 'center' }}>
              <KaTeX
                tex={`${T.s('\\text{"abbc"}')} \\;\\not\\sim\\; ${T.p('a')}${T.star()}${T.p('b')}${T.star()}${T.p('d')}${T.star()} \\implies ${T.bad()}`}
                size={38}
              />
            </div>

            <div
              style={{
                position: 'absolute',
                left: 1719 - 130,
                top: 230,
                width: 260,
                textAlign: 'center',
                fontFamily: FONT.mono,
                fontSize: 18,
                fontWeight: 700,
                color: C.bad,
                opacity: f2_rightOrphan,
              }}
            >
              ▼ ORPHAN &apos;c&apos; UNCOVERED!
            </div>

            {['a', 'b', 'b', 'c'].map((ch, idx) => {
              const x = 1161 + idx * 186;
              const isA = idx === 0;
              const isBB = idx === 1 || idx === 2;
              const isOrphan = idx === 3;
              const accent = isA ? C.ok : isBB ? C.p : C.bad;
              const active = isOrphan ? f2_rightOrphan > 0.3 : f2_rightMatch > 0.35;
              return <Tile key={`fp2-r-${idx}`} ch={ch} idx={idx} accent={accent} x={x} y={322} size={112} active={active} />;
            })}

            {/* Capsule around "bb" (idx 1..2, x = 1347..1533) */}
            <div
              style={{
                position: 'absolute',
                left: 1347 - 68,
                top: 252,
                width: lerp(136, 322, f2_rightMatch),
                height: 140,
                borderRadius: 22,
                border: `3px solid ${C.p}`,
                background: `${C.p}0E`,
                opacity: f2_rightMatch,
                pointerEvents: 'none',
              }}
            />

            <Tile ch="a*" accent={C.ok} x={1161} y={576} size={110} active={f2_rightMatch > 0.35} />
            <Tile ch="b*" accent={C.p} x={1440} y={576} size={110} active={f2_rightMatch > 0.35} />
            <Tile ch="d*" accent={C.star} x={1719} y={576} size={110} dim={f2_rightOrphan > 0.45} />

            <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
              <StraightArrow
                p0={{ x: 1161, y: 510 }}
                p1={{ x: 1161, y: 388 }}
                progress={f2_rightMatch}
                color={C.ok}
                strokeWidth={4.2}
                headSize={15}
                label="1×"
                labelOffset={{ x: -56, y: 0 }}
                labelFontSize={18}
                glow
              />
              <StraightArrow
                p0={{ x: 1440, y: 510 }}
                p1={{ x: 1440, y: 400 }}
                progress={f2_rightMatch}
                color={C.p}
                strokeWidth={4.2}
                headSize={15}
                label='2× "bb"'
                labelOffset={{ x: -94, y: 0 }}
                labelFontSize={18}
                glow
              />
              <StraightArrow
                p0={{ x: 1719, y: 510 }}
                p1={{ x: 1719, y: 388 }}
                progress={f2_rightOrphan}
                color={C.bad}
                strokeWidth={4.4}
                headSize={15}
                dashed
                label="'c' ≠ 'd' ✕"
                labelOffset={{ x: -114, y: 0 }}
                labelFontSize={18}
                glow
              />
              <QuadArrow
                p0={{ x: 1502, y: 638 }}
                p1={{ x: 1640, y: 716 }}
                p2={{ x: 1776, y: 638 }}
                progress={f2_rightOrphan}
                color={C.star}
                strokeWidth={4.0}
                headSize={14}
                dashed
                label="d* = 0× → pattern EOF"
                labelOffset={{ x: 0, y: 34 }}
                labelFontSize={17}
              />
            </svg>

            <div
              style={{
                position: 'absolute',
                left: 1032,
                width: 816,
                top: 758,
                padding: '24px 32px',
                borderRadius: 20,
                background: C.surface,
                border: `1.5px solid ${C.borderHi}`,
                borderLeft: `6px solid ${C.bad}`,
                opacity: f2_rightOrphan,
              }}
            >
              <div style={{ fontFamily: FONT.mono, fontSize: 18, fontWeight: 700, color: C.bad, letterSpacing: '0.05em', marginBottom: 10 }}>
                END ANCHOR TRAP · TRAILING ORPHAN
              </div>
              <div style={{ fontSize: 22, color: C.ivory, lineHeight: 1.48 }}>
                <span style={{ fontFamily: FONT.mono, color: C.ok }}>a*</span> covers &quot;a&quot;,{' '}
                <span style={{ fontFamily: FONT.mono, color: C.p }}>b*</span> covers &quot;bb&quot;, and{' '}
                <span style={{ fontFamily: FONT.mono, color: C.star }}>d*</span> skips 0× — yet pattern ends while orphan{' '}
                <strong style={{ color: C.bad }}>&apos;c&apos;</strong> remains uncovered!
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
