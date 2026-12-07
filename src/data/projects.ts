export type ProjectCategory =
  | 'AI/ML'
  | 'Full-Stack'
  | 'Systems'
  | 'Security'
  | 'Research'
  | 'Product Engineering';

export interface ProjectMetric {
  label: string;
  value: string;
  numericValue?: number;
  suffix?: string;
  qualifier?: string;
}

export interface ArchitectureStep {
  id: string;
  label: string;
  detail: string;
}

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  category: ProjectCategory[];
  stack: string[];
  repoUrl?: string;
  isAdditional?: boolean;
  thumbnailType:
    | 'veridocs'
    | 'nsir'
    | '5g'
    | 'notifyhub'
    | 'password'
    | 'bridges'
    | 'nextwave'
    | 'raktasetu'
    | 'nft'
    | 'indihoney'
    | 'deepfake';
  problem: string;
  approach: string;
  metrics: ProjectMetric[];
  highlights: string[];
  architecture: ArchitectureStep[];
}

export const PROJECT_CATEGORIES: ('All' | ProjectCategory)[] = [
  'All',
  'AI/ML',
  'Full-Stack',
  'Systems',
  'Security',
  'Research',
  'Product Engineering',
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'veridocs',
    index: '01',
    title: 'VeriDocs AI',
    subtitle: 'Zero-Trust Financial Document Verification (Built for HyperVerge)',
    category: ['AI/ML', 'Full-Stack', 'Security'],
    stack: ['FastAPI', 'Python', 'React', 'TypeScript', 'RapidOCR', 'Qwen2-VL', 'OCR', 'Pytest'],
    repoUrl: 'https://github.com/sonikareddy24/VeriDoc',
    thumbnailType: 'veridocs',
    problem:
      'Financial document verification pipelines often trust LLM/VLM outputs directly, leaving them vulnerable to extraction hallucinations, prompt injection, and missing auditability.',
    approach:
      'Enforces a strict separation: RapidOCR and Qwen2-VL propose extracted fields with bounding-box coordinates, while a deterministic verification engine decides pass/fail and cross-document consistency.',
    metrics: [
      { label: 'Automated Tests', value: '30', numericValue: 30 },
      { label: 'Confidence Benchmarks', value: 'Bootstrap 95% CI' },
      { label: 'Auditability', value: 'SHA-256 Trail' },
    ],
    highlights: [
      'Built for HyperVerge with financial document extraction and verification.',
      'Deterministic verification engine: extraction proposes, deterministic code decides.',
      'Cross-document consistency checking and prompt-injection defense.',
      'SHA-256 audit trails and bounding-box evidence.',
      '30 automated tests and Bootstrap 95% confidence interval benchmarks.',
    ],
    architecture: [
      { id: 'upload', label: 'Upload', detail: 'Ingest financial document & compute hash' },
      { id: 'ocr', label: 'OCR (RapidOCR)', detail: 'Extract text tokens & bounding boxes' },
      { id: 'vlm', label: 'Qwen2-VL (Proposes)', detail: 'Propose structured fields + prompt-injection guard' },
      { id: 'engine', label: 'Deterministic Engine (Decides)', detail: 'Rule & invariant verification' },
      { id: 'crossdoc', label: 'Cross-Doc Consistency', detail: 'Check multi-document invariants' },
      { id: 'audit', label: 'SHA-256 Audit Trail', detail: 'Immutable evidence + bounding boxes' },
    ],
  },
  {
    id: 'ns-ir',
    index: '02',
    title: 'NS-IR Compiler',
    subtitle: 'Neural-Symbolic Intermediate Representation Compiler Optimization',
    category: ['Systems', 'AI/ML', 'Research'],
    stack: ['Python', 'C++', 'TIRAMISU', 'GNNs', 'Transformers', 'LLVM'],
    repoUrl: 'https://github.com/sonikareddy24/Neural-Symbolic-Intermediate-representation',
    thumbnailType: 'nsir',
    problem:
      'Selecting optimal loop schedules in polyhedral compilers is combinatorially expensive, and purely heuristic cost models miss hardware-specific performance wins.',
    approach:
      'Combines a neural-symbolic intermediate representation with GNN and Transformer cost models over TIRAMISU and LLVM to guide schedule search.',
    metrics: [
      { label: 'Computational Kernels', value: '10,000+', numericValue: 10000, suffix: '+' },
      { label: 'Test MAPE', value: '2.28%', numericValue: 2.28, suffix: '%' },
      { label: 'Win Rate vs Production', value: '62.4%', numericValue: 62.4, suffix: '%' },
      { label: 'Geomean Speedup vs LLVM -O3', value: '1.14×', numericValue: 1.14, suffix: '×' },
    ],
    highlights: [
      'Evaluated across 10,000+ computational kernels.',
      '2.28% test MAPE on learned cost prediction.',
      '62.4% win rate against production compilers.',
      '1.14× geometric mean speedup over LLVM -O3.',
    ],
    architecture: [
      { id: 'kernel', label: 'Kernel', detail: 'Input tensor / loop nest kernel' },
      { id: 'ir', label: 'NS-IR Representation', detail: 'TIRAMISU symbolic polyhedral graph' },
      { id: 'cost', label: 'GNN / Transformer Cost Model', detail: 'Predicts schedule latency (2.28% MAPE)' },
      { id: 'search', label: 'Schedule Search', detail: 'Explores transformations guided by cost model' },
      { id: 'llvm', label: 'Comparison against LLVM -O3', detail: '1.14× geomean speedup over LLVM -O3' },
    ],
  },
  {
    id: '5g-energy',
    index: '03',
    title: '5G Energy Consumption Prediction',
    subtitle: 'Base-Station Load & Energy Forecasting Pipeline',
    category: ['AI/ML', 'Systems'],
    stack: ['Python', 'XGBoost', 'Scikit-learn', 'Streamlit', 'Pytest'],
    repoUrl: 'https://github.com/sonikareddy24/5g-energy-consumption-prediction',
    thumbnailType: '5g',
    problem:
      '5G base stations consume significant power during low-traffic windows when static provisioning keeps radios active.',
    approach:
      'Trained an XGBoost forecasting pipeline on 43,800 hourly records with automated Pytest validation and an interactive Streamlit dashboard.',
    metrics: [
      { label: 'Hourly Records', value: '43,800', numericValue: 43800 },
      { label: 'R² Score', value: '0.956', numericValue: 0.956 },
      { label: 'RMSE Reduction', value: '57% lower', numericValue: 57, suffix: '%', qualifier: 'than baseline' },
      { label: 'Energy Savings', value: '18–25%', qualifier: 'simulated' },
      { label: 'Automated Tests', value: '24', numericValue: 24 },
    ],
    highlights: [
      '43,800 hourly records modeled with XGBoost & Scikit-learn.',
      'R² = 0.956 and 57% lower RMSE than baseline.',
      '18–25% simulated energy savings.',
      '24 automated Pytest checks and Streamlit dashboard.',
    ],
    architecture: [
      { id: 'records', label: '43,800 Hourly Records', detail: 'Traffic & base-station telemetry' },
      { id: 'features', label: 'Feature Pipeline', detail: 'Scikit-learn preprocessing & lag features' },
      { id: 'xgb', label: 'XGBoost Model', detail: 'R² = 0.956, 57% lower RMSE vs baseline' },
      { id: 'sim', label: 'Sleep Policy Simulation', detail: '18–25% simulated energy savings' },
      { id: 'ui', label: 'Streamlit + Pytest', detail: 'Interactive dashboard & 24 automated tests' },
    ],
  },
  {
    id: 'notifyhub',
    index: '04',
    title: 'NotifyHub',
    subtitle: 'Real-Time Campus Notification Platform',
    category: ['Full-Stack', 'Systems', 'Product Engineering'],
    stack: ['Next.js', 'Node.js', 'TypeScript', 'PostgreSQL', 'Redis', 'BullMQ', 'WebSockets', 'REST APIs'],
    repoUrl: 'https://github.com/sonikareddy24/NotifyHub',
    thumbnailType: 'notifyhub',
    problem:
      'Campus announcements and urgent alerts suffer from delivery bottlenecks and flat chronological feeds that bury high-priority messages during traffic spikes.',
    approach:
      'Built an event-driven architecture backed by BullMQ + Redis queues, an O(log K) min-heap priority inbox, and sub-100ms WebSocket delivery.',
    metrics: [
      { label: 'Inbox Priority Structure', value: 'O(log K) min-heap' },
      { label: 'WebSocket Delivery', value: '<100ms', qualifier: 'sub-100ms' },
      { label: 'Peak Burst Drops', value: '0', numericValue: 0, qualifier: 'in simulated peak bursts' },
    ],
    highlights: [
      'Event-driven architecture with asynchronous BullMQ processing.',
      'O(log K) min-heap priority inbox.',
      'Sub-100ms WebSocket delivery.',
      'Zero dropped notifications in simulated peak bursts.',
    ],
    architecture: [
      { id: 'event', label: 'Event', detail: 'Campus alert or notification trigger' },
      { id: 'bullmq', label: 'BullMQ', detail: 'Asynchronous job queuing' },
      { id: 'redis', label: 'Redis', detail: 'Queue broker & state store' },
      { id: 'heap', label: 'Min-Heap O(log K)', detail: 'Priority inbox ordering' },
      { id: 'ws', label: 'WebSocket', detail: 'Sub-100ms push transport' },
      { id: 'client', label: 'Client', detail: 'Next.js real-time inbox' },
    ],
  },
  {
    id: 'password-benchmark',
    index: '05',
    title: 'Password Security Benchmark',
    subtitle: 'Cost-Normalized Password Hashing Security Analysis',
    category: ['Security', 'Systems', 'Research'],
    stack: ['Python', 'Argon2', 'scrypt', 'bcrypt', 'PBKDF2'],
    repoUrl: 'https://github.com/sonikareddy24/password-hashing-security-analysis',
    thumbnailType: 'password',
    problem:
      'Comparing password hashing algorithms without normalizing defender runtime leads to misleading security claims.',
    approach:
      'Normalized all four algorithms (Argon2id, scrypt, bcrypt, PBKDF2) to an approximately 100ms defender budget with 128-bit salts and modeled GPU/ASIC cracking cost.',
    metrics: [
      { label: 'Defender Budget', value: '~100ms', qualifier: 'normalized' },
      { label: 'Salt Entropy', value: '128-bit' },
      { label: 'Attacker Cost Ratio', value: '>100×', qualifier: 'Argon2id vs PBKDF2 in tested benchmark' },
    ],
    highlights: [
      'Normalized defender budget of approximately 100ms.',
      'GPU/ASIC attack resistance analysis and 128-bit salt analysis.',
      'Over 100× higher attacker cost for Argon2id versus PBKDF2 in the tested benchmark.',
    ],
    architecture: [
      { id: 'budget', label: '~100ms Defender Budget', detail: 'Calibrate parameters per algorithm' },
      { id: 'salt', label: '128-bit Salt', detail: 'Prevent precomputation & rainbow tables' },
      { id: 'bench', label: 'Hash Execution', detail: 'Argon2id, scrypt, bcrypt, PBKDF2' },
      { id: 'model', label: 'GPU/ASIC Cost Model', detail: '>100× higher attacker cost for Argon2id vs PBKDF2' },
    ],
  },
  {
    id: 'bridges',
    index: '06',
    title: 'Bridges',
    subtitle: 'Private AI Wellness Companion',
    category: ['Full-Stack', 'AI/ML', 'Product Engineering'],
    stack: ['Flask', 'Gemini 1.5 Flash', 'JavaScript', 'HTML', 'CSS'],
    repoUrl: 'https://github.com/sonikareddy24/mental_health',
    thumbnailType: 'bridges',
    problem:
      'Mental wellness tools often store sensitive user conversations on remote servers, creating privacy barriers that discourage honest reflection.',
    approach:
      'Designed a privacy-first architecture with zero backend conversation persistence, five calibrated AI personas via Gemini 1.5 Flash, interactive box breathing, and an anonymous community support wall.',
    metrics: [
      { label: 'Backend Persistence', value: 'Zero', qualifier: 'conversations not stored' },
      { label: 'AI Personas', value: '5', numericValue: 5, qualifier: 'calibrated' },
    ],
    highlights: [
      'Five calibrated AI personas powered by Gemini 1.5 Flash.',
      'Privacy-first architecture with zero backend conversation persistence.',
      'Interactive box breathing exercise and anonymous community support wall.',
    ],
    architecture: [
      { id: 'client', label: 'Client Session', detail: 'Ephemeral browser state + box breathing' },
      { id: 'flask', label: 'Stateless Flask Proxy', detail: 'Zero backend conversation persistence' },
      { id: 'gemini', label: 'Gemini 1.5 Flash', detail: 'Five calibrated wellness personas' },
      { id: 'wall', label: 'Anonymous Wall', detail: 'Community support messages' },
    ],
  },
  {
    id: 'nextwave',
    index: '07',
    title: 'NextWave Challenge',
    subtitle: 'Viral Registration & Growth Analytics Platform',
    category: ['Product Engineering', 'Full-Stack'],
    stack: ['JavaScript', 'HTML', 'CSS', 'Web Storage API'],
    repoUrl: 'https://github.com/sonikareddy24/Nextwave-Challenge',
    thumbnailType: 'nextwave',
    problem:
      'Running a high-velocity campus growth campaign on a minimal ₹2,000 budget requires zero-friction viral loops without heavy backend infrastructure.',
    approach:
      'Built a zero-dependency SPA using the Web Storage API with unique referral codes, WhatsApp sharing, a live leaderboard, and admin analytics.',
    metrics: [
      { label: 'Signup Target', value: '500+', numericValue: 500, suffix: '+', qualifier: 'students' },
      { label: 'Campaign Budget', value: '₹2,000' },
      { label: 'Timeframe', value: '7 days' },
    ],
    highlights: [
      'Zero-dependency SPA using HTML, CSS, JavaScript, and Web Storage API.',
      'Unique referral codes, WhatsApp sharing, live leaderboard, and admin analytics.',
      'Built for a 500+ student signup target with ₹2,000 budget over seven days.',
    ],
    architecture: [
      { id: 'signup', label: 'Student Signup', detail: 'Zero-dependency SPA' },
      { id: 'code', label: 'Referral Code', detail: 'Unique tracking token generated' },
      { id: 'share', label: 'WhatsApp Share', detail: 'One-tap viral distribution' },
      { id: 'board', label: 'Leaderboard & Admin', detail: 'Live rankings via Web Storage API' },
    ],
  },
  // Four additional projects (no repoUrl supplied — must render "Repository: not yet linked")
  {
    id: 'raktasetu-noor',
    index: '08',
    title: 'RaktaSetu NOOR',
    subtitle: 'Blood-Bank Inventory, Forecasting & Optimization',
    category: ['AI/ML', 'Systems', 'Product Engineering'],
    stack: ['Python', 'PyTorch', 'Scikit-learn'],
    isAdditional: true,
    thumbnailType: 'raktasetu',
    problem:
      'Blood banks face simultaneous risks of critical shortages and perishable unit wastage when inventory allocation is reactive.',
    approach:
      'Combines blood-bank inventory tracking with demand forecasting and allocation optimization.',
    metrics: [{ label: 'Repository', value: 'Not yet linked' }],
    highlights: [
      'Blood-bank inventory management, forecasting, and optimization.',
      'Additional portfolio project — repository link pending.',
    ],
    architecture: [
      { id: 'inv', label: 'Inventory State', detail: 'Blood-group stock tracking' },
      { id: 'forecast', label: 'Demand Forecasting', detail: 'Time-series demand estimation' },
      { id: 'opt', label: 'Allocation Optimization', detail: 'Minimize shortages & wastage' },
    ],
  },
  {
    id: 'nft-trust-score',
    index: '09',
    title: 'NFT Smart Contract Trust Score',
    subtitle: 'Smart Contract Trust Score & Fraud Detection Platform',
    category: ['Security', 'AI/ML'],
    stack: ['Python', 'React', 'TypeScript'],
    isAdditional: true,
    thumbnailType: 'nft',
    problem:
      'Collectors and marketplaces struggle to evaluate smart-contract risk and fraud patterns prior to interacting with NFT contracts.',
    approach:
      'Scores NFT smart contracts for trustworthiness and surfaces fraud detection signals.',
    metrics: [{ label: 'Repository', value: 'Not yet linked' }],
    highlights: [
      'NFT smart contract trust scoring and fraud detection platform.',
      'Additional portfolio project — repository link pending.',
    ],
    architecture: [
      { id: 'contract', label: 'Smart Contract Input', detail: 'Contract metadata & patterns' },
      { id: 'fraud', label: 'Fraud Detection', detail: 'Risk signal analysis' },
      { id: 'score', label: 'Trust Score', detail: 'Interpretable risk output' },
    ],
  },
  {
    id: 'indihoney',
    index: '10',
    title: 'IndiHoney',
    subtitle: 'Honey Encryption for Indian Identifiers',
    category: ['Security', 'Systems'],
    stack: ['Python', 'C++'],
    isAdditional: true,
    thumbnailType: 'indihoney',
    problem:
      'Standard encryption fails to protect structured identifiers against brute-force guessing when an attacker can distinguish valid plaintexts from random noise.',
    approach:
      'Applies honey encryption tailored to Indian identifier formats so wrong-key decryptions yield plausible decoy identifiers.',
    metrics: [{ label: 'Repository', value: 'Not yet linked' }],
    highlights: [
      'Honey encryption scheme designed for Indian identifiers.',
      'Additional portfolio project — repository link pending.',
    ],
    architecture: [
      { id: 'id', label: 'Indian Identifier', detail: 'Structured format encoding' },
      { id: 'dte', label: 'Distribution-Transforming Encoder', detail: 'Uniform seed mapping' },
      { id: 'decoy', label: 'Plausible Decoys', detail: 'Wrong keys yield valid-looking identifiers' },
    ],
  },
  {
    id: 'deepfake-voice-system',
    index: '11',
    title: 'DeepFake Voice Detection System',
    subtitle: 'End-to-End Synthetic Speech Detection System',
    category: ['AI/ML', 'Security', 'Research'],
    stack: ['Python', 'PyTorch', 'Transformers'],
    isAdditional: true,
    thumbnailType: 'deepfake',
    problem:
      'Voice cloning and synthetic speech attacks undermine speaker verification and audio authenticity.',
    approach:
      'Builds an end-to-end deepfake voice detection system informed by self-supervised speech representation research.',
    metrics: [{ label: 'Repository', value: 'Not yet linked' }],
    highlights: [
      'DeepFake voice detection system.',
      'Related to zero-shot WavLM research (ASVspoof 2019 LA 1.03% EER, 2021 LA 6.40% EER).',
    ],
    architecture: [
      { id: 'audio', label: 'Audio Input', detail: 'Raw speech waveform' },
      { id: 'ssl', label: 'Speech Representations', detail: 'Self-supervised acoustic features' },
      { id: 'clf', label: 'Spoof Classifier', detail: 'Bonafide vs synthetic decision' },
    ],
  },
];
