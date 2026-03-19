const User = require("../models/User");
const AppError = require("../utils/AppError");
const { sendSuccess } = require("../utils/apiResponse");
const asyncHandler = require("../utils/asyncHandler");
const serializeUser = require("../utils/serializeUser");

const getAdminDashboard = asyncHandler(async (req, res) => {
  const [totalUsers, totalAdmins, recentUsers] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: "admin" }),
    User.countDocuments({
      createdAt: {
        $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      },
    }),
  ]);

  sendSuccess(res, {
    message: "Welcome to the admin dashboard",
    data: {
      admin: serializeUser(req.user),
      metrics: {
        accessLevel: "admin",
        recentUsers,
        totalAdmins,
        totalUsers,
      },
    },
  });
});

const getAllUsers = asyncHandler(async (_req, res) => {
  const users = await User.find()
    .sort({ createdAt: -1 })
    .select("-refreshTokenHash -refreshTokenExpiresAt");

  sendSuccess(res, {
    message: "Users fetched successfully",
    data: {
      users: users.map((user) => ({
        ...serializeUser(user),
        lastLoginIp: user.lastLoginIp || "Unavailable",
      })),
    },
  });
});

const updateUserRole = asyncHandler(async (req, res) => {
  const { role, userId } = req.body;

  if (String(req.user._id) === userId) {
    throw new AppError(400, "You cannot change your own role from the admin panel", {
      code: "SELF_ROLE_CHANGE_BLOCKED",
    });
  }

  const user = await User.findById(userId);

  if (!user) {
    throw new AppError(404, "User not found", {
      code: "USER_NOT_FOUND",
    });
  }

  user.role = role;
  await user.save();

  sendSuccess(res, {
    message: "User role updated successfully",
    data: {
      user: serializeUser(user),
    },
  });
});

const deleteUser = asyncHandler(async (req, res) => {
  const userId = req.params.userId || req.body?.userId;

  if (!userId) {
    throw new AppError(400, "User ID is required", {
      code: "USER_ID_REQUIRED",
    });
  }

  if (String(req.user._id) === userId) {
    throw new AppError(400, "You cannot delete your own admin account", {
      code: "SELF_DELETE_BLOCKED",
    });
  }

  const user = await User.findById(userId);

  if (!user) {
    throw new AppError(404, "User not found", {
      code: "USER_NOT_FOUND",
    });
  }

  await user.deleteOne();

  sendSuccess(res, {
    message: "User deleted successfully",
  });
});

module.exports = {
  deleteUser,
  getAdminDashboard,
  getAllUsers,
  updateUserRole,
};
