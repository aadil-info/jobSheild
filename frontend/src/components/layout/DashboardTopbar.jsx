import { ChevronDown, Loader2, LogOut, Menu, Settings, User } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import NotificationDropdown from '../features/notifications/NotificationDropdown.jsx';
import UserAvatar from '../ui/UserAvatar.jsx';

export default function DashboardTopbar({ title, user, onOpenMobileMenu, onLogout, isLoggingOut }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const displayName = user?.name || 'User';

  return (
    <header className="sticky top-0 z-30 border-b border-[#E5E5E5] bg-[#FFFFFF]">
      <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#E5E5E5] bg-[#FFFFFF] text-[#000000] transition-colors hover:border-[#000000] lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-4 w-4" />
          </button>
          <h1 className="truncate text-base font-semibold tracking-tight text-[#000000] sm:text-lg">
            {title}
          </h1>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          <NotificationDropdown />
          <div className="relative flex shrink-0 items-center gap-3" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex cursor-pointer items-center gap-2.5 rounded-md border border-[#E5E5E5] bg-[#FFFFFF] px-2.5 py-1.5 text-left transition-colors hover:border-[#000000]"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            aria-label="Account menu"
          >
            <UserAvatar name={displayName} avatarUrl={user?.avatarUrl} size="sm" />
            <span className="hidden max-w-[140px] truncate text-sm font-medium text-[#000000] sm:inline">
              {displayName}
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-neutral-500" />
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute top-full right-0 mt-2 w-60 overflow-hidden rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] shadow-[0_4px_16px_rgba(0,0,0,0.06)]"
            >
              <div className="border-b border-[#E5E5E5] px-4 py-3">
                <p className="truncate text-sm font-semibold text-[#000000]">{displayName}</p>
                {user?.email && (
                  <p className="mt-0.5 truncate text-xs text-neutral-500">{user.email}</p>
                )}
              </div>

              <div className="p-1.5">
                <Link
                  to="/profile"
                  role="menuitem"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-neutral-700 transition-colors hover:bg-[#F5F5F5] hover:text-[#000000]"
                >
                  <User className="h-4 w-4 text-neutral-500" strokeWidth={1.75} />
                  <span>Profile</span>
                </Link>

                <Link
                  to="/settings"
                  role="menuitem"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-neutral-700 transition-colors hover:bg-[#F5F5F5] hover:text-[#000000]"
                >
                  <Settings className="h-4 w-4 text-neutral-500" strokeWidth={1.75} />
                  <span>Settings</span>
                </Link>

                <button
                  type="button"
                  role="menuitem"
                  disabled={isLoggingOut}
                  onClick={() => {
                    setMenuOpen(false);
                    onLogout();
                  }}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-md px-3 py-2 text-sm text-neutral-700 transition-colors hover:bg-[#F5F5F5] hover:text-[#000000] disabled:pointer-events-none disabled:opacity-50"
                >
                  {isLoggingOut ? (
                    <Loader2 className="h-4 w-4 animate-spin text-neutral-500" />
                  ) : (
                    <LogOut className="h-4 w-4 text-neutral-500" strokeWidth={1.75} />
                  )}
                  <span>{isLoggingOut ? 'Signing out...' : 'Logout'}</span>
                </button>
              </div>
            </div>
          )}
          </div>
        </div>
      </div>
    </header>
  );
}
