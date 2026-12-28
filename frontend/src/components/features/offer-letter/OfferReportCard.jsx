import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  FileCheck2,
  FileWarning,
  Info,
  Lightbulb,
  Mail,
  RotateCcw,
  Trash2,
} from 'lucide-react';

const riskBadgeStyles = {
  High: 'border border-[#000000] bg-[#000000] text-[#FFFFFF]',
  Medium: 'border border-[#000000] bg-[#FFFFFF] text-[#000000]',
  Low: 'border border-[#E5E5E5] bg-[#F5F5F5] text-neutral-700',
};

function formatDate(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function OfferReportCard({
  analysis,
  onDelete,
  onVerifyAnother,
  isDeleting = false,
}) {
  if (!analysis) {
    return null;
  }

  const details = analysis.extractedDetails || {};
  const detailRows = [
    { label: 'Company Name', value: details.companyName },
    { label: 'Candidate Name', value: details.candidateName },
    { label: 'Designation', value: details.designation },
    { label: 'Salary / Comp.', value: details.salary },
    { label: 'Joining Date', value: details.joiningDate },
  ];

  return (
    <article className="space-y-6 rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5E5E5] pb-5">
        <div className="min-w-0">
          <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-neutral-500">
            Preliminary Offer Assessment
          </p>
          <div className="mt-1.5 flex items-center gap-2">
            <FileCheck2 className="h-4 w-4 shrink-0 text-[#000000]" strokeWidth={1.75} />
            <h2 className="truncate text-lg font-semibold tracking-tight text-[#000000]">
              {analysis.originalFileName}
            </h2>
          </div>
          {analysis.createdAt && (
            <p className="mt-1 font-mono text-[11px] text-neutral-500">
              Analyzed {formatDate(analysis.createdAt)}
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span
            className={`inline-flex rounded px-2.5 py-1 font-mono text-xs font-medium ${
              riskBadgeStyles[analysis.riskLevel] || riskBadgeStyles.Medium
            }`}
          >
            {analysis.riskLevel} Risk
          </span>
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(analysis.id)}
              disabled={isDeleting}
              aria-label="Delete verification"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[#E5E5E5] text-neutral-600 transition-colors hover:border-[#000000] hover:text-[#000000] disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Risk score */}
      <div>
        <div className="flex items-baseline justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-[#000000]">Estimated Risk Score</p>
            <p className="text-[11px] text-neutral-500">
              A polished document does not confirm authenticity
            </p>
          </div>
          <span className="font-mono text-3xl font-semibold tabular-nums tracking-tight text-[#000000]">
            {analysis.riskScore}
            <span className="text-xs font-normal text-neutral-500"> / 100</span>
          </span>
        </div>

        <div
          className="mt-3 h-2.5 w-full overflow-hidden rounded-full border border-[#E5E5E5] bg-[#F5F5F5]"
          role="progressbar"
          aria-valuenow={analysis.riskScore}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Estimated risk score"
        >
          <div className="h-full bg-[#000000]" style={{ width: `${analysis.riskScore}%` }} />
        </div>
      </div>

      {/* Optional submitted metadata */}
      {(analysis.companyWebsite || analysis.recruiterEmail) && (
        <div className="flex flex-wrap gap-3 border-t border-[#E5E5E5] pt-4 text-xs text-neutral-600">
          {analysis.recruiterEmail && (
            <span className="inline-flex items-center gap-1.5 rounded border border-[#E5E5E5] bg-[#F5F5F5] px-2.5 py-1">
              <Mail className="h-3.5 w-3.5 text-[#000000]" strokeWidth={1.75} />
              <span className="font-mono">{analysis.recruiterEmail}</span>
            </span>
          )}
          {analysis.companyWebsite && (
            <a
              href={analysis.companyWebsite}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex max-w-full items-center gap-1.5 rounded border border-[#E5E5E5] bg-[#F5F5F5] px-2.5 py-1 transition-colors hover:border-[#000000]"
            >
              <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#000000]" strokeWidth={1.75} />
              <span className="truncate font-mono">{analysis.companyWebsite}</span>
            </a>
          )}
        </div>
      )}

      {/* Extracted Offer Details */}
      <div className="border-t border-[#E5E5E5] pt-5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#000000]">
          Extracted Offer Details
        </h3>
        <p className="mt-1 text-[11px] text-neutral-500">
          Observed inside the uploaded document — verify independently against official records.
        </p>
        <dl className="mt-3 grid gap-3 sm:grid-cols-2">
          {detailRows.map((row) => (
            <div key={row.label} className="rounded-lg border border-[#E5E5E5] bg-[#F5F5F5] px-3.5 py-2.5">
              <dt className="font-mono text-[10px] uppercase tracking-wider text-neutral-500">
                {row.label}
              </dt>
              <dd className="mt-1 text-sm font-medium text-[#000000]">
                {row.value || 'Not stated'}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Summary */}
      <div className="border-t border-[#E5E5E5] pt-5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#000000]">Summary</h3>
        <p className="mt-2 text-sm leading-relaxed text-neutral-700">{analysis.summary}</p>
      </div>

      {/* Red flags */}
      <div className="border-t border-[#E5E5E5] pt-5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#000000]">
          Red Flags ({analysis.redFlags?.length || 0})
        </h3>
        {analysis.redFlags?.length ? (
          <ul className="mt-2.5 space-y-2">
            {analysis.redFlags.map((flag, idx) => (
              <li
                key={`${idx}-${flag.slice(0, 16)}`}
                className="flex items-start gap-2.5 rounded-md border border-[#E5E5E5] bg-[#F5F5F5] px-3 py-2 text-sm text-neutral-800"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#000000]" strokeWidth={1.75} />
                <span>{flag}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-neutral-500">
            No clear red flags observed in the document text.
          </p>
        )}
      </div>

      {/* Suspicious clauses */}
      <div className="border-t border-[#E5E5E5] pt-5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#000000]">
          Suspicious Clauses ({analysis.suspiciousClauses?.length || 0})
        </h3>
        {analysis.suspiciousClauses?.length ? (
          <ul className="mt-2.5 space-y-2">
            {analysis.suspiciousClauses.map((clause, idx) => (
              <li
                key={`${idx}-${clause.slice(0, 16)}`}
                className="flex items-start gap-2.5 rounded-md border border-[#000000] bg-[#FFFFFF] px-3 py-2 text-sm text-neutral-800"
              >
                <FileWarning className="mt-0.5 h-4 w-4 shrink-0 text-[#000000]" strokeWidth={1.75} />
                <span>{clause}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-neutral-500">
            No unusual or punitive clauses flagged in the extracted text.
          </p>
        )}
      </div>

      {/* Positive signals */}
      <div className="border-t border-[#E5E5E5] pt-5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#000000]">
          Positive Signals ({analysis.positiveSignals?.length || 0})
        </h3>
        {analysis.positiveSignals?.length ? (
          <ul className="mt-2.5 space-y-2">
            {analysis.positiveSignals.map((signal, idx) => (
              <li
                key={`${idx}-${signal.slice(0, 16)}`}
                className="flex items-start gap-2.5 text-sm text-neutral-700"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#000000]" strokeWidth={1.75} />
                <span>{signal}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-neutral-500">
            Few positive document details could be confirmed from the text alone.
          </p>
        )}
      </div>

      {/* Recommendations */}
      <div className="border-t border-[#E5E5E5] pt-5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#000000]">
          Recommended Next Steps
        </h3>
        {analysis.recommendations?.length ? (
          <ul className="mt-2.5 space-y-2">
            {analysis.recommendations.map((rec, idx) => (
              <li
                key={`${idx}-${rec.slice(0, 16)}`}
                className="flex items-start gap-2.5 text-sm text-neutral-700"
              >
                <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[#000000]" strokeWidth={1.75} />
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-neutral-500">
            Verify the offer directly through the company&apos;s official HR channel before signing.
          </p>
        )}
      </div>

      {/* Permanent disclaimer */}
      <div
        role="note"
        className="flex items-start gap-2.5 rounded-lg border border-[#E5E5E5] bg-[#F5F5F5] px-4 py-3 text-xs leading-relaxed text-neutral-600"
      >
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#000000]" strokeWidth={1.75} />
        <p>
          {analysis.disclaimer ||
            'This AI analysis is preliminary and does not guarantee authenticity or prove fraud. Always verify employers independently.'}
        </p>
      </div>

      {onVerifyAnother && (
        <div className="flex justify-end border-t border-[#E5E5E5] pt-5">
          <button
            type="button"
            onClick={onVerifyAnother}
            className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-[#E5E5E5] bg-[#FFFFFF] px-4 py-2 text-sm font-medium text-[#000000] transition-colors hover:border-[#000000]"
          >
            <RotateCcw className="h-4 w-4" strokeWidth={1.75} />
            Verify another offer letter
          </button>
        </div>
      )}
    </article>
  );
}
