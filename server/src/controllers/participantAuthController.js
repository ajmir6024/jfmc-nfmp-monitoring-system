
import Participant from '../models/Participant.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { signAuthToken } from '../utils/jwtToken.js';

// Format participant data safely for API responses.
const formatParticipantProfile = (participant) => ({
  id: participant._id,
  participantCode: participant.participantCode || null,
  fullName: participant.fullName,
  email: participant.email || null,
  mobile: participant.mobile,
  gender: participant.gender,
  age: participant.age ?? null,
  designation: participant.designation || null,
  district: participant.district || null,
  forestDivision: participant.forestDivision,
  jfmc: participant.jfmc,
  address: participant.address || null,
  status: participant.status,
  lastLoginAt: participant.lastLoginAt || null,
  createdAt: participant.createdAt,
  updatedAt: participant.updatedAt,
});

// =====================================================
// PARTICIPANT LOGIN
// POST /api/v1/participants/login
// Public route
// =====================================================

export const loginParticipant = asyncHandler(async (req, res) => {
  const mobile = String(req.body.mobile || '').trim();
  const { password } = req.body;

  if (!mobile || !password) {
    throw new ApiError(
      400,
      'Mobile number and password are required.'
    );
  }

  // Find participant and retrieve password hash.
  const participant = await Participant.findOne({ mobile })
    .select('+password');

  // Verify credentials.
  if (
    !participant ||
    !(await participant.comparePassword(password))
  ) {
    throw new ApiError(
      401,
      'Invalid mobile number or password.'
    );
  }

  // Check account approval/status.
  if (participant.status === 'pending') {
    throw new ApiError(
      403,
      'Your registration is awaiting approval. You can log in after staff approval.'
    );
  }

  if (participant.status === 'rejected') {
    throw new ApiError(
      403,
      'Your registration has been rejected. Please contact project administration.'
    );
  }

  if (participant.status === 'suspended') {
    throw new ApiError(
      403,
      'Your participant account has been suspended. Please contact project administration.'
    );
  }

  if (participant.status !== 'active') {
    throw new ApiError(
      403,
      'Your participant account is inactive. Please contact your training coordinator.'
    );
  }

  // Update last login.
  participant.lastLoginAt = new Date();
  await participant.save();

  // Generate participant JWT.
  const token = signAuthToken(
    participant._id,
    participant.tokenVersion
  );

  res.status(200).json({
    success: true,
    message: 'Participant login successful.',
    data: {
      token,
      participant: formatParticipantProfile(participant),
    },
  });
});

// =====================================================
// CURRENT PARTICIPANT PROFILE
// GET /api/v1/participants/me
// Protected participant route
// =====================================================

export const getCurrentParticipant = asyncHandler(
  async (req, res) => {
    const participant = await Participant.findById(
      req.participant.id
    )
      .populate('forestDivision', 'divisionName divisionCode')
      .populate('jfmc', 'jfmcName jfmcCode village');

    if (!participant) {
      throw new ApiError(
        404,
        'Participant account not found.'
      );
    }

    if (participant.status !== 'active') {
      throw new ApiError(
        403,
        'Your participant account is not active.'
      );
    }

    res.status(200).json({
      success: true,
      data: {
        participant: formatParticipantProfile(participant),
      },
    });
  }
);
