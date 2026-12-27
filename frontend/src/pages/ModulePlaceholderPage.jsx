import { ArrowLeft, Check } from 'lucide-react';
import Button from '../components/ui/Button.jsx';
import { MODULE_PLACEHOLDERS } from '../constants/dashboardData.js';

export default function ModulePlaceholderPage({ moduleKey }) {
  const config = MODULE_PLACEHOLDERS[moduleKey];

  if (!config) {
    return null;
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-7 sm:p-8">
        <span className="inline-flex rounded border border-[#E5E5E5] bg-[#F5F5F5] px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-wider text-neutral-600">
          {config.eyebrow}
        </span>

        <h2 className="mt-4 text-2xl font-semibold tracking-tight text-[#000000]">
          {config.title}
        </h2>

        <p className="mt-3 text-sm leading-relaxed text-neutral-600">{config.description}</p>

        <div className="mt-6 border-t border-[#E5E5E5] pt-5">
          <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-neutral-500">
            Planned Capabilities
          </p>
          <ul className="mt-3 space-y-2.5">
            {config.plannedItems.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm text-neutral-700">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#000000]" strokeWidth={2} />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8">
          <Button variant="secondary" to="/dashboard">
            <ArrowLeft className="h-4 w-4" />
            Back to Overview
          </Button>
        </div>
      </div>
    </div>
  );
}
