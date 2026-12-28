import { AlertCircle, FileText, Info, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ResumeDropzone from '../components/features/resume/ResumeDropzone.jsx';
import ResumeReportCard from '../components/features/resume/ResumeReportCard.jsx';
import Button from '../components/ui/Button.jsx';
import { getApiErrorMessage } from '../services/apiClient.js';
import {
  analyzeResumeRequest,
  deleteResumeAnalysisRequest,
  getResumeHistoryRequest,
} from '../services/resumeService.js';

function formatShortDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function ResumeAnalyzerPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [file, setFile] = useState(null);
  const [fileError, setFileError] = useState('');
  const [targetJobRole, setTargetJobRole] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [activeAnalysis, setActiveAnalysis] = useState(null);
  const [history, setHistory] = useState([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [historyError, setHistoryError] = useState('');
  const [isDeletingId, setIsDeletingId] = useState('');

  useEffect(() => {
    let active = true;
    const requestedId = searchParams.get('analysis');

    async function loadHistory() {
      try {
        const result = await getResumeHistoryRequest({ limit: 20 });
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
          setHistoryError(getApiErrorMessage(error, 'Unable to load resume history.'));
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

  async function handleAnalyze(event) {
    event.preventDefault();
    setSubmitError('');

    if (!file) {
      setFileError('Please upload a PDF or DOCX resume before analyzing.');
      return;
    }

    setIsAnalyzing(true);
    try {
      const result = await analyzeResumeRequest(file, targetJobRole);
      const analysis = result?.data?.analysis;
      if (analysis) {
        setActiveAnalysis(analysis);
        setHistory((prev) => [analysis, ...prev.filter((item) => item.id !== analysis.id)]);
        setSearchParams({ analysis: analysis.id }, { replace: true });
        setFile(null);
        setTargetJobRole('');
      }
    } catch (error) {
      setSubmitError(getApiErrorMessage(error, 'Failed to analyze this resume.'));
    } finally {
      setIsAnalyzing(false);
    }
  }

  async function handleDelete(analysisId) {
    setIsDeletingId(analysisId);
    setSubmitError('');
    try {
      await deleteResumeAnalysisRequest(analysisId);
      setHistory((prev) => prev.filter((item) => item.id !== analysisId));
      if (activeAnalysis?.id === analysisId) {
        setActiveAnalysis(null);
        setSearchParams({}, { replace: true });
      }
    } catch (error) {
      setSubmitError(getApiErrorMessage(error, 'Failed to delete resume analysis.'));
    } finally {
      setIsDeletingId('');
    }
  }

  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-2xl font-semibold tracking-tight text-[#000000]">Resume Analyzer</h2>
        <p className="mt-1.5 max-w-2xl text-sm text-neutral-600">
          Upload a PDF or DOCX resume to receive structured feedback on clarity, skills, sections,
          and estimated ATS readiness. Original files are processed in memory and not stored.
        </p>
      </section>

      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Upload Form */}
        <section className="rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-6 lg:col-span-5">
          <h3 className="text-base font-semibold text-[#000000]">Upload Resume</h3>
          <p className="mt-1 text-xs text-neutral-500">
            Optionally add a target job role for tailored keyword and gap comparison.
          </p>

          <form onSubmit={handleAnalyze} noValidate className="mt-5 space-y-4">
            {submitError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-md border border-[#000000] bg-[#F5F5F5] px-3.5 py-3 text-xs leading-relaxed text-[#000000]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
                <span>{submitError}</span>
              </div>
            )}

            <ResumeDropzone
              file={file}
              onFileChange={setFile}
              error={fileError}
              onError={setFileError}
              disabled={isAnalyzing}
            />

            <div className="space-y-1.5">
              <label htmlFor="target-job-role" className="block text-sm font-medium text-[#000000]">
                Target job role (optional)
              </label>
              <input
                id="target-job-role"
                type="text"
                maxLength={160}
                value={targetJobRole}
                onChange={(e) => setTargetJobRole(e.target.value)}
                disabled={isAnalyzing}
                placeholder="e.g. Frontend Developer"
                className="w-full rounded-md border border-[#E5E5E5] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#000000] placeholder:text-neutral-400 transition-colors focus:border-[#000000] focus:outline-none disabled:opacity-50"
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              disabled={isAnalyzing}
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analyzing resume...
                </>
              ) : (
                <>
                  <FileText className="h-4 w-4" />
                  Analyze Resume
                </>
              )}
            </Button>

            <div className="flex items-start gap-2 rounded-md border border-[#E5E5E5] bg-[#F5F5F5] px-3 py-2.5 text-[11px] leading-relaxed text-neutral-600">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#000000]" strokeWidth={1.75} />
              <span>
                Uploaded file buffers are discarded after parsing. Only structured review results
                and file metadata are saved to your account.
              </span>
            </div>
          </form>
        </section>

        {/* Results Panel */}
        <section className="lg:col-span-7">
          {isAnalyzing ? (
            <div className="flex min-h-[360px] flex-col items-center justify-center rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-10 text-center">
              <Loader2 className="h-6 w-6 animate-spin text-[#000000]" />
              <p className="mt-4 text-sm font-semibold text-[#000000]">Reviewing your resume</p>
              <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-neutral-500">
                Extracting text and evaluating sections, skills, clarity, and estimated ATS
                readiness.
              </p>
            </div>
          ) : activeAnalysis ? (
            <ResumeReportCard
              analysis={activeAnalysis}
              onDelete={handleDelete}
              onAnalyzeAnother={() => {
                setActiveAnalysis(null);
                setSearchParams({}, { replace: true });
                setFile(null);
                setTargetJobRole('');
              }}
              isDeleting={isDeletingId === activeAnalysis.id}
            />
          ) : (
            <div className="flex min-h-[360px] flex-col items-center justify-center rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-10 text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#E5E5E5] bg-[#F5F5F5] text-[#000000]">
                <FileText className="h-5 w-5" strokeWidth={1.75} />
              </div>
              <h3 className="mt-4 text-base font-semibold text-[#000000]">
                No resume report selected yet
              </h3>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-neutral-600">
                Upload a PDF or DOCX resume and click <strong>Analyze Resume</strong>, or select a
                previous report from your history below.
              </p>
            </div>
          )}
        </section>
      </div>

      {/* Saved Resume History */}
      <section className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-[#FFFFFF]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E5E5] px-5 py-4">
          <div>
            <h3 className="text-base font-semibold text-[#000000]">Your Resume History</h3>
            <p className="mt-0.5 text-xs text-neutral-500">
              Saved resume reports belonging strictly to your account
            </p>
          </div>
          <span className="font-mono text-xs tabular-nums text-neutral-500">
            {history.length} saved
          </span>
        </div>

        {isLoadingHistory ? (
          <div className="flex items-center justify-center gap-2 py-10 text-sm text-neutral-500">
            <Loader2 className="h-4 w-4 animate-spin text-[#000000]" />
            <span>Loading resume history...</span>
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
            No resume analyses yet. Upload a PDF or DOCX file to generate your first report.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#E5E5E5] bg-[#F5F5F5] font-mono text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                  <th scope="col" className="px-5 py-3">
                    File
                  </th>
                  <th scope="col" className="px-5 py-3">
                    Target Role
                  </th>
                  <th scope="col" className="px-5 py-3">
                    Est. ATS Score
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
                    <td className="px-5 py-3.5 font-medium text-[#000000]">
                      {item.originalFileName}
                    </td>
                    <td className="px-5 py-3.5 text-neutral-600">
                      {item.targetJobRole || 'General review'}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs tabular-nums text-[#000000]">
                      {item.atsScore} / 100
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs whitespace-nowrap text-neutral-600">
                      {formatShortDate(item.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveAnalysis(item);
                          setSearchParams({ analysis: item.id }, { replace: true });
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
