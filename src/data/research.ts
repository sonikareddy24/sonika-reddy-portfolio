export interface ResearchPaper {
  id: string;
  figLabel: string;
  title: string;
  venueOrMethod: string;
  metrics: { label: string; value: string }[];
  abstractPreview: string;
  highlights: string[];
  publicationUrl?: string;
  visualType: 'waveform' | 'mri' | 'unet';
}

export const RESEARCH_PAPERS: ResearchPaper[] = [
  {
    id: 'deepfake-voice',
    figLabel: 'FIG. 01',
    title: 'Zero-Shot Deepfake Voice Detection via Frozen Self-Supervised Representations',
    venueOrMethod: 'WavLM Frozen Representations',
    metrics: [
      { label: 'ASVspoof 2019 LA', value: '1.03% EER' },
      { label: 'ASVspoof 2021 LA', value: '6.40% EER' },
    ],
    abstractPreview:
      'Evaluates frozen self-supervised speech representations from WavLM for zero-shot synthetic speech and deepfake voice detection across ASVspoof 2019 LA and ASVspoof 2021 LA benchmarks without fine-tuning the backbone.',
    highlights: [
      'Uses frozen WavLM self-supervised representations.',
      'Zero-shot evaluation across ASVspoof 2019 LA (1.03% EER) and ASVspoof 2021 LA (6.40% EER).',
    ],
    visualType: 'waveform',
  },
  {
    id: 'alzheimers-densenet',
    figLabel: 'FIG. 02',
    title: "DenseNet121 for Multi-Class Alzheimer's Classification",
    venueOrMethod: 'MRI Dual-Phase Transfer Learning',
    metrics: [
      { label: 'Reported Accuracy', value: '99.09%' },
      { label: 'Modality', value: 'MRI Multi-Class' },
    ],
    abstractPreview:
      "Applies DenseNet121 with dual-phase transfer learning to multi-class Alzheimer's disease classification from brain MRI scans, achieving 99.09% reported accuracy.",
    highlights: [
      'Multi-class MRI classification pipeline.',
      'Dual-phase transfer learning strategy on DenseNet121.',
      '99.09% reported classification accuracy.',
    ],
    visualType: 'mri',
  },
  {
    id: 'ghost-cbam-unet',
    figLabel: 'FIG. 03',
    title: 'Ghost-CBAM U-Net++: Lightweight Multi-Scale Framework for Polyp Segmentation',
    venueOrMethod: 'Presented at CVR 2026',
    metrics: [
      { label: 'Parameters', value: '2.84M' },
      { label: 'mDice', value: '94–97%' },
      { label: 'Venue', value: 'CVR 2026' },
    ],
    abstractPreview:
      'A lightweight multi-scale segmentation architecture combining Ghost modules, CBAM attention, and U-Net++ nested skip pathways for polyp segmentation with 2.84M parameters and 94–97% mDice, presented at CVR 2026.',
    highlights: [
      '2.84M parameter lightweight footprint.',
      '94–97% mDice score across polyp segmentation.',
      'Presented at CVR 2026.',
    ],
    visualType: 'unet',
  },
];
