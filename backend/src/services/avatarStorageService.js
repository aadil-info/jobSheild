import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ApiError } from '../utils/ApiError.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const AVATAR_STORAGE_DIR = path.resolve(__dirname, '../../uploads/avatars');
export const SAFE_AVATAR_KEY_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$/;

export function detectImageType(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) {
    return null;
  }

  // JPEG magic bytes: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { mimeType: 'image/jpeg', ext: '.jpg' };
  }

  // PNG magic bytes: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { mimeType: 'image/png', ext: '.png' };
  }

  // WebP magic bytes: RIFF (0-3) ... WEBP (8-11)
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { mimeType: 'image/webp', ext: '.webp' };
  }

  return null;
}

export function isSafeAvatarKey(key) {
  return typeof key === 'string' && SAFE_AVATAR_KEY_REGEX.test(key);
}

export function resolveAvatarFilePath(key) {
  if (!isSafeAvatarKey(key)) {
    throw new ApiError(400, 'Invalid profile photo identifier.');
  }

  const resolved = path.resolve(AVATAR_STORAGE_DIR, key);
  const baseWithSep = `${AVATAR_STORAGE_DIR}${path.sep}`;
  if (!resolved.startsWith(baseWithSep)) {
    throw new ApiError(400, 'Invalid profile photo path.');
  }

  return resolved;
}

export async function saveAvatarFile(buffer) {
  const detected = detectImageType(buffer);
  if (!detected) {
    throw new ApiError(
      400,
      'Uploaded file is not a valid JPEG, PNG, or WebP image.',
    );
  }

  await fs.mkdir(AVATAR_STORAGE_DIR, { recursive: true });
  const key = `${crypto.randomUUID()}${detected.ext}`;
  const filePath = resolveAvatarFilePath(key);
  await fs.writeFile(filePath, buffer, { flag: 'wx', mode: 0o600 });

  return {
    key,
    mimeType: detected.mimeType,
  };
}

export async function deleteAvatarFile(key) {
  if (!key || !isSafeAvatarKey(key)) {
    return;
  }

  const filePath = resolveAvatarFilePath(key);
  try {
    await fs.unlink(filePath);
  } catch (error) {
    if (error?.code !== 'ENOENT') {
      throw error;
    }
  }
}
