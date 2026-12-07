import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Command, Palette, Volume2, VolumeX, Sparkles, Terminal } from 'lucide-react';
import { STANDARD_THEMES, useTheme } from '../context/ThemeContext';

export const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'research', label: 'Research' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'contact', label: 'Contact' },
] as const;

interface NavbarProps {
  activeSection: string;
  onNavigate: (id: string) => void;
  onOpenPalette: () => void;
  onOpenTerminal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeSection,
  onNavigate,
  onOpenPalette,
  onOpenTerminal,
}) => {
  const {
    theme,
    setTheme,
    soundEnabled,
    toggleSound,
    reduceMotion,
    setReduceMotion,
    notify,
  } = useTheme();

  const [hidden, setHidden] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const lastScrollY = useRef(0);
  const mobileMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onScroll = () => {
      const currentY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? Math.min(1, currentY / docHeight) : 0);

      if (currentY > 120 && currentY > lastScrollY.current + 6) {
        setHidden(true);
      } else if (currentY < lastScrollY.current - 6 || currentY <= 80) {
        setHidden(false);
      }
      lastScrollY.current = currentY;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Lock body scroll & handle Esc + Focus trap for mobile menu
  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        return;
      }
      if (e.key === 'Tab' && mobileMenuRef.current) {
        const focusables = mobileMenuRef.current.querySelectorAll<HTMLElement>(
          'button, a[href], [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  return (
    <>
      {/* 2px Accent Scroll Progress Bar */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[2px] z-[60] bg-transparent pointer-events-none"
      >
        <div
          className="h-full bg-[var(--accent)] origin-left transition-transform duration-75"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>

      <motion.header
        initial={false}
        animate={{ y: hidden && !mobileOpen ? -100 : 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="fixed top-0 left-0 right-0 z-50 border-b border-[var(--border)] bg-[var(--bg)]/85 backdrop-blur-md"
      >
        <nav
          aria-label="Primary Navigation"
          className="max-w-[1440px] mx-auto px-4 md:px-10 h-16 flex items-center justify-between gap-4"
        >
          {/* Brand */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="min-h-[44px] flex items-center gap-2.5 font-mono text-xs tracking-[0.14em] font-bold text-[var(--text)]"
          >
            <span className="w-2.5 h-2.5 bg-[var(--accent)] inline-block" />
            <span>SONIKA.OS</span>
          </button>

          {/* Desktop Links */}
          <ul className="hidden lg:flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    data-cursor="link"
                    aria-current={isActive ? 'location' : undefined}
                    className={`relative min-h-[44px] px-3 py-2 font-mono text-xs tracking-[0.08em] uppercase transition-colors ${
                      isActive ? 'text-[var(--accent)]' : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                    }`}
                  >
                    {item.label}
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-indicator"
                        transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                        className="absolute bottom-1.5 left-3 right-3 h-[2px] bg-[var(--accent)]"
                      />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5">
            {/* Theme Switcher */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setThemeMenuOpen((o) => !o)}
                aria-label="Switch theme"
                aria-expanded={themeMenuOpen}
                className="min-w-[44px] min-h-[44px] px-2.5 border border-[var(--border)] flex items-center justify-center gap-1.5 font-mono text-[11px] hover:border-[var(--accent)] transition-colors"
              >
                <Palette className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span className="hidden sm:inline uppercase">Theme</span>
              </button>

              <AnimatePresence>
                {themeMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    className="absolute right-0 mt-2 w-48 border border-[var(--border-strong)] bg-[var(--surface-elevated)] p-2 shadow-xl z-50"
                  >
                    {STANDARD_THEMES.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={(e) => {
                          setTheme(t.id, { x: e.clientX, y: e.clientY });
                          setThemeMenuOpen(false);
                        }}
                        className={`w-full min-h-[40px] px-2.5 py-1.5 flex items-center justify-between font-mono text-xs hover:bg-[var(--surface)] ${
                          theme === t.id ? 'text-[var(--accent)] font-bold' : 'text-[var(--text)]'
                        }`}
                      >
                        <span>{t.label}</span>
                        <span
                          className="w-3 h-3 border border-[var(--border-strong)]"
                          style={{ backgroundColor: t.swatch }}
                        />
                      </button>
                    ))}
                    <div className="border-t border-[var(--border)] my-1.5" />
                    <button
                      type="button"
                      onClick={() => {
                        const next = !reduceMotion;
                        setReduceMotion(next);
                        notify(next ? 'Reduced Motion: ON' : 'Reduced Motion: OFF');
                      }}
                      className="w-full min-h-[40px] px-2.5 py-1.5 flex items-center justify-between font-mono text-[11px] text-[var(--text-muted)] hover:text-[var(--text)]"
                    >
                      <span className="flex items-center gap-1.5">
                        <Sparkles className="w-3 h-3" /> Reduce Motion
                      </span>
                      <span className="text-[var(--accent)]">{reduceMotion ? 'ON' : 'OFF'}</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Sound Toggle */}
            <button
              type="button"
              onClick={toggleSound}
              aria-label={soundEnabled ? 'Mute UI sound effects' : 'Enable UI sound effects'}
              aria-pressed={soundEnabled}
              className="min-w-[44px] min-h-[44px] border border-[var(--border)] flex items-center justify-center hover:border-[var(--accent)] transition-colors"
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-[var(--accent)]" />
              ) : (
                <VolumeX className="w-4 h-4 text-[var(--text-muted)]" />
              )}
            </button>

            {/* Terminal Drawer Trigger */}
            <button
              type="button"
              onClick={onOpenTerminal}
              aria-label="Open interactive terminal (T)"
              className="hidden sm:flex min-w-[44px] min-h-[44px] border border-[var(--border)] items-center justify-center hover:border-[var(--accent)] transition-colors"
            >
              <Terminal className="w-4 h-4 text-[var(--text)]" />
            </button>

            {/* Command Palette Trigger */}
            <button
              type="button"
              onClick={onOpenPalette}
              aria-label="Open command palette (Cmd/Ctrl+K)"
              className="min-h-[44px] px-3 border border-[var(--border-strong)] bg-[var(--surface)] flex items-center gap-2 font-mono text-xs hover:border-[var(--accent)] transition-colors"
            >
              <Command className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span className="hidden md:inline">K</span>
            </button>

            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="lg:hidden min-w-[44px] min-h-[44px] border border-[var(--border)] flex flex-col items-center justify-center gap-1.5"
            >
              <span
                className={`w-5 h-[1.5px] bg-[var(--text)] transition-transform ${
                  mobileOpen ? 'rotate-45 translate-y-[4.5px]' : ''
                }`}
              />
              <span
                className={`w-5 h-[1.5px] bg-[var(--text)] transition-transform ${
                  mobileOpen ? '-rotate-45 -translate-y-[4.5px]' : ''
                }`}
              />
            </button>
          </div>
        </nav>
      </motion.header>

      {/* Full-Screen Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            ref={mobileMenuRef}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-[var(--bg)] pt-24 pb-8 px-6 flex flex-col justify-between lg:hidden overflow-y-auto"
          >
            <ul className="space-y-2">
              {NAV_ITEMS.map((item, idx) => (
                <motion.li
                  key={item.id}
                  initial={reduceMotion ? false : { opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.04, ease: [0.16, 1, 0.3, 1] }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onNavigate(item.id);
                    }}
                    className={`w-full min-h-[52px] text-left flex items-center justify-between border-b border-[var(--border)] py-3 text-2xl font-semibold ${
                      activeSection === item.id ? 'text-[var(--accent)]' : 'text-[var(--text)]'
                    }`}
                  >
                    <span>{item.label}</span>
                    <span className="font-mono text-xs text-[var(--text-muted)]">
                      0{idx + 1}
                    </span>
                  </button>
                </motion.li>
              ))}
            </ul>

            <div className="pt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenTerminal();
                }}
                className="min-h-[44px] px-4 border border-[var(--border-strong)] font-mono text-xs"
              >
                OPEN TERMINAL
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenPalette();
                }}
                className="min-h-[44px] px-4 bg-[var(--accent)] text-[var(--accent-fg)] font-mono text-xs font-bold"
              >
                COMMAND PALETTE
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
