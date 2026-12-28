import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, Calendar, Loader2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { APPLICATION_STATUSES, JOB_TYPES } from '../../../constants/applicationConstants.js';
import { getApiErrorMessage, getApiFieldErrors } from '../../../services/apiClient.js';
import { applicationSchema } from '../../../utils/applicationValidation.js';
import Button from '../../ui/Button.jsx';

function toDateInputValue(iso) {
  if (!iso) {
    return new Date().toISOString().slice(0, 10);
  }
  return new Date(iso).toISOString().slice(0, 10);
}

function toDateTimeLocalValue(iso) {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60 * 1000);
  return local.toISOString().slice(0, 16);
}

function buildDefaults(application) {
  return {
    companyName: application?.companyName || '',
    jobTitle: application?.jobTitle || '',
    jobDescription: application?.jobDescription || '',
    jobLocation: application?.jobLocation || '',
    jobType: application?.jobType || 'Remote',
    jobUrl: application?.jobUrl || '',
    salaryRange: application?.salaryRange || '',
    applicationDate: toDateInputValue(application?.applicationDate),
    status: application?.status || 'Saved',
    recruiterName: application?.recruiterName || '',
    recruiterEmail: application?.recruiterEmail || '',
    interviewDate: toDateTimeLocalValue(application?.interviewDate),
    interviewMeetingLink: application?.interviewMeetingLink || '',
    interviewNotes: application?.interviewNotes || '',
    notes: application?.notes || '',
  };
}

const inputBase =
  'w-full rounded-md border bg-[#FFFFFF] px-3 py-2 text-sm text-[#000000] placeholder:text-neutral-400 transition-colors focus:border-[#000000] focus:outline-none';

export default function ApplicationFormModal({ isOpen, application, onClose, onSave }) {
  const isEditing = Boolean(application);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(applicationSchema),
    defaultValues: buildDefaults(application),
  });

  useEffect(() => {
    if (isOpen) {
      reset(buildDefaults(application));
    }
  }, [isOpen, application, reset]);

  useEffect(() => {
    if (!isOpen) return undefined;
    function handleKeyDown(event) {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  async function onSubmit(values) {
    setServerError('');
    const payload = {
      ...values,
      interviewDate: values.interviewDate ? new Date(values.interviewDate).toISOString() : null,
    };

    try {
      await onSave(payload, application?.id);
      onClose();
    } catch (error) {
      const fieldErrors = getApiFieldErrors(error);
      if (fieldErrors) {
        Object.entries(fieldErrors).forEach(([field, message]) => {
          setError(field, { type: 'server', message });
        });
      }
      setServerError(getApiErrorMessage(error, 'Failed to save application.'));
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#000000]/40 p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="application-modal-title"
    >
      <div className="my-8 w-full max-w-2xl rounded-xl border border-[#E5E5E5] bg-[#FFFFFF]">
        <div className="flex items-center justify-between border-b border-[#E5E5E5] px-6 py-4">
          <div>
            <h2
              id="application-modal-title"
              className="text-lg font-semibold tracking-tight text-[#000000]"
            >
              {isEditing ? 'Edit Application' : 'Add New Application'}
            </h2>
            <p className="mt-0.5 text-xs text-neutral-500">
              Track role details, recruiter contacts, and interview preparation notes.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[#E5E5E5] text-neutral-600 transition-colors hover:border-[#000000] hover:text-[#000000] disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="max-h-[75vh] overflow-y-auto p-6">
          {serverError && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-md border border-[#000000] bg-[#F5F5F5] px-3.5 py-3 text-xs text-[#000000]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          <div className="space-y-6">
            {/* Core details */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="app-company" className="block text-xs font-medium text-[#000000]">
                  Company name *
                </label>
                <input
                  id="app-company"
                  placeholder="e.g. Acme Corp"
                  className={`${inputBase} ${errors.companyName ? 'border-[#000000]' : 'border-[#E5E5E5]'}`}
                  {...register('companyName')}
                />
                {errors.companyName && (
                  <p className="text-xs font-medium text-[#000000]">{errors.companyName.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="app-title" className="block text-xs font-medium text-[#000000]">
                  Job title *
                </label>
                <input
                  id="app-title"
                  placeholder="e.g. Software Engineer"
                  className={`${inputBase} ${errors.jobTitle ? 'border-[#000000]' : 'border-[#E5E5E5]'}`}
                  {...register('jobTitle')}
                />
                {errors.jobTitle && (
                  <p className="text-xs font-medium text-[#000000]">{errors.jobTitle.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="app-location" className="block text-xs font-medium text-[#000000]">
                  Job location *
                </label>
                <input
                  id="app-location"
                  placeholder="e.g. Bengaluru, India"
                  className={`${inputBase} ${errors.jobLocation ? 'border-[#000000]' : 'border-[#E5E5E5]'}`}
                  {...register('jobLocation')}
                />
                {errors.jobLocation && (
                  <p className="text-xs font-medium text-[#000000]">{errors.jobLocation.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="app-type" className="block text-xs font-medium text-[#000000]">
                  Job type *
                </label>
                <select
                  id="app-type"
                  className={`${inputBase} border-[#E5E5E5]`}
                  {...register('jobType')}
                >
                  {JOB_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label htmlFor="app-url" className="block text-xs font-medium text-[#000000]">
                  Job application URL *
                </label>
                <input
                  id="app-url"
                  type="url"
                  placeholder="https://company.com/careers/role"
                  className={`${inputBase} ${errors.jobUrl ? 'border-[#000000]' : 'border-[#E5E5E5]'}`}
                  {...register('jobUrl')}
                />
                {errors.jobUrl && (
                  <p className="text-xs font-medium text-[#000000]">{errors.jobUrl.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="app-date" className="block text-xs font-medium text-[#000000]">
                  Application date *
                </label>
                <input
                  id="app-date"
                  type="date"
                  className={`${inputBase} ${errors.applicationDate ? 'border-[#000000]' : 'border-[#E5E5E5]'}`}
                  {...register('applicationDate')}
                />
                {errors.applicationDate && (
                  <p className="text-xs font-medium text-[#000000]">{errors.applicationDate.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="app-status" className="block text-xs font-medium text-[#000000]">
                  Current status *
                </label>
                <select
                  id="app-status"
                  className={`${inputBase} border-[#E5E5E5]`}
                  {...register('status')}
                >
                  {APPLICATION_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="app-salary" className="block text-xs font-medium text-[#000000]">
                  Salary range (optional)
                </label>
                <input
                  id="app-salary"
                  placeholder="e.g. $90k – $110k"
                  className={`${inputBase} border-[#E5E5E5]`}
                  {...register('salaryRange')}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="app-recruiter-name" className="block text-xs font-medium text-[#000000]">
                  Recruiter name (optional)
                </label>
                <input
                  id="app-recruiter-name"
                  placeholder="e.g. Priya Sharma"
                  className={`${inputBase} border-[#E5E5E5]`}
                  {...register('recruiterName')}
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label htmlFor="app-recruiter-email" className="block text-xs font-medium text-[#000000]">
                  Recruiter email (optional)
                </label>
                <input
                  id="app-recruiter-email"
                  type="email"
                  placeholder="recruiter@company.com"
                  className={`${inputBase} ${errors.recruiterEmail ? 'border-[#000000]' : 'border-[#E5E5E5]'}`}
                  {...register('recruiterEmail')}
                />
                {errors.recruiterEmail && (
                  <p className="text-xs font-medium text-[#000000]">{errors.recruiterEmail.message}</p>
                )}
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label htmlFor="app-description" className="block text-xs font-medium text-[#000000]">
                  Job description (optional)
                </label>
                <textarea
                  id="app-description"
                  rows={3}
                  placeholder="Key requirements or summary..."
                  className={`${inputBase} resize-y border-[#E5E5E5]`}
                  {...register('jobDescription')}
                />
              </div>
            </div>

            {/* Interview Scheduling */}
            <div className="rounded-lg border border-[#E5E5E5] bg-[#F5F5F5] p-4">
              <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#000000]">
                <Calendar className="h-3.5 w-3.5" strokeWidth={1.75} />
                Interview Scheduling (Optional)
              </h3>
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="app-interview-date" className="block text-xs font-medium text-[#000000]">
                    Interview date &amp; time
                  </label>
                  <input
                    id="app-interview-date"
                    type="datetime-local"
                    className={`${inputBase} border-[#E5E5E5]`}
                    {...register('interviewDate')}
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="app-meeting-link" className="block text-xs font-medium text-[#000000]">
                    Meeting link
                  </label>
                  <input
                    id="app-meeting-link"
                    type="url"
                    placeholder="https://meet.example.com/..."
                    className={`${inputBase} ${errors.interviewMeetingLink ? 'border-[#000000]' : 'border-[#E5E5E5]'}`}
                    {...register('interviewMeetingLink')}
                  />
                  {errors.interviewMeetingLink && (
                    <p className="text-xs font-medium text-[#000000]">
                      {errors.interviewMeetingLink.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <label htmlFor="app-interview-notes" className="block text-xs font-medium text-[#000000]">
                    Interview preparation notes
                  </label>
                  <textarea
                    id="app-interview-notes"
                    rows={2}
                    placeholder="Topics to review, questions to ask the interviewer..."
                    className={`${inputBase} resize-y border-[#E5E5E5]`}
                    {...register('interviewNotes')}
                  />
                </div>
              </div>
            </div>

            {/* General Notes */}
            <div className="space-y-1.5">
              <label htmlFor="app-notes" className="block text-xs font-medium text-[#000000]">
                Notes (optional)
              </label>
              <textarea
                id="app-notes"
                rows={2}
                placeholder="Referral context, follow-up reminders, or scan findings..."
                className={`${inputBase} resize-y border-[#E5E5E5]`}
                {...register('notes')}
              />
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-[#E5E5E5] pt-4">
            <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : isEditing ? (
                'Save Changes'
              ) : (
                'Add Application'
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
