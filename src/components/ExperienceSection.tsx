import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Award, ChevronDown } from 'lucide-react';
import { EXPERIENCE_ENTRIES } from '../data/experience';
import { useTheme } from '../context/ThemeContext';

gsap.registerPlugin(ScrollTrigger);

const CountUpNumber: React.FC<{
  value: number;
  prefix?: string;
  suffix?: string;
  active: boolean;
  reduceMotion: boolean;
}> = ({ value, prefix = '', suffix = '', active, reduceMotion }) => {
  const [val, setVal] = useState(reduceMotion ? value : 0);

  useEffect(() => {
    if (reduceMotion || !active) {
      if (reduceMotion) setVal(value);
      return;
    }
    const start = performance.now();
    const dur = 800;
    let raf = 0;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      setVal(Math.round(value * eased));
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, active, reduceMotion]);

  return (
    <span className="tabular-nums">
      {prefix}
      {val}
      {suffix}
    </span>
  );
};

export const ExperienceSection: React.FC = () => {
  const { reduceMotion } = useTheme();
  const sectionRef = useRef<HTMLElement | null>(null);
  const lineRef = useRef<HTMLDivElement | null>(null);

  const [expandedId, setExpandedId] = useState<string | null>(EXPERIENCE_ENTRIES[0].id);
  const [uiVisible, setUiVisible] = useState(false);

  // GSAP scroll-drawn center line
  useEffect(() => {
    if (reduceMotion) return;
    const section = sectionRef.current;
    const line = lineRef.current;
    if (!section || !line) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        line,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top 65%',
            end: 'bottom 75%',
            scrub: true,
          },
        }
      );
    }, section);

    return () => ctx.revert();
  }, [reduceMotion]);

  // Observe U&I stats visibility for count-up
  useEffect(() => {
    const el = document.getElementById('exp-ui-trust');
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setUiVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <section
      id="experience"
      ref={sectionRef}
      aria-label="Experience and Leadership"
      className="relative py-24 md:py-32 px-5 md:px-10 lg:px-16 border-b border-[var(--border)]"
    >
      <div className="max-w-[1440px] mx-auto space-y-16">
        <div className="space-y-3">
          <div className="font-mono text-xs tracking-[0.14em] text-[var(--accent)]">
            05 / EXPERIENCE &amp; LEADERSHIP
          </div>
          <h2 className="text-3xl md:text-5xl font-semibold tracking-tight">
            Execution, Community &amp; Growth
          </h2>
        </div>

        {/* Vertical Timeline */}
        <div className="relative pl-6 md:pl-0">
          {/* Center line on desktop, left line on mobile */}
          <div
            aria-hidden="true"
            className="absolute left-2 md:left-1/2 top-0 bottom-0 w-[1px] bg-[var(--border)] -translate-x-1/2"
          />
          <div
            ref={lineRef}
            aria-hidden="true"
            className="absolute left-2 md:left-1/2 top-0 bottom-0 w-[2px] bg-[var(--accent)] -translate-x-1/2 origin-top"
            style={{ transform: reduceMotion ? 'scaleY(1)' : undefined }}
          />

          <div className="space-y-10">
            {EXPERIENCE_ENTRIES.map((entry, idx) => {
              const isLeft = idx % 2 === 0;
              const isExpanded = expandedId === entry.id;

              return (
                <div
                  key={entry.id}
                  id={`exp-${entry.id}`}
                  className="relative grid grid-cols-1 md:grid-cols-2 gap-6 items-start"
                >
                  {/* Node */}
                  <span
                    aria-hidden="true"
                    className={`absolute left-[-20px] md:left-1/2 top-6 w-3 h-3 border-2 border-[var(--accent)] -translate-x-1/2 ${
                      isExpanded ? 'bg-[var(--accent)]' : 'bg-[var(--bg)]'
                    }`}
                  />

                  <div className={isLeft ? 'md:pr-12' : 'md:col-start-2 md:pl-12'}>
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : entry.id)}
                      aria-expanded={isExpanded}
                      data-cursor="object"
                      data-cursor-label={isExpanded ? 'COLLAPSE' : 'EXPAND'}
                      className="w-full text-left border border-[var(--border-strong)] bg-[var(--surface)] p-5 md:p-6 hover:border-[var(--accent)] transition-colors space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          {entry.period && (
                            <div className="font-mono text-xs text-[var(--accent)] mb-1">
                              {entry.period}
                            </div>
                          )}
                          <h3 className="text-xl font-semibold text-[var(--text)]">
                            {entry.organization}
                          </h3>
                          <div className="font-mono text-xs text-[var(--text-muted)]">
                            {entry.role}
                          </div>
                        </div>
                        <ChevronDown
                          className={`w-4 h-4 text-[var(--accent)] shrink-0 mt-1 transition-transform ${
                            isExpanded ? 'rotate-180' : ''
                          }`}
                        />
                      </div>

                      <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                        {entry.summary}
                      </p>

                      {entry.animatedStats && (
                        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 pt-3 border-t border-[var(--border)]">
                          {entry.animatedStats.map((st) => (
                            <div
                              key={st.label}
                              className="bg-[var(--bg)] p-2 border border-[var(--border)]"
                            >
                              <div className="font-mono text-sm font-bold text-[var(--accent)]">
                                <CountUpNumber
                                  value={st.numericValue}
                                  prefix={st.prefix}
                                  suffix={st.suffix}
                                  active={uiVisible}
                                  reduceMotion={reduceMotion}
                                />
                              </div>
                              <div className="font-mono text-[9px] text-[var(--text-muted)] uppercase">
                                {st.label}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {isExpanded && (
                        <ul className="pt-3 border-t border-[var(--border)] space-y-1.5">
                          {entry.highlights.map((h, i) => (
                            <li key={i} className="text-xs text-[var(--text)] flex items-start gap-2">
                              <span className="text-[var(--accent)] font-mono">→</span>
                              <span>{h}</span>
                            </li>
                          ))}
                          {entry.id === 'ui-trust' && (
                            <li className="pt-1 flex items-center gap-2 font-mono text-xs text-[var(--accent)]">
                              <Award className="w-4 h-4 shrink-0" />
                              <span>Outstanding Communities of Change Award 2024–25</span>
                            </li>
                          )}
                        </ul>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
