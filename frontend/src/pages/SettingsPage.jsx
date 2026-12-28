import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  LogOut,
  Shield,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button.jsx';
import UserAvatar from '../components/ui/UserAvatar.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { getApiErrorMessage, getApiFieldErrors } from '../services/apiClient.js';
import {
  changePasswordRequest,
  deleteAccountRequest,
  logoutAllDevicesRequest,
  updatePreferencesRequest,
} from '../services/userService.js';

function formatCreatedAt(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function PasswordInput({ id, label, value, onChange, autoComplete, error, hint }) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-[#000000]">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          autoComplete={autoComplete}
          value={value}
          onChange={onChange}
          aria-invalid={Boolean(error)}
          className="w-full rounded-md border border-[#E5E5E5] bg-[#FFFFFF] py-2.5 pr-10 pl-3.5 text-sm text-[#000000] placeholder:text-neutral-400 transition-colors focus:border-[#000000] focus:outline-none"
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          className="absolute inset-y-0 right-0 flex w-10 cursor-pointer items-center justify-center text-neutral-500 transition-colors hover:text-[#000000]"
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      {hint && !error && <p className="text-xs text-neutral-500">{hint}</p>}
      {error && <p className="text-xs text-[#000000] underline underline-offset-2">{error}</p>}
    </div>
  );
}

function ToggleRow({ id, title, description, checked, onChange }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3.5">
      <div className="min-w-0">
        <label htmlFor={id} className="block cursor-pointer text-sm font-medium text-[#000000]">
          {title}
        </label>
        <p className="mt-0.5 text-xs text-neutral-500">{description}</p>
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
          checked
            ? 'border-[#000000] bg-[#000000]'
            : 'border-[#E5E5E5] bg-[#F5F5F5]'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 rounded-full transition-transform ${
            checked ? 'translate-x-6 bg-[#FFFFFF]' : 'translate-x-1 bg-[#000000]'
          }`}
        />
      </button>
    </div>
  );
}

export default function SettingsPage() {
  const { user, logout, updateUser, clearSession } = useAuth();
  const navigate = useNavigate();

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordFieldErrors, setPasswordFieldErrors] = useState({});
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  // Session state
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isLoggingOutAll, setIsLoggingOutAll] = useState(false);
  const [sessionError, setSessionError] = useState('');

  // Preferences state
  const [preferences, setPreferences] = useState({
    emailNotifications: user?.preferences?.emailNotifications ?? true,
    interviewReminders: user?.preferences?.interviewReminders ?? true,
    followUpReminders: user?.preferences?.followUpReminders ?? true,
    theme: user?.preferences?.theme || 'light',
  });
  const [prefError, setPrefError] = useState('');
  const [prefSuccess, setPrefSuccess] = useState('');
  const [isSavingPrefs, setIsSavingPrefs] = useState(false);

  // Delete account modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleLogout() {
    setSessionError('');
    setIsLoggingOut(true);
    try {
      await logout();
      navigate('/login', { replace: true });
    } finally {
      setIsLoggingOut(false);
    }
  }

  async function handleLogoutAll() {
    setSessionError('');
    setIsLoggingOutAll(true);
    try {
      await logoutAllDevicesRequest();
      clearSession();
      navigate('/login', {
        replace: true,
        state: {
          message: 'Signed out from all devices. Please log in again.',
        },
      });
    } catch (error) {
      setSessionError(getApiErrorMessage(error, 'Could not sign out from all devices.'));
    } finally {
      setIsLoggingOutAll(false);
    }
  }

  async function handleChangePassword(event) {
    event.preventDefault();
    setPasswordError('');
    setPasswordFieldErrors({});

    if (!currentPassword) {
      setPasswordFieldErrors({ currentPassword: 'Current password is required.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordFieldErrors({ confirmPassword: 'New passwords do not match.' });
      return;
    }

    setIsChangingPassword(true);
    try {
      await changePasswordRequest({ currentPassword, newPassword });
      clearSession();
      navigate('/login', {
        replace: true,
        state: {
          message: 'Password updated successfully. Please log in with your new password.',
        },
      });
    } catch (error) {
      const details = getApiFieldErrors(error);
      if (details) {
        setPasswordFieldErrors(details);
      }
      setPasswordError(getApiErrorMessage(error, 'Could not update your password.'));
    } finally {
      setIsChangingPassword(false);
    }
  }

  async function handleSavePreferences(event) {
    event.preventDefault();
    setPrefError('');
    setPrefSuccess('');
    setIsSavingPrefs(true);

    try {
      const result = await updatePreferencesRequest(preferences);
      if (result?.data?.user) {
        updateUser(result.data.user);
      }
      setPrefSuccess('Preferences saved successfully.');
    } catch (error) {
      setPrefError(getApiErrorMessage(error, 'Could not save preferences.'));
    } finally {
      setIsSavingPrefs(false);
    }
  }

  async function handleDeleteAccount(event) {
    event.preventDefault();
    setDeleteError('');

    if (deleteConfirmText !== 'DELETE') {
      setDeleteError('Please type DELETE in capital letters to confirm.');
      return;
    }
    if (!deletePassword) {
      setDeleteError('Please enter your current password.');
      return;
    }

    setIsDeleting(true);
    try {
      await deleteAccountRequest(deletePassword);
      clearSession();
      navigate('/login', {
        replace: true,
        state: {
          message: 'Your account has been permanently deleted.',
        },
      });
    } catch (error) {
      setDeleteError(getApiErrorMessage(error, 'Could not delete your account.'));
    } finally {
      setIsDeleting(false);
    }
  }

  function closeDeleteModal() {
    if (isDeleting) return;
    setDeleteModalOpen(false);
    setDeleteConfirmText('');
    setDeletePassword('');
    setDeleteError('');
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Account Summary */}
      <section className="rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <UserAvatar name={user?.name} avatarUrl={user?.avatarUrl} size="md" />
            <div className="min-w-0">
              <h2 className="truncate text-lg font-semibold tracking-tight text-[#000000]">
                {user?.name || 'User'}
              </h2>
              <p className="truncate text-sm text-neutral-600">{user?.email || '—'}</p>
            </div>
          </div>

          <Link
            to="/profile"
            className="inline-flex h-9 shrink-0 items-center justify-center rounded-md border border-[#E5E5E5] bg-[#FFFFFF] px-4 text-sm font-medium text-[#000000] transition-colors hover:border-[#000000]"
          >
            Edit Profile
          </Link>
        </div>

        <dl className="mt-6 grid gap-4 border-t border-[#E5E5E5] pt-5 sm:grid-cols-2">
          <div className="rounded-lg border border-[#E5E5E5] bg-[#F5F5F5] p-4">
            <dt className="font-mono text-[11px] uppercase tracking-wider text-neutral-500">
              Account Created
            </dt>
            <dd className="mt-1 text-sm font-medium text-[#000000]">
              {formatCreatedAt(user?.createdAt)}
            </dd>
          </div>
          <div className="rounded-lg border border-[#E5E5E5] bg-[#F5F5F5] p-4">
            <dt className="font-mono text-[11px] uppercase tracking-wider text-neutral-500">
              Authentication
            </dt>
            <dd className="mt-1 text-sm font-medium text-[#000000]">HttpOnly JWT Session Cookie</dd>
          </div>
        </dl>
      </section>

      {/* Account Security: Change Password */}
      <section className="rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-6 sm:p-8">
        <div className="flex items-start gap-3 border-b border-[#E5E5E5] pb-4">
          <Shield className="mt-0.5 h-5 w-5 shrink-0 text-[#000000]" strokeWidth={1.75} />
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-[#000000]">
              Account Security
            </h2>
            <p className="mt-0.5 text-sm text-neutral-600">
              Changing your password immediately signs out all active sessions and requires logging
              in again.
            </p>
          </div>
        </div>

        <form onSubmit={handleChangePassword} noValidate className="mt-6 space-y-4">
          {passwordError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-md border border-[#000000] bg-[#F5F5F5] px-3.5 py-2.5 text-xs text-[#000000]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{passwordError}</span>
            </div>
          )}

          <PasswordInput
            id="settings-current-password"
            label="Current password"
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            error={passwordFieldErrors.currentPassword}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <PasswordInput
              id="settings-new-password"
              label="New password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              hint="At least 8 characters with uppercase, lowercase, and a number."
              error={passwordFieldErrors.newPassword}
            />

            <PasswordInput
              id="settings-confirm-password"
              label="Confirm new password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              error={passwordFieldErrors.confirmPassword}
            />
          </div>

          <div className="flex justify-end pt-1">
            <Button type="submit" variant="primary" disabled={isChangingPassword}>
              {isChangingPassword ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Updating password...
                </>
              ) : (
                'Update Password'
              )}
            </Button>
          </div>
        </form>

        {/* Session Controls */}
        <div className="mt-8 border-t border-[#E5E5E5] pt-6">
          <h3 className="text-sm font-semibold text-[#000000]">Active Sessions</h3>
          <p className="mt-1 text-xs text-neutral-600">
            Sign out of this browser or revoke every active session across all devices using token
            versioning.
          </p>

          {sessionError && (
            <div
              role="alert"
              className="mt-3 flex items-start gap-2 rounded-md border border-[#000000] bg-[#F5F5F5] px-3.5 py-2.5 text-xs text-[#000000]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{sessionError}</span>
            </div>
          )}

          <div className="mt-4 flex flex-wrap gap-3">
            <Button
              type="button"
              variant="secondary"
              onClick={handleLogout}
              disabled={isLoggingOut || isLoggingOutAll}
            >
              {isLoggingOut ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing out...
                </>
              ) : (
                <>
                  <LogOut className="h-4 w-4" />
                  Logout This Device
                </>
              )}
            </Button>

            <Button
              type="button"
              variant="secondary"
              onClick={handleLogoutAll}
              disabled={isLoggingOut || isLoggingOutAll}
            >
              {isLoggingOutAll ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Revoking sessions...
                </>
              ) : (
                <>
                  <Shield className="h-4 w-4" />
                  Logout from All Devices
                </>
              )}
            </Button>
          </div>
        </div>
      </section>

      {/* Notification Preferences */}
      <section className="rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-6 sm:p-8">
        <div className="border-b border-[#E5E5E5] pb-4">
          <h2 className="text-lg font-semibold tracking-tight text-[#000000]">
            Notification Preferences
          </h2>
          <p className="mt-1 text-sm text-neutral-600">
            Customize reminder and workspace preferences stored with your account. External email
            delivery is not enabled yet.
          </p>
        </div>

        <form onSubmit={handleSavePreferences} className="mt-2">
          {prefError && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2 rounded-md border border-[#000000] bg-[#F5F5F5] px-3.5 py-2.5 text-xs text-[#000000]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{prefError}</span>
            </div>
          )}

          {prefSuccess && (
            <div
              role="status"
              className="mt-4 flex items-start gap-2 rounded-md border border-[#E5E5E5] bg-[#F5F5F5] px-3.5 py-2.5 text-xs text-[#000000]"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{prefSuccess}</span>
            </div>
          )}

          <div className="divide-y divide-[#E5E5E5]">
            <ToggleRow
              id="pref-email-notifications"
              title="Email notifications"
              description="Save your preference for receiving account and scan summaries by email when enabled."
              checked={preferences.emailNotifications}
              onChange={(val) => {
                setPrefSuccess('');
                setPreferences((prev) => ({ ...prev, emailNotifications: val }));
              }}
            />

            <ToggleRow
              id="pref-interview-reminders"
              title="Interview reminders"
              description="Show in-app reminders for scheduled interviews in your application tracker."
              checked={preferences.interviewReminders}
              onChange={(val) => {
                setPrefSuccess('');
                setPreferences((prev) => ({ ...prev, interviewReminders: val }));
              }}
            />

            <ToggleRow
              id="pref-followup-reminders"
              title="Application follow-up reminders"
              description="Generate follow-up nudges for pending applications."
              checked={preferences.followUpReminders}
              onChange={(val) => {
                setPrefSuccess('');
                setPreferences((prev) => ({ ...prev, followUpReminders: val }));
              }}
            />

            <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <label htmlFor="pref-theme" className="block text-sm font-medium text-[#000000]">
                  Theme preference
                </label>
                <p className="mt-0.5 text-xs text-neutral-500">
                  Saved to your profile. JobShield AI currently renders in the minimalist light
                  theme.
                </p>
              </div>
              <select
                id="pref-theme"
                value={preferences.theme}
                onChange={(e) => {
                  setPrefSuccess('');
                  setPreferences((prev) => ({ ...prev, theme: e.target.value }));
                }}
                className="w-full rounded-md border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-2 text-sm text-[#000000] focus:border-[#000000] focus:outline-none sm:w-40"
              >
                <option value="light">Light</option>
                <option value="dark">Dark</option>
                <option value="system">System</option>
              </select>
            </div>
          </div>

          <div className="mt-4 flex justify-end">
            <Button type="submit" variant="primary" disabled={isSavingPrefs}>
              {isSavingPrefs ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                'Save Preferences'
              )}
            </Button>
          </div>
        </form>
      </section>

      {/* Danger Zone: Delete Account */}
      <section className="rounded-xl border border-[#000000] bg-[#FFFFFF] p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-[#000000]">Delete Account</h2>
            <p className="mt-1 text-sm text-neutral-600">
              Permanently remove your profile, avatar, job scans, resume analyses, offer checks,
              applications, conversations, and notifications. This cannot be undone.
            </p>
          </div>

          <Button
            type="button"
            variant="secondary"
            className="shrink-0 border-[#000000] text-[#000000] hover:bg-[#000000] hover:text-[#FFFFFF]"
            onClick={() => setDeleteModalOpen(true)}
          >
            <Trash2 className="h-4 w-4" />
            Delete Account
          </Button>
        </div>
      </section>

      {/* Delete Confirmation Modal */}
      {deleteModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-account-title"
        >
          <div
            className="fixed inset-0 bg-[#000000]/50"
            onClick={closeDeleteModal}
            aria-hidden="true"
          />
          <div className="relative z-10 max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl border border-[#000000] bg-[#FFFFFF] p-6 shadow-lg">
            <h3
              id="delete-account-title"
              className="text-lg font-semibold tracking-tight text-[#000000]"
            >
              Confirm account deletion
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-neutral-600">
              This action permanently deletes your account and all saved JobShield AI records.
              Type <span className="font-mono font-semibold text-[#000000]">DELETE</span> and enter
              your current password to proceed.
            </p>

            <form onSubmit={handleDeleteAccount} className="mt-4 space-y-4">
              {deleteError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-md border border-[#000000] bg-[#F5F5F5] px-3 py-2 text-xs text-[#000000]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{deleteError}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="delete-confirm-text"
                  className="block text-sm font-medium text-[#000000]"
                >
                  Type DELETE to confirm
                </label>
                <input
                  id="delete-confirm-text"
                  type="text"
                  value={deleteConfirmText}
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                  placeholder="DELETE"
                  autoComplete="off"
                  className="w-full rounded-md border border-[#E5E5E5] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#000000] focus:border-[#000000] focus:outline-none"
                />
              </div>

              <PasswordInput
                id="delete-account-password"
                label="Current password"
                autoComplete="current-password"
                value={deletePassword}
                onChange={(e) => setDeletePassword(e.target.value)}
              />

              <div className="flex justify-end gap-2.5 pt-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={closeDeleteModal}
                  disabled={isDeleting}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="primary" disabled={isDeleting}>
                  {isDeleting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    'Permanently Delete'
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
