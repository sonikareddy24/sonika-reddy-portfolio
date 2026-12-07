export const PROFILE = {
  name: 'Vaka Sonika Reddy',
  displayName: 'SONIKA REDDY',
  title: 'Software Engineer | AI/ML | Full-Stack | Systems Engineering',
  location: 'India',
  email: 'sonikareddyv@gmail.com',
  linkedin: 'https://linkedin.com/in/vakasonikareddy',
  github: 'https://github.com/sonikareddy24',
  education: {
    degree: 'B.Tech in Computer Science & Engineering',
    institution: 'Amrita Vishwa Vidyapeetham, Amaravati',
    period: '2023–2027',
  },
  positioning:
    'A computer science undergraduate working across AI/ML, full-stack engineering, distributed systems, compiler optimization, cybersecurity, research and product development.',
  hero: {
    greeting: "HELLO, I'M",
    headline: 'I build intelligent systems, interactive experiences and things that matter.',
    description:
      'Software engineer exploring the intersection of artificial intelligence, full-stack engineering, systems research and creative technology.',
    statusText: 'OPEN TO OPPORTUNITIES',
    statusIsPlaceholder: true,
  },
  philosophies: [
    {
      id: 'ai-proposes',
      quote: 'AI proposes. Deterministic code decides.',
      summary:
        'Probabilistic models excel at extracting structure from unstructured inputs, but business rules, verification gates, and auditability must be enforced by deterministic code.',
    },
    {
      id: 'never-self-verify',
      quote: 'An AI model must never be trusted to verify its own output.',
      summary:
        'Verification requires an independent, deterministic validator—checking schemas, cross-document invariants, and cryptographic hashes rather than asking an LLM if it was right.',
    },
  ],
  aboutStatement:
    'I enjoy building systems that solve real problems — from intelligent document verification and compiler optimization to distributed applications and AI-powered products.',
  closingStatement: 'Curiosity builds ideas. Engineering makes them real.',
} as const;
