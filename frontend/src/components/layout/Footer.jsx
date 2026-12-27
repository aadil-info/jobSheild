import { Link } from 'react-router-dom';
import { NAV_LINKS } from '../../constants/landingData.js';
import Logo from '../ui/Logo.jsx';

export default function Footer() {
  return (
    <footer className="border-t border-[#E5E5E5] bg-[#FFFFFF]">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          <div className="sm:col-span-2 lg:col-span-5">
            <Logo compact />
            <p className="mt-3.5 max-w-sm text-sm leading-relaxed text-neutral-600">
              An AI-powered job security workspace for reviewing suspicious postings, analyzing
              resumes, inspecting offer letters, and tracking applications.
            </p>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#000000]">
              Navigation
            </h3>
            <ul className="mt-4 space-y-2.5">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-sm text-neutral-600 transition-colors hover:text-[#000000]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#000000]">
              Product
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-neutral-600">
              <li>
                <a href="#features" className="transition-colors hover:text-[#000000]">
                  AI Job Scam Detection
                </a>
              </li>
              <li>
                <a href="#features" className="transition-colors hover:text-[#000000]">
                  AI Resume Analyzer
                </a>
              </li>
              <li>
                <a href="#features" className="transition-colors hover:text-[#000000]">
                  Offer Letter Verification
                </a>
              </li>
              <li>
                <a href="#features" className="transition-colors hover:text-[#000000]">
                  Job Application Tracker
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#000000]">
              Account &amp; Legal
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-neutral-600">
              <li>
                <Link to="/login" className="transition-colors hover:text-[#000000]">
                  Login
                </Link>
              </li>
              <li>
                <Link to="/register" className="transition-colors hover:text-[#000000]">
                  Get Started
                </Link>
              </li>
              <li>
                <a href="#privacy-processing" className="transition-colors hover:text-[#000000]">
                  Privacy Notice
                </a>
              </li>
              <li>
                <a href="#ai-limitations" className="transition-colors hover:text-[#000000]">
                  Terms &amp; Disclaimers
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-[#E5E5E5] pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-neutral-500">© 2026 JobShield AI. All rights reserved.</p>
          <p className="text-xs text-neutral-500">
            Risk indicators are informational only. Always verify employers independently.
          </p>
        </div>
      </div>
    </footer>
  );
}
