import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';

const BOOT_LOGS = [
  'init identity… Vaka Sonika Reddy [SR-OS v2.6]',
  'load projects… 11 modules indexed',
  'compile curiosity… deterministic verifier ready',
];

export const BootLoader: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const { reduceMotion } = useTheme();
  const [progress, setProgress] = useState(0);
  const [visibleLogs, setVisibleLogs] = useState(1);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (reduceMotion) {
      setDone(true);
      onComplete();
      return;
    }

    const start = performance.now();
    const duration = 1450; // < 1.8s total
    let rafId = 0;

    const finish = () => {
      setProgress(100);
      setVisibleLogs(BOOT_LOGS.length);
      setDone(true);
      setTimeout(onComplete, 420);
    };

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.floor((elapsed / duration) * 100));
      setProgress(pct);
      if (pct > 30) setVisibleLogs(2);
      if (pct > 65) setVisibleLogs(3);
      if (elapsed >= duration) {
        finish();
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    const skip = () => {
      cancelAnimationFrame(rafId);
      finish();
    };

    window.addEventListener('keydown', skip, { once: true });
    window.addEventListener('click', skip, { once: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', skip);
      window.removeEventListener('click', skip);
    };
  }, [reduceMotion, onComplete]);

  if (reduceMotion) return null;

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          role="status"
          aria-label="Loading portfolio"
          initial={{ clipPath: 'inset(0% 0% 0% 0%)' }}
          exit={{
            clipPath: 'inset(0% 0% 100% 0%)',
            transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] },
          }}
          className="fixed inset-0 z-[9999] bg-[var(--bg)] text-[var(--text)] flex flex-col justify-between p-6 md:p-12 border-b border-[var(--border)]"
        >
          <div className="flex items-center justify-between font-mono text-xs text-[var(--text-muted)]">
            <span>SONIKA.OS // BOOT SEQUENCE</span>
            <span>CLICK OR PRESS ANY KEY TO SKIP</span>
          </div>

          <div className="max-w-xl space-y-2 font-mono text-xs md:text-sm">
            {BOOT_LOGS.slice(0, visibleLogs).map((line, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="text-[var(--accent)]">[{String(i + 1).padStart(2, '0')}]</span>
                <span>{line}</span>
              </div>
            ))}
          </div>

          <div className="flex items-end justify-between">
            <div className="w-48 md:w-72 h-[2px] bg-[var(--border)] overflow-hidden">
              <div
                className="h-full bg-[var(--accent)] transition-all duration-75"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="font-mono text-4xl md:text-6xl font-bold tracking-tight text-[var(--accent)] tabular-nums">
              {String(progress).padStart(3, '0')}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
