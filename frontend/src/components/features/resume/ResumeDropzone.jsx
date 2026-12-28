import { AlertCircle, FileText, RefreshCw, Trash2, Upload } from 'lucide-react';
import { useRef, useState } from 'react';

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];
const ALLOWED_EXTENSIONS = ['.pdf', '.docx'];

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function validateResumeFile(file) {
  if (!file) return 'Please select a file.';

  const lowerName = file.name.toLowerCase();
  const hasAllowedExt = ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  const hasAllowedMime = !file.type || ALLOWED_MIME_TYPES.includes(file.type);

  if (!hasAllowedExt || !hasAllowedMime) {
    return 'Only PDF and DOCX files are supported.';
  }

  if (file.size === 0) {
    return 'The selected file is empty.';
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return 'File is too large. Maximum allowed size is 5 MB.';
  }

  return '';
}

export default function ResumeDropzone({
  file,
  onFileChange,
  error,
  onError,
  disabled = false,
  label = 'Resume file (PDF or DOCX)',
  prompt = 'Drag and drop your resume here',
}) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  function handleSelection(selected) {
    if (!selected) return;
    const validationError = validateResumeFile(selected);
    if (validationError) {
      onError(validationError);
      return;
    }
    onError('');
    onFileChange(selected);
  }

  function handleDrop(event) {
    event.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    const droppedFile = event.dataTransfer?.files?.[0];
    handleSelection(droppedFile);
  }

  function handleInputChange(event) {
    const picked = event.target.files?.[0];
    handleSelection(picked);
    // Reset input so re-selecting the same file still fires onChange.
    event.target.value = '';
  }

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-[#000000]">{label}</label>

      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        onChange={handleInputChange}
        className="hidden"
        disabled={disabled}
      />

      {!file ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            if (!disabled) setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-10 text-center transition-colors ${
            isDragging
              ? 'border-[#000000] bg-[#F5F5F5]'
              : error
                ? 'border-[#000000] bg-[#FAFAFA]'
                : 'border-[#E5E5E5] bg-[#FAFAFA] hover:border-[#000000]'
          }`}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] text-[#000000]">
            <Upload className="h-4 w-4" strokeWidth={1.75} />
          </span>

          <p className="mt-4 text-sm font-medium text-[#000000]">
            {prompt}
          </p>
          <p className="mt-1 text-xs text-neutral-500">PDF or DOCX up to 5 MB</p>

          <button
            type="button"
            disabled={disabled}
            onClick={() => inputRef.current?.click()}
            className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-md border border-[#E5E5E5] bg-[#FFFFFF] px-4 py-2 text-xs font-medium text-[#000000] transition-colors hover:border-[#000000] disabled:opacity-50"
          >
            Select File
          </button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5E5E5] bg-[#F5F5F5] p-4">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#E5E5E5] bg-[#FFFFFF] text-[#000000]">
              <FileText className="h-4 w-4" strokeWidth={1.75} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-[#000000]">{file.name}</p>
              <p className="font-mono text-[11px] text-neutral-500">{formatFileSize(file.size)}</p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              disabled={disabled}
              onClick={() => inputRef.current?.click()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#000000] transition-colors hover:border-[#000000] disabled:opacity-50"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Replace
            </button>
            <button
              type="button"
              disabled={disabled}
              onClick={() => {
                onError('');
                onFileChange(null);
              }}
              aria-label="Remove file"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[#E5E5E5] bg-[#FFFFFF] text-neutral-600 transition-colors hover:border-[#000000] hover:text-[#000000] disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {error && (
        <p role="alert" className="flex items-center gap-1.5 text-xs font-medium text-[#000000]">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
