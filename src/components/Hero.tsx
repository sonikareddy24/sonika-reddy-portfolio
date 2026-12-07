import React, { Suspense, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowDownRight, Check, Copy, Github, Linkedin } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { useTheme } from '../context/ThemeContext';

const HeroNeuralCore = React.lazy(() => import('./HeroNeuralCore'));

interface ProximityTextProps {
  text: string;
  className?: string;
  delayBase?: number;
}

const ProximitySplitText: React.FC<ProximityTextProps> = ({
  text,
  className = '',
  delayBase = 0,
}) => {
  const { reduceMotion } = useTheme();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const charRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    if (reduceMotion) return;
    const fine = window.matchMedia('(pointer: fine)').matches;
    if (!fine) return;

    let rafId = 0;
    let mx = -9999;
    let my = -9999;
    let active = false;

    const update = () => {
      rafId = 0;
      if (!active) return;
      for (const span of charRefs.current) {
        if (!span) continue;
        const rect = span.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dist = Math.hypot(mx - cx, my - cy);
        if (dist < 220) {
          const t = 1 - dist / 220;
          const weight = Math.round(500 + t * 200);
          const skew = ((mx - cx) / 220) * -6 * t;
          span.style.fontVariationSettings = `"wght" ${weight}`;
          span.style.fontWeight = String(weight);
          span.style.transform = `skewX(${skew.toFixed(2)}deg)`;
        } else {
          span.style.fontVariationSettings = '"wght" 700';
          span.style.fontWeight = '700';
          span.style.transform = '';
        }
      }
    };

    const onMove = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;
      active = true;
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    const onLeave = () => {
      active = false;
      for (const span of charRefs.current) {
        if (span) {
          span.style.fontVariationSettings = '"wght" 700';
          span.style.fontWeight = '700';
          span.style.transform = '';
        }
      }
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [reduceMotion]);

  const words = text.split(' ');
  let charIndex = 0;

  return (
    <div ref={containerRef} className={className} aria-label={text}>
      {words.map((word, wIdx) => (
        <span key={wIdx} className="inline-block whitespace-nowrap mr-[0.24em]">
          {word.split('').map((char) => {
            const idx = charIndex++;
            return (
              <span key={idx} className="inline-block overflow-hidden align-bottom">
                <motion.span
                  ref={(el) => {
                    charRefs.current[idx] = el;
                  }}
                  initial={reduceMotion ? false : { y: '105%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{
                    duration: 0.65,
                    delay: delayBase + idx * 0.028,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="inline-block will-change-transform transition-[font-weight] duration-100"
                >
                  {char}
                </motion.span>
              </span>
            );
          })}
        </span>
      ))}
    </div>
  );
};

export const Hero: React.FC<{ onNavigate: (id: string) => void }> = ({ onNavigate }) => {
  const { reduceMotion, notify } = useTheme();
  const [statusOpen, setStatusOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [scrollOpacity, setScrollOpacity] = useState(1);

  // Scroll indicator fade
  useEffect(() => {
    const onScroll = () => {
      const ratio = Math.max(0, 1 - window.scrollY / 260);
      setScrollOpacity(ratio);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = PROFILE.email;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    setCopied(true);
    notify(`Copied ${PROFILE.email}`);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section
      id="home"
      aria-label="Hero"
      className="relative min-h-screen flex flex-col justify-between pt-24 pb-8 px-5 md:px-10 lg:px-16 border-b border-[var(--border)] overflow-hidden"
    >
      {/* Top metadata bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
        <div className="font-mono text-xs tracking-[0.12em] text-[var(--text-muted)]">
          00 / PORTFOLIO
        </div>

        {/* Status Pill + Popover */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setStatusOpen((o) => !o)}
            aria-expanded={statusOpen}
            className="min-h-[44px] px-3.5 py-2 border border-[var(--border-strong)] bg-[var(--surface)]/85 font-mono text-[11px] tracking-[0.1em] flex items-center gap-2 hover:border-[var(--accent)] transition-colors"
          >
            <span className="w-2 h-2 rounded-full bg-[var(--accent)] animate-pulse" />
            <span>{PROFILE.hero.statusText}</span>
          </button>

          <AnimatePresence>
            {statusOpen && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                className="absolute right-0 mt-2 w-72 border border-[var(--border-strong)] bg-[var(--surface-elevated)] p-4 z-30 shadow-xl"
              >
                <p className="font-mono text-[11px] text-[var(--text-muted)] mb-2">
                  STATUS // PLACEHOLDER WORDING (CONFIRM)
                </p>
                <p className="text-xs text-[var(--text)] mb-3">
                  Reach out directly for engineering roles, research collaborations, or product builds.
                </p>
                <button
                  type="button"
                  onClick={copyEmail}
                  className="w-full min-h-[44px] px-3 py-2 bg-[var(--accent)] text-[var(--accent-fg)] font-mono text-xs font-bold flex items-center justify-center gap-2"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'COPIED EMAIL' : PROFILE.email}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Main Hero Grid */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center my-auto py-8">
        <div className="lg:col-span-8 space-y-5">
          {/* 1. Intro greeting + SONIKA REDDY as primary focal point */}
          <div className="space-y-2">
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="font-mono text-xs md:text-sm tracking-[0.16em] text-[var(--accent)] uppercase"
            >
              {PROFILE.hero.greeting}
            </motion.div>

            <h1 className="text-[clamp(3rem,10.5vw,8.75rem)] font-bold leading-[0.88] tracking-[-0.04em] text-[var(--text)]">
              <ProximitySplitText text={PROFILE.displayName} delayBase={0.08} />
            </h1>
          </div>

          {/* 2. Secondary supporting headline */}
          <motion.p
            initial={reduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="text-xl md:text-3xl font-medium leading-[1.2] tracking-tight text-[var(--text)]/90 max-w-3xl"
          >
            {PROFILE.hero.headline}
          </motion.p>

          {/* 3. Supporting description */}
          <motion.p
            initial={reduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-2xl text-sm md:text-base text-[var(--text-muted)] leading-relaxed"
          >
            {PROFILE.hero.description}
          </motion.p>

          {/* 4. CTA Buttons */}
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-wrap items-center gap-4 pt-2"
          >
            <button
              type="button"
              onClick={() => onNavigate('projects')}
              data-cursor="button"
              className="min-h-[44px] px-6 py-3 bg-[var(--accent)] text-[var(--accent-fg)] font-mono text-xs font-bold tracking-[0.12em] uppercase flex items-center gap-2 hover:opacity-90 transition-opacity"
            >
              <span>VIEW MY WORK</span>
              <ArrowDownRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('contact')}
              data-cursor="button"
              className="min-h-[44px] px-6 py-3 border border-[var(--border-strong)] bg-[var(--surface)]/80 text-[var(--text)] font-mono text-xs font-bold tracking-[0.12em] uppercase hover:border-[var(--accent)] transition-colors"
            >
              LET&apos;S CONNECT
            </button>

            <div className="flex items-center gap-2 ml-1">
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Sonika Reddy on GitHub"
                className="min-w-[44px] min-h-[44px] border border-[var(--border)] flex items-center justify-center text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
              >
                <Github className="w-4 h-4" />
              </a>
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Sonika Reddy on LinkedIn"
                className="min-w-[44px] min-h-[44px] border border-[var(--border)] flex items-center justify-center text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
              >
                <Linkedin className="w-4 h-4" />
              </a>
            </div>
          </motion.div>
        </div>

        {/* 3D Interactive Sphere */}
        <div className="lg:col-span-4 flex justify-start lg:justify-end">
          <Suspense
            fallback={
              <div className="w-64 h-64 md:w-80 md:h-80 border border-[var(--border)] flex items-center justify-center font-mono text-xs text-[var(--text-muted)]">
                LOADING SPHERE…
              </div>
            }
          >
            <HeroNeuralCore />
          </Suspense>
        </div>
      </div>

      {/* Bottom Scroll Indicator */}
      <div className="relative z-10 flex items-center justify-end pt-6 border-t border-[var(--border)]">
        <div
          style={{ opacity: scrollOpacity }}
          className="flex items-center gap-2 font-mono text-[11px] tracking-[0.15em] text-[var(--text-muted)]"
        >
          <span className="w-8 h-[1px] bg-[var(--accent)] inline-block origin-left animate-pulse" />
          <span>SCROLL</span>
        </div>
      </div>
    </section>
  );
};
