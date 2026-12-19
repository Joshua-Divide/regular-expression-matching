import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { C, FONT } from '../theme';

export interface BeatMeta {
  index: number;
  caption: string;
  localStartFrame: number;
  localEndFrame: number;
}

interface CinemaStageProps {
  globalFrame: number;
  totalFrames: number;
  actDurationFrames: number;
  beats: BeatMeta[];
  children: React.ReactNode;
}

/**
 * Pure full-bleed motion cinema canvas.
 * - ZERO fixed header bars, ZERO chapter button strips, ZERO "NARRATION STEP X/Y" dashboard chrome.
 * - Subtle 3px top progress hairline + unobtrusive floating cinema subtitle strip along the bottom edge.
 * - Smooth fade transitions at act boundaries so acts flow continuously.
 */
export const CinemaStage: React.FC<CinemaStageProps> = ({
  globalFrame,
  totalFrames,
  actDurationFrames,
  beats,
  children,
}) => {
  const localFrame = useCurrentFrame();

  // Gentle seamless cross-fade at start/end of each act
  const enterOp = interpolate(localFrame, [0, 14], [0, 1], { extrapolateRight: 'clamp' });
  const exitOp = interpolate(
    localFrame,
    [actDurationFrames - 16, actDurationFrames - 2],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const actOp = Math.min(enterOp, exitOp);

  // Active spoken subtitle beat
  let activeBeat = beats[0];
  for (let i = beats.length - 1; i >= 0; i--) {
    if (localFrame >= beats[i].localStartFrame - 4) {
      activeBeat = beats[i];
      break;
    }
  }

  const subFadeIn = interpolate(
    localFrame,
    [activeBeat.localStartFrame - 4, activeBeat.localStartFrame + 10],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const subSlideY = interpolate(
    localFrame,
    [activeBeat.localStartFrame - 4, activeBeat.localStartFrame + 10],
    [10, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const progressPct = Math.min(100, Math.max(0, (globalFrame / Math.max(1, totalFrames - 1)) * 100));

  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.bg,
        fontFamily: FONT.sans,
        color: C.ink,
        overflow: 'hidden',
      }}
    >
      {/* Razor-thin cinematic top progress hairline (3px, unobtrusive) */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: 3,
          background: 'rgba(255,255,255,0.05)',
          zIndex: 40,
        }}
      >
        <div
          style={{
            width: `${progressPct}%`,
            height: '100%',
            background: `linear-gradient(90deg, ${C.s}, ${C.dp}, ${C.ok})`,
          }}
        />
      </div>

      {/* Full-bleed kinetic visual stage (leaves clean bottom safe band for subtitle) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          bottom: 92,
          opacity: actOp,
        }}
      >
        {children}
      </div>

      {/* Minimalist floating cinema subtitle (no boxes/step-number chrome) */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 18,
          height: 68,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
          zIndex: 35,
          opacity: actOp,
        }}
      >
        <div
          style={{
            maxWidth: 1680,
            padding: '11px 28px',
            borderRadius: 999,
            background: 'rgba(12, 16, 26, 0.84)',
            border: '1px solid rgba(148, 163, 184, 0.14)',
            boxShadow: '0 8px 28px rgba(0,0,0,0.45)',
            transform: `translateY(${subSlideY}px)`,
            opacity: subFadeIn,
            fontSize: 23,
            fontWeight: 500,
            color: '#F1F5FB',
            letterSpacing: '-0.01em',
            textAlign: 'center',
            whiteSpace: 'nowrap',
          }}
        >
          {activeBeat.caption}
        </div>
      </div>
    </AbsoluteFill>
  );
};
