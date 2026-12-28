import {
  AlertCircle,
  Calendar,
  ExternalLink,
  FolderKanban,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import ApplicationFormModal from '../components/features/applications/ApplicationFormModal.jsx';
import DeleteConfirmModal from '../components/features/applications/DeleteConfirmModal.jsx';
import Button from '../components/ui/Button.jsx';
import {
  APPLICATION_STATUSES,
  STATUS_BADGE_STYLES,
} from '../constants/applicationConstants.js';
import { getApiErrorMessage } from '../services/apiClient.js';
import {
  createApplicationRequest,
  deleteApplicationRequest,
  getApplicationsRequest,
  updateApplicationRequest,
} from '../services/applicationService.js';

function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatDateTime(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function ApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    saved: 0,
    applied: 0,
    assessment: 0,
    interview: 0,
    offer: 0,
    rejected: 0,
  });
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortOrder, setSortOrder] = useState('newest');
  const [page, setPage] = useState(1);

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingApp, setEditingApp] = useState(null);
  const [deletingApp, setDeletingApp] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const refreshList = useCallback(async () => {
    try {
      const result = await getApplicationsRequest({
        search: search.trim(),
        status: statusFilter,
        sort: sortOrder,
        page,
        limit: 15,
      });
      setApplications(result?.data?.applications || []);
      if (result?.data?.stats) setStats(result.data.stats);
      if (result?.data?.pagination) setPagination(result.data.pagination);
      setLoadError('');
    } catch (error) {
      setLoadError(getApiErrorMessage(error, 'Unable to load applications.'));
    } finally {
      setIsLoading(false);
    }
  }, [search, statusFilter, sortOrder, page]);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      try {
        const result = await getApplicationsRequest({
          search: search.trim(),
          status: statusFilter,
          sort: sortOrder,
          page,
          limit: 15,
        });
        if (!active) return;
        setApplications(result?.data?.applications || []);
        if (result?.data?.stats) setStats(result.data.stats);
        if (result?.data?.pagination) setPagination(result.data.pagination);
        setLoadError('');
      } catch (error) {
        if (active) {
          setLoadError(getApiErrorMessage(error, 'Unable to load applications.'));
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }, 200);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, statusFilter, sortOrder, page]);

  async function handleSave(payload, existingId) {
    if (existingId) {
      await updateApplicationRequest(existingId, payload);
    } else {
      await createApplicationRequest(payload);
    }
    await refreshList();
  }

  async function handleConfirmDelete() {
    if (!deletingApp) return;
    setIsDeleting(true);
    try {
      await deleteApplicationRequest(deletingApp.id);
      setDeletingApp(null);
      await refreshList();
    } catch (error) {
      setLoadError(getApiErrorMessage(error, 'Failed to delete application.'));
      setDeletingApp(null);
    } finally {
      setIsDeleting(false);
    }
  }

  const statItems = [
    { label: 'Total', value: stats.total },
    { label: 'Applied', value: stats.applied },
    { label: 'Interviews', value: stats.interview },
    { label: 'Offers', value: stats.offer },
    { label: 'Rejected', value: stats.rejected },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-[#000000]">
            Application Tracker
          </h2>
          <p className="mt-1 text-sm text-neutral-600">
            Track job applications, statuses, interview schedules, and preparation notes.
          </p>
        </div>

        <Button
          variant="primary"
          onClick={() => {
            setEditingApp(null);
            setFormOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Add Application
        </Button>
      </section>

      {/* Real status counts */}
      <section aria-label="Application summary" className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {statItems.map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] px-4 py-3.5"
          >
            <p className="text-xs font-medium text-neutral-600">{item.label}</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#000000]">
              {isLoading ? '...' : loadError ? '—' : item.value}
            </p>
          </div>
        ))}
      </section>

      {/* Filters toolbar */}
      <section className="flex flex-col gap-3 rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Search company, role, location, or recruiter..."
            aria-label="Search applications"
            className="w-full rounded-md border border-[#E5E5E5] bg-[#FFFFFF] py-2 pr-3 pl-9 text-sm text-[#000000] placeholder:text-neutral-400 focus:border-[#000000] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2.5 sm:flex-nowrap">
          <select
            value={statusFilter}
            onChange={(e) => {
              setPage(1);
              setStatusFilter(e.target.value);
            }}
            aria-label="Filter by status"
            className="rounded-md border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-2 text-sm text-[#000000] focus:border-[#000000] focus:outline-none"
          >
            <option value="All">All statuses</option>
            {APPLICATION_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

          <select
            value={sortOrder}
            onChange={(e) => {
              setPage(1);
              setSortOrder(e.target.value);
            }}
            aria-label="Sort by application date"
            className="rounded-md border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-2 text-sm text-[#000000] focus:border-[#000000] focus:outline-none"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </div>
      </section>

      {loadError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-[#000000] bg-[#F5F5F5] px-4 py-3 text-xs text-[#000000]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{loadError}</span>
        </div>
      )}

      {/* Table */}
      <section className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-[#FFFFFF]">
        {isLoading ? (
          <div className="flex items-center justify-center gap-2 py-14 text-sm text-neutral-500">
            <Loader2 className="h-4 w-4 animate-spin text-[#000000]" />
            <span>Loading applications...</span>
          </div>
        ) : applications.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <FolderKanban className="mx-auto h-6 w-6 text-neutral-400" strokeWidth={1.75} />
            <p className="mt-3 text-sm font-semibold text-[#000000]">
              {search || statusFilter !== 'All'
                ? 'No applications match your filters'
                : 'No applications tracked yet'}
            </p>
            <p className="mt-1 text-xs text-neutral-500">
              {search || statusFilter !== 'All'
                ? 'Try clearing your search term or status filter.'
                : 'Add your first opportunity to track progress and interview schedules.'}
            </p>
            {!search && statusFilter === 'All' && (
              <Button
                variant="primary"
                size="sm"
                className="mt-4"
                onClick={() => {
                  setEditingApp(null);
                  setFormOpen(true);
                }}
              >
                <Plus className="h-4 w-4" />
                Add Application
              </Button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#E5E5E5] bg-[#F5F5F5] font-mono text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                  <th scope="col" className="px-5 py-3">
                    Role &amp; Company
                  </th>
                  <th scope="col" className="px-5 py-3">
                    Location
                  </th>
                  <th scope="col" className="px-5 py-3">
                    Status
                  </th>
                  <th scope="col" className="px-5 py-3">
                    Applied
                  </th>
                  <th scope="col" className="px-5 py-3">
                    Interview
                  </th>
                  <th scope="col" className="px-5 py-3 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E5] text-sm">
                {applications.map((app) => (
                  <tr key={app.id} className="transition-colors hover:bg-[#FAFAFA]">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1.5">
                        <p className="font-medium text-[#000000]">{app.jobTitle}</p>
                        {app.jobUrl && (
                          <a
                            href={app.jobUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open job posting for ${app.jobTitle}`}
                            className="text-neutral-400 transition-colors hover:text-[#000000]"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                      <p className="text-xs text-neutral-500">
                        {app.companyName}
                        {app.salaryRange ? ` · ${app.salaryRange}` : ''}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="text-xs text-[#000000]">{app.jobLocation}</p>
                      <p className="text-[11px] text-neutral-500">{app.jobType}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex rounded px-2 py-0.5 font-mono text-[11px] font-medium ${
                          STATUS_BADGE_STYLES[app.status] || STATUS_BADGE_STYLES.Saved
                        }`}
                      >
                        {app.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs whitespace-nowrap text-neutral-600">
                      {formatDate(app.applicationDate)}
                    </td>
                    <td className="px-5 py-3.5">
                      {app.interviewDate ? (
                        <div className="text-xs">
                          <p className="flex items-center gap-1 font-mono text-[#000000]">
                            <Calendar className="h-3 w-3 shrink-0" />
                            {formatDateTime(app.interviewDate)}
                          </p>
                          {app.interviewMeetingLink && (
                            <a
                              href={app.interviewMeetingLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-neutral-600 underline underline-offset-2 hover:text-[#000000]"
                            >
                              Join link
                            </a>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-neutral-400">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingApp(app);
                            setFormOpen(true);
                          }}
                          aria-label={`Edit ${app.jobTitle}`}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[#E5E5E5] text-neutral-600 transition-colors hover:border-[#000000] hover:text-[#000000]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingApp(app)}
                          aria-label={`Delete ${app.jobTitle}`}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[#E5E5E5] text-neutral-600 transition-colors hover:border-[#000000] hover:text-[#000000]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-[#E5E5E5] px-5 py-3 text-xs text-neutral-600">
            <span>
              Page {pagination.page} of {pagination.totalPages} ({pagination.total} matching)
            </span>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((prev) => Math.max(1, prev - 1))}
              >
                Previous
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((prev) => prev + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </section>

      <ApplicationFormModal
        isOpen={formOpen}
        application={editingApp}
        onClose={() => {
          setFormOpen(false);
          setEditingApp(null);
        }}
        onSave={handleSave}
      />

      <DeleteConfirmModal
        application={deletingApp}
        onCancel={() => setDeletingApp(null)}
        onConfirm={handleConfirmDelete}
        isDeleting={isDeleting}
      />
    </div>
  );
}
