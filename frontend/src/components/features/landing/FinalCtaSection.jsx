import { ArrowRight } from 'lucide-react';
import Button from '../../ui/Button.jsx';

export default function FinalCtaSection() {
  return (
    <section className="bg-[#FFFFFF] py-16 sm:py-20" aria-labelledby="cta-heading">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-[#000000] bg-[#000000] px-6 py-12 text-[#FFFFFF] sm:px-12 sm:py-16 lg:flex lg:items-center lg:justify-between lg:gap-12">
          <div className="max-w-xl">
            <p className="font-mono text-xs font-medium uppercase tracking-widest text-neutral-400">
              Get Started
            </p>
            <h2
              id="cta-heading"
              className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl"
            >
              Take control of your next career move.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-neutral-300">
              Start reviewing postings, resumes, and offer letters with a calm, structured workflow
              designed around transparency.
            </p>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row lg:mt-0 lg:shrink-0">
            <Button variant="inverted" size="lg" to="/register">
              Get Started
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button variant="invertedOutline" size="lg" to="/login">
              Login
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
