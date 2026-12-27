import { ArrowRight, Shield } from 'lucide-react';
import Button from '../../ui/Button.jsx';

export default function HeroSection() {
  return (
    <section
      id="home"
      className="border-b border-[#E5E5E5] bg-[#FFFFFF]"
      aria-labelledby="hero-heading"
    >
      <div className="mx-auto max-w-4xl px-4 py-20 text-center sm:px-6 sm:py-24 lg:px-8 lg:py-32">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#E5E5E5] bg-[#F5F5F5] px-3 py-1">
          <Shield className="h-3.5 w-3.5 text-[#000000]" strokeWidth={2} />
          <span className="font-mono text-xs font-medium text-neutral-700">
            AI-Powered Job Security Platform
          </span>
        </div>

        <h1
          id="hero-heading"
          className="mt-6 text-4xl font-bold tracking-tight text-[#000000] sm:text-5xl lg:text-6xl lg:leading-[1.08]"
        >
          Protect Your Career. Verify Every Opportunity.
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-neutral-600 sm:text-lg">
          JobShield AI helps you identify suspicious job postings, analyze resume alignment, and
          verify offer letters before you commit—while keeping every application organized in one
          clean workspace.
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
          <Button variant="primary" size="lg" to="/register">
            Get Started
            <ArrowRight className="h-4 w-4" />
          </Button>
          <Button variant="secondary" size="lg" href="#features">
            Explore Features
          </Button>
        </div>
      </div>
    </section>
  );
}
