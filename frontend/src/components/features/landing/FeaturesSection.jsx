import { Check } from 'lucide-react';
import { FEATURES } from '../../../constants/landingData.js';
import FeaturePreview from './FeaturePreview.jsx';

export default function FeaturesSection() {
  return (
    <section
      id="features"
      className="border-b border-[#E5E5E5] bg-[#FFFFFF] py-16 sm:py-20"
      aria-labelledby="features-heading"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-medium uppercase tracking-widest text-neutral-500">
            Features
          </p>
          <h2
            id="features-heading"
            className="mt-3 text-3xl font-semibold tracking-tight text-[#000000] sm:text-4xl"
          >
            Built to evaluate every step of your job search.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-neutral-600">
            Four focused modules designed to bring clarity to job postings, resumes, offer letters,
            and ongoing applications.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <article
                key={feature.id}
                className="flex flex-col justify-between rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-6 transition-all duration-150 hover:border-[#000000] hover:shadow-[0_2px_8px_rgba(0,0,0,0.04)] sm:p-7"
              >
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5E5E5] bg-[#F5F5F5] text-[#000000]">
                      <Icon className="h-5 w-5" strokeWidth={1.75} />
                    </div>
                  </div>

                  <h3 className="mt-5 text-lg font-semibold tracking-tight text-[#000000]">
                    {feature.title}
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                    {feature.description}
                  </p>

                  <ul className="mt-5 space-y-2 border-t border-[#E5E5E5] pt-4">
                    {feature.highlights.map((highlight) => (
                      <li
                        key={highlight}
                        className="flex items-start gap-2.5 text-sm text-neutral-700"
                      >
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#000000]" strokeWidth={2} />
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6">
                  <FeaturePreview id={feature.id} />
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
