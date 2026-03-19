const mongoose = require("mongoose");

const goalSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Goal title is required"],
      maxlength: [120, "Goal title cannot exceed 120 characters"],
      trim: true,
    },
    description: {
      type: String,
      default: "",
      maxlength: [1200, "Goal description cannot exceed 1200 characters"],
      trim: true,
    },
    targetValue: {
      type: Number,
      required: [true, "Target value is required"],
      min: [1, "Target value must be at least 1"],
    },
    currentProgress: {
      type: Number,
      default: 0,
      min: [0, "Current progress cannot be negative"],
    },
    deadline: {
      type: Date,
      required: [true, "Goal deadline is required"],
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

goalSchema.index({ userId: 1, deadline: 1 });

module.exports = mongoose.model("Goal", goalSchema);
