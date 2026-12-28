import path from 'node:path';
import mammoth from 'mammoth';
import { PDFParse } from 'pdf-parse';
import {
  MAX_EXTRACTED_RESUME_CHARS,
  MIN_EXTRACTED_RESUME_CHARS,
} from '../constants/fileLimits.js';
import { ApiError } from '../utils/ApiError.js';

function isPdfBuffer(buffer) {
  return buffer.length >= 5 && buffer.subarray(0, 5).toString('ascii') === '%PDF-';
}

function isDocxBuffer(buffer) {
  return (
    buffer.length >= 4 &&
    buffer[0] === 0x50 &&
    buffer[1] === 0x4b &&
    buffer[2] === 0x03 &&
    buffer[3] === 0x04
  );
}

function sanitizeExtractedText(rawText) {
  return String(rawText || '')
    .replaceAll('\0', '')
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function sanitizeOriginalFileName(fileName, fallback = 'document.pdf') {
  const base = path.basename(String(fileName || fallback));
  const cleaned = base.replace(/[^\w.\- ()]/g, '_').trim();
  return cleaned.slice(0, 200) || fallback;
}

export async function extractDocumentText(file, docLabel = 'document') {
  if (!file || !Buffer.isBuffer(file.buffer) || file.buffer.length === 0) {
    throw new ApiError(400, `Uploaded ${docLabel} file is empty.`);
  }

  const ext = path.extname(file.originalname || '').toLowerCase();
  let rawText;

  if (ext === '.pdf') {
    if (!isPdfBuffer(file.buffer)) {
      throw new ApiError(400, 'Invalid PDF file signature. Please upload a genuine PDF document.');
    }

    const parser = new PDFParse({ data: file.buffer });
    try {
      const result = await parser.getText();
      rawText = result?.text || '';
    } catch {
      throw new ApiError(
        422,
        'Could not read this PDF file. It may be corrupted or password-protected.',
      );
    } finally {
      await parser.destroy().catch(() => {});
    }
  } else if (ext === '.docx') {
    if (!isDocxBuffer(file.buffer)) {
      throw new ApiError(
        400,
        'Invalid DOCX file signature. Please upload a genuine DOCX document.',
      );
    }

    try {
      const result = await mammoth.extractRawText({ buffer: file.buffer });
      rawText = result?.value || '';
    } catch {
      throw new ApiError(422, 'Could not read this DOCX file. It may be corrupted or unreadable.');
    }
  } else {
    throw new ApiError(400, `Unsupported file format. Upload a PDF or DOCX ${docLabel}.`);
  }

  const cleaned = sanitizeExtractedText(rawText);

  if (cleaned.length < MIN_EXTRACTED_RESUME_CHARS) {
    throw new ApiError(
      422,
      `Not enough readable text was found in this ${docLabel}. Scanned image-only documents are not supported yet.`,
    );
  }

  const wasTruncated = cleaned.length > MAX_EXTRACTED_RESUME_CHARS;
  return {
    text: wasTruncated ? cleaned.slice(0, MAX_EXTRACTED_RESUME_CHARS) : cleaned,
    wasTruncated,
  };
}

export function extractResumeText(file) {
  return extractDocumentText(file, 'resume');
}
