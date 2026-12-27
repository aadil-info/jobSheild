import { Menu, ShieldCheck, X } from 'lucide-react';
import { useState } from 'react';

const navLinks = [
  { label: 'Features', href: '#features' },
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Privacy', href: '#privacy' },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <a href="#top" className="flex items-center gap-2.5 text-neutral-950">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-neutral-950 text-white">
            <ShieldCheck className="h-4 w-4" strokeWidth={2} />
          </span>
          <span className="text-sm font-semibold tracking-tight">JobShield AI</span>
        </a>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Primary">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-neutral-600 transition-colors hover:text-neutral-950"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <a
            href="#get-started"
            className="rounded-md border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-950 transition-colors hover:border-neutral-950"
          >
            Sign in
          </a>
          <a
            href="#get-started"
            className="rounded-md bg-neutral-950 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
          >
            Check a job
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-neutral-200 text-neutral-950 md:hidden"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-neutral-200 bg-white px-6 py-4 md:hidden">
          <nav className="flex flex-col gap-3" aria-label="Mobile">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="py-1.5 text-sm font-medium text-neutral-700 hover:text-neutral-950"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-2.5 border-t border-neutral-200 pt-4">
            <a
              href="#get-started"
              onClick={() => setMenuOpen(false)}
              className="rounded-md border border-neutral-300 bg-white px-4 py-2.5 text-center text-sm font-medium text-neutral-950"
            >
              Sign in
            </a>
            <a
              href="#get-started"
              onClick={() => setMenuOpen(false)}
              className="rounded-md bg-neutral-950 px-4 py-2.5 text-center text-sm font-medium text-white"
            >
              Check a job
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
