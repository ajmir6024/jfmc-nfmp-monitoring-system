
import Participant from '../models/Participant.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

export const registerPublicParticipant = asyncHandler(
  async (req, res) => {
    const {
      fullName,
      email,
      mobile,
      password,
      gender,
      age,
      designation,
      district,
      address,
    } = req.body;

    if (!fullName || !mobile || !password || !gender) {
      throw new ApiError(
        400,
        'Full name, mobile, password and gender are required.'
      );
    }

    const normalizedMobile = String(mobile).trim();
    const normalizedEmail = email
      ? String(email).trim().toLowerCase()
      : undefined;

    if (!/^[6-9]\d{9}$/.test(normalizedMobile)) {
      throw new ApiError(400, 'Enter a valid 10-digit Indian mobile number.');
    }

    if (String(password).length < 8) {
      throw new ApiError(400, 'Password must contain at least 8 characters.');
    }

    if (!['Male', 'Female', 'Other', 'Prefer not to say'].includes(gender)) {
      throw new ApiError(400, 'Please select a valid gender.');
    }

    const existingMobile = await Participant.findOne({
      mobile: normalizedMobile,
    });

    if (existingMobile) {
      throw new ApiError(409, 'This mobile number is already registered.');
    }

    if (normalizedEmail) {
      const existingEmail = await Participant.findOne({
        email: normalizedEmail,
      });

      if (existingEmail) {
        throw new ApiError(409, 'This email address is already registered.');
      }
    }

    const participant = await Participant.create({
      fullName: String(fullName).trim(),
      email: normalizedEmail,
      mobile: normalizedMobile,
      password,
      gender,
      age: age ? Number(age) : undefined,
      designation: designation?.trim() || undefined,
      district: district?.trim() || undefined,
      address: address?.trim() || undefined,

      // Public registrations require staff approval.
      status: 'pending',
      registrationSource: 'public',
      createdBy: null,
    });

    res.status(201).json({
      success: true,
      message:
        'Registration submitted successfully. Your account is awaiting staff approval.',
      data: {
        participant: {
          id: participant._id,
          fullName: participant.fullName,
          mobile: participant.mobile,
          status: participant.status,
        },
      },
    });
  }
);
