const mongoose = require("mongoose");
const attachmentSchema = require("./attachmentSchema");

const taskSchema = new mongoose.Schema(
  {
    attachments: {
      type: [attachmentSchema],
      default: [],
    },
    title: {
      type: String,
      required: [true, "Task title is required"],
      maxlength: [120, "Task title cannot exceed 120 characters"],
      trim: true,
    },
    description: {
      type: String,
      default: "",
      maxlength: [2000, "Task description cannot exceed 2000 characters"],
      trim: true,
    },
    status: {
      type: String,
      enum: ["pending", "in-progress", "completed"],
      default: "pending",
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
    },
    category: {
      type: String,
      default: "Work",
      maxlength: [40, "Task category cannot exceed 40 characters"],
      trim: true,
    },
    tags: {
      type: [String],
      default: [],
    },
    dueDate: {
      type: Date,
      default: null,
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

taskSchema.index({ userId: 1, status: 1, dueDate: 1, createdAt: -1 });

module.exports = mongoose.model("Task", taskSchema);
