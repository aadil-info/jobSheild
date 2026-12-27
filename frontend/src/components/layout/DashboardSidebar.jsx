import { Loader2, LogOut, X } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { DASHBOARD_NAV_ITEMS } from '../../constants/dashboardData.js';
import Logo from '../ui/Logo.jsx';

function SidebarContent({ onNavigate, onLogout, isLoggingOut, onClose }) {
  return (
    <div className="flex h-full flex-col bg-[#FFFFFF]">
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-[#E5E5E5] px-5">
        <Logo compact />
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E5E5] text-[#000000] transition-colors hover:border-[#000000] lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Dashboard navigation">
        {DASHBOARD_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onNavigate}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors duration-150 ${
                  isActive
                    ? 'bg-[#000000] text-[#FFFFFF]'
                    : 'text-neutral-600 hover:bg-[#F5F5F5] hover:text-[#000000]'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="shrink-0 border-t border-[#E5E5E5] p-3">
        <button
          type="button"
          onClick={onLogout}
          disabled={isLoggingOut}
          className="flex w-full cursor-pointer items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-neutral-700 transition-colors hover:bg-[#F5F5F5] hover:text-[#000000] disabled:pointer-events-none disabled:opacity-50"
        >
          {isLoggingOut ? (
            <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
          ) : (
            <LogOut className="h-4 w-4 shrink-0" strokeWidth={1.75} />
          )}
          <span>{isLoggingOut ? 'Signing out...' : 'Logout'}</span>
        </button>
      </div>
    </div>
  );
}

export default function DashboardSidebar({ mobileOpen, onCloseMobile, onLogout, isLoggingOut }) {
  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[#E5E5E5] bg-[#FFFFFF] lg:fixed lg:inset-y-0 lg:left-0 lg:block">
        <SidebarContent onLogout={onLogout} isLoggingOut={isLoggingOut} />
      </aside>

      {/* Mobile slide-over sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div
            className="fixed inset-0 bg-[#000000]/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 w-72 max-w-[85vw] border-r border-[#E5E5E5] bg-[#FFFFFF]">
            <SidebarContent
              onNavigate={onCloseMobile}
              onLogout={onLogout}
              isLoggingOut={isLoggingOut}
              onClose={onCloseMobile}
            />
          </aside>
        </div>
      )}
    </>
  );
}
