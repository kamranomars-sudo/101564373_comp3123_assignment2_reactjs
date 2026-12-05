
import mongoose from 'mongoose';

const schema = new mongoose.Schema(
  {
    first_name: {
      type: String,
      required: true,
      trim: true
    },

    last_name: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true
    },

    position: {
      type: String,
      required: true,
      trim: true
    },

    salary: {
      type: Number,
      required: true,
      min: 0
    },

    date_of_joining: {
      type: Date,
      required: true
    },

    department: {
      type: String,
      required: true,
      trim: true
    },

    // Optional employee profile picture URL
    profile_picture: {
      type: String,
      default: null,
      trim: true
    },

    profile_picture_id: { type: String, select: false },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      immutable: true,
      index: true
    }
  },
  {
    toJSON: { transform(_doc, result) { delete result.profile_picture_id; } },
    timestamps: {
      createdAt: 'created_at',
      updatedAt: 'updated_at'
    }
  }
);

export default mongoose.model('Employee', schema);
