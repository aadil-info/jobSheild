import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { NAV_LINKS } from '../../constants/landingData.js';
import Button from '../ui/Button.jsx';
import Logo from '../ui/Logo.jsx';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E5E5] bg-[#FFFFFF]">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Logo />

        <nav className="hidden items-center gap-8 md:flex" aria-label="Primary navigation">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-neutral-600 transition-colors hover:text-[#000000]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <Button variant="secondary" size="sm" to="/login">
            Login
          </Button>
          <Button variant="primary" size="sm" to="/register">
            Get Started
          </Button>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#E5E5E5] bg-[#FFFFFF] text-[#000000] transition-colors hover:border-[#000000] md:hidden"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
        >
          {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {menuOpen && (
        <div
          id="mobile-navigation"
          className="border-t border-[#E5E5E5] bg-[#FFFFFF] px-4 py-4 sm:px-6 md:hidden"
        >
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-md px-3 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-[#F5F5F5] hover:text-[#000000]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="mt-4 flex flex-col gap-2 border-t border-[#E5E5E5] pt-4">
            <Button
              variant="secondary"
              to="/login"
              className="w-full"
              onClick={() => setMenuOpen(false)}
            >
              Login
            </Button>
            <Button
              variant="primary"
              to="/register"
              className="w-full"
              onClick={() => setMenuOpen(false)}
            >
              Get Started
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}
