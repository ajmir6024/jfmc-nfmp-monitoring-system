
import mongoose from 'mongoose';

import JFMC from '../models/JFMC.js';
import ForestDivision from '../models/ForestDivision.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

const validateObjectId = (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, 'Invalid ID provided.');
  }
};

// Create JFMC
export const createJFMC = asyncHandler(async (req, res) => {
  const {
    jfmcName,
    jfmcCode,
    forestDivision,
    village,
    district,
    totalMembers,
    womenMembers,
  } = req.body;

  if (!jfmcName || !jfmcName.trim() || !forestDivision) {
    throw new ApiError(
      400,
      'JFMC name and Forest Division are required.'
    );
  }

  validateObjectId(forestDivision);

  const division = await ForestDivision.findOne({
    _id: forestDivision,
    isActive: true,
  });

  if (!division) {
    throw new ApiError(404, 'Active Forest Division not found.');
  }

  const jfmc = await JFMC.create({
    jfmcName,
    jfmcCode,
    forestDivision: division._id,
    village,
    district,
    totalMembers,
    womenMembers,
    createdBy: req.user.id,
  });

  const populatedJFMC = await JFMC.findById(jfmc._id)
    .populate('forestDivision', 'divisionName divisionCode district')
    .populate('createdBy', 'fullName email');

  res.status(201).json({
    success: true,
    message: 'JFMC created successfully.',
    data: { jfmc: populatedJFMC },
  });
});

// Get all JFMCs
export const getAllJFMCs = asyncHandler(async (req, res) => {
  const { search, forestDivision, district, active } = req.query;

  const filter = {};

  if (typeof search === 'string' && search.trim()) {
    filter.jfmcName = {
      $regex: search.trim(),
      $options: 'i',
    };
  }

  if (forestDivision) {
    validateObjectId(forestDivision);
    filter.forestDivision = forestDivision;
  }

  if (typeof district === 'string' && district.trim()) {
    filter.district = district.trim();
  }

  if (active !== undefined) {
    if (!['true', 'false'].includes(active)) {
      throw new ApiError(400, 'The active filter must be true or false.');
    }

    filter.isActive = active === 'true';
  }

  const jfmcs = await JFMC.find(filter)
    .populate('forestDivision', 'divisionName divisionCode district')
    .populate('createdBy', 'fullName email')
    .sort({ jfmcName: 1 });

  res.status(200).json({
    success: true,
    message: 'JFMC records retrieved successfully.',
    results: jfmcs.length,
    data: { jfmcs },
  });
});

// Get one JFMC
export const getJFMCById = asyncHandler(async (req, res) => {
  validateObjectId(req.params.id);

  const jfmc = await JFMC.findById(req.params.id)
    .populate('forestDivision', 'divisionName divisionCode district')
    .populate('createdBy', 'fullName email');

  if (!jfmc) {
    throw new ApiError(404, 'JFMC not found.');
  }

  res.status(200).json({
    success: true,
    message: 'JFMC retrieved successfully.',
    data: { jfmc },
  });
});

// Update JFMC
export const updateJFMC = asyncHandler(async (req, res) => {
  validateObjectId(req.params.id);

  const allowedFields = [
    'jfmcName',
    'jfmcCode',
    'forestDivision',
    'village',
    'district',
    'totalMembers',
    'womenMembers',
  ];

  const updates = {};

  for (const field of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(req.body, field)) {
      updates[field] = req.body[field];
    }
  }

  if (Object.keys(updates).length === 0) {
    throw new ApiError(400, 'No valid fields provided for updating.');
  }

  const jfmc = await JFMC.findById(req.params.id);

  if (!jfmc) {
    throw new ApiError(404, 'JFMC not found.');
  }

  const nextDivisionId = updates.forestDivision ?? jfmc.forestDivision;

  validateObjectId(nextDivisionId);

  const division = await ForestDivision.findOne({
    _id: nextDivisionId,
    isActive: true,
  });

  if (!division) {
    throw new ApiError(404, 'Active Forest Division not found.');
  }

  Object.assign(jfmc, updates);

  jfmc.forestDivision = division._id;

  await jfmc.save();

  const updatedJFMC = await JFMC.findById(jfmc._id)
    .populate('forestDivision', 'divisionName divisionCode district')
    .populate('createdBy', 'fullName email');

  res.status(200).json({
    success: true,
    message: 'JFMC updated successfully.',
    data: { jfmc: updatedJFMC },
  });
});

// Activate or deactivate JFMC
export const updateJFMCStatus = asyncHandler(async (req, res) => {
  validateObjectId(req.params.id);

  const { isActive } = req.body;

  if (typeof isActive !== 'boolean') {
    throw new ApiError(400, 'isActive must be true or false.');
  }

  const jfmc = await JFMC.findById(req.params.id);

  if (!jfmc) {
    throw new ApiError(404, 'JFMC not found.');
  }

  jfmc.isActive = isActive;
  await jfmc.save();

  res.status(200).json({
    success: true,
    message: `JFMC ${isActive ? 'activated' : 'deactivated'} successfully.`,
    data: { jfmc },
  });
});
