import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, Play, Pause, StepForward, X, Plus, ArrowRight } from 'lucide-react';
import { ProjectItem } from '../data/projects';
import { useTheme } from '../context/ThemeContext';

interface ProjectModalProps {
  project: ProjectItem;
  onClose: () => void;
}

const AnimatedCounter: React.FC<{ value: number; suffix?: string }> = ({ value, suffix = '' }) => {
  const { reduceMotion } = useTheme();
  const [display, setDisplay] = useState(reduceMotion ? value : 0);

  useEffect(() => {
    if (reduceMotion) {
      setDisplay(value);
      return;
    }
    const start = performance.now();
    const duration = 750;
    let raf = 0;
    const isFloat = !Number.isInteger(value);

    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = value * eased;
      setDisplay(isFloat ? Number(current.toFixed(2)) : Math.round(current));
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, reduceMotion]);

  return (
    <span className="tabular-nums">
      {display}
      {suffix}
    </span>
  );
};

// NotifyHub interactive O(log K) min-heap visualizer
const MinHeapVisualizer: React.FC = () => {
  const [heap, setHeap] = useState<number[]>([1, 3, 2, 7, 5, 4]);
  const [inputVal, setInputVal] = useState('');

  const pushPriority = (val: number) => {
    if (Number.isNaN(val)) return;
    const next = [...heap, val];
    let idx = next.length - 1;
    while (idx > 0) {
      const parent = Math.floor((idx - 1) / 2);
      if (next[parent] <= next[idx]) break;
      [next[parent], next[idx]] = [next[idx], next[parent]];
      idx = parent;
    }
    setHeap(next.slice(0, 12));
  };

  const popMin = () => {
    if (heap.length === 0) return;
    if (heap.length === 1) {
      setHeap([]);
      return;
    }
    const next = [...heap];
    next[0] = next.pop()!;
    let idx = 0;
    while (true) {
      const left = 2 * idx + 1;
      const right = 2 * idx + 2;
      let smallest = idx;
      if (left < next.length && next[left] < next[smallest]) smallest = left;
      if (right < next.length && next[right] < next[smallest]) smallest = right;
      if (smallest === idx) break;
      [next[idx], next[smallest]] = [next[smallest], next[idx]];
      idx = smallest;
    }
    setHeap(next);
  };

  return (
    <div className="border border-[var(--border-strong)] bg-[var(--bg)] p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs text-[var(--accent)]">
          INTERACTIVE O(log K) MIN-HEAP PRIORITY INBOX
        </span>
        <span className="font-mono text-[11px] text-[var(--text-muted)]">
          Lower number = higher urgency
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <input
          type="number"
          min={1}
          max={99}
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          placeholder="Priority (e.g. 1)"
          aria-label="Notification priority number"
          className="h-11 px-3 bg-[var(--surface)] border border-[var(--border)] font-mono text-xs text-[var(--text)] w-40"
        />
        <button
          type="button"
          onClick={() => {
            const parsed = parseInt(inputVal || String(Math.floor(Math.random() * 9) + 1), 10);
            pushPriority(parsed);
            setInputVal('');
          }}
          className="min-h-[44px] px-3.5 bg-[var(--accent)] text-[var(--accent-fg)] font-mono text-xs font-bold flex items-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" /> PUSH EVENT
        </button>
        <button
          type="button"
          onClick={popMin}
          className="min-h-[44px] px-3.5 border border-[var(--border-strong)] font-mono text-xs text-[var(--text)] hover:border-[var(--accent)]"
        >
          DISPATCH TOP (POP MIN)
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {heap.map((item, idx) => (
          <div
            key={`${idx}-${item}`}
            className={`px-3 py-2 border font-mono text-xs ${
              idx === 0
                ? 'border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--accent)] font-bold'
                : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text)]'
            }`}
          >
            [{idx}] P{item}
          </div>
        ))}
      </div>
    </div>
  );
};

// Password Benchmark cost-normalization bar chart
const PasswordBenchmarkChart: React.FC = () => {
  return (
    <div className="border border-[var(--border-strong)] bg-[var(--bg)] p-4 space-y-3">
      <div className="font-mono text-xs text-[var(--accent)]">
        COST-NORMALIZED ATTACKER RESISTANCE (~100ms DEFENDER BUDGET)
      </div>
      <p className="text-xs text-[var(--text-muted)]">
        Over 100× higher attacker cost for Argon2id versus PBKDF2 in the tested benchmark.
      </p>
      <div className="space-y-2.5 font-mono text-xs">
        <div>
          <div className="flex justify-between mb-1">
            <span className="text-[var(--accent)] font-bold">Argon2id (Memory-hard)</span>
            <span className="text-[var(--accent)]">&gt;100× vs PBKDF2</span>
          </div>
          <div className="h-3 bg-[var(--surface)] border border-[var(--border)]">
            <div className="h-full bg-[var(--accent)] w-full" />
          </div>
        </div>
        <div>
          <div className="flex justify-between mb-1">
            <span className="text-[var(--text)]">PBKDF2 (Baseline reference)</span>
            <span className="text-[var(--text-muted)]">1×</span>
          </div>
          <div className="h-3 bg-[var(--surface)] border border-[var(--border)]">
            <div className="h-full bg-[var(--text-muted)] w-[3%]" />
          </div>
        </div>
      </div>
    </div>
  );
};

export const ProjectModal: React.FC<ProjectModalProps> = ({ project, onClose }) => {
  const { reduceMotion } = useTheme();
  const [activeStep, setActiveStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    setActiveStep(0);
    setPlaying(false);
  }, [project.id]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  // Continuous sequential loop when playing
  useEffect(() => {
    if (!playing) return;
    const total = project.architecture.length;
    const timer = window.setInterval(() => {
      setActiveStep((prev) => (prev + 1) % total);
    }, 850);
    return () => clearInterval(timer);
  }, [playing, project.architecture.length]);

  const togglePlay = () => {
    setPlaying((p) => !p);
  };

  const handleStep = () => {
    setPlaying(false);
    setActiveStep((s) => (s + 1) % project.architecture.length);
  };

  const currentStage = project.architecture[activeStep] ?? project.architecture[0];
  const progressPct =
    project.architecture.length > 1
      ? (activeStep / (project.architecture.length - 1)) * 100
      : 100;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      data-lenis-prevent
      className="fixed inset-0 z-[75] bg-black/80 backdrop-blur-sm p-3 md:p-8 flex justify-center items-center overscroll-contain"
    >
      <motion.article
        role="dialog"
        aria-modal="true"
        aria-label={`${project.title} case study`}
        onClick={(e) => e.stopPropagation()}
        initial={reduceMotion ? false : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 16 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-4xl max-h-[90vh] border border-[var(--border-strong)] bg-[var(--surface-elevated)] flex flex-col shadow-2xl overflow-hidden"
      >
        {/* Sticky Modal Header */}
        <div className="shrink-0 flex items-start justify-between gap-4 border-b border-[var(--border)] p-5 md:px-10 md:py-6 bg-[var(--surface-elevated)]">
          <div className="space-y-1.5">
            <div className="font-mono text-xs text-[var(--accent)] tracking-[0.14em]">
              CASE STUDY // {project.index}
            </div>
            <h2 className="text-2xl md:text-3xl font-semibold text-[var(--text)]">
              {project.title}
            </h2>
            <p className="text-xs md:text-sm text-[var(--text-muted)]">{project.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close case study"
            className="min-w-[44px] min-h-[44px] border border-[var(--border-strong)] flex items-center justify-center hover:border-[var(--accent)] shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Modal Body */}
        <div
          data-lenis-prevent
          className="flex-1 overflow-y-auto overscroll-contain p-5 md:p-10 space-y-8"
        >
          {/* Problem & Approach */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <h3 className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
                Problem
              </h3>
              <p className="text-sm text-[var(--text)] leading-relaxed">{project.problem}</p>
            </div>
            <div className="space-y-2">
              <h3 className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
                Approach
              </h3>
              <p className="text-sm text-[var(--text)] leading-relaxed">{project.approach}</p>
            </div>
          </div>

          {/* Interactive Architecture Pipeline */}
          <div className="space-y-4 border border-[var(--border)] bg-[var(--bg)]/60 p-4 md:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5">
                <h3 className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
                  Architecture Pipeline
                </h3>
                <p className="font-mono text-[11px] text-[var(--text-muted)]">
                  STAGE {activeStep + 1} OF {project.architecture.length}{' '}
                  {playing ? '· LOOPING' : '· PAUSED'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={togglePlay}
                  className={`min-h-[40px] px-3.5 border font-mono text-[11px] flex items-center gap-1.5 transition-colors ${
                    playing
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)] font-bold'
                      : 'border-[var(--border-strong)] text-[var(--text)] hover:border-[var(--accent)]'
                  }`}
                >
                  {playing ? (
                    <>
                      <Pause className="w-3.5 h-3.5" /> PAUSE
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 text-[var(--accent)]" /> PLAY
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleStep}
                  className="min-h-[40px] px-3.5 border border-[var(--border-strong)] font-mono text-[11px] flex items-center gap-1.5 text-[var(--text)] hover:border-[var(--accent)]"
                >
                  <StepForward className="w-3.5 h-3.5 text-[var(--accent)]" /> STEP
                </button>
              </div>
            </div>

            {/* Pipeline progress bar */}
            <div className="h-[2px] w-full bg-[var(--border)] overflow-hidden">
              <div
                className="h-full bg-[var(--accent)] transition-all duration-300 ease-out"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            {/* Stage Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {project.architecture.map((step, idx) => {
                const isActive = idx === activeStep;
                const isCompleted = idx < activeStep;
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => {
                      setPlaying(false);
                      setActiveStep(idx);
                    }}
                    className={`relative text-left p-3.5 border transition-all duration-300 ${
                      isActive
                        ? 'border-[var(--accent)] bg-[var(--accent)]/14 shadow-[0_0_20px_rgba(var(--accent-rgb),0.15)]'
                        : isCompleted
                          ? 'border-[var(--border-strong)] bg-[var(--surface)] opacity-85'
                          : 'border-[var(--border)] bg-[var(--bg)] opacity-55 hover:opacity-85'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-mono text-[10px] text-[var(--accent)] flex items-center gap-1.5">
                        {isActive && (
                          <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] animate-pulse" />
                        )}
                        STAGE 0{idx + 1}
                      </span>
                      {idx < project.architecture.length - 1 && (
                        <ArrowRight
                          className={`w-3 h-3 ${
                            isActive || isCompleted
                              ? 'text-[var(--accent)]'
                              : 'text-[var(--text-muted)]'
                          }`}
                        />
                      )}
                    </div>
                    <div className="text-sm font-medium text-[var(--text)]">{step.label}</div>
                    <div className="text-xs text-[var(--text-muted)] mt-1">{step.detail}</div>
                  </button>
                );
              })}
            </div>

            {/* Active Stage Inspector */}
            {currentStage && (
              <div className="border-t border-[var(--border)] pt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                <div>
                  <span className="text-[var(--accent)]">ACTIVE STAGE → </span>
                  <span className="text-[var(--text)] font-bold">{currentStage.label}</span>
                </div>
                <span className="text-[var(--text-muted)]">{currentStage.detail}</span>
              </div>
            )}
          </div>

          {/* Project-specific interactive modules */}
          {project.id === 'notifyhub' && <MinHeapVisualizer />}
          {project.id === 'password-benchmark' && <PasswordBenchmarkChart />}

          {/* Metrics */}
          <div className="space-y-3">
            <h3 className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
              Metrics
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {project.metrics.map((m) => (
                <div key={m.label} className="border border-[var(--border)] bg-[var(--bg)] p-3.5">
                  <div className="font-mono text-xl font-bold text-[var(--text)]">
                    {m.numericValue !== undefined ? (
                      <AnimatedCounter value={m.numericValue} suffix={m.suffix} />
                    ) : (
                      m.value
                    )}
                  </div>
                  <div className="font-mono text-[11px] text-[var(--text-muted)] mt-1">
                    {m.label}
                    {m.qualifier ? ` (${m.qualifier})` : ''}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Key Features */}
          <div className="space-y-3">
            <h3 className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
              Key Features
            </h3>
            <ul className="space-y-2">
              {project.highlights.map((h, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-[var(--text)]">
                  <span className="text-[var(--accent)] font-mono mt-0.5">→</span>
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Stack & Links */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-6 border-t border-[var(--border)]">
            <div className="flex flex-wrap gap-1.5">
              {project.stack.map((tech) => (
                <span
                  key={tech}
                  className="font-mono text-[11px] px-2.5 py-1 border border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)]"
                >
                  {tech}
                </span>
              ))}
            </div>

            {project.repoUrl ? (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-5 py-2.5 bg-[var(--accent)] text-[var(--accent-fg)] font-mono text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 shrink-0"
              >
                <span>GITHUB REPO</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            ) : (
              <span className="font-mono text-xs text-[var(--text-muted)] border border-[var(--border)] px-3 py-2">
                Repository: not yet linked
              </span>
            )}
          </div>
        </div>
      </motion.article>
    </motion.div>
  );
};

export default ProjectModal;
