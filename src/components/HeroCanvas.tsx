import React, { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseX: number;
  baseY: number;
  size: number;
}

export const HeroCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { reduceMotion, theme } = useTheme();

  useEffect(() => {
    if (reduceMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let isTabActive = !document.hidden;
    let rafId = 0;
    let mouseX = -9999;
    let mouseY = -9999;

    const isMobile = window.innerWidth < 768;
    const count = isMobile ? 500 : 1800;
    const particles: Particle[] = [];

    const initParticles = () => {
      particles.length = 0;
      for (let i = 0; i < count; i++) {
        const x = Math.random() * width;
        const y = Math.random() * height;
        particles.push({
          x,
          y,
          baseX: x,
          baseY: y,
          vx: (Math.random() - 0.5) * 0.28,
          vy: (Math.random() - 0.5) * 0.28,
          size: Math.random() * 1.4 + 0.5,
        });
      }
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initParticles();
    };

    let resizeTimer: number;
    const debouncedResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 150);
    };

    resize();

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };

    const onMouseLeave = () => {
      mouseX = -9999;
      mouseY = -9999;
    };

    const onVisibility = () => {
      isTabActive = !document.hidden;
    };

    window.addEventListener('resize', debouncedResize);
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    document.addEventListener('visibilitychange', onVisibility);

    let tickCount = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!isTabActive) return;

      tickCount += 0.008;
      ctx.clearRect(0, 0, width, height);

      const styles = getComputedStyle(document.documentElement);
      const accent = styles.getPropertyValue('--accent').trim() || '#C6FF3D';
      const textMuted = styles.getPropertyValue('--text-muted').trim() || '#8E8C84';

      // Draw particles
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        // Subtle flow drift
        const angle = Math.sin(p.x * 0.003 + tickCount) + Math.cos(p.y * 0.003 + tickCount);
        p.x += p.vx + Math.cos(angle) * 0.14;
        p.y += p.vy + Math.sin(angle) * 0.14;

        // Cursor repulsion
        const dx = p.x - mouseX;
        const dy = p.y - mouseY;
        const distSq = dx * dx + dy * dy;
        const repulseRadius = 140;
        if (distSq < repulseRadius * repulseRadius && distSq > 1) {
          const dist = Math.sqrt(distSq);
          const force = (1 - dist / repulseRadius) * 2.4;
          p.x += (dx / dist) * force;
          p.y += (dy / dist) * force;
        }

        // Wrap around edges
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        ctx.fillStyle = distSq < 180 * 180 ? accent : textMuted;
        ctx.globalAlpha = distSq < 180 * 180 ? 0.65 : 0.28;
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }

      // Faint network lines among a spatial subset for 60fps performance
      const netCount = Math.min(120, particles.length);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 0.6;
      for (let i = 0; i < netCount; i++) {
        const a = particles[i];
        for (let j = i + 1; j < netCount; j++) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 8500) {
            ctx.globalAlpha = (1 - d2 / 8500) * 0.16;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(resizeTimer);
      window.removeEventListener('resize', debouncedResize);
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeave);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [reduceMotion, theme]);

  if (reduceMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-0"
    />
  );
};
