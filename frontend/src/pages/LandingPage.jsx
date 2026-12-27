import {
  ArrowRight,
  Check,
  FileCheck2,
  FileText,
  KanbanSquare,
  Lock,
  SearchCheck,
  ShieldAlert,
  SlidersHorizontal,
} from 'lucide-react';
import Footer from '../components/layout/Footer.jsx';
import Navbar from '../components/layout/Navbar.jsx';

const features = [
  {
    icon: ShieldAlert,
    title: 'Fake Job Detector',
    description:
      'Review job descriptions, recruiter emails, and compensation claims for common scam patterns before you reply.',
    points: [
      'Upfront fee and wire-transfer signal checks',
      'Vague role, domain, and contact mismatch review',
      'Clear red-flag summary with plain-language notes',
    ],
  },
  {
    icon: FileText,
    title: 'Resume Analyzer',
    description:
      'Compare your resume against target roles to spot missing requirements, weak phrasing, and formatting friction.',
    points: [
      'Section-by-section clarity and impact feedback',
      'Role keyword alignment checklist',
      'Actionable edits tailored to the posting',
    ],
  },
  {
    icon: FileCheck2,
    title: 'Offer Letter Verifier',
    description:
      'Inspect offer letters clause by clause to highlight unusual terms, missing details, or urgency pressure.',
    points: [
      'Compensation and joining-date consistency check',
      'Flagging unusual bonds, fees, or vague terms',
      'Structured checklist for follow-up questions',
    ],
  },
  {
    icon: KanbanSquare,
    title: 'Application Tracker',
    description:
      'Keep every application, status update, recruiter note, and verification report organized in one calm workspace.',
    points: [
      'Pipeline stages from Saved through Offer',
      'Linked job-check and offer review notes',
      'Clean list and status filtering',
    ],
  },
];

const steps = [
  {
    number: '01',
    title: 'Submit a job, resume, or offer',
    description:
      'Paste a job posting or upload a document you received from a recruiter or company.',
  },
  {
    number: '02',
    title: 'Review structured risk signals',
    description:
      'Inspect a clean breakdown of what checks out, what needs clarification, and why.',
  },
  {
    number: '03',
    title: 'Decide and track next steps',
    description:
      'Save legitimate opportunities to your tracker and keep notes alongside each stage.',
  },
];

const principles = [
  {
    icon: Lock,
    title: 'In-memory file handling',
    description:
      'Designed to process uploaded resumes and offer letters without cluttering disk storage with sensitive files.',
  },
  {
    icon: SearchCheck,
    title: 'Transparent explanations',
    description:
      'Every warning is paired with concrete reasoning so you can verify details independently instead of guessing.',
  },
  {
    icon: SlidersHorizontal,
    title: 'Built for focused decisions',
    description:
      'No distracting dashboards or loud alerts—just clear typography, structured checklists, and calm status tracking.',
  },
];

const previewRows = [
  {
    label: 'Job Posting Check',
    detail: 'Sender domain, salary realism, and fee signals',
    status: 'Module ready',
  },
  {
    label: 'Resume Alignment',
    detail: 'Structure, keyword match, and section feedback',
    status: 'Module ready',
  },
  {
    label: 'Offer Letter Review',
    detail: 'Clause flags, joining dates, and missing terms',
    status: 'Module ready',
  },
  {
    label: 'Application Pipeline',
    detail: 'Saved, Applied, Interview, Offer, Rejected',
    status: 'Module ready',
  },
];

export default function LandingPage() {
  return (
    <div id="top" className="min-h-screen bg-white text-neutral-950">
      <Navbar />

      <main>
        {/* Hero */}
        <section className="border-b border-neutral-200 bg-white">
          <div className="mx-auto grid max-w-6xl gap-12 px-6 py-20 lg:grid-cols-12 lg:items-center lg:py-28">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-neutral-50 px-3 py-1">
                <span className="h-1.5 w-1.5 rounded-full bg-neutral-950" aria-hidden="true" />
                <span className="font-mono text-xs font-medium text-neutral-700">
                  Job Security Platform
                </span>
              </div>

              <h1 className="mt-6 max-w-2xl text-4xl font-semibold tracking-tight text-neutral-950 sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]">
                Verify every job opportunity before you commit.
              </h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-neutral-600 sm:text-lg">
                JobShield AI helps you screen suspicious job postings, review resume alignment,
                inspect offer letters, and manage every application in one minimal workspace.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <a
                  href="#get-started"
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-neutral-950 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
                >
                  Start verifying
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href="#features"
                  className="inline-flex items-center justify-center rounded-md border border-neutral-300 bg-white px-5 py-3 text-sm font-medium text-neutral-950 transition-colors hover:border-neutral-950"
                >
                  Explore features
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-6">
                <div className="flex items-center justify-between border-b border-neutral-200 pb-4">
                  <div>
                    <p className="text-sm font-semibold text-neutral-950">Verification Workspace</p>
                    <p className="mt-0.5 text-xs text-neutral-500">Interface layout preview</p>
                  </div>
                  <span className="rounded border border-neutral-300 bg-white px-2.5 py-1 font-mono text-[11px] font-medium text-neutral-700">
                    B&amp;W UI
                  </span>
                </div>

                <ul className="mt-4 divide-y divide-neutral-200">
                  {previewRows.map((row) => (
                    <li key={row.label} className="flex items-start justify-between gap-4 py-3.5">
                      <div>
                        <p className="text-sm font-medium text-neutral-950">{row.label}</p>
                        <p className="mt-0.5 text-xs leading-relaxed text-neutral-500">
                          {row.detail}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-md border border-neutral-200 bg-white px-2.5 py-1 font-mono text-[11px] text-neutral-600">
                        {row.status}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 rounded-md border border-neutral-200 bg-white px-4 py-3">
                  <p className="text-xs leading-relaxed text-neutral-600">
                    Authentication, MongoDB persistence, and AI analysis modules are queued for
                    the next implementation phase.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="bg-white py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-6">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-medium uppercase tracking-widest text-neutral-500">
                Core Capabilities
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-neutral-950 sm:text-4xl">
                Four focused tools for a safer job search.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-neutral-600">
                Everything you need to evaluate postings, strengthen applications, and double-check
                offers without switching between spreadsheets and scattered notes.
              </p>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-2">
              {features.map((feature) => {
                const Icon = feature.icon;
                return (
                  <article
                    key={feature.title}
                    className="rounded-xl border border-neutral-200 bg-white p-8 transition-colors hover:border-neutral-400"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-neutral-200 bg-neutral-50 text-neutral-950">
                      <Icon className="h-5 w-5" strokeWidth={1.75} />
                    </div>
                    <h3 className="mt-6 text-lg font-semibold tracking-tight text-neutral-950">
                      {feature.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-neutral-600">
                      {feature.description}
                    </p>
                    <ul className="mt-6 space-y-2.5 border-t border-neutral-100 pt-5">
                      {feature.points.map((point) => (
                        <li key={point} className="flex items-start gap-2.5 text-sm text-neutral-700">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-neutral-950" strokeWidth={2} />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="border-t border-neutral-200 bg-neutral-50 py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-6">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-medium uppercase tracking-widest text-neutral-500">
                Workflow
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-neutral-950 sm:text-4xl">
                Simple from posting to decision.
              </h2>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {steps.map((step) => (
                <div
                  key={step.number}
                  className="rounded-xl border border-neutral-200 bg-white p-7"
                >
                  <span className="font-mono text-xs font-medium text-neutral-500">
                    {step.number}
                  </span>
                  <h3 className="mt-4 text-base font-semibold tracking-tight text-neutral-950">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Privacy & Principles */}
        <section id="privacy" className="border-t border-neutral-200 bg-white py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-6">
            <div className="grid gap-10 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <p className="font-mono text-xs font-medium uppercase tracking-widest text-neutral-500">
                  Design Principles
                </p>
                <h2 className="mt-3 text-3xl font-semibold tracking-tight text-neutral-950">
                  Clarity without noise.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-neutral-600">
                  JobShield AI is structured around privacy-conscious document handling and readable
                  verification notes.
                </p>
              </div>

              <div className="grid gap-6 sm:grid-cols-3 lg:col-span-8">
                {principles.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="rounded-xl border border-neutral-200 bg-neutral-50 p-6"
                    >
                      <Icon className="h-5 w-5 text-neutral-950" strokeWidth={1.75} />
                      <h3 className="mt-4 text-sm font-semibold text-neutral-950">{item.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                        {item.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section id="get-started" className="border-t border-neutral-200 bg-white py-20">
          <div className="mx-auto max-w-6xl px-6">
            <div className="rounded-2xl bg-neutral-950 px-8 py-14 text-white sm:px-12 lg:flex lg:items-center lg:justify-between lg:gap-10">
              <div className="max-w-xl">
                <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                  Ready to build a safer job search workflow?
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-neutral-300 sm:text-base">
                  The frontend foundation and API health layer are active. Connect authentication,
                  database models, and verification workflows next to unlock full scans.
                </p>
              </div>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row lg:mt-0 lg:shrink-0">
                <a
                  href="#features"
                  className="inline-flex items-center justify-center rounded-md bg-white px-5 py-3 text-sm font-medium text-neutral-950 transition-colors hover:bg-neutral-200"
                >
                  Review modules
                </a>
                <a
                  href="#top"
                  className="inline-flex items-center justify-center rounded-md border border-neutral-700 px-5 py-3 text-sm font-medium text-white transition-colors hover:border-white"
                >
                  Back to top
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
