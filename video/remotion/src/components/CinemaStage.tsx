import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import '../fonts';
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
 * Full-bleed Warm Studio Cinema Canvas (1920 × 1080):
 * - ZERO fixed headers, ZERO step badges, ZERO cramped split panels.
 * - Full 992px vertical visual canvas above a sleek floating editorial subtitle.
 */
export const CinemaStage: React.FC<CinemaStageProps> = ({
  globalFrame,
  totalFrames,
  actDurationFrames,
  beats,
  children,
}) => {
  const localFrame = useCurrentFrame();

  const enterOp = interpolate(localFrame, [0, 14], [0, 1], { extrapolateRight: 'clamp' });
  const exitOp = interpolate(
    localFrame,
    [actDurationFrames - 16, actDurationFrames - 2],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const actOp = Math.min(enterOp, exitOp);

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
        background: `radial-gradient(ellipse 90% 80% at 50% 42%, ${C.bgCenter} 0%, ${C.bg} 100%)`,
        fontFamily: FONT.sans,
        color: C.ivory,
        overflow: 'hidden',
      }}
    >
      {/* Razor-thin 3px warm editorial progress hairline */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: 3,
          background: 'rgba(244, 241, 234, 0.06)',
          zIndex: 40,
        }}
      >
        <div
          style={{
            width: `${progressPct}%`,
            height: '100%',
            background: `linear-gradient(90deg, ${C.s}, ${C.dp}, ${C.p})`,
          }}
        />
      </div>

      {/* Full-bleed kinetic canvas (y = 0..992) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          bottom: 88,
          opacity: actOp,
        }}
      >
        {children}
      </div>

      {/* Crisp floating editorial cinema subtitle */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 16,
          height: 64,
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
            maxWidth: 1740,
            padding: '11px 30px',
            borderRadius: 999,
            background: 'rgba(18, 19, 25, 0.90)',
            border: `1px solid ${C.border}`,
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.45)',
            transform: `translateY(${subSlideY}px)`,
            opacity: subFadeIn,
            fontSize: 24,
            fontWeight: 500,
            color: C.ivory,
            letterSpacing: '-0.005em',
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
