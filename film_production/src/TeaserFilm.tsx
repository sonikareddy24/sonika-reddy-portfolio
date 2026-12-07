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

export const TeaserFilm: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const outroRel = Math.max(0, frame - 870);
  const titleSpr = spring({ frame: outroRel - 6, fps, config: { damping: 18, stiffness: 180 } });

  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <FontLoader />
      <Audio src={staticFile('audio_teaser.wav')} />

      {/* 0..4s (0..120): Fast Kinetic Intro */}
      <Sequence from={0} durationInFrames={120}>
        <KineticWordCard word="SONIKA REDDY" sublabel="BEYOND THE INTERFACE" />
        <OrangeWipe startFrame={106} durationFrames={14} direction="right" />
      </Sequence>

      {/* 4..12s (120..360): Hero + Full-Page Sphere Expansion */}
      <Sequence from={120} durationInFrames={240}>
        <AbsoluteFill style={{ transform: 'scale(1.04)' }}>
          <OffthreadVideo src={staticFile('shots/shot_hero_sphere.mp4')} playbackRate={0.74} />
        </AbsoluteFill>
        <HudCornerLabel index="01" label="DIGITAL IDENTITY" fadeInFrame={6} durationFrames={210} />
        <OrangeWipe startFrame={226} durationFrames={14} direction="left" />
      </Sequence>

      {/* 12..19s (360..570): NS-IR 5-Stage Pipeline */}
      <Sequence from={360} durationInFrames={210}>
        <AbsoluteFill style={{ transform: 'scale(1.24) translate3d(0, 10px, 0)' }}>
          <OffthreadVideo src={staticFile('shots/shot_nsir_pipeline.mp4')} startFrom={10} />
        </AbsoluteFill>
        <HudCornerLabel index="02" label="NS-IR COMPILER · 1.14× SPEEDUP" fadeInFrame={6} durationFrames={190} />
        <OrangeWipe startFrame={196} durationFrames={14} direction="right" />
      </Sequence>

      {/* 19..24s (570..720): Research Waveform */}
      <Sequence from={570} durationInFrames={150}>
        <AbsoluteFill style={{ transform: 'scale(1.22) translate3d(-24px, 70px, 0)' }}>
          <OffthreadVideo src={staticFile('shots/shot_research_waveform.mp4')} playbackRate={0.78} />
        </AbsoluteFill>
        <HudCornerLabel index="03" label="RESEARCH · WAVLM 1.03% EER" fadeInFrame={6} durationFrames={130} />
        <OrangeWipe startFrame={136} durationFrames={14} direction="left" />
      </Sequence>

      {/* 24..29s (720..870): Skill Constellation */}
      <Sequence from={720} durationInFrames={150}>
        <AbsoluteFill style={{ transform: 'scale(1.28) translate3d(0, -20px, 0)' }}>
          <OffthreadVideo src={staticFile('shots/shot_skills_constellation.mp4')} startFrom={30} />
        </AbsoluteFill>
        <HudCornerLabel index="04" label="SKILL CONSTELLATION" fadeInFrame={6} durationFrames={130} />
        <OrangeWipe startFrame={136} durationFrames={14} direction="right" />
      </Sequence>

      {/* 29..36s (870..1080): Minimal Finale */}
      <Sequence from={870} durationInFrames={210}>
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
                  fontSize: 132,
                  fontWeight: 700,
                  letterSpacing: '-0.04em',
                  color: TEXT,
                  transform: `translateY(${(1 - titleSpr) * 110}%)`,
                }}
              >
                SONIKA REDDY
              </div>
            </div>
            <div
              style={{
                width: interpolate(outroRel, [15, 45], [0, 200], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                }),
                height: 3,
                backgroundColor: ACCENT,
                margin: '28px auto',
              }}
            />
            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 26,
                letterSpacing: '0.2em',
                color: ACCENT,
              }}
            >
              LET&apos;S CONNECT.
            </div>
            <div
              style={{
                marginTop: 24,
                fontFamily: FONT_MONO,
                fontSize: 21,
                color: MUTED,
              }}
            >
              github.com/sonikareddy24 · linkedin.com/in/vakasonikareddy
            </div>
          </div>
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};
