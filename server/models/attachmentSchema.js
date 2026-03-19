const mongoose = require("mongoose");

const attachmentSchema = new mongoose.Schema(
  {
    mimeType: {
      type: String,
      required: true,
      trim: true,
    },
    originalName: {
      type: String,
      required: true,
      maxlength: [260, "Attachment name cannot exceed 260 characters"],
      trim: true,
    },
    relativePath: {
      type: String,
      required: true,
      trim: true,
    },
    size: {
      type: Number,
      required: true,
      min: 0,
    },
    storedName: {
      type: String,
      required: true,
      trim: true,
    },
    uploadedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    _id: true,
    id: false,
  },
);

module.exports = attachmentSchema;
