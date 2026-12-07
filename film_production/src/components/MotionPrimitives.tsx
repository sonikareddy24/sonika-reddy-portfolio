import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const BG = '#0A0A0B';
export const TEXT = '#EDEAE3';
export const MUTED = '#8E8C84';
export const ACCENT = '#FF5A1F';

export const FONT_DISPLAY = '"Space Grotesk", -apple-system, BlinkMacSystemFont, sans-serif';
export const FONT_MONO = '"JetBrains Mono", ui-monospace, monospace';

export const FontLoader: React.FC = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700&family=Space+Grotesk:wght@400;500;600;700&display=swap');
  `}</style>
);

export const FilmTexture: React.FC<{ gridOpacity?: number }> = ({ gridOpacity = 0.08 }) => {
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {/* Technical Dot Grid */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `radial-gradient(circle, rgba(237,234,227,${gridOpacity}) 1.2px, transparent 1.2px)`,
          backgroundSize: '30px 30px',
        }}
      />
      {/* Subtle cinematic vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,0.62) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};

export const OrangeWipe: React.FC<{
  startFrame: number;
  durationFrames?: number;
  direction?: 'right' | 'left';
}> = ({ startFrame, durationFrames = 14, direction = 'right' }) => {
  const frame = useCurrentFrame();
  const rel = frame - startFrame;
  if (rel < 0 || rel > durationFrames) return null;

  const progress = interpolate(rel, [0, durationFrames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const lead = interpolate(progress, [0, 0.5, 1], [0, 100, 100]);
  const trail = interpolate(progress, [0, 0.45, 1], [0, 0, 100]);

  const leftPct = direction === 'right' ? trail : 100 - lead;
  const widthPct = Math.max(0, lead - trail);

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 80 }}>
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: `${leftPct}%`,
          width: `${widthPct}%`,
          backgroundColor: ACCENT,
          boxShadow: `0 0 60px ${ACCENT}`,
        }}
      />
    </AbsoluteFill>
  );
};

export const HudCornerLabel: React.FC<{
  index: string;
  label: string;
  fadeInFrame?: number;
  durationFrames?: number;
}> = ({ index, label, fadeInFrame = 0, durationFrames = 120 }) => {
  const frame = useCurrentFrame();
  const rel = frame - fadeInFrame;
  if (rel < 0 || rel > durationFrames) return null;

  const opacity = interpolate(
    rel,
    [0, 12, durationFrames - 15, durationFrames],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const slideX = interpolate(rel, [0, 15], [-20, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: 56,
        bottom: 48,
        zIndex: 40,
        opacity,
        transform: `translate3d(${slideX}px, 0, 0)`,
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        backgroundColor: 'rgba(10,10,11,0.82)',
        border: '1px solid rgba(237,234,227,0.16)',
        borderLeft: `3px solid ${ACCENT}`,
        padding: '10px 18px',
        backdropFilter: 'blur(8px)',
      }}
    >
      <span
        style={{
          fontFamily: FONT_MONO,
          fontSize: 15,
          fontWeight: 700,
          color: ACCENT,
          letterSpacing: '0.16em',
        }}
      >
        {index}
      </span>
      <span
        style={{
          fontFamily: FONT_MONO,
          fontSize: 15,
          color: TEXT,
          letterSpacing: '0.12em',
        }}
      >
        {label}
      </span>
    </div>
  );
};

export const KineticWordCard: React.FC<{
  word: string;
  sublabel?: string;
}> = ({ word, sublabel }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const rise = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 200 },
  });

  const scale = interpolate(frame, [0, 30], [1.08, 1.0], {
    extrapolateRight: 'clamp',
  });

  const lineW = interpolate(frame, [0, 18], [0, 140], {
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: BG,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <FilmTexture gridOpacity={0.1} />
      <div
        style={{
          position: 'relative',
          textAlign: 'center',
          transform: `scale(${scale})`,
        }}
      >
        <div
          style={{
            width: lineW,
            height: 3,
            backgroundColor: ACCENT,
            margin: '0 auto 24px',
          }}
        />
        <div style={{ overflow: 'hidden' }}>
          <div
            style={{
              fontFamily: FONT_DISPLAY,
              fontSize: 128,
              fontWeight: 700,
              letterSpacing: '-0.04em',
              color: TEXT,
              lineHeight: 0.95,
              transform: `translateY(${(1 - rise) * 110}%)`,
            }}
          >
            {word}
          </div>
        </div>
        {sublabel && (
          <div
            style={{
              marginTop: 22,
              fontFamily: FONT_MONO,
              fontSize: 18,
              letterSpacing: '0.22em',
              color: ACCENT,
              opacity: rise,
            }}
          >
            {sublabel}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
