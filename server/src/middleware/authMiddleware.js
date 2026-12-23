
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { verifyAuthToken } from '../utils/jwtToken.js';

export const protect = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new ApiError(401, 'Authentication required.');
  }

  const token = authHeader.slice(7).trim();

  if (!token) {
    throw new ApiError(401, 'Bearer token is missing.');
  }

  let decoded;

  try {
    decoded = verifyAuthToken(token);
  } catch (error) {
    if (
      error instanceof jwt.TokenExpiredError ||
      error instanceof jwt.JsonWebTokenError
    ) {
      throw new ApiError(401, 'Invalid or expired authentication token.');
    }

    throw error;
  }

  if (
    !decoded.sub ||
    typeof decoded.tokenVersion !== 'number' ||
    !mongoose.Types.ObjectId.isValid(decoded.sub)
  ) {
    throw new ApiError(401, 'Invalid authentication token.');
  }

  const user = await User.findById(decoded.sub);

  if (!user) {
    throw new ApiError(401, 'User account not found.');
  }

  if (user.tokenVersion !== decoded.tokenVersion) {
    throw new ApiError(401, 'Session expired. Please log in again.');
  }

  if (
    typeof decoded.iat === 'number' &&
    user.changedPasswordAfter(decoded.iat)
  ) {
    throw new ApiError(401, 'Password changed. Please log in again.');
  }

  if (user.status !== 'approved') {
    throw new ApiError(403, 'Your account is not approved for access.');
  }

  req.user = {
    id: user._id,
    fullName: user.fullName,
    email: user.email,
    mobile: user.mobile || null,
    designation: user.designation || null,
    forestDivision: user.forestDivision || null,
    district: user.district || null,
    role: user.role,
    status: user.status,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };

  next();
});
