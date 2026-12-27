import { Info } from 'lucide-react';
import { SECURITY_ITEMS } from '../../../constants/landingData.js';

export default function SecuritySection() {
  return (
    <section
      id="security"
      className="border-b border-[#E5E5E5] bg-[#F5F5F5] py-16 sm:py-20"
      aria-labelledby="security-heading"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-medium uppercase tracking-widest text-neutral-500">
            Security &amp; Transparency
          </p>
          <h2
            id="security-heading"
            className="mt-3 text-3xl font-semibold tracking-tight text-[#000000] sm:text-4xl"
          >
            Designed for privacy and honest limitations.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-neutral-600">
            Evaluating career documents requires trust. We explain how files are intended to be
            handled and where human verification remains essential.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {SECURITY_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.id}
                id={item.id}
                className="flex gap-4 rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-6 transition-colors duration-150 hover:border-[#000000]"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#E5E5E5] bg-[#F5F5F5] text-[#000000]">
                  <Icon className="h-4 w-4" strokeWidth={1.75} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#000000]">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-neutral-600">
                    {item.description}
                  </p>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-6 flex items-start gap-3 rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-4 py-3.5">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#000000]" strokeWidth={1.75} />
          <p className="text-xs leading-relaxed text-neutral-600">
            <span className="font-semibold text-[#000000]">Important notice:</span> JobShield AI
            provides structured risk indicators for informational review only. It does not guarantee
            that a posting or offer is legitimate or fraudulent—always verify employers and
            recruiters through independent official channels.
          </p>
        </div>
      </div>
    </section>
  );
}
