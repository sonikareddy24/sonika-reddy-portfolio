import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { PROJECTS } from '../data/projects';
import { RESEARCH_PAPERS } from '../data/research';
import { EXPERIENCE_ENTRIES } from '../data/experience';
import { SKILL_CATEGORIES, SKILLS } from '../data/skills';
import { ThemeName, useTheme } from '../context/ThemeContext';

const COMMANDS = [
  'help',
  'about',
  'projects',
  'research',
  'experience',
  'skills',
  'contact',
  'github',
  'linkedin',
  'theme',
  'open',
  'whoami',
  'sudo',
  'history',
  'clear',
];

interface TerminalLine {
  id: number;
  type: 'input' | 'output' | 'link';
  text: string;
  href?: string;
}

interface InteractiveTerminalProps {
  isDrawer?: boolean;
  onClose?: () => void;
  onOpenProject: (id: string) => void;
}

export const InteractiveTerminal: React.FC<InteractiveTerminalProps> = ({
  isDrawer = false,
  onClose,
  onOpenProject,
}) => {
  const { setTheme } = useTheme();
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState<number>(-1);
  const [lines, setLines] = useState<TerminalLine[]>([
    {
      id: 1,
      type: 'output',
      text: 'SONIKA.OS Terminal v2.6 — Type "help" for available commands (Tab to autocomplete).',
    },
  ]);

  const logRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [lines]);

  useEffect(() => {
    if (isDrawer) {
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [isDrawer]);

  const appendLines = (newLines: Omit<TerminalLine, 'id'>[]) => {
    setLines((prev) => [
      ...prev,
      ...newLines.map((l, i) => ({ ...l, id: Date.now() + Math.random() + i })),
    ]);
  };

  const runCommand = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    setHistory((prev) => [trimmed, ...prev]);
    setHistIdx(-1);
    appendLines([{ type: 'input', text: `sonika@os:~$ ${trimmed}` }]);

    const [cmdRaw, ...args] = trimmed.split(/\s+/);
    const cmd = cmdRaw.toLowerCase();
    const arg = args.join(' ').toLowerCase();

    switch (cmd) {
      case 'help':
        appendLines([
          {
            type: 'output',
            text: 'Commands: help, about, projects, research, experience, skills, contact, github, linkedin, theme <dark-lime|dark-orange|light-paper>, open <project-id>, whoami, sudo, history, clear',
          },
        ]);
        break;

      case 'about':
        appendLines([
          { type: 'output', text: `${PROFILE.name} — ${PROFILE.title}` },
          { type: 'output', text: `${PROFILE.education.degree}, ${PROFILE.education.institution} (${PROFILE.education.period})` },
          { type: 'output', text: PROFILE.positioning },
        ]);
        break;

      case 'projects':
        appendLines(
          PROJECTS.map((p) => ({
            type: 'output',
            text: `[${p.index}] ${p.id} — ${p.title}: ${p.subtitle}`,
          }))
        );
        appendLines([{ type: 'output', text: 'Tip: run "open <project-id>" (e.g. open veridocs)' }]);
        break;

      case 'research':
        appendLines(
          RESEARCH_PAPERS.map((r) => ({
            type: 'output',
            text: `${r.figLabel} | ${r.title} (${r.metrics.map((m) => `${m.label}: ${m.value}`).join(', ')})`,
          }))
        );
        break;

      case 'experience':
        appendLines(
          EXPERIENCE_ENTRIES.map((e) => ({
            type: 'output',
            text: `${e.organization} — ${e.role} (${e.period})`,
          }))
        );
        break;

      case 'skills':
        appendLines(
          SKILL_CATEGORIES.map((cat) => ({
            type: 'output',
            text: `${cat}: ${SKILLS.filter((s) => s.category === cat).map((s) => s.name).join(', ')}`,
          }))
        );
        break;

      case 'contact':
        appendLines([
          { type: 'output', text: `Email: ${PROFILE.email}` },
          { type: 'link', text: `GitHub: ${PROFILE.github}`, href: PROFILE.github },
          { type: 'link', text: `LinkedIn: ${PROFILE.linkedin}`, href: PROFILE.linkedin },
        ]);
        break;

      case 'github':
        appendLines([{ type: 'link', text: `Opening ${PROFILE.github}`, href: PROFILE.github }]);
        window.open(PROFILE.github, '_blank', 'noopener,noreferrer');
        break;

      case 'linkedin':
        appendLines([{ type: 'link', text: `Opening ${PROFILE.linkedin}`, href: PROFILE.linkedin }]);
        window.open(PROFILE.linkedin, '_blank', 'noopener,noreferrer');
        break;

      case 'theme': {
        const valid: ThemeName[] = ['dark-lime', 'dark-orange', 'light-paper'];
        if (valid.includes(arg as ThemeName)) {
          setTheme(arg as ThemeName);
          appendLines([{ type: 'output', text: `Theme switched to ${arg}` }]);
        } else {
          appendLines([
            { type: 'output', text: 'Usage: theme <dark-lime | dark-orange | light-paper>' },
          ]);
        }
        break;
      }

      case 'open': {
        const found = PROJECTS.find((p) => p.id === arg || p.index === arg);
        if (found) {
          appendLines([{ type: 'output', text: `Opening case study: ${found.title}` }]);
          onOpenProject(found.id);
        } else {
          appendLines([
            {
              type: 'output',
              text: `Project "${arg}" not found. Try: ${PROJECTS.slice(0, 5).map((p) => p.id).join(', ')}`,
            },
          ]);
        }
        break;
      }

      case 'whoami':
        appendLines([{ type: 'output', text: 'visitor@sonika-os (guest) — "AI proposes. Deterministic code decides."' }]);
        break;

      case 'sudo':
        appendLines([
          {
            type: 'output',
            text: 'Permission denied: deterministic verification engine says no. Nice try!',
          },
        ]);
        break;

      case 'history':
        appendLines(
          history.length
            ? history.slice().reverse().map((h, i) => ({ type: 'output', text: `${i + 1}  ${h}` }))
            : [{ type: 'output', text: 'No commands in history yet.' }]
        );
        break;

      case 'clear':
        setLines([]);
        break;

      default: {
        const suggestion = COMMANDS.find((c) => c.startsWith(cmd.slice(0, 2)));
        appendLines([
          {
            type: 'output',
            text: `Command not found: "${cmd}".${suggestion ? ` Did you mean "${suggestion}"?` : ' Type "help" for commands.'}`,
          },
        ]);
      }
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      runCommand(input);
      setInput('');
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const match = COMMANDS.find((c) => c.startsWith(input.trim().toLowerCase()));
      if (match) setInput(match + (match === 'theme' || match === 'open' ? ' ' : ''));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length > 0) {
        const nextIdx = Math.min(history.length - 1, histIdx + 1);
        setHistIdx(nextIdx);
        setInput(history[nextIdx]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histIdx > 0) {
        const nextIdx = histIdx - 1;
        setHistIdx(nextIdx);
        setInput(history[nextIdx]);
      } else {
        setHistIdx(-1);
        setInput('');
      }
    } else if (e.key === 'Escape' && isDrawer && onClose) {
      onClose();
    }
  };

  return (
    <div className="border border-[var(--border-strong)] bg-[var(--bg)] font-mono text-xs flex flex-col">
      <div className="px-4 py-2.5 border-b border-[var(--border)] bg-[var(--surface)] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 bg-[var(--accent)] inline-block" />
          <span className="text-[var(--text)] font-bold">INTERACTIVE TERMINAL</span>
        </div>
        {isDrawer && onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close terminal drawer"
            className="min-w-[36px] min-h-[36px] flex items-center justify-center border border-[var(--border)] hover:border-[var(--accent)]"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <div
        ref={logRef}
        role="log"
        aria-live="polite"
        aria-label="Terminal output"
        onClick={() => inputRef.current?.focus()}
        className="p-4 h-64 md:h-72 overflow-y-auto space-y-1.5 text-[var(--text)]"
      >
        {lines.map((line) => (
          <div key={line.id} className="leading-relaxed break-words">
            {line.type === 'input' ? (
              <span className="text-[var(--accent)]">{line.text}</span>
            ) : line.type === 'link' && line.href ? (
              <a
                href={line.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--accent)] underline"
              >
                {line.text}
              </a>
            ) : (
              <span className="text-[var(--text-muted)]">{line.text}</span>
            )}
          </div>
        ))}
      </div>

      <div className="px-4 py-2.5 border-t border-[var(--border)] bg-[var(--surface)] flex items-center gap-2">
        <label htmlFor={isDrawer ? 'term-drawer-input' : 'term-section-input'} className="text-[var(--accent)] shrink-0">
          sonika@os:~$
        </label>
        <input
          id={isDrawer ? 'term-drawer-input' : 'term-section-input'}
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="type 'help'..."
          autoComplete="off"
          spellCheck={false}
          className="w-full bg-transparent text-[var(--text)] focus:outline-none"
        />
      </div>
    </div>
  );
};

export default InteractiveTerminal;
