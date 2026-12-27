export default function FeaturePreview({ id }) {
  if (id === 'scam-detection') {
    return (
      <div
        className="rounded-lg border border-[#E5E5E5] bg-[#F5F5F5] p-3.5"
        aria-hidden="true"
      >
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-medium text-[#000000]">Posting Signals</span>
          <span className="rounded bg-[#000000] px-1.5 py-0.5 font-mono text-[10px] text-[#FFFFFF]">
            Sample
          </span>
        </div>
        <div className="mt-2.5 space-y-1.5">
          <div className="flex items-center justify-between rounded border border-[#E5E5E5] bg-[#FFFFFF] px-2.5 py-1.5 text-[11px] text-neutral-700">
            <span>Equipment fee requested</span>
            <span className="font-mono text-[10px] text-[#000000]">High</span>
          </div>
          <div className="flex items-center justify-between rounded border border-[#E5E5E5] bg-[#FFFFFF] px-2.5 py-1.5 text-[11px] text-neutral-700">
            <span>Unverified email domain</span>
            <span className="font-mono text-[10px] text-neutral-600">Review</span>
          </div>
        </div>
      </div>
    );
  }

  if (id === 'resume-analyzer') {
    const bars = [
      { label: 'Formatting & Clarity', width: '84%' },
      { label: 'Role Keyword Match', width: '68%' },
      { label: 'Impact Statements', width: '56%' },
    ];
    return (
      <div
        className="rounded-lg border border-[#E5E5E5] bg-[#F5F5F5] p-3.5"
        aria-hidden="true"
      >
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-medium text-[#000000]">Alignment View</span>
          <span className="font-mono text-[10px] text-neutral-500">Sample</span>
        </div>
        <div className="mt-2.5 space-y-2">
          {bars.map((bar) => (
            <div key={bar.label}>
              <div className="flex items-center justify-between text-[10px] text-neutral-600">
                <span>{bar.label}</span>
                <span className="font-mono text-[#000000]">{bar.width}</span>
              </div>
              <div className="mt-1 h-1.5 w-full rounded-full border border-[#E5E5E5] bg-[#FFFFFF]">
                <div className="h-full rounded-full bg-[#000000]" style={{ width: bar.width }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (id === 'offer-verifier') {
    return (
      <div
        className="rounded-lg border border-[#E5E5E5] bg-[#F5F5F5] p-3.5"
        aria-hidden="true"
      >
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-medium text-[#000000]">Clause Snapshot</span>
          <span className="rounded border border-[#E5E5E5] bg-[#FFFFFF] px-1.5 py-0.5 font-mono text-[10px] text-neutral-700">
            Sample
          </span>
        </div>
        <div className="mt-2.5 space-y-1.5 rounded border border-[#E5E5E5] bg-[#FFFFFF] p-2.5 text-[11px] leading-relaxed text-neutral-600">
          <p>
            Start date listed with{' '}
            <span className="border-b border-[#000000] font-medium text-[#000000]">
              missing probation terms
            </span>
            .
          </p>
          <p>
            Confirm{' '}
            <span className="border-b border-neutral-400 font-medium text-[#000000]">
              reimbursement clause
            </span>{' '}
            with HR before signing.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="rounded-lg border border-[#E5E5E5] bg-[#F5F5F5] p-3.5"
      aria-hidden="true"
    >
      <div className="flex items-center justify-between text-[11px]">
        <span className="font-medium text-[#000000]">Application Pipeline</span>
        <span className="font-mono text-[10px] text-neutral-500">Sample</span>
      </div>
      <div className="mt-2.5 divide-y divide-[#E5E5E5] rounded border border-[#E5E5E5] bg-[#FFFFFF]">
        <div className="flex items-center justify-between px-2.5 py-1.5 text-[11px]">
          <span className="text-[#000000]">Software Engineer</span>
          <span className="rounded border border-[#000000] px-1.5 py-0.5 font-mono text-[10px] text-[#000000]">
            Interview
          </span>
        </div>
        <div className="flex items-center justify-between px-2.5 py-1.5 text-[11px]">
          <span className="text-[#000000]">UI Engineer</span>
          <span className="rounded bg-[#F5F5F5] px-1.5 py-0.5 font-mono text-[10px] text-neutral-700">
            Applied
          </span>
        </div>
        <div className="flex items-center justify-between px-2.5 py-1.5 text-[11px]">
          <span className="text-[#000000]">Product Analyst</span>
          <span className="rounded bg-[#F5F5F5] px-1.5 py-0.5 font-mono text-[10px] text-neutral-500">
            Saved
          </span>
        </div>
      </div>
    </div>
  );
}
