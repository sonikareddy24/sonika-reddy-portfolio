import React from 'react';
import { AbsoluteFill } from 'remotion';
import { ACCENT, BG, FONT_DISPLAY, FONT_MONO, FilmTexture, FontLoader, MUTED, TEXT } from './components/MotionPrimitives';

export const LinkedInThumbnail: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <FontLoader />
      <FilmTexture gridOpacity={0.1} />

      {/* Orange ambient glow */}
      <div
        style={{
          position: 'absolute',
          right: -140,
          top: -140,
          width: 960,
          height: 960,
          background: 'radial-gradient(circle, rgba(255,90,31,0.24), transparent 64%)',
        }}
      />

      {/* Geometric Wireframe Emblem */}
      <div
        style={{
          position: 'absolute',
          right: 110,
          top: '50%',
          transform: 'translateY(-50%)',
          width: 400,
          height: 400,
          borderRadius: '50%',
          border: '1.5px solid rgba(255,90,31,0.6)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            width: 260,
            height: 260,
            border: '1px solid rgba(237,234,227,0.35)',
            transform: 'rotate(45deg)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              width: 140,
              height: 140,
              border: `1.5px solid ${ACCENT}`,
              transform: 'rotate(-22deg)',
            }}
          />
        </div>
      </div>

      {/* Editorial Frame */}
      <div
        style={{
          position: 'absolute',
          inset: 48,
          border: '1px solid rgba(237,234,227,0.16)',
          padding: 76,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 22,
            letterSpacing: '0.2em',
            color: ACCENT,
            fontWeight: 700,
          }}
        >
          BEYOND THE INTERFACE // PORTFOLIO FILM
        </div>

        <div>
          <div style={{ width: 140, height: 4, backgroundColor: ACCENT, marginBottom: 28 }} />
          <div
            style={{
              fontFamily: FONT_DISPLAY,
              fontSize: 164,
              fontWeight: 700,
              lineHeight: 0.88,
              letterSpacing: '-0.04em',
              color: TEXT,
            }}
          >
            SONIKA
            <br />
            REDDY
          </div>
          <div
            style={{
              marginTop: 28,
              fontFamily: FONT_DISPLAY,
              fontSize: 34,
              color: 'rgba(237,234,227,0.86)',
            }}
          >
            Software Engineer · AI/ML · Full-Stack · Systems
          </div>
        </div>

        <div
          style={{
            borderTop: '1px solid rgba(237,234,227,0.16)',
            paddingTop: 26,
            display: 'flex',
            justifyContent: 'space-between',
            fontFamily: FONT_MONO,
            fontSize: 20,
            color: MUTED,
          }}
        >
          <span>BUILDING IDEAS INTO REALITY.</span>
          <span style={{ color: ACCENT }}>github.com/sonikareddy24</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
