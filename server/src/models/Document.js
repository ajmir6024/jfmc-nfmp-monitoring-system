
import mongoose from 'mongoose';

export const DOCUMENT_CATEGORIES = [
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
];

export const DOCUMENT_STATUSES = [
  'Pending',
  'Verified',
  'Rejected',
];

const documentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 160,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: '',
    },

    category: {
      type: String,
      enum: DOCUMENT_CATEGORIES,
      required: true,
    },

    originalName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 255,
    },

    storedName: {
      type: String,
      required: true,
      unique: true,
    },

    mimeType: {
      type: String,
      required: true,
    },

    extension: {
      type: String,
      required: true,
    },

    sizeBytes: {
      type: Number,
      required: true,
      min: 1,
    },

    forestDivision: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ForestDivision',
      default: null,
      index: true,
    },

    jfmc: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'JFMC',
      default: null,
      index: true,
    },

    participant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Participant',
      default: null,
      index: true,
    },

    trainingBatch: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TrainingBatch',
      default: null,
      index: true,
    },

    isSharedWithParticipant: {
      type: Boolean,
      default: false,
      index: true,
    },

    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    uploadedAt: {
      type: Date,
      default: Date.now,
    },

    status: {
      type: String,
      enum: DOCUMENT_STATUSES,
      default: 'Pending',
      index: true,
    },

    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },

    verifiedAt: {
      type: Date,
      default: null,
    },

    verificationRemarks: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },

    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },

    deletedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },

    deletedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

documentSchema.index({ forestDivision: 1, category: 1, createdAt: -1 });
documentSchema.index({ participant: 1, isSharedWithParticipant: 1 });

const Document =
  mongoose.models.Document ||
  mongoose.model('Document', documentSchema);

export default Document;
