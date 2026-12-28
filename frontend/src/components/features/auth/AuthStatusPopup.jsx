import { CheckCircle2, X } from 'lucide-react';
import { useEffect } from 'react';
import Logo from '../../ui/Logo.jsx';

export default function AuthStatusPopup({
  open,
  title,
  message,
  durationMs = 2600,
  onClose,
}) {
  useEffect(() => {
    if (!open) return undefined;

    const timer = window.setTimeout(() => {
      onClose?.();
    }, durationMs);

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose?.();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, durationMs, onClose]);

  if (!open) return null;

  return (
    <div
      className="auth-fade-in fixed inset-0 z-[100] flex items-center justify-center bg-[#000000]/45 p-4 backdrop-blur-[2px]"
      role="status"
      aria-live="polite"
      aria-atomic="true"
      onClick={onClose}
    >
      <div
        className="auth-scale-in relative w-full max-w-sm overflow-hidden rounded-2xl border border-[#E5E5E5] bg-[#FFFFFF] p-7 text-center shadow-[0_20px_50px_rgba(0,0,0,0.14)]"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3.5 right-3.5 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-neutral-400 transition-colors hover:bg-[#F5F5F5] hover:text-[#000000]"
          aria-label="Dismiss notification"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-5 flex justify-center">
          <Logo compact />
        </div>

        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#000000] text-[#FFFFFF]">
          <CheckCircle2 className="h-6 w-6" strokeWidth={2} />
        </div>

        <h2 className="text-xl font-semibold tracking-tight text-[#000000]">{title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-neutral-600">{message}</p>

        <div className="mt-6 h-1 w-full overflow-hidden rounded-full bg-[#F5F5F5]">
          <div
            className="auth-progress-bar h-full w-full bg-[#000000]"
            style={{ animationDuration: `${durationMs}ms` }}
          />
        </div>
      </div>
    </div>
  );
}
