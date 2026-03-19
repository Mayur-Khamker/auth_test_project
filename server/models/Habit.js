const mongoose = require("mongoose");

const habitSchema = new mongoose.Schema(
  {
    habitName: {
      type: String,
      required: [true, "Habit name is required"],
      maxlength: [80, "Habit name cannot exceed 80 characters"],
      trim: true,
    },
    frequency: {
      type: String,
      enum: ["daily", "weekly"],
      default: "daily",
    },
    streak: {
      type: Number,
      default: 0,
      min: 0,
    },
    completedDates: {
      type: [Date],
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

habitSchema.index({ userId: 1, updatedAt: -1 });

module.exports = mongoose.model("Habit", habitSchema);
