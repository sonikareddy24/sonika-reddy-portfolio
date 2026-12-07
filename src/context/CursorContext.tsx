import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useTheme } from './ThemeContext';
import { soundEngine } from '../utils/sound';

export type CursorState =
  | 'default'
  | 'link'
  | 'button'
  | 'project'
  | 'media'
  | 'drag'
  | 'text'
  | 'object'
  | 'hide';

interface CursorContextValue {
  enabled: boolean;
  cursorState: CursorState;
  setCursorOverride: (state: CursorState | null, label?: string) => void;
}

const CursorContext = createContext<CursorContextValue>({
  enabled: false,
  cursorState: 'default',
  setCursorOverride: () => {},
});

export const useCursor = () => useContext(CursorContext);

interface CursorTargetProps extends React.HTMLAttributes<HTMLDivElement> {
  cursor?: CursorState;
  cursorLabel?: string;
  as?: 'div' | 'span';
}

export const CursorTarget: React.FC<CursorTargetProps> = ({
  cursor = 'link',
  cursorLabel,
  as = 'div',
  children,
  ...rest
}) => {
  const Tag = as;
  return (
    <Tag data-cursor={cursor} data-cursor-label={cursorLabel} {...rest}>
      {children}
    </Tag>
  );
};

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

export const CursorProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { reduceMotion, debugTrail } = useTheme();
  const [enabled, setEnabled] = useState(false);
  const [activeState, setActiveState] = useState<CursorState>('default');
  const [labelText, setLabelText] = useState<string>('');

  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const trailRefs = useRef<(HTMLDivElement | null)[]>([]);
  const burstCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const overrideRef = useRef<{ state: CursorState | null; label: string }>({
    state: null,
    label: '',
  });

  const setCursorOverride = useCallback((state: CursorState | null, label = '') => {
    overrideRef.current = { state, label };
  }, []);

  // Determine whether fine pointer + motion allowed
  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine)');
    const update = () => {
      const fine = mq.matches && !reduceMotion;
      setEnabled(fine);
      document.body.classList.toggle('custom-cursor-active', fine);
    };
    update();
    mq.addEventListener('change', update);
    return () => {
      mq.removeEventListener('change', update);
      document.body.classList.remove('custom-cursor-active');
    };
  }, [reduceMotion]);

  // Touch tap ripple fallback
  useEffect(() => {
    if (enabled) return;
    const onTouchDown = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') return;
      const ripple = document.createElement('span');
      ripple.style.position = 'fixed';
      ripple.style.left = `${e.clientX}px`;
      ripple.style.top = `${e.clientY}px`;
      ripple.style.width = '14px';
      ripple.style.height = '14px';
      ripple.style.borderRadius = '9999px';
      ripple.style.border = '1.5px solid var(--accent)';
      ripple.style.transform = 'translate(-50%, -50%) scale(0.5)';
      ripple.style.opacity = '0.85';
      ripple.style.pointerEvents = 'none';
      ripple.style.zIndex = '9995';
      ripple.style.transition = 'transform 420ms cubic-bezier(0.16,1,0.3,1), opacity 420ms ease';
      document.body.appendChild(ripple);
      requestAnimationFrame(() => {
        ripple.style.transform = 'translate(-50%, -50%) scale(3.5)';
        ripple.style.opacity = '0';
      });
      setTimeout(() => ripple.remove(), 450);
    };
    window.addEventListener('pointerdown', onTouchDown, { passive: true });
    return () => window.removeEventListener('pointerdown', onTouchDown);
  }, [enabled]);

  // Global single-rAF cursor engine
  useEffect(() => {
    if (!enabled) return;

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    let ringW = 36;
    let ringH = 36;
    let ringRadius = 9999;
    let prevX = mouseX;
    let prevY = mouseY;
    let pressed = false;
    let visible = false;
    let currentTarget: HTMLElement | null = null;
    let magneticEl: HTMLElement | null = null;
    let lastHoverEl: HTMLElement | null = null;
    let lastState: CursorState = 'default';
    let lastLabel = '';

    const trailPoints = Array.from({ length: 6 }, () => ({ x: mouseX, y: mouseY }));
    const particles: Particle[] = [];

    const canvas = burstCanvasRef.current;
    const ctx = canvas?.getContext('2d') ?? null;

    const resizeCanvas = () => {
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeCanvas();

    const resetMagnetic = (el: HTMLElement | null) => {
      if (!el) return;
      el.style.transition = 'transform 420ms cubic-bezier(0.16, 1, 0.3, 1)';
      el.style.transform = '';
    };

    const resolveStateFromTarget = (
      target: EventTarget | null
    ): { state: CursorState; label: string; el: HTMLElement | null } => {
      if (overrideRef.current.state) {
        return {
          state: overrideRef.current.state,
          label: overrideRef.current.label,
          el: null,
        };
      }
      if (!(target instanceof HTMLElement)) {
        return { state: 'default', label: '', el: null };
      }
      const cursorEl = target.closest<HTMLElement>('[data-cursor]');
      if (cursorEl) {
        const attr = (cursorEl.getAttribute('data-cursor') || 'default') as CursorState;
        const lbl = cursorEl.getAttribute('data-cursor-label') || '';
        return { state: attr, label: lbl, el: cursorEl };
      }
      const btnEl = target.closest<HTMLElement>('button, [role="button"]');
      if (btnEl) {
        return { state: 'button', label: '', el: btnEl };
      }
      const linkEl = target.closest<HTMLElement>('a[href]');
      if (linkEl) {
        return { state: 'link', label: '', el: linkEl };
      }
      const textEl = target.closest<HTMLElement>('p, h1, h2, h3, h4, li, code, pre, input, textarea');
      if (textEl) {
        return { state: 'text', label: '', el: textEl };
      }
      return { state: 'default', label: '', el: null };
    };

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      visible = true;

      // Update CSS variables for dot grid highlight
      document.documentElement.style.setProperty('--cursor-x', `${mouseX}px`);
      document.documentElement.style.setProperty('--cursor-y', `${mouseY}px`);

      const resolved = resolveStateFromTarget(e.target);
      currentTarget = resolved.el;

      if (resolved.el !== lastHoverEl && resolved.state !== 'default' && resolved.state !== 'text') {
        soundEngine.playHover();
      }
      lastHoverEl = resolved.el;

      if (resolved.state !== lastState) {
        lastState = resolved.state;
        setActiveState(resolved.state);
      }

      let nextLabel = resolved.label;
      if (!nextLabel) {
        if (resolved.state === 'project') nextLabel = 'VIEW PROJECT';
        else if (resolved.state === 'media') nextLabel = 'EXPLORE';
        else if (resolved.state === 'drag') nextLabel = 'DRAG';
      }
      if (nextLabel !== lastLabel) {
        lastLabel = nextLabel;
        setLabelText(nextLabel);
      }

      // Magnetic button check (within 80px of center)
      if (resolved.state === 'button' && resolved.el) {
        const rect = resolved.el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dist = Math.hypot(mouseX - cx, mouseY - cy);
        if (dist < Math.max(80, rect.width / 2 + 24)) {
          if (magneticEl && magneticEl !== resolved.el) resetMagnetic(magneticEl);
          magneticEl = resolved.el;
          const dx = (mouseX - cx) * 0.35;
          const dy = (mouseY - cy) * 0.35;
          resolved.el.style.transition = 'transform 120ms ease-out';
          resolved.el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
        } else if (magneticEl) {
          resetMagnetic(magneticEl);
          magneticEl = null;
        }
      } else if (magneticEl) {
        resetMagnetic(magneticEl);
        magneticEl = null;
      }
    };

    const onMouseDown = (e: MouseEvent) => {
      pressed = true;
      soundEngine.playClick();
      // Spawn 8 accent burst particles
      for (let i = 0; i < 8; i++) {
        const angle = (Math.PI * 2 * i) / 8 + (Math.random() - 0.5) * 0.3;
        const speed = 1.8 + Math.random() * 2.4;
        particles.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
        });
      }
    };

    const onMouseUp = () => {
      pressed = false;
    };

    const onMouseLeave = () => {
      visible = false;
      if (magneticEl) {
        resetMagnetic(magneticEl);
        magneticEl = null;
      }
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mousedown', onMouseDown, { passive: true });
    window.addEventListener('mouseup', onMouseUp, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    window.addEventListener('resize', resizeCanvas);

    let rafId = 0;
    let time = 0;

    const tick = () => {
      time += 0.04;

      const dot = dotRef.current;
      const ring = ringRef.current;

      // Velocity for squash & stretch
      const vx = mouseX - prevX;
      const vy = mouseY - prevY;
      prevX = mouseX;
      prevY = mouseY;
      const speed = Math.hypot(vx, vy);
      const angleDeg = (Math.atan2(vy, vx) * 180) / Math.PI;
      const stretch = Math.min(1 + speed * 0.015, 1.25);
      const squash = 1 / stretch;

      let targetX = mouseX;
      let targetY = mouseY;
      let targetW = 36;
      let targetH = 36;
      let targetRadius = 9999;

      if (lastState === 'link') {
        targetW = 64;
        targetH = 64;
      } else if (lastState === 'project') {
        targetW = 96;
        targetH = 96;
      } else if (lastState === 'media') {
        targetW = 80;
        targetH = 80;
      } else if (lastState === 'drag') {
        targetW = 76;
        targetH = 76;
      } else if (lastState === 'object') {
        targetW = 84;
        targetH = 84;
      } else if (lastState === 'text') {
        targetW = 3;
        targetH = 26;
        targetRadius = 2;
      } else if (lastState === 'button' && currentTarget) {
        const rect = currentTarget.getBoundingClientRect();
        targetX = rect.left + rect.width / 2;
        targetY = rect.top + rect.height / 2;
        targetW = rect.width + 10;
        targetH = rect.height + 10;
        const br = parseFloat(getComputedStyle(currentTarget).borderRadius) || 0;
        targetRadius = br + 4;
      } else if (lastState === 'default') {
        const breathe = Math.sin(time) * 2.5;
        targetW = 36 + breathe;
        targetH = 36 + breathe;
      }

      if (pressed && lastState !== 'button') {
        targetW *= 0.85;
        targetH *= 0.85;
      }

      // Lerp ring position & dimensions
      const lerp = 0.18;
      ringX += (targetX - ringX) * lerp;
      ringY += (targetY - ringY) * lerp;
      ringW += (targetW - ringW) * lerp;
      ringH += (targetH - ringH) * lerp;
      ringRadius += (targetRadius - ringRadius) * 0.25;

      const opacity = !visible || lastState === 'hide' ? '0' : '1';

      if (dot) {
        dot.style.opacity = lastState === 'button' || lastState === 'text' ? '0' : opacity;
        dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
      }

      if (ring) {
        ring.style.opacity = opacity;
        ring.style.width = `${ringW}px`;
        ring.style.height = `${ringH}px`;
        ring.style.borderRadius = `${ringRadius}px`;

        const applyStretch =
          (lastState === 'default' || lastState === 'drag' || lastState === 'link') && speed > 1.2;
        const stretchTransform = applyStretch
          ? ` rotate(${angleDeg}deg) scale(${stretch}, ${squash}) rotate(${-angleDeg}deg)`
          : '';
        ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)${stretchTransform}`;
      }

      // Trail dots (developer mode)
      let tx = mouseX;
      let ty = mouseY;
      for (let i = 0; i < trailPoints.length; i++) {
        const p = trailPoints[i];
        p.x += (tx - p.x) * 0.35;
        p.y += (ty - p.y) * 0.35;
        tx = p.x;
        ty = p.y;
        const el = trailRefs.current[i];
        if (el) {
          el.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) translate(-50%, -50%)`;
        }
      }

      // Click burst particles
      if (ctx && canvas) {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        if (particles.length > 0) {
          const accent = getComputedStyle(document.documentElement)
            .getPropertyValue('--accent')
            .trim() || '#C6FF3D';
          for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vx *= 0.92;
            p.vy *= 0.92;
            p.life -= 0.045;
            if (p.life <= 0) {
              particles.splice(i, 1);
              continue;
            }
            ctx.globalAlpha = p.life;
            ctx.fillStyle = accent;
            ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
          }
          ctx.globalAlpha = 1;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      document.removeEventListener('mouseleave', onMouseLeave);
      window.removeEventListener('resize', resizeCanvas);
      if (magneticEl) resetMagnetic(magneticEl);
    };
  }, [enabled]);

  const hasLabel = Boolean(labelText);
  const isDifference =
    activeState === 'default' || activeState === 'text' || activeState === 'button';

  return (
    <CursorContext.Provider value={{ enabled, cursorState: activeState, setCursorOverride }}>
      {children}

      {enabled && (
        <>
          <canvas
            ref={burstCanvasRef}
            aria-hidden="true"
            className="fixed inset-0 pointer-events-none z-[9996]"
          />

          {debugTrail &&
            Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                ref={(el) => {
                  trailRefs.current[i] = el;
                }}
                aria-hidden="true"
                className="fixed top-0 left-0 pointer-events-none z-[9996] rounded-full bg-[var(--accent)]"
                style={{
                  width: `${6 - i * 0.7}px`,
                  height: `${6 - i * 0.7}px`,
                  opacity: 0.45 - i * 0.06,
                }}
              />
            ))}

          {/* 36px Ring / Morphing Box */}
          <div
            ref={ringRef}
            aria-hidden="true"
            className="fixed top-0 left-0 pointer-events-none z-[9997] flex items-center justify-center transition-colors duration-150"
            style={{
              mixBlendMode: isDifference ? 'difference' : 'normal',
              border:
                activeState === 'text'
                  ? 'none'
                  : hasLabel
                    ? '1px solid var(--accent)'
                    : '1.5px solid var(--accent)',
              backgroundColor:
                activeState === 'text'
                  ? 'var(--accent)'
                  : activeState === 'link'
                    ? 'rgba(var(--accent-rgb), 0.15)'
                    : hasLabel
                      ? 'var(--accent)'
                      : 'transparent',
            }}
          >
            {hasLabel && (
              <span className="font-mono text-[9px] font-bold tracking-[0.14em] text-[var(--accent-fg)] text-center px-1.5 leading-tight select-none">
                {labelText}
              </span>
            )}
          </div>

          {/* 6px Instant Dot */}
          <div
            ref={dotRef}
            aria-hidden="true"
            className="fixed top-0 left-0 pointer-events-none z-[9998] w-[6px] h-[6px] rounded-full bg-[var(--accent)]"
          />
        </>
      )}
    </CursorContext.Provider>
  );
};
