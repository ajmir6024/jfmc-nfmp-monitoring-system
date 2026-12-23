
import mongoose from 'mongoose';
import path from 'path';
import fs from 'fs/promises';

import Document from '../models/Document.js';
import ForestDivision from '../models/ForestDivision.js';
import JFMC from '../models/JFMC.js';
import Participant from '../models/Participant.js';
import TrainingBatch from '../models/TrainingBatch.js';

import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

import {
  getStoredFilePath,
  removeStoredFile,
  validateStoredDocument,
} from '../services/documentStorageService.js';

const GLOBAL_ROLES = ['project_director', 'administrator'];

const STAFF_ROLES = [
  ...GLOBAL_ROLES,
  'monitoring_officer',
  'district_officer',
  'training_coordinator',
];

const VERIFICATION_ROLES = [
  'project_director',
  'administrator',
  'monitoring_officer',
];

const POPULATE_FIELDS = [
  { path: 'forestDivision', select: 'divisionName divisionCode district' },
  { path: 'jfmc', select: 'jfmcName jfmcCode village district' },
  { path: 'participant', select: 'fullName participantCode mobile district' },
  { path: 'trainingBatch', select: 'batchCode title status' },
  { path: 'uploadedBy', select: 'fullName email role' },
  { path: 'verifiedBy', select: 'fullName email role' },
];

const validateObjectId = (id, fieldName) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, `Invalid ${fieldName}.`);
  }
};

const isGlobalUser = (user) => GLOBAL_ROLES.includes(user.role);

const getAccessibleDivisionIds = async (user) => {
  if (isGlobalUser(user)) return null;

  let divisions = [];

  if (user.role === 'district_officer') {
    if (!user.district) return [];

    divisions = await ForestDivision.find({
      district: new RegExp(
        `^${String(user.district).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`,
        'i'
      ),
      isActive: true,
    }).select('_id');
  } else {
    if (!user.forestDivision) return [];

    const assignedDivision = String(user.forestDivision).trim();

    const conditions = [
      {
        divisionName: {
          $regex: `^${assignedDivision.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`,
          $options: 'i',
        },
      },
      {
        divisionCode: {
          $regex: `^${assignedDivision.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`,
          $options: 'i',
        },
      },
    ];

    if (mongoose.isValidObjectId(assignedDivision)) {
      conditions.push({ _id: assignedDivision });
    }

    divisions = await ForestDivision.find({
      $or: conditions,
      isActive: true,
    }).select('_id');
  }

  return divisions.map((division) => division._id);
};

const ensureDivisionAccess = async (user, divisionId) => {
  if (isGlobalUser(user)) return;

  if (!divisionId) {
    throw new ApiError(
      403,
      'A Forest Division must be linked to this document.'
    );
  }

  const accessibleIds = await getAccessibleDivisionIds(user);

  const allowed = accessibleIds.some(
    (id) => String(id) === String(divisionId)
  );

  if (!allowed) {
    throw new ApiError(
      403,
      'You are not authorized to access this Forest Division.'
    );
  }
};

const getDocumentForStaff = async (id, user) => {
  validateObjectId(id, 'Document ID');

  const document = await Document.findOne({
    _id: id,
    isDeleted: false,
  });

  if (!document) {
    throw new ApiError(404, 'Document not found.');
  }

  if (!STAFF_ROLES.includes(user.role)) {
    throw new ApiError(403, 'You are not authorized to access documents.');
  }

  if (!isGlobalUser(user)) {
    await ensureDivisionAccess(user, document.forestDivision);
  }

  return document;
};

const validateDocumentLinks = async (user, links) => {
  let forestDivision = links.forestDivision || null;
  let jfmc = null;
  let participant = null;
  let trainingBatch = null;

  if (links.jfmc) {
    validateObjectId(links.jfmc, 'JFMC ID');

    jfmc = await JFMC.findOne({
      _id: links.jfmc,
      isActive: true,
    });

    if (!jfmc) {
      throw new ApiError(404, 'Active JFMC not found.');
    }

    if (
      forestDivision &&
      String(forestDivision) !== String(jfmc.forestDivision)
    ) {
      throw new ApiError(
        400,
        'The selected JFMC does not belong to the selected Forest Division.'
      );
    }

    forestDivision = jfmc.forestDivision;
  }

  if (links.participant) {
    validateObjectId(links.participant, 'Participant ID');

    participant = await Participant.findById(links.participant);

    if (!participant || participant.status !== 'active') {
      throw new ApiError(404, 'Active participant not found.');
    }

    if (
      forestDivision &&
      participant.forestDivision &&
      String(forestDivision) !== String(participant.forestDivision)
    ) {
      throw new ApiError(
        400,
        'The participant does not belong to the selected Forest Division.'
      );
    }

    if (!forestDivision && participant.forestDivision) {
      forestDivision = participant.forestDivision;
    }

    if (
      jfmc &&
      participant.jfmc &&
      String(jfmc._id) !== String(participant.jfmc)
    ) {
      throw new ApiError(
        400,
        'The participant does not belong to the selected JFMC.'
      );
    }
  }

  if (links.trainingBatch) {
    validateObjectId(links.trainingBatch, 'Training Batch ID');

    trainingBatch = await TrainingBatch.findOne({
      _id: links.trainingBatch,
      component: 'T1',
    });

    if (!trainingBatch) {
      throw new ApiError(404, 'T1 training batch not found.');
    }

    if (
      forestDivision &&
      String(forestDivision) !== String(trainingBatch.forestDivision)
    ) {
      throw new ApiError(
        400,
        'The training batch belongs to a different Forest Division.'
      );
    }

    if (
      jfmc &&
      String(jfmc._id) !== String(trainingBatch.jfmc)
    ) {
      throw new ApiError(
        400,
        'The training batch belongs to a different JFMC.'
      );
    }

    forestDivision = trainingBatch.forestDivision;

    if (!jfmc) {
      jfmc = await JFMC.findById(trainingBatch.jfmc);
    }
  }

  if (forestDivision) {
    validateObjectId(forestDivision, 'Forest Division ID');

    const division = await ForestDivision.findOne({
      _id: forestDivision,
      isActive: true,
    });

    if (!division) {
      throw new ApiError(404, 'Active Forest Division not found.');
    }

    await ensureDivisionAccess(user, division._id);
  } else if (!isGlobalUser(user)) {
    throw new ApiError(
      403,
      'A linked Forest Division is required for your account.'
    );
  }

  return {
    forestDivision,
    jfmc: jfmc?._id || null,
    participant: participant?._id || null,
    trainingBatch: trainingBatch?._id || null,
  };
};

const safeOriginalName = (name) =>
  path.basename(String(name || 'document'))
    .replace(/[\r\n"]/g, '_')
    .slice(0, 255);

const sendDocumentFile = async (document, res, inline = false) => {
  const filePath = getStoredFilePath(document.storedName);

  try {
    await fs.access(filePath);
  } catch {
    throw new ApiError(404, 'The stored document file could not be found.');
  }

  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Type', document.mimeType);

  const filename = safeOriginalName(document.originalName);

  const disposition = inline ? 'inline' : 'attachment';

  res.setHeader(
    'Content-Disposition',
    `${disposition}; filename*=UTF-8''${encodeURIComponent(filename)}`
  );

  res.sendFile(filePath);
};

/**
 * Upload a project document.
 * POST /api/v1/documents
 */
export const uploadProjectDocument = asyncHandler(async (req, res) => {
  if (!STAFF_ROLES.includes(req.user.role)) {
    throw new ApiError(403, 'You are not authorized to upload documents.');
  }

  if (!req.file) {
    throw new ApiError(400, 'Please select a document to upload.');
  }

  let storedFileInfo;

  try {
    storedFileInfo = await validateStoredDocument(
      req.file.path,
      req.file.originalname
    );

    const {
      title,
      description = '',
      category,
      forestDivision: requestedDivision,
      jfmc: requestedJfmc,
      participant: requestedParticipant,
      trainingBatch: requestedBatch,
    } = req.body;

    if (!title || typeof title !== 'string' || title.trim().length < 2) {
      throw new ApiError(400, 'Document title must contain at least 2 characters.');
    }

    if (
      typeof description !== 'string' ||
      description.length > 2000
    ) {
      throw new ApiError(400, 'Document description is invalid.');
    }

    if (
      !category ||
      ![
        'Project Report',
        'Training',
        'Attendance Sheet',
        'Training Photograph',
        'Assessment Sheet',
        'Batch Report',
        'Certificate',
        'Participant Document',
        'Supporting Document',
        'Other',
      ].includes(category)
    ) {
      throw new ApiError(400, 'Invalid document category.');
    }

    const isShared =
      req.body.isSharedWithParticipant === true ||
      req.body.isSharedWithParticipant === 'true';

    const links = await validateDocumentLinks(req.user, {
      forestDivision: requestedDivision,
      jfmc: requestedJfmc,
      participant: requestedParticipant,
      trainingBatch: requestedBatch,
    });

    if (isShared && !links.participant) {
      throw new ApiError(
        400,
        'A participant must be selected before sharing a document.'
      );
    }

    const document = await Document.create({
      title: title.trim(),
      description: description.trim(),
      category,
      originalName: safeOriginalName(req.file.originalname),
      storedName: req.file.filename,
      mimeType: storedFileInfo.mimeType,
      extension: storedFileInfo.extension,
      sizeBytes: req.file.size,
      ...links,
      isSharedWithParticipant: isShared,
      uploadedBy: req.user.id,
      status: 'Pending',
    });

    const populatedDocument = await Document.findById(document._id)
      .populate(POPULATE_FIELDS);

    res.status(201).json({
      success: true,
      message: 'Document uploaded successfully.',
      data: { document: populatedDocument },
    });
  } catch (error) {
    await removeStoredFile(req.file.filename).catch(() => {});
    throw error;
  }
});

/**
 * List documents with filters and pagination.
 * GET /api/v1/documents
 */
export const listProjectDocuments = asyncHandler(async (req, res) => {
  if (!STAFF_ROLES.includes(req.user.role)) {
    throw new ApiError(403, 'You are not authorized to view documents.');
  }

  const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);

  const limit = Math.min(
    Math.max(Number.parseInt(req.query.limit, 10) || 10, 1),
    100
  );

  const filter = { isDeleted: false };

  if (!isGlobalUser(req.user)) {
    const divisionIds = await getAccessibleDivisionIds(req.user);
    filter.forestDivision = { $in: divisionIds };
  }

  if (req.query.category) {
    filter.category = req.query.category;
  }

  if (req.query.status) {
    filter.status = req.query.status;
  }

  if (req.query.forestDivision) {
    validateObjectId(req.query.forestDivision, 'Forest Division ID');

    await ensureDivisionAccess(req.user, req.query.forestDivision);

    filter.forestDivision = req.query.forestDivision;
  }

  if (req.query.jfmc) {
    validateObjectId(req.query.jfmc, 'JFMC ID');
    filter.jfmc = req.query.jfmc;
  }

  if (req.query.participant) {
    validateObjectId(req.query.participant, 'Participant ID');
    filter.participant = req.query.participant;
  }

  if (req.query.trainingBatch) {
    validateObjectId(req.query.trainingBatch, 'Training Batch ID');
    filter.trainingBatch = req.query.trainingBatch;
  }

  if (req.query.search) {
    const search = String(req.query.search).trim().slice(0, 100);

    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

      filter.$or = [
        { title: { $regex: escaped, $options: 'i' } },
        { originalName: { $regex: escaped, $options: 'i' } },
        { description: { $regex: escaped, $options: 'i' } },
      ];
    }
  }

  const skip = (page - 1) * limit;

  const [documents, total] = await Promise.all([
    Document.find(filter)
      .populate(POPULATE_FIELDS)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),

    Document.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    message: 'Documents retrieved successfully.',
    data: {
      documents,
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
 * Get a single document's metadata.
 * GET /api/v1/documents/:id
 */
export const getProjectDocument = asyncHandler(async (req, res) => {
  const document = await getDocumentForStaff(req.params.id, req.user);

  await document.populate(POPULATE_FIELDS);

  res.status(200).json({
    success: true,
    data: { document },
  });
});

/**
 * Download a document.
 * GET /api/v1/documents/:id/download
 */
export const downloadProjectDocument = asyncHandler(async (req, res) => {
  const document = await getDocumentForStaff(req.params.id, req.user);

  await sendDocumentFile(document, res, false);
});

/**
 * View a document inline.
 * GET /api/v1/documents/:id/view
 */
export const viewProjectDocument = asyncHandler(async (req, res) => {
  const document = await getDocumentForStaff(req.params.id, req.user);

  await sendDocumentFile(document, res, true);
});

/**
 * Verify or reject a document.
 * PATCH /api/v1/documents/:id/verify
 */
export const verifyProjectDocument = asyncHandler(async (req, res) => {
  if (!VERIFICATION_ROLES.includes(req.user.role)) {
    throw new ApiError(
      403,
      'You are not authorized to verify documents.'
    );
  }

  const document = await getDocumentForStaff(req.params.id, req.user);

  const { status, verificationRemarks = '' } = req.body;

  if (!['Verified', 'Rejected'].includes(status)) {
    throw new ApiError(
      400,
      'Document status must be Verified or Rejected.'
    );
  }

  if (
    typeof verificationRemarks !== 'string' ||
    verificationRemarks.length > 1000
  ) {
    throw new ApiError(400, 'Verification remarks are invalid.');
  }

  document.status = status;
  document.verifiedBy = req.user.id;
  document.verifiedAt = new Date();
  document.verificationRemarks = verificationRemarks.trim();

  await document.save();

  await document.populate(POPULATE_FIELDS);

  res.status(200).json({
    success: true,
    message: `Document ${status.toLowerCase()} successfully.`,
    data: { document },
  });
});

/**
 * Change participant sharing permission.
 * PATCH /api/v1/documents/:id/share
 */
export const updateDocumentSharing = asyncHandler(async (req, res) => {
  const document = await getDocumentForStaff(req.params.id, req.user);

  const isShared =
    req.body.isSharedWithParticipant === true ||
    req.body.isSharedWithParticipant === 'true';

  if (isShared && !document.participant) {
    throw new ApiError(
      400,
      'A participant must be linked before sharing this document.'
    );
  }

  if (
    req.body.isSharedWithParticipant !== true &&
    req.body.isSharedWithParticipant !== false &&
    req.body.isSharedWithParticipant !== 'true' &&
    req.body.isSharedWithParticipant !== 'false'
  ) {
    throw new ApiError(
      400,
      'isSharedWithParticipant must be true or false.'
    );
  }

  document.isSharedWithParticipant = isShared;

  await document.save();

  res.status(200).json({
    success: true,
    message: isShared
      ? 'Document shared with participant.'
      : 'Participant access removed.',
    data: {
      document: {
        id: document._id,
        isSharedWithParticipant: document.isSharedWithParticipant,
      },
    },
  });
});

/**
 * Delete a document.
 * DELETE /api/v1/documents/:id
 */
export const deleteProjectDocument = asyncHandler(async (req, res) => {
  const document = await getDocumentForStaff(req.params.id, req.user);

  const isUploader =
    String(document.uploadedBy) === String(req.user.id);

  if (!isGlobalUser(req.user) && !isUploader) {
    throw new ApiError(
      403,
      'Only the uploader or a Project Director/Administrator can delete this document.'
    );
  }

  await removeStoredFile(document.storedName);

  document.isDeleted = true;
  document.deletedBy = req.user.id;
  document.deletedAt = new Date();
  document.isSharedWithParticipant = false;

  await document.save();

  res.status(200).json({
    success: true,
    message: 'Document deleted successfully.',
  });
});

/**
 * List documents explicitly shared with the logged-in participant.
 * GET /api/v1/documents/participant/my-documents
 */
export const listParticipantDocuments = asyncHandler(async (req, res) => {
  const documents = await Document.find({
    participant: req.participant.id,
    isSharedWithParticipant: true,
    isDeleted: false,
  })
    .select(
      'title description category originalName mimeType sizeBytes status uploadedAt createdAt'
    )
    .populate('forestDivision', 'divisionName')
    .populate('jfmc', 'jfmcName')
    .populate('trainingBatch', 'batchCode title')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    message: 'Your shared documents were retrieved successfully.',
    data: { documents },
  });
});

/**
 * Participant downloads a document explicitly shared with them.
 * GET /api/v1/documents/participant/my-documents/:id/download
 */
export const downloadParticipantDocument = asyncHandler(
  async (req, res) => {
    validateObjectId(req.params.id, 'Document ID');

    const document = await Document.findOne({
      _id: req.params.id,
      participant: req.participant.id,
      isSharedWithParticipant: true,
      isDeleted: false,
    });

    if (!document) {
      throw new ApiError(404, 'Shared document not found.');
    }

    await sendDocumentFile(document, res, false);
  }
);
