import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ArrowRight, CornerDownLeft } from 'lucide-react';
import { PROJECTS } from '../data/projects';
import { RESEARCH_PAPERS } from '../data/research';
import { SKILLS } from '../data/skills';
import { PROFILE } from '../data/profile';
import { NAV_ITEMS } from './Navbar';
import { useTheme } from '../context/ThemeContext';

export interface PaletteAction {
  id: string;
  group: 'Section' | 'Project' | 'Research' | 'Skill' | 'Action' | 'Social';
  label: string;
  subtitle?: string;
  run: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (sectionId: string) => void;
  onOpenProject: (projectId: string) => void;
  onFilterBySkill: (skillName: string) => void;
  onOpenTerminal: () => void;
}

function fuzzyMatch(query: string, text: string): boolean {
  const q = query.toLowerCase().trim();
  if (!q) return true;
  const t = text.toLowerCase();
  if (t.includes(q)) return true;
  let qi = 0;
  for (let i = 0; i < t.length && qi < q.length; i++) {
    if (t[i] === q[qi]) qi++;
  }
  return qi === q.length;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onClose,
  onNavigate,
  onOpenProject,
  onFilterBySkill,
  onOpenTerminal,
}) => {
  const { cycleTheme, toggleSound, reduceMotion, setReduceMotion, notify } = useTheme();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  const actions = useMemo<PaletteAction[]>(() => {
    const sectionItems: PaletteAction[] = NAV_ITEMS.map((item) => ({
      id: `sec-${item.id}`,
      group: 'Section',
      label: `Jump to ${item.label}`,
      subtitle: `#${item.id}`,
      run: () => onNavigate(item.id),
    }));

    const projectItems: PaletteAction[] = PROJECTS.map((p) => ({
      id: `proj-${p.id}`,
      group: 'Project',
      label: p.title,
      subtitle: p.subtitle,
      run: () => onOpenProject(p.id),
    }));

    const researchItems: PaletteAction[] = RESEARCH_PAPERS.map((r) => ({
      id: `res-${r.id}`,
      group: 'Research',
      label: r.title,
      subtitle: r.venueOrMethod,
      run: () => onNavigate('research'),
    }));

    const skillItems: PaletteAction[] = SKILLS.map((s) => ({
      id: `skill-${s.name}`,
      group: 'Skill',
      label: `Filter projects by ${s.name}`,
      subtitle: s.category,
      run: () => onFilterBySkill(s.name),
    }));

    const utilityItems: PaletteAction[] = [
      {
        id: 'act-copy-email',
        group: 'Action',
        label: 'Copy email address',
        subtitle: PROFILE.email,
        run: () => {
          navigator.clipboard?.writeText(PROFILE.email).catch(() => {});
          notify(`Copied ${PROFILE.email}`);
        },
      },
      {
        id: 'act-theme',
        group: 'Action',
        label: 'Switch theme',
        subtitle: 'Cycle Dark Lime / Dark Orange / Light Paper',
        run: () => cycleTheme(),
      },
      {
        id: 'act-sound',
        group: 'Action',
        label: 'Toggle sound FX',
        subtitle: 'WebAudio UI synthesizer',
        run: () => toggleSound(),
      },
      {
        id: 'act-motion',
        group: 'Action',
        label: reduceMotion ? 'Disable reduce motion' : 'Enable reduce motion',
        subtitle: 'Accessibility preference',
        run: () => setReduceMotion(!reduceMotion),
      },
      {
        id: 'act-terminal',
        group: 'Action',
        label: 'Open terminal',
        subtitle: 'Interactive command drawer',
        run: () => onOpenTerminal(),
      },
      {
        id: 'soc-github',
        group: 'Social',
        label: 'Open GitHub',
        subtitle: PROFILE.github,
        run: () => window.open(PROFILE.github, '_blank', 'noopener,noreferrer'),
      },
      {
        id: 'soc-linkedin',
        group: 'Social',
        label: 'Open LinkedIn',
        subtitle: PROFILE.linkedin,
        run: () => window.open(PROFILE.linkedin, '_blank', 'noopener,noreferrer'),
      },
    ];

    return [...sectionItems, ...projectItems, ...utilityItems, ...researchItems, ...skillItems];
  }, [
    onNavigate,
    onOpenProject,
    onFilterBySkill,
    onOpenTerminal,
    cycleTheme,
    toggleSound,
    reduceMotion,
    setReduceMotion,
    notify,
  ]);

  const filtered = useMemo(() => {
    if (!query.trim()) {
      const recent = recentIds
        .map((id) => actions.find((a) => a.id === id))
        .filter((a): a is PaletteAction => Boolean(a));
      const rest = actions.filter((a) => !recentIds.includes(a.id)).slice(0, 12);
      return [...recent, ...rest];
    }
    return actions
      .filter((a) => fuzzyMatch(query, `${a.group} ${a.label} ${a.subtitle ?? ''}`))
      .slice(0, 16);
  }, [actions, query, recentIds]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const execute = (action: PaletteAction) => {
    setRecentIds((prev) => [action.id, ...prev.filter((x) => x !== action.id)].slice(0, 4));
    onClose();
    action.run();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0));
    } else if (e.key === 'Enter' && filtered[activeIndex]) {
      e.preventDefault();
      execute(filtered[activeIndex]);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[80] bg-black/70 backdrop-blur-sm flex items-start justify-center pt-[12vh] px-4"
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label="Command Palette"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={onKeyDown}
            initial={{ opacity: 0, y: -14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-2xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] shadow-2xl overflow-hidden"
          >
            {/* Search Input */}
            <div className="flex items-center gap-3 px-4 border-b border-[var(--border)]">
              <Search className="w-4 h-4 text-[var(--accent)] shrink-0" />
              <input
                ref={inputRef}
                type="text"
                role="combobox"
                aria-expanded="true"
                aria-controls="palette-listbox"
                aria-activedescendant={filtered[activeIndex]?.id}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type a command, project, skill, or section…"
                className="w-full h-14 bg-transparent text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none font-mono"
              />
              <kbd className="font-mono text-[10px] px-1.5 py-0.5 border border-[var(--border)] text-[var(--text-muted)]">
                ESC
              </kbd>
            </div>

            {/* Results */}
            <ul
              id="palette-listbox"
              role="listbox"
              className="max-h-[55vh] overflow-y-auto divide-y divide-[var(--border)]"
            >
              {filtered.length === 0 ? (
                <li className="px-4 py-8 text-center font-mono text-xs text-[var(--text-muted)]">
                  No matching commands found.
                </li>
              ) : (
                filtered.map((item, idx) => {
                  const active = idx === activeIndex;
                  const isRecent = !query && recentIds.includes(item.id);
                  return (
                    <li key={item.id} id={item.id} role="option" aria-selected={active}>
                      <button
                        type="button"
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => execute(item)}
                        className={`w-full min-h-[48px] px-4 py-2.5 flex items-center justify-between gap-4 text-left transition-colors ${
                          active ? 'bg-[var(--accent)]/12 text-[var(--text)]' : 'text-[var(--text-muted)]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[10px] uppercase tracking-wider px-1.5 py-0.5 border border-[var(--border)] text-[var(--accent)]">
                              {isRecent ? 'RECENT' : item.group}
                            </span>
                            <span className="text-sm font-medium text-[var(--text)] truncate">
                              {item.label}
                            </span>
                          </div>
                          {item.subtitle && (
                            <p className="font-mono text-[11px] text-[var(--text-muted)] truncate mt-0.5">
                              {item.subtitle}
                            </p>
                          )}
                        </div>
                        {active ? (
                          <CornerDownLeft className="w-4 h-4 text-[var(--accent)] shrink-0" />
                        ) : (
                          <ArrowRight className="w-3.5 h-3.5 opacity-40 shrink-0" />
                        )}
                      </button>
                    </li>
                  );
                })
              )}
            </ul>

            <div className="px-4 py-2 border-t border-[var(--border)] bg-[var(--surface)] flex items-center justify-between font-mono text-[10px] text-[var(--text-muted)]">
              <span>↑↓ NAVIGATE · ↵ EXECUTE</span>
              <span>PRESS ? FOR SHORTCUTS</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
