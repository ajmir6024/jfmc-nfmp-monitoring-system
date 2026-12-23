
import mongoose from 'mongoose';

import ForestDivision from '../models/ForestDivision.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

const validateObjectId = (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, 'Invalid Forest Division ID.');
  }
};

// Create Forest Division
export const createForestDivision = asyncHandler(async (req, res) => {
  const { divisionName, divisionCode, district } = req.body;

  if (!divisionName || !divisionName.trim()) {
    throw new ApiError(400, 'Forest Division name is required.');
  }

  const division = await ForestDivision.create({
    divisionName,
    divisionCode,
    district,
    createdBy: req.user.id,
  });

  res.status(201).json({
    success: true,
    message: 'Forest Division created successfully.',
    data: { division },
  });
});

// Get all Forest Divisions
export const getForestDivisions = asyncHandler(async (req, res) => {
  const { search, district, active } = req.query;

  const filter = {};

  if (typeof search === 'string' && search.trim()) {
    filter.divisionName = {
      $regex: search.trim(),
      $options: 'i',
    };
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

  const divisions = await ForestDivision.find(filter)
    .populate('createdBy', 'fullName email')
    .sort({ divisionName: 1 });

  res.status(200).json({
    success: true,
    message: 'Forest Divisions retrieved successfully.',
    results: divisions.length,
    data: { divisions },
  });
});

// Get one Forest Division
export const getForestDivisionById = asyncHandler(async (req, res) => {
  validateObjectId(req.params.id);

  const division = await ForestDivision.findById(req.params.id)
    .populate('createdBy', 'fullName email');

  if (!division) {
    throw new ApiError(404, 'Forest Division not found.');
  }

  res.status(200).json({
    success: true,
    message: 'Forest Division retrieved successfully.',
    data: { division },
  });
});

// Update Forest Division
export const updateForestDivision = asyncHandler(async (req, res) => {
  validateObjectId(req.params.id);

  const allowedFields = ['divisionName', 'divisionCode', 'district'];
  const updates = {};

  for (const field of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(req.body, field)) {
      updates[field] = req.body[field];
    }
  }

  if (Object.keys(updates).length === 0) {
    throw new ApiError(400, 'No valid fields provided for updating.');
  }

  const division = await ForestDivision.findByIdAndUpdate(
    req.params.id,
    updates,
    {
      new: true,
      runValidators: true,
    }
  ).populate('createdBy', 'fullName email');

  if (!division) {
    throw new ApiError(404, 'Forest Division not found.');
  }

  res.status(200).json({
    success: true,
    message: 'Forest Division updated successfully.',
    data: { division },
  });
});

// Activate or deactivate Forest Division
export const updateForestDivisionStatus = asyncHandler(async (req, res) => {
  validateObjectId(req.params.id);

  const { isActive } = req.body;

  if (typeof isActive !== 'boolean') {
    throw new ApiError(400, 'isActive must be true or false.');
  }

  const division = await ForestDivision.findByIdAndUpdate(
    req.params.id,
    { isActive },
    { new: true, runValidators: true }
  );

  if (!division) {
    throw new ApiError(404, 'Forest Division not found.');
  }

  res.status(200).json({
    success: true,
    message: `Forest Division ${isActive ? 'activated' : 'deactivated'} successfully.`,
    data: { division },
  });
});
