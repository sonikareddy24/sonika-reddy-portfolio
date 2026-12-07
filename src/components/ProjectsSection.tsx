import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ExternalLink, X } from 'lucide-react';
import {
  PROJECTS,
  PROJECT_CATEGORIES,
  ProjectCategory,
  ProjectItem,
} from '../data/projects';
import { useTheme } from '../context/ThemeContext';
import { ProjectThumbnail } from './ProjectThumbnail';

const ProjectModal = React.lazy(() => import('./ProjectModal'));

interface ProjectsSectionProps {
  selectedProjectId: string | null;
  onSelectProject: (id: string | null) => void;
  skillFilter: string | null;
  onClearSkillFilter: () => void;
}

interface ProjectCardProps {
  project: ProjectItem;
  onOpen: (id: string, triggerEl: HTMLElement | null) => void;
  onHoverPreview: (project: ProjectItem | null) => void;
  reduceMotion: boolean;
}

const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  onOpen,
  onHoverPreview,
  reduceMotion,
}) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [hovered, setHovered] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, sx: 50, sy: 50 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduceMotion) return;
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const ry = (x - 0.5) * 14; // max ~7-8 deg
    const rx = (0.5 - y) * 14;
    setTilt({ rx, ry, sx: x * 100, sy: y * 100 });
  };

  const handleMouseLeave = () => {
    setHovered(false);
    setTilt({ rx: 0, ry: 0, sx: 50, sy: 50 });
    onHoverPreview(null);
  };

  return (
    <motion.div
      layout
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      style={{ perspective: 900 }}
    >
      <div
        ref={cardRef}
        role="button"
        tabIndex={0}
        aria-label={`View case study for ${project.title}`}
        data-cursor="project"
        onClick={(e) => onOpen(project.id, e.currentTarget)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpen(project.id, e.currentTarget);
          }
        }}
        onMouseEnter={() => {
          setHovered(true);
          onHoverPreview(project);
        }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: reduceMotion
            ? undefined
            : `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transition: hovered
            ? 'transform 100ms ease-out'
            : 'transform 450ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        className="relative border border-[var(--border-strong)] bg-[var(--surface)] p-5 flex flex-col justify-between gap-4 h-full group overflow-hidden cursor-pointer text-left"
      >
        {/* Cursor-following spotlight & specular glare */}
        {hovered && !reduceMotion && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0"
            style={{
              background: `radial-gradient(280px circle at ${tilt.sx}% ${tilt.sy}%, rgba(var(--accent-rgb), 0.12), transparent 70%)`,
            }}
          />
        )}

        <div className="relative z-10 space-y-4">
          <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-[var(--text-muted)]">
            <span className="text-[var(--accent)]">PROJECT {project.index}</span>
            <span>{project.category.slice(0, 2).join(' · ')}</span>
          </div>

          {/* Thumbnail */}
          <div
            style={{
              transform:
                hovered && !reduceMotion ? 'translate3d(0, -2px, 16px)' : 'translate3d(0,0,0)',
              transition: 'transform 260ms ease-out',
            }}
          >
            <ProjectThumbnail
              type={project.thumbnailType}
              hovered={hovered}
              reduceMotion={reduceMotion}
            />
          </div>

          <div
            style={{
              transform:
                hovered && !reduceMotion ? 'translate3d(0, -3px, 24px)' : 'translate3d(0,0,0)',
              transition: 'transform 260ms ease-out',
            }}
            className="space-y-1.5"
          >
            <h3 className="text-xl font-semibold text-[var(--text)] group-hover:text-[var(--accent)] transition-colors">
              {project.title}
            </h3>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">{project.subtitle}</p>
          </div>
        </div>

        <div className="relative z-10 space-y-4 pt-3 border-t border-[var(--border)]">
          {/* Stack tags */}
          <div className="flex flex-wrap gap-1.5">
            {project.stack.slice(0, 4).map((tech) => (
              <span
                key={tech}
                className="font-mono text-[10px] px-2 py-0.5 border border-[var(--border)] text-[var(--text-muted)]"
              >
                {tech}
              </span>
            ))}
            {project.stack.length > 4 && (
              <span className="font-mono text-[10px] px-1.5 py-0.5 text-[var(--text-muted)]">
                +{project.stack.length - 4}
              </span>
            )}
          </div>

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpen(project.id, e.currentTarget);
              }}
              className="min-h-[44px] px-3.5 py-2 bg-[var(--surface-elevated)] border border-[var(--border-strong)] hover:border-[var(--accent)] font-mono text-[11px] uppercase tracking-wider text-[var(--text)]"
            >
              Case Study →
            </button>

            {project.repoUrl ? (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.title} GitHub repository`}
                onClick={(e) => e.stopPropagation()}
                className="min-h-[44px] min-w-[44px] px-3 border border-[var(--border)] hover:border-[var(--accent)] flex items-center justify-center gap-1.5 font-mono text-[11px] text-[var(--text)]"
              >
                <span>GitHub</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            ) : (
              <span className="font-mono text-[10px] text-[var(--text-muted)]">
                Repository: not yet linked
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export const ProjectsSection: React.FC<ProjectsSectionProps> = ({
  selectedProjectId,
  onSelectProject,
  skillFilter,
  onClearSkillFilter,
}) => {
  const { reduceMotion } = useTheme();
  const [category, setCategory] = useState<'All' | ProjectCategory>('All');
  const [hoveredProject, setHoveredProject] = useState<ProjectItem | null>(null);
  const [previewPos, setPreviewPos] = useState({ x: 0, y: 0 });
  const returnFocusRef = useRef<HTMLElement | null>(null);

  const filtered = useMemo(() => {
    return PROJECTS.filter((p) => {
      const catMatch = category === 'All' || p.category.includes(category);
      const skillMatch =
        !skillFilter ||
        p.stack.some((s) => s.toLowerCase() === skillFilter.toLowerCase()) ||
        (skillFilter === 'OCR' && p.stack.includes('RapidOCR'));
      return catMatch && skillMatch;
    });
  }, [category, skillFilter]);

  const activeProject = useMemo(
    () => PROJECTS.find((p) => p.id === selectedProjectId) ?? null,
    [selectedProjectId]
  );

  // Sync URL hash
  useEffect(() => {
    if (activeProject) {
      window.history.replaceState(null, '', `#project-${activeProject.id}`);
    } else if (window.location.hash.startsWith('#project-')) {
      window.history.replaceState(null, '', '#projects');
    }
  }, [activeProject]);

  const handleOpen = (id: string, triggerEl: HTMLElement | null) => {
    returnFocusRef.current = triggerEl;
    onSelectProject(id);
  };

  const handleClose = () => {
    onSelectProject(null);
    setTimeout(() => returnFocusRef.current?.focus(), 20);
  };

  return (
    <section
      id="projects"
      aria-label="Projects"
      onMouseMove={(e) => {
        if (hoveredProject) {
          setPreviewPos({ x: e.clientX + 22, y: e.clientY + 22 });
        }
      }}
      className="relative py-24 md:py-32 px-5 md:px-10 lg:px-16 border-b border-[var(--border)]"
    >
      <div className="max-w-[1440px] mx-auto space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3">
            <div className="font-mono text-xs tracking-[0.14em] text-[var(--accent)]">
              03 / PROJECTS
            </div>
            <h2 className="text-3xl md:text-5xl font-semibold tracking-tight">
              Engineered Systems &amp; Case Studies
            </h2>
          </div>

          <div className="font-mono text-xs text-[var(--text-muted)]">
            SHOWING <span className="text-[var(--accent)] font-bold">{filtered.length}</span> OF{' '}
            {PROJECTS.length}
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center gap-2">
          {PROJECT_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`min-h-[44px] px-4 py-2 font-mono text-xs uppercase tracking-wider border transition-colors ${
                  active
                    ? 'bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)] font-bold'
                    : 'bg-[var(--surface)] text-[var(--text-muted)] border-[var(--border)] hover:border-[var(--accent)] hover:text-[var(--text)]'
                }`}
              >
                {cat}
              </button>
            );
          })}

          {skillFilter && (
            <button
              type="button"
              onClick={onClearSkillFilter}
              className="min-h-[44px] px-3.5 py-2 border border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--accent)] font-mono text-xs flex items-center gap-1.5"
            >
              <span>SKILL: {skillFilter}</span>
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Grid */}
        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence mode="popLayout">
            {filtered.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onOpen={handleOpen}
                onHoverPreview={setHoveredProject}
                reduceMotion={reduceMotion}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Desktop Floating Hover Preview */}
      {hoveredProject && !activeProject && !reduceMotion && (
        <div
          aria-hidden="true"
          className="hidden lg:block fixed z-40 pointer-events-none w-64 border border-[var(--accent)] bg-[var(--surface-elevated)]/95 p-3 shadow-2xl"
          style={{
            left: Math.min(previewPos.x, window.innerWidth - 280),
            top: Math.min(previewPos.y, window.innerHeight - 140),
          }}
        >
          <div className="font-mono text-[10px] text-[var(--accent)] mb-1">
            {hoveredProject.metrics[0]?.label}: {hoveredProject.metrics[0]?.value}
          </div>
          <div className="text-xs font-medium text-[var(--text)] mb-2">
            {hoveredProject.title}
          </div>
          <div className="flex flex-wrap gap-1">
            {hoveredProject.stack.slice(0, 4).map((s) => (
              <span
                key={s}
                className="font-mono text-[9px] px-1.5 py-0.5 bg-[var(--bg)] border border-[var(--border)] text-[var(--text-muted)]"
              >
                {s}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Lazy-Loaded Case Study Modal */}
      <AnimatePresence>
        {activeProject && (
          <Suspense
            fallback={
              <div className="fixed inset-0 z-[75] bg-black/80 flex items-center justify-center font-mono text-xs text-[var(--accent)]">
                LOADING CASE STUDY…
              </div>
            }
          >
            <ProjectModal project={activeProject} onClose={handleClose} />
          </Suspense>
        )}
      </AnimatePresence>
    </section>
  );
};
