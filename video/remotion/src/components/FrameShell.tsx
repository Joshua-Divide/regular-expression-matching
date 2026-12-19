import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { ChapterRecord, FONT, PAL, fmtTime } from '../theme';

interface FrameShellProps {
  chapter: ChapterRecord;
  allChapters: ChapterRecord[];
  children: React.ReactNode;
}

export const FrameShell: React.FC<FrameShellProps> = ({
  chapter,
  allChapters,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const chIdx = allChapters.findIndex((c) => c.num === chapter.num);

  // Subtle chapter enter/exit opacity fade (6 frames)
  const opacity = interpolate(
    frame,
    [0, 6, chapter.durationFrames - 7, chapter.durationFrames],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // Active narration subtitle cue
  let activeCueIdx = chapter.cues.findIndex(
    (c) => frame >= c.startFrame && frame <= c.endFrame + 4
  );
  if (activeCueIdx === -1) {
    // Hold most recent cue cleanly during short breath pauses
    for (let i = chapter.cues.length - 1; i >= 0; i--) {
      if (frame >= chapter.cues[i].startFrame) {
        activeCueIdx = i;
        break;
      }
    }
  }
  const activeCue = activeCueIdx >= 0 ? chapter.cues[activeCueIdx] : chapter.cues[0];
  const chProgress = Math.min(1, Math.max(0, frame / Math.max(1, chapter.durationFrames)));
  const globalSec = chapter.startSec + frame / fps;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: PAL.bg,
        color: PAL.ink,
        fontFamily: FONT.sans,
        display: 'flex',
        flexDirection: 'column',
        opacity,
      }}
    >
      {/* ─── TOP ARCHITECTURAL HEADER (74px) ─── */}
      <div
        style={{
          height: 74,
          flexShrink: 0,
          backgroundColor: PAL.chrome,
          borderBottom: `1px solid ${PAL.line}`,
          padding: '0 26px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 18,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
          <div
            style={{
              fontFamily: FONT.mono,
              fontSize: 15,
              fontWeight: 700,
              padding: '6px 12px',
              borderRadius: 7,
              backgroundColor: PAL.elev,
              border: `1.5px solid ${PAL.pBd}`,
              color: PAL.p,
              letterSpacing: '0.05em',
              whiteSpace: 'nowrap',
            }}
          >
            LC 10 · CH {chapter.num}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <div
              style={{
                fontFamily: FONT.mono,
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: '0.09em',
                textTransform: 'uppercase',
                color: PAL.ink3,
              }}
            >
              {chapter.eyebrow}
            </div>
            <div
              style={{
                fontSize: 24,
                fontWeight: 700,
                letterSpacing: '-0.015em',
                color: PAL.ink,
                lineHeight: 1.15,
              }}
            >
              {chapter.title}
            </div>
          </div>
        </div>

        {/* 10-Chapter Live Progress Rail */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            {allChapters.map((c, idx) => {
              const isCur = idx === chIdx;
              const isDone = idx < chIdx;
              return (
                <div
                  key={c.num}
                  style={{
                    width: isCur ? 52 : 28,
                    height: 26,
                    borderRadius: 6,
                    backgroundColor: isDone ? PAL.okBg : isCur ? PAL.dpBg : PAL.inset,
                    border: `1.2px solid ${isDone ? PAL.okBd : isCur ? PAL.dp : PAL.line}`,
                    position: 'relative',
                    overflow: 'hidden',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: FONT.mono,
                    fontSize: 12,
                    fontWeight: 700,
                    color: isDone ? PAL.ok : isCur ? PAL.ink : PAL.ink3,
                  }}
                >
                  {isCur && (
                    <div
                      style={{
                        position: 'absolute',
                        left: 0,
                        top: 0,
                        bottom: 0,
                        width: `${Math.round(chProgress * 100)}%`,
                        backgroundColor: 'rgba(45, 212, 191, 0.28)',
                      }}
                    />
                  )}
                  <span style={{ position: 'relative', zIndex: 1 }}>{c.num}</span>
                </div>
              );
            })}
          </div>
          <div
            style={{
              fontFamily: FONT.mono,
              fontSize: 14,
              fontWeight: 600,
              color: PAL.ink2,
              paddingLeft: 8,
              minWidth: 52,
              textAlign: 'right',
            }}
          >
            {fmtTime(globalSec)}
          </div>
        </div>
      </div>

      {/* ─── FULL-FRAME MAIN VISUALIZATION STAGE (878px) ─── */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          padding: '16px 24px',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          overflow: 'hidden',
        }}
      >
        {children}
      </div>

      {/* ─── DEDICATED BOTTOM SUBTITLE & NARRATION RIBBON (128px) ─── */}
      <div
        style={{
          height: 128,
          flexShrink: 0,
          backgroundColor: PAL.chrome,
          borderTop: `1px solid ${PAL.line}`,
          padding: '14px 30px',
          display: 'flex',
          alignItems: 'center',
          gap: 20,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            padding: '10px 14px',
            borderRadius: 9,
            backgroundColor: PAL.surface,
            border: `1.2px solid ${PAL.lineHi}`,
            minWidth: 142,
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <div
              style={{
                width: 9,
                height: 9,
                borderRadius: '50%',
                backgroundColor: PAL.dp,
                boxShadow: `0 0 0 3px ${PAL.dpBg}`,
              }}
            />
            <span
              style={{
                fontFamily: FONT.mono,
                fontSize: 12,
                fontWeight: 700,
                color: PAL.dp,
                letterSpacing: '0.07em',
              }}
            >
              NARRATION
            </span>
          </div>
          <span
            style={{
              fontFamily: FONT.mono,
              fontSize: 12.5,
              fontWeight: 600,
              color: PAL.ink2,
            }}
          >
            STEP {Math.max(1, activeCueIdx + 1)} / {chapter.cues.length}
          </span>
        </div>

        <div
          style={{
            flex: 1,
            backgroundColor: PAL.surface,
            border: `1.2px solid ${PAL.line}`,
            borderRadius: 10,
            padding: '14px 22px',
            minHeight: 86,
            display: 'flex',
            alignItems: 'center',
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.035)',
          }}
        >
          <div
            style={{
              fontSize: 25,
              fontWeight: 600,
              lineHeight: 1.36,
              color: PAL.ink,
              letterSpacing: '-0.01em',
            }}
          >
            {activeCue?.caption ?? ''}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* Reusable crisp Architectural Card */
export const Card: React.FC<{
  title?: string;
  eyebrow?: string;
  badge?: React.ReactNode;
  accent?: string;
  style?: React.CSSProperties;
  bodyStyle?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ title, eyebrow, badge, accent, style, bodyStyle, children }) => (
  <div
    style={{
      backgroundColor: PAL.surface,
      border: `1.5px solid ${accent ?? PAL.line}`,
      borderRadius: 12,
      boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.035)',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
      ...style,
    }}
  >
    {(title || eyebrow || badge) && (
      <div
        style={{
          padding: '10px 18px',
          backgroundColor: PAL.chrome,
          borderBottom: `1px solid ${PAL.line}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
          {eyebrow && (
            <span
              style={{
                fontFamily: FONT.mono,
                fontSize: 11.5,
                fontWeight: 700,
                letterSpacing: '0.07em',
                textTransform: 'uppercase',
                color: PAL.ink3,
                whiteSpace: 'nowrap',
                flexShrink: 0,
              }}
            >
              {eyebrow}
            </span>
          )}
          {title && (
            <span style={{ fontSize: 16.5, fontWeight: 700, color: PAL.ink, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{title}</span>
          )}
        </div>
        {badge && <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>{badge}</div>}
      </div>
    )}
    <div
      style={{
        padding: '16px 18px',
        flex: 1,
        minHeight: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        ...bodyStyle,
      }}
    >
      {children}
    </div>
  </div>
);

export const Tag: React.FC<{ label: string; color: string; bg: string; bd: string; size?: number }> = ({
  label,
  color,
  bg,
  bd,
  size = 13,
}) => (
  <span
    style={{
      fontFamily: FONT.mono,
      fontSize: size,
      fontWeight: 700,
      padding: '4px 10px',
      borderRadius: 6,
      color,
      backgroundColor: bg,
      border: `1.2px solid ${bd}`,
      whiteSpace: 'nowrap',
    }}
  >
    {label}
  </span>
);

export const CharBox: React.FC<{
  ch: string;
  idx?: string;
  color?: string;
  border?: string;
  bg?: string;
  w?: number;
  h?: number;
  dim?: boolean;
}> = ({ ch, idx, color = PAL.ink, border = PAL.lineHi, bg = PAL.elev, w = 64, h = 74, dim = false }) => (
  <div
    style={{
      width: w,
      height: h,
      borderRadius: 9,
      backgroundColor: bg,
      border: `2px solid ${border}`,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 2,
      fontFamily: FONT.mono,
      opacity: dim ? 0.38 : 1,
      flexShrink: 0,
    }}
  >
    {idx !== undefined && (
      <span style={{ fontSize: 12, color: PAL.ink3, fontWeight: 600, lineHeight: 1 }}>{idx}</span>
    )}
    <span style={{ fontSize: 30, fontWeight: 700, color, lineHeight: 1.05 }}>{ch}</span>
  </div>
);
