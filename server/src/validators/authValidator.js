import { body, validationResult } from 'express-validator';
import ApiError from '../utils/ApiError.js';

export const validateRegister = [
  // Explicitly block privilege escalation fields in public registration
  body('role').custom((value) => {
    if (value !== undefined) {
      throw new Error('Role cannot be specified during public registration');
    }
    return true;
  }),

  body('status').custom((value) => {
    if (value !== undefined) {
      throw new Error('Account status cannot be specified during public registration');
    }
    return true;
  }),

  body('fullName')
    .trim()
    .notEmpty()
    .withMessage('Full name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2 and 100 characters'),

  body('email')
    .trim()
    .notEmpty()
    .withMessage('Official email address is required')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail({ gmail_remove_dots: false })
    .toLowerCase(),

  body('mobile')
    .optional({ values: 'falsy' })
    .trim()
    .matches(/^[6-9]\d{9}$/)
    .withMessage('Please provide a valid 10-digit Indian mobile number'),

  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 8, max: 128 })
    .withMessage('Password must be between 8 and 128 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_\-+=]).+$/)
    .withMessage(
      'Password must include at least one uppercase letter, one lowercase letter, one number, and one special character'
    ),

  body('designation')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 100 })
    .withMessage('Designation cannot exceed 100 characters'),

  body('forestDivision')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 100 })
    .withMessage('Forest Division cannot exceed 100 characters'),

  body('district')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 100 })
    .withMessage('District cannot exceed 100 characters'),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const formattedErrors = errors.array().map((err) => ({
        field: err.path,
        message: err.msg,
      }));
      return next(new ApiError(400, 'Registration validation failed', formattedErrors));
    }
    next();
  },
];