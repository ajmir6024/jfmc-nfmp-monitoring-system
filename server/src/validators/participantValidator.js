
import { body, validationResult } from 'express-validator';
import mongoose from 'mongoose';
import ApiError from '../utils/ApiError.js';

export const validateParticipantRegistration = [
  body('fullName')
    .isString()
    .withMessage('Full name must be a string.')
    .trim()
    .isLength({ min: 2, max: 120 })
    .withMessage('Full name must contain 2–120 characters.'),

  body('mobile')
    .isString()
    .withMessage('Mobile number must be a string.')
    .trim()
    .matches(/^[6-9]\d{9}$/)
    .withMessage('Enter a valid 10-digit Indian mobile number.'),

  body('password')
    .isString()
    .isLength({ min: 8 })
    .withMessage('Password must contain at least 8 characters.'),

  body('gender')
    .isIn(['Male', 'Female', 'Other', 'Prefer not to say'])
    .withMessage('Select a valid gender.'),

  body('email')
    .optional({ values: 'falsy' })
    .isEmail()
    .withMessage('Enter a valid email address.'),

  body('age')
    .optional({ values: 'falsy' })
    .isInt({ min: 18, max: 100 })
    .withMessage('Age must be between 18 and 100.'),

  body('forestDivision')
    .optional({ values: 'falsy' })
    .custom((value) => mongoose.Types.ObjectId.isValid(value))
    .withMessage('Select a valid Forest Division.'),

  body('jfmc')
    .optional({ values: 'falsy' })
    .custom((value) => mongoose.Types.ObjectId.isValid(value))
    .withMessage('Select a valid JFMC.'),

  body('designation')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 100 }),

  body('district')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 100 }),

  body('address')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 500 }),

  (req, _res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      const formattedErrors = errors.array().map((error) => ({
        field: error.path,
        message: error.msg,
      }));

      return next(
        new ApiError(
          400,
          'Participant registration validation failed.',
          formattedErrors
        )
      );
    }

    next();
  },
];
