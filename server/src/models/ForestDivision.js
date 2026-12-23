
import mongoose from 'mongoose';

const forestDivisionSchema = new mongoose.Schema(
  {
    divisionName: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      maxlength: 150,
    },

    district: {
      type: String,
      trim: true,
      maxlength: 100,
    },

    divisionCode: {
      type: String,
      trim: true,
      uppercase: true,
      unique: true,
      sparse: true,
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

const ForestDivision =
  mongoose.models.ForestDivision ||
  mongoose.model('ForestDivision', forestDivisionSchema);

export default ForestDivision;
