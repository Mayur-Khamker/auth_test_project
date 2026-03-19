const mongoose = require("mongoose");

const calendarEventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Event title is required"],
      maxlength: [120, "Event title cannot exceed 120 characters"],
      trim: true,
    },
    description: {
      type: String,
      default: "",
      maxlength: [1200, "Event description cannot exceed 1200 characters"],
      trim: true,
    },
    date: {
      type: Date,
      required: [true, "Event date is required"],
    },
    endDate: {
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

calendarEventSchema.index({ userId: 1, date: 1 });

module.exports = mongoose.model("CalendarEvent", calendarEventSchema);
