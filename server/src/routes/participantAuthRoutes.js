
import { Router } from 'express';

// Controllers
import {
  registerParticipant,
  listParticipants,
  getParticipantById,
  updateParticipant,
  updateParticipantStatus,
} from '../controllers/participantController.js';

import {
  registerPublicParticipant,
} from '../controllers/participantPublicController.js';

import {
  loginParticipant,
  getCurrentParticipant,
} from '../controllers/participantAuthController.js';

// Validators
import {
  validateParticipantLogin,
} from '../validators/participantLoginValidator.js';

import {
  validateParticipantRegistration,
} from '../validators/participantValidator.js';

// Middleware
import {
  loginRateLimiter,
  registerRateLimiter,
} from '../middleware/rateLimitMiddleware.js';

import { protect } from '../middleware/authMiddleware.js';

import {
  protectParticipant,
} from '../middleware/participantAuthMiddleware.js';

import {
  authorizeRoles,
} from '../middleware/roleMiddleware.js';

const router = Router();

// Staff roles allowed to manage participants.
const participantManagementRoles = [
  'project_director',
  'administrator',
  'monitoring_officer',
  'district_officer',
  'training_coordinator',
];

// =====================================================
// PUBLIC PARTICIPANT ROUTES
// =====================================================

// Public participant self-registration.
// New accounts are created with pending status.
router.post(
  '/public-register',
  registerRateLimiter,
  registerPublicParticipant
);

// Participant login.
router.post(
  '/login',
  loginRateLimiter,
  validateParticipantLogin,
  loginParticipant
);

// =====================================================
// STAFF-ONLY PARTICIPANT MANAGEMENT ROUTES
// =====================================================

// Staff-created participant registration.
// These accounts remain active by default.
router.post(
  '/register',
  protect,
  authorizeRoles(...participantManagementRoles),
  registerRateLimiter,
  validateParticipantRegistration,
  registerParticipant
);

// List and search participants.
router.get(
  '/',
  protect,
  authorizeRoles(...participantManagementRoles),
  listParticipants
);

// View participant details.
router.get(
  '/:id',
  protect,
  authorizeRoles(...participantManagementRoles),
  getParticipantById
);

// Update participant profile.
router.patch(
  '/:id',
  protect,
  authorizeRoles(...participantManagementRoles),
  updateParticipant
);

// Update participant status.
router.patch(
  '/:id/status',
  protect,
  authorizeRoles(...participantManagementRoles),
  updateParticipantStatus
);

// =====================================================
// AUTHENTICATED PARTICIPANT ROUTES
// =====================================================

// Participant views their own profile.
router.get(
  '/me',
  protectParticipant,
  getCurrentParticipant
);

export default router;
