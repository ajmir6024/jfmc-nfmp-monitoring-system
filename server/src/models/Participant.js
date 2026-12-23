
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

export const PARTICIPANT_STATUSES = [
  'pending',
  'active',
  'inactive',
  'suspended',
  'rejected',
];

const participantSchema = new mongoose.Schema(
  {
    participantCode: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
      uppercase: true,
      index: true,
    },

    fullName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 120,
    },

    email: {
      type: String,
      lowercase: true,
      trim: true,
      sparse: true,
      unique: true,
    },

    mobile: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      match: /^[6-9]\d{9}$/,
    },

    password: {
      type: String,
      required: true,
      minlength: 8,
      select: false,
    },

    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other', 'Prefer not to say'],
      required: true,
    },

    age: {
      type: Number,
      min: 18,
      max: 100,
    },

    designation: {
      type: String,
      trim: true,
      maxlength: 100,
    },

    district: {
      type: String,
      trim: true,
      maxlength: 100,
    },

    forestDivision: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ForestDivision',
      default: null,
    },

    jfmc: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'JFMC',
      default: null,
    },

    address: {
      type: String,
      trim: true,
      maxlength: 500,
    },

    status: {
      type: String,
      enum: PARTICIPANT_STATUSES,
      default: 'active',
      index: true,
    },

    // Null for public self-registration.
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },

    registrationSource: {
      type: String,
      enum: ['staff', 'public'],
      default: 'staff',
    },

    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },

    approvedAt: {
      type: Date,
      default: null,
    },

    lastLoginAt: {
      type: Date,
      default: null,
    },

    passwordChangedAt: {
      type: Date,
      default: null,
    },

    tokenVersion: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,

    toJSON: {
      transform(_doc, ret) {
        delete ret.password;
        delete ret.__v;
        return ret;
      },
    },

    toObject: {
      transform(_doc, ret) {
        delete ret.password;
        delete ret.__v;
        return ret;
      },
    },
  }
);

participantSchema.pre('save', async function () {
  if (!this.isModified('password')) return;

  this.password = await bcrypt.hash(this.password, 12);

  if (!this.isNew) {
    this.passwordChangedAt = new Date(Date.now() - 1000);
    this.tokenVersion += 1;
  }
});

participantSchema.methods.comparePassword = function (
  candidatePassword
) {
  return bcrypt.compare(candidatePassword, this.password);
};

participantSchema.methods.changedPasswordAfter = function (
  issuedAt
) {
  if (!this.passwordChangedAt) return false;

  return (
    issuedAt <
    Math.floor(this.passwordChangedAt.getTime() / 1000)
  );
};

participantSchema.index({ forestDivision: 1, jfmc: 1 });
participantSchema.index({ fullName: 1 });

const Participant =
  mongoose.models.Participant ||
  mongoose.model('Participant', participantSchema);

export default Participant;
