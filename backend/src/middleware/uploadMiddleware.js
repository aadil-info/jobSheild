import path from 'node:path';
import multer from 'multer';
import {
  ALLOWED_AVATAR_EXTENSIONS,
  ALLOWED_AVATAR_MIME_TYPES,
  ALLOWED_RESUME_EXTENSIONS,
  ALLOWED_RESUME_MIME_TYPES,
  MAX_AVATAR_FILE_SIZE_BYTES,
  MAX_RESUME_FILE_SIZE_BYTES,
} from '../constants/fileLimits.js';
import { ApiError } from '../utils/ApiError.js';

function createDocumentUploadMiddleware(fieldName, docLabel) {
  const uploader = multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: MAX_RESUME_FILE_SIZE_BYTES,
      files: 1,
      fields: 5,
    },
    fileFilter(_req, file, cb) {
      const ext = path.extname(file.originalname || '').toLowerCase();
      const isAllowedMime = ALLOWED_RESUME_MIME_TYPES.includes(file.mimetype);
      const isAllowedExt = ALLOWED_RESUME_EXTENSIONS.includes(ext);

      if (!isAllowedMime || !isAllowedExt) {
        return cb(new ApiError(400, `Only valid PDF and DOCX ${docLabel} files are allowed.`));
      }

      return cb(null, true);
    },
  });

  return function uploadDocumentSingle(req, res, next) {
    uploader.single(fieldName)(req, res, (error) => {
      if (!error) {
        return next();
      }

      if (error instanceof ApiError) {
        return next(error);
      }

      if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
          return next(
            new ApiError(413, `Uploaded ${docLabel} is too large. Maximum allowed size is 5 MB.`),
          );
        }
        return next(
          new ApiError(400, 'Invalid file upload. Please upload a single PDF or DOCX file.'),
        );
      }

      return next(new ApiError(400, 'Could not process the uploaded file.'));
    });
  };
}

export const uploadResumeSingle = createDocumentUploadMiddleware('resume', 'resume');
export const uploadOfferLetterSingle = createDocumentUploadMiddleware(
  'offerLetter',
  'offer letter',
);

const avatarUploader = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_AVATAR_FILE_SIZE_BYTES,
    files: 1,
    fields: 2,
  },
  fileFilter(_req, file, cb) {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const isAllowedMime = ALLOWED_AVATAR_MIME_TYPES.includes(file.mimetype);
    const isAllowedExt = ALLOWED_AVATAR_EXTENSIONS.includes(ext);

    if (!isAllowedMime || !isAllowedExt) {
      return cb(new ApiError(400, 'Only JPEG, PNG, and WebP profile photos are allowed.'));
    }

    return cb(null, true);
  },
});

export function uploadAvatarSingle(req, res, next) {
  avatarUploader.single('avatar')(req, res, (error) => {
    if (!error) {
      return next();
    }

    if (error instanceof ApiError) {
      return next(error);
    }

    if (error instanceof multer.MulterError) {
      if (error.code === 'LIMIT_FILE_SIZE') {
        return next(
          new ApiError(413, 'Profile photo is too large. Maximum allowed size is 2 MB.'),
        );
      }
      return next(new ApiError(400, 'Invalid image upload. Please upload a single image file.'));
    }

    return next(new ApiError(400, 'Could not process the uploaded image.'));
  });
}
