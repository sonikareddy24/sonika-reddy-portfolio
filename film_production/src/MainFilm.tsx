import React from 'react';
import {
  AbsoluteFill,
  Audio,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  ACCENT,
  BG,
  FONT_DISPLAY,
  FONT_MONO,
  FilmTexture,
  FontLoader,
  HudCornerLabel,
  KineticWordCard,
  MUTED,
  OrangeWipe,
  TEXT,
} from './components/MotionPrimitives';

// =====================================================================
// ACT 01 — IDENTITY (0–8s | Frames 0–240)
// =====================================================================
const Act01Identity: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Horizontal thin orange laser line sweeping across center (frames 10..44)
  const lineWidth = interpolate(frame, [10, 42], [0, 1920], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const lineOpacity = interpolate(frame, [10, 20, 68, 95], [0, 1, 1, 0.25], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Subtle geometric background coming into focus
  const gridOpacity = interpolate(frame, [35, 110], [0, 0.11], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const circleScale = interpolate(frame, [40, 210], [0.72, 1.12], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const circleOpacity = interpolate(frame, [40, 100, 210, 240], [0, 0.32, 0.32, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Controlled Z-axis zoom toward the name
  const zoom = interpolate(frame, [45, 240], [0.94, 1.07], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const nameChars = 'SONIKA REDDY'.split('');
  const subOpacity = interpolate(frame, [95, 125], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <FilmTexture gridOpacity={gridOpacity} />

      {/* Subtle rotating wireframe accent ring */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: 680,
          height: 680,
          transform: `translate(-50%, -50%) scale(${circleScale}) rotate(${frame * 0.25}deg)`,
          border: `1px solid rgba(255,90,31,${circleOpacity})`,
          borderRadius: '50%',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: 480,
          height: 480,
          transform: `translate(-50%, -50%) scale(${circleScale}) rotate(${-frame * 0.35 + 45}deg)`,
          border: `1px solid rgba(237,234,227,${circleOpacity * 0.45})`,
        }}
      />

      {/* Travelling Orange Line */}
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          width: lineWidth,
          height: 2,
          transform: 'translate(-50%, -50%)',
          backgroundColor: ACCENT,
          boxShadow: `0 0 28px ${ACCENT}`,
          opacity: lineOpacity,
        }}
      />

      {/* Kinetic Typography Reveal */}
      <AbsoluteFill
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `scale(${zoom})`,
        }}
      >
        <div
          style={{
            display: 'flex',
            overflow: 'hidden',
            paddingBottom: 8,
          }}
        >
          {nameChars.map((ch, idx) => {
            const spr = spring({
              frame: frame - (46 + idx * 2.4),
              fps,
              config: { damping: 18, stiffness: 210 },
            });
            return (
              <span
                key={idx}
                style={{
                  display: 'inline-block',
                  fontFamily: FONT_DISPLAY,
                  fontSize: 152,
                  fontWeight: 700,
                  letterSpacing: '-0.04em',
                  lineHeight: 0.92,
                  color: TEXT,
                  transform: `translateY(${(1 - spr) * 115}%)`,
                  opacity: spr,
                }}
              >
                {ch === ' ' ? '\u00A0' : ch}
              </span>
            );
          })}
        </div>

        <div
          style={{
            marginTop: 28,
            fontFamily: FONT_MONO,
            fontSize: 21,
            letterSpacing: '0.26em',
            color: ACCENT,
            opacity: subOpacity,
          }}
        >
          ENGINEERING · AI/ML · SYSTEMS · RESEARCH
        </div>
      </AbsoluteFill>

      <OrangeWipe startFrame={226} durationFrames={14} direction="right" />
    </AbsoluteFill>
  );
};

// =====================================================================
// ACT 02 — ENTER THE DIGITAL WORLD (8–18s | Frames 240–540)
// =====================================================================
const Act02Hero: React.FC = () => {
  const frame = useCurrentFrame();

  // First 120 frames: push in on Hero name & typography
  // Next 180 frames: focus on Sphere Full-Page Expansion
  const zoomA = interpolate(frame, [0, 120], [1.0, 1.18], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const panXA = interpolate(frame, [0, 120], [0, 110], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Sphere shot: start slightly tight toward the right side, then pull out as sphere fills screen!
  const sphereRel = Math.max(0, frame - 120);
  const zoomB = interpolate(sphereRel, [0, 35, 110, 180], [1.28, 1.0, 1.0, 1.06], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const panXB = interpolate(sphereRel, [0, 45], [-260, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <Sequence from={0} durationInFrames={120}>
        <AbsoluteFill
          style={{
            transform: `scale(${zoomA}) translate3d(${panXA}px, 0, 0)`,
          }}
        >
          <OffthreadVideo src={staticFile('shots/shot_hero_intro.mp4')} />
        </AbsoluteFill>
      </Sequence>

      <Sequence from={120} durationInFrames={180}>
        <AbsoluteFill
          style={{
            transform: `scale(${zoomB}) translate3d(${panXB}px, 0, 0)`,
          }}
        >
          <OffthreadVideo src={staticFile('shots/shot_hero_sphere.mp4')} playbackRate={0.96} />
        </AbsoluteFill>
      </Sequence>

      <HudCornerLabel index="01" label="DIGITAL IDENTITY" fadeInFrame={10} durationFrames={110} />
      <OrangeWipe startFrame={113} durationFrames={12} direction="left" />
      <OrangeWipe startFrame={286} durationFrames={14} direction="right" />
    </AbsoluteFill>
  );
};

// =====================================================================
// ACT 03 — MULTIDISCIPLINARY IDENTITY (18–28s | Frames 540–840)
// =====================================================================
const Act03Multidisciplinary: React.FC = () => {
  const frame = useCurrentFrame();

  // Alternating kinetic word cards + tightly framed UI captures of the 5 modes
  const zoomUI = interpolate(frame, [0, 300], [1.14, 1.24], {
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <Sequence from={0} durationInFrames={36}>
        <KineticWordCard word="ENGINEER." sublabel="SYSTEMS · BACKENDS · ZERO-TRUST" />
      </Sequence>
      <Sequence from={36} durationInFrames={64}>
        <AbsoluteFill style={{ transform: `scale(${zoomUI}) translate3d(0, 120px, 0)` }}>
          <OffthreadVideo src={staticFile('shots/shot_about_modes.mp4')} startFrom={20} />
        </AbsoluteFill>
      </Sequence>

      <Sequence from={100} durationInFrames={36}>
        <KineticWordCard word="RESEARCHER." sublabel="WAVLM · DENSENET121 · CVR 2026" />
      </Sequence>
      <Sequence from={136} durationInFrames={64}>
        <AbsoluteFill style={{ transform: `scale(1.24) translate3d(0, 120px, 0)` }}>
          <OffthreadVideo src={staticFile('shots/shot_about_modes.mp4')} startFrom={85} />
        </AbsoluteFill>
      </Sequence>

      <Sequence from={200} durationInFrames={32}>
        <KineticWordCard word="BUILDER." sublabel="LEADER · GROWTH · EXECUTION" />
      </Sequence>
      <Sequence from={232} durationInFrames={68}>
        <AbsoluteFill style={{ transform: `scale(1.22) translate3d(0, 120px, 0)` }}>
          <OffthreadVideo src={staticFile('shots/shot_about_modes.mp4')} startFrom={175} />
        </AbsoluteFill>
      </Sequence>

      <HudCornerLabel index="02" label="MULTIDISCIPLINARY" fadeInFrame={38} durationFrames={60} />
      <OrangeWipe startFrame={286} durationFrames={14} direction="left" />
    </AbsoluteFill>
  );
};

// =====================================================================
// ACT 04 — ENGINEERING AND BUILDING (28–45s | Frames 840–1350)
// =====================================================================
const Act04Engineering: React.FC = () => {
  const frame = useCurrentFrame();

  // 0..300 (10s): NS-IR Compiler — zoom smoothly into Architecture Pipeline & Metrics
  const nsirScale = interpolate(frame, [0, 35, 195, 240, 300], [1.04, 1.36, 1.36, 1.28, 1.34], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const nsirY = interpolate(frame, [0, 35, 195, 240], [0, 12, 12, -195], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // 300..510 (7s): Split-Screen NFT Trust Score + DeepFake Voice Detection
  const splitSlide = spring({
    frame: frame - 300,
    fps: 30,
    config: { damping: 20, stiffness: 180 },
  });

  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <Sequence from={0} durationInFrames={300}>
        <AbsoluteFill
          style={{
            transform: `scale(${nsirScale}) translate3d(0, ${nsirY}px, 0)`,
          }}
        >
          <OffthreadVideo src={staticFile('shots/shot_nsir_pipeline.mp4')} />
        </AbsoluteFill>
      </Sequence>

      <Sequence from={300} durationInFrames={210}>
        <AbsoluteFill>
          {/* Left Panel: NFT Smart Contract Trust Score */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              bottom: 0,
              width: '50%',
              overflow: 'hidden',
              transform: `translateY(${(1 - splitSlide) * 40}px)`,
            }}
          >
            <AbsoluteFill style={{ transform: 'scale(1.78) translate3d(0, 30px, 0)' }}>
              <OffthreadVideo src={staticFile('shots/shot_nft_project.mp4')} playbackRate={0.55} />
            </AbsoluteFill>
            <div
              style={{
                position: 'absolute',
                top: 40,
                left: 40,
                backgroundColor: 'rgba(10,10,11,0.88)',
                borderLeft: `3px solid ${ACCENT}`,
                padding: '10px 16px',
                fontFamily: FONT_MONO,
                fontSize: 14,
                color: TEXT,
              }}
            >
              NFT SMART CONTRACT TRUST SCORE
            </div>
          </div>

          {/* Right Panel: DeepFake Voice Detection System */}
          <div
            style={{
              position: 'absolute',
              right: 0,
              top: 0,
              bottom: 0,
              width: '50%',
              overflow: 'hidden',
              borderLeft: `2px solid ${ACCENT}`,
              transform: `translateY(${(1 - splitSlide) * -40}px)`,
            }}
          >
            <AbsoluteFill style={{ transform: 'scale(1.78) translate3d(0, 30px, 0)' }}>
              <OffthreadVideo src={staticFile('shots/shot_deepfake_project.mp4')} playbackRate={0.55} />
            </AbsoluteFill>
            <div
              style={{
                position: 'absolute',
                top: 40,
                right: 40,
                backgroundColor: 'rgba(10,10,11,0.88)',
                borderRight: `3px solid ${ACCENT}`,
                padding: '10px 16px',
                fontFamily: FONT_MONO,
                fontSize: 14,
                color: TEXT,
              }}
            >
              DEEPFAKE VOICE DETECTION SYSTEM
            </div>
          </div>
        </AbsoluteFill>
      </Sequence>

      <HudCornerLabel
        index="03"
        label={frame < 300 ? 'NS-IR COMPILER · 1.14× VS LLVM -O3' : 'FROM IDEAS TO IMPLEMENTATION'}
        fadeInFrame={10}
        durationFrames={275}
      />
      <OrangeWipe startFrame={293} durationFrames={12} direction="right" />
      <OrangeWipe startFrame={496} durationFrames={14} direction="left" />
    </AbsoluteFill>
  );
};

// =====================================================================
// ACT 05 — RESEARCH AND DISCOVERY (45–57s | Frames 1350–1710)
// =====================================================================
const Act05Research: React.FC = () => {
  const frame = useCurrentFrame();

  // Three crisp 4-second (120-frame) close-up moments
  const wfZoom = interpolate(frame, [0, 120], [1.14, 1.24], {
    extrapolateRight: 'clamp',
  });
  const mriZoom = interpolate(frame, [120, 240], [1.14, 1.24], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const unetZoom = interpolate(frame, [240, 360], [1.16, 1.26], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <Sequence from={0} durationInFrames={120}>
        <AbsoluteFill style={{ transform: `scale(${wfZoom}) translate3d(-24px, 75px, 0)` }}>
          <OffthreadVideo src={staticFile('shots/shot_research_waveform.mp4')} playbackRate={0.95} />
        </AbsoluteFill>
      </Sequence>

      <Sequence from={120} durationInFrames={120}>
        <AbsoluteFill style={{ transform: `scale(${mriZoom}) translate3d(-24px, -10px, 0)` }}>
          <OffthreadVideo src={staticFile('shots/shot_research_mri_unet.mp4')} startFrom={0} playbackRate={0.95} />
        </AbsoluteFill>
      </Sequence>

      <Sequence from={240} durationInFrames={120}>
        <AbsoluteFill style={{ transform: `scale(${unetZoom}) translate3d(-24px, -160px, 0)` }}>
          <OffthreadVideo src={staticFile('shots/shot_research_mri_unet.mp4')} startFrom={120} playbackRate={0.95} />
        </AbsoluteFill>
      </Sequence>

      <HudCornerLabel
        index="04"
        label={
          frame < 120
            ? 'WAVLM ZERO-SHOT · 1.03% EER'
            : frame < 240
              ? 'DENSENET121 MRI · 99.09% ACCURACY'
              : 'GHOST-CBAM U-NET++ · CVR 2026'
        }
        fadeInFrame={0}
        durationFrames={350}
      />
      <OrangeWipe startFrame={114} durationFrames={10} direction="right" />
      <OrangeWipe startFrame={234} durationFrames={10} direction="left" />
      <OrangeWipe startFrame={346} durationFrames={14} direction="right" />
    </AbsoluteFill>
  );
};

// =====================================================================
// ACT 06 — SKILLS AND EXPERIENCE (57–72s | Frames 1710–2160)
// =====================================================================
const Act06SkillsExperience: React.FC = () => {
  const frame = useCurrentFrame();

  // 0..120 (4s): Experience & AI tools work pan
  const expZoom = interpolate(frame, [0, 120], [1.14, 1.24], {
    extrapolateRight: 'clamp',
  });

  // 120..450 (11s): Skill Constellation camera exploration across clusters!
  const skRel = Math.max(0, frame - 120);
  const skScale = interpolate(skRel, [0, 45, 240, 330], [1.06, 1.38, 1.38, 1.05], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const skX = interpolate(skRel, [0, 80, 160, 240, 330], [220, 0, -220, 190, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const skY = interpolate(skRel, [0, 120, 240, 330], [100, 90, -130, -20], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <Sequence from={0} durationInFrames={120}>
        <AbsoluteFill style={{ transform: `scale(${expZoom}) translate3d(0, 40px, 0)` }}>
          <OffthreadVideo src={staticFile('shots/shot_experience.mp4')} />
        </AbsoluteFill>
      </Sequence>

      <Sequence from={120} durationInFrames={330}>
        <AbsoluteFill
          style={{
            transform: `scale(${skScale}) translate3d(${skX}px, ${skY}px, 0)`,
          }}
        >
          <OffthreadVideo
            src={staticFile('shots/shot_skills_constellation.mp4')}
            playbackRate={0.94}
          />
        </AbsoluteFill>
      </Sequence>

      <HudCornerLabel
        index="05"
        label={frame < 120 ? 'EXECUTION & AI TOOLS' : 'TECHNICAL CONSTELLATION'}
        fadeInFrame={0}
        durationFrames={435}
      />
      <OrangeWipe startFrame={113} durationFrames={12} direction="left" />
      <OrangeWipe startFrame={436} durationFrames={14} direction="right" />
    </AbsoluteFill>
  );
};

// =====================================================================
// ACT 07 — THE FINAL REVEAL (72–85s | Frames 2160–2550)
// =====================================================================
const Act07Closing: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 0..90: Contact UI quick flash
  // 90..390 (10s): Minimal black finale
  const rel = Math.max(0, frame - 90);
  const titleSpring = spring({ frame: rel - 10, fps, config: { damping: 18, stiffness: 160 } });
  const lineW = interpolate(rel, [25, 65], [0, 220], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const tagOpacity = interpolate(rel, [45, 75], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const ctaOpacity = interpolate(rel, [80, 110], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const urlsOpacity = interpolate(rel, [105, 140], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <Sequence from={0} durationInFrames={90}>
        <AbsoluteFill
          style={{
            transform: `scale(${interpolate(frame, [0, 90], [1.02, 1.12])})`,
          }}
        >
          <OffthreadVideo src={staticFile('shots/shot_contact.mp4')} />
        </AbsoluteFill>
      </Sequence>

      <Sequence from={90} durationInFrames={300}>
        <AbsoluteFill
          style={{
            backgroundColor: BG,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            padding: 80,
          }}
        >
          <FilmTexture gridOpacity={0.08} />
          <div style={{ position: 'relative', zIndex: 2 }}>
            <div style={{ overflow: 'hidden' }}>
              <div
                style={{
                  fontFamily: FONT_DISPLAY,
                  fontSize: 138,
                  fontWeight: 700,
                  letterSpacing: '-0.04em',
                  lineHeight: 0.94,
                  color: TEXT,
                  transform: `translateY(${(1 - titleSpring) * 110}%)`,
                }}
              >
                SONIKA REDDY
              </div>
            </div>

            <div
              style={{
                width: lineW,
                height: 3,
                backgroundColor: ACCENT,
                margin: '32px auto',
              }}
            />

            <div
              style={{
                fontFamily: FONT_DISPLAY,
                fontSize: 34,
                fontWeight: 500,
                letterSpacing: '0.06em',
                color: TEXT,
                opacity: tagOpacity,
              }}
            >
              BUILDING IDEAS INTO REALITY.
            </div>

            <div
              style={{
                marginTop: 48,
                fontFamily: FONT_MONO,
                fontSize: 28,
                fontWeight: 700,
                letterSpacing: '0.22em',
                color: ACCENT,
                opacity: ctaOpacity,
              }}
            >
              LET&apos;S CONNECT.
            </div>

            <div
              style={{
                marginTop: 32,
                paddingTop: 26,
                borderTop: '1px solid rgba(237,234,227,0.16)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 36,
                fontFamily: FONT_MONO,
                fontSize: 22,
                color: TEXT,
                opacity: urlsOpacity,
              }}
            >
              <span>github.com/sonikareddy24</span>
              <span style={{ color: ACCENT }}>·</span>
              <span>linkedin.com/in/vakasonikareddy</span>
              <span style={{ color: ACCENT }}>·</span>
              <span style={{ color: MUTED }}>sonikareddyv@gmail.com</span>
            </div>
          </div>
        </AbsoluteFill>
      </Sequence>
      <OrangeWipe startFrame={84} durationFrames={12} direction="left" />
    </AbsoluteFill>
  );
};

export const MainFilm: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <FontLoader />
      <Audio src={staticFile('audio_main.wav')} />

      <Sequence from={0} durationInFrames={240}>
        <Act01Identity />
      </Sequence>
      <Sequence from={240} durationInFrames={300}>
        <Act02Hero />
      </Sequence>
      <Sequence from={540} durationInFrames={300}>
        <Act03Multidisciplinary />
      </Sequence>
      <Sequence from={840} durationInFrames={510}>
        <Act04Engineering />
      </Sequence>
      <Sequence from={1350} durationInFrames={360}>
        <Act05Research />
      </Sequence>
      <Sequence from={1710} durationInFrames={450}>
        <Act06SkillsExperience />
      </Sequence>
      <Sequence from={2160} durationInFrames={390}>
        <Act07Closing />
      </Sequence>
    </AbsoluteFill>
  );
};
