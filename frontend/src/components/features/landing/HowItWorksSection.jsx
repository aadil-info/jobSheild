import { HOW_IT_WORKS_STEPS } from '../../../constants/landingData.js';

export default function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="border-b border-[#E5E5E5] bg-[#F5F5F5] py-16 sm:py-20"
      aria-labelledby="how-it-works-heading"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-medium uppercase tracking-widest text-neutral-500">
            How It Works
          </p>
          <h2
            id="how-it-works-heading"
            className="mt-3 text-3xl font-semibold tracking-tight text-[#000000] sm:text-4xl"
          >
            A clear workflow from submission to decision.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-neutral-600">
            Follow three structured steps before you respond to a recruiter, apply, or sign an
            offer letter.
          </p>
        </div>

        <div className="relative mt-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-10 right-16 left-16 hidden h-px bg-[#E5E5E5] md:block"
          />
          <ol className="relative grid gap-5 md:grid-cols-3">
            {HOW_IT_WORKS_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <li
                  key={item.step}
                  className="relative flex flex-col rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-6 transition-colors duration-150 hover:border-[#000000]"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-7 items-center rounded border border-[#E5E5E5] bg-[#F5F5F5] px-2.5 font-mono text-xs font-semibold text-[#000000]">
                      {item.step}
                    </span>
                    <div className="flex h-9 w-9 items-center justify-center rounded-md border border-[#E5E5E5] bg-[#FFFFFF] text-[#000000]">
                      <Icon className="h-4 w-4" strokeWidth={1.75} />
                    </div>
                  </div>

                  <h3 className="mt-5 text-base font-semibold tracking-tight text-[#000000]">
                    {item.title}
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                    {item.description}
                  </p>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
