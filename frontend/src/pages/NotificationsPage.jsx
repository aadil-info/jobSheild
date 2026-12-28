import {
  AlertCircle,
  Bell,
  Calendar,
  Check,
  CheckCheck,
  Loader2,
  Plus,
  Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import Button from '../components/ui/Button.jsx';
import {
  NOTIFICATION_TYPE_LABELS,
  REMINDER_TYPE_OPTIONS,
} from '../constants/notificationConstants.js';
import { getApiErrorMessage } from '../services/apiClient.js';
import {
  createNotificationRequest,
  deleteNotificationRequest,
  getNotificationsRequest,
  markAllNotificationsReadRequest,
  markNotificationReadRequest,
} from '../services/notificationService.js';

function formatDateTime(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const FILTER_TABS = [
  { key: 'all', label: 'All' },
  { key: 'unread', label: 'Unread' },
  { key: 'reminders', label: 'Reminders' },
];

export default function NotificationsPage() {
  const [filter, setFilter] = useState('all');
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [nowMs, setNowMs] = useState(() => Date.now());

  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [type, setType] = useState('custom_reminder');
  const [scheduledAt, setScheduledAt] = useState('');
  const [formError, setFormError] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const loadNotifications = useCallback(async (selectedFilter) => {
    try {
      const result = await getNotificationsRequest({ filter: selectedFilter, limit: 30 });
      setNotifications(result?.data?.notifications || []);
      setUnreadCount(result?.data?.unreadCount ?? 0);
      setNowMs(Date.now());
      setError('');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load notifications.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function fetchTab() {
      try {
        const result = await getNotificationsRequest({ filter, limit: 30 });
        if (!active) return;
        setNotifications(result?.data?.notifications || []);
        setUnreadCount(result?.data?.unreadCount ?? 0);
        setNowMs(Date.now());
        setError('');
      } catch (err) {
        if (active) {
          setError(getApiErrorMessage(err, 'Unable to load notifications.'));
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    fetchTab();
    return () => {
      active = false;
    };
  }, [filter]);

  async function handleCreateReminder(event) {
    event.preventDefault();
    setFormError('');

    if (title.trim().length < 2) {
      setFormError('Title must be at least 2 characters.');
      return;
    }
    if (message.trim().length < 2) {
      setFormError('Message must be at least 2 characters.');
      return;
    }

    setIsCreating(true);
    try {
      const isoScheduled = scheduledAt ? new Date(scheduledAt).toISOString() : null;
      await createNotificationRequest({
        title: title.trim(),
        message: message.trim(),
        type,
        scheduledAt: isoScheduled,
      });

      setTitle('');
      setMessage('');
      setType('custom_reminder');
      setScheduledAt('');
      setShowForm(false);
      setFilter(isoScheduled ? 'reminders' : 'all');
      await loadNotifications(isoScheduled ? 'reminders' : 'all');
    } catch (err) {
      setFormError(getApiErrorMessage(err, 'Could not create reminder.'));
    } finally {
      setIsCreating(false);
    }
  }

  async function handleMarkRead(id) {
    try {
      await markNotificationReadRequest(id);
      setNotifications((prev) =>
        filter === 'unread'
          ? prev.filter((item) => item.id !== id)
          : prev.map((item) => (item.id === id ? { ...item, isRead: true } : item)),
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to mark notification as read.'));
    }
  }

  async function handleMarkAllRead() {
    try {
      await markAllNotificationsReadRequest();
      setNotifications((prev) =>
        filter === 'unread' ? [] : prev.map((item) => ({ ...item, isRead: true })),
      );
      setUnreadCount(0);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to mark all notifications as read.'));
    }
  }

  async function handleDelete(id) {
    try {
      const target = notifications.find((item) => item.id === id);
      await deleteNotificationRequest(id);
      setNotifications((prev) => prev.filter((item) => item.id !== id));
      if (target && !target.isRead && (!target.scheduledAt || new Date(target.scheduledAt).getTime() <= nowMs)) {
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to delete notification.'));
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-[#000000]">Notifications</h2>
          <p className="mt-1 text-sm text-neutral-600">
            In-app event updates and reminders ({unreadCount} unread).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {unreadCount > 0 && (
            <Button variant="secondary" size="sm" onClick={handleMarkAllRead}>
              <CheckCheck className="h-4 w-4" />
              Mark all as read
            </Button>
          )}
          <Button variant="primary" size="sm" onClick={() => setShowForm((prev) => !prev)}>
            <Plus className="h-4 w-4" />
            New Reminder
          </Button>
        </div>
      </section>

      {/* Reminder Creation Form */}
      {showForm && (
        <section className="rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-6">
          <h3 className="text-base font-semibold text-[#000000]">Create Reminder</h3>
          <p className="mt-0.5 text-xs text-neutral-500">
            Scheduled reminders stay hidden from unread alerts until their scheduled time arrives.
          </p>

          <form onSubmit={handleCreateReminder} noValidate className="mt-4 space-y-4">
            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-md border border-[#000000] bg-[#F5F5F5] px-3 py-2.5 text-xs text-[#000000]"
              >
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="rem-title" className="block text-xs font-medium text-[#000000]">
                  Title *
                </label>
                <input
                  id="rem-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  maxLength={140}
                  placeholder="e.g. Follow up with Acme HR"
                  className="w-full rounded-md border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-2 text-sm text-[#000000] placeholder:text-neutral-400 focus:border-[#000000] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="rem-type" className="block text-xs font-medium text-[#000000]">
                  Type
                </label>
                <select
                  id="rem-type"
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full rounded-md border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-2 text-sm text-[#000000] focus:border-[#000000] focus:outline-none"
                >
                  {REMINDER_TYPE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="rem-message" className="block text-xs font-medium text-[#000000]">
                Message *
              </label>
              <textarea
                id="rem-message"
                rows={2}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={1000}
                placeholder="Add details or notes for this reminder..."
                className="w-full resize-y rounded-md border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-2 text-sm text-[#000000] placeholder:text-neutral-400 focus:border-[#000000] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5 sm:max-w-xs">
              <label htmlFor="rem-date" className="block text-xs font-medium text-[#000000]">
                Reminder date &amp; time (optional)
              </label>
              <input
                id="rem-date"
                type="datetime-local"
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
                className="w-full rounded-md border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-2 text-sm text-[#000000] focus:border-[#000000] focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <Button variant="secondary" size="sm" onClick={() => setShowForm(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm" disabled={isCreating}>
                {isCreating ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Saving...
                  </>
                ) : (
                  'Save Reminder'
                )}
              </Button>
            </div>
          </form>
        </section>
      )}

      {/* Filter tabs */}
      <div
        role="tablist"
        aria-label="Notification filters"
        className="inline-flex rounded-md border border-[#E5E5E5] bg-[#FFFFFF] p-0.5"
      >
        {FILTER_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={filter === tab.key}
            onClick={() => {
              setIsLoading(true);
              setFilter(tab.key);
            }}
            className={`cursor-pointer rounded px-4 py-1.5 text-xs font-medium transition-colors ${
              filter === tab.key
                ? 'bg-[#000000] text-[#FFFFFF]'
                : 'text-neutral-600 hover:text-[#000000]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-[#000000] bg-[#F5F5F5] px-4 py-3 text-xs text-[#000000]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Notifications List */}
      <section className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-[#FFFFFF]">
        {isLoading ? (
          <div className="flex items-center justify-center gap-2 py-14 text-sm text-neutral-500">
            <Loader2 className="h-4 w-4 animate-spin text-[#000000]" />
            <span>Loading notifications...</span>
          </div>
        ) : notifications.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <Bell className="mx-auto h-6 w-6 text-neutral-400" strokeWidth={1.75} />
            <p className="mt-3 text-sm font-semibold text-[#000000]">No notifications here</p>
            <p className="mt-1 text-xs text-neutral-500">
              {filter === 'unread'
                ? 'You are all caught up.'
                : filter === 'reminders'
                  ? 'Create a reminder to stay on top of interviews and follow-ups.'
                  : 'Real notifications will appear when scans, analyses, or reminders trigger.'}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[#E5E5E5]">
            {notifications.map((item) => {
              const isFutureReminder =
                item.scheduledAt && new Date(item.scheduledAt).getTime() > nowMs;
              return (
                <li
                  key={item.id}
                  className={`flex flex-wrap items-start justify-between gap-4 px-5 py-4 transition-colors hover:bg-[#FAFAFA] ${
                    !item.isRead && !isFutureReminder ? 'bg-[#F5F5F5]/60' : ''
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {!item.isRead && !isFutureReminder && (
                        <span
                          className="h-2 w-2 shrink-0 rounded-full bg-[#000000]"
                          aria-label="Unread"
                        />
                      )}
                      <h3 className="text-sm font-semibold text-[#000000]">{item.title}</h3>
                      <span className="rounded border border-[#E5E5E5] bg-[#FFFFFF] px-2 py-0.5 font-mono text-[10px] text-neutral-600">
                        {NOTIFICATION_TYPE_LABELS[item.type] || 'Notification'}
                      </span>
                      {isFutureReminder && (
                        <span className="inline-flex items-center gap-1 rounded border border-[#000000] bg-[#FFFFFF] px-2 py-0.5 font-mono text-[10px] text-[#000000]">
                          <Calendar className="h-3 w-3" />
                          Scheduled
                        </span>
                      )}
                    </div>

                    <p className="mt-1.5 text-sm leading-relaxed text-neutral-700">
                      {item.message}
                    </p>

                    <p className="mt-2 font-mono text-[11px] text-neutral-500">
                      {item.scheduledAt
                        ? `Scheduled for ${formatDateTime(item.scheduledAt)}`
                        : `Created ${formatDateTime(item.createdAt)}`}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    {!item.isRead && (
                      <button
                        type="button"
                        onClick={() => handleMarkRead(item.id)}
                        aria-label={`Mark ${item.title} as read`}
                        className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-md border border-[#E5E5E5] bg-[#FFFFFF] px-2.5 text-xs font-medium text-[#000000] transition-colors hover:border-[#000000]"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Read
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      aria-label={`Delete ${item.title}`}
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[#E5E5E5] bg-[#FFFFFF] text-neutral-600 transition-colors hover:border-[#000000] hover:text-[#000000]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
