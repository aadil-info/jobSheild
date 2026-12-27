import { WHY_JOBSHIELD } from '../../../constants/landingData.js';

export default function WhyJobShieldSection() {
  return (
    <section
      id="about"
      className="border-b border-[#E5E5E5] bg-[#FFFFFF] py-16 sm:py-20"
      aria-labelledby="about-heading"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-4">
            <p className="font-mono text-xs font-medium uppercase tracking-widest text-neutral-500">
              Why JobShield
            </p>
            <h2
              id="about-heading"
              className="mt-3 text-3xl font-semibold tracking-tight text-[#000000]"
            >
              Practical clarity for modern job seekers.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-neutral-600">
              Job searches move quickly, and warning signs are easy to overlook inside long job
              descriptions or formal offer documents. JobShield AI helps you review key details
              methodically.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-3 lg:col-span-8">
            {WHY_JOBSHIELD.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.title}
                  className="rounded-xl border border-[#E5E5E5] bg-[#F5F5F5] p-6 transition-colors duration-150 hover:border-[#000000]"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-md border border-[#E5E5E5] bg-[#FFFFFF] text-[#000000]">
                    <Icon className="h-4 w-4" strokeWidth={1.75} />
                  </div>
                  <h3 className="mt-4 text-base font-semibold tracking-tight text-[#000000]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                    {item.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
