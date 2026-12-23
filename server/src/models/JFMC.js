
import mongoose from 'mongoose';

const jfmcSchema = new mongoose.Schema(
  {
    jfmcName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    jfmcCode: {
      type: String,
      trim: true,
      uppercase: true,
      unique: true,
      sparse: true,
    },

    forestDivision: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ForestDivision',
      required: true,
    },

    village: {
      type: String,
      trim: true,
      maxlength: 150,
    },

    district: {
      type: String,
      trim: true,
      maxlength: 100,
    },

    totalMembers: {
      type: Number,
      default: 0,
      min: 0,
    },

    womenMembers: {
      type: Number,
      default: 0,
      min: 0,
      validate: {
        validator(value) {
          return value <= this.totalMembers;
        },
        message: 'Women members cannot exceed total members.',
      },
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

jfmcSchema.index({ forestDivision: 1, jfmcName: 1 });

const JFMC =
  mongoose.models.JFMC || mongoose.model('JFMC', jfmcSchema);

export default JFMC;
