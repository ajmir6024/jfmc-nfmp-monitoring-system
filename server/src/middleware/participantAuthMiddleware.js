
import jwt from 'jsonwebtoken';
import Participant from '../models/Participant.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { verifyAuthToken } from '../utils/jwtToken.js';

export const protectParticipant = asyncHandler(
  async (req, _res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new ApiError(
        401,
        'Participant authentication required. Please provide a Bearer token.'
      );
    }

    const token = authHeader.slice(7).trim();

    if (!token) {
      throw new ApiError(401, 'Participant token is missing.');
    }

    let decoded;

    try {
      decoded = verifyAuthToken(token);
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        throw new ApiError(
          401,
          'Participant session expired. Please log in again.'
        );
      }

      if (error instanceof jwt.JsonWebTokenError) {
        throw new ApiError(
          401,
          'Invalid participant authentication token.'
        );
      }

      throw error;
    }

    if (
      !decoded ||
      !decoded.sub ||
      typeof decoded.tokenVersion !== 'number'
    ) {
      throw new ApiError(
        401,
        'Malformed participant authentication token.'
      );
    }

    const participant = await Participant.findById(decoded.sub);

    if (!participant) {
      throw new ApiError(
        401,
        'Participant account no longer exists.'
      );
    }

    if (participant.tokenVersion !== decoded.tokenVersion) {
      throw new ApiError(
        401,
        'Participant session is no longer valid. Please log in again.'
      );
    }

    if (
      typeof decoded.iat === 'number' &&
      participant.changedPasswordAfter(decoded.iat)
    ) {
      throw new ApiError(
        401,
        'Participant password was changed. Please log in again.'
      );
    }

    if (participant.status !== 'active') {
      throw new ApiError(
        403,
        'Your participant account is not active. Please contact project administration.'
      );
    }

    req.participant = {
      id: participant._id,
      mobile: participant.mobile,
      fullName: participant.fullName,
      status: participant.status,
    };

    next();
  }
);
