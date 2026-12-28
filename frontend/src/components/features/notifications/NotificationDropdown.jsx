import { Bell, CheckCheck, Loader2 } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { NOTIFICATION_TYPE_LABELS } from '../../../constants/notificationConstants.js';
import {
  getNotificationsRequest,
  markAllNotificationsReadRequest,
  markNotificationReadRequest,
} from '../../../services/notificationService.js';

function formatRelativeTime(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function NotificationDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const ref = useRef(null);

  const loadNotifications = useCallback(async ({ showSpinner = false } = {}) => {
    if (showSpinner) setIsLoading(true);
    try {
      const result = await getNotificationsRequest({ filter: 'all', limit: 5 });
      setItems(result?.data?.notifications || []);
      setUnreadCount(result?.data?.unreadCount ?? 0);
    } catch {
      // Keep UI calm if backend or DB is temporarily unreachable.
    } finally {
      if (showSpinner) setIsLoading(false);
      setHasLoaded(true);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function initialFetch() {
      try {
        const result = await getNotificationsRequest({ filter: 'all', limit: 5 });
        if (active) {
          setItems(result?.data?.notifications || []);
          setUnreadCount(result?.data?.unreadCount ?? 0);
          setHasLoaded(true);
        }
      } catch {
        if (active) setHasLoaded(true);
      }
    }

    initialFetch();
    const timer = setInterval(initialFetch, 60000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    function handleClickOutside(event) {
      if (ref.current && !ref.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  async function handleToggle() {
    const nextOpen = !isOpen;
    setIsOpen(nextOpen);
    if (nextOpen) {
      await loadNotifications({ showSpinner: !hasLoaded });
    }
  }

  async function handleMarkRead(id) {
    try {
      await markNotificationReadRequest(id);
      setItems((prev) => prev.map((item) => (item.id === id ? { ...item, isRead: true } : item)));
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch {
      // Ignore transient failure silently in compact dropdown.
    }
  }

  async function handleMarkAllRead() {
    try {
      await markAllNotificationsReadRequest();
      setItems((prev) => prev.map((item) => ({ ...item, isRead: true })));
      setUnreadCount(0);
    } catch {
      // Ignore transient failure silently in compact dropdown.
    }
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={handleToggle}
        aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        className="relative inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-[#E5E5E5] bg-[#FFFFFF] text-[#000000] transition-colors hover:border-[#000000]"
      >
        <Bell className="h-4 w-4" strokeWidth={1.75} />
        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#000000] px-1 font-mono text-[10px] font-semibold text-[#FFFFFF]">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          role="menu"
          className="absolute top-full right-0 mt-2 w-80 overflow-hidden rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] shadow-[0_4px_16px_rgba(0,0,0,0.08)] sm:w-96"
        >
          <div className="flex items-center justify-between border-b border-[#E5E5E5] px-4 py-3">
            <div className="flex items-center gap-2">
              <p className="text-sm font-semibold text-[#000000]">Notifications</p>
              {unreadCount > 0 && (
                <span className="rounded bg-[#F5F5F5] px-1.5 py-0.5 font-mono text-[10px] text-neutral-700">
                  {unreadCount} unread
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-[#000000] hover:underline"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto">
            {isLoading ? (
              <div className="flex items-center justify-center gap-2 py-8 text-xs text-neutral-500">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#000000]" />
                <span>Loading...</span>
              </div>
            ) : items.length === 0 ? (
              <div className="px-4 py-8 text-center text-xs text-neutral-500">
                No notifications yet. Events and due reminders will appear here.
              </div>
            ) : (
              <ul className="divide-y divide-[#E5E5E5]">
                {items.map((item) => (
                  <li
                    key={item.id}
                    className={`px-4 py-3 transition-colors hover:bg-[#FAFAFA] ${
                      !item.isRead ? 'bg-[#F5F5F5]/60' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          {!item.isRead && (
                            <span
                              className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#000000]"
                              aria-label="Unread"
                            />
                          )}
                          <p className="truncate text-xs font-semibold text-[#000000]">
                            {item.title}
                          </p>
                        </div>
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-neutral-600">
                          {item.message}
                        </p>
                        <p className="mt-1.5 font-mono text-[10px] text-neutral-500">
                          {NOTIFICATION_TYPE_LABELS[item.type] || 'Notification'} ·{' '}
                          {formatRelativeTime(item.createdAt)}
                        </p>
                      </div>

                      {!item.isRead && (
                        <button
                          type="button"
                          onClick={() => handleMarkRead(item.id)}
                          className="shrink-0 cursor-pointer text-[11px] font-medium text-[#000000] underline-offset-2 hover:underline"
                        >
                          Read
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="border-t border-[#E5E5E5] bg-[#FAFAFA] px-4 py-2.5 text-center">
            <Link
              to="/dashboard/notifications"
              onClick={() => setIsOpen(false)}
              className="text-xs font-medium text-[#000000] hover:underline"
            >
              View all notifications &amp; reminders
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
