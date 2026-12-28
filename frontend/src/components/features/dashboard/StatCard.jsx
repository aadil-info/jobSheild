export default function StatCard({ label, value, detail, icon: Icon, badge }) {
  return (
    <article className="rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-5 transition-colors duration-150 hover:border-[#000000]">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-neutral-600">{label}</p>
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#E5E5E5] bg-[#F5F5F5] text-[#000000]">
          <Icon className="h-4 w-4" strokeWidth={1.75} />
        </span>
      </div>

      <p className="mt-4 font-mono text-3xl font-semibold tabular-nums tracking-tight text-[#000000]">
        {value}
      </p>

      <div className="mt-2 flex items-center justify-between gap-2">
        <p className="text-xs text-neutral-500">{detail}</p>
        {badge && (
          <span className="rounded border border-[#E5E5E5] bg-[#F5F5F5] px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-neutral-600">
            {badge}
          </span>
        )}
      </div>
    </article>
  );
}
