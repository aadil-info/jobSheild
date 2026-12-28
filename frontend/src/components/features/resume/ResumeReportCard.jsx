import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Info,
  Lightbulb,
  RotateCcw,
  Tag,
  Trash2,
} from 'lucide-react';

const statusBadgeStyles = {
  Strong: 'border border-[#E5E5E5] bg-[#F5F5F5] text-neutral-800',
  'Needs Improvement': 'border border-[#000000] bg-[#FFFFFF] text-[#000000]',
  Missing: 'border border-[#000000] bg-[#000000] text-[#FFFFFF]',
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

export default function ResumeReportCard({
  analysis,
  onDelete,
  onAnalyzeAnother,
  isDeleting = false,
}) {
  if (!analysis) {
    return null;
  }

  return (
    <article className="space-y-6 rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5E5E5] pb-5">
        <div className="min-w-0">
          <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-neutral-500">
            Estimated ATS Readiness Report
          </p>
          <div className="mt-1.5 flex items-center gap-2">
            <FileText className="h-4 w-4 shrink-0 text-[#000000]" strokeWidth={1.75} />
            <h2 className="truncate text-lg font-semibold tracking-tight text-[#000000]">
              {analysis.originalFileName}
            </h2>
          </div>
          {analysis.targetJobRole && (
            <p className="mt-1 text-xs text-neutral-600">
              Compared against target role:{' '}
              <span className="font-medium text-[#000000]">{analysis.targetJobRole}</span>
            </p>
          )}
          {analysis.createdAt && (
            <p className="mt-1 font-mono text-[11px] text-neutral-500">
              Analyzed {formatDate(analysis.createdAt)}
            </p>
          )}
        </div>

        {onDelete && (
          <button
            type="button"
            onClick={() => onDelete(analysis.id)}
            disabled={isDeleting}
            aria-label="Delete analysis"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[#E5E5E5] text-neutral-600 transition-colors hover:border-[#000000] hover:text-[#000000] disabled:opacity-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* ATS Score */}
      <div>
        <div className="flex items-baseline justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-[#000000]">Estimated ATS Score</p>
            <p className="text-[11px] text-neutral-500">
              AI-generated estimate — not a score from an actual ATS system
            </p>
          </div>
          <span className="font-mono text-3xl font-semibold tabular-nums tracking-tight text-[#000000]">
            {analysis.atsScore}
            <span className="text-xs font-normal text-neutral-500"> / 100</span>
          </span>
        </div>

        <div
          className="mt-3 h-2.5 w-full overflow-hidden rounded-full border border-[#E5E5E5] bg-[#F5F5F5]"
          role="progressbar"
          aria-valuenow={analysis.atsScore}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Estimated ATS score"
        >
          <div className="h-full bg-[#000000]" style={{ width: `${analysis.atsScore}%` }} />
        </div>
      </div>

      {/* Summary */}
      <div className="border-t border-[#E5E5E5] pt-5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#000000]">Summary</h3>
        <p className="mt-2 text-sm leading-relaxed text-neutral-700">{analysis.summary}</p>
      </div>

      {/* Strengths & Weaknesses */}
      <div className="grid gap-4 border-t border-[#E5E5E5] pt-5 sm:grid-cols-2">
        <div className="rounded-lg border border-[#E5E5E5] bg-[#F5F5F5] p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#000000]">
            Strengths ({analysis.strengths?.length || 0})
          </h3>
          {analysis.strengths?.length ? (
            <ul className="mt-3 space-y-2">
              {analysis.strengths.map((item, idx) => (
                <li key={`${idx}-${item.slice(0, 16)}`} className="flex items-start gap-2 text-xs leading-relaxed text-neutral-800">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#000000]" strokeWidth={1.75} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-xs text-neutral-500">None identified in the extracted text.</p>
          )}
        </div>

        <div className="rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#000000]">
            Weaknesses ({analysis.weaknesses?.length || 0})
          </h3>
          {analysis.weaknesses?.length ? (
            <ul className="mt-3 space-y-2">
              {analysis.weaknesses.map((item, idx) => (
                <li key={`${idx}-${item.slice(0, 16)}`} className="flex items-start gap-2 text-xs leading-relaxed text-neutral-800">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#000000]" strokeWidth={1.75} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-xs text-neutral-500">No major weaknesses flagged.</p>
          )}
        </div>
      </div>

      {/* Skills & Missing Skills */}
      <div className="grid gap-4 border-t border-[#E5E5E5] pt-5 sm:grid-cols-2">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#000000]">
            Skills Identified ({analysis.skills?.length || 0})
          </h3>
          {analysis.skills?.length ? (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {analysis.skills.map((skill, idx) => (
                <span
                  key={`${idx}-${skill}`}
                  className="rounded border border-[#E5E5E5] bg-[#F5F5F5] px-2.5 py-1 text-xs text-neutral-800"
                >
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <p className="mt-2 text-xs text-neutral-500">No explicit skills list extracted.</p>
          )}
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#000000]">
            Missing Skills ({analysis.missingSkills?.length || 0})
          </h3>
          {analysis.missingSkills?.length ? (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {analysis.missingSkills.map((skill, idx) => (
                <span
                  key={`${idx}-${skill}`}
                  className="rounded border border-[#000000] bg-[#FFFFFF] px-2.5 py-1 text-xs text-[#000000]"
                >
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <p className="mt-2 text-xs text-neutral-500">
              {analysis.targetJobRole
                ? 'No notable missing skills flagged for this role.'
                : 'Add a target job role for role-specific gap analysis.'}
            </p>
          )}
        </div>
      </div>

      {/* Section Feedback */}
      {analysis.sectionFeedback?.length > 0 && (
        <div className="border-t border-[#E5E5E5] pt-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#000000]">
            Section-by-Section Feedback
          </h3>
          <div className="mt-3 space-y-2.5">
            {analysis.sectionFeedback.map((entry, idx) => (
              <div
                key={`${idx}-${entry.section}`}
                className="rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-[#000000]">{entry.section}</p>
                  <span
                    className={`rounded px-2 py-0.5 font-mono text-[10px] font-medium ${
                      statusBadgeStyles[entry.status] || statusBadgeStyles['Needs Improvement']
                    }`}
                  >
                    {entry.status}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-neutral-700">{entry.feedback}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Keyword Suggestions */}
      {analysis.keywordSuggestions?.length > 0 && (
        <div className="border-t border-[#E5E5E5] pt-5">
          <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#000000]">
            <Tag className="h-3.5 w-3.5" strokeWidth={1.75} />
            Keyword Suggestions
          </h3>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {analysis.keywordSuggestions.map((kw, idx) => (
              <span
                key={`${idx}-${kw}`}
                className="rounded border border-[#E5E5E5] bg-[#FFFFFF] px-2.5 py-1 font-mono text-[11px] text-neutral-700"
              >
                {kw}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Recommendations */}
      <div className="border-t border-[#E5E5E5] pt-5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#000000]">
          Recommendations
        </h3>
        {analysis.recommendations?.length ? (
          <ul className="mt-2.5 space-y-2">
            {analysis.recommendations.map((rec, idx) => (
              <li key={`${idx}-${rec.slice(0, 16)}`} className="flex items-start gap-2.5 text-sm text-neutral-700">
                <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[#000000]" strokeWidth={1.75} />
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-neutral-500">No additional edits suggested.</p>
        )}
      </div>

      {/* Disclaimer */}
      <div
        role="note"
        className="flex items-start gap-2.5 rounded-lg border border-[#E5E5E5] bg-[#F5F5F5] px-4 py-3 text-xs leading-relaxed text-neutral-600"
      >
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#000000]" strokeWidth={1.75} />
        <p>
          {analysis.disclaimer ||
            'This ATS score is an AI-generated estimate—not a score from an actual Applicant Tracking System. It does not guarantee interviews or job selection.'}
        </p>
      </div>

      {onAnalyzeAnother && (
        <div className="flex justify-end border-t border-[#E5E5E5] pt-5">
          <button
            type="button"
            onClick={onAnalyzeAnother}
            className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-[#E5E5E5] bg-[#FFFFFF] px-4 py-2 text-sm font-medium text-[#000000] transition-colors hover:border-[#000000]"
          >
            <RotateCcw className="h-4 w-4" strokeWidth={1.75} />
            Analyze another resume
          </button>
        </div>
      )}
    </article>
  );
}
