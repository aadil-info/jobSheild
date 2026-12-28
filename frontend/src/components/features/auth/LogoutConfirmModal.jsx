import { AlertCircle, Loader2, LogOut, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import Button from '../../ui/Button.jsx';

export default function LogoutConfirmModal({
  open,
  userName,
  isSubmitting,
  error,
  onCancel,
  onConfirm,
}) {
  const cancelBtnRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    cancelBtnRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === 'Escape' && !isSubmitting) {
        onCancel?.();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, isSubmitting, onCancel]);

  if (!open) return null;

  const displayName = userName?.trim() || 'there';

  return (
    <div
      className="auth-fade-in fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#000000]/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="logout-modal-title"
      aria-describedby="logout-modal-desc"
      onClick={() => {
        if (!isSubmitting) onCancel?.();
      }}
    >
      <div
        className="auth-scale-in relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-[#E5E5E5] bg-[#FFFFFF] p-6 shadow-[0_20px_50px_rgba(0,0,0,0.14)] sm:p-7"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => {
            if (!isSubmitting) onCancel?.();
          }}
          disabled={isSubmitting}
          className="absolute top-4 right-4 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-neutral-400 transition-colors hover:bg-[#F5F5F5] hover:text-[#000000] disabled:pointer-events-none disabled:opacity-40"
          aria-label="Close logout confirmation"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full border border-[#E5E5E5] bg-[#F5F5F5] text-[#000000]">
          <LogOut className="h-5 w-5" strokeWidth={1.75} />
        </div>

        <h2
          id="logout-modal-title"
          className="text-xl font-semibold tracking-tight text-[#000000]"
        >
          Hey, {displayName}!
        </h2>
        <p id="logout-modal-desc" className="mt-2 text-sm leading-relaxed text-neutral-600">
          Are you sure you want to log out of your account?
        </p>

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-md border border-[#000000] bg-[#F5F5F5] px-3.5 py-2.5 text-xs leading-relaxed text-[#000000]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <Button
            ref={cancelBtnRef}
            type="button"
            variant="secondary"
            onClick={onCancel}
            disabled={isSubmitting}
            className="w-full sm:w-auto"
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="primary"
            onClick={onConfirm}
            disabled={isSubmitting}
            className="w-full sm:w-auto"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Logging out...
              </>
            ) : (
              'Yes, Logout'
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
