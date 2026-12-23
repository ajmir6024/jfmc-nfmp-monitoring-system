
import { Router } from 'express';

import {
  getAllUsers,
  getPendingUsers,
  approveUser,
  rejectUser,
  suspendUser,
  appointAdministrator,
} from '../controllers/adminController.js';

import { protect } from '../middleware/authMiddleware.js';

import {
  authorizePermissions,
  authorizeRoles,
} from '../middleware/roleMiddleware.js';

const router = Router();

// All admin routes require authentication.
router.use(protect);

// View users
router.get(
  '/users',
  authorizePermissions('users:view'),
  getAllUsers
);

// View pending registrations
router.get(
  '/users/pending',
  authorizePermissions('users:view'),
  getPendingUsers
);

// Approve registration and assign operational role
router.patch(
  '/users/:userId/approve',
  authorizePermissions('users:approve'),
  approveUser
);

// Reject registration
router.patch(
  '/users/:userId/reject',
  authorizePermissions('users:reject'),
  rejectUser
);

// Suspend approved user
router.patch(
  '/users/:userId/suspend',
  authorizePermissions('users:suspend'),
  suspendUser
);

// Appoint administrator (Project Director only)
router.patch(
  '/users/:userId/appoint-administrator',
  authorizeRoles('project_director'),
  appointAdministrator
);

export default router;
