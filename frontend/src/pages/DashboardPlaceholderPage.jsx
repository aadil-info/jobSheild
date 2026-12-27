import { CheckCircle2, Loader2, LogOut } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button.jsx';
import Logo from '../components/ui/Logo.jsx';
import { useAuth } from '../hooks/useAuth.js';

export default function DashboardPlaceholderPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await logout();
      navigate('/login', { replace: true });
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F5F5F5] text-[#000000]">
      <header className="border-b border-[#E5E5E5] bg-[#FFFFFF]">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Logo />
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-neutral-600 sm:inline">{user?.email}</span>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleLogout}
              disabled={isLoggingOut}
            >
              {isLoggingOut ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing out...
                </>
              ) : (
                <>
                  <LogOut className="h-4 w-4" />
                  Logout
                </>
              )}
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E5E5E5] bg-[#F5F5F5] px-3 py-1">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#000000]" strokeWidth={2} />
            <span className="font-mono text-[11px] font-medium text-neutral-700">
              Authenticated Session Active
            </span>
          </div>

          <h1 className="mt-5 text-2xl font-semibold tracking-tight text-[#000000] sm:text-3xl">
            Welcome, {user?.name || 'User'}
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-neutral-600">
            This protected route confirms your authentication flow and httpOnly cookie session are
            working. The full JobShield AI dashboard modules will be implemented in the next phase.
          </p>

          <dl className="mt-6 grid gap-4 border-t border-[#E5E5E5] pt-6 sm:grid-cols-2">
            <div className="rounded-lg border border-[#E5E5E5] bg-[#F5F5F5] p-4">
              <dt className="font-mono text-[11px] uppercase tracking-wider text-neutral-500">
                Account Name
              </dt>
              <dd className="mt-1 text-sm font-medium text-[#000000]">{user?.name}</dd>
            </div>
            <div className="rounded-lg border border-[#E5E5E5] bg-[#F5F5F5] p-4">
              <dt className="font-mono text-[11px] uppercase tracking-wider text-neutral-500">
                Email Address
              </dt>
              <dd className="mt-1 text-sm font-medium text-[#000000]">{user?.email}</dd>
            </div>
          </dl>
        </div>
      </main>
    </div>
  );
}
