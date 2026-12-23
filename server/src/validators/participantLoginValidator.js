
import { body, validationResult } from 'express-validator';
import ApiError from '../utils/ApiError.js';

export const validateParticipantLogin = [
  body('mobile')
    .isString()
    .withMessage('Mobile number must be a string')
    .trim()
    .matches(/^[6-9]\d{9}$/)
    .withMessage('Please provide a valid 10-digit Indian mobile number'),

  body('password')
    .isString()
    .withMessage('Password must be a string')
    .notEmpty()
    .withMessage('Password is required'),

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
          'Participant login validation failed',
          formattedErrors
        )
      );
    }

    next();
  },
];
