import React, { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { motion, AnimatePresence } from 'framer-motion';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { CursorProvider } from './context/CursorContext';
import { BootLoader } from './components/BootLoader';
import { Navbar, NAV_ITEMS } from './components/Navbar';
import { Hero } from './components/Hero';
import { HeroCanvas } from './components/HeroCanvas';
import { AboutSection } from './components/AboutSection';
import { ProjectsSection } from './components/ProjectsSection';
import { ResearchSection } from './components/ResearchSection';
import { ExperienceSection } from './components/ExperienceSection';
import { SkillsSection } from './components/SkillsSection';
import { ContactSection } from './components/ContactSection';
import { CommandPalette } from './components/CommandPalette';
import { ShortcutHelpModal } from './components/ShortcutHelpModal';
import { DevModeHud } from './components/DevModeHud';
import { PROJECTS } from './data/projects';

const InteractiveTerminal = React.lazy(() => import('./components/InteractiveTerminal'));

const KONAMI = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
];

const CODE_SYMBOLS = ['{ }', '< />', 'λ', '=>', '0xFF', '&&', 'O(log K)', 'SHA-256'];

const PortfolioShell: React.FC = () => {
  const { reduceMotion, cycleTheme, toggleDevMode, notify } = useTheme();
  const [booted, setBooted] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [terminalDrawerOpen, setTerminalDrawerOpen] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(() => {
    if (typeof window !== 'undefined' && window.location.hash.startsWith('#project-')) {
      const id = window.location.hash.replace('#project-', '');
      if (PROJECTS.some((p) => p.id === id)) return id;
    }
    return null;
  });
  const [skillFilter, setSkillFilter] = useState<string | null>(null);
  const [secretOpen, setSecretOpen] = useState(false);

  const lenisRef = useRef<Lenis | null>(null);

  // Lenis smooth scroll
  useEffect(() => {
    if (reduceMotion) {
      lenisRef.current?.destroy();
      lenisRef.current = null;
      return;
    }

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    let raf = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reduceMotion]);

  // Pause Lenis smooth scroll when any modal/overlay is open so native wheel/trackpad scrolling works inside modals
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    const anyModalOpen =
      Boolean(selectedProjectId) || paletteOpen || helpOpen || terminalDrawerOpen || secretOpen;
    if (anyModalOpen) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [selectedProjectId, paletteOpen, helpOpen, terminalDrawerOpen, secretOpen]);

  const navigateTo = useCallback(
    (id: string) => {
      const el = document.getElementById(id);
      if (!el) return;
      if (lenisRef.current && !reduceMotion) {
        lenisRef.current.scrollTo(el, { offset: -64 });
      } else {
        el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
      }
    },
    [reduceMotion]
  );

  // Active section IntersectionObserver
  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -45% 0px', threshold: [0.1, 0.25, 0.5] }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, [booted]);

  const triggerSecret = useCallback(() => {
    setSecretOpen(true);
    notify('SECRET UNLOCKED // Curiosity builds ideas.');
  }, [notify]);

  // Global keyboard shortcuts, G-then-key, Konami, and "sonika" Easter egg
  useEffect(() => {
    let konamiIdx = 0;
    let typedBuffer = '';
    let gPending = false;
    let gTimer = 0;

    const onKeyDown = (e: KeyboardEvent) => {
      // Cmd/Ctrl + K always works
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((o) => !o);
        return;
      }

      // Konami sequence
      if (e.key.toLowerCase() === KONAMI[konamiIdx].toLowerCase()) {
        konamiIdx++;
        if (konamiIdx === KONAMI.length) {
          konamiIdx = 0;
          toggleDevMode();
        }
      } else {
        konamiIdx = 0;
      }

      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);
      if (isInput) return;

      // "sonika" secret word
      if (e.key.length === 1) {
        typedBuffer = (typedBuffer + e.key.toLowerCase()).slice(-6);
        if (typedBuffer === 'sonika') {
          typedBuffer = '';
          triggerSecret();
        }
      }

      // G then key navigation
      if (gPending) {
        clearTimeout(gTimer);
        gPending = false;
        const map: Record<string, string> = {
          h: 'home',
          a: 'about',
          p: 'projects',
          r: 'research',
          e: 'experience',
          s: 'skills',
          c: 'contact',
        };
        const dest = map[e.key.toLowerCase()];
        if (dest) {
          e.preventDefault();
          navigateTo(dest);
          return;
        }
      }

      if (e.key.toLowerCase() === 'g' && !e.metaKey && !e.ctrlKey) {
        gPending = true;
        gTimer = window.setTimeout(() => {
          gPending = false;
        }, 900);
        return;
      }

      if (e.key === '?') {
        e.preventDefault();
        setHelpOpen((o) => !o);
      } else if ((e.key.toLowerCase() === 't' || e.key === '`') && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        setTerminalDrawerOpen((o) => !o);
      } else if (e.key.toLowerCase() === 'd' && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        cycleTheme();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(gTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [cycleTheme, navigateTo, toggleDevMode, triggerSecret]);

  const handleFilterBySkill = useCallback(
    (skillName: string) => {
      setSkillFilter(skillName);
      navigateTo('projects');
    },
    [navigateTo]
  );

  return (
    <div className="relative min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Background Texture Layers + Full-Page Mouse-Reactive Particle Network */}
      <div aria-hidden="true" className="dot-grid-layer" />
      <div aria-hidden="true" className="dot-grid-highlight" />
      <HeroCanvas />
      <div aria-hidden="true" className="film-grain-overlay" />

      {!booted && <BootLoader onComplete={() => setBooted(true)} />}

      <Navbar
        activeSection={activeSection}
        onNavigate={navigateTo}
        onOpenPalette={() => setPaletteOpen(true)}
        onOpenTerminal={() => setTerminalDrawerOpen(true)}
      />

      <main id="main-content" className="relative z-10">
        <Hero onNavigate={navigateTo} />

        <AboutSection onOpenProject={(id) => setSelectedProjectId(id)} />

        <ProjectsSection
          selectedProjectId={selectedProjectId}
          onSelectProject={setSelectedProjectId}
          skillFilter={skillFilter}
          onClearSkillFilter={() => setSkillFilter(null)}
        />

        <ResearchSection />

        <ExperienceSection />

        <SkillsSection onSelectSkillFilter={handleFilterBySkill} />

        {/* Dedicated Interactive Terminal Section */}
        <section
          id="terminal"
          aria-label="Interactive Terminal"
          className="relative py-20 px-5 md:px-10 lg:px-16 border-b border-[var(--border)]"
        >
          <div className="max-w-[1440px] mx-auto space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-2">
                <div className="font-mono text-xs tracking-[0.14em] text-[var(--accent)]">
                  07 / TERMINAL &amp; PLAY
                </div>
                <h2 className="text-2xl md:text-4xl font-semibold tracking-tight">
                  Query SONIKA.OS Directly
                </h2>
              </div>
              <span className="font-mono text-xs text-[var(--text-muted)]">
                PRESS T OR ` ANYWHERE FOR DRAWER
              </span>
            </div>

            <Suspense
              fallback={
                <div className="h-72 border border-[var(--border)] flex items-center justify-center font-mono text-xs text-[var(--text-muted)]">
                  INITIALIZING TERMINAL…
                </div>
              }
            >
              <InteractiveTerminal onOpenProject={(id) => setSelectedProjectId(id)} />
            </Suspense>
          </div>
        </section>
      </main>

      <ContactSection onTriggerSecret={triggerSecret} />

      {/* Overlays */}
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onNavigate={navigateTo}
        onOpenProject={(id) => {
          setSelectedProjectId(id);
          navigateTo('projects');
        }}
        onFilterBySkill={handleFilterBySkill}
        onOpenTerminal={() => setTerminalDrawerOpen(true)}
      />

      <ShortcutHelpModal open={helpOpen} onClose={() => setHelpOpen(false)} />

      {/* Terminal Slide-up Drawer */}
      <AnimatePresence>
        {terminalDrawerOpen && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-0 left-0 right-0 z-[70] p-3 md:p-6 bg-black/60 backdrop-blur-sm"
          >
            <div className="max-w-4xl mx-auto shadow-2xl">
              <Suspense fallback={null}>
                <InteractiveTerminal
                  isDrawer
                  onClose={() => setTerminalDrawerOpen(false)}
                  onOpenProject={(id) => {
                    setTerminalDrawerOpen(false);
                    setSelectedProjectId(id);
                  }}
                />
              </Suspense>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Secret Message + Code Symbol Confetti */}
      <AnimatePresence>
        {secretOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSecretOpen(false)}
            className="fixed inset-0 z-[95] bg-black/75 flex items-center justify-center p-4 overflow-hidden"
          >
            {!reduceMotion &&
              Array.from({ length: 24 }).map((_, i) => (
                <motion.span
                  key={i}
                  initial={{
                    x: (Math.random() - 0.5) * 120,
                    y: -80,
                    opacity: 1,
                  }}
                  animate={{
                    x: (Math.random() - 0.5) * window.innerWidth * 0.85,
                    y: window.innerHeight * 0.6,
                    rotate: Math.random() * 360,
                    opacity: 0,
                  }}
                  transition={{ duration: 1.8, ease: 'easeOut' }}
                  className="fixed top-1/3 left-1/2 font-mono text-xs text-[var(--accent)] pointer-events-none"
                >
                  {CODE_SYMBOLS[i % CODE_SYMBOLS.length]}
                </motion.span>
              ))}

            <div
              onClick={(e) => e.stopPropagation()}
              className="relative z-10 max-w-md border border-[var(--accent)] bg-[var(--surface-elevated)] p-6 font-mono space-y-3 shadow-2xl"
            >
              <div className="text-xs text-[var(--accent)]">EASTER EGG // UNLOCKED</div>
              <p className="text-sm text-[var(--text)] leading-relaxed">
                &ldquo;AI proposes. Deterministic code decides.&rdquo; Thanks for exploring every
                corner of SONIKA.OS.
              </p>
              <button
                type="button"
                onClick={() => setSecretOpen(false)}
                className="min-h-[40px] px-4 bg-[var(--accent)] text-[var(--accent-fg)] text-xs font-bold"
              >
                CLOSE
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <DevModeHud />
    </div>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <CursorProvider>
        <PortfolioShell />
      </CursorProvider>
    </ThemeProvider>
  );
}
