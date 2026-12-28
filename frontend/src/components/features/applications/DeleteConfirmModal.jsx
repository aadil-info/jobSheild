import { Loader2 } from 'lucide-react';
import { useEffect } from 'react';
import Button from '../../ui/Button.jsx';

export default function DeleteConfirmModal({ application, onCancel, onConfirm, isDeleting }) {
  useEffect(() => {
    if (!application) return undefined;
    function handleKeyDown(event) {
      if (event.key === 'Escape' && !isDeleting) {
        onCancel();
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [application, isDeleting, onCancel]);

  if (!application) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#000000]/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-app-title"
    >
      <div className="w-full max-w-md rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-6">
        <h2 id="delete-app-title" className="text-lg font-semibold text-[#000000]">
          Delete application?
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-neutral-600">
          This will permanently remove{' '}
          <strong className="text-[#000000]">{application.jobTitle}</strong> at{' '}
          <strong className="text-[#000000]">{application.companyName}</strong> from your tracker.
        </p>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <Button variant="secondary" onClick={onCancel} disabled={isDeleting}>
            Cancel
          </Button>
          <Button variant="primary" onClick={onConfirm} disabled={isDeleting}>
            {isDeleting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Deleting...
              </>
            ) : (
              'Delete Application'
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
