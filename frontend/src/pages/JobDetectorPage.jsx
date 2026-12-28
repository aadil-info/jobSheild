import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, Info, Loader2, ShieldAlert } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useSearchParams } from 'react-router-dom';
import ScanResultCard from '../components/features/job-detector/ScanResultCard.jsx';
import Button from '../components/ui/Button.jsx';
import FormField from '../components/ui/FormField.jsx';
import { getApiErrorMessage, getApiFieldErrors } from '../services/apiClient.js';
import {
  analyzeJobRequest,
  deleteJobScanRequest,
  getMyJobScansRequest,
} from '../services/jobScanService.js';
import { analyzeJobSchema } from '../utils/jobScanValidation.js';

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

export default function JobDetectorPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeScan, setActiveScan] = useState(null);
  const [history, setHistory] = useState([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [historyError, setHistoryError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [isDeletingId, setIsDeletingId] = useState('');

  const {
    register,
    handleSubmit,
    setError,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(analyzeJobSchema),
    defaultValues: {
      jobTitle: '',
      companyName: '',
      jobDescription: '',
      jobUrl: '',
      recruiterEmail: '',
    },
  });

  const descriptionValue = useWatch({ control, name: 'jobDescription', defaultValue: '' });

  useEffect(() => {
    let active = true;
    const requestedScanId = searchParams.get('scan');

    async function fetchInitialHistory() {
      try {
        const result = await getMyJobScansRequest({ limit: 20 });
        if (!active) return;
        const scans = result?.data?.scans || [];
        setHistory(scans);

        if (requestedScanId) {
          const match = scans.find((item) => item.id === requestedScanId);
          if (match) {
            setActiveScan(match);
          }
        }
      } catch (error) {
        if (active) {
          setHistoryError(getApiErrorMessage(error, 'Unable to load scan history.'));
        }
      } finally {
        if (active) {
          setIsLoadingHistory(false);
        }
      }
    }

    fetchInitialHistory();
    return () => {
      active = false;
    };
    // Run only on mount so clicking a scan row does not refetch history.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function onSubmit(values) {
    setSubmitError('');

    try {
      const result = await analyzeJobRequest(values);
      const scan = result?.data?.scan;
      if (scan) {
        setActiveScan(scan);
        setHistory((prev) => [scan, ...prev.filter((item) => item.id !== scan.id)]);
        setSearchParams({ scan: scan.id }, { replace: true });
        reset();
      }
    } catch (error) {
      const fieldErrors = getApiFieldErrors(error);
      if (fieldErrors) {
        Object.entries(fieldErrors).forEach(([field, message]) => {
          setError(field, { type: 'server', message });
        });
      }
      setSubmitError(getApiErrorMessage(error, 'Failed to analyze this job posting.'));
    }
  }

  async function handleDeleteScan(scanId) {
    setIsDeletingId(scanId);
    setSubmitError('');
    try {
      await deleteJobScanRequest(scanId);
      setHistory((prev) => prev.filter((item) => item.id !== scanId));
      if (activeScan?.id === scanId) {
        setActiveScan(null);
        setSearchParams({}, { replace: true });
      }
    } catch (error) {
      setSubmitError(getApiErrorMessage(error, 'Failed to delete scan.'));
    } finally {
      setIsDeletingId('');
    }
  }

  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-2xl font-semibold tracking-tight text-[#000000]">
          Job Scam Detector
        </h2>
        <p className="mt-1.5 max-w-2xl text-sm text-neutral-600">
          Submit a job posting to receive a preliminary AI-assisted risk assessment based on the
          details you provide. Always verify employers independently.
        </p>
      </section>

      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Input Form */}
        <section className="rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-6 lg:col-span-5">
          <h3 className="text-base font-semibold text-[#000000]">Posting Details</h3>
          <p className="mt-1 text-xs text-neutral-500">
            Required fields are checked for common scam and consistency signals.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-5 space-y-4">
            {submitError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-md border border-[#000000] bg-[#F5F5F5] px-3.5 py-3 text-xs leading-relaxed text-[#000000]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
                <span>{submitError}</span>
              </div>
            )}

            <FormField
              id="job-title"
              label="Job title"
              placeholder="e.g. Frontend Developer"
              error={errors.jobTitle?.message}
              registration={register('jobTitle')}
            />

            <FormField
              id="company-name"
              label="Company name"
              placeholder="e.g. Acme Technologies"
              error={errors.companyName?.message}
              registration={register('companyName')}
            />

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="job-description" className="block text-sm font-medium text-[#000000]">
                  Job description
                </label>
                <span className="font-mono text-[10px] tabular-nums text-neutral-500">
                  {descriptionValue.length} / 12000
                </span>
              </div>
              <textarea
                id="job-description"
                rows={7}
                placeholder="Paste the full job description, pay details, responsibilities, and any recruiter instructions..."
                aria-invalid={Boolean(errors.jobDescription)}
                aria-describedby={errors.jobDescription ? 'job-description-error' : undefined}
                className={`w-full resize-y rounded-md border bg-[#FFFFFF] px-3.5 py-2.5 text-sm leading-relaxed text-[#000000] placeholder:text-neutral-400 transition-colors focus:border-[#000000] focus:outline-none ${
                  errors.jobDescription ? 'border-[#000000]' : 'border-[#E5E5E5]'
                }`}
                {...register('jobDescription')}
              />
              {errors.jobDescription && (
                <p id="job-description-error" role="alert" className="text-xs font-medium text-[#000000]">
                  {errors.jobDescription.message}
                </p>
              )}
            </div>

            <FormField
              id="job-url"
              label="Job posting URL (optional)"
              type="url"
              placeholder="https://company.com/careers/role"
              error={errors.jobUrl?.message}
              registration={register('jobUrl')}
            />

            <FormField
              id="recruiter-email"
              label="Recruiter email (optional)"
              type="email"
              placeholder="recruiter@company.com"
              error={errors.recruiterEmail?.message}
              registration={register('recruiterEmail')}
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analyzing job...
                </>
              ) : (
                <>
                  <ShieldAlert className="h-4 w-4" />
                  Analyze Job
                </>
              )}
            </Button>

            <div className="flex items-start gap-2 rounded-md border border-[#E5E5E5] bg-[#F5F5F5] px-3 py-2.5 text-[11px] leading-relaxed text-neutral-600">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#000000]" strokeWidth={1.75} />
              <span>
                Submitted text is treated strictly as untrusted data and analyzed for preliminary
                risk indicators only.
              </span>
            </div>
          </form>
        </section>

        {/* Result Panel */}
        <section className="lg:col-span-7">
          {isSubmitting ? (
            <div className="flex min-h-[360px] flex-col items-center justify-center rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-10 text-center">
              <Loader2 className="h-6 w-6 animate-spin text-[#000000]" />
              <p className="mt-4 text-sm font-semibold text-[#000000]">
                Running preliminary risk analysis
              </p>
              <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-neutral-500">
                Checking salary claims, fee requests, email domain consistency, vague terms, and
                suspicious links.
              </p>
            </div>
          ) : activeScan ? (
            <ScanResultCard
              scan={activeScan}
              onDelete={handleDeleteScan}
              onAnalyzeAnother={() => {
                setActiveScan(null);
                setSearchParams({}, { replace: true });
                reset();
                document.getElementById('job-title')?.focus();
              }}
              isDeleting={isDeletingId === activeScan.id}
            />
          ) : (
            <div className="flex min-h-[360px] flex-col items-center justify-center rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-10 text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#E5E5E5] bg-[#F5F5F5] text-[#000000]">
                <ShieldAlert className="h-5 w-5" strokeWidth={1.75} />
              </div>
              <h3 className="mt-4 text-base font-semibold text-[#000000]">
                No scan selected yet
              </h3>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-neutral-600">
                Fill in the job posting details and click <strong>Analyze Job</strong> to generate
                a preliminary risk report, or select a past scan below.
              </p>
            </div>
          )}
        </section>
      </div>

      {/* Scan History */}
      <section className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-[#FFFFFF]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E5E5] px-5 py-4">
          <div>
            <h3 className="text-base font-semibold text-[#000000]">Your Scan History</h3>
            <p className="mt-0.5 text-xs text-neutral-500">
              Saved assessments belonging strictly to your account
            </p>
          </div>
          <span className="font-mono text-xs tabular-nums text-neutral-500">
            {history.length} saved
          </span>
        </div>

        {isLoadingHistory ? (
          <div className="flex items-center justify-center gap-2 py-10 text-sm text-neutral-500">
            <Loader2 className="h-4 w-4 animate-spin text-[#000000]" />
            <span>Loading scan history...</span>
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
            No saved scans yet. Your analyzed job postings will appear here.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#E5E5E5] bg-[#F5F5F5] font-mono text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                  <th scope="col" className="px-5 py-3">
                    Job Posting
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
                      activeScan?.id === item.id ? 'bg-[#F5F5F5]' : ''
                    }`}
                  >
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-[#000000]">{item.jobTitle}</p>
                      <p className="text-xs text-neutral-500">{item.companyName}</p>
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
                          setActiveScan(item);
                          setSearchParams({ scan: item.id }, { replace: true });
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
