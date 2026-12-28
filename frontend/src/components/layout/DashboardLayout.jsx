import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { DASHBOARD_NAV_ITEMS } from '../../constants/dashboardData.js';
import { useAuth } from '../../hooks/useAuth.js';
import DashboardSidebar from './DashboardSidebar.jsx';
import DashboardTopbar from './DashboardTopbar.jsx';

export default function DashboardLayout() {
  const { user, openLogoutModal, isLoggingOut } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeNav =
    DASHBOARD_NAV_ITEMS.find((item) =>
      item.end ? location.pathname === item.to : location.pathname.startsWith(item.to),
    ) || DASHBOARD_NAV_ITEMS[0];

  function handleLogout() {
    setMobileOpen(false);
    openLogoutModal();
  }

  return (
    <div className="min-h-screen bg-[#F5F5F5] text-[#000000]">
      <DashboardSidebar
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onLogout={handleLogout}
        isLoggingOut={isLoggingOut}
      />

      <div className="flex min-h-screen min-w-0 flex-col lg:pl-64">
        <DashboardTopbar
          title={activeNav.title}
          user={user}
          onOpenMobileMenu={() => setMobileOpen(true)}
          onLogout={handleLogout}
          isLoggingOut={isLoggingOut}
        />

        <main className="mx-auto w-full min-w-0 max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
