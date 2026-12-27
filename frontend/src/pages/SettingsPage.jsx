import { Loader2, LogOut } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button.jsx';
import { useAuth } from '../hooks/useAuth.js';

export default function SettingsPage() {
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
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-6 sm:p-8">
        <h2 className="text-lg font-semibold tracking-tight text-[#000000]">Account Profile</h2>
        <p className="mt-1 text-sm text-neutral-600">
          Authenticated account information retrieved from your current session.
        </p>

        <dl className="mt-6 grid gap-4 border-t border-[#E5E5E5] pt-6 sm:grid-cols-2">
          <div className="rounded-lg border border-[#E5E5E5] bg-[#F5F5F5] p-4">
            <dt className="font-mono text-[11px] uppercase tracking-wider text-neutral-500">
              Full Name
            </dt>
            <dd className="mt-1 text-sm font-medium text-[#000000]">{user?.name || '—'}</dd>
          </div>
          <div className="rounded-lg border border-[#E5E5E5] bg-[#F5F5F5] p-4">
            <dt className="font-mono text-[11px] uppercase tracking-wider text-neutral-500">
              Email Address
            </dt>
            <dd className="mt-1 text-sm font-medium text-[#000000]">{user?.email || '—'}</dd>
          </div>
        </dl>
      </section>

      <section className="rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-6 sm:p-8">
        <h2 className="text-lg font-semibold tracking-tight text-[#000000]">Session</h2>
        <p className="mt-1 text-sm text-neutral-600">
          Your session is stored in an httpOnly cookie. Sign out below to clear it immediately.
        </p>

        <div className="mt-5">
          <Button variant="secondary" onClick={handleLogout} disabled={isLoggingOut}>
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
      </section>
    </div>
  );
}
