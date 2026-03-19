const mongoose = require("mongoose");
const attachmentSchema = require("./attachmentSchema");

const noteSchema = new mongoose.Schema(
  {
    attachments: {
      type: [attachmentSchema],
      default: [],
    },
    title: {
      type: String,
      required: [true, "Note title is required"],
      maxlength: [120, "Note title cannot exceed 120 characters"],
      trim: true,
    },
    content: {
      type: String,
      default: "",
      maxlength: [5000, "Note content cannot exceed 5000 characters"],
      trim: true,
    },
    tags: {
      type: [String],
      default: [],
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

noteSchema.index({ userId: 1, updatedAt: -1 });

module.exports = mongoose.model("Note", noteSchema);
