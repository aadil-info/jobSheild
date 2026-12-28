import {
  Bell,
  FileCheck2,
  FileText,
  FolderKanban,
  LayoutDashboard,
  MessageSquare,
  Settings,
  ShieldAlert,
  User,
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
    to: '/job-detector',
    icon: ShieldAlert,
    title: 'Job Scam Detector',
  },
  {
    label: 'Resume Analyzer',
    to: '/resume-analyzer',
    icon: FileText,
    title: 'Resume Analyzer',
  },
  {
    label: 'Offer Letter Verification',
    to: '/offer-letter',
    icon: FileCheck2,
    title: 'Offer Letter Verification',
  },
  {
    label: 'Application Tracker',
    to: '/applications',
    icon: FolderKanban,
    title: 'Application Tracker',
  },
  {
    label: 'Career Assistant',
    to: '/career-assistant',
    icon: MessageSquare,
    title: 'AI Career Assistant',
  },
  {
    label: 'Notifications',
    to: '/notifications',
    icon: Bell,
    title: 'Notifications',
  },
  {
    label: 'Profile',
    to: '/profile',
    icon: User,
    title: 'User Profile',
  },
  {
    label: 'Settings',
    to: '/settings',
    icon: Settings,
    title: 'Account Settings',
  },
];

export const QUICK_ACTIONS = [
  {
    label: 'Scan a Job',
    description: 'Check a posting or recruiter email for warning signals.',
    to: '/job-detector',
    icon: ShieldAlert,
  },
  {
    label: 'Analyze Resume',
    description: 'Review clarity, keywords, and target-role alignment.',
    to: '/resume-analyzer',
    icon: FileText,
  },
  {
    label: 'Verify Offer Letter',
    description: 'Inspect clauses, compensation details, and deadlines.',
    to: '/offer-letter',
    icon: FileCheck2,
  },
  {
    label: 'Track Application',
    description: 'Log roles, interview stages, and follow-up notes.',
    to: '/applications',
    icon: FolderKanban,
  },
];
