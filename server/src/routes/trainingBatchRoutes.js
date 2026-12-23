
import { Router } from 'express';

import {
  createTrainingBatch,
  getTrainingBatches,
  getTrainingBatchById,
  updateTrainingBatch,
  updateTrainingBatchAttendance,
  updateTrainingBatchAssessment,
  updateTrainingBatchStatus,
} from '../controllers/trainingBatchController.js';

import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

// Create a T1 training batch.
router.post('/', createTrainingBatch);

// Get all T1 training batches.
router.get('/', getTrainingBatches);

// Update attendance.
router.patch('/:id/attendance', updateTrainingBatchAttendance);

// Update learning assessment.
router.patch('/:id/assessment', updateTrainingBatchAssessment);

// Update batch status.
router.patch('/:id/status', updateTrainingBatchStatus);

// Get one T1 training batch.
router.get('/:id', getTrainingBatchById);

// Update basic batch details.
router.patch('/:id', updateTrainingBatch);

export default router;
