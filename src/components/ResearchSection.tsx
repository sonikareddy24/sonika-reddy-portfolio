import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Mail } from 'lucide-react';
import { RESEARCH_PAPERS, ResearchPaper } from '../data/research';
import { PROFILE } from '../data/profile';
import { useTheme } from '../context/ThemeContext';

const MRI_STAGES = [
  {
    id: 'input',
    label: 'MRI Input',
    detail: 'Illustrative: Preprocessed brain MRI slices prepared for classification.',
  },
  {
    id: 'transfer',
    label: 'Dual-Phase Transfer',
    detail: 'Illustrative: Two-stage transfer learning adaptation of pretrained weights.',
  },
  {
    id: 'dense',
    label: 'DenseNet121',
    detail: 'Illustrative: Dense feature reuse across convolutional blocks.',
  },
  {
    id: 'output',
    label: 'Multi-Class Output',
    detail: 'Illustrative: Multi-class prediction (99.09% reported accuracy).',
  },
];

const UNET_STAGES = [
  {
    id: 'encoder',
    label: 'Encoder (Ghost-CBAM)',
    detail: 'Lightweight Ghost modules + CBAM attention extract multi-scale features.',
  },
  {
    id: 'skips',
    label: 'Nested Skip Pathways',
    detail: 'U-Net++ dense skip connections bridge semantic gaps across scales.',
  },
  {
    id: 'bottleneck',
    label: 'Bottleneck',
    detail: 'Compact 2.84M-parameter latent representation of polyp boundaries.',
  },
  {
    id: 'decoder',
    label: 'Decoder',
    detail: 'Reconstructs high-resolution segmentation masks (94–97% mDice).',
  },
];

const WaveformVisual: React.FC<{ reduceMotion: boolean }> = ({ reduceMotion }) => {
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);
  const [scanX, setScanX] = useState(14);

  useEffect(() => {
    if (reduceMotion) return;
    let raf = 0;
    const start = performance.now();
    const loop = (now: number) => {
      const t = ((now - start) % 3200) / 3200;
      setScanX(10 + t * 260);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [reduceMotion]);

  const bars = Array.from({ length: 28 }, (_, i) => ({
    idx: i,
    h: 10 + ((i * 19 + 7) % 36),
    x: 10 + i * 9.4,
  }));

  const activeSegment =
    hoveredBar !== null ? Math.floor(hoveredBar / 7) + 1 : null;

  return (
    <div className="border border-[var(--border)] bg-[var(--bg)] p-3 space-y-2">
      <div className="flex items-center justify-between font-mono text-[10px] text-[var(--text-muted)]">
        <span className="text-[var(--accent)]">WAVLM // FROZEN SPEECH SIGNAL</span>
        <span>
          {activeSegment
            ? `SEGMENT 0${activeSegment} · FRAME ${hoveredBar! + 1}/28`
            : 'HOVER WAVEFORM SEGMENTS'}
        </span>
      </div>

      <svg viewBox="0 0 280 64" className="w-full h-24">
        {bars.map((bar) => {
          const isHovered = hoveredBar === bar.idx;
          const inSegment =
            hoveredBar !== null && Math.floor(bar.idx / 7) === Math.floor(hoveredBar / 7);
          const nearScan = !reduceMotion && Math.abs(bar.x - scanX) < 16;
          return (
            <g
              key={bar.idx}
              onMouseEnter={() => setHoveredBar(bar.idx)}
              onMouseLeave={() => setHoveredBar(null)}
              className="cursor-pointer"
            >
              <rect
                x={bar.x - 2}
                y={4}
                width={9}
                height={56}
                fill="transparent"
              />
              <rect
                x={bar.x}
                y={32 - bar.h / 2}
                width="5"
                height={bar.h}
                fill={
                  isHovered || inSegment || nearScan
                    ? 'var(--accent)'
                    : 'var(--border-strong)'
                }
                opacity={isHovered ? 1 : inSegment ? 0.85 : nearScan ? 0.7 : 0.65}
                className="transition-colors duration-150"
              />
            </g>
          );
        })}

        {!reduceMotion && (
          <line
            x1={scanX}
            y1="4"
            x2={scanX}
            y2="60"
            stroke="var(--accent)"
            strokeWidth="1.2"
            opacity="0.8"
          />
        )}
      </svg>
    </div>
  );
};

const MriClassificationVisual: React.FC = () => {
  const [hoveredStage, setHoveredStage] = useState<string>('input');
  const current = MRI_STAGES.find((s) => s.id === hoveredStage) ?? MRI_STAGES[0];

  return (
    <div className="border border-[var(--border)] bg-[var(--bg)] p-3 space-y-2.5">
      <div className="flex items-center justify-between font-mono text-[10px] text-[var(--text-muted)]">
        <span className="text-[var(--accent)]">MRI // ILLUSTRATIVE PIPELINE</span>
        <span>HOVER STAGES</span>
      </div>

      <div className="grid grid-cols-4 gap-1.5">
        {MRI_STAGES.map((st, idx) => {
          const active = hoveredStage === st.id;
          return (
            <button
              key={st.id}
              type="button"
              onMouseEnter={() => setHoveredStage(st.id)}
              onFocus={() => setHoveredStage(st.id)}
              className={`p-2 border text-left transition-colors ${
                active
                  ? 'border-[var(--accent)] bg-[var(--accent)]/15'
                  : 'border-[var(--border)] bg-[var(--surface)]'
              }`}
            >
              <div className="font-mono text-[9px] text-[var(--accent)]">0{idx + 1}</div>
              <div className="font-mono text-[10px] text-[var(--text)] leading-tight mt-0.5">
                {st.label}
              </div>
            </button>
          );
        })}
      </div>

      <p className="font-mono text-[11px] text-[var(--text-muted)] leading-relaxed border-t border-[var(--border)] pt-2">
        {current.detail}
      </p>
    </div>
  );
};

const UnetArchitectureVisual: React.FC = () => {
  const [hoveredStage, setHoveredStage] = useState<string>('encoder');
  const current = UNET_STAGES.find((s) => s.id === hoveredStage) ?? UNET_STAGES[0];

  const isSkip = hoveredStage === 'skips';

  return (
    <div className="border border-[var(--border)] bg-[var(--bg)] p-3 space-y-2.5">
      <div className="flex items-center justify-between font-mono text-[10px] text-[var(--text-muted)]">
        <span className="text-[var(--accent)]">GHOST-CBAM U-NET++</span>
        <span>HOVER ARCHITECTURE</span>
      </div>

      <svg viewBox="0 0 280 76" className="w-full h-24">
        {/* Skip pathways */}
        <line
          x1="54"
          y1="16"
          x2="226"
          y2="16"
          stroke={isSkip ? 'var(--accent)' : 'var(--border-strong)'}
          strokeDasharray="4 3"
          strokeWidth={isSkip ? '2' : '1.2'}
          onMouseEnter={() => setHoveredStage('skips')}
          className="cursor-pointer transition-all"
        />
        <line
          x1="90"
          y1="32"
          x2="190"
          y2="32"
          stroke={isSkip ? 'var(--accent)' : 'var(--border-strong)'}
          strokeDasharray="4 3"
          strokeWidth={isSkip ? '2' : '1.2'}
          onMouseEnter={() => setHoveredStage('skips')}
          className="cursor-pointer transition-all"
        />

        {/* Encoder */}
        <g
          onMouseEnter={() => setHoveredStage('encoder')}
          className="cursor-pointer"
        >
          <rect
            x="24"
            y="10"
            width="30"
            height="48"
            fill={hoveredStage === 'encoder' ? 'rgba(var(--accent-rgb), 0.25)' : 'var(--surface)'}
            stroke={hoveredStage === 'encoder' ? 'var(--accent)' : 'var(--border-strong)'}
            strokeWidth="1.5"
          />
          <rect
            x="64"
            y="22"
            width="26"
            height="36"
            fill={hoveredStage === 'encoder' ? 'rgba(var(--accent-rgb), 0.25)' : 'var(--surface)'}
            stroke={hoveredStage === 'encoder' ? 'var(--accent)' : 'var(--border-strong)'}
            strokeWidth="1.5"
          />
        </g>

        {/* Bottleneck */}
        <g
          onMouseEnter={() => setHoveredStage('bottleneck')}
          className="cursor-pointer"
        >
          <rect
            x="118"
            y="38"
            width="44"
            height="24"
            fill={hoveredStage === 'bottleneck' ? 'rgba(var(--accent-rgb), 0.28)' : 'var(--surface)'}
            stroke={hoveredStage === 'bottleneck' ? 'var(--accent)' : 'var(--border-strong)'}
            strokeWidth="1.5"
          />
        </g>

        {/* Decoder */}
        <g
          onMouseEnter={() => setHoveredStage('decoder')}
          className="cursor-pointer"
        >
          <rect
            x="190"
            y="22"
            width="26"
            height="36"
            fill={hoveredStage === 'decoder' ? 'rgba(var(--accent-rgb), 0.25)' : 'var(--surface)'}
            stroke={hoveredStage === 'decoder' ? 'var(--accent)' : 'var(--border-strong)'}
            strokeWidth="1.5"
          />
          <rect
            x="226"
            y="10"
            width="30"
            height="48"
            fill={hoveredStage === 'decoder' ? 'rgba(var(--accent-rgb), 0.25)' : 'var(--surface)'}
            stroke={hoveredStage === 'decoder' ? 'var(--accent)' : 'var(--border-strong)'}
            strokeWidth="1.5"
          />
        </g>

        <text x="39" y="70" textAnchor="middle" fill="var(--text-muted)" fontSize="8" fontFamily="monospace">
          ENC
        </text>
        <text x="140" y="72" textAnchor="middle" fill="var(--text-muted)" fontSize="8" fontFamily="monospace">
          2.84M
        </text>
        <text x="241" y="70" textAnchor="middle" fill="var(--text-muted)" fontSize="8" fontFamily="monospace">
          DEC
        </text>
      </svg>

      <div className="flex flex-wrap gap-1.5">
        {UNET_STAGES.map((st) => (
          <button
            key={st.id}
            type="button"
            onMouseEnter={() => setHoveredStage(st.id)}
            onClick={() => setHoveredStage(st.id)}
            className={`px-2 py-1 border font-mono text-[10px] ${
              hoveredStage === st.id
                ? 'border-[var(--accent)] text-[var(--accent)]'
                : 'border-[var(--border)] text-[var(--text-muted)]'
            }`}
          >
            {st.label}
          </button>
        ))}
      </div>

      <p className="font-mono text-[11px] text-[var(--text-muted)] leading-relaxed border-t border-[var(--border)] pt-2">
        {current.detail}
      </p>
    </div>
  );
};

const ResearchVisual: React.FC<{
  type: ResearchPaper['visualType'];
  reduceMotion: boolean;
}> = ({ type, reduceMotion }) => {
  if (type === 'waveform') return <WaveformVisual reduceMotion={reduceMotion} />;
  if (type === 'mri') return <MriClassificationVisual />;
  return <UnetArchitectureVisual />;
};

export const ResearchSection: React.FC = () => {
  const { reduceMotion } = useTheme();
  const [expandedId, setExpandedId] = useState<string | null>(RESEARCH_PAPERS[0].id);

  return (
    <section
      id="research"
      aria-label="Research"
      className="relative py-24 md:py-32 px-5 md:px-10 lg:px-16 border-b border-[var(--border)] bg-[var(--surface)]/45"
    >
      <div className="max-w-[1440px] mx-auto space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[var(--border)] pb-6">
          <div className="space-y-3">
            <div className="font-mono text-xs tracking-[0.14em] text-[var(--accent)]">
              04 / RESEARCH — LAB NOTEBOOK
            </div>
            <h2 className="text-3xl md:text-5xl font-semibold tracking-tight">
              Publications &amp; Technical Investigations
            </h2>
          </div>
          <div className="font-mono text-xs text-[var(--text-muted)]">
            {RESEARCH_PAPERS.length} CONTRIBUTIONS INDEXED
          </div>
        </div>

        <div className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
          {RESEARCH_PAPERS.map((paper) => {
            const isOpen = expandedId === paper.id;
            return (
              <article
                key={paper.id}
                className="py-6 md:py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
              >
                {/* Index Column */}
                <div className="lg:col-span-2 flex lg:flex-col justify-between gap-2 font-mono">
                  <span className="text-xs text-[var(--accent)] font-bold">{paper.figLabel}</span>
                  <span className="text-[11px] text-[var(--text-muted)]">{paper.venueOrMethod}</span>
                </div>

                {/* Main Content */}
                <div className="lg:col-span-10 space-y-4">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? null : paper.id)}
                    aria-expanded={isOpen}
                    data-cursor="object"
                    data-cursor-label={isOpen ? 'COLLAPSE' : 'EXPAND'}
                    className="w-full text-left flex items-start justify-between gap-4 group"
                  >
                    <h3 className="text-xl md:text-2xl font-semibold text-[var(--text)] group-hover:text-[var(--accent)] transition-colors">
                      {paper.title}
                    </h3>
                    <ChevronDown
                      className={`w-5 h-5 text-[var(--accent)] shrink-0 mt-1 transition-transform duration-300 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {/* Metric Chips */}
                  <div className="flex flex-wrap gap-2">
                    {paper.metrics.map((m) => (
                      <div
                        key={m.label}
                        className="px-3 py-1.5 border border-[var(--border-strong)] bg-[var(--bg)] font-mono text-xs flex items-center gap-2"
                      >
                        <span className="text-[var(--text-muted)]">{m.label}:</span>
                        <span className="text-[var(--accent)] font-bold">{m.value}</span>
                      </div>
                    ))}
                  </div>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={reduceMotion ? false : { opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="pt-4 grid grid-cols-1 md:grid-cols-12 gap-6">
                          <div className="md:col-span-6 space-y-3">
                            <p className="text-sm text-[var(--text)] leading-relaxed">
                              {paper.abstractPreview}
                            </p>
                            <ul className="space-y-1.5">
                              {paper.highlights.map((h, i) => (
                                <li
                                  key={i}
                                  className="text-xs font-mono text-[var(--text-muted)] flex items-start gap-2"
                                >
                                  <span className="text-[var(--accent)]">·</span>
                                  <span>{h}</span>
                                </li>
                              ))}
                            </ul>
                            <div className="pt-2 flex items-center gap-2 font-mono text-xs">
                              <Mail className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
                              {paper.publicationUrl ? (
                                <a
                                  href={paper.publicationUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[var(--accent)] underline"
                                >
                                  View Paper
                                </a>
                              ) : (
                                <a
                                  href={`mailto:${PROFILE.email}?subject=${encodeURIComponent(`Paper Inquiry: ${paper.title}`)}`}
                                  className="text-[var(--accent)] hover:underline"
                                >
                                  Interested in the paper? Get in touch.
                                </a>
                              )}
                            </div>
                          </div>

                          <div className="md:col-span-6">
                            <ResearchVisual
                              type={paper.visualType}
                              reduceMotion={reduceMotion}
                            />
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
