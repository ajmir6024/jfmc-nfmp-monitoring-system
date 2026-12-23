
import { Router } from 'express';

import {
  createForestDivision,
  getForestDivisions,
  getForestDivisionById,
  updateForestDivision,
  updateForestDivisionStatus,
} from '../controllers/forestDivisionController.js';

import { protect } from '../middleware/authMiddleware.js';
import { authorizePermissions } from '../middleware/roleMiddleware.js';

const router = Router();

router.use(protect);

// View Forest Divisions
router.get(
  '/',
  authorizePermissions('forest_divisions:view'),
  getForestDivisions
);

// Create Forest Division
router.post(
  '/',
  authorizePermissions('forest_divisions:manage'),
  createForestDivision
);

// View one Forest Division
router.get(
  '/:id',
  authorizePermissions('forest_divisions:view'),
  getForestDivisionById
);

// Update Forest Division
router.patch(
  '/:id',
  authorizePermissions('forest_divisions:manage'),
  updateForestDivision
);

// Activate or deactivate Forest Division
router.patch(
  '/:id/status',
  authorizePermissions('forest_divisions:manage'),
  updateForestDivisionStatus
);

export default router;
