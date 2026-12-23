
import { Router } from 'express';

import {
  createJFMC,
  getAllJFMCs,
  getJFMCById,
  updateJFMC,
  updateJFMCStatus,
} from '../controllers/jfmcController.js';

import { protect } from '../middleware/authMiddleware.js';
import { authorizePermissions } from '../middleware/roleMiddleware.js';

const router = Router();

router.use(protect);

// View all JFMCs
router.get(
  '/',
  authorizePermissions('jfmcs:view'),
  getAllJFMCs
);

// Create JFMC
router.post(
  '/',
  authorizePermissions('jfmcs:manage'),
  createJFMC
);

// View one JFMC
router.get(
  '/:id',
  authorizePermissions('jfmcs:view'),
  getJFMCById
);

// Update JFMC
router.patch(
  '/:id',
  authorizePermissions('jfmcs:manage'),
  updateJFMC
);

// Activate or deactivate JFMC
router.patch(
  '/:id/status',
  authorizePermissions('jfmcs:manage'),
  updateJFMCStatus
);

export default router;
