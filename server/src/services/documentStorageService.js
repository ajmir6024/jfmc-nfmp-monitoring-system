
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { fileTypeFromFile } from 'file-type';

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));

export const DOCUMENT_STORAGE_DIRECTORY = path.resolve(
  currentDirectory,
  '../../uploads/documents'
);

const ALLOWED_TYPES = {
  '.pdf': ['application/pdf'],
  '.jpg': ['image/jpeg'],
  '.jpeg': ['image/jpeg'],
  '.png': ['image/png'],
  '.webp': ['image/webp'],
  '.gif': ['image/gif'],
  '.doc': ['application/msword'],
  '.docx': [
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/zip',
  ],
};

export const ensureDocumentStorage = async () => {
  await fs.mkdir(DOCUMENT_STORAGE_DIRECTORY, {
    recursive: true,
  });
};

export const getStoredFilePath = (storedName) => {
  if (
    typeof storedName !== 'string' ||
    storedName !== path.basename(storedName) ||
    !/^[a-f0-9-]+\.[a-z0-9]+$/i.test(storedName)
  ) {
    throw new Error('Invalid stored document name.');
  }

  return path.join(DOCUMENT_STORAGE_DIRECTORY, storedName);
};

export const removeStoredFile = async (storedName) => {
  if (!storedName) return;

  const filePath = getStoredFilePath(storedName);

  try {
    await fs.unlink(filePath);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
};

export const validateStoredDocument = async (filePath, originalName) => {
  const extension = path.extname(originalName).toLowerCase();
  const allowedMimes = ALLOWED_TYPES[extension];

  if (!allowedMimes) {
    throw new Error('This document extension is not allowed.');
  }

  const detected = await fileTypeFromFile(filePath);

  if (detected && allowedMimes.includes(detected.mime)) {
    return {
      extension,
      mimeType: detected.mime,
    };
  }

  // DOCX files may be detected as ZIP containers.
  if (
    extension === '.docx' &&
    detected?.mime === 'application/zip'
  ) {
    return {
      extension,
      mimeType:
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    };
  }

  // Older DOC files use the Microsoft Compound File signature.
  if (extension === '.doc') {
    const handle = await fs.open(filePath, 'r');

    try {
      const buffer = Buffer.alloc(8);
      await handle.read(buffer, 0, 8, 0);

      const legacyDocSignature = Buffer.from([
        0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1,
      ]);

      if (buffer.equals(legacyDocSignature)) {
        return {
          extension,
          mimeType: 'application/msword',
        };
      }
    } finally {
      await handle.close();
    }
  }

  throw new Error(
    'The uploaded file content does not match an allowed document type.'
  );
};
