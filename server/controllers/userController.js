const User = require("../models/User");
const AppError = require("../utils/AppError");
const { sendSuccess } = require("../utils/apiResponse");
const asyncHandler = require("../utils/asyncHandler");
const serializeUser = require("../utils/serializeUser");

const getUserProfile = asyncHandler(async (req, res) => {
  sendSuccess(res, {
    message: "Profile fetched successfully",
    data: {
      user: serializeUser(req.user),
    },
  });
});

const updateUserProfile = asyncHandler(async (req, res) => {
  const { name, email } = req.body;
  const normalizedEmail = email.toLowerCase().trim();

  const emailOwner = await User.findOne({
    _id: { $ne: req.user._id },
    email: normalizedEmail,
  }).lean();

  if (emailOwner) {
    throw new AppError(409, "An account with this email already exists", {
      code: "EMAIL_ALREADY_EXISTS",
      details: [{ field: "email", message: "Email is already registered" }],
    });
  }

  req.user.name = name.trim();
  req.user.email = normalizedEmail;
  await req.user.save();

  sendSuccess(res, {
    message: "Profile updated successfully",
    data: {
      user: serializeUser(req.user),
    },
  });
});

const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select("+password");

  const passwordMatches = await user.comparePassword(currentPassword);

  if (!passwordMatches) {
    throw new AppError(400, "Current password is incorrect", {
      code: "CURRENT_PASSWORD_INVALID",
      details: [{ field: "currentPassword", message: "Current password is incorrect" }],
    });
  }

  const passwordUnchanged = await user.comparePassword(newPassword);

  if (passwordUnchanged) {
    throw new AppError(400, "New password must be different from the current password", {
      code: "PASSWORD_UNCHANGED",
      details: [{ field: "newPassword", message: "Choose a different password" }],
    });
  }

  user.password = newPassword;
  user.refreshTokenExpiresAt = null;
  user.refreshTokenHash = null;
  await user.save();

  sendSuccess(res, {
    message: "Password changed successfully",
  });
});

const getUserActivity = asyncHandler(async (req, res) => {
  sendSuccess(res, {
    message: "Activity fetched successfully",
    data: {
      activity: {
        accountCreatedAt: req.user.createdAt,
        lastLoginAt: req.user.lastLoginAt || null,
        lastLoginIp: req.user.lastLoginIp || "Unavailable",
        loginHistory: (req.user.loginHistory || []).map((entry) => ({
          id: `${entry._id}`,
          ipAddress: entry.ipAddress || "Unavailable",
          loggedInAt: entry.loggedInAt,
          userAgent: entry.userAgent || "Unknown device",
        })),
      },
    },
  });
});

const getUserSettings = asyncHandler(async (req, res) => {
  sendSuccess(res, {
    message: "Settings fetched successfully",
    data: {
      settings: req.user.preferences,
    },
  });
});

const updateUserSettings = asyncHandler(async (req, res) => {
  const { notifications, account } = req.body;

  req.user.preferences = {
    notifications: {
      emailUpdates: Boolean(notifications.emailUpdates),
      securityAlerts: Boolean(notifications.securityAlerts),
      weeklySummary: Boolean(notifications.weeklySummary),
    },
    account: {
      dashboardDensity: account.dashboardDensity || "comfortable",
      language: String(account.language || "en").trim(),
      timezone: String(account.timezone || "UTC").trim(),
    },
  };

  await req.user.save();

  sendSuccess(res, {
    message: "Settings updated successfully",
    data: {
      settings: req.user.preferences,
    },
  });
});

module.exports = {
  changePassword,
  getUserActivity,
  getUserProfile,
  getUserSettings,
  updateUserProfile,
  updateUserSettings,
};
