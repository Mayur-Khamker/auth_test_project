const jwt = require("jsonwebtoken");

const env = require("../config/env");
const User = require("../models/User");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

const authMiddleware = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization || "";

  if (!authHeader.startsWith("Bearer ")) {
    throw new AppError(401, "Authentication token is required", {
      code: "AUTH_TOKEN_MISSING",
    });
  }

  const token = authHeader.split(" ")[1];
  let decoded;

  try {
    decoded = jwt.verify(token, env.accessTokenSecret);
  } catch (error) {
    throw new AppError(401, "Invalid or expired token", {
      code: error.name === "TokenExpiredError" ? "AUTH_TOKEN_EXPIRED" : "AUTH_TOKEN_INVALID",
    });
  }

  const userId = decoded.sub || decoded.userId;

  if (!userId || decoded.type !== "access") {
    throw new AppError(401, "Invalid authentication token", {
      code: "AUTH_TOKEN_INVALID",
    });
  }

  const user = await User.findById(userId).select("-password");

  if (!user) {
    throw new AppError(401, "User no longer exists", {
      code: "AUTH_USER_NOT_FOUND",
    });
  }

  req.auth = {
    token,
    userId: String(user._id),
    expiresAt: decoded.exp ? new Date(decoded.exp * 1000).toISOString() : null,
  };
  req.user = user;
  next();
});

module.exports = authMiddleware;
