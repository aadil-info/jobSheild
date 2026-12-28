import { Loader2 } from 'lucide-react';
import { useEffect } from 'react';
import Button from '../../ui/Button.jsx';

export default function ClearConversationModal({ isOpen, title, onCancel, onConfirm, isDeleting }) {
  useEffect(() => {
    if (!isOpen) return undefined;
    function handleKeyDown(event) {
      if (event.key === 'Escape' && !isDeleting) {
        onCancel();
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isDeleting, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#000000]/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="clear-chat-title"
    >
      <div className="w-full max-w-md rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-6">
        <h2 id="clear-chat-title" className="text-lg font-semibold text-[#000000]">
          Delete conversation?
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-neutral-600">
          This will permanently remove{' '}
          <strong className="text-[#000000]">{title || 'this conversation'}</strong> from your
          account history.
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
              'Delete Conversation'
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
