import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SKILLS, SKILL_CATEGORIES, SkillCategory, SkillItem } from '../data/skills';
import { PROJECTS } from '../data/projects';
import { useTheme } from '../context/ThemeContext';
import { useCursor } from '../context/CursorContext';

interface SkillsSectionProps {
  onSelectSkillFilter: (skillName: string) => void;
}

interface OrbitNode {
  skill: SkillItem;
  clusterIdx: number;
  baseAngle: number;
  orbitFactor: number; // fraction of safeMaxRadius (0..1)
  speed: number;
  x: number;
  y: number;
}

function getProjectsUsingSkill(skillName: string) {
  return PROJECTS.filter(
    (p) =>
      p.stack.some((s) => s.toLowerCase() === skillName.toLowerCase()) ||
      (skillName === 'OCR' && p.stack.includes('RapidOCR'))
  );
}

export const SkillsSection: React.FC<SkillsSectionProps> = ({ onSelectSkillFilter }) => {
  const { reduceMotion, theme } = useTheme();
  const { setCursorOverride } = useCursor();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [enabledCategories, setEnabledCategories] = useState<Record<SkillCategory, boolean>>({
    Programming: true,
    'AI/ML': true,
    Frontend: true,
    Backend: true,
    Databases: true,
    Tools: true,
  });
  const [hoveredSkill, setHoveredSkill] = useState<SkillItem | null>(null);
  const [tappedSkill, setTappedSkill] = useState<string | null>(null);

  const activeProjectsForHover = useMemo(
    () => (hoveredSkill ? getProjectsUsingSkill(hoveredSkill.name) : []),
    [hoveredSkill]
  );

  const toggleCategory = (cat: SkillCategory) => {
    setEnabledCategories((prev) => ({ ...prev, [cat]: !prev[cat] }));
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let isVisible = true;
    let mouseX = -9999;
    let mouseY = -9999;
    let rafId = 0;

    const nodes: OrbitNode[] = [];

    const getClusterMetrics = (clusterIdx: number) => {
      const cols = width < 640 ? 2 : 3;
      const rows = width < 640 ? 3 : 2;
      const col = clusterIdx % cols;
      const row = Math.floor(clusterIdx / cols);
      const cellW = width / cols;
      const cellH = height / rows;
      const circleRadius = Math.max(46, Math.min(cellW * 0.36, cellH * 0.35));
      return {
        cx: cellW * (col + 0.5),
        cy: cellH * (row + 0.46),
        circleRadius,
      };
    };

    const buildNodes = () => {
      nodes.length = 0;
      const visibleSkills = SKILLS.filter((s) => enabledCategories[s.category]);
      SKILL_CATEGORIES.forEach((cat, clusterIdx) => {
        if (!enabledCategories[cat]) return;
        const clusterItems = visibleSkills.filter((s) => s.category === cat);
        const total = clusterItems.length;
        clusterItems.forEach((skill, pos) => {
          const useTwoRings = total > 4;
          const isInner = useTwoRings && pos % 2 === 0;
          const ringCount = useTwoRings
            ? isInner
              ? Math.ceil(total / 2)
              : Math.floor(total / 2)
            : total;
          const ringIdx = useTwoRings ? Math.floor(pos / 2) : pos;
          const angleOffset = isInner ? 0 : Math.PI / Math.max(1, ringCount);
          const baseAngle =
            (ringIdx / Math.max(1, ringCount)) * Math.PI * 2 + angleOffset;
          const orbitFactor = useTwoRings ? (isInner ? 0.42 : 0.78) : 0.62;

          nodes.push({
            skill,
            clusterIdx,
            baseAngle,
            orbitFactor,
            speed: 0.0018 + (pos % 3) * 0.0004,
            x: 0,
            y: 0,
          });
        });
      });
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Re-anchor nodes inside resized cluster circles immediately
      nodes.forEach((n) => {
        const { cx, cy, circleRadius } = getClusterMetrics(n.clusterIdx);
        const safeMax = Math.max(16, circleRadius - 14);
        const r = safeMax * n.orbitFactor;
        n.x = cx + Math.cos(n.baseAngle) * r;
        n.y = cy + Math.sin(n.baseAngle) * r;
      });
    };

    buildNodes();
    resize();

    let currentHovered: SkillItem | null = null;

    const findNodeAt = (x: number, y: number): OrbitNode | null => {
      for (let i = nodes.length - 1; i >= 0; i--) {
        const n = nodes[i];
        const d = Math.hypot(n.x - x, n.y - y);
        if (d < 22) return n;
      }
      return null;
    };

    const onMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseX = e.clientX - rect.left;
      mouseY = e.clientY - rect.top;
      const hit = findNodeAt(mouseX, mouseY);
      const nextSkill = hit?.skill ?? null;
      if (nextSkill?.name !== currentHovered?.name) {
        currentHovered = nextSkill;
        setHoveredSkill(nextSkill);
        if (nextSkill) {
          setCursorOverride('object', nextSkill.name.toUpperCase());
        } else {
          setCursorOverride(null);
        }
      }
    };

    const onMouseLeave = () => {
      mouseX = -9999;
      mouseY = -9999;
      currentHovered = null;
      setHoveredSkill(null);
      setCursorOverride(null);
    };

    const onClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const hit = findNodeAt(x, y);
      if (!hit) return;

      const isTouchLike = window.matchMedia('(pointer: coarse)').matches;
      if (isTouchLike) {
        if (tappedSkill === hit.skill.name) {
          onSelectSkillFilter(hit.skill.name);
        } else {
          setTappedSkill(hit.skill.name);
          setHoveredSkill(hit.skill);
        }
      } else {
        onSelectSkillFilter(hit.skill.name);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    window.addEventListener('resize', resize);
    canvas.addEventListener('mousemove', onMouseMove);
    canvas.addEventListener('mouseleave', onMouseLeave);
    canvas.addEventListener('click', onClick);

    let time = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!isVisible || document.hidden) return;
      time += 1;

      ctx.clearRect(0, 0, width, height);

      const styles = getComputedStyle(document.documentElement);
      const accent = styles.getPropertyValue('--accent').trim() || '#C6FF3D';
      const textCol = styles.getPropertyValue('--text').trim() || '#EDEAE3';
      const mutedCol = styles.getPropertyValue('--text-muted').trim() || '#8E8C84';
      const borderCol =
        styles.getPropertyValue('--border-strong').trim() || 'rgba(237,234,227,0.22)';

      // Draw cluster rings & labels
      SKILL_CATEGORIES.forEach((cat, cIdx) => {
        if (!enabledCategories[cat]) return;
        const { cx, cy, circleRadius } = getClusterMetrics(cIdx);
        ctx.strokeStyle = borderCol;
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.arc(cx, cy, circleRadius, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = mutedCol;
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(cat.toUpperCase(), cx, cy + circleRadius + 16);
      });

      // Update node positions with slow orbit + gentle cursor gravity, strictly clamped inside circle
      nodes.forEach((n) => {
        const { cx, cy, circleRadius } = getClusterMetrics(n.clusterIdx);
        const nodeRadius = currentHovered?.name === n.skill.name ? 7.5 : 4.5;
        // Account for node radius + padding so circles never cross boundary
        const maxBoundary = Math.max(12, circleRadius - nodeRadius - 8);
        const orbitR = maxBoundary * n.orbitFactor;

        const angle = n.baseAngle + (reduceMotion ? 0 : time * n.speed);
        const targetX = cx + Math.cos(angle) * orbitR;
        const targetY = cy + Math.sin(angle) * orbitR;

        const dx = mouseX - targetX;
        const dy = mouseY - targetY;
        const dist = Math.hypot(dx, dy);
        let pullX = 0;
        let pullY = 0;
        if (dist < 120 && dist > 1) {
          const strength = (1 - dist / 120) * 10;
          pullX = (dx / dist) * strength;
          pullY = (dy / dist) * strength;
        }

        let nextX = n.x === 0 ? targetX : n.x + (targetX + pullX - n.x) * 0.14;
        let nextY = n.y === 0 ? targetY : n.y + (targetY + pullY - n.y) * 0.14;

        // Strictly constrain node center within maxBoundary of cluster center
        const fromCenterX = nextX - cx;
        const fromCenterY = nextY - cy;
        const centerDist = Math.hypot(fromCenterX, fromCenterY);
        if (centerDist > maxBoundary) {
          nextX = cx + (fromCenterX / centerDist) * maxBoundary;
          nextY = cy + (fromCenterY / centerDist) * maxBoundary;
        }

        n.x = nextX;
        n.y = nextY;

        const isHov = currentHovered?.name === n.skill.name;

        ctx.beginPath();
        ctx.arc(n.x, n.y, nodeRadius, 0, Math.PI * 2);
        ctx.fillStyle = isHov ? accent : textCol;
        ctx.fill();

        if (isHov) {
          ctx.strokeStyle = accent;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(n.x, n.y, 12, 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.fillStyle = isHov ? accent : textCol;
        ctx.font = isHov
          ? 'bold 10px "JetBrains Mono", monospace'
          : '9px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(n.skill.name, n.x, n.y - 9);
      });
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      setCursorOverride(null);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('mousemove', onMouseMove);
      canvas.removeEventListener('mouseleave', onMouseLeave);
      canvas.removeEventListener('click', onClick);
    };
  }, [
    reduceMotion,
    enabledCategories,
    theme,
    onSelectSkillFilter,
    setCursorOverride,
    tappedSkill,
  ]);

  return (
    <section
      id="skills"
      aria-label="Skills"
      className="relative py-24 md:py-32 px-5 md:px-10 lg:px-16 border-b border-[var(--border)] bg-[var(--surface)]/30"
    >
      <div className="max-w-[1440px] mx-auto space-y-8">
        <div className="space-y-3">
          <div className="font-mono text-xs tracking-[0.14em] text-[var(--accent)]">
            06 / SKILL CONSTELLATION
          </div>
          <h2 className="text-3xl md:text-5xl font-semibold tracking-tight">
            Stack, Systems &amp; Tooling
          </h2>
          <p className="text-sm text-[var(--text-muted)]">
            Hover a node to inspect usage across projects. Click any skill to filter Projects.
          </p>
        </div>

        {/* Category Legend */}
        <div className="flex flex-wrap gap-2">
          {SKILL_CATEGORIES.map((cat) => {
            const on = enabledCategories[cat];
            return (
              <button
                key={cat}
                type="button"
                onClick={() => toggleCategory(cat)}
                aria-pressed={on}
                className={`min-h-[40px] px-3 py-1.5 border font-mono text-xs transition-colors ${
                  on
                    ? 'border-[var(--accent)] bg-[var(--accent)]/12 text-[var(--text)]'
                    : 'border-[var(--border)] text-[var(--text-muted)] opacity-55'
                }`}
              >
                {on ? '● ' : '○ '}
                {cat}
              </button>
            );
          })}
        </div>

        {/* Constellation Canvas */}
        <div className="relative border border-[var(--border-strong)] bg-[var(--bg)] h-[520px] md:h-[560px] overflow-hidden">
          <canvas ref={canvasRef} className="w-full h-full block" />

          {/* Live Hover / Tap Tooltip */}
          {hoveredSkill && (
            <div className="absolute bottom-4 left-4 right-4 md:right-auto md:w-96 border border-[var(--accent)] bg-[var(--surface-elevated)]/95 p-4 pointer-events-none shadow-xl">
              <div className="flex items-center justify-between font-mono text-xs text-[var(--accent)] mb-1">
                <span>{hoveredSkill.name}</span>
                <span>{hoveredSkill.category}</span>
              </div>
              <p className="text-xs text-[var(--text)] mb-2">{hoveredSkill.description}</p>
              <div className="font-mono text-[10px] text-[var(--text-muted)]">
                USED IN:{' '}
                {activeProjectsForHover.length > 0
                  ? activeProjectsForHover.map((p) => p.title).join(', ')
                  : 'Core engineering stack'}
              </div>
            </div>
          )}
        </div>

        {/* Screen-reader accessible summary */}
        <div className="sr-only">
          <h3>Skills by category</h3>
          <ul>
            {SKILL_CATEGORIES.map((cat) => (
              <li key={cat}>
                {cat}:{' '}
                {SKILLS.filter((s) => s.category === cat)
                  .map((s) => s.name)
                  .join(', ')}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};
