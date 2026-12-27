import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { QUICK_ACTIONS } from '../../../constants/dashboardData.js';

export default function QuickActions() {
  return (
    <section aria-labelledby="quick-actions-heading">
      <div className="flex items-center justify-between">
        <h2
          id="quick-actions-heading"
          className="text-base font-semibold tracking-tight text-[#000000]"
        >
          Quick Actions
        </h2>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {QUICK_ACTIONS.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.to}
              to={action.to}
              className="group flex flex-col justify-between rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-5 transition-colors duration-150 hover:border-[#000000]"
            >
              <div>
                <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[#000000] text-[#FFFFFF]">
                  <Icon className="h-4 w-4" strokeWidth={1.75} />
                </div>
                <h3 className="mt-4 text-sm font-semibold text-[#000000]">{action.label}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-neutral-600">
                  {action.description}
                </p>
              </div>

              <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#000000]">
                Open module
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
