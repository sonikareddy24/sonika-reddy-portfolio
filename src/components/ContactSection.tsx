import React, { useEffect, useState } from 'react';
import { ArrowUp, Check, Copy, Github, Linkedin, Mail, Send } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { useTheme } from '../context/ThemeContext';

export const ContactSection: React.FC<{ onTriggerSecret: () => void }> = ({
  onTriggerSecret,
}) => {
  const { notify } = useTheme();
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [localTime, setLocalTime] = useState('');
  const [logoClicks, setLogoClicks] = useState(0);

  useEffect(() => {
    const update = () => {
      setLocalTime(
        new Date().toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        })
      );
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => clearInterval(timer);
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
    setTimeout(() => setCopied(false), 2200);
  };

  const handleComposeMailto = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(`Portfolio Inquiry from ${name || 'Visitor'}`);
    const body = encodeURIComponent(message || 'Hi Sonika, I would love to connect!');
    window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
  };

  const handleFooterLogoClick = () => {
    const next = logoClicks + 1;
    if (next >= 5) {
      setLogoClicks(0);
      onTriggerSecret();
    } else {
      setLogoClicks(next);
    }
  };

  const ctaWords = "LET'S BUILD SOMETHING.";

  return (
    <footer
      id="contact"
      aria-label="Contact"
      className="relative pt-24 pb-12 px-5 md:px-10 lg:px-16 bg-[var(--bg)]"
    >
      <div className="max-w-[1440px] mx-auto space-y-16">
        <div className="space-y-4">
          <div className="font-mono text-xs tracking-[0.14em] text-[var(--accent)]">
            08 / CONTACT
          </div>

          <h2 className="text-[clamp(2.4rem,7vw,6.2rem)] font-semibold leading-[0.95] tracking-[-0.03em] text-[var(--text)]">
            {ctaWords.split('').map((ch, idx) => (
              <span
                key={idx}
                className="inline-block transition-transform duration-200 hover:-translate-y-2 hover:text-[var(--accent)]"
              >
                {ch === ' ' ? '\u00A0' : ch}
              </span>
            ))}
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Direct Channels */}
          <div className="lg:col-span-6 space-y-6">
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={copyEmail}
                data-cursor="button"
                className="min-h-[48px] px-5 py-3 bg-[var(--accent)] text-[var(--accent-fg)] font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'COPIED ✓' : `COPY ${PROFILE.email}`}</span>
              </button>

              <a
                href={`mailto:${PROFILE.email}`}
                className="min-h-[48px] px-5 py-3 border border-[var(--border-strong)] bg-[var(--surface)] font-mono text-xs uppercase tracking-wider flex items-center gap-2 hover:border-[var(--accent)]"
              >
                <Mail className="w-4 h-4 text-[var(--accent)]" />
                <span>MAILTO</span>
              </a>
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-4 py-2.5 border border-[var(--border)] bg-[var(--surface)] font-mono text-xs flex items-center gap-2 hover:border-[var(--accent)]"
              >
                <Github className="w-4 h-4 text-[var(--accent)]" />
                <span>github.com/sonikareddy24</span>
              </a>
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-4 py-2.5 border border-[var(--border)] bg-[var(--surface)] font-mono text-xs flex items-center gap-2 hover:border-[var(--accent)]"
              >
                <Linkedin className="w-4 h-4 text-[var(--accent)]" />
                <span>linkedin.com/in/vakasonikareddy</span>
              </a>
            </div>

            <p className="text-lg md:text-xl font-medium text-[var(--text)] pt-4 border-t border-[var(--border)]">
              &ldquo;{PROFILE.closingStatement}&rdquo;
            </p>
          </div>

          {/* Interactive Mailto Composer */}
          <form
            onSubmit={handleComposeMailto}
            className="lg:col-span-6 border border-[var(--border-strong)] bg-[var(--surface)] p-6 space-y-4"
          >
            <div className="font-mono text-xs text-[var(--accent)]">
              COMPOSE MESSAGE // OPENS YOUR MAIL CLIENT
            </div>

            <div>
              <label htmlFor="contact-name" className="block font-mono text-[11px] text-[var(--text-muted)] mb-1.5">
                YOUR NAME
              </label>
              <input
                id="contact-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ada Lovelace"
                className="w-full h-11 px-3 bg-[var(--bg)] border border-[var(--border)] text-sm text-[var(--text)]"
              />
            </div>

            <div>
              <label htmlFor="contact-msg" className="block font-mono text-[11px] text-[var(--text-muted)] mb-1.5">
                MESSAGE
              </label>
              <textarea
                id="contact-msg"
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Let's collaborate on..."
                className="w-full p-3 bg-[var(--bg)] border border-[var(--border)] text-sm text-[var(--text)]"
              />
            </div>

            <button
              type="submit"
              data-cursor="button"
              className="min-h-[44px] px-5 py-2.5 bg-[var(--accent)] text-[var(--accent-fg)] font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2"
            >
              <Send className="w-3.5 h-3.5" />
              <span>LAUNCH MAILTO</span>
            </button>
          </form>
        </div>

        {/* Footer Bar */}
        <div className="pt-8 border-t border-[var(--border)] flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-[11px] text-[var(--text-muted)]">
          <button
            type="button"
            onClick={handleFooterLogoClick}
            className="min-h-[44px] flex items-center gap-2 text-[var(--text)] hover:text-[var(--accent)]"
            title="SONIKA.OS"
          >
            <span className="w-2 h-2 bg-[var(--accent)]" />
            <span>{PROFILE.name}</span>
          </button>

          <div>
            {PROFILE.location.toUpperCase()} · {localTime || '--:--:--'} · HINT: ↑↑↓↓←→←→BA
          </div>

          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="min-h-[44px] px-3 border border-[var(--border)] hover:border-[var(--accent)] flex items-center gap-1.5 text-[var(--text)]"
          >
            <span>TOP</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
};
