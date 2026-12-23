
import multer from 'multer';
import crypto from 'crypto';
import path from 'path';

import {
  DOCUMENT_STORAGE_DIRECTORY,
  ensureDocumentStorage,
} from '../services/documentStorageService.js';

const ALLOWED_EXTENSIONS = [
  '.pdf',
  '.doc',
  '.docx',
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.gif',
];

const storage = multer.diskStorage({
  destination: async (_req, _file, callback) => {
    try {
      await ensureDocumentStorage();
      callback(null, DOCUMENT_STORAGE_DIRECTORY);
    } catch (error) {
      callback(error);
    }
  },

  filename: (_req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const storedName = `${crypto.randomUUID()}${extension}`;

    callback(null, storedName);
  },
});

const fileFilter = (_req, file, callback) => {
  const extension = path.extname(file.originalname).toLowerCase();

  if (!ALLOWED_EXTENSIONS.includes(extension)) {
    return callback(
      new Error(
        'Only PDF, DOC, DOCX, JPG, JPEG, PNG, WEBP and GIF files are allowed.'
      )
    );
  }

  callback(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 15 * 1024 * 1024,
    files: 1,
  },
});

export const uploadDocument = upload.single('file');
