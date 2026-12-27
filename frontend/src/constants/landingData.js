import {
  AlertCircle,
  Clock,
  FileCheck2,
  FileSearch,
  FileText,
  FolderKanban,
  Layers,
  Lock,
  ScanSearch,
  ShieldAlert,
  ShieldCheck,
  Upload,
  UserCheck,
} from 'lucide-react';

export const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'About', href: '#about' },
  { label: 'Security', href: '#security' },
];

export const TRUST_CAPABILITIES = [
  {
    icon: ShieldAlert,
    label: 'Job Posting Risk Review',
  },
  {
    icon: FileText,
    label: 'Structured Resume Feedback',
  },
  {
    icon: FileCheck2,
    label: 'Offer Clause Inspection',
  },
  {
    icon: FolderKanban,
    label: 'Unified Application Tracker',
  },
];

export const DEMO_DASHBOARD_DATA = {
  featuredScan: {
    role: 'Remote Operations Analyst',
    company: 'Northstar Logistics (Sample)',
    riskScore: 78,
    riskLabel: 'High Risk',
    reviewedAt: 'Demo entry',
    signals: [
      'Recruiter email uses a free personal domain',
      'Mentions refundable equipment fee before onboarding',
    ],
  },
  applicationStats: [
    { label: 'Saved', value: '12' },
    { label: 'Applied', value: '05' },
    { label: 'Interviews', value: '02' },
  ],
  recentScans: [
    {
      role: 'Remote Operations Analyst',
      type: 'Job Post',
      score: '78',
      status: 'High Risk',
      tone: 'solid',
    },
    {
      role: 'Frontend Developer',
      type: 'Offer Letter',
      score: '44',
      status: 'Review',
      tone: 'outlined',
    },
    {
      role: 'Product Designer',
      type: 'Resume Check',
      score: '18',
      status: 'Low Risk',
      tone: 'muted',
    },
  ],
};

export const FEATURES = [
  {
    id: 'scam-detection',
    icon: ShieldAlert,
    title: 'AI Job Scam Detection',
    description:
      'Review job postings and recruiter messages for suspicious phrasing, fee requests, and mismatched details before replying.',
    highlights: [
      'Flags upfront payment and gift-card patterns',
      'Checks sender domain and role consistency',
      'Explains risk indicators in plain language',
    ],
  },
  {
    id: 'resume-analyzer',
    icon: FileText,
    title: 'AI Resume Analyzer',
    description:
      'Evaluate resume clarity and target-role alignment so you can strengthen key sections before submitting applications.',
    highlights: [
      'Section-by-section readability review',
      'Role keyword and skill gap checklist',
      'Actionable wording suggestions',
    ],
  },
  {
    id: 'offer-verifier',
    icon: FileCheck2,
    title: 'Offer Letter Verification',
    description:
      'Inspect offer letters clause by clause to highlight unusual conditions, vague terms, or pressure to sign immediately.',
    highlights: [
      'Surfaces ambiguous or unusual clauses',
      'Checks compensation and start-date details',
      'Suggests follow-up questions for HR',
    ],
  },
  {
    id: 'application-tracker',
    icon: FolderKanban,
    title: 'Job Application Tracker',
    description:
      'Replace scattered spreadsheets with a calm workspace that links each application to its stage, notes, and scan history.',
    highlights: [
      'Stages from Saved through Offer',
      'Notes tied to each opportunity',
      'Quick status filtering and overview',
    ],
  },
];

export const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    icon: Upload,
    title: 'Submit a job or document.',
    description:
      'Paste a job posting, recruiter email, or prepare a resume or offer letter you want to inspect.',
  },
  {
    step: '02',
    icon: FileSearch,
    title: 'Review AI analysis and warning indicators.',
    description:
      'Inspect structured observations covering phrasing signals, missing details, and clauses worth clarifying.',
  },
  {
    step: '03',
    icon: ShieldCheck,
    title: 'Make an informed decision and track the opportunity.',
    description:
      'Save legitimate opportunities, record follow-up questions, and keep every application stage organized.',
  },
];

export const WHY_JOBSHIELD = [
  {
    icon: ShieldCheck,
    title: 'Career Protection',
    description:
      'Pause and review warning signs before sharing personal documents, paying unverified fees, or accepting questionable terms.',
  },
  {
    icon: Layers,
    title: 'Centralized Tracking',
    description:
      'Keep job checks, resume reviews, offer notes, and application stages inside one focused black-and-white workspace.',
  },
  {
    icon: Clock,
    title: 'Faster Analysis',
    description:
      'Turn lengthy postings and dense offer letters into concise, structured checklists you can scan in minutes.',
  },
];

export const SECURITY_ITEMS = [
  {
    id: 'document-handling',
    icon: Lock,
    title: 'Secure document handling',
    description:
      'Uploads are designed for in-memory processing with strict file-type and size validation rather than exposing resumes or offer letters in public storage.',
  },
  {
    id: 'privacy-processing',
    icon: ScanSearch,
    title: 'Privacy-conscious processing',
    description:
      'Only the text needed for analysis is reviewed. Your saved scan notes and application records remain tied to your workspace.',
  },
  {
    id: 'ai-limitations',
    icon: AlertCircle,
    title: 'AI analysis is not definitive proof',
    description:
      'Automated warning indicators highlight patterns worth inspecting—not guaranteed verdicts. False positives and missed signals are always possible.',
  },
  {
    id: 'independent-verification',
    icon: UserCheck,
    title: 'Verify companies independently',
    description:
      'Always confirm official career portals, corporate email domains, recruiter identities, and employment terms directly before sharing sensitive details or signing.',
  },
];
