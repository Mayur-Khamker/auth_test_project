const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["task-deadline", "habit-missed", "goal-deadline"],
      required: true,
    },
    title: {
      type: String,
      required: true,
      maxlength: [160, "Notification title cannot exceed 160 characters"],
      trim: true,
    },
    message: {
      type: String,
      required: true,
      maxlength: [500, "Notification message cannot exceed 500 characters"],
      trim: true,
    },
    resourceType: {
      type: String,
      enum: ["task", "habit", "goal"],
      required: true,
    },
    resourceId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    notificationKey: {
      type: String,
      required: true,
      trim: true,
    },
    eventDate: {
      type: Date,
      default: null,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    readAt: {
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

notificationSchema.index({ userId: 1, notificationKey: 1 }, { unique: true });
notificationSchema.index({ userId: 1, isRead: 1, eventDate: 1, createdAt: -1 });

module.exports = mongoose.model("Notification", notificationSchema);
