import { ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-neutral-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-neutral-950 text-white">
            <ShieldCheck className="h-3.5 w-3.5" strokeWidth={2} />
          </span>
          <div>
            <p className="text-sm font-semibold tracking-tight text-neutral-950">JobShield AI</p>
            <p className="text-xs text-neutral-500">Practical verification for every job search.</p>
          </div>
        </div>

        <nav className="flex flex-wrap items-center gap-6 text-sm text-neutral-600" aria-label="Footer">
          <a href="#features" className="transition-colors hover:text-neutral-950">
            Features
          </a>
          <a href="#how-it-works" className="transition-colors hover:text-neutral-950">
            How it works
          </a>
          <a href="#privacy" className="transition-colors hover:text-neutral-950">
            Privacy
          </a>
        </nav>

        <p className="text-xs text-neutral-500">© 2026 JobShield AI</p>
      </div>
    </footer>
  );
}
