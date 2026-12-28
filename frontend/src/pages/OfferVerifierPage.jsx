import { AlertCircle, CheckCircle2, FileCheck2, Info, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { z } from 'zod';
import OfferReportCard from '../components/features/offer-letter/OfferReportCard.jsx';
import ResumeDropzone from '../components/features/resume/ResumeDropzone.jsx';
import Button from '../components/ui/Button.jsx';
import { getApiErrorMessage } from '../services/apiClient.js';
import {
  analyzeOfferLetterRequest,
  deleteOfferLetterRequest,
  getOfferLetterHistoryRequest,
} from '../services/offerLetterService.js';

const optionalUrlSchema = z
  .string()
  .trim()
  .refine(
    (v) => {
      if (!v) return true;
      try {
        const u = new URL(v);
        return u.protocol === 'http:' || u.protocol === 'https:';
      } catch {
        return false;
      }
    },
    { message: 'Company website URL must start with http:// or https://.' },
  );

const optionalEmailSchema = z
  .string()
  .trim()
  .refine((v) => !v || z.string().email().safeParse(v).success, {
    message: 'Please enter a valid recruiter email address.',
  });

const riskPillStyles = {
  High: 'border border-[#000000] bg-[#000000] text-[#FFFFFF]',
  Medium: 'border border-[#000000] bg-[#FFFFFF] text-[#000000]',
  Low: 'border border-[#E5E5E5] bg-[#F5F5F5] text-neutral-700',
};

function formatShortDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function OfferVerifierPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [file, setFile] = useState(null);
  const [fileError, setFileError] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState('');
  const [recruiterEmail, setRecruiterEmail] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [isVerifying, setIsVerifying] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [activeAnalysis, setActiveAnalysis] = useState(null);
  const [history, setHistory] = useState([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [historyError, setHistoryError] = useState('');
  const [isDeletingId, setIsDeletingId] = useState('');

  useEffect(() => {
    let active = true;
    const requestedId = searchParams.get('offer');

    async function loadHistory() {
      try {
        const result = await getOfferLetterHistoryRequest({ limit: 20 });
        if (!active) return;
        const list = result?.data?.analyses || [];
        setHistory(list);

        if (requestedId) {
          const match = list.find((item) => item.id === requestedId);
          if (match) {
            setActiveAnalysis(match);
          }
        }
      } catch (error) {
        if (active) {
          setHistoryError(getApiErrorMessage(error, 'Unable to load offer letter history.'));
        }
      } finally {
        if (active) {
          setIsLoadingHistory(false);
        }
      }
    }

    loadHistory();
    return () => {
      active = false;
    };
    // Fetch only on mount so selecting a row does not refetch history.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError('');
    setSuccessMessage('');
    setFieldErrors({});

    let hasError = false;
    if (!file) {
      setFileError('Please upload a PDF or DOCX offer letter before verifying.');
      hasError = true;
    }

    const urlCheck = optionalUrlSchema.safeParse(companyWebsite);
    const emailCheck = optionalEmailSchema.safeParse(recruiterEmail);
    const nextFieldErrors = {};

    if (!urlCheck.success) {
      nextFieldErrors.companyWebsite = urlCheck.error.issues[0].message;
      hasError = true;
    }
    if (!emailCheck.success) {
      nextFieldErrors.recruiterEmail = emailCheck.error.issues[0].message;
      hasError = true;
    }

    if (hasError) {
      setFieldErrors(nextFieldErrors);
      return;
    }

    setIsVerifying(true);
    try {
      const result = await analyzeOfferLetterRequest(file, {
        companyWebsite,
        recruiterEmail,
      });
      const analysis = result?.data?.analysis;
      if (analysis) {
        setActiveAnalysis(analysis);
        setHistory((prev) => [analysis, ...prev.filter((item) => item.id !== analysis.id)]);
        setSearchParams({ offer: analysis.id }, { replace: true });
        setSuccessMessage('Preliminary offer letter assessment completed.');
        setFile(null);
        setCompanyWebsite('');
        setRecruiterEmail('');
      }
    } catch (error) {
      setSubmitError(getApiErrorMessage(error, 'Failed to verify this offer letter.'));
    } finally {
      setIsVerifying(false);
    }
  }

  async function handleDelete(id) {
    setIsDeletingId(id);
    setSubmitError('');
    try {
      await deleteOfferLetterRequest(id);
      setHistory((prev) => prev.filter((item) => item.id !== id));
      if (activeAnalysis?.id === id) {
        setActiveAnalysis(null);
        setSuccessMessage('');
        setSearchParams({}, { replace: true });
      }
    } catch (error) {
      setSubmitError(getApiErrorMessage(error, 'Failed to delete verification record.'));
    } finally {
      setIsDeletingId('');
    }
  }

  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-2xl font-semibold tracking-tight text-[#000000]">
          Offer Letter Verification
        </h2>
        <p className="mt-1.5 max-w-2xl text-sm text-neutral-600">
          Upload a PDF or DOCX offer letter to review extracted terms, payment warnings, and
          unusual clauses. Results are preliminary and do not prove authenticity or fraud.
        </p>
      </section>

      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Upload Form */}
        <section className="rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-6 lg:col-span-5">
          <h3 className="text-base font-semibold text-[#000000]">Upload Offer Letter</h3>
          <p className="mt-1 text-xs text-neutral-500">
            Add optional contact details to help spot domain or email inconsistencies.
          </p>

          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
            {submitError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-md border border-[#000000] bg-[#F5F5F5] px-3.5 py-3 text-xs leading-relaxed text-[#000000]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
                <span>{submitError}</span>
              </div>
            )}

            {successMessage && (
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-md border border-[#E5E5E5] bg-[#F5F5F5] px-3.5 py-3 text-xs leading-relaxed text-[#000000]"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
                <span>{successMessage}</span>
              </div>
            )}

            <ResumeDropzone
              file={file}
              onFileChange={setFile}
              error={fileError}
              onError={setFileError}
              disabled={isVerifying}
              label="Offer letter file (PDF or DOCX)"
              prompt="Drag and drop your offer letter here"
            />

            <div className="space-y-1.5">
              <label htmlFor="company-website" className="block text-sm font-medium text-[#000000]">
                Company website URL (optional)
              </label>
              <input
                id="company-website"
                type="url"
                value={companyWebsite}
                onChange={(e) => setCompanyWebsite(e.target.value)}
                disabled={isVerifying}
                placeholder="Enter company website URL"
                className={`w-full rounded-md border bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#000000] placeholder:text-neutral-400 transition-colors focus:border-[#000000] focus:outline-none disabled:opacity-50 ${
                  fieldErrors.companyWebsite ? 'border-[#000000]' : 'border-[#E5E5E5]'
                }`}
              />
              {fieldErrors.companyWebsite && (
                <p role="alert" className="text-xs font-medium text-[#000000]">
                  {fieldErrors.companyWebsite}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="offer-recruiter-email"
                className="block text-sm font-medium text-[#000000]"
              >
                Recruiter email (optional)
              </label>
              <input
                id="offer-recruiter-email"
                type="email"
                value={recruiterEmail}
                onChange={(e) => setRecruiterEmail(e.target.value)}
                disabled={isVerifying}
                placeholder="Enter recruiter email"
                className={`w-full rounded-md border bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#000000] placeholder:text-neutral-400 transition-colors focus:border-[#000000] focus:outline-none disabled:opacity-50 ${
                  fieldErrors.recruiterEmail ? 'border-[#000000]' : 'border-[#E5E5E5]'
                }`}
              />
              {fieldErrors.recruiterEmail && (
                <p role="alert" className="text-xs font-medium text-[#000000]">
                  {fieldErrors.recruiterEmail}
                </p>
              )}
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              disabled={isVerifying}
            >
              {isVerifying ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Verifying offer letter...
                </>
              ) : (
                <>
                  <FileCheck2 className="h-4 w-4" />
                  Verify Offer Letter
                </>
              )}
            </Button>

            <div className="flex items-start gap-2 rounded-md border border-[#E5E5E5] bg-[#F5F5F5] px-3 py-2.5 text-[11px] leading-relaxed text-neutral-600">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#000000]" strokeWidth={1.75} />
              <span>
                Files are parsed in memory and discarded immediately. Original documents and full
                text are never saved.
              </span>
            </div>
          </form>
        </section>

        {/* Results Panel */}
        <section className="lg:col-span-7">
          {isVerifying ? (
            <div className="flex min-h-[360px] flex-col items-center justify-center rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-10 text-center">
              <Loader2 className="h-6 w-6 animate-spin text-[#000000]" />
              <p className="mt-4 text-sm font-semibold text-[#000000]">
                Reviewing offer letter clauses
              </p>
              <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-neutral-500">
                Checking compensation terms, deposit or fee demands, domain consistency, and missing
                employment details.
              </p>
            </div>
          ) : activeAnalysis ? (
            <OfferReportCard
              analysis={activeAnalysis}
              onDelete={handleDelete}
              onVerifyAnother={() => {
                setActiveAnalysis(null);
                setSuccessMessage('');
                setSearchParams({}, { replace: true });
                setFile(null);
                setCompanyWebsite('');
                setRecruiterEmail('');
              }}
              isDeleting={isDeletingId === activeAnalysis.id}
            />
          ) : (
            <div className="flex min-h-[360px] flex-col items-center justify-center rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-10 text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#E5E5E5] bg-[#F5F5F5] text-[#000000]">
                <FileCheck2 className="h-5 w-5" strokeWidth={1.75} />
              </div>
              <h3 className="mt-4 text-base font-semibold text-[#000000]">
                No offer verification selected yet
              </h3>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-neutral-600">
                Upload a PDF or DOCX offer letter and click <strong>Verify Offer Letter</strong>, or
                select a saved report below.
              </p>
            </div>
          )}
        </section>
      </div>

      {/* Verification History */}
      <section className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-[#FFFFFF]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E5E5] px-5 py-4">
          <div>
            <h3 className="text-base font-semibold text-[#000000]">Your Verification History</h3>
            <p className="mt-0.5 text-xs text-neutral-500">
              Saved offer letter assessments belonging strictly to your account
            </p>
          </div>
          <span className="font-mono text-xs tabular-nums text-neutral-500">
            {history.length} saved
          </span>
        </div>

        {isLoadingHistory ? (
          <div className="flex items-center justify-center gap-2 py-10 text-sm text-neutral-500">
            <Loader2 className="h-4 w-4 animate-spin text-[#000000]" />
            <span>Loading verification history...</span>
          </div>
        ) : historyError ? (
          <div className="p-6">
            <div className="flex items-start gap-2.5 rounded-md border border-[#E5E5E5] bg-[#F5F5F5] px-4 py-3 text-xs text-neutral-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#000000]" strokeWidth={1.75} />
              <span>{historyError}</span>
            </div>
          </div>
        ) : history.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-neutral-500">
            No offer letter verifications yet. Upload a PDF or DOCX file to begin.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#E5E5E5] bg-[#F5F5F5] font-mono text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                  <th scope="col" className="px-5 py-3">
                    Document
                  </th>
                  <th scope="col" className="px-5 py-3">
                    Score
                  </th>
                  <th scope="col" className="px-5 py-3">
                    Risk Level
                  </th>
                  <th scope="col" className="px-5 py-3">
                    Date
                  </th>
                  <th scope="col" className="px-5 py-3 text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E5] text-sm">
                {history.map((item) => (
                  <tr
                    key={item.id}
                    className={`transition-colors hover:bg-[#FAFAFA] ${
                      activeAnalysis?.id === item.id ? 'bg-[#F5F5F5]' : ''
                    }`}
                  >
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-[#000000]">{item.originalFileName}</p>
                      <p className="text-xs text-neutral-500">
                        {item.extractedDetails?.companyName || 'Company not stated'}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs tabular-nums text-[#000000]">
                      {item.riskScore} / 100
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex rounded px-2 py-0.5 font-mono text-[11px] font-medium ${
                          riskPillStyles[item.riskLevel] || riskPillStyles.Medium
                        }`}
                      >
                        {item.riskLevel}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs whitespace-nowrap text-neutral-600">
                      {formatShortDate(item.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveAnalysis(item);
                          setSearchParams({ offer: item.id }, { replace: true });
                        }}
                        className="cursor-pointer text-xs font-medium text-[#000000] underline-offset-4 hover:underline"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
