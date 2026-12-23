
import { Router } from 'express';

import {
  uploadProjectDocument,
  listProjectDocuments,
  getProjectDocument,
  downloadProjectDocument,
  viewProjectDocument,
  verifyProjectDocument,
  updateDocumentSharing,
  deleteProjectDocument,
  listParticipantDocuments,
  downloadParticipantDocument,
} from '../controllers/documentController.js';

import { protect } from '../middleware/authMiddleware.js';
import { protectParticipant } from '../middleware/participantAuthMiddleware.js';
import { uploadDocument } from '../middleware/documentUploadMiddleware.js';

const router = Router();

// Participant routes must come before the general staff routes.
router.get(
  '/participant/my-documents',
  protectParticipant,
  listParticipantDocuments
);

router.get(
  '/participant/my-documents/:id/download',
  protectParticipant,
  downloadParticipantDocument
);

// All remaining routes require approved staff authentication.
router.use(protect);

router.post('/', uploadDocument, uploadProjectDocument);

router.get('/', listProjectDocuments);

router.get('/:id/download', downloadProjectDocument);
router.get('/:id/view', viewProjectDocument);
router.get('/:id', getProjectDocument);

router.patch('/:id/verify', verifyProjectDocument);
router.patch('/:id/share', updateDocumentSharing);

router.delete('/:id', deleteProjectDocument);

export default router;
