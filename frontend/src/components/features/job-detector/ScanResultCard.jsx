import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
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

function formatDate(isoString) {
  if (!isoString) return '';
  return new Date(isoString).toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function ScanResultCard({
  scan,
  onDelete,
  onAnalyzeAnother,
  isDeleting = false,
}) {
  if (!scan) {
    return null;
  }

  return (
    <article className="rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5E5E5] pb-5">
        <div className="min-w-0">
          <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-neutral-500">
            Preliminary Risk Assessment
          </p>
          <h2 className="mt-1.5 text-xl font-semibold tracking-tight text-[#000000]">
            {scan.jobTitle}
          </h2>
          <p className="mt-0.5 text-sm text-neutral-600">{scan.companyName}</p>
          {scan.createdAt && (
            <p className="mt-1 font-mono text-[11px] text-neutral-500">
              Analyzed {formatDate(scan.createdAt)}
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span
            className={`inline-flex rounded px-2.5 py-1 font-mono text-xs font-medium ${
              riskBadgeStyles[scan.riskLevel] || riskBadgeStyles.Medium
            }`}
          >
            {scan.riskLevel} Risk
          </span>
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(scan.id)}
              disabled={isDeleting}
              aria-label="Delete scan"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[#E5E5E5] text-neutral-600 transition-colors hover:border-[#000000] hover:text-[#000000] disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Score */}
      <div className="mt-5">
        <div className="flex items-baseline justify-between">
          <span className="text-sm font-medium text-neutral-700">Estimated Risk Score</span>
          <span className="font-mono text-2xl font-semibold tabular-nums text-[#000000]">
            {scan.riskScore}
            <span className="text-xs font-normal text-neutral-500"> / 100</span>
          </span>
        </div>
        <div
          className="mt-2 h-2.5 w-full overflow-hidden rounded-full border border-[#E5E5E5] bg-[#F5F5F5]"
          role="progressbar"
          aria-valuenow={scan.riskScore}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Estimated risk score"
        >
          <div className="h-full bg-[#000000]" style={{ width: `${scan.riskScore}%` }} />
        </div>
        <div className="mt-1.5 flex justify-between font-mono text-[10px] text-neutral-500">
          <span>0 · Low</span>
          <span>35 · Medium</span>
          <span>70 · High</span>
          <span>100</span>
        </div>
      </div>

      {/* Optional submitted metadata */}
      {(scan.jobUrl || scan.recruiterEmail) && (
        <div className="mt-5 flex flex-wrap gap-3 border-t border-[#E5E5E5] pt-4 text-xs text-neutral-600">
          {scan.recruiterEmail && (
            <span className="inline-flex items-center gap-1.5 rounded border border-[#E5E5E5] bg-[#F5F5F5] px-2.5 py-1">
              <Mail className="h-3.5 w-3.5 text-[#000000]" strokeWidth={1.75} />
              <span className="font-mono">{scan.recruiterEmail}</span>
            </span>
          )}
          {scan.jobUrl && (
            <a
              href={scan.jobUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex max-w-full items-center gap-1.5 rounded border border-[#E5E5E5] bg-[#F5F5F5] px-2.5 py-1 transition-colors hover:border-[#000000]"
            >
              <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#000000]" strokeWidth={1.75} />
              <span className="truncate font-mono">{scan.jobUrl}</span>
            </a>
          )}
        </div>
      )}

      {/* Summary */}
      <div className="mt-5 border-t border-[#E5E5E5] pt-5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#000000]">Summary</h3>
        <p className="mt-2 text-sm leading-relaxed text-neutral-700">{scan.summary}</p>
      </div>

      {/* Red flags */}
      <div className="mt-5 border-t border-[#E5E5E5] pt-5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#000000]">
          Red Flags ({scan.redFlags?.length || 0})
        </h3>
        {scan.redFlags?.length ? (
          <ul className="mt-2.5 space-y-2">
            {scan.redFlags.map((flag, idx) => (
              <li
                key={`${idx}-${flag.slice(0, 20)}`}
                className="flex items-start gap-2.5 rounded-md border border-[#E5E5E5] bg-[#F5F5F5] px-3 py-2 text-sm text-neutral-800"
              >
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#000000]"
                  strokeWidth={1.75}
                />
                <span>{flag}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-neutral-500">
            No specific warning indicators identified in the submitted text.
          </p>
        )}
      </div>

      {/* Positive signals */}
      <div className="mt-5 border-t border-[#E5E5E5] pt-5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#000000]">
          Positive Signals ({scan.positiveSignals?.length || 0})
        </h3>
        {scan.positiveSignals?.length ? (
          <ul className="mt-2.5 space-y-2">
            {scan.positiveSignals.map((signal, idx) => (
              <li
                key={`${idx}-${signal.slice(0, 20)}`}
                className="flex items-start gap-2.5 text-sm text-neutral-700"
              >
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#000000]"
                  strokeWidth={1.75}
                />
                <span>{signal}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-neutral-500">
            Insufficient concrete positive signals found in the submitted text.
          </p>
        )}
      </div>

      {/* Recommendations */}
      <div className="mt-5 border-t border-[#E5E5E5] pt-5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#000000]">
          Recommendations
        </h3>
        {scan.recommendations?.length ? (
          <ul className="mt-2.5 space-y-2">
            {scan.recommendations.map((rec, idx) => (
              <li
                key={`${idx}-${rec.slice(0, 20)}`}
                className="flex items-start gap-2.5 text-sm text-neutral-700"
              >
                <Lightbulb
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#000000]"
                  strokeWidth={1.75}
                />
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-neutral-500">
            Independently verify the employer domain and recruiter before sharing personal details.
          </p>
        )}
      </div>

      {/* Permanent honest disclaimer */}
      <div
        role="note"
        className="mt-6 flex items-start gap-2.5 rounded-lg border border-[#E5E5E5] bg-[#F5F5F5] px-4 py-3 text-xs leading-relaxed text-neutral-600"
      >
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#000000]" strokeWidth={1.75} />
        <p>
          {scan.disclaimer ||
            'This is a preliminary AI-generated risk assessment based solely on the information provided. It does not definitively prove a job is fraudulent or legitimate. Always verify companies and recruiters independently.'}
        </p>
      </div>

      {onAnalyzeAnother && (
        <div className="mt-5 flex justify-end border-t border-[#E5E5E5] pt-5">
          <button
            type="button"
            onClick={onAnalyzeAnother}
            className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-[#E5E5E5] bg-[#FFFFFF] px-4 py-2 text-sm font-medium text-[#000000] transition-colors hover:border-[#000000]"
          >
            <RotateCcw className="h-4 w-4" strokeWidth={1.75} />
            Analyze another job
          </button>
        </div>
      )}
    </article>
  );
}
