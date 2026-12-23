
import mongoose from 'mongoose';

import TrainingBatch from '../models/TrainingBatch.js';
import ForestDivision from '../models/ForestDivision.js';
import JFMC from '../models/JFMC.js';
import User from '../models/User.js';

import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

const MANAGEMENT_ROLES = [
  'project_director',
  'administrator',
  'training_coordinator',
];

const VIEW_ROLES = [
  ...MANAGEMENT_ROLES,
  'monitoring_officer',
  'district_officer',
];

const POPULATE_FIELDS = [
  { path: 'forestDivision', select: 'divisionName divisionCode district' },
  { path: 'jfmc', select: 'jfmcName jfmcCode village district' },
  { path: 'trainers', select: 'fullName email designation role' },
  { path: 'coordinators', select: 'fullName email designation role' },
  { path: 'createdBy', select: 'fullName email role' },
  { path: 'updatedBy', select: 'fullName email role' },
];

const checkRole = (req, allowedRoles) => {
  if (!req.user || !allowedRoles.includes(req.user.role)) {
    throw new ApiError(403, 'You are not authorized to perform this operation.');
  }
};

const validateObjectId = (id, fieldName) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, `Invalid ${fieldName}.`);
  }
};

const validateAssignedUsers = async (ids = [], fieldName) => {
  if (!Array.isArray(ids)) {
    throw new ApiError(400, `${fieldName} must be an array.`);
  }

  for (const id of ids) {
    validateObjectId(id, fieldName);
  }

  if (ids.length === 0) return;

  const uniqueIds = [...new Set(ids.map(String))];

  const users = await User.find({
    _id: { $in: uniqueIds },
    status: 'approved',
  }).select('_id');

  if (users.length !== uniqueIds.length) {
    throw new ApiError(
      400,
      `One or more ${fieldName} are invalid or not approved users.`
    );
  }
};

const validateDivisionAndJFMC = async (forestDivisionId, jfmcId) => {
  validateObjectId(forestDivisionId, 'Forest Division ID');
  validateObjectId(jfmcId, 'JFMC ID');

  const [division, jfmc] = await Promise.all([
    ForestDivision.findOne({
      _id: forestDivisionId,
      isActive: true,
    }),
    JFMC.findOne({
      _id: jfmcId,
      isActive: true,
    }),
  ]);

  if (!division) {
    throw new ApiError(404, 'Active Forest Division not found.');
  }

  if (!jfmc) {
    throw new ApiError(404, 'Active JFMC not found.');
  }

  if (String(jfmc.forestDivision) !== String(division._id)) {
    throw new ApiError(
      400,
      'The selected JFMC does not belong to the selected Forest Division.'
    );
  }

  return { division, jfmc };
};

/**
 * Create a T1 training batch.
 * POST /api/v1/training-batches
 */
export const createTrainingBatch = asyncHandler(async (req, res) => {
  checkRole(req, MANAGEMENT_ROLES);

  const {
    title,
    forestDivision,
    jfmc,
    trainers = [],
    coordinators = [],
    startDate,
    endDate,
    venue,
  } = req.body;

  if (req.body.status || req.body.verifiedBy || req.body.verifiedAt) {
    throw new ApiError(
      400,
      'Batch status and verification details cannot be set during creation.'
    );
  }

  if (!title || !forestDivision || !jfmc) {
    throw new ApiError(
      400,
      'Title, Forest Division and JFMC are required.'
    );
  }

  const { division, jfmc: jfmcRecord } =
    await validateDivisionAndJFMC(forestDivision, jfmc);

  await Promise.all([
    validateAssignedUsers(trainers, 'trainers'),
    validateAssignedUsers(coordinators, 'coordinators'),
  ]);

  const batchCode = await TrainingBatch.generateNextBatchCode();

  const batch = await TrainingBatch.create({
    batchCode,
    component: 'T1',
    title,
    forestDivision: division._id,
    forestDivisionName: division.divisionName,
    jfmc: jfmcRecord._id,
    jfmcName: jfmcRecord.jfmcName,
    trainers,
    coordinators,
    startDate: startDate || undefined,
    endDate: endDate || undefined,
    venue,
    status: 'Planned',
    createdBy: req.user.id,
  });

  const populatedBatch = await TrainingBatch.findById(batch._id)
    .populate(POPULATE_FIELDS);

  res.status(201).json({
    success: true,
    message: 'T1 training batch created successfully.',
    data: { batch: populatedBatch },
  });
});

/**
 * Get all T1 batches with optional filters and pagination.
 * GET /api/v1/training-batches
 */
export const getTrainingBatches = asyncHandler(async (req, res) => {
  checkRole(req, VIEW_ROLES);

  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(
    Math.max(parseInt(req.query.limit, 10) || 10, 1),
    100
  );

  const filter = { component: 'T1' };

  if (req.query.status) {
    filter.status = req.query.status;
  }

  if (req.query.forestDivision) {
    validateObjectId(req.query.forestDivision, 'Forest Division ID');
    filter.forestDivision = req.query.forestDivision;
  }

  if (req.query.jfmc) {
    validateObjectId(req.query.jfmc, 'JFMC ID');
    filter.jfmc = req.query.jfmc;
  }

  if (req.query.search) {
    const search = req.query.search.trim();

    if (search) {
      filter.$or = [
        { batchCode: { $regex: search, $options: 'i' } },
        { title: { $regex: search, $options: 'i' } },
        { jfmcName: { $regex: search, $options: 'i' } },
        { forestDivisionName: { $regex: search, $options: 'i' } },
      ];
    }
  }

  const skip = (page - 1) * limit;

  const [batches, total] = await Promise.all([
    TrainingBatch.find(filter)
      .populate(POPULATE_FIELDS)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),

    TrainingBatch.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    message: 'T1 training batches retrieved successfully.',
    data: {
      batches,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    },
  });
});

/**
 * Get one T1 batch by ID.
 * GET /api/v1/training-batches/:id
 */
export const getTrainingBatchById = asyncHandler(async (req, res) => {
  checkRole(req, VIEW_ROLES);
  validateObjectId(req.params.id, 'Batch ID');

  const batch = await TrainingBatch.findOne({
    _id: req.params.id,
    component: 'T1',
  }).populate(POPULATE_FIELDS);

  if (!batch) {
    throw new ApiError(404, 'T1 training batch not found.');
  }

  res.status(200).json({
    success: true,
    message: 'T1 training batch retrieved successfully.',
    data: { batch },
  });
});

/**
 * Update basic T1 batch details.
 * PATCH /api/v1/training-batches/:id
 */
export const updateTrainingBatch = asyncHandler(async (req, res) => {
  checkRole(req, MANAGEMENT_ROLES);
  validateObjectId(req.params.id, 'Batch ID');

  const forbiddenFields = [
    'batchCode',
    'component',
    'status',
    'attendance',
    'assessment',
    'documents',
    'verifiedBy',
    'verifiedAt',
    'verificationRemarks',
    'createdBy',
  ];

  for (const field of forbiddenFields) {
    if (Object.prototype.hasOwnProperty.call(req.body, field)) {
      throw new ApiError(
        400,
        `The ${field} field cannot be changed through this endpoint.`
      );
    }
  }

  const batch = await TrainingBatch.findOne({
    _id: req.params.id,
    component: 'T1',
  });

  if (!batch) {
    throw new ApiError(404, 'T1 training batch not found.');
  }

  const allowedFields = [
    'title',
    'forestDivision',
    'jfmc',
    'trainers',
    'coordinators',
    'startDate',
    'endDate',
    'venue',
  ];

  const updates = {};

  for (const field of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(req.body, field)) {
      updates[field] = req.body[field];
    }
  }

  if (Object.keys(updates).length === 0) {
    throw new ApiError(400, 'No valid fields were provided for updating.');
  }

  const nextDivisionId = updates.forestDivision || batch.forestDivision;
  const nextJfmcId = updates.jfmc || batch.jfmc;

  const { division, jfmc } = await validateDivisionAndJFMC(
    nextDivisionId,
    nextJfmcId
  );

  if (updates.trainers !== undefined) {
    await validateAssignedUsers(updates.trainers, 'trainers');
  }

  if (updates.coordinators !== undefined) {
    await validateAssignedUsers(updates.coordinators, 'coordinators');
  }

  Object.assign(batch, updates);

  batch.forestDivision = division._id;
  batch.forestDivisionName = division.divisionName;
  batch.jfmc = jfmc._id;
  batch.jfmcName = jfmc.jfmcName;
  batch.updatedBy = req.user.id;

  await batch.save();

  const updatedBatch = await TrainingBatch.findById(batch._id)
    .populate(POPULATE_FIELDS);

  res.status(200).json({
    success: true,
    message: 'T1 training batch updated successfully.',
    data: { batch: updatedBatch },
  });
});


/**
 * Update attendance for a T1 training batch.
 * PATCH /api/v1/training-batches/:id/attendance
 */
export const updateTrainingBatchAttendance = asyncHandler(
  async (req, res) => {
    validateObjectId(req.params.id, 'Batch ID');

    const batch = await TrainingBatch.findOne({
      _id: req.params.id,
      component: 'T1',
    });

    if (!batch) {
      throw new ApiError(404, 'T1 training batch not found.');
    }

    // Only management roles or assigned trainers can update attendance.
    const isManagementUser = MANAGEMENT_ROLES.includes(req.user.role);

    const isAssignedTrainer = batch.trainers.some(
      (trainerId) => String(trainerId) === String(req.user.id)
    );

    if (!isManagementUser && !isAssignedTrainer) {
      throw new ApiError(
        403,
        'You are not authorized to update attendance for this batch.'
      );
    }

    if (batch.status === 'Verified') {
      throw new ApiError(
        400,
        'Attendance cannot be changed after batch verification.'
      );
    }

    const attendanceFields = [
      'registeredParticipants',
      'actualAttendance',
      'womenParticipation',
      'jfmcMemberParticipation',
    ];

    const attendance = req.body.attendance;

    if (!attendance || typeof attendance !== 'object' || Array.isArray(attendance)) {
      throw new ApiError(400, 'Please provide attendance details.');
    }

    const providedFields = Object.keys(attendance);

    if (providedFields.length === 0) {
      throw new ApiError(400, 'No attendance fields provided.');
    }

    for (const field of providedFields) {
      if (!attendanceFields.includes(field)) {
        throw new ApiError(400, `Invalid attendance field: ${field}.`);
      }

      const value = attendance[field];

      if (!Number.isInteger(value) || value < 0) {
        throw new ApiError(
          400,
          `${field} must be a non-negative whole number.`
        );
      }
    }

    Object.assign(batch.attendance, attendance);

    // Mongoose model validation checks attendance relationships.
    await batch.save();

    const updatedBatch = await TrainingBatch.findById(batch._id)
      .populate(POPULATE_FIELDS);

    res.status(200).json({
      success: true,
      message: 'Training attendance updated successfully.',
      data: { batch: updatedBatch },
    });
  }
);


/**
 * Update learning assessment for a T1 training batch.
 * PATCH /api/v1/training-batches/:id/assessment
 */
export const updateTrainingBatchAssessment = asyncHandler(
  async (req, res) => {
    validateObjectId(req.params.id, 'Batch ID');

    const batch = await TrainingBatch.findOne({
      _id: req.params.id,
      component: 'T1',
    });

    if (!batch) {
      throw new ApiError(404, 'T1 training batch not found.');
    }

    const isManagementUser = MANAGEMENT_ROLES.includes(req.user.role);

    const isAssignedTrainer = batch.trainers.some(
      (trainerId) => String(trainerId) === String(req.user.id)
    );

    if (!isManagementUser && !isAssignedTrainer) {
      throw new ApiError(
        403,
        'You are not authorized to update this assessment.'
      );
    }

    if (batch.status === 'Verified') {
      throw new ApiError(
        400,
        'Assessment cannot be changed after batch verification.'
      );
    }

    const allowedFields = [
      'learningAssessmentScore',
      'learningAssessmentNotes',
      'trainerEvaluationScore',
      'trainerEvaluationNotes',
    ];

    const assessment = req.body.assessment;

    if (
      !assessment ||
      typeof assessment !== 'object' ||
      Array.isArray(assessment)
    ) {
      throw new ApiError(400, 'Please provide assessment details.');
    }

    const providedFields = Object.keys(assessment);

    if (providedFields.length === 0) {
      throw new ApiError(400, 'No assessment fields provided.');
    }

    for (const field of providedFields) {
      if (!allowedFields.includes(field)) {
        throw new ApiError(400, `Invalid assessment field: ${field}.`);
      }

      const value = assessment[field];

      if (field.endsWith('Score')) {
        if (
          value !== null &&
          (typeof value !== 'number' || !Number.isFinite(value) ||
            value < 0 || value > 100)
        ) {
          throw new ApiError(
            400,
            `${field} must be a number between 0 and 100, or null.`
          );
        }
      } else if (
        typeof value !== 'string' ||
        value.length > 1000
      ) {
        throw new ApiError(
          400,
          `${field} must be text of at most 1000 characters.`
        );
      }
    }

    Object.assign(batch.assessment, assessment);

    await batch.save();

    const updatedBatch = await TrainingBatch.findById(batch._id)
      .populate(POPULATE_FIELDS);

    res.status(200).json({
      success: true,
      message: 'Training assessment updated successfully.',
      data: { batch: updatedBatch },
    });
  }
);


/**
 * Update T1 training batch status.
 * PATCH /api/v1/training-batches/:id/status
 */
export const updateTrainingBatchStatus = asyncHandler(
  async (req, res) => {
    validateObjectId(req.params.id, 'Batch ID');

    const { status, verificationRemarks } = req.body;

    const validStatuses = [
      'Planned',
      'Scheduled',
      'Ongoing',
      'Completed',
      'Verified',
    ];

    if (!validStatuses.includes(status)) {
      throw new ApiError(400, 'Invalid training batch status.');
    }

    const batch = await TrainingBatch.findOne({
      _id: req.params.id,
      component: 'T1',
    });

    if (!batch) {
      throw new ApiError(404, 'T1 training batch not found.');
    }

    if (batch.status === 'Verified') {
      throw new ApiError(400, 'This batch has already been verified.');
    }

    const statusOrder = [
      'Planned',
      'Scheduled',
      'Ongoing',
      'Completed',
      'Verified',
    ];

    const currentIndex = statusOrder.indexOf(batch.status);
    const nextIndex = statusOrder.indexOf(status);

    if (nextIndex !== currentIndex + 1) {
      throw new ApiError(
        400,
        `Invalid status transition. Current status is ${batch.status}.`
      );
    }

    // Verification is restricted to Monitoring Officer and Project Director.
    if (status === 'Verified') {
      if (!['monitoring_officer', 'project_director'].includes(req.user.role)) {
        throw new ApiError(
          403,
          'Only a Monitoring Officer or Project Director can verify a completed batch.'
        );
      }

      if (
        verificationRemarks !== undefined &&
        (typeof verificationRemarks !== 'string' ||
          verificationRemarks.length > 1000)
      ) {
        throw new ApiError(
          400,
          'Verification remarks must be text of at most 1000 characters.'
        );
      }

      batch.verifiedBy = req.user.id;
      batch.verifiedAt = new Date();
      batch.verificationRemarks = verificationRemarks?.trim() || '';
    } else {
      if (!MANAGEMENT_ROLES.includes(req.user.role)) {
        throw new ApiError(
          403,
          'You are not authorized to update this batch status.'
        );
      }

      if (Object.prototype.hasOwnProperty.call(req.body, 'verificationRemarks')) {
        throw new ApiError(
          400,
          'Verification remarks can only be submitted during verification.'
        );
      }
    }

    batch.status = status;
    batch.updatedBy = req.user.id;

    await batch.save();

    const updatedBatch = await TrainingBatch.findById(batch._id)
      .populate(POPULATE_FIELDS);

    res.status(200).json({
      success: true,
      message: `Training batch status updated to ${status}.`,
      data: { batch: updatedBatch },
    });
  }
);

