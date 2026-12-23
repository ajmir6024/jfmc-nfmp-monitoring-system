
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

export const USER_ROLES = [
  'project_director',
  'administrator',
  'monitoring_officer',
  'district_officer',
  'training_coordinator',
];

export const USER_STATUSES = [
  'pending',
  'approved',
  'rejected',
  'suspended',
];

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },

    mobile: {
      type: String,
      trim: true,
      match: /^[6-9]\d{9}$/,
    },

    password: {
      type: String,
      required: true,
      minlength: 8,
      select: false,
    },

    designation: {
      type: String,
      trim: true,
      maxlength: 100,
    },

    forestDivision: {
      type: String,
      trim: true,
      maxlength: 100,
    },

    district: {
      type: String,
      trim: true,
      maxlength: 100,
    },

    role: {
      type: String,
      enum: [...USER_ROLES, null],
      default: null,
    },

    status: {
      type: String,
      enum: USER_STATUSES,
      default: 'pending',
      index: true,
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

    rejectedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },

    rejectedAt: {
      type: Date,
      default: null,
    },

    rejectionReason: {
      type: String,
      trim: true,
      maxlength: 500,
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

// Index for finding pending registrations efficiently.
userSchema.index({ status: 1, createdAt: -1 });

// Password hashing and password-change token invalidation.
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;

  const salt = await bcrypt.genSalt(12);

  this.password = await bcrypt.hash(this.password, salt);

  if (!this.isNew) {
    this.passwordChangedAt = new Date(Date.now() - 1000);
    this.tokenVersion += 1;
  }
});

// Compare entered password with stored bcrypt hash.
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Check whether password was changed after JWT issuance.
userSchema.methods.changedPasswordAfter = function (
  jwtIssuedAtTimestamp
) {
  if (!this.passwordChangedAt) return false;

  const changedTimestamp = Math.floor(
    this.passwordChangedAt.getTime() / 1000
  );

  return jwtIssuedAtTimestamp < changedTimestamp;
};

const User = mongoose.model('User', userSchema);

export default User;
