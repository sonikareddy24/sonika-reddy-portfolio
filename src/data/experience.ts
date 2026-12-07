export interface ExperienceEntry {
  id: string;
  organization: string;
  role: string;
  period?: string;
  summary: string;
  highlights: string[];
  animatedStats?: { label: string; numericValue: number; prefix?: string; suffix?: string }[];
}

export const EXPERIENCE_ENTRIES: ExperienceEntry[] = [
  {
    id: 'ui-trust',
    organization: 'U&I Trust Learning Centers',
    role: 'Leader',
    period: 'Jul 2024–2026',
    summary:
      'Leading volunteer teaching operations, crowdfunding, and volunteer recruitment across two learning centers.',
    highlights: [
      '2 learning centers, 100+ students, 15+ initiatives, and 40+ volunteers.',
      '₹1 lakh crowdfunding raised and 103% recruitment target achieved.',
      'Recipient of the Outstanding Communities of Change Award 2024–25.',
    ],
    animatedStats: [
      { label: 'Centers', numericValue: 2 },
      { label: 'Students', numericValue: 100, suffix: '+' },
      { label: 'Initiatives', numericValue: 15, suffix: '+' },
      { label: 'Volunteers', numericValue: 40, suffix: '+' },
      { label: 'Crowdfunding', numericValue: 1, prefix: '₹', suffix: 'L' },
      { label: 'Recruitment Target', numericValue: 103, suffix: '%' },
    ],
  },
  {
    id: 'amrita-council',
    organization: 'Amrita Student Council',
    role: 'Vice President (Internal)',
    period: 'Aug 2025–Present',
    summary:
      'Serving as Vice President (Internal) coordinating student governance, internal operations, and cross-club initiatives.',
    highlights: ['Internal coordination across student body and campus leadership.'],
  },
  {
    id: 'avinya',
    organization: 'Avinya Literature & Debate Club',
    role: 'President',
    period: 'Jun 2025–Present',
    summary:
      'Leading a 10-member executive team driving public speaking, debates, literary events, and student engagement.',
    highlights: [
      'Leads a 10-member executive team.',
      'Organizes public speaking, debates, literary events, and student engagement.',
    ],
  },
  {
    id: 'nxtwave',
    organization: 'NxtWave',
    role: 'Growth Intern',
    summary:
      'Researching AI tools, exploring emerging AI platforms, and designing beginner-friendly AI tool experiences.',
    highlights: [
      'Researching AI tools and evaluating emerging AI platforms.',
      'Designing beginner-friendly AI tool experiences.',
    ],
  },
];
