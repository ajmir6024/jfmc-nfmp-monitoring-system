
import { Router } from 'express';

import {
  registerUser,
  loginUser,
  getCurrentUser,
} from '../controllers/authController.js';

import { validateRegister } from '../validators/authValidator.js';
import { validateLogin } from '../validators/loginValidator.js';

import {
  registerRateLimiter,
  loginRateLimiter,
} from '../middleware/rateLimitMiddleware.js';

import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/register', registerRateLimiter, validateRegister, registerUser);

router.post('/login', loginRateLimiter, validateLogin, loginUser);

router.get('/me', protect, getCurrentUser);

export default router;
