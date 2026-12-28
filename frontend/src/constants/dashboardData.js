import {
  Bell,
  FileCheck2,
  FileText,
  FolderKanban,
  LayoutDashboard,
  MessageSquare,
  Settings,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';

export const DASHBOARD_NAV_ITEMS = [
  {
    label: 'Overview',
    to: '/dashboard',
    icon: LayoutDashboard,
    end: true,
    title: 'Dashboard Overview',
  },
  {
    label: 'Job Scam Detector',
    to: '/dashboard/job-detector',
    icon: ShieldAlert,
    title: 'Job Scam Detector',
  },
  {
    label: 'Resume Analyzer',
    to: '/dashboard/resume-analyzer',
    icon: FileText,
    title: 'Resume Analyzer',
  },
  {
    label: 'Offer Letter Verification',
    to: '/dashboard/offer-verifier',
    icon: FileCheck2,
    title: 'Offer Letter Verification',
  },
  {
    label: 'Application Tracker',
    to: '/dashboard/applications',
    icon: FolderKanban,
    title: 'Application Tracker',
  },
  {
    label: 'Career Assistant',
    to: '/dashboard/career',
    icon: MessageSquare,
    title: 'AI Career Assistant',
  },
  {
    label: 'Notifications',
    to: '/dashboard/notifications',
    icon: Bell,
    title: 'Notifications',
  },
  {
    label: 'Settings',
    to: '/dashboard/settings',
    icon: Settings,
    title: 'Settings',
  },
];

// Clearly labeled demo/mock data until backend scan & tracker modules are connected.
export const DEMO_OVERVIEW_STATS = [
  {
    id: 'total-scans',
    label: 'Total Job Scans',
    value: '24',
    detail: 'Sample count',
    icon: ShieldCheck,
  },
  {
    id: 'safe-jobs',
    label: 'Safe Jobs',
    value: '16',
    detail: 'Low risk indicators',
    icon: ShieldCheck,
  },
  {
    id: 'risky-jobs',
    label: 'Risky Jobs',
    value: '5',
    detail: 'Flagged for caution',
    icon: ShieldAlert,
  },
  {
    id: 'applications-tracked',
    label: 'Applications Tracked',
    value: '12',
    detail: 'Across 4 stages',
    icon: FolderKanban,
  },
];

export const QUICK_ACTIONS = [
  {
    label: 'Scan a Job',
    description: 'Check a posting or recruiter email for warning signals.',
    to: '/dashboard/job-detector',
    icon: ShieldAlert,
  },
  {
    label: 'Analyze Resume',
    description: 'Review clarity, keywords, and target-role alignment.',
    to: '/dashboard/resume-analyzer',
    icon: FileText,
  },
  {
    label: 'Verify Offer Letter',
    description: 'Inspect clauses, compensation details, and deadlines.',
    to: '/dashboard/offer-verifier',
    icon: FileCheck2,
  },
  {
    label: 'Track Application',
    description: 'Log roles, interview stages, and follow-up notes.',
    to: '/dashboard/applications',
    icon: FolderKanban,
  },
];

export const DEMO_SCAN_ACTIVITY = [
  { day: 'Mon', safe: 2, risky: 1 },
  { day: 'Tue', safe: 3, risky: 0 },
  { day: 'Wed', safe: 1, risky: 2 },
  { day: 'Thu', safe: 4, risky: 1 },
  { day: 'Fri', safe: 2, risky: 0 },
  { day: 'Sat', safe: 2, risky: 1 },
  { day: 'Sun', safe: 2, risky: 0 },
];

export const DEMO_RISK_DISTRIBUTION = [
  { name: 'Safe', value: 16, color: '#000000' },
  { name: 'Needs Review', value: 3, color: '#A3A3A3' },
  { name: 'Risky', value: 5, color: '#E5E5E5' },
];

export const DEMO_RECENT_ACTIVITY = [
  {
    id: 'scan-1',
    role: 'Remote Operations Analyst',
    company: 'Northstar Logistics (Demo)',
    type: 'Job Posting',
    status: 'Completed',
    risk: 'High Risk',
    riskTone: 'solid',
    date: 'Dec 27, 2026',
    actionTo: '/dashboard/job-detector',
  },
  {
    id: 'scan-2',
    role: 'Frontend Developer',
    company: 'Redwood Systems (Demo)',
    type: 'Offer Letter',
    status: 'Completed',
    risk: 'Review',
    riskTone: 'outlined',
    date: 'Dec 26, 2026',
    actionTo: '/dashboard/offer-verifier',
  },
  {
    id: 'scan-3',
    role: 'Software Engineer',
    company: 'Harbor Labs (Demo)',
    type: 'Job Posting',
    status: 'Completed',
    risk: 'Safe',
    riskTone: 'muted',
    date: 'Dec 25, 2026',
    actionTo: '/dashboard/job-detector',
  },
  {
    id: 'scan-4',
    role: 'Product Designer',
    company: 'Fieldwork Studio (Demo)',
    type: 'Resume Check',
    status: 'Completed',
    risk: 'Safe',
    riskTone: 'muted',
    date: 'Dec 24, 2026',
    actionTo: '/dashboard/resume-analyzer',
  },
  {
    id: 'scan-5',
    role: 'Data Entry Coordinator',
    company: 'Apex Global (Demo)',
    type: 'Job Posting',
    status: 'Flagged',
    risk: 'High Risk',
    riskTone: 'solid',
    date: 'Dec 22, 2026',
    actionTo: '/dashboard/job-detector',
  },
];

export const MODULE_PLACEHOLDERS = {
  'job-detector': {
    eyebrow: 'Module Coming Next',
    title: 'Job Scam Detector',
    description:
      'Paste job descriptions, URLs, or recruiter messages here to identify upfront fees, domain mismatches, and suspicious wording once the backend AI module is connected.',
    plannedItems: [
      'Job posting and recruiter email text submission',
      'Structured risk score with plain-language warning indicators',
      'Saved scan history tied to your account',
    ],
  },
  'resume-analyzer': {
    eyebrow: 'Module Coming Next',
    title: 'Resume Analyzer',
    description:
      'Upload your resume alongside a target role to review formatting clarity, keyword coverage, and concrete edits once document parsing and AI analysis are connected.',
    plannedItems: [
      'In-memory PDF and DOCX upload validation',
      'Role-alignment checklist and section feedback',
      'Saved review reports for comparison',
    ],
  },
  'offer-verifier': {
    eyebrow: 'Module Coming Next',
    title: 'Offer Letter Verification',
    description:
      'Upload offer letters to inspect unusual clauses, missing terms, compensation inconsistencies, and urgency pressure before signing.',
    plannedItems: [
      'Clause-by-clause review summary',
      'Identification of missing probation or payment details',
      'Suggested follow-up questions for HR',
    ],
  },
  applications: {
    eyebrow: 'Module Coming Next',
    title: 'Application Tracker',
    description:
      'Manage every job application across Saved, Applied, Interview, Offer, and Rejected stages—linked directly to your scan notes.',
    plannedItems: [
      'Create, update, and filter applications by stage',
      'Track company, role, salary range, and deadlines',
      'Attach verification notes and interview reminders',
    ],
  },
};
