
import mongoose from 'mongoose';

import Participant from '../models/Participant.js';
import ForestDivision from '../models/ForestDivision.js';
import JFMC from '../models/JFMC.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

const GLOBAL_ROLES = ['project_director', 'administrator'];

const STAFF_ROLES = [
  'project_director',
  'administrator',
  'monitoring_officer',
  'district_officer',
  'training_coordinator',
];

const PARTICIPANT_STATUSES = [
  'pending',
  'active',
  'inactive',
  'suspended',
  'rejected',
];

const formatParticipant = (participant) => ({
  id: participant._id,
  participantCode: participant.participantCode || null,
  fullName: participant.fullName,
  email: participant.email || null,
  mobile: participant.mobile,
  gender: participant.gender,
  age: participant.age ?? null,
  designation: participant.designation || null,
  district: participant.district || null,
  forestDivision: participant.forestDivision || null,
  jfmc: participant.jfmc || null,
  address: participant.address || null,
  status: participant.status,
  registrationSource: participant.registrationSource || 'staff',
  approvedBy: participant.approvedBy || null,
  approvedAt: participant.approvedAt || null,
  createdAt: participant.createdAt,
});

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// ==========================================
// STAFF ACCESS RESTRICTIONS
// ==========================================

const getStaffScope = async (user) => {
  if (!STAFF_ROLES.includes(user.role)) {
    throw new ApiError(403, 'You are not authorized.');
  }

  if (GLOBAL_ROLES.includes(user.role)) {
    return {};
  }

  const divisionName = String(user.forestDivision || '').trim();

  if (!divisionName) {
    throw new ApiError(
      403,
      'Your account does not have an assigned Forest Division.'
    );
  }

  const division = await ForestDivision.findOne({
    divisionName: {
      $regex: `^${escapeRegex(divisionName)}$`,
      $options: 'i',
    },
    isActive: true,
  });

  if (!division) {
    throw new ApiError(403, 'Assigned Forest Division not found.');
  }

  const filter = {
    forestDivision: division._id,
  };

  if (user.role === 'district_officer') {
    const district = String(user.district || '').trim();

    if (!district) {
      throw new ApiError(
        403,
        'Your account does not have an assigned district.'
      );
    }

    filter.district = {
      $regex: `^${escapeRegex(district)}$`,
      $options: 'i',
    };
  }

  return filter;
};

// ==========================================
// 1. REGISTER PARTICIPANT - STAFF
// ==========================================

export const registerParticipant = asyncHandler(async (req, res) => {
  const {
    fullName,
    email,
    mobile,
    password,
    gender,
    age,
    designation,
    district,
    forestDivision: divisionId,
    jfmc: jfmcId,
    address,
  } = req.body;

  if (!fullName || !mobile || !password || !gender) {
    throw new ApiError(
      400,
      'Full name, mobile, password and gender are required.'
    );
  }

  const normalizedMobile = String(mobile).trim();

  if (!/^[6-9]\d{9}$/.test(normalizedMobile)) {
    throw new ApiError(400, 'Invalid Indian mobile number.');
  }

  if (String(password).length < 8) {
    throw new ApiError(
      400,
      'Password must contain at least 8 characters.'
    );
  }

  if (
    !['Male', 'Female', 'Other', 'Prefer not to say'].includes(gender)
  ) {
    throw new ApiError(400, 'Invalid gender value.');
  }

  if (
    age !== undefined &&
    age !== '' &&
    (!Number.isInteger(Number(age)) ||
      Number(age) < 18 ||
      Number(age) > 100)
  ) {
    throw new ApiError(400, 'Age must be between 18 and 100.');
  }

  const existingParticipant = await Participant.findOne({
    mobile: normalizedMobile,
  });

  if (existingParticipant) {
    throw new ApiError(
      409,
      'A participant with this mobile number already exists.'
    );
  }

  const isGlobalRole = GLOBAL_ROLES.includes(req.user.role);

  let division = null;
  let jfmc = null;

  if (jfmcId) {
    jfmc = await JFMC.findById(jfmcId).populate('forestDivision');

    if (!jfmc || !jfmc.isActive || !jfmc.forestDivision?.isActive) {
      throw new ApiError(404, 'Active JFMC or Forest Division not found.');
    }

    division = jfmc.forestDivision;

    if (divisionId && String(division._id) !== String(divisionId)) {
      throw new ApiError(
        400,
        'The selected JFMC does not belong to the selected Forest Division.'
      );
    }
  } else if (divisionId) {
    division = await ForestDivision.findOne({
      _id: divisionId,
      isActive: true,
    });

    if (!division) {
      throw new ApiError(404, 'Active Forest Division not found.');
    }
  }

  const staffScope = await getStaffScope(req.user);

  if (!isGlobalRole) {
    if (
      !division ||
      String(division._id) !== String(staffScope.forestDivision)
    ) {
      throw new ApiError(
        403,
        'You can register participants only within your assigned Forest Division.'
      );
    }

    if (req.user.role === 'district_officer') {
      const assignedDistrict = String(req.user.district || '')
        .trim()
        .toLowerCase();

      const actualDistrict = String(
        jfmc?.district || division?.district || ''
      ).trim().toLowerCase();

      if (!actualDistrict || assignedDistrict !== actualDistrict) {
        throw new ApiError(
          403,
          'You can register participants only within your assigned district.'
        );
      }
    }
  }

  const participant = await Participant.create({
    fullName: String(fullName).trim(),
    email: email ? String(email).trim().toLowerCase() : undefined,
    mobile: normalizedMobile,
    password,
    gender,
    age: age === undefined || age === '' ? undefined : Number(age),
    designation,
    district: isGlobalRole
      ? (district || jfmc?.district || division?.district || undefined)
      : (jfmc?.district || division?.district || undefined),
    forestDivision: division?._id || null,
    jfmc: jfmc?._id || null,
    address,
    status: 'active',
    registrationSource: 'staff',
    createdBy: req.user.id,
  });

  res.status(201).json({
    success: true,
    message: 'Participant registered successfully.',
    data: {
      participant: formatParticipant(participant),
    },
  });
});

// ==========================================
// 2. LIST AND SEARCH PARTICIPANTS
// ==========================================

export const listParticipants = asyncHandler(async (req, res) => {
  const {
    search = '',
    status,
    page = 1,
    limit = 10,
  } = req.query;

  const currentPage = Math.max(1, parseInt(page, 10) || 1);
  const pageSize = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));

  const filter = await getStaffScope(req.user);

  if (status) {
    if (!PARTICIPANT_STATUSES.includes(status)) {
      throw new ApiError(400, 'Invalid participant status.');
    }

    filter.status = status;
  }

  if (typeof search !== 'string') {
    throw new ApiError(400, 'Invalid search value.');
  }

  if (search.trim()) {
    const searchRegex = {
      $regex: escapeRegex(search.trim()),
      $options: 'i',
    };

    filter.$or = [
      { fullName: searchRegex },
      { mobile: searchRegex },
      { email: searchRegex },
      { participantCode: searchRegex },
    ];
  }

  const [participants, total] = await Promise.all([
    Participant.find(filter)
      .select('-password -__v')
      .populate('forestDivision', 'divisionName divisionCode')
      .populate('jfmc', 'jfmcName jfmcCode')
      .sort({ createdAt: -1 })
      .skip((currentPage - 1) * pageSize)
      .limit(pageSize)
      .lean(),

    Participant.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: {
      participants,
      pagination: {
        total,
        page: currentPage,
        limit: pageSize,
        totalPages: Math.ceil(total / pageSize),
      },
    },
  });
});

// ==========================================
// 3. VIEW INDIVIDUAL PARTICIPANT
// ==========================================

export const getParticipantById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid participant ID.');
  }

  const staffScope = await getStaffScope(req.user);

  const participant = await Participant.findOne({
    _id: id,
    ...staffScope,
  })
    .select('-password -__v')
    .populate('forestDivision', 'divisionName divisionCode')
    .populate('jfmc', 'jfmcName jfmcCode village');

  if (!participant) {
    throw new ApiError(404, 'Participant not found.');
  }

  res.status(200).json({
    success: true,
    data: {
      participant,
    },
  });
});

// ==========================================
// 4. UPDATE PARTICIPANT PROFILE
// ==========================================

export const updateParticipant = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid participant ID.');
  }

  const isGlobalRole = GLOBAL_ROLES.includes(req.user.role);

  const allowedFields = [
    'fullName',
    'email',
    'mobile',
    'gender',
    'age',
    'designation',
    'address',
    ...(isGlobalRole ? ['district'] : []),
  ];

  const invalidFields = Object.keys(req.body).filter(
    (field) => !allowedFields.includes(field)
  );

  if (invalidFields.length) {
    throw new ApiError(
      400,
      `These fields cannot be updated here: ${invalidFields.join(', ')}`
    );
  }

  const staffScope = await getStaffScope(req.user);

  const participant = await Participant.findOne({
    _id: id,
    ...staffScope,
  });

  if (!participant) {
    throw new ApiError(404, 'Participant not found.');
  }

  const {
    fullName,
    email,
    mobile,
    gender,
    age,
    designation,
    district,
    address,
  } = req.body;

  if (fullName !== undefined) {
    if (
      typeof fullName !== 'string' ||
      fullName.trim().length < 2 ||
      fullName.trim().length > 120
    ) {
      throw new ApiError(400, 'Full name must contain 2–120 characters.');
    }

    participant.fullName = fullName.trim();
  }

  if (mobile !== undefined) {
    const normalizedMobile = String(mobile).trim();

    if (!/^[6-9]\d{9}$/.test(normalizedMobile)) {
      throw new ApiError(400, 'Invalid Indian mobile number.');
    }

    const duplicateMobile = await Participant.findOne({
      mobile: normalizedMobile,
      _id: { $ne: participant._id },
    });

    if (duplicateMobile) {
      throw new ApiError(409, 'This mobile number is already registered.');
    }

    participant.mobile = normalizedMobile;
  }

  if (email !== undefined) {
    const normalizedEmail = String(email).trim().toLowerCase();

    if (
      normalizedEmail &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
      throw new ApiError(400, 'Invalid email address.');
    }

    if (normalizedEmail) {
      const duplicateEmail = await Participant.findOne({
        email: normalizedEmail,
        _id: { $ne: participant._id },
      });

      if (duplicateEmail) {
        throw new ApiError(409, 'This email is already registered.');
      }

      participant.email = normalizedEmail;
    } else {
      participant.email = undefined;
    }
  }

  if (gender !== undefined) {
    if (
      !['Male', 'Female', 'Other', 'Prefer not to say'].includes(gender)
    ) {
      throw new ApiError(400, 'Invalid gender value.');
    }

    participant.gender = gender;
  }

  if (age !== undefined) {
    if (
      age !== '' &&
      (!Number.isInteger(Number(age)) ||
        Number(age) < 18 ||
        Number(age) > 100)
    ) {
      throw new ApiError(400, 'Age must be between 18 and 100.');
    }

    participant.age = age === '' ? undefined : Number(age);
  }

  if (designation !== undefined) {
    participant.designation = designation;
  }

  if (address !== undefined) {
    participant.address = address;
  }

  if (district !== undefined && isGlobalRole) {
    participant.district = district;
  }

  await participant.save();

  await participant.populate([
    { path: 'forestDivision', select: 'divisionName divisionCode' },
    { path: 'jfmc', select: 'jfmcName jfmcCode village' },
  ]);

  res.status(200).json({
    success: true,
    message: 'Participant profile updated successfully.',
    data: {
      participant,
    },
  });
});

// ==========================================
// 5. APPROVE / REJECT / CHANGE STATUS
// ==========================================

export const updateParticipantStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid participant ID.');
  }

  const allowedStatuses = [
    'active',
    'inactive',
    'suspended',
    'rejected',
  ];

  if (!allowedStatuses.includes(status)) {
    throw new ApiError(
      400,
      'Status must be active, inactive, suspended or rejected.'
    );
  }

  const isGlobalRole = GLOBAL_ROLES.includes(req.user.role);
  const staffScope = await getStaffScope(req.user);

  const participant = await Participant.findOne({
    _id: id,
    ...staffScope,
  });

  if (!participant) {
    throw new ApiError(404, 'Participant not found.');
  }

  const isPublicRegistration =
    participant.registrationSource === 'public';

  // Only Project Director and Administrator can approve
  // or reject public registrations.
  if (
    isPublicRegistration &&
    ['pending', 'rejected'].includes(participant.status) &&
    !isGlobalRole
  ) {
    throw new ApiError(
      403,
      'Only Project Director or Administrator can approve or reject public registrations.'
    );
  }

  // Pending public registrations can only be approved or rejected.
  if (
    isPublicRegistration &&
    participant.status === 'pending' &&
    !['active', 'rejected'].includes(status)
  ) {
    throw new ApiError(
      400,
      'A pending registration can only be approved or rejected.'
    );
  }

  if (participant.status !== status) {
    participant.status = status;

    if (isPublicRegistration && status === 'active') {
      participant.approvedBy = req.user.id;
      participant.approvedAt = new Date();
    }

    if (isPublicRegistration && status === 'rejected') {
      participant.approvedBy = null;
      participant.approvedAt = null;
    }

    // Invalidate existing participant sessions.
    participant.tokenVersion =
      (participant.tokenVersion || 0) + 1;

    await participant.save();
  }

  res.status(200).json({
    success: true,
    message:
      status === 'active' && isPublicRegistration
        ? 'Participant registration approved successfully.'
        : status === 'rejected'
          ? 'Participant registration rejected successfully.'
          : `Participant account ${status} successfully.`,
    data: {
      participant: formatParticipant(participant),
    },
  });
});
