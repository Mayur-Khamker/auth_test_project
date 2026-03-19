const bcrypt = require("bcrypt");
const mongoose = require("mongoose");

const {
  emailPattern,
  passwordPattern,
  passwordValidationMessage,
} = require("../utils/validation");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters long"],
      maxlength: [80, "Name cannot exceed 80 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [emailPattern, "Please provide a valid email address"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must be at least 8 characters long"],
      maxlength: [72, "Password cannot exceed 72 characters"],
      match: [passwordPattern, passwordValidationMessage],
      select: false,
    },
    role: {
      type: String,
      enum: ["admin", "user"],
      default: "user",
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
    lastLoginIp: {
      type: String,
      default: null,
      trim: true,
    },
    loginHistory: [
      {
        ipAddress: {
          type: String,
          trim: true,
        },
        loggedInAt: {
          type: Date,
          default: Date.now,
        },
        userAgent: {
          type: String,
          trim: true,
        },
      },
    ],
    preferences: {
      notifications: {
        emailUpdates: {
          type: Boolean,
          default: true,
        },
        securityAlerts: {
          type: Boolean,
          default: true,
        },
        weeklySummary: {
          type: Boolean,
          default: false,
        },
      },
      account: {
        dashboardDensity: {
          type: String,
          enum: ["comfortable", "compact"],
          default: "comfortable",
        },
        language: {
          type: String,
          default: "en",
          trim: true,
        },
        timezone: {
          type: String,
          default: "UTC",
          trim: true,
        },
      },
    },
    refreshTokenHash: {
      type: String,
      default: null,
      select: false,
    },
    refreshTokenExpiresAt: {
      type: Date,
      default: null,
      select: false,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

userSchema.pre("save", async function hashPassword(next) {
  if (!this.isModified("password")) {
    return next();
  }

  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model("User", userSchema);
