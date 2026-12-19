import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import {
  ChapterRecord, FONT, PAL, beatProgress, beatSpring, getBeat, isBeatActive, isBeatReached, tc,
} from '../theme';
import { Card, CharBox, Tag } from '../components/FrameShell';
import { KaTeX } from '../components/KaTeX';

/* ═══════════════════════════════════════════════════════════════════════════
   CHAPTER 01 — PROBLEM DEFINITION & 3 SIMPLE LEETCODE EXAMPLES
   ═══════════════════════════════════════════════════════════════════════════ */
export const Chapter01SimpleCases: React.FC<{ chapter: ChapterRecord }> = ({ chapter }) => {
  const frame = useCurrentFrame();
  const cIntro = getBeat(chapter.cues, 'intro');
  const cEx1 = getBeat(chapter.cues, 'ex1');
  const cEx2 = getBeat(chapter.cues, 'ex2');
  const cEx3 = getBeat(chapter.cues, 'ex3');

  const spIntro = beatSpring(frame, cIntro.startFrame);
  const spEx1 = beatSpring(frame, cEx1.startFrame);
  const spEx2 = beatSpring(frame, cEx2.startFrame);
  const spEx3 = beatSpring(frame, cEx3.startFrame);

  const examples = [
    {
      cue: cEx1, sp: spEx1, num: 'EXAMPLE 1', title: 'Full-String Anchoring Check',
      s: 'aa', p: 'a', ans: false,
      tex: `${tc('s', '\\text{"aa"}')} \\not\\sim ${tc('p', '\\text{"a"}')} \\implies ${tc('bad', '\\text{FALSE}')}`,
      steps: [
        'Index 0: s[0] = \'a\' matches p[0] = \'a\' (OK)',
        'Index 1: s[1] = \'a\' has NO remaining pattern token!',
        'Partial substring matches are rejected — entire s must match.',
      ],
      align: [{ tok: 'a', to: '"a"', ok: true }, { tok: '∅', to: '"a" (leftover!)', ok: false }],
    },
    {
      cue: cEx2, sp: spEx2, num: 'EXAMPLE 2', title: 'Basic Kleene Star Expansion',
      s: 'aa', p: 'a*', ans: true,
      tex: `${tc('star', '\\text{a*}')} \\in \\{\\varepsilon, \\text{"a"}, ${tc('ok', '\\text{"aa"}')}, \\dots\\} \\implies ${tc('ok', '\\text{TRUE}')}`,
      steps: [
        'Token a* means 0, 1, 2, ... copies of preceding char \'a\'.',
        'Expand a* to 2 copies → "aa", covering every char of s.',
        'Both string s and pattern p finish simultaneously.',
      ],
      align: [{ tok: 'a*', to: '"aa" (2×)', ok: true }],
    },
    {
      cue: cEx3, sp: spEx3, num: 'EXAMPLE 3', title: 'Wildcard Dot-Star Universal Matcher',
      s: 'ab', p: '.*', ans: true,
      tex: `${tc('dot', '.')}${tc('star', '*')} \\xrightarrow{2\\times} ${tc('dot', '..')} \\sim ${tc('s', '\\text{"ab"}')} \\implies ${tc('ok', '\\text{TRUE}')}`,
      steps: [
        'Dot (.) matches ANY single char, so .* repeats "." zero+ times.',
        'Note: each repeated dot matches independently (\'a\', then \'b\')!',
        'Covers heterogeneous characters "ab" cleanly.',
      ],
      align: [{ tok: '.*', to: '"a" then "b" (2×)', ok: true }],
    },
  ];

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14, minHeight: 0 }}>
      {/* TOP FULL-WIDTH SPECIFICATION & FORMAL LATEX BAR */}
      <Card
        eyebrow="Problem Specification"
        title="Formal Rules & Constraints (1 ≤ |s|, |p| ≤ 20)"
        badge={
          <>
            <Tag label="s ∈ [a-z]+" color={PAL.s} bg={PAL.sBg} bd={PAL.sBd} />
            <Tag label="p ∈ [a-z.*]+" color={PAL.p} bg={PAL.pBg} bd={PAL.pBd} />
            <Tag label="Full-String Anchored" color={PAL.ok} bg={PAL.okBg} bd={PAL.okBd} />
          </>
        }
        style={{
          flexShrink: 0,
          opacity: spIntro,
          transform: `translateY(${(1 - spIntro) * 16}px)`,
        }}
        bodyStyle={{ flexDirection: 'row', alignItems: 'center', gap: 18, padding: '14px 18px' }}
      >
        <div
          style={{
            flex: 1.25,
            backgroundColor: PAL.inset,
            border: `1px solid ${PAL.line}`,
            borderRadius: 9,
            padding: '12px 18px',
          }}
        >
          <KaTeX
            fontSize={23}
            tex={`\\text{isMatch}(${tc('s', 's')}, ${tc('p', 'p')}) = ${tc('ok', '\\text{TRUE}')} \\iff ${tc('p', 'p')} \\text{ generates entire } ${tc('s', 's')}`}
          />
        </div>

        <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div style={{ padding: '10px 14px', borderRadius: 9, backgroundColor: PAL.dotBg, border: `1.5px solid ${PAL.dotBd}` }}>
            <div style={{ fontFamily: FONT.mono, fontSize: 15, fontWeight: 700, color: PAL.dot }}>WILDCARD  '.'</div>
            <div style={{ fontSize: 16, color: PAL.ink, marginTop: 4 }}>Matches any single char <span style={{ fontFamily: FONT.mono, color: PAL.s }}>a–z</span></div>
          </div>
          <div style={{ padding: '10px 14px', borderRadius: 9, backgroundColor: PAL.starBg, border: `1.5px solid ${PAL.starBd}` }}>
            <div style={{ fontFamily: FONT.mono, fontSize: 15, fontWeight: 700, color: PAL.star }}>KLEENE STAR  'x*'</div>
            <div style={{ fontSize: 16, color: PAL.ink, marginTop: 4 }}>0, 1, 2, … copies of preceding <span style={{ fontFamily: FONT.mono, color: PAL.p }}>x</span></div>
          </div>
        </div>
      </Card>

      {/* BOTTOM 3-COLUMN SIMPLE EXAMPLES SHOWCASE (FILLS REMAINING 640px!) */}
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, minHeight: 0 }}>
        {examples.map((ex) => {
          const active = isBeatActive(frame, ex.cue);
          const reached = isBeatReached(frame, ex.cue);
          const prog = beatProgress(frame, ex.cue);
          const borderCol = active ? (ex.ans ? PAL.ok : PAL.bad) : reached ? PAL.lineHi : PAL.line;

          return (
            <Card
              key={ex.num}
              eyebrow={ex.num}
              title={ex.title}
              accent={borderCol}
              badge={
                reached && (
                  <Tag
                    label={ex.ans ? 'TRUE' : 'FALSE'}
                    color={ex.ans ? PAL.ok : PAL.bad}
                    bg={ex.ans ? PAL.okBg : PAL.badBg}
                    bd={ex.ans ? PAL.okBd : PAL.badBd}
                    size={14}
                  />
                )
              }
              style={{
                opacity: reached ? Math.max(0.25, ex.sp) : 0.25,
                transform: `translateY(${reached ? (1 - ex.sp) * 20 : 12}px)`,
                boxShadow: active ? `0 0 0 2px ${ex.ans ? PAL.okBg : PAL.badBg}` : undefined,
              }}
              bodyStyle={{ justifyContent: 'space-between', gap: 14 }}
            >
              {/* Visual Tiles for s and p */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', backgroundColor: PAL.inset, borderRadius: 9, border: `1px solid ${PAL.line}` }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <span style={{ fontFamily: FONT.mono, fontSize: 13, color: PAL.s, fontWeight: 700 }}>STRING s = "{ex.s}"</span>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {ex.s.split('').map((ch, idx) => {
                      const failTile = !ex.ans && idx === 1 && prog > 0.35;
                      return (
                        <CharBox
                          key={idx}
                          ch={ch}
                          idx={String(idx)}
                          w={56}
                          h={66}
                          color={failTile ? PAL.bad : PAL.s}
                          border={failTile ? PAL.bad : PAL.sBd}
                          bg={failTile ? PAL.badBg : PAL.sBg}
                        />
                      );
                    })}
                  </div>
                </div>
                <div style={{ fontFamily: FONT.mono, fontSize: 22, color: PAL.ink3, fontWeight: 700 }}>vs</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-end' }}>
                  <span style={{ fontFamily: FONT.mono, fontSize: 13, color: PAL.p, fontWeight: 700 }}>PATTERN p = "{ex.p}"</span>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {ex.p.split('').map((ch, idx) => (
                      <CharBox
                        key={idx}
                        ch={ch}
                        idx={String(idx)}
                        w={56}
                        h={66}
                        color={ch === '*' ? PAL.star : ch === '.' ? PAL.dot : PAL.p}
                        border={ch === '*' ? PAL.starBd : ch === '.' ? PAL.dotBd : PAL.pBd}
                        bg={ch === '*' ? PAL.starBg : ch === '.' ? PAL.dotBg : PAL.pBg}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Crisp KaTeX Formula */}
              <div style={{ padding: '12px 10px', borderRadius: 9, backgroundColor: PAL.inset, border: `1px solid ${PAL.line}` }}>
                <KaTeX tex={ex.tex} fontSize={21} />
              </div>

              {/* Concrete Alignment Chips */}
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {ex.align.map((al, i) => (
                  <div
                    key={i}
                    style={{
                      flex: 1,
                      padding: '8px 12px',
                      borderRadius: 8,
                      backgroundColor: al.ok ? PAL.okBg : PAL.badBg,
                      border: `1.2px solid ${al.ok ? PAL.okBd : PAL.badBd}`,
                      fontFamily: FONT.mono,
                      fontSize: 15,
                      fontWeight: 700,
                      color: PAL.ink,
                      textAlign: 'center',
                    }}
                  >
                    <span style={{ color: al.ok ? PAL.p : PAL.bad }}>{al.tok}</span> → {al.to}
                  </div>
                ))}
              </div>

              {/* Step-by-step bullet breakdown */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {ex.steps.map((st, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      gap: 10,
                      alignItems: 'flex-start',
                      fontSize: 16.5,
                      lineHeight: 1.42,
                      color: PAL.ink2,
                      opacity: reached ? interpolate(prog, [idx * 0.22, idx * 0.22 + 0.22], [0.25, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 0.3,
                    }}
                  >
                    <span style={{ fontFamily: FONT.mono, fontWeight: 700, color: ex.ans ? PAL.ok : PAL.bad }}>{idx + 1}.</span>
                    <span>{st}</span>
                  </div>
                ))}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════
   CHAPTER 02 — ATOMIC x* QUANTIFIERS & CONCRETE ALIGNMENT ("aab" vs "c*a*b")
   ═══════════════════════════════════════════════════════════════════════════ */
export const Chapter02AtomicTokens: React.FC<{ chapter: ChapterRecord }> = ({ chapter }) => {
  const frame = useCurrentFrame();
  const cNever = getBeat(chapter.cues, 'never_alone');
  const cZero = getBeat(chapter.cues, 'zero_copy');
  const cRep = getBeat(chapter.cues, 'repeat_copy');

  const spNever = beatSpring(frame, cNever.startFrame);
  const spZero = beatSpring(frame, cZero.startFrame);
  const spRep = beatSpring(frame, cRep.startFrame);

  const zActive = isBeatReached(frame, cZero);
  const rActive = isBeatReached(frame, cRep);

  return (
    <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1.35fr 1fr', gap: 18, minHeight: 0 }}>
      {/* LEFT MASSIVE VISUALIZER: RAW PATTERN -> FUSED ATOMIC CAPSULES -> ALIGNMENT */}
      <Card
        eyebrow="Interactive Tokenizer View"
        title='How p = "c*a*b" Parses Into 3 Atomic Units & Covers s = "aab"'
        badge={<Tag label="Guaranteed: no leading *, no **" color={PAL.star} bg={PAL.starBg} bd={PAL.starBd} />}
        bodyStyle={{ justifyContent: 'space-between', padding: '20px 24px', gap: 18 }}
      >
        {/* Row 1: Input string s = "aab" */}
        <div style={{ padding: '16px 20px', borderRadius: 10, backgroundColor: PAL.inset, border: `1px solid ${PAL.line}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
            <span style={{ fontFamily: FONT.mono, fontSize: 16, fontWeight: 700, color: PAL.s }}>INPUT STRING  s = "aab"  (m = 3)</span>
            <span style={{ fontFamily: FONT.mono, fontSize: 15, color: rActive ? PAL.ok : PAL.ink3, fontWeight: 700 }}>
              {rActive ? '100% COVERED ✓' : zActive ? '0 chars consumed by c*' : 'Awaiting tokenization…'}
            </span>
          </div>
          <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
            {['a', 'a', 'b'].map((ch, idx) => {
              const matched = rActive;
              return (
                <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                  <CharBox
                    ch={ch}
                    idx={`s[${idx}]`}
                    w={86}
                    h={88}
                    color={matched ? PAL.ok : PAL.s}
                    border={matched ? PAL.ok : PAL.sBd}
                    bg={matched ? PAL.okBg : PAL.sBg}
                  />
                  {matched && (
                    <Tag
                      label={idx < 2 ? 'from a*' : 'from b'}
                      color={idx < 2 ? PAL.star : PAL.p}
                      bg={idx < 2 ? PAL.starBg : PAL.pBg}
                      bd={idx < 2 ? PAL.starBd : PAL.pBd}
                      size={12}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Row 2: Fused Atomic Pattern Capsules */}
        <div style={{ padding: '18px 20px', borderRadius: 10, backgroundColor: PAL.inset, border: `1px solid ${PAL.line}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
            <span style={{ fontFamily: FONT.mono, fontSize: 16, fontWeight: 700, color: PAL.p }}>PATTERN  p = "c*a*b"  (n = 5 chars → k = 3 atomic tokens)</span>
            <span style={{ fontFamily: FONT.mono, fontSize: 14, color: PAL.star }}>* binds tightly to preceding element</span>
          </div>

          <div style={{ display: 'flex', gap: 22, alignItems: 'center', flexWrap: 'wrap' }}>
            {/* Token 0: [c*] */}
            <div
              style={{
                padding: '14px 16px',
                borderRadius: 12,
                border: `2.5px dashed ${zActive ? PAL.star : PAL.starBd}`,
                backgroundColor: zActive ? PAL.starBg : 'rgba(180,140,255,0.06)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 8,
                transform: `scale(${0.92 + 0.08 * spNever})`,
                boxShadow: isBeatActive(frame, cZero) ? `0 0 0 3px ${PAL.starBg}` : undefined,
              }}
            >
              <div style={{ display: 'flex', gap: 8 }}>
                <CharBox ch="c" idx="j=1" w={68} h={76} color={PAL.p} border={PAL.pBd} bg={PAL.surface} />
                <CharBox ch="*" idx="j=2" w={68} h={76} color={PAL.star} border={PAL.star} bg={PAL.surface} />
              </div>
              <Tag label={zActive ? 'CHOSEN: 0× → ε (SKIP)' : 'TOKEN 0: c* (0..∞)'} color={PAL.star} bg={PAL.chrome} bd={PAL.starBd} size={13} />
            </div>

            {/* Token 1: [a*] */}
            <div
              style={{
                padding: '14px 16px',
                borderRadius: 12,
                border: `2.5px dashed ${rActive ? PAL.ok : PAL.starBd}`,
                backgroundColor: rActive ? PAL.okBg : 'rgba(180,140,255,0.06)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 8,
                transform: `scale(${0.92 + 0.08 * spNever})`,
                boxShadow: isBeatActive(frame, cRep) ? `0 0 0 3px ${PAL.okBg}` : undefined,
              }}
            >
              <div style={{ display: 'flex', gap: 8 }}>
                <CharBox ch="a" idx="j=3" w={68} h={76} color={PAL.p} border={PAL.pBd} bg={PAL.surface} />
                <CharBox ch="*" idx="j=4" w={68} h={76} color={PAL.star} border={PAL.star} bg={PAL.surface} />
              </div>
              <Tag label={rActive ? 'CHOSEN: 2× → "aa"' : 'TOKEN 1: a* (0..∞)'} color={rActive ? PAL.ok : PAL.star} bg={PAL.chrome} bd={rActive ? PAL.okBd : PAL.starBd} size={13} />
            </div>

            {/* Token 2: [b] */}
            <div
              style={{
                padding: '14px 16px',
                borderRadius: 12,
                border: `2.5px solid ${rActive ? PAL.ok : PAL.pBd}`,
                backgroundColor: rActive ? PAL.okBg : PAL.pBg,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 8,
                transform: `scale(${0.92 + 0.08 * spNever})`,
              }}
            >
              <CharBox ch="b" idx="j=5" w={68} h={76} color={PAL.p} border={PAL.p} bg={PAL.surface} />
              <Tag label={rActive ? 'CHOSEN: 1× → "b"' : 'TOKEN 2: b (exact 1×)'} color={rActive ? PAL.ok : PAL.p} bg={PAL.chrome} bd={rActive ? PAL.okBd : PAL.pBd} size={13} />
            </div>
          </div>
        </div>

        {/* Row 3: Concrete Witness Breakdown Strip */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 14,
            opacity: zActive ? 1 : 0.2,
          }}
        >
          <div style={{ padding: '14px 16px', borderRadius: 10, backgroundColor: PAL.starBg, border: `1.5px solid ${PAL.starBd}`, opacity: spZero }}>
            <div style={{ fontFamily: FONT.mono, fontSize: 13, color: PAL.star, fontWeight: 700 }}>STEP 1 · ZERO COPIES</div>
            <div style={{ fontFamily: FONT.mono, fontSize: 22, fontWeight: 700, color: PAL.ink, marginTop: 4 }}>c* → ε (0×)</div>
            <div style={{ fontSize: 15, color: PAL.ink2, marginTop: 4 }}>Skips 'c' cleanly; s index stays at 0.</div>
          </div>
          <div style={{ padding: '14px 16px', borderRadius: 10, backgroundColor: PAL.okBg, border: `1.5px solid ${PAL.okBd}`, opacity: rActive ? spRep : 0.2 }}>
            <div style={{ fontFamily: FONT.mono, fontSize: 13, color: PAL.ok, fontWeight: 700 }}>STEP 2 · REPEAT 2×</div>
            <div style={{ fontFamily: FONT.mono, fontSize: 22, fontWeight: 700, color: PAL.ink, marginTop: 4 }}>a* → "aa" (2×)</div>
            <div style={{ fontSize: 15, color: PAL.ink2, marginTop: 4 }}>Consumes s[0] and s[1].</div>
          </div>
          <div style={{ padding: '14px 16px', borderRadius: 10, backgroundColor: PAL.okBg, border: `1.5px solid ${PAL.okBd}`, opacity: rActive ? spRep : 0.2 }}>
            <div style={{ fontFamily: FONT.mono, fontSize: 13, color: PAL.ok, fontWeight: 700 }}>STEP 3 · LITERAL</div>
            <div style={{ fontFamily: FONT.mono, fontSize: 22, fontWeight: 700, color: PAL.ink, marginTop: 4 }}>b → "b" (1×)</div>
            <div style={{ fontSize: 15, color: PAL.ink2, marginTop: 4 }}>Consumes s[2] → Full match TRUE!</div>
          </div>
        </div>
      </Card>

      {/* RIGHT COLUMN: FORMAL KATEX SEMANTICS & WHY DP JUMPS BY 2 */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <Card eyebrow="Formal Kleene Semantics" title="Kleene Closure Set Definition" style={{ flex: 1 }}>
          <div style={{ padding: '16px', borderRadius: 9, backgroundColor: PAL.inset, border: `1px solid ${PAL.line}` }}>
            <KaTeX
              fontSize={22}
              tex={`${tc('star', 'x^*')} = \\bigcup_{r = 0}^{\\infty} ${tc('p', 'x')}^r = \\{\\varepsilon, ${tc('p', 'x')}, ${tc('p', 'xx')}, ${tc('p', 'xxx')}, \\dots\\}`}
            />
          </div>
          <div style={{ padding: '16px', borderRadius: 9, backgroundColor: PAL.inset, border: `1px solid ${PAL.line}` }}>
            <KaTeX
              fontSize={21}
              tex={`${tc('star', '\\text{c*}')}${tc('star', '\\text{a*}')}${tc('p', '\\text{b}')} \\ni \\underbrace{\\varepsilon}_{0\\times} \\cdot \\underbrace{${tc('s', '\\text{"aa"}')}}_{2\\times} \\cdot \\underbrace{${tc('s', '\\text{"b"}')}}_{1\\times} = ${tc('ok', '\\text{"aab"}')}`}
            />
          </div>
          <div style={{ fontSize: 18, lineHeight: 1.52, color: PAL.ink2 }}>
            Because <span style={{ fontFamily: FONT.mono, color: PAL.star, fontWeight: 700 }}>x*</span> spans <strong style={{ color: PAL.ink }}>two characters</strong> in pattern <span style={{ fontFamily: FONT.mono, color: PAL.p, fontWeight: 700 }}>p</span> (the element <span style={{ fontFamily: FONT.mono, color: PAL.p }}>x</span> plus <span style={{ fontFamily: FONT.mono, color: PAL.star }}>*</span>):
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ padding: '12px 14px', borderRadius: 8, backgroundColor: PAL.elev, borderLeft: `4px solid ${PAL.star}`, fontSize: 17, color: PAL.ink }}>
              <strong>0-copy skip</strong> jumps <strong>2 indices</strong> (<span style={{ fontFamily: FONT.mono, color: PAL.p }}>j − 2</span> in 2D DP, <span style={{ fontFamily: FONT.mono, color: PAL.p }}>j + 2</span> in Top-Down).
            </div>
            <div style={{ padding: '12px 14px', borderRadius: 8, backgroundColor: PAL.elev, borderLeft: `4px solid ${PAL.dot}`, fontSize: 17, color: PAL.ink }}>
              <strong>1+ copy eat</strong> consumes 1 char of <span style={{ fontFamily: FONT.mono, color: PAL.s }}>s</span> while <strong>staying on the same <span style={{ fontFamily: FONT.mono, color: PAL.star }}>x*</span> token</strong>!
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════
   CHAPTER 03 — EDGE CASES PART 1: GREEDY YIELD-BACK, ROW-0 CASCADE, TRAILING *
   ═══════════════════════════════════════════════════════════════════════════ */
export const Chapter03EdgeCases1: React.FC<{ chapter: ChapterRecord }> = ({ chapter }) => {
  const frame = useCurrentFrame();
  const cGreedy = getBeat(chapter.cues, 'greedy_trap');
  const cYield = getBeat(chapter.cues, 'yield_back');
  const cRow0 = getBeat(chapter.cues, 'row0_cascade');
  const cTrail = getBeat(chapter.cues, 'trailing_star');

  const yieldOn = isBeatReached(frame, cYield);
  const row0On = isBeatReached(frame, cRow0);
  const trailOn = isBeatReached(frame, cTrail);

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16, minHeight: 0 }}>
      {/* TOP HALF: GREEDY FAILURE VS YIELD-BACK ("aaa" vs "a*a") */}
      <Card
        eyebrow="Edge Case 1 · Greedy Failure Proof"
        title='s = "aaa" vs p = "a*a" — Why Greedy Matching Produces a False Negative'
        accent={isBeatActive(frame, cGreedy) ? PAL.bad : isBeatActive(frame, cYield) ? PAL.ok : PAL.lineHi}
        badge={
          <Tag
            label={yieldOn ? 'FIX: YIELD 1 CHAR BACK → TRUE' : 'GREEDY TRAP → FALSE NEGATIVE!'}
            color={yieldOn ? PAL.ok : PAL.bad}
            bg={yieldOn ? PAL.okBg : PAL.badBg}
            bd={yieldOn ? PAL.okBd : PAL.badBd}
            size={14}
          />
        }
        style={{ flex: 1.15 }}
        bodyStyle={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}
      >
        {/* Left: Greedy failure */}
        <div
          style={{
            padding: '16px 18px',
            borderRadius: 10,
            backgroundColor: PAL.badBg,
            border: `1.8px solid ${PAL.badBd}`,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontFamily: FONT.mono, fontSize: 15, fontWeight: 700, color: PAL.bad }}>ATTEMPT 1 · NAIVE GREEDY</span>
            <Tag label="WRONG: FALSE" color={PAL.bad} bg={PAL.chrome} bd={PAL.badBd} />
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            {['a', 'a', 'a'].map((ch, idx) => (
              <CharBox key={idx} ch={ch} idx={`s[${idx}]`} w={64} h={68} color={PAL.bad} border={PAL.bad} bg={PAL.surface} />
            ))}
            <div style={{ marginLeft: 10, fontFamily: FONT.mono, fontSize: 16, color: PAL.ink }}>
              <div><span style={{ color: PAL.star, fontWeight: 700 }}>a*</span> swallows all 3 → <span style={{ color: PAL.bad }}>"aaa"</span></div>
              <div style={{ marginTop: 6 }}>Literal <span style={{ color: PAL.p, fontWeight: 700 }}>a</span> sees <span style={{ color: PAL.bad, fontWeight: 700 }}>EOF (empty!)</span></div>
            </div>
          </div>
          <KaTeX
            fontSize={19}
            tex={`\\text{Greedy: } ${tc('star', '\\text{a*}')} \\mapsto ${tc('s', '\\text{"aaa"}')},\\; ${tc('p', '\\text{a}')} \\mapsto ${tc('bad', '\\emptyset\\;(\\text{CRASH!})')}`}
          />
        </div>

        {/* Right: Superposition / Yield-Back */}
        <div
          style={{
            padding: '16px 18px',
            borderRadius: 10,
            backgroundColor: yieldOn ? PAL.okBg : PAL.inset,
            border: `1.8px solid ${yieldOn ? PAL.okBd : PAL.line}`,
            opacity: yieldOn ? 1 : 0.35,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontFamily: FONT.mono, fontSize: 15, fontWeight: 700, color: PAL.ok }}>ATTEMPT 2 · DP / NFA SUPERPOSITION</span>
            <Tag label="CORRECT: TRUE" color={PAL.ok} bg={PAL.chrome} bd={PAL.okBd} />
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <CharBox ch="a" idx="a*" w={64} h={68} color={PAL.star} border={PAL.star} bg={PAL.surface} />
            <CharBox ch="a" idx="a*" w={64} h={68} color={PAL.star} border={PAL.star} bg={PAL.surface} />
            <CharBox ch="a" idx="lit a" w={64} h={68} color={PAL.ok} border={PAL.ok} bg={PAL.surface} />
            <div style={{ marginLeft: 10, fontFamily: FONT.mono, fontSize: 16, color: PAL.ink }}>
              <div><span style={{ color: PAL.star, fontWeight: 700 }}>a*</span> yields 1 char back → <span style={{ color: PAL.ok }}>"aa"</span></div>
              <div style={{ marginTop: 6 }}>Literal <span style={{ color: PAL.p, fontWeight: 700 }}>a</span> consumes <span style={{ color: PAL.ok, fontWeight: 700 }}>"a" ✓</span></div>
            </div>
          </div>
          <KaTeX
            fontSize={19}
            tex={`\\text{Optimal: } ${tc('star', '\\text{a*}')} \\mapsto ${tc('s', '\\text{"aa"}')},\\; ${tc('p', '\\text{a}')} \\mapsto ${tc('ok', '\\text{"a"}\\;(\\text{MATCH!})')}`}
          />
        </div>
      </Card>

      {/* BOTTOM HALF: EDGE CASE 2 (ROW-0 CASCADE) + EDGE CASE 3 (TRAILING STAR) */}
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, minHeight: 0 }}>
        <Card
          eyebrow="Edge Case 2 · Leading Empty-String Stars"
          title='Row-0 Cascade: s = "b" vs p = "a*c*b"'
          accent={isBeatActive(frame, cRow0) ? PAL.star : PAL.line}
          badge={<Tag label="TRUE" color={PAL.ok} bg={PAL.okBg} bd={PAL.okBd} />}
          style={{ opacity: row0On ? 1 : 0.25 }}
          bodyStyle={{ justifyContent: 'space-between' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', backgroundColor: PAL.inset, borderRadius: 9, border: `1px solid ${PAL.line}` }}>
            {[
              { col: '0:ε', val: 'T', ok: true },
              { col: '1:a', val: 'F', ok: false },
              { col: '2:*', val: 'T', ok: true, star: true },
              { col: '3:c', val: 'F', ok: false },
              { col: '4:*', val: 'T', ok: true, star: true },
              { col: '5:b', val: 'F', ok: false },
            ].map((cell, i) => (
              <div
                key={i}
                style={{
                  flex: 1,
                  height: 64,
                  borderRadius: 8,
                  backgroundColor: cell.ok ? PAL.okBg : PAL.surface,
                  border: `1.8px solid ${cell.star ? PAL.star : cell.ok ? PAL.ok : PAL.line}`,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: FONT.mono,
                }}
              >
                <span style={{ fontSize: 12, color: PAL.ink3 }}>{cell.col}</span>
                <span style={{ fontSize: 22, fontWeight: 700, color: cell.ok ? PAL.ok : PAL.ink3 }}>{cell.val}</span>
              </div>
            ))}
          </div>
          <div style={{ padding: '10px 14px', backgroundColor: PAL.inset, borderRadius: 9, border: `1px solid ${PAL.line}` }}>
            <KaTeX
              fontSize={20}
              tex={`${tc('dp', 'dp')}[0][0] = ${tc('ok', 'T')} \\xrightarrow{${tc('star', '\\text{a*}=0\\times')}} ${tc('dp', 'dp')}[0][2] = ${tc('ok', 'T')} \\xrightarrow{${tc('star', '\\text{c*}=0\\times')}} ${tc('dp', 'dp')}[0][4] = ${tc('ok', 'T')}`}
            />
          </div>
          <div style={{ fontSize: 17, color: PAL.ink2, lineHeight: 1.45 }}>
            Common bug: leaving Row 0 all <span style={{ fontFamily: FONT.mono, color: PAL.bad }}>FALSE</span> breaks any pattern with nullable leading stars!
          </div>
        </Card>

        <Card
          eyebrow="Edge Case 3 · Post-EOF Star Cleanup"
          title='Trailing Star After s Ends: s = "a" vs p = "ab*"'
          accent={isBeatActive(frame, cTrail) ? PAL.dp : PAL.line}
          badge={<Tag label="TRUE" color={PAL.ok} bg={PAL.okBg} bd={PAL.okBd} />}
          style={{ opacity: trailOn ? 1 : 0.25 }}
          bodyStyle={{ justifyContent: 'space-between' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', padding: '12px 16px', backgroundColor: PAL.inset, borderRadius: 9, border: `1px solid ${PAL.line}` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <CharBox ch="a" idx="s[0]" w={62} h={66} color={PAL.ok} border={PAL.ok} bg={PAL.okBg} />
              <CharBox ch="∅" idx="EOF" w={62} h={66} color={PAL.ink3} border={PAL.line} bg={PAL.surface} />
            </div>
            <span style={{ fontFamily: FONT.mono, fontSize: 22, color: PAL.ink3 }}>↔</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <CharBox ch="a" idx="1×" w={62} h={66} color={PAL.ok} border={PAL.ok} bg={PAL.okBg} />
              <CharBox ch="b*" idx="0×" w={78} h={66} color={PAL.star} border={PAL.star} bg={PAL.starBg} />
            </div>
          </div>
          <div style={{ padding: '10px 14px', backgroundColor: PAL.inset, borderRadius: 9, border: `1px solid ${PAL.line}` }}>
            <KaTeX
              fontSize={20}
              tex={`${tc('dp', 'dp')}[1][1] = ${tc('ok', 'T')} \\implies ${tc('dp', 'dp')}[1][3] = ${tc('dp', 'dp')}[1][3 - 2] = ${tc('ok', '\\text{TRUE}')}`}
            />
          </div>
          <div style={{ fontSize: 17, color: PAL.ink2, lineHeight: 1.45 }}>
            In Top-Down DFS, never stop early when <span style={{ fontFamily: FONT.mono, color: PAL.s }}>i == m</span>! Trailing <span style={{ fontFamily: FONT.mono, color: PAL.star }}>b*</span> tokens can still vanish via <span style={{ fontFamily: FONT.mono, color: PAL.p }}>j + 2</span>.
          </div>
        </Card>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════
   CHAPTER 04 — EDGE CASES PART 2: SUFFIX TRAPS, MISSISSIPPI & BACKTRACK BOMB
   ═══════════════════════════════════════════════════════════════════════════ */
export const Chapter04EdgeCases2: React.FC<{ chapter: ChapterRecord }> = ({ chapter }) => {
  const frame = useCurrentFrame();
  const cSuf = getBeat(chapter.cues, 'suffix_trap');
  const cMis = getBeat(chapter.cues, 'mississippi');
  const cBomb = getBeat(chapter.cues, 'backtrack_bomb');

  const misOn = isBeatReached(frame, cMis);
  const bombOn = isBeatReached(frame, cBomb);
  const bombProg = beatProgress(frame, cBomb);
  const liveCalls = Math.round(interpolate(bombProg, [0.1, 0.85], [1, 824], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16, minHeight: 0 }}>
      {/* TOP ROW: SUFFIX TRAP + MIN LENGTH + MISSISSIPPI */}
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1.15fr', gap: 16, minHeight: 0 }}>
        <Card
          eyebrow="Edge Cases 4 & 5 · Anchoring Traps"
          title="Trailing Literals & Minimum Length Lower Bounds"
          accent={isBeatActive(frame, cSuf) ? PAL.bad : PAL.line}
          bodyStyle={{ justifyContent: 'space-between', gap: 12 }}
        >
          <div style={{ padding: '14px 16px', borderRadius: 9, backgroundColor: PAL.badBg, border: `1.5px solid ${PAL.badBd}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontFamily: FONT.mono, fontSize: 17, fontWeight: 700, color: PAL.ink }}>s = "ab"  vs  p = ".*c"</span>
              <Tag label="FALSE" color={PAL.bad} bg={PAL.chrome} bd={PAL.badBd} />
            </div>
            <KaTeX fontSize={19} tex={`${tc('dot', '.')}${tc('star', '*')} \\text{ absorbs } ${tc('s', '\\text{"ab"}')}, \\text{ but trailing } ${tc('p', '\\text{"c"}')} \\text{ has no match!}`} />
          </div>

          <div style={{ padding: '14px 16px', borderRadius: 9, backgroundColor: PAL.inset, border: `1.5px solid ${PAL.badBd}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontFamily: FONT.mono, fontSize: 17, fontWeight: 700, color: PAL.ink }}>s = "a"  vs  p = ".*..a*"</span>
              <Tag label="FALSE" color={PAL.bad} bg={PAL.chrome} bd={PAL.badBd} />
            </div>
            <KaTeX fontSize={19} tex={`\\text{minLen}(${tc('p', '\\text{".*..a*"}')}) = 0 + 1 + 1 + 0 = 2 > |${tc('s', 's')}| = 1`} />
          </div>
        </Card>

        <Card
          eyebrow="Edge Case 6 · Famous LeetCode Test Case"
          title='One Missing Character Flips "mississippi" (FALSE ↔ TRUE)'
          accent={isBeatActive(frame, cMis) ? PAL.p : PAL.line}
          style={{ opacity: misOn ? 1 : 0.28 }}
          bodyStyle={{ justifyContent: 'space-between', gap: 12 }}
        >
          <div style={{ padding: '14px 16px', borderRadius: 9, backgroundColor: PAL.badBg, border: `1.5px solid ${PAL.badBd}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ fontFamily: FONT.mono, fontSize: 17, fontWeight: 700, color: PAL.ink }}>p = "mis*is*p*."</span>
              <Tag label="FALSE" color={PAL.bad} bg={PAL.chrome} bd={PAL.badBd} />
            </div>
            <div style={{ fontFamily: FONT.mono, fontSize: 16, color: PAL.ink2 }}>
              <span style={{ color: PAL.ok }}>mi·s*·i·s*</span> covers <span style={{ color: PAL.s }}>"mississ"</span> → next char is <span style={{ color: PAL.bad, fontWeight: 700 }}>'i'</span>, pattern expects <span style={{ color: PAL.p }}>p*.</span> → DEAD!
            </div>
          </div>

          <div style={{ padding: '14px 16px', borderRadius: 9, backgroundColor: PAL.okBg, border: `1.5px solid ${PAL.okBd}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ fontFamily: FONT.mono, fontSize: 17, fontWeight: 700, color: PAL.ink }}>p = "mis*is*<span style={{ color: PAL.ok, textDecoration: 'underline' }}>i</span>p*."</span>
              <Tag label="TRUE (1-CHAR FIX)" color={PAL.ok} bg={PAL.chrome} bd={PAL.okBd} />
            </div>
            <div style={{ fontFamily: FONT.mono, fontSize: 15.5, color: PAL.ink }}>
              m→"m" · i→"i" · s*→"ss" · i→"i" · s*→"ss" · <strong style={{ color: PAL.ok }}>i→"i"</strong> · p*→"pp" · .→"i" ✓
            </div>
          </div>
        </Card>
      </div>

      {/* BOTTOM FULL-WIDTH ROW: EDGE CASE 7 — CATASTROPHIC BACKTRACK BOMB */}
      <Card
        eyebrow="Edge Case 7 · Worst-Case Stress Test"
        title='Catastrophic Backtrack Bomb: s = "aaaaaaab" vs p = "a*a*a*a*c"'
        accent={isBeatActive(frame, cBomb) ? PAL.bad : PAL.line}
        badge={
          <Tag
            label={`NAIVE CALLS: ${bombOn ? liveCalls : 0}`}
            color={PAL.bad}
            bg={PAL.badBg}
            bd={PAL.badBd}
            size={15}
          />
        }
        style={{ flex: 1.05, opacity: bombOn ? 1 : 0.28 }}
        bodyStyle={{ display: 'grid', gridTemplateColumns: '1.25fr 1fr', gap: 20, alignItems: 'center' }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {'aaaaaaab'.split('').map((ch, i) => (
              <CharBox
                key={i}
                ch={ch}
                idx={String(i)}
                w={58}
                h={64}
                color={ch === 'b' ? PAL.bad : PAL.s}
                border={ch === 'b' ? PAL.bad : PAL.sBd}
                bg={ch === 'b' ? PAL.badBg : PAL.sBg}
              />
            ))}
          </div>
          <div style={{ fontSize: 18, color: PAL.ink2, lineHeight: 1.48 }}>
            Four chained <span style={{ fontFamily: FONT.mono, color: PAL.star, fontWeight: 700 }}>a*</span> tokens can partition 7 <span style={{ fontFamily: FONT.mono, color: PAL.s }}>'a'</span>s in <strong style={{ color: PAL.bad }}>C(7 + 4, 4) = 330+ ways</strong> — only to crash on <span style={{ fontFamily: FONT.mono, color: PAL.bad }}>'b' ≠ 'c'</span> every single time!
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ padding: '14px 16px', borderRadius: 9, backgroundColor: PAL.inset, border: `1px solid ${PAL.badBd}` }}>
            <KaTeX
              fontSize={22}
              tex={`\\text{Naive Time} = \\Omega\\!\\left(2^{\\min(${tc('s', 'm')},\\,${tc('p', 'n')})}\\right) \\xrightarrow{\\text{DP / NFA}} ${tc('ok', 'O')}(${tc('s', 'm')} \\cdot ${tc('p', 'n')})`}
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div style={{ padding: '10px 14px', borderRadius: 8, backgroundColor: PAL.badBg, border: `1px solid ${PAL.badBd}`, fontFamily: FONT.mono, textAlign: 'center' }}>
              <div style={{ fontSize: 12, color: PAL.bad }}>NAIVE BACKTRACKING</div>
              <div style={{ fontSize: 28, fontWeight: 700, color: PAL.bad }}>{bombOn ? liveCalls : 824} calls</div>
            </div>
            <div style={{ padding: '10px 14px', borderRadius: 8, backgroundColor: PAL.okBg, border: `1px solid ${PAL.okBd}`, fontFamily: FONT.mono, textAlign: 'center' }}>
              <div style={{ fontSize: 12, color: PAL.ok }}>MEMO / NFA ENGINE</div>
              <div style={{ fontSize: 28, fontWeight: 700, color: PAL.ok }}>50–61 ops</div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};
