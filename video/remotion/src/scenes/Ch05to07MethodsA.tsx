import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import {
  ChapterRecord, FONT, PAL, beatProgress, beatSpring, getBeat, isBeatActive, isBeatReached, tc,
} from '../theme';
import { Card, Tag } from '../components/FrameShell';
import { KaTeX } from '../components/KaTeX';

/* ═══════════════════════════════════════════════════════════════════════════
   CHAPTER 05 — METHOD 1: NAIVE RECURSION & OVERLAPPING SUBPROBLEMS
   ═══════════════════════════════════════════════════════════════════════════ */
export const Chapter05NaiveRecursion: React.FC<{ chapter: ChapterRecord }> = ({ chapter }) => {
  const frame = useCurrentFrame();
  const cRec = getBeat(chapter.cues, 'recurrence');
  const cExp = getBeat(chapter.cues, 'explosion');

  const expOn = isBeatReached(frame, cExp);
  const expProg = beatProgress(frame, cExp);

  // Clean binary recursion tree coordinates inside 980x620 SVG
  const nodes = [
    { id: 0, x: 490, y: 54,  lbl: 'dfs(0, 0)', dup: false, lvl: 0 },
    { id: 1, x: 260, y: 174, lbl: 'dfs(0, 2)', dup: false, lvl: 1, p: 0, e: '0× skip' },
    { id: 2, x: 720, y: 174, lbl: 'dfs(1, 0)', dup: false, lvl: 1, p: 0, e: '1+× eat' },
    { id: 3, x: 145, y: 310, lbl: 'dfs(0, 4)', dup: false, lvl: 2, p: 1, e: '0×' },
    { id: 4, x: 375, y: 310, lbl: 'dfs(1, 2)', dup: true,  lvl: 2, p: 1, e: '1+×' },
    { id: 5, x: 605, y: 310, lbl: 'dfs(1, 2)', dup: true,  lvl: 2, p: 2, e: '0×' },
    { id: 6, x: 835, y: 310, lbl: 'dfs(2, 0)', dup: false, lvl: 2, p: 2, e: '1+×' },
    { id: 7,  x: 82,  y: 454, lbl: '(0,6)', dup: false, lvl: 3, p: 3 },
    { id: 8,  x: 205, y: 454, lbl: '(1,4)', dup: true,  lvl: 3, p: 3 },
    { id: 9,  x: 315, y: 454, lbl: '(1,4)', dup: true,  lvl: 3, p: 4 },
    { id: 10, x: 435, y: 454, lbl: '(2,2)', dup: true,  lvl: 3, p: 4 },
    { id: 11, x: 545, y: 454, lbl: '(1,4)', dup: true,  lvl: 3, p: 5 },
    { id: 12, x: 665, y: 454, lbl: '(2,2)', dup: true,  lvl: 3, p: 5 },
    { id: 13, x: 775, y: 454, lbl: '(2,2)', dup: true,  lvl: 3, p: 6 },
    { id: 14, x: 898, y: 454, lbl: '(3,0)', dup: false, lvl: 3, p: 6 },
  ];

  const dupReveal = expOn ? interpolate(expProg, [0.08, 0.55], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 0;

  return (
    <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1.15fr 1fr', gap: 18, minHeight: 0 }}>
      {/* LEFT: MASSIVE RECURSION TREE SHOWING DUPLICATE SUBPROBLEMS */}
      <Card
        eyebrow="Method 1 · Top-Down Without Cache"
        title='Overlapping Call Tree on "aaaaaaab" vs "a*a*a*a*c"'
        accent={expOn ? PAL.bad : PAL.line}
        badge={
          <>
            <Tag label="Time: O(2^(m+n))" color={PAL.bad} bg={PAL.badBg} bd={PAL.badBd} />
            <Tag label="Stack: O(m + n)" color={PAL.ink2} bg={PAL.elev} bd={PAL.lineHi} />
          </>
        }
        bodyStyle={{ padding: '12px 14px', justifyContent: 'space-between' }}
      >
        <div style={{ flex: 1, backgroundColor: PAL.inset, borderRadius: 10, border: `1px solid ${PAL.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg width="980" height="540" viewBox="0 0 980 540" style={{ width: '100%', height: '100%' }}>
            {/* Edges */}
            {nodes.filter((n) => n.p !== undefined).map((n) => {
              const par = nodes[n.p!];
              const visible = n.lvl <= 1 || (n.lvl === 2 && (expOn || frame > cRec.startFrame + 120)) || (n.lvl === 3 && expOn);
              if (!visible) return null;
              const isBad = n.dup && dupReveal > 0.3;
              const mx = (par.x + n.x) / 2;
              const my = (par.y + n.y) / 2;
              return (
                <g key={`e-${n.id}`}>
                  <path
                    d={`M ${par.x} ${par.y + 24} C ${par.x} ${my}, ${n.x} ${my}, ${n.x} ${n.y - 24}`}
                    fill="none"
                    stroke={isBad ? PAL.bad : n.e?.includes('0×') ? PAL.star : PAL.dot}
                    strokeWidth={isBad ? 2.4 : 1.8}
                    opacity={isBad ? 0.9 : 0.65}
                  />
                  {n.e && (
                    <g>
                      <rect x={mx - 34} y={my - 11} width="68" height="22" rx="5" fill={PAL.chrome} stroke={PAL.line} />
                      <text x={mx} y={my + 4} textAnchor="middle" fontFamily={FONT.mono} fontSize="12" fontWeight="700" fill={n.e.includes('0×') ? PAL.star : PAL.dot}>
                        {n.e}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}

            {/* Crimson dashed bridge linking identical dfs(1, 2) duplicates */}
            {dupReveal > 0.2 && (
              <g opacity={dupReveal}>
                <path
                  d="M 435 310 Q 490 272 545 310"
                  fill="none"
                  stroke={PAL.bad}
                  strokeWidth="2.8"
                  strokeDasharray="6 4"
                />
                <rect x="424" y="256" width="132" height="26" rx="6" fill={PAL.chrome} stroke={PAL.bad} strokeWidth="1.5" />
                <text x="490" y="274" textAnchor="middle" fontFamily={FONT.mono} fontSize="13" fontWeight="700" fill={PAL.bad}>
                  IDENTICAL STATE!
                </text>
              </g>
            )}

            {/* Nodes */}
            {nodes.map((n) => {
              const visible = n.lvl <= 1 || (n.lvl === 2 && (expOn || frame > cRec.startFrame + 120)) || (n.lvl === 3 && expOn);
              if (!visible) return null;
              const isDupHi = n.dup && dupReveal > 0.25;
              const w = n.lvl === 3 ? 96 : 124;
              const h = 44;
              return (
                <g key={n.id}>
                  <rect
                    x={n.x - w / 2}
                    y={n.y - h / 2}
                    width={w}
                    height={h}
                    rx="8"
                    fill={isDupHi ? '#2d141a' : PAL.surface}
                    stroke={isDupHi ? PAL.bad : n.lvl === 0 ? PAL.nfa : PAL.lineHi}
                    strokeWidth={isDupHi ? 2.6 : 1.6}
                  />
                  <text
                    x={n.x}
                    y={n.y + 6}
                    textAnchor="middle"
                    fontFamily={FONT.mono}
                    fontSize={n.lvl === 3 ? '15' : '17'}
                    fontWeight="700"
                    fill={isDupHi ? PAL.bad : PAL.ink}
                  >
                    {n.lbl}
                  </text>
                </g>
              );
            })}

            {/* Bottom call counter banner inside SVG */}
            {expOn && (
              <g opacity={dupReveal}>
                <rect x="170" y="492" width="640" height="38" rx="8" fill="#2b1318" stroke={PAL.bad} strokeWidth="1.6" />
                <text x="490" y="517" textAnchor="middle" fontFamily={FONT.mono} fontSize="16" fontWeight="700" fill={PAL.bad}>
                  Red nodes repeat the EXACT same (i, j) suffix → 824+ redundant calls!
                </text>
              </g>
            )}
          </svg>
        </div>
      </Card>

      {/* RIGHT: FORMAL KATEX SUFFIX RECURRENCE + WHY IT EXPLODES */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <Card eyebrow="Formal Top-Down Recurrence" title="Suffix State match(i, j) = s[i..] ~ p[j..]" style={{ flex: 1.25 }}>
          <div style={{ padding: '16px 14px', borderRadius: 10, backgroundColor: PAL.inset, border: `1px solid ${PAL.line}` }}>
            <KaTeX
              fontSize={20}
              tex={`${tc('dot', 'first')} = (${tc('s', 'i')} < ${tc('s', 'm')}) \\land (${tc('p', 'p')}[${tc('p', 'j')}] = ${tc('dot', '\\text{.}')} \\lor ${tc('p', 'p')}[${tc('p', 'j')}] = ${tc('s', 's')}[${tc('s', 'i')}])`}
            />
          </div>
          <div style={{ padding: '18px 14px', borderRadius: 10, backgroundColor: PAL.inset, border: `1px solid ${PAL.line}` }}>
            <KaTeX
              fontSize={19.5}
              tex={`${tc('nfa', 'dfs')}(${tc('s', 'i')}, ${tc('p', 'j')}) = \\begin{cases} ${tc('s', 'i')} = ${tc('s', 'm')} & \\text{if } ${tc('p', 'j')} = ${tc('p', 'n')} \\\\[6pt] ${tc('nfa', 'dfs')}(${tc('s', 'i')}, ${tc('p', 'j')} + 2) \\lor (${tc('dot', 'first')} \\land ${tc('nfa', 'dfs')}(${tc('s', 'i')} + 1, ${tc('p', 'j')})) & \\text{if } ${tc('p', 'p')}[${tc('p', 'j')} + 1] = ${tc('star', '\\text{*}')} \\\\[6pt] ${tc('dot', 'first')} \\land ${tc('nfa', 'dfs')}(${tc('s', 'i')} + 1, ${tc('p', 'j')} + 1) & \\text{otherwise} \\end{cases}`}
            />
          </div>
          <div style={{ fontSize: 17.5, color: PAL.ink2, lineHeight: 1.5 }}>
            Forward lookahead <span style={{ fontFamily: FONT.mono, color: PAL.p }}>p[j + 1] == '*'</span> cleanly skips half-token indices, <strong>but without a cache</strong> every overlapping split recomputes the exact same suffix!
          </div>
        </Card>

        <Card eyebrow="Combinatorial Explosion" title="Why Total Unique States Are Tiny" accent={expOn ? PAL.bad : PAL.line} style={{ flex: 0.72 }}>
          <div style={{ padding: '12px 14px', borderRadius: 9, backgroundColor: PAL.inset, border: `1px solid ${PAL.line}` }}>
            <KaTeX
              fontSize={21}
              tex={`\\text{Unique } (${tc('s', 'i')}, ${tc('p', 'j')}) \\text{ pairs} \\le (${tc('s', 'm')} + 1)(${tc('p', 'n')} + 1) \\ll 2^{${tc('s', 'm')} + ${tc('p', 'n')}}`}
            />
          </div>
          <div style={{ fontSize: 17, color: PAL.ink2 }}>
            For <span style={{ fontFamily: FONT.mono, color: PAL.s }}>m = 8, n = 9</span>, there are at most <strong style={{ color: PAL.ok }}>90 unique states</strong> — yet naive recursion makes <strong style={{ color: PAL.bad }}>824 calls</strong>!
          </div>
        </Card>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════
   CHAPTER 06 — METHOD 2: TOP-DOWN MEMOIZED DFS (byte[][] CACHE)
   ═══════════════════════════════════════════════════════════════════════════ */
export const Chapter06TopDownMemo: React.FC<{ chapter: ChapterRecord }> = ({ chapter }) => {
  const frame = useCurrentFrame();
  const cGrid = getBeat(chapter.cues, 'cache_grid');
  const cHit = getBeat(chapter.cues, 'cache_hit');
  const cLazy = getBeat(chapter.cues, 'lazy_win');

  const hitOn = isBeatReached(frame, cHit);
  const lazyOn = isBeatReached(frame, cLazy);
  const hitSp = beatSpring(frame, cHit.startFrame);

  // Sparse memo preview for s="aab" (m=3), p="c*a*b" (n=5) — exact Top-Down reachability!
  // Visited states: (0,0)->(0,2)->(0,4)->(0,5)F, (1,2)->(1,4)->(1,5)F, (2,2)->(2,4)->(2,5)F, (3,5)T!
  // Plus show cache-hit schematic cleanly on Backtrack Bomb!
  const memoRows = [
    ['+1', '·', '+1', '·', '-1', '-1'],
    ['·',  '·', '+1', '·', '-1', '-1'],
    ['·',  '·', '·',  '·', '+1', '-1'],
    ['·',  '·', '·',  '·', '·',  '+1'],
  ];
  const sHdr = ['a', 'a', 'b', '∅'];
  const pHdr = ['c', '*', 'a', '*', 'b', '∅'];

  return (
    <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1.18fr 1fr', gap: 18, minHeight: 0 }}>
      {/* LEFT: PRUNED CALL DAG WITH O(1) CACHE HIT + BAR COMPARISON */}
      <Card
        eyebrow="Method 2 · Memoized Call Graph"
        title="O(1) Cache Hits Prune Entire Duplicate Subtrees"
        accent={hitOn ? PAL.star : PAL.line}
        badge={
          <>
            <Tag label="Time: O(m · n)" color={PAL.ok} bg={PAL.okBg} bd={PAL.okBd} />
            <Tag label="Cache: byte[m+1][n+1]" color={PAL.dp} bg={PAL.dpBg} bd={PAL.dpBd} />
          </>
        }
        bodyStyle={{ justifyContent: 'space-between', gap: 14 }}
      >
        <div style={{ flex: 1, backgroundColor: PAL.inset, borderRadius: 10, border: `1px solid ${PAL.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg width="960" height="440" viewBox="0 0 960 440" style={{ width: '100%', height: '100%' }}>
            <defs>
              <marker id="m-star" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1,1 L9,5 L1,9 z" fill={PAL.star} /></marker>
              <marker id="m-dot" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1,1 L9,5 L1,9 z" fill={PAL.dot} /></marker>
              <marker id="m-dp" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1,1 L9,5 L1,9 z" fill={PAL.dp} /></marker>
            </defs>

            {/* Primary branches */}
            <path d="M 480 76 C 480 120, 280 120, 280 162" fill="none" stroke={PAL.star} strokeWidth="2.4" markerEnd="url(#m-star)" />
            <path d="M 480 76 C 480 120, 680 120, 680 162" fill="none" stroke={PAL.dot} strokeWidth="2.4" markerEnd="url(#m-dot)" />
            <path d="M 280 214 C 280 262, 390 262, 390 302" fill="none" stroke={PAL.dp} strokeWidth="2.4" markerEnd="url(#m-dp)" />
            <path d="M 280 214 C 280 262, 160 262, 160 302" fill="none" stroke={PAL.star} strokeWidth="2.0" opacity="0.7" markerEnd="url(#m-star)" />

            {/* Cache-hit dashed arrow */}
            <g opacity={hitOn ? hitSp : 0.18}>
              <path d="M 680 214 C 680 262, 680 262, 680 302" fill="none" stroke={PAL.star} strokeWidth="2.8" strokeDasharray="7 4" markerEnd="url(#m-star)" />
              <path d="M 596 330 Q 535 280 472 326" fill="none" stroke={PAL.star} strokeWidth="2.6" strokeDasharray="6 4" markerEnd="url(#m-star)" />
              <rect x="488" y="266" width="136" height="26" rx="6" fill={PAL.chrome} stroke={PAL.star} strokeWidth="1.5" />
              <text x="556" y="284" textAnchor="middle" fontFamily={FONT.mono} fontSize="13" fontWeight="700" fill={PAL.star}>
                O(1) REUSE!
              </text>
              {/* Crossed-out pruned subtree */}
              <path d="M 680 356 L 625 408 M 680 356 L 735 408" stroke={PAL.ink3} strokeWidth="1.6" strokeDasharray="4 4" opacity="0.45" />
              <text x="680" y="424" textAnchor="middle" fontFamily={FONT.mono} fontSize="13" fontWeight="700" fill={PAL.ok}>
                ENTIRE SUBTREE PRUNED ✓
              </text>
            </g>

            {/* Nodes */}
            {[
              { x: 480, y: 50,  lbl: 'dfs(0, 0)', col: PAL.nfa, bg: PAL.elev },
              { x: 280, y: 188, lbl: 'dfs(0, 2)', col: PAL.dp,  bg: PAL.surface },
              { x: 680, y: 188, lbl: 'dfs(1, 0)', col: PAL.dp,  bg: PAL.surface },
              { x: 160, y: 330, lbl: '(0, 4) -1', col: PAL.ink2, bg: PAL.surface },
              { x: 390, y: 330, lbl: '(1, 2) -1', col: PAL.ok,  bg: '#13251d' },
            ].map((nd, i) => (
              <g key={i}>
                <rect x={nd.x - 78} y={nd.y - 25} width="156" height="50" rx="9" fill={nd.bg} stroke={nd.col} strokeWidth="2.2" />
                <text x={nd.x} y={nd.y + 6} textAnchor="middle" fontFamily={FONT.mono} fontSize="17" fontWeight="700" fill={nd.col}>{nd.lbl}</text>
              </g>
            ))}

            {/* Highlighted CACHE HIT node */}
            <g opacity={hitOn ? 1 : 0.25}>
              <rect x={680 - 84} y={330 - 27} width="168" height="54" rx="9" fill="#211738" stroke={PAL.star} strokeWidth="2.8" strokeDasharray="5 3" />
              <text x="680" y="328" textAnchor="middle" fontFamily={FONT.mono} fontSize="15" fontWeight="700" fill={PAL.star}>CACHE HIT</text>
              <text x="680" y="348" textAnchor="middle" fontFamily={FONT.mono} fontSize="14" fontWeight="700" fill={PAL.ink}>memo[1][2] = -1</text>
            </g>
          </svg>
        </div>

        {/* Bottom Live Bar Contrast on Backtrack Bomb */}
        <div style={{ padding: '14px 18px', borderRadius: 10, backgroundColor: PAL.inset, border: `1px solid ${lazyOn ? PAL.starBd : PAL.line}`, opacity: lazyOn ? 1 : 0.35 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
            <span style={{ fontFamily: FONT.mono, fontSize: 14, fontWeight: 700, color: PAL.ink }}>BACKTRACK BOMB CALLS ("aaaaaaab" vs "a*a*a*a*c")</span>
            <span style={{ fontFamily: FONT.mono, fontSize: 14, fontWeight: 700, color: PAL.ok }}>92.6% CALLS ELIMINATED!</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <span style={{ fontFamily: FONT.mono, fontSize: 15, color: PAL.bad, fontWeight: 700, width: 140 }}>Naive DFS</span>
              <div style={{ flex: 1, height: 18, borderRadius: 9, backgroundColor: PAL.chrome, overflow: 'hidden' }}>
                <div style={{ width: '100%', height: '100%', backgroundColor: PAL.bad, borderRadius: 9 }} />
              </div>
              <span style={{ fontFamily: FONT.mono, fontSize: 16, color: PAL.bad, fontWeight: 700, width: 100, textAlign: 'right' }}>824 calls</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <span style={{ fontFamily: FONT.mono, fontSize: 15, color: PAL.star, fontWeight: 700, width: 140 }}>Memo DFS</span>
              <div style={{ flex: 1, height: 18, borderRadius: 9, backgroundColor: PAL.chrome, overflow: 'hidden' }}>
                <div style={{ width: '9%', height: '100%', backgroundColor: PAL.star, borderRadius: 9 }} />
              </div>
              <span style={{ fontFamily: FONT.mono, fontSize: 16, color: PAL.star, fontWeight: 700, width: 100, textAlign: 'right' }}>61 calls</span>
            </div>
          </div>
        </div>
      </Card>

      {/* RIGHT: SPARSE PRIMITIVE byte[][] MEMO MATRIX + KATEX CACHE RULE */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <Card eyebrow="Zero-Boxing Primitive Cache" title="Sparse byte[][] memo (Unreachable Cells Skipped!)" style={{ flex: 1.25 }}>
          <div style={{ padding: '12px 14px', borderRadius: 9, backgroundColor: PAL.inset, border: `1px solid ${PAL.line}` }}>
            <KaTeX
              fontSize={19}
              tex={`${tc('dp', 'memo')}[${tc('s', 'i')}][${tc('p', 'j')}] \\in \\{\\underbrace{0}_{\\text{unseen}},\\; \\underbrace{${tc('ok', '+1')}}_{\\text{TRUE}},\\; \\underbrace{${tc('bad', '-1')}}_{\\text{FALSE}}\\} \\quad (1\\text{ byte / cell})`}
            />
          </div>

          {/* Sparse 4x6 grid showing dots for skipped half-token cols j=1,3! */}
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: PAL.inset, borderRadius: 10, border: `1px solid ${PAL.line}`, padding: 12 }}>
            <table style={{ borderCollapse: 'separate', borderSpacing: 7, fontFamily: FONT.mono }}>
              <thead>
                <tr>
                  <th style={{ width: 52, color: PAL.ink3, fontSize: 14 }}>i \ j</th>
                  {pHdr.map((ch, j) => (
                    <th key={j} style={{ width: 68, color: ch === '*' ? PAL.star : PAL.p, fontSize: 18, fontWeight: 700 }}>
                      {ch}<div style={{ fontSize: 11, color: PAL.ink3 }}>{j}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {memoRows.map((row, i) => (
                  <tr key={i}>
                    <th style={{ color: PAL.s, fontSize: 18, fontWeight: 700, textAlign: 'right', paddingRight: 8 }}>
                      {sHdr[i]} <span style={{ fontSize: 11, color: PAL.ink3 }}>{i}</span>
                    </th>
                    {row.map((val, j) => {
                      const isT = val === '+1';
                      const isF = val === '-1';
                      return (
                        <td
                          key={j}
                          style={{
                            width: 68, height: 54, borderRadius: 8, textAlign: 'center', fontSize: 18, fontWeight: 700,
                            backgroundColor: isT ? PAL.okBg : isF ? PAL.badBg : PAL.chrome,
                            border: `1.5px solid ${isT ? PAL.okBd : isF ? PAL.badBd : PAL.line}`,
                            color: isT ? PAL.ok : isF ? PAL.bad : PAL.ink3,
                            opacity: val === '·' ? 0.42 : 1,
                          }}
                        >
                          {val}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{ fontSize: 16.5, color: PAL.ink2, lineHeight: 1.48 }}>
            Notice columns <span style={{ fontFamily: FONT.mono, color: PAL.star }}>j = 1</span> and <span style={{ fontFamily: FONT.mono, color: PAL.star }}>j = 3</span> (the <span style={{ fontFamily: FONT.mono, color: PAL.star }}>'*'</span> indices) are <strong style={{ color: PAL.ink }}>never even visited</strong> thanks to forward lookahead <span style={{ fontFamily: FONT.mono, color: PAL.p }}>j + 2</span>!
          </div>
        </Card>

        <Card eyebrow="Constant-Factor Advantage" title="Why byte[][] Beats Boolean[][]" style={{ flex: 0.62 }}>
          <div style={{ fontSize: 17, color: PAL.ink2, lineHeight: 1.5 }}>
            In Java, <span style={{ fontFamily: FONT.mono, color: PAL.dp, fontWeight: 700 }}>new byte[m+1][n+1]</span> uses 1 byte per cell with zero heap object references or GC overhead, while short-circuit <span style={{ fontFamily: FONT.mono, color: PAL.ink }}>||</span> skips the <span style={{ fontFamily: FONT.mono, color: PAL.dot }}>1+×</span> call whenever <span style={{ fontFamily: FONT.mono, color: PAL.star }}>0×</span> succeeds.
          </div>
        </Card>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════
   CHAPTER 07 — METHOD 3: BOTTOM-UP 2D DYNAMIC PROGRAMMING (FULL WALKTHROUGH)
   ═══════════════════════════════════════════════════════════════════════════ */
export const Chapter07DP2D: React.FC<{ chapter: ChapterRecord }> = ({ chapter }) => {
  const frame = useCurrentFrame();
  const cBase = getBeat(chapter.cues, 'state_base');
  const cRow0 = getBeat(chapter.cues, 'row0_arcs');
  const cOr = getBeat(chapter.cues, 'or_gate');
  const cBack = getBeat(chapter.cues, 'backtrack');

  const row0On = isBeatReached(frame, cRow0);
  const orOn = isBeatReached(frame, cOr);
  const backOn = isBeatReached(frame, cBack);
  const orProg = beatProgress(frame, cOr);
  const backProg = beatProgress(frame, cBack);

  const dpTruth = [
    [true,  false, true,  false, true,  false],
    [false, false, false, true,  true,  false],
    [false, false, false, false, true,  false],
    [false, false, false, false, false, true ],
  ];
  const sHdr = ['ε', 'a', 'a', 'b'];
  const pHdr = ['ε', 'c', '*', 'a', '*', 'b'];

  const cellVisible = (i: number, j: number): boolean => {
    if (i === 0 && j === 0) return true;
    if (j === 0) return true;
    if (i === 0) return row0On;
    if (i === 1 && j <= 4) return orOn;
    if (i === 1 && j === 5) return orOn && orProg > 0.55;
    if (i === 2) return orOn && orProg > 0.55;
    if (i === 3) return backOn;
    return false;
  };

  // Exact cell center geometry inside our 820x460 matrix SVG+HTML overlay
  const COL_W = 104, ROW_H = 84, GAP = 12, PAD_L = 96, PAD_T = 74;
  const cx = (j: number) => PAD_L + j * (COL_W + GAP) + COL_W / 2;
  const cy = (i: number) => PAD_T + i * (ROW_H + GAP) + ROW_H / 2;

  const winPath: Array<[number, number]> = [[0, 0], [0, 2], [0, 4], [1, 4], [2, 4], [3, 5]];
  const winSet = new Set(backOn ? winPath.map(([r, c]) => `${r},${c}`) : []);

  // Active spotlight cell during OR-Gate beat: first (1,4), then (2,4)
  const spotI = orOn && !backOn ? (orProg > 0.60 ? 2 : 1) : -1;
  const spotJ = spotI !== -1 ? 4 : -1;

  return (
    <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1.22fr 1fr', gap: 18, minHeight: 0 }}>
      {/* LEFT: HUGE 4x6 DP MATRIX WITH LIVE VECTOR DEPENDENCY ARROWS */}
      <Card
        eyebrow="Method 3 · Bottom-Up 2D Table"
        title='Prefix Match Matrix dp[0..3][0..5] for s = "aab", p = "c*a*b"'
        badge={
          <>
            <Tag label="↷ 0× skip (j − 2)" color={PAL.star} bg={PAL.starBg} bd={PAL.starBd} />
            <Tag label="↓ 1+× eat (i − 1)" color={PAL.dot} bg={PAL.dotBg} bd={PAL.dotBd} />
            <Tag label="↘ diag (i−1, j−1)" color={PAL.dp} bg={PAL.dpBg} bd={PAL.dpBd} />
          </>
        }
        bodyStyle={{ padding: '14px 18px', justifyContent: 'space-between' }}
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
            position: 'relative',
          }}
        >
          <div style={{ position: 'relative', width: PAD_L + 6 * (COL_W + GAP) + 12, height: PAD_T + 4 * (ROW_H + GAP) + 16 }}>
            {/* Column Headers */}
            <div style={{ position: 'absolute', left: 16, top: 18, fontFamily: FONT.mono, fontSize: 16, fontWeight: 700, color: PAL.ink3 }}>
              <span style={{ color: PAL.s }}>i</span> \ <span style={{ color: PAL.p }}>j</span>
            </div>
            {pHdr.map((ch, j) => (
              <div
                key={`ch-${j}`}
                style={{
                  position: 'absolute', left: PAD_L + j * (COL_W + GAP), top: 10, width: COL_W, textAlign: 'center', fontFamily: FONT.mono,
                }}
              >
                <div style={{ fontSize: 24, fontWeight: 700, color: ch === '*' ? PAL.star : j === 0 ? PAL.ink2 : PAL.p, lineHeight: 1 }}>{ch}</div>
                <div style={{ fontSize: 13, color: PAL.ink3, marginTop: 4 }}>j = {j}</div>
              </div>
            ))}

            {/* Row Headers & Cells */}
            {sHdr.map((ch, i) => (
              <React.Fragment key={`r-${i}`}>
                <div
                  style={{
                    position: 'absolute', left: 10, top: PAD_T + i * (ROW_H + GAP), width: PAD_L - 22, height: ROW_H,
                    display: 'flex', flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'center', fontFamily: FONT.mono,
                  }}
                >
                  <span style={{ fontSize: 24, fontWeight: 700, color: i === 0 ? PAL.ink2 : PAL.s, lineHeight: 1 }}>{ch}</span>
                  <span style={{ fontSize: 13, color: PAL.ink3, marginTop: 3 }}>i = {i}</span>
                </div>

                {pHdr.map((_, j) => {
                  const vis = cellVisible(i, j);
                  const v = dpTruth[i][j];
                  const isSpot = i === spotI && j === spotJ;
                  const isZeroSrc = spotI !== -1 && i === spotI && j === spotJ - 2;
                  const isEatSrc = spotI !== -1 && i === spotI - 1 && j === spotJ;
                  const isWin = winSet.has(`${i},${j}`);

                  let border: string = PAL.line;
                  let bg: string = PAL.chrome;
                  let col: string = PAL.ink3;
                  if (vis) {
                    bg = v ? '#12261e' : PAL.surface;
                    border = v ? PAL.okBd : PAL.line;
                    col = v ? PAL.ok : PAL.ink3;
                  }
                  if (isZeroSrc) { border = PAL.star; bg = PAL.starBg; }
                  if (isEatSrc) { border = PAL.dot; bg = PAL.dotBg; }
                  if (isSpot) { border = PAL.ink; bg = '#153026'; col = PAL.ok; }
                  if (isWin) { border = PAL.ok; bg = '#132d22'; col = PAL.ok; }

                  return (
                    <div
                      key={`c-${i}-${j}`}
                      style={{
                        position: 'absolute',
                        left: PAD_L + j * (COL_W + GAP),
                        top: PAD_T + i * (ROW_H + GAP),
                        width: COL_W,
                        height: ROW_H,
                        borderRadius: 10,
                        backgroundColor: bg,
                        border: `${isSpot || isWin || isZeroSrc || isEatSrc ? 2.6 : 1.5}px solid ${border}`,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontFamily: FONT.mono,
                      }}
                    >
                      <span style={{ fontSize: 28, fontWeight: 700, color: col, lineHeight: 1 }}>
                        {vis ? (v ? 'T' : 'F') : '·'}
                      </span>
                      {isZeroSrc && <span style={{ fontSize: 12, fontWeight: 700, color: PAL.star, marginTop: 4 }}>0× skip</span>}
                      {isEatSrc && <span style={{ fontSize: 12, fontWeight: 700, color: PAL.dot, marginTop: 4 }}>1+× eat</span>}
                      {isWin && i === 3 && j === 5 && <span style={{ fontSize: 12, fontWeight: 700, color: PAL.ok, marginTop: 4 }}>ANS</span>}
                    </div>
                  );
                })}
              </React.Fragment>
            ))}

            {/* 1:1 Pixel-Aligned Vector Dependency Arrows SVG Overlay */}
            <svg
              width={PAD_L + 6 * (COL_W + GAP) + 12}
              height={PAD_T + 4 * (ROW_H + GAP) + 16}
              style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'visible' }}
            >
              <defs>
                <marker id="dp-star" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1,1 L9,5 L1,9 z" fill={PAL.star} /></marker>
                <marker id="dp-dot" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1,1 L9,5 L1,9 z" fill={PAL.dot} /></marker>
                <marker id="dp-ok" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1,1 L9,5 L1,9 z" fill={PAL.ok} /></marker>
              </defs>

              {/* Row 0 Star Skip Arcs during Row-0 beat */}
              {row0On && !orOn && (
                <g>
                  <path
                    d={`M ${cx(0)} ${cy(0) + ROW_H / 2} Q ${(cx(0) + cx(2)) / 2} ${cy(0) + ROW_H / 2 + 54} ${cx(2) - 4} ${cy(0) + ROW_H / 2 + 2}`}
                    fill="none" stroke={PAL.star} strokeWidth="3.2" markerEnd="url(#dp-star)"
                  />
                  <rect x={(cx(0) + cx(2)) / 2 - 42} y={cy(0) + ROW_H / 2 + 22} width="84" height="24" rx="5" fill={PAL.bg} stroke={PAL.star} />
                  <text x={(cx(0) + cx(2)) / 2} y={cy(0) + ROW_H / 2 + 39} textAnchor="middle" fontFamily={FONT.mono} fontSize="13" fontWeight="700" fill={PAL.star}>c* = 0×</text>

                  <path
                    d={`M ${cx(2)} ${cy(0) + ROW_H / 2} Q ${(cx(2) + cx(4)) / 2} ${cy(0) + ROW_H / 2 + 54} ${cx(4) - 4} ${cy(0) + ROW_H / 2 + 2}`}
                    fill="none" stroke={PAL.star} strokeWidth="3.2" markerEnd="url(#dp-star)"
                  />
                  <rect x={(cx(2) + cx(4)) / 2 - 42} y={cy(0) + ROW_H / 2 + 22} width="84" height="24" rx="5" fill={PAL.bg} stroke={PAL.star} />
                  <text x={(cx(2) + cx(4)) / 2} y={cy(0) + ROW_H / 2 + 39} textAnchor="middle" fontFamily={FONT.mono} fontSize="13" fontWeight="700" fill={PAL.star}>a* = 0×</text>
                </g>
              )}

              {/* Active OR-Gate Arrows at (1,4) or (2,4) */}
              {spotI !== -1 && (
                <g>
                  <path
                    d={`M ${cx(2)} ${cy(spotI) + ROW_H / 2} Q ${(cx(2) + cx(4)) / 2} ${cy(spotI) + ROW_H / 2 + 44} ${cx(4) - 4} ${cy(spotI) + ROW_H / 2 + 2}`}
                    fill="none" stroke={PAL.star} strokeWidth="2.8" strokeDasharray="6 4" markerEnd="url(#dp-star)"
                  />
                  <line
                    x1={cx(4)} y1={cy(spotI - 1) + ROW_H / 2}
                    x2={cx(4)} y2={cy(spotI) - ROW_H / 2 - 4}
                    stroke={PAL.dot} strokeWidth="3.4" markerEnd="url(#dp-dot)"
                  />
                </g>
              )}

              {/* Final Glowing Emerald Winning Backtrack Path */}
              {backOn && winPath.slice(0, -1).map(([r1, c1], k) => {
                const [r2, c2] = winPath[k + 1];
                const stepShow = interpolate(backProg, [k * 0.14, k * 0.14 + 0.18], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
                if (stepShow <= 0.02) return null;
                if (r1 === r2) {
                  return (
                    <path
                      key={`w-${k}`}
                      d={`M ${cx(c1)} ${cy(r1) - ROW_H / 2} Q ${(cx(c1) + cx(c2)) / 2} ${cy(r1) - ROW_H / 2 - 44} ${cx(c2) - 4} ${cy(r2) - ROW_H / 2 - 2}`}
                      fill="none" stroke={PAL.ok} strokeWidth="3.2" opacity={stepShow} markerEnd="url(#dp-ok)"
                    />
                  );
                }
                const dx = cx(c2) - cx(c1), dy = cy(r2) - cy(r1);
                const len = Math.hypot(dx, dy) || 1;
                return (
                  <line
                    key={`w-${k}`}
                    x1={cx(c1) + (dx / len) * 34} y1={cy(r1) + (dy / len) * 34}
                    x2={cx(c2) - (dx / len) * 38} y2={cy(r2) - (dy / len) * 38}
                    stroke={PAL.ok} strokeWidth="3.2" opacity={stepShow} markerEnd="url(#dp-ok)"
                  />
                );
              })}
            </svg>
          </div>
        </div>

        {/* Bottom Verified Witness Strip */}
        <div
          style={{
            padding: '12px 18px',
            borderRadius: 9,
            backgroundColor: backOn ? PAL.okBg : PAL.elev,
            border: `1.5px solid ${backOn ? PAL.okBd : PAL.line}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontFamily: FONT.mono,
            fontSize: 16,
          }}
        >
          <span style={{ fontWeight: 700, color: backOn ? PAL.ok : PAL.ink2 }}>
            {backOn ? 'VERIFIED BACKTRACK PATH:' : spotI !== -1 ? `ACTIVE CELL: dp[${spotI}][4] ("${'aab'.slice(0, spotI)}" vs "c*a*")` : 'ROW 0 & BASE ANCHORS'}
          </span>
          <span style={{ color: PAL.ink, fontWeight: 700 }}>
            {backOn ? 'c* → ε (0×)  ·  a* → "aa" (2×)  ·  b → "b" (1×)' : '(0,0) → Row 0 Stars → Row-by-Row Sweep'}
          </span>
        </div>
      </Card>

      {/* RIGHT: FULL KATEX RECURRENCE + LIVE BOOLEAN OR-GATE INSPECTOR */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <Card eyebrow="Master 2D DP Recurrence" title="Complete LaTeX Transition Formula" style={{ flex: 1.08 }}>
          <div style={{ padding: '16px 12px', borderRadius: 10, backgroundColor: PAL.inset, border: `1px solid ${PAL.line}` }}>
            <KaTeX
              fontSize={19}
              tex={`${tc('dp', 'dp')}[${tc('s', 'i')}][${tc('p', 'j')}] = \\begin{cases} ${tc('dp', 'dp')}[${tc('s', 'i')}][${tc('p', 'j')} - 2] \\lor (${tc('dot', 'm')} \\land ${tc('dp', 'dp')}[${tc('s', 'i')} - 1][${tc('p', 'j')}]) & \\text{if } ${tc('p', 'p')}[${tc('p', 'j')} - 1] = ${tc('star', '\\text{*}')} \\\\[8pt] ${tc('dot', 'm')} \\land ${tc('dp', 'dp')}[${tc('s', 'i')} - 1][${tc('p', 'j')} - 1] & \\text{otherwise} \\end{cases}`}
            />
          </div>
          <div style={{ padding: '10px 14px', borderRadius: 8, backgroundColor: PAL.inset, border: `1px solid ${PAL.line}` }}>
            <KaTeX
              fontSize={18}
              tex={`\\text{Base: } ${tc('dp', 'dp')}[0][0] = ${tc('ok', 'T')}, \\quad ${tc('dp', 'dp')}[0][${tc('p', 'j')}] = ${tc('dp', 'dp')}[0][${tc('p', 'j')} - 2] \\;\\; (${tc('p', 'p')}[${tc('p', 'j')} - 1] = ${tc('star', '\\text{*}')})`}
            />
          </div>
        </Card>

        <Card
          eyebrow="Live Boolean OR-Gate"
          title={spotI !== -1 ? `Evaluating dp[${spotI}][4] for Token "a*"` : backOn ? 'Final Diagonal Match dp[3][5]' : 'Base Case & Row-0 Star Propagation'}
          accent={spotI !== -1 ? PAL.star : backOn ? PAL.ok : PAL.dp}
          style={{ flex: 1.05 }}
          bodyStyle={{ justifyContent: 'space-between', gap: 10 }}
        >
          <div style={{ padding: '12px 14px', borderRadius: 9, backgroundColor: PAL.starBg, borderLeft: `4px solid ${PAL.star}` }}>
            <div style={{ fontFamily: FONT.mono, fontSize: 13, fontWeight: 700, color: PAL.star }}>BRANCH A · 0× SKIP (DROP a*)</div>
            <div style={{ fontSize: 17, color: PAL.ink, marginTop: 4 }}>
              Read 2 columns left → <span style={{ fontFamily: FONT.mono, color: PAL.dp }}>dp[{spotI !== -1 ? spotI : 1}][2]</span> = <strong style={{ color: PAL.bad }}>FALSE</strong>
            </div>
          </div>

          <div style={{ padding: '12px 14px', borderRadius: 9, backgroundColor: PAL.okBg, borderLeft: `4px solid ${PAL.dot}` }}>
            <div style={{ fontFamily: FONT.mono, fontSize: 13, fontWeight: 700, color: PAL.dot }}>BRANCH B · 1+× EAT (CONSUME 'a')</div>
            <div style={{ fontSize: 17, color: PAL.ink, marginTop: 4 }}>
              <span style={{ fontFamily: FONT.mono, color: PAL.p }}>'a'</span> == <span style={{ fontFamily: FONT.mono, color: PAL.s }}>'a'</span> (<strong style={{ color: PAL.ok }}>MATCH</strong>) ∧ cell above <span style={{ fontFamily: FONT.mono, color: PAL.dp }}>dp[{spotI !== -1 ? spotI - 1 : 0}][4]</span> = <strong style={{ color: PAL.ok }}>TRUE</strong>
            </div>
          </div>

          <div style={{ padding: '11px 14px', borderRadius: 9, backgroundColor: PAL.inset, border: `1.5px solid ${PAL.okBd}` }}>
            <KaTeX
              fontSize={19}
              tex={
                backOn
                  ? `${tc('dp', 'dp')}[3][5] = (${tc('s', "\\text{'b'}")} = ${tc('p', "\\text{'b'}")}) \\land ${tc('dp', 'dp')}[2][4] = ${tc('ok', '\\text{TRUE}')}`
                  : `${tc('dp', 'dp')}[${tc('s', String(spotI !== -1 ? spotI : 1))}][4] = ${tc('bad', 'F')} \\lor (${tc('ok', 'T')} \\land ${tc('ok', 'T')}) = ${tc('ok', '\\text{TRUE}')}`
              }
            />
          </div>
        </Card>
      </div>
    </div>
  );
};
