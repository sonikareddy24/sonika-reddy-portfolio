import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

interface ShortcutHelpModalProps {
  open: boolean;
  onClose: () => void;
}

const SHORTCUTS = [
  { keys: '⌘/Ctrl + K', desc: 'Open Command Palette' },
  { keys: 'T or `', desc: 'Toggle Terminal Drawer' },
  { keys: 'D', desc: 'Cycle Theme (Dark Lime / Dark Orange / Light Paper)' },
  { keys: 'G then H', desc: 'Jump to Home' },
  { keys: 'G then A', desc: 'Jump to About' },
  { keys: 'G then P', desc: 'Jump to Projects' },
  { keys: 'G then R', desc: 'Jump to Research' },
  { keys: 'G then E', desc: 'Jump to Experience' },
  { keys: 'G then S', desc: 'Jump to Skills' },
  { keys: 'G then C', desc: 'Jump to Contact' },
  { keys: '?', desc: 'Toggle this Help Overlay' },
  { keys: '↑↑↓↓←→←→BA', desc: 'Konami Developer Mode' },
];

export const ShortcutHelpModal: React.FC<ShortcutHelpModalProps> = ({ open, onClose }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[85] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Keyboard Shortcuts"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            className="w-full max-w-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between pb-4 border-b border-[var(--border)]">
              <h2 className="font-mono text-xs tracking-[0.14em] uppercase text-[var(--accent)]">
                KEYBOARD SHORTCUTS
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close shortcuts"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center border border-[var(--border)] hover:border-[var(--accent)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 divide-y divide-[var(--border)]">
              {SHORTCUTS.map((s) => (
                <div key={s.keys} className="py-2.5 flex items-center justify-between gap-4">
                  <span className="text-sm text-[var(--text)]">{s.desc}</span>
                  <kbd className="font-mono text-xs px-2 py-1 border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--accent)] shrink-0">
                    {s.keys}
                  </kbd>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
