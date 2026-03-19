const mongoose = require("mongoose");

const expenseSchema = new mongoose.Schema(
  {
    amount: {
      type: Number,
      required: [true, "Expense amount is required"],
      min: [0.01, "Expense amount must be greater than zero"],
    },
    category: {
      type: String,
      required: [true, "Expense category is required"],
      maxlength: [40, "Expense category cannot exceed 40 characters"],
      trim: true,
    },
    description: {
      type: String,
      default: "",
      maxlength: [240, "Expense description cannot exceed 240 characters"],
      trim: true,
    },
    date: {
      type: Date,
      required: [true, "Expense date is required"],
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

expenseSchema.index({ userId: 1, date: -1 });

module.exports = mongoose.model("Expense", expenseSchema);
