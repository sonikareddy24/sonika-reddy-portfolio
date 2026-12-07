export type SkillCategory =
  | 'Programming'
  | 'AI/ML'
  | 'Frontend'
  | 'Backend'
  | 'Databases'
  | 'Tools';

export interface SkillItem {
  name: string;
  category: SkillCategory;
  description: string;
  filterKey?: string;
}

export const SKILL_CATEGORIES: SkillCategory[] = [
  'Programming',
  'AI/ML',
  'Frontend',
  'Backend',
  'Databases',
  'Tools',
];

export const SKILLS: SkillItem[] = [
  // Programming
  { name: 'Python', category: 'Programming', description: 'AI/ML pipelines, FastAPI/Flask backends, and systems tooling.' },
  { name: 'JavaScript', category: 'Programming', description: 'Interactive browser experiences and zero-dependency SPAs.' },
  { name: 'TypeScript', category: 'Programming', description: 'Type-safe frontend and Node.js backend engineering.' },
  { name: 'Java', category: 'Programming', description: 'Object-oriented programming and foundational systems coursework.' },
  { name: 'C++', category: 'Programming', description: 'High-performance systems and compiler optimization work.' },
  { name: 'C', category: 'Programming', description: 'Low-level systems and memory-aware programming.' },
  { name: 'SQL', category: 'Programming', description: 'Relational schema design and analytical querying.' },

  // AI/ML
  { name: 'PyTorch', category: 'AI/ML', description: 'Deep learning models, GNNs, and vision/audio research.' },
  { name: 'TensorFlow', category: 'AI/ML', description: 'Neural network training and transfer learning workflows.' },
  { name: 'Transformers', category: 'AI/ML', description: 'Sequence modeling for compiler cost models and speech.' },
  { name: 'GNNs', category: 'AI/ML', description: 'Graph neural networks over intermediate representations.' },
  { name: 'Scikit-learn', category: 'AI/ML', description: 'Classical ML baselines, evaluation, and feature pipelines.' },
  { name: 'XGBoost', category: 'AI/ML', description: 'Gradient-boosted trees for tabular forecasting.' },
  { name: 'OCR', category: 'AI/ML', description: 'Document text extraction with bounding-box coordinates.' },
  { name: 'Qwen2-VL', category: 'AI/ML', description: 'Vision-language extraction for financial documents.' },

  // Frontend
  { name: 'React', category: 'Frontend', description: 'Component-driven interactive UIs and state orchestration.' },
  { name: 'Next.js', category: 'Frontend', description: 'Full-stack React applications and real-time dashboards.' },
  { name: 'HTML', category: 'Frontend', description: 'Semantic, accessible document structure.' },
  { name: 'CSS', category: 'Frontend', description: 'Responsive layouts, custom properties, and motion.' },
  { name: 'Tailwind', category: 'Frontend', description: 'Utility-first design system implementation.' },

  // Backend
  { name: 'FastAPI', category: 'Backend', description: 'High-throughput Python APIs with deterministic validation.' },
  { name: 'Node.js', category: 'Backend', description: 'Event-driven backend services and queue workers.' },
  { name: 'Express', category: 'Backend', description: 'REST service routing and middleware composition.' },
  { name: 'Flask', category: 'Backend', description: 'Lightweight Python web backends.' },
  { name: 'REST APIs', category: 'Backend', description: 'Structured HTTP interfaces and contract design.' },
  { name: 'WebSockets', category: 'Backend', description: 'Sub-100ms bi-directional real-time event delivery.' },

  // Databases
  { name: 'PostgreSQL', category: 'Databases', description: 'ACID-compliant relational storage for application state.' },
  { name: 'MySQL', category: 'Databases', description: 'Structured relational data modeling.' },
  { name: 'Redis', category: 'Databases', description: 'In-memory caching, queues, and pub/sub backing.' },

  // Tools
  { name: 'Docker', category: 'Tools', description: 'Reproducible containerized environments.' },
  { name: 'GitHub', category: 'Tools', description: 'Version control, collaboration, and project hosting.' },
  { name: 'Pytest', category: 'Tools', description: 'Automated test suites for deterministic verification.' },
  { name: 'Streamlit', category: 'Tools', description: 'Interactive ML data and forecasting dashboards.' },
  { name: 'AWS', category: 'Tools', description: 'Cloud infrastructure and deployment tooling.' },
];
