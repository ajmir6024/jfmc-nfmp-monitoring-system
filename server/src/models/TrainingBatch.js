import mongoose from 'mongoose';

export const T1_STATUSES = [
  'Planned',
  'Scheduled',
  'Ongoing',
  'Completed',
  'Verified',
];

export const DOCUMENT_CATEGORIES = [
  'Attendance Sheet',
  'Training Photograph',
  'Assessment Sheet',
  'Batch Report',
  'Supporting Document',
];

const SEQUENCE_KEY = 'T1_BATCH_CODE';

const batchSequenceSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    seq: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

const BatchSequence =
  mongoose.models.BatchSequence || mongoose.model('BatchSequence', batchSequenceSchema);

const documentSchema = new mongoose.Schema(
  {
    category: {
      type: String,
      enum: DOCUMENT_CATEGORIES,
      required: true,
    },
    originalName: {
      type: String,
      required: true,
      trim: true,
    },
    fileName: {
      type: String,
      required: true,
      trim: true,
    },
    filePath: {
      type: String,
      required: true,
      trim: true,
    },
    mimeType: {
      type: String,
      required: true,
    },
    sizeBytes: {
      type: Number,
      required: true,
      min: 0,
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
  },
  { _id: true }
);

const trainingBatchSchema = new mongoose.Schema(
  {
    batchCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      match: /^T1-\d{3,}$/,
    },
    component: {
      type: String,
      default: 'T1',
      enum: ['T1'],
      immutable: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    // Confirm ref names against your existing models/files (e.g., ForestDivision / JFMC)
    forestDivision: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ForestDivision',
      required: true,
    },
    forestDivisionName: {
      type: String,
      trim: true,
    },
    jfmc: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'JFMC',
      required: true,
    },
    jfmcName: {
      type: String,
      trim: true,
    },
    trainers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    trainerNames: [
      {
        type: String,
        trim: true,
      },
    ],
    coordinators: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    coordinatorNames: [
      {
        type: String,
        trim: true,
      },
    ],
    startDate: {
      type: Date,
    },
    endDate: {
      type: Date,
      validate: {
        validator(value) {
          if (!this.startDate || !value) return true;
          return value >= this.startDate;
        },
        message: 'End date must be on or after start date.',
      },
    },
    venue: {
      type: String,
      trim: true,
      maxlength: 200,
    },
    status: {
      type: String,
      enum: T1_STATUSES,
      default: 'Planned',
      index: true,
    },
    attendance: {
      registeredParticipants: {
        type: Number,
        default: 0,
        min: 0,
      },
      actualAttendance: {
        type: Number,
        default: 0,
        min: 0,
      },
      womenParticipation: {
        type: Number,
        default: 0,
        min: 0,
      },
      jfmcMemberParticipation: {
        type: Number,
        default: 0,
        min: 0,
      },
    },
    assessment: {
      learningAssessmentScore: {
        type: Number,
        min: 0,
        max: 100,
        default: null,
      },
      learningAssessmentNotes: {
        type: String,
        trim: true,
        maxlength: 1000,
      },
      trainerEvaluationScore: {
        type: Number,
        min: 0,
        max: 100,
        default: null,
      },
      trainerEvaluationNotes: {
        type: String,
        trim: true,
        maxlength: 1000,
      },
    },
    documents: [documentSchema],
    verificationRemarks: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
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
  },
  {
    timestamps: true,
  }
);

trainingBatchSchema.index({ forestDivision: 1, status: 1 });
trainingBatchSchema.index({ jfmc: 1 });

function evaluateAttendanceRules(att = {}) {
  const errors = [];
  const registered = att.registeredParticipants ?? 0;
  const actual = att.actualAttendance ?? 0;
  const women = att.womenParticipation ?? 0;
  const jfmcMembers = att.jfmcMemberParticipation ?? 0;

  if (actual > registered) {
    errors.push({
      path: 'attendance.actualAttendance',
      message: 'Actual attendance cannot exceed registered participants.',
    });
  }

  if (women > actual) {
    errors.push({
      path: 'attendance.womenParticipation',
      message: 'Women participation cannot exceed actual attendance.',
    });
  }

  if (jfmcMembers > actual) {
    errors.push({
      path: 'attendance.jfmcMemberParticipation',
      message: 'JFMC member participation cannot exceed actual attendance.',
    });
  }

  return errors;
}

function extractAttendanceFromUpdate(update = {}) {
  const root = update || {};
  const setObj = root.$set || {};
  const merged = { ...(root.attendance || {}), ...(setObj.attendance || {}) };

  const pick = (dottedKey, nestedKey) => {
    if (Object.prototype.hasOwnProperty.call(root, dottedKey)) return root[dottedKey];
    if (Object.prototype.hasOwnProperty.call(setObj, dottedKey)) return setObj[dottedKey];
    if (Object.prototype.hasOwnProperty.call(merged, nestedKey)) return merged[nestedKey];
    return undefined;
  };

  return {
    registeredParticipants: pick(
      'attendance.registeredParticipants',
      'registeredParticipants'
    ),
    actualAttendance: pick('attendance.actualAttendance', 'actualAttendance'),
    womenParticipation: pick('attendance.womenParticipation', 'womenParticipation'),
    jfmcMemberParticipation: pick(
      'attendance.jfmcMemberParticipation',
      'jfmcMemberParticipation'
    ),
    hasAnyField:
      pick('attendance.registeredParticipants', 'registeredParticipants') !== undefined ||
      pick('attendance.actualAttendance', 'actualAttendance') !== undefined ||
      pick('attendance.womenParticipation', 'womenParticipation') !== undefined ||
      pick('attendance.jfmcMemberParticipation', 'jfmcMemberParticipation') !== undefined,
  };
}

function buildValidationError(errors, valuesObj) {
  const validationError = new mongoose.Error.ValidationError();
  for (const err of errors) {
    const leafKey = err.path.split('.')[1];
    validationError.addError(
      err.path,
      new mongoose.Error.ValidatorError({
        path: err.path,
        message: err.message,
        value: valuesObj?.[leafKey],
      })
    );
  }
  return validationError;
}

trainingBatchSchema.pre('validate', function validateAttendanceOnDoc() {
  const errors = evaluateAttendanceRules(this.attendance);
  for (const err of errors) {
    this.invalidate(err.path, err.message);
  }
});

const SINGLE_DOC_UPDATE_HOOKS = [
  'findOneAndUpdate',
  'updateOne',
  'findByIdAndUpdate',
];

for (const hookName of SINGLE_DOC_UPDATE_HOOKS) {
  trainingBatchSchema.pre(hookName, async function validateAttendanceOnSingleUpdate() {
    const update = this.getUpdate();
    const extracted = extractAttendanceFromUpdate(update);

    if (!extracted.hasAnyField) {
      return;
    }

    const filter = this.getQuery();
    const existing = await this.model
      .findOne(filter)
      .select('attendance')
      .lean();

    const currentAtt = existing?.attendance || {};
    const combinedAttendance = {
      registeredParticipants:
        extracted.registeredParticipants !== undefined
          ? extracted.registeredParticipants
          : currentAtt.registeredParticipants ?? 0,
      actualAttendance:
        extracted.actualAttendance !== undefined
          ? extracted.actualAttendance
          : currentAtt.actualAttendance ?? 0,
      womenParticipation:
        extracted.womenParticipation !== undefined
          ? extracted.womenParticipation
          : currentAtt.womenParticipation ?? 0,
      jfmcMemberParticipation:
        extracted.jfmcMemberParticipation !== undefined
          ? extracted.jfmcMemberParticipation
          : currentAtt.jfmcMemberParticipation ?? 0,
    };

    const errors = evaluateAttendanceRules(combinedAttendance);
    if (errors.length > 0) {
      throw buildValidationError(errors, combinedAttendance);
    }
  });
}

trainingBatchSchema.pre('updateMany', async function validateAttendanceOnBulkUpdate() {
  const update = this.getUpdate();
  const extracted = extractAttendanceFromUpdate(update);

  if (!extracted.hasAnyField) {
    return;
  }

  const filter = this.getQuery();
  const matchingDocs = await this.model
    .find(filter)
    .select('_id attendance')
    .lean();

  for (const doc of matchingDocs) {
    const currentAtt = doc?.attendance || {};
    const combinedAttendance = {
      registeredParticipants:
        extracted.registeredParticipants !== undefined
          ? extracted.registeredParticipants
          : currentAtt.registeredParticipants ?? 0,
      actualAttendance:
        extracted.actualAttendance !== undefined
          ? extracted.actualAttendance
          : currentAtt.actualAttendance ?? 0,
      womenParticipation:
        extracted.womenParticipation !== undefined
          ? extracted.womenParticipation
          : currentAtt.womenParticipation ?? 0,
      jfmcMemberParticipation:
        extracted.jfmcMemberParticipation !== undefined
          ? extracted.jfmcMemberParticipation
          : currentAtt.jfmcMemberParticipation ?? 0,
    };

    const errors = evaluateAttendanceRules(combinedAttendance);
    if (errors.length > 0) {
      throw buildValidationError(errors, combinedAttendance);
    }
  }
});

export function isDuplicateBatchCodeError(error) {
  if (!error) return false;
  if (error.code === 11000) {
    return (
      Boolean(error.keyPattern?.batchCode) ||
      Boolean(error.keyValue && Object.prototype.hasOwnProperty.call(error.keyValue, 'batchCode')) ||
      String(error.message || '').includes('batchCode')
    );
  }
  return false;
}

async function getHighestExistingBatchNumber(model) {
  const codes = await model
    .find({ batchCode: /^T1-\d+$/ })
    .select('batchCode')
    .lean();

  let maxNum = 0;
  for (const doc of codes) {
    const match = /^T1-(\d+)$/i.exec(doc?.batchCode || '');
    if (match) {
      const parsed = Number.parseInt(match[1], 10);
      if (!Number.isNaN(parsed) && parsed > maxNum) {
        maxNum = parsed;
      }
    }
  }
  return maxNum;
}

async function ensureSequenceInitialized(model) {
  const existingSeq = await BatchSequence.findOne({ key: SEQUENCE_KEY }).lean();
  if (existingSeq) {
    return;
  }

  const highestExisting = await getHighestExistingBatchNumber(model);

  try {
    await BatchSequence.create({ key: SEQUENCE_KEY, seq: highestExisting });
  } catch (err) {
    if (err?.code !== 11000) {
      throw err;
    }
  }
}

trainingBatchSchema.statics.generateNextBatchCode = async function (maxAttempts = 10) {
  await ensureSequenceInitialized(this);

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const counterDoc = await BatchSequence.findOneAndUpdate(
      { key: SEQUENCE_KEY },
      { $inc: { seq: 1 } },
      { new: true }
    );

    const nextNumber = counterDoc?.seq ?? 1;
    const candidateCode = `T1-${String(nextNumber).padStart(3, '0')}`;
    const alreadyExists = await this.exists({ batchCode: candidateCode });

    if (!alreadyExists) {
      return candidateCode;
    }
  }

  throw new Error('Unable to generate a unique T1 batch code after multiple attempts.');
};

const TrainingBatch =
  mongoose.models.TrainingBatch || mongoose.model('TrainingBatch', trainingBatchSchema);

export default TrainingBatch;