
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { signAuthToken } from '../utils/jwtToken.js';

const STATUS_MESSAGES = {
  pending: 'Your account is awaiting administrator approval.',
  rejected: 'Your registration has been rejected.',
  suspended: 'Your account has been suspended.',
};

const formatSafeUserProfile = (user) => ({
  id: user._id,
  fullName: user.fullName,
  email: user.email,
  mobile: user.mobile || null,
  designation: user.designation || null,
  forestDivision: user.forestDivision || null,
  district: user.district || null,
  role: user.role,
  status: user.status,
  lastLoginAt: user.lastLoginAt || null,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

export const registerUser = asyncHandler(async (req, res) => {
  const { fullName, email, password, mobile, designation, forestDivision, district } = req.body;

  const existingUser = await User.findOne({ email: email.toLowerCase().trim() });

  if (existingUser) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const user = await User.create({
    fullName,
    email,
    password,
    mobile,
    designation,
    forestDivision,
    district,
    role: null,
    status: 'pending',
  });

  res.status(201).json({
    success: true,
    message: 'Registration successful. Your account is awaiting administrator approval.',
    data: {
      user: formatSafeUserProfile(user),
    },
  });
});

export const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({
    email: email.toLowerCase().trim(),
  }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  if (user.status !== 'approved') {
    throw new ApiError(
      403,
      STATUS_MESSAGES[user.status] || 'Your account cannot access the system.'
    );
  }

  user.lastLoginAt = new Date();
  await user.save();

const token = signAuthToken(user._id, user.tokenVersion);

  res.status(200).json({
    success: true,
    message: 'Login successful.',
    data: {
      token,
      user: formatSafeUserProfile(user),
    },
  });
});

export const getCurrentUser = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      user: formatSafeUserProfile(req.user),
    },
  });
});
