import { ArrowRight, Shield } from 'lucide-react';
import Button from '../../ui/Button.jsx';
import HeroDashboardPreview from './HeroDashboardPreview.jsx';

export default function HeroSection() {
  return (
    <section
      id="home"
      className="border-b border-[#E5E5E5] bg-[#FFFFFF]"
      aria-labelledby="hero-heading"
    >
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:items-center lg:gap-12 lg:px-8 lg:py-20">
        <div className="lg:col-span-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E5E5E5] bg-[#F5F5F5] px-3 py-1">
            <Shield className="h-3.5 w-3.5 text-[#000000]" strokeWidth={2} />
            <span className="font-mono text-xs font-medium text-neutral-700">
              AI-Powered Job Security Platform
            </span>
          </div>

          <h1
            id="hero-heading"
            className="mt-5 text-4xl font-semibold tracking-tight text-[#000000] sm:text-[2.75rem] lg:text-[3.15rem] lg:leading-[1.08]"
          >
            Protect Your Career. Verify Every Opportunity.
          </h1>

          <p className="mt-5 text-base leading-relaxed text-neutral-600">
            JobShield AI helps you identify suspicious job postings, analyze resume alignment, and
            verify offer letters before you commit—while keeping every application organized in one
            clean workspace.
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button variant="primary" size="lg" to="/register">
              Get Started
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button variant="secondary" size="lg" href="#features">
              Explore Features
            </Button>
          </div>
        </div>

        <div className="lg:col-span-7">
          <HeroDashboardPreview />
        </div>
      </div>
    </section>
  );
}
