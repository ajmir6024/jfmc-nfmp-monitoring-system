
import mongoose from 'mongoose';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

const OPERATIONAL_ROLES = [
  'monitoring_officer',
  'district_officer',
  'training_coordinator',
];

const formatUser = (user) => ({
  id: user._id,
  fullName: user.fullName,
  email: user.email,
  mobile: user.mobile || null,
  designation: user.designation || null,
  forestDivision: user.forestDivision || null,
  district: user.district || null,
  role: user.role,
  status: user.status,
  approvedBy: user.approvedBy || null,
  approvedAt: user.approvedAt || null,
  rejectedBy: user.rejectedBy || null,
  rejectedAt: user.rejectedAt || null,
  rejectionReason: user.rejectionReason || null,
  createdAt: user.createdAt,
});

const validateUserId = (userId) => {
  if (!mongoose.isValidObjectId(userId)) {
    throw new ApiError(400, 'Invalid user ID.');
  }
};

// GET ALL USERS
export const getAllUsers = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;

  const currentPage = Math.max(1, Number(page) || 1);
  const pageLimit = Math.min(100, Math.max(1, Number(limit) || 20));

  const filter = {};

  if (status) {
    if (!['pending', 'approved', 'rejected', 'suspended'].includes(status)) {
      throw new ApiError(400, 'Invalid user status filter.');
    }
    filter.status = status;
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .select('-password -__v')
      .sort({ createdAt: -1 })
      .skip((currentPage - 1) * pageLimit)
      .limit(pageLimit)
      .lean(),
    User.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: {
      users: users.map(formatUser),
      pagination: {
        total,
        page: currentPage,
        limit: pageLimit,
        totalPages: Math.ceil(total / pageLimit),
      },
    },
  });
});

// GET PENDING REGISTRATIONS
export const getPendingUsers = asyncHandler(async (_req, res) => {
  const users = await User.find({ status: 'pending' })
    .select('-password -__v')
    .sort({ createdAt: 1 })
    .lean();

  res.status(200).json({
    success: true,
    data: {
      users: users.map(formatUser),
      total: users.length,
    },
  });
});

// APPROVE USER AND ASSIGN OPERATIONAL ROLE
export const approveUser = asyncHandler(async (req, res) => {
  validateUserId(req.params.userId);

  const { role } = req.body;

  if (!OPERATIONAL_ROLES.includes(role)) {
    throw new ApiError(400, 'A valid operational role must be assigned during approval.');
  }

  const user = await User.findById(req.params.userId);

  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  if (user.status !== 'pending') {
    throw new ApiError(409, 'Only pending users can be approved.');
  }

  user.role = role;
  user.status = 'approved';
  user.approvedBy = req.user.id;
  user.approvedAt = new Date();
  user.rejectedBy = null;
  user.rejectedAt = null;
  user.rejectionReason = null;
  user.tokenVersion += 1;

  await user.save();

  res.status(200).json({
    success: true,
    message: 'User approved and role assigned successfully.',
    data: { user: formatUser(user) },
  });
});

// REJECT USER REGISTRATION
export const rejectUser = asyncHandler(async (req, res) => {
  validateUserId(req.params.userId);

  const reason = typeof req.body.reason === 'string'
    ? req.body.reason.trim()
    : '';

  if (!reason || reason.length > 500) {
    throw new ApiError(400, 'A rejection reason between 1 and 500 characters is required.');
  }

  const user = await User.findById(req.params.userId);

  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  if (user.status !== 'pending') {
    throw new ApiError(409, 'Only pending registrations can be rejected.');
  }

  user.status = 'rejected';
  user.role = null;
  user.rejectedBy = req.user.id;
  user.rejectedAt = new Date();
  user.rejectionReason = reason;
  user.approvedBy = null;
  user.approvedAt = null;
  user.tokenVersion += 1;

  await user.save();

  res.status(200).json({
    success: true,
    message: 'User registration rejected successfully.',
    data: { user: formatUser(user) },
  });
});

// SUSPEND APPROVED USER
export const suspendUser = asyncHandler(async (req, res) => {
  validateUserId(req.params.userId);

  const user = await User.findById(req.params.userId);

  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  if (user._id.toString() === req.user.id.toString()) {
    throw new ApiError(400, 'You cannot suspend your own account.');
  }

  if (user.role === 'project_director') {
    throw new ApiError(403, 'A Project Director account cannot be suspended here.');
  }

  if (user.status !== 'approved') {
    throw new ApiError(409, 'Only approved users can be suspended.');
  }

  user.status = 'suspended';
  user.tokenVersion += 1;

  await user.save();

  res.status(200).json({
    success: true,
    message: 'User suspended successfully.',
    data: { user: formatUser(user) },
  });
});

// APPOINT ADMINISTRATOR (PROJECT DIRECTOR ONLY)
export const appointAdministrator = asyncHandler(async (req, res) => {
  validateUserId(req.params.userId);

  const user = await User.findById(req.params.userId);

  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  if (user.status !== 'approved') {
    throw new ApiError(409, 'Only approved users can become administrators.');
  }

  if (user.role === 'project_director') {
    throw new ApiError(400, 'The Project Director cannot be changed here.');
  }

  user.role = 'administrator';
  user.tokenVersion += 1;

  await user.save();

  res.status(200).json({
    success: true,
    message: 'Administrator role assigned successfully.',
    data: { user: formatUser(user) },
  });
});
