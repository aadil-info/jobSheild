import { TRUST_CAPABILITIES } from '../../../constants/landingData.js';

export default function TrustStrip() {
  return (
    <section
      className="border-b border-[#E5E5E5] bg-[#F5F5F5]"
      aria-label="Core platform capabilities"
    >
      <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 lg:px-8">
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {TRUST_CAPABILITIES.map((item) => {
            const Icon = item.icon;
            return (
              <li
                key={item.label}
                className="flex items-center gap-2.5 text-sm font-medium text-neutral-700"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#E5E5E5] bg-[#FFFFFF] text-[#000000]">
                  <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
                </span>
                <span>{item.label}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
