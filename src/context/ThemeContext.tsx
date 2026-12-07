import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { soundEngine } from '../utils/sound';

export type ThemeName = 'dark-lime' | 'dark-orange' | 'light-paper' | 'dev-green';

export const STANDARD_THEMES: { id: Exclude<ThemeName, 'dev-green'>; label: string; swatch: string }[] = [
  { id: 'dark-lime', label: 'Dark Lime', swatch: '#C6FF3D' },
  { id: 'dark-orange', label: 'Dark Orange', swatch: '#FF5A1F' },
  { id: 'light-paper', label: 'Light Paper', swatch: '#C43B0C' },
];

interface ToastItem {
  id: number;
  message: string;
}

interface ThemeContextValue {
  theme: ThemeName;
  setTheme: (next: ThemeName, origin?: { x: number; y: number }) => void;
  cycleTheme: (origin?: { x: number; y: number }) => void;
  reduceMotion: boolean;
  setReduceMotion: (val: boolean) => void;
  soundEnabled: boolean;
  toggleSound: () => void;
  devMode: boolean;
  toggleDevMode: () => void;
  inspectOverlay: boolean;
  setInspectOverlay: (val: boolean) => void;
  debugTrail: boolean;
  setDebugTrail: (val: boolean) => void;
  notify: (message: string) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const THEME_STORAGE_KEY = 'sonika-theme';
const SOUND_STORAGE_KEY = 'sonika-sound';
const MOTION_STORAGE_KEY = 'sonika-reduce-motion';
const DEV_SESSION_KEY = 'sonika-dev-mode';

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeName>(() => {
    if (typeof window === 'undefined') return 'dark-lime';
    const saved = localStorage.getItem(THEME_STORAGE_KEY) as ThemeName | null;
    if (saved && ['dark-lime', 'dark-orange', 'light-paper', 'dev-green'].includes(saved)) {
      return saved;
    }
    return 'dark-lime';
  });

  const [reduceMotion, setReduceMotionState] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const saved = localStorage.getItem(MOTION_STORAGE_KEY);
    if (saved !== null) return saved === 'true';
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem(SOUND_STORAGE_KEY) === 'true';
  });

  const [devMode, setDevMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return sessionStorage.getItem(DEV_SESSION_KEY) === 'true';
  });

  const [inspectOverlay, setInspectOverlay] = useState(false);
  const [debugTrail, setDebugTrail] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const notify = useCallback((message: string) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-3), { id, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', reduceMotion);
    localStorage.setItem(MOTION_STORAGE_KEY, String(reduceMotion));
  }, [reduceMotion]);

  useEffect(() => {
    soundEngine.setEnabled(soundEnabled);
    localStorage.setItem(SOUND_STORAGE_KEY, String(soundEnabled));
  }, [soundEnabled]);

  useEffect(() => {
    sessionStorage.setItem(DEV_SESSION_KEY, String(devMode));
    document.body.classList.toggle('dev-inspect-active', devMode && inspectOverlay);
    if (devMode) {
      setDebugTrail(true);
    } else {
      setInspectOverlay(false);
      setDebugTrail(false);
    }
  }, [devMode, inspectOverlay]);

  const setReduceMotion = useCallback((val: boolean) => {
    setReduceMotionState(val);
  }, []);

  const setTheme = useCallback(
    (next: ThemeName, origin?: { x: number; y: number }) => {
      if (next === theme) return;
      soundEngine.playChime();

      const x = origin?.x ?? window.innerWidth / 2;
      const y = origin?.y ?? window.innerHeight / 2;
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      const docWithTransition = document as Document & {
        startViewTransition?: (cb: () => void) => { ready: Promise<void> };
      };

      if (!reduceMotion && docWithTransition.startViewTransition) {
        const transition = docWithTransition.startViewTransition(() => {
          document.documentElement.setAttribute('data-theme', next);
          setThemeState(next);
        });
        transition.ready
          .then(() => {
            document.documentElement.animate(
              {
                clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${endRadius}px at ${x}px ${y}px)`],
              },
              {
                duration: 580,
                easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
                pseudoElement: '::view-transition-new(root)',
              }
            );
          })
          .catch(() => {});
      } else {
        setThemeState(next);
      }
    },
    [theme, reduceMotion]
  );

  const cycleTheme = useCallback(
    (origin?: { x: number; y: number }) => {
      const order: ThemeName[] = ['dark-lime', 'dark-orange', 'light-paper'];
      const idx = order.indexOf(theme);
      const next = order[(idx + 1) % order.length];
      setTheme(next, origin);
    },
    [theme, setTheme]
  );

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundEngine.setEnabled(next);
      if (next) soundEngine.playChime();
      notify(next ? 'Sound FX: ON' : 'Sound FX: OFF');
      return next;
    });
  }, [notify]);

  const toggleDevMode = useCallback(() => {
    setDevMode((prev) => {
      const next = !prev;
      if (next) {
        setTheme('dev-green');
        notify('DEV MODE ACTIVATED // Konami Protocol');
      } else {
        setTheme('dark-lime');
        notify('DEV MODE DEACTIVATED');
      }
      return next;
    });
  }, [setTheme, notify]);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
        cycleTheme,
        reduceMotion,
        setReduceMotion,
        soundEnabled,
        toggleSound,
        devMode,
        toggleDevMode,
        inspectOverlay,
        setInspectOverlay,
        debugTrail,
        setDebugTrail,
        notify,
      }}
    >
      {children}
      {/* Toast stack */}
      <div
        aria-live="polite"
        className="fixed bottom-5 right-5 z-[9990] flex flex-col gap-2 pointer-events-none"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto border border-[var(--accent)] bg-[var(--surface-elevated)] px-3.5 py-2 font-mono text-xs text-[var(--text)] shadow-lg"
          >
            <span className="text-[var(--accent)] mr-2">&gt;</span>
            {t.message}
          </div>
        ))}
      </div>
    </ThemeContext.Provider>
  );
};

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
