export const MAX_RESUME_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export const ALLOWED_RESUME_MIME_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

export const ALLOWED_RESUME_EXTENSIONS = ['.pdf', '.docx'];

export const MIN_EXTRACTED_RESUME_CHARS = 50;
export const MAX_EXTRACTED_RESUME_CHARS = 25000;
