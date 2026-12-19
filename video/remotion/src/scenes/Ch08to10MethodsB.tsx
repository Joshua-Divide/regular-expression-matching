import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import {
  ChapterRecord, FONT, PAL, beatProgress, getBeat, isBeatReached, tc,
} from '../theme';
import { Card, Tag } from '../components/FrameShell';
import { KaTeX } from '../components/KaTeX';

/* ═══════════════════════════════════════════════════════════════════════════
   CHAPTER 08 — METHOD 4: 1D SPACE-OPTIMIZED ROLLING DP (Θ(n) SPACE)
   ═══════════════════════════════════════════════════════════════════════════ */
export const Chapter08DP1D: React.FC<{ chapter: ChapterRecord }> = ({ chapter }) => {
  const frame = useCurrentFrame();
  const cReg = getBeat(chapter.cues, 'registers');
  const cStale = getBeat(chapter.cues, 'stale_clear');

  const regOn = isBeatReached(frame, cReg);
  const staleOn = isBeatReached(frame, cStale);
  const regProg = beatProgress(frame, cReg);

  // Beat progression:
  // - Before staleOn: show active sweep at j = 4 ('*') using dp[2] (new row) + temp (old dp[4])
  // - On staleOn: spotlight j = 3 ('a') where stale TRUE gets explicitly cleared to FALSE!
  const focusJ = staleOn ? 3 : regOn && regProg > 0.35 ? 4 : 3;

  const pHdr = ['0:ε', '1:c', '2:*', '3:a', '4:*', '5:b'];
  const ghostRow = [false, false, false, true, true, false]; // Row 1 ('a')
  const liveRow = focusJ === 3
    ? [false, false, false, false, true, false] // j=3 just cleared T->F!
    : [false, false, false, false, true, false]; // j=4 updated to T

  const BOX_W = 148, GAP = 16, PAD_X = 24;
  const cx = (j: number) => PAD_X + j * (BOX_W + GAP) + BOX_W / 2;

  return (
    <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1.32fr 1fr', gap: 18, minHeight: 0 }}>
      {/* LEFT: GHOST ROW + LIVE IN-PLACE 1D ARRAY + SVG DATAFLOW VECTORS */}
      <Card
        eyebrow="Method 4 · In-Place Single-Row Memory"
        title='boolean[6] dp — Active Row i = 2 (sc = "a") Overwriting Row 1'
        badge={
          <>
            <Tag label="Teal Border = Row i (New)" color={PAL.dp} bg={PAL.dpBg} bd={PAL.dpBd} />
            <Tag label="Amber Border = Row i − 1 (Old)" color={PAL.p} bg={PAL.pBg} bd={PAL.pBd} />
          </>
        }
        bodyStyle={{ justifyContent: 'space-between', gap: 16 }}
      >
        <div
          style={{
            flex: 1,
            backgroundColor: PAL.inset,
            borderRadius: 10,
            border: `1px solid ${PAL.line}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '10px 12px',
          }}
        >
          <div style={{ position: 'relative', width: PAD_X * 2 + 6 * BOX_W + 5 * GAP, height: 390 }}>
            {/* Ghost Row Label */}
            <div style={{ position: 'absolute', left: PAD_X, top: 8, fontFamily: FONT.mono, fontSize: 13.5, fontWeight: 700, color: PAL.ink3 }}>
              GHOST REFERENCE — PREVIOUS ROW i = 1 (ALREADY FREED IN 1D DP)
            </div>

            {/* Ghost Row Cells */}
            {pHdr.map((h, j) => {
              const v = ghostRow[j];
              const isDiagSrc = focusJ === 3 && j === 2;
              const isTempSrc = focusJ === 4 && j === 4;
              return (
                <div
                  key={`g-${j}`}
                  style={{
                    position: 'absolute', left: PAD_X + j * (BOX_W + GAP), top: 38,
                    width: BOX_W, height: 84, borderRadius: 10,
                    backgroundColor: v ? '#12241d' : PAL.chrome,
                    border: `2px solid ${isDiagSrc ? PAL.dp : isTempSrc ? PAL.dot : v ? PAL.okBd : PAL.line}`,
                    opacity: isDiagSrc || isTempSrc ? 1 : 0.62,
                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: FONT.mono,
                  }}
                >
                  <span style={{ fontSize: 13, color: PAL.ink3 }}>{h}</span>
                  <span style={{ fontSize: 28, fontWeight: 700, color: v ? PAL.ok : PAL.ink3 }}>{v ? 'T' : 'F'}</span>
                  {isDiagSrc && <span style={{ fontSize: 11, fontWeight: 700, color: PAL.dp }}>prevDiag</span>}
                  {isTempSrc && <span style={{ fontSize: 11, fontWeight: 700, color: PAL.dot }}>temp</span>}
                </div>
              );
            })}

            {/* Live Row Label */}
            <div style={{ position: 'absolute', left: PAD_X, top: 204, fontFamily: FONT.mono, fontSize: 13.5, fontWeight: 700, color: PAL.dp }}>
              LIVE IN-PLACE MEMORY — boolean[n + 1] dp (Sweeping Left → Right)
            </div>

            {/* Live Row Cells */}
            {pHdr.map((h, j) => {
              const v = liveRow[j];
              const isNewZone = j <= focusJ;
              const isCur = j === focusJ;
              const isZeroSrc = focusJ === 4 && j === 2;
              const isStaleClear = focusJ === 3 && j === 3;

              return (
                <div
                  key={`l-${j}`}
                  style={{
                    position: 'absolute', left: PAD_X + j * (BOX_W + GAP), top: 236,
                    width: BOX_W, height: 102, borderRadius: 10,
                    backgroundColor: isStaleClear ? PAL.badBg : isZeroSrc ? PAL.starBg : v ? '#12281f' : PAL.surface,
                    border: `${isCur || isZeroSrc ? 2.8 : 1.8}px solid ${isStaleClear ? PAL.bad : isCur ? PAL.ok : isZeroSrc ? PAL.star : PAL.line}`,
                    borderTop: `4px solid ${isNewZone ? PAL.dp : PAL.p}`,
                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2, fontFamily: FONT.mono,
                  }}
                >
                  <span style={{ fontSize: 13, color: PAL.ink3 }}>{h}</span>
                  <span style={{ fontSize: 30, fontWeight: 700, color: isStaleClear ? PAL.bad : v ? PAL.ok : PAL.ink3 }}>
                    {isStaleClear ? 'T→F' : v ? 'T' : 'F'}
                  </span>
                  <span style={{ fontSize: 11.5, fontWeight: 700, color: isStaleClear ? PAL.bad : isZeroSrc ? PAL.star : isNewZone ? PAL.dp : PAL.p }}>
                    {isStaleClear ? 'CLEARED!' : isZeroSrc ? 'dp[j-2] (0×)' : isNewZone ? 'Row 2' : 'Row 1'}
                  </span>
                </div>
              );
            })}

            {/* SVG Dataflow Arrows connecting Ghost Row -> Live Row */}
            <svg width={PAD_X * 2 + 6 * BOX_W + 5 * GAP} height={390} style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'visible' }}>
              <defs>
                <marker id="r1d-dp" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1,1 L9,5 L1,9 z" fill={PAL.dp} /></marker>
                <marker id="r1d-dot" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1,1 L9,5 L1,9 z" fill={PAL.dot} /></marker>
                <marker id="r1d-star" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1,1 L9,5 L1,9 z" fill={PAL.star} /></marker>
              </defs>

              {focusJ === 3 ? (
                <g>
                  <line x1={cx(2) + 12} y1={124} x2={cx(3) - 12} y2={232} stroke={PAL.dp} strokeWidth="3.2" strokeDasharray="6 4" markerEnd="url(#r1d-dp)" />
                  <rect x={(cx(2) + cx(3)) / 2 - 64} y={160} width="128" height="26" rx="6" fill={PAL.chrome} stroke={PAL.dp} />
                  <text x={(cx(2) + cx(3)) / 2} y={178} textAnchor="middle" fontFamily={FONT.mono} fontSize="13" fontWeight="700" fill={PAL.dp}>prevDiag = F</text>
                </g>
              ) : (
                <g>
                  <line x1={cx(4)} y1={124} x2={cx(4)} y2={232} stroke={PAL.dot} strokeWidth="3.4" markerEnd="url(#r1d-dot)" />
                  <rect x={cx(4) + 10} y={162} width="112" height="26" rx="6" fill={PAL.chrome} stroke={PAL.dot} />
                  <text x={cx(4) + 66} y={180} textAnchor="middle" fontFamily={FONT.mono} fontSize="13" fontWeight="700" fill={PAL.dot}>temp = T</text>
                  <path
                    d={`M ${cx(2)} 340 Q ${(cx(2) + cx(4)) / 2} 388 ${cx(4) - 6} 342`}
                    fill="none" stroke={PAL.star} strokeWidth="2.8" strokeDasharray="6 4" markerEnd="url(#r1d-star)"
                  />
                </g>
              )}
            </svg>
          </div>
        </div>

        {/* L1 Cache Line Metric Bar */}
        <div style={{ padding: '14px 18px', borderRadius: 10, backgroundColor: PAL.okBg, border: `1.5px solid ${PAL.okBd}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontFamily: FONT.mono, fontSize: 16, fontWeight: 700, color: PAL.ok }}>L1 CACHE LINE OPTIMALITY (n ≤ 20)</span>
          <span style={{ fontFamily: FONT.mono, fontSize: 17, fontWeight: 700, color: PAL.ink }}>Peak: n + 1 ≤ 21 bytes + 2 scalar registers (vs 441 B in 2D)</span>
        </div>
      </Card>

      {/* RIGHT: 3-REGISTER PIPELINE + KATEX 1D TRANSITION */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <Card eyebrow="CPU Scalar Register Tray" title="Exact 3-Step In-Place Update Protocol" style={{ flex: 1.15 }}>
          <div style={{ padding: '14px 16px', borderRadius: 9, backgroundColor: PAL.dotBg, borderLeft: `4px solid ${PAL.dot}` }}>
            <div style={{ fontFamily: FONT.mono, fontSize: 14, fontWeight: 700, color: PAL.dot }}>1. SNAPSHOT BEFORE OVERWRITE</div>
            <div style={{ marginTop: 6 }}><KaTeX display={false} fontSize={19} tex={`${tc('dp', 'temp')} \\leftarrow ${tc('dp', 'dp')}[${tc('p', 'j')}] \\quad (\\text{old } ${tc('dp', 'dp')}[${tc('s', 'i')} - 1][${tc('p', 'j')}])`} /></div>
          </div>

          <div style={{ padding: '14px 16px', borderRadius: 9, backgroundColor: PAL.starBg, borderLeft: `4px solid ${PAL.star}` }}>
            <div style={{ fontFamily: FONT.mono, fontSize: 14, fontWeight: 700, color: PAL.star }}>2. COMPUTE NEW dp[j] IN-PLACE</div>
            <div style={{ marginTop: 6 }}>
              <KaTeX
                fontSize={17.5}
                tex={`${tc('dp', 'dp')}[${tc('p', 'j')}] = \\begin{cases} ${tc('dp', 'dp')}[${tc('p', 'j')} - 2] \\lor (${tc('dot', 'm')} \\land ${tc('dp', 'temp')}) & ${tc('p', 'p')}[${tc('p', 'j')}-1] = ${tc('star', '\\text{*}')} \\\\[4pt] ${tc('dot', 'm')} \\land ${tc('dp', 'prevDiag')} & \\text{otherwise} \\end{cases}`}
              />
            </div>
          </div>

          <div style={{ padding: '14px 16px', borderRadius: 9, backgroundColor: PAL.dpBg, borderLeft: `4px solid ${PAL.dp}` }}>
            <div style={{ fontFamily: FONT.mono, fontSize: 14, fontWeight: 700, color: PAL.dp }}>3. ROTATE DIAGONAL FOR j + 1</div>
            <div style={{ marginTop: 6 }}><KaTeX display={false} fontSize={19} tex={`${tc('dp', 'prevDiag')} \\leftarrow ${tc('dp', 'temp')}`} /></div>
          </div>
        </Card>

        <Card
          eyebrow="Critical 1D Bug Warning"
          title="Why Stale TRUE Values Must Be Overwritten"
          accent={staleOn ? PAL.bad : PAL.line}
          style={{ flex: 0.72, backgroundColor: staleOn ? '#1e1116' : PAL.surface }}
        >
          <div style={{ fontSize: 17.5, color: PAL.ink2, lineHeight: 1.52 }}>
            In 2D DP, skipping mismatches works because fresh cells start <span style={{ fontFamily: FONT.mono, color: PAL.bad }}>false</span>. In 1D DP, <span style={{ fontFamily: FONT.mono, color: PAL.dp }}>dp[3]</span> still holds <strong style={{ color: PAL.ok }}>TRUE from Row 1</strong> — always assign <span style={{ fontFamily: FONT.mono, color: PAL.bad, fontWeight: 700 }}>dp[j] = false</span> explicitly!
          </div>
        </Card>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════
   CHAPTER 09 — METHOD 5: THOMPSON NFA PARALLEL FINITE AUTOMATON
   ═══════════════════════════════════════════════════════════════════════════ */
export const Chapter09ThompsonNFA: React.FC<{ chapter: ChapterRecord }> = ({ chapter }) => {
  const frame = useCurrentFrame();
  const cEps = getBeat(chapter.cues, 'eps_init');
  const cSim = getBeat(chapter.cues, 'simulate');

  const epsOn = isBeatReached(frame, cEps);
  const simOn = isBeatReached(frame, cSim);
  const simProg = beatProgress(frame, cSim);

  // Determine active NFA state set across simulation sub-phases
  let phaseTitle = 'STEP 0 · COMPILE PATTERN INTO k + 1 = 4 STATES';
  let activeSet = [0];
  let fired: 'none' | 'a1' | 'a2' | 'b' = 'none';
  let dpRow = 0;

  if (simOn) {
    if (simProg < 0.30) {
      phaseTitle = "STEP 2 · READ s[0] = 'a' → q1 LOOPS + ε-CLOSE → {q1, q2}";
      activeSet = [1, 2];
      fired = 'a1';
      dpRow = 1;
    } else if (simProg < 0.60) {
      phaseTitle = "STEP 3 · READ s[1] = 'a' → q1 LOOPS AGAIN + ε-CLOSE → {q1, q2}";
      activeSet = [1, 2];
      fired = 'a2';
      dpRow = 2;
    } else {
      phaseTitle = "STEP 4 · READ s[2] = 'b' → q2 ADVANCES TO q3 (ACCEPT!) → TRUE";
      activeSet = [3];
      fired = 'b';
      dpRow = 3;
    }
  } else if (epsOn) {
    phaseTitle = 'STEP 1 · INITIAL ε-CLOSURE ACROSS LEADING STARS → {q0, q1, q2}';
    activeSet = [0, 1, 2];
    dpRow = 0;
  }

  const xs = [260, 560, 860, 1160];
  const cy = 196;
  const R = 46;
  const subs = ['c* (col 2)', 'a* (col 4)', 'b (col 5)', 'ACCEPT'];
  const endCols = [0, 2, 4, 5];

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14, minHeight: 0 }}>
      {/* TOP FULL-WIDTH THOMPSON NFA AUTOMATON SVG */}
      <Card
        eyebrow="Method 5 · Thompson NFA"
        title='Compiled Automaton for p = "c*a*b" (Linear-Time, Zero Backtracking)'
        badge={
          <>
            <Tag label="Active State" color={PAL.nfa} bg={PAL.nfaBg} bd={PAL.nfaBd} />
            <Tag label="--- ε-skip (0×)" color={PAL.star} bg={PAL.starBg} bd={PAL.starBd} />
            <Tag label="↺ self-loop (1+×)" color={PAL.dot} bg={PAL.dotBg} bd={PAL.dotBd} />
            <Tag label="◎ Accept q3" color={PAL.ok} bg={PAL.okBg} bd={PAL.okBd} />
          </>
        }
        style={{ flex: 1.35 }}
        bodyStyle={{ justifyContent: 'space-between', padding: '12px 18px', gap: 10 }}
      >
        <div style={{ flex: 1, minHeight: 0, backgroundColor: PAL.inset, borderRadius: 10, border: `1px solid ${PAL.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg width="1360" height="300" viewBox="0 0 1360 300" style={{ width: '100%', height: '100%', maxHeight: 300 }}>
            <defs>
              <marker id="na-nfa" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M1,1 L9,5 L1,9 z" fill={PAL.nfa} /></marker>
              <marker id="na-star" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M1,1 L9,5 L1,9 z" fill={PAL.star} /></marker>
              <marker id="na-dot" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M1,1 L9,5 L1,9 z" fill={PAL.dot} /></marker>
              <marker id="na-p" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M1,1 L9,5 L1,9 z" fill={PAL.p} /></marker>
              <marker id="na-ok" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M1,1 L9,5 L1,9 z" fill={PAL.ok} /></marker>
            </defs>

            {/* START pointer */}
            <line x1="90" y1={cy} x2={xs[0] - R - 10} y2={cy} stroke={PAL.nfa} strokeWidth="3.2" markerEnd="url(#na-nfa)" />
            <text x="145" y={cy - 14} textAnchor="middle" fontFamily={FONT.mono} fontSize="16" fontWeight="700" fill={PAL.nfa}>START</text>

            {/* Self-loop q0 ('c') — pill cleanly masks top of loop curve */}
            <path d={`M ${xs[0] - 22} ${cy - R + 2} C ${xs[0] - 74} ${cy - 166}, ${xs[0] + 74} ${cy - 166}, ${xs[0] + 22} ${cy - R - 4}`} fill="none" stroke={PAL.p} strokeWidth="2.8" markerEnd="url(#na-p)" />
            <rect x={xs[0] - 26} y={cy - 154} width="52" height="32" rx="7" fill={PAL.chrome} stroke={PAL.p} strokeWidth="2" />
            <text x={xs[0]} y={cy - 132} textAnchor="middle" fontFamily={FONT.mono} fontSize="20" fontWeight="700" fill={PAL.p}>c</text>

            {/* Self-loop q1 ('a') — pill cleanly masks top of loop curve */}
            <path d={`M ${xs[1] - 22} ${cy - R + 2} C ${xs[1] - 74} ${cy - 166}, ${xs[1] + 74} ${cy - 166}, ${xs[1] + 22} ${cy - R - 4}`} fill="none" stroke={fired === 'a1' || fired === 'a2' ? PAL.dot : PAL.p} strokeWidth={fired === 'a1' || fired === 'a2' ? '4.2' : '2.8'} markerEnd={fired === 'a1' || fired === 'a2' ? 'url(#na-dot)' : 'url(#na-p)'} />
            <rect x={xs[1] - 26} y={cy - 154} width="52" height="32" rx="7" fill={PAL.chrome} stroke={fired === 'a1' || fired === 'a2' ? PAL.dot : PAL.p} strokeWidth="2.2" />
            <text x={xs[1]} y={cy - 132} textAnchor="middle" fontFamily={FONT.mono} fontSize="20" fontWeight="700" fill={fired === 'a1' || fired === 'a2' ? PAL.dot : PAL.p}>a</text>

            {/* Dashed ε edges q0->q1 and q1->q2 */}
            {[0, 1].map((q) => {
              const hot = epsOn && activeSet.includes(q + 1);
              const midX = (xs[q] + xs[q + 1]) / 2;
              return (
                <g key={`eps-${q}`}>
                  <line x1={xs[q] + R + 2} y1={cy} x2={xs[q + 1] - R - 10} y2={cy} stroke={PAL.star} strokeWidth={hot ? '4' : '2.6'} strokeDasharray="10 6" markerEnd="url(#na-star)" />
                  <rect x={midX - 42} y={cy + 16} width="84" height="30" rx="6" fill={PAL.chrome} stroke={PAL.star} strokeWidth="1.5" />
                  <text x={midX} y={cy + 36} textAnchor="middle" fontFamily={FONT.mono} fontSize="15" fontWeight="700" fill={PAL.star}>ε (0×)</text>
                </g>
              );
            })}

            {/* Forward 'b' edge q2->q3 */}
            <line x1={xs[2] + R + 2} y1={cy} x2={xs[3] - R - 10} y2={cy} stroke={fired === 'b' ? PAL.ok : PAL.p} strokeWidth={fired === 'b' ? '4.5' : '3'} markerEnd={fired === 'b' ? 'url(#na-ok)' : 'url(#na-p)'} />
            <rect x={(xs[2] + xs[3]) / 2 - 26} y={cy - 48} width="52" height="34" rx="7" fill={fired === 'b' ? PAL.okBg : PAL.surface} stroke={fired === 'b' ? PAL.ok : PAL.p} strokeWidth="2" />
            <text x={(xs[2] + xs[3]) / 2} y={cy - 25} textAnchor="middle" fontFamily={FONT.mono} fontSize="20" fontWeight="700" fill={fired === 'b' ? PAL.ok : PAL.p}>b</text>

            {/* States q0 .. q3 */}
            {xs.map((x, q) => {
              const on = activeSet.includes(q);
              const isAcc = q === 3;
              const col = on ? (isAcc ? PAL.ok : epsOn && !simOn ? PAL.star : PAL.nfa) : isAcc ? PAL.ok : PAL.lineHi;
              return (
                <g key={`q-${q}`}>
                  {on && <circle cx={x} cy={cy} r={R + 11} fill="none" stroke={col} strokeWidth="2.8" opacity="0.55" />}
                  <circle cx={x} cy={cy} r={R} fill={on ? PAL.elev : PAL.surface} stroke={col} strokeWidth={on ? '4' : '2.4'} />
                  {isAcc && <circle cx={x} cy={cy} r={R - 9} fill="none" stroke={col} strokeWidth="2" />}
                  <text x={x} y={cy + 8} textAnchor="middle" fontFamily={FONT.mono} fontSize="24" fontWeight="700" fill={on || isAcc ? col : PAL.ink2}>q{q}</text>
                  <text x={x} y={cy + R + 32} textAnchor="middle" fontFamily={FONT.mono} fontSize="15" fontWeight="700" fill={isAcc ? PAL.ok : q < 2 ? PAL.star : PAL.p}>{subs[q]}</text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Live Phase Banner */}
        <div style={{ padding: '12px 18px', borderRadius: 9, backgroundColor: fired === 'b' ? PAL.okBg : PAL.elev, border: `1.5px solid ${fired === 'b' ? PAL.okBd : PAL.nfaBd}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: FONT.mono }}>
          <span style={{ fontSize: 16.5, fontWeight: 700, color: fired === 'b' ? PAL.ok : PAL.ink }}>{phaseTitle}</span>
          <Tag label={`curr = {${activeSet.map((q) => `q${q}`).join(', ')}}`} color={fired === 'b' ? PAL.ok : PAL.nfa} bg={PAL.chrome} bd={fired === 'b' ? PAL.okBd : PAL.nfaBd} size={15} />
        </div>
      </Card>

      {/* BOTTOM 2-COLUMN: EXACT NFA <-> DP BIJECTION FORMULA + EARLY EXIT ADVANTAGE */}
      <div style={{ flex: 0.72, display: 'grid', gridTemplateColumns: '1.25fr 1fr', gap: 16, minHeight: 0 }}>
        <Card eyebrow="Mathematical Duality" title="1-to-1 Bijection Between Thompson NFA and Bottom-Up 2D DP">
          <div style={{ padding: '12px 16px', borderRadius: 9, backgroundColor: PAL.inset, border: `1px solid ${PAL.line}` }}>
            <KaTeX
              fontSize={22}
              tex={`${tc('nfa', 'q')} \\in ${tc('nfa', 'curr')}_{${tc('s', 'i')}} \\iff ${tc('dp', 'dp')}[${tc('s', 'i')}][\\text{endCol}(${tc('nfa', 'q')})] = ${tc('ok', '\\text{TRUE}')}`}
            />
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {activeSet.map((q) => (
              <Tag
                key={q}
                label={`q${q}  ↔  dp[${dpRow}][${endCols[q]}] = TRUE`}
                color={q === 3 ? PAL.ok : PAL.dp}
                bg={q === 3 ? PAL.okBg : PAL.dpBg}
                bd={q === 3 ? PAL.okBd : PAL.dpBd}
                size={15}
              />
            ))}
          </div>
        </Card>

        <Card eyebrow="Production Regex Engine Power" title="Early Rejection & Why RE2 / Rust Never Hang">
          <div style={{ fontSize: 17.5, color: PAL.ink2, lineHeight: 1.52 }}>
            Tracking the <strong style={{ color: PAL.ink }}>entire active state set</strong> merges duplicate paths automatically in <span style={{ fontFamily: FONT.mono, color: PAL.nfa, fontWeight: 700 }}>boolean[k + 1]</span>. If <span style={{ fontFamily: FONT.mono, color: PAL.bad, fontWeight: 700 }}>next == ∅</span> mid-string, the NFA returns <span style={{ fontFamily: FONT.mono, color: PAL.bad }}>false</span> immediately without scanning the rest of <span style={{ fontFamily: FONT.mono, color: PAL.s }}>s</span>!
          </div>
        </Card>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════
   CHAPTER 10 — ALL 5 METHODS HEAD-TO-HEAD COMPARISON & DECISION GUIDE
   ═══════════════════════════════════════════════════════════════════════════ */
export const Chapter10Summary: React.FC<{ chapter: ChapterRecord }> = ({ chapter }) => {
  const frame = useCurrentFrame();
  const cTab = getBeat(chapter.cues, 'table');
  const cTake = getBeat(chapter.cues, 'takeaway');
  const barProg = beatProgress(frame, cTab);
  const takeOn = isBeatReached(frame, cTake);

  const methods = [
    { name: '1. Naive Recursion', timeTex: `O(2^{${tc('s', 'm')} + ${tc('p', 'n')}})`, spaceTex: `O(${tc('s', 'm')} + ${tc('p', 'n')})`, ops: 824, opsTxt: '824 calls', col: PAL.bad, note: 'Exponential TLE on repeated stars (backtrack bomb).' },
    { name: '2. Top-Down Memo (byte[][])', timeTex: `O(${tc('s', 'm')} \\cdot ${tc('p', 'n')})`, spaceTex: `O(${tc('s', 'm')} \\cdot ${tc('p', 'n')})`, ops: 61, opsTxt: '61 calls', col: PAL.star, note: 'Lazy reachability skips unreachable cells; zero boxing.' },
    { name: '3. Bottom-Up 2D DP', timeTex: `\\Theta(${tc('s', 'm')} \\cdot ${tc('p', 'n')})`, spaceTex: `\\Theta(${tc('s', 'm')} \\cdot ${tc('p', 'n')})`, ops: 81, opsTxt: '81 ops', col: PAL.dp, note: 'Clean iterative table; supports full match backtracking.' },
    { name: '4. 1D Rolling DP (Optimal)', timeTex: `\\Theta(${tc('s', 'm')} \\cdot ${tc('p', 'n')})`, spaceTex: `\\Theta(${tc('p', 'n')})`, ops: 81, opsTxt: '81 ops', col: PAL.ok, note: 'Single ≤21 B row fits 1 L1 cache line + 2 registers.' },
    { name: '5. Thompson NFA Engine', timeTex: `O(${tc('s', 'm')} \\cdot ${tc('nfa', 'k')})`, spaceTex: `\\Theta(${tc('nfa', 'k')})`, ops: 50, opsTxt: '50 ops', col: PAL.nfa, note: 'Compiles k ≤ n atoms; early exit on empty active set.' },
  ];

  const maxLog = Math.log10(825);

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16, minHeight: 0 }}>
      {/* FULL-WIDTH COMPARISON TABLE + ANIMATED LOG-SCALE BENCHMARK BARS */}
      <Card
        eyebrow="Complete Complexity & Constant-Factor Matrix"
        title='All 5 Methods Benchmarked on Backtrack Bomb ("aaaaaaab" vs "a*a*a*a*c")'
        badge={<Tag label="Log₁₀ Visual Bar Scale" color={PAL.dp} bg={PAL.dpBg} bd={PAL.dpBd} />}
        style={{ flex: 1.35 }}
        bodyStyle={{ padding: '12px 18px', justifyContent: 'space-between' }}
      >
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: PAL.inset, borderBottom: `1.5px solid ${PAL.lineHi}` }}>
              <th style={{ padding: '12px 14px', textAlign: 'left', fontFamily: FONT.mono, fontSize: 13, color: PAL.ink3 }}>METHOD</th>
              <th style={{ padding: '12px 14px', textAlign: 'center', fontFamily: FONT.mono, fontSize: 13, color: PAL.ink3 }}>TIME</th>
              <th style={{ padding: '12px 14px', textAlign: 'center', fontFamily: FONT.mono, fontSize: 13, color: PAL.ink3 }}>AUX SPACE</th>
              <th style={{ padding: '12px 14px', textAlign: 'left', fontFamily: FONT.mono, fontSize: 13, color: PAL.ink3, width: 340 }}>BACKTRACK BOMB OPS</th>
              <th style={{ padding: '12px 14px', textAlign: 'left', fontFamily: FONT.mono, fontSize: 13, color: PAL.ink3 }}>ENGINEERING PROFILE</th>
            </tr>
          </thead>
          <tbody>
            {methods.map((m, idx) => {
              const targetPct = (Math.log10(m.ops + 1) / maxLog) * 100;
              const animPct = targetPct * interpolate(barProg, [idx * 0.08, idx * 0.08 + 0.35], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
              return (
                <tr key={m.name} style={{ borderBottom: `1px solid ${PAL.line}`, backgroundColor: idx === 3 ? 'rgba(66, 201, 135, 0.06)' : 'transparent' }}>
                  <td style={{ padding: '13px 14px', fontSize: 18, fontWeight: 700, color: m.col, whiteSpace: 'nowrap' }}>{m.name}</td>
                  <td style={{ padding: '10px 14px', textAlign: 'center' }}><KaTeX display={false} fontSize={19} tex={m.timeTex} /></td>
                  <td style={{ padding: '10px 14px', textAlign: 'center' }}><KaTeX display={false} fontSize={19} tex={m.spaceTex} /></td>
                  <td style={{ padding: '10px 14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{ flex: 1, height: 14, borderRadius: 7, backgroundColor: PAL.inset, overflow: 'hidden', border: `1px solid ${PAL.line}` }}>
                        <div style={{ width: `${animPct}%`, height: '100%', backgroundColor: m.col, borderRadius: 7 }} />
                      </div>
                      <span style={{ fontFamily: FONT.mono, fontSize: 15, fontWeight: 700, color: m.col, width: 88, textAlign: 'right' }}>{m.opsTxt}</span>
                    </div>
                  </td>
                  <td style={{ padding: '10px 14px', fontSize: 16, color: PAL.ink2 }}>{m.note}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>

      {/* BOTTOM 3 ENGINEERING DECISION CARDS */}
      <div style={{ flex: 0.72, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, opacity: takeOn ? 1 : 0.35 }}>
        <Card eyebrow="Best Overall Interviews & Speed" title="Pick 1D Rolling DP" accent={PAL.ok}>
          <div style={{ fontSize: 16.5, color: PAL.ink2, lineHeight: 1.48 }}>
            Lowest memory (<strong style={{ color: PAL.ok }}>Θ(n) ≤ 21 bytes</strong>), sequential L1 cache streaming, zero recursion overhead. Remember to clear stale <span style={{ fontFamily: FONT.mono, color: PAL.bad }}>false</span> entries!
          </div>
        </Card>
        <Card eyebrow="Best for Sparse Patterns" title="Pick Top-Down byte[][] Memo" accent={PAL.star}>
          <div style={{ fontSize: 16.5, color: PAL.ink2, lineHeight: 1.48 }}>
            Most intuitive lookahead recurrence (<span style={{ fontFamily: FONT.mono, color: PAL.p }}>j + 2</span>), skips unreachable cells, short-circuits early, and avoids <span style={{ fontFamily: FONT.mono, color: PAL.dp }}>Boolean</span> boxing overhead.
          </div>
        </Card>
        <Card eyebrow="Best for Production Regex Engines" title="Pick Thompson NFA" accent={PAL.nfa}>
          <div style={{ fontSize: 16.5, color: PAL.ink2, lineHeight: 1.48 }}>
            Compiles pattern once into <span style={{ fontFamily: FONT.mono, color: PAL.nfa }}>k ≤ n</span> tokens, streams characters in parallel with instant early-exit rejection — powering RE2 &amp; Rust regex!
          </div>
        </Card>
      </div>
    </div>
  );
};
