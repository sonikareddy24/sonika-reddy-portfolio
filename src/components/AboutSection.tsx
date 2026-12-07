import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { GraduationCap, ArrowUpRight } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { useTheme } from '../context/ThemeContext';

gsap.registerPlugin(ScrollTrigger);

const ROLES = [
  {
    id: 'engineer',
    label: 'Engineer',
    copy: 'Designing fault-tolerant backends, zero-trust verification pipelines, and real-time event architectures in Python, TypeScript, and C++.',
    pattern: 'radial-gradient(circle at 80% 30%, rgba(var(--accent-rgb), 0.14), transparent 55%)',
    metric: 'FastAPI · Node.js · C++ · LLVM',
  },
  {
    id: 'researcher',
    label: 'Researcher',
    copy: 'Exploring frozen self-supervised speech representations (WavLM), medical MRI transfer learning, lightweight polyp segmentation (CVR 2026), and neural-symbolic compilers.',
    pattern: 'repeating-linear-gradient(45deg, rgba(var(--accent-rgb), 0.05) 0 1px, transparent 1px 18px)',
    metric: '3 Research Contributions · CVR 2026',
  },
  {
    id: 'builder',
    label: 'Builder',
    copy: 'Shipping end-to-end products from privacy-first AI wellness companions to zero-dependency viral growth engines and campus notification platforms.',
    pattern: 'linear-gradient(to right, rgba(var(--accent-rgb), 0.06) 1px, transparent 1px)',
    metric: 'Full-Stack · AI/ML · Systems',
  },
  {
    id: 'leader',
    label: 'Leader',
    copy: 'Leading 40+ volunteers across 2 U&I Trust Learning Centers (100+ students), serving as Vice President (Internal) at Amrita Student Council, and President of Avinya.',
    pattern: 'radial-gradient(circle at 20% 70%, rgba(var(--accent-rgb), 0.12), transparent 50%)',
    metric: 'U&I Trust · Amrita Council · Avinya',
  },
  {
    id: 'growth',
    label: 'Growth',
    copy: 'Exploring AI tools, evaluating emerging AI platforms, and designing beginner-friendly AI learning experiences.',
    pattern: 'repeating-radial-gradient(circle at 75% 50%, rgba(var(--accent-rgb), 0.06) 0 1px, transparent 1px 22px)',
    metric: 'NxtWave · Growth Intern',
  },
] as const;

const PHRASE_LINKS: { phrase: string; projectId: string; projectTitle: string }[] = [
  { phrase: 'intelligent document verification', projectId: 'veridocs', projectTitle: 'VeriDocs AI' },
  { phrase: 'compiler optimization', projectId: 'ns-ir', projectTitle: 'NS-IR Compiler' },
  { phrase: 'distributed applications', projectId: 'notifyhub', projectTitle: 'NotifyHub' },
  { phrase: 'AI-powered products', projectId: 'bridges', projectTitle: 'Bridges' },
];

export const AboutSection: React.FC<{ onOpenProject: (id: string) => void }> = ({
  onOpenProject,
}) => {
  const { reduceMotion } = useTheme();
  const [activeRole, setActiveRole] = useState<(typeof ROLES)[number]>(ROLES[0]);
  const [hoveredPhrase, setHoveredPhrase] = useState<string | null>(null);

  const pinWrapRef = useRef<HTMLDivElement | null>(null);
  const wordsRef = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    if (reduceMotion) return;
    const el = pinWrapRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      const spans = wordsRef.current.filter((s): s is HTMLSpanElement => Boolean(s));
      gsap.fromTo(
        spans,
        { opacity: 0.2 },
        {
          opacity: 1,
          stagger: 0.08,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top 72%',
            end: 'bottom 45%',
            scrub: 0.6,
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, [reduceMotion]);

  const renderStatementTokens = () => {
    const text = PROFILE.aboutStatement;
    const segments: { text: string; link?: (typeof PHRASE_LINKS)[number] }[] = [];
    let cursor = 0;

    while (cursor < text.length) {
      let earliestIdx = text.length;
      let matchedLink: (typeof PHRASE_LINKS)[number] | undefined;

      for (const link of PHRASE_LINKS) {
        const idx = text.indexOf(link.phrase, cursor);
        if (idx !== -1 && idx < earliestIdx) {
          earliestIdx = idx;
          matchedLink = link;
        }
      }

      if (matchedLink) {
        if (earliestIdx > cursor) {
          segments.push({ text: text.slice(cursor, earliestIdx) });
        }
        segments.push({ text: matchedLink.phrase, link: matchedLink });
        cursor = earliestIdx + matchedLink.phrase.length;
      } else {
        segments.push({ text: text.slice(cursor) });
        break;
      }
    }

    let wordCounter = 0;
    return segments.map((seg, sIdx) => {
      if (seg.link) {
        const link = seg.link;
        const idx = wordCounter++;
        return (
          <span key={sIdx} className="relative inline-block mr-[0.26em]">
            <button
              type="button"
              ref={(el) => {
                wordsRef.current[idx] = el as unknown as HTMLSpanElement;
              }}
              onClick={() => onOpenProject(link.projectId)}
              onMouseEnter={() => setHoveredPhrase(link.projectId)}
              onMouseLeave={() => setHoveredPhrase(null)}
              className="underline decoration-[var(--accent)] decoration-2 underline-offset-4 text-[var(--accent)] hover:opacity-85 transition-opacity inline-flex items-center gap-1"
            >
              <span>{seg.text}</span>
              <ArrowUpRight className="w-4 h-4 inline" />
            </button>
            {hoveredPhrase === link.projectId && (
              <span className="absolute left-0 -top-9 z-20 whitespace-nowrap bg-[var(--surface-elevated)] border border-[var(--accent)] px-2.5 py-1 font-mono text-[11px] text-[var(--text)] shadow-lg pointer-events-none">
                OPEN CASE STUDY: {link.projectTitle}
              </span>
            )}
          </span>
        );
      }

      return seg.text.split(' ').map((w, wIdx) => {
        if (!w) return null;
        const idx = wordCounter++;
        return (
          <span
            key={`${sIdx}-${wIdx}`}
            ref={(el) => {
              wordsRef.current[idx] = el;
            }}
            className="inline-block mr-[0.26em]"
          >
            {w}
          </span>
        );
      });
    });
  };

  return (
    <section
      id="about"
      aria-label="About"
      className="relative py-24 md:py-32 px-5 md:px-10 lg:px-16 border-b border-[var(--border)]"
    >
      <div className="max-w-[1440px] mx-auto space-y-16">
        {/* Header + Education */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7 space-y-4">
            <div className="font-mono text-xs tracking-[0.14em] text-[var(--accent)]">
              02 / ABOUT
            </div>
            <h2 className="text-3xl md:text-5xl font-semibold tracking-tight">
              Multidisciplinary by design.
            </h2>
            <p className="text-[var(--text-muted)] max-w-2xl leading-relaxed">
              {PROFILE.positioning}
            </p>
          </div>

          <div className="lg:col-span-5">
            {/* Education Chip */}
            <div className="border border-[var(--border-strong)] bg-[var(--surface)] p-5 flex items-start gap-3.5">
              <GraduationCap className="w-5 h-5 text-[var(--accent)] shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <div className="font-mono text-xs text-[var(--accent)]">
                  {PROFILE.education.period}
                </div>
                <div className="text-sm font-medium text-[var(--text)]">
                  {PROFILE.education.degree}
                </div>
                <div className="text-xs text-[var(--text-muted)]">
                  {PROFILE.education.institution}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Role Switcher */}
        <div
          className="border border-[var(--border-strong)] bg-[var(--surface)] p-6 md:p-10 transition-all duration-500"
          style={{ backgroundImage: activeRole.pattern }}
        >
          <div className="font-mono text-[11px] tracking-[0.12em] text-[var(--text-muted)] mb-6">
            SELECT OR HOVER A MODE //
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-3 mb-8" role="tablist" aria-label="Roles">
            {ROLES.map((role) => {
              const selected = activeRole.id === role.id;
              return (
                <button
                  key={role.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onMouseEnter={() => setActiveRole(role)}
                  onClick={() => setActiveRole(role)}
                  className={`min-h-[44px] text-3xl md:text-5xl font-semibold tracking-tight transition-colors ${
                    selected
                      ? 'text-[var(--accent)]'
                      : 'text-[var(--text-muted)]/55 hover:text-[var(--text)]'
                  }`}
                >
                  {role.label}
                </button>
              );
            })}
          </div>

          <motion.div
            key={activeRole.id}
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-6 border-t border-[var(--border)] items-center"
          >
            <p className="md:col-span-8 text-base md:text-lg text-[var(--text)] leading-relaxed">
              {activeRole.copy}
            </p>
            <div className="md:col-span-4 md:text-right font-mono text-xs text-[var(--accent)]">
              {activeRole.metric}
            </div>
          </motion.div>
        </div>

        {/* Scroll-Highlighted Statement */}
        <div ref={pinWrapRef} className="pt-8 pb-2 border-t border-[var(--border)]">
          <div className="font-mono text-[11px] tracking-[0.12em] text-[var(--text-muted)] mb-4">
            CORE THESIS — CLICK HIGHLIGHTED PHRASES TO INSPECT SYSTEMS
          </div>
          <p className="text-2xl md:text-4xl lg:text-[2.75rem] font-medium leading-[1.22] tracking-tight text-[var(--text)]">
            {renderStatementTokens()}
          </p>
        </div>
      </div>
    </section>
  );
};
