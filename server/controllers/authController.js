const jwt = require("jsonwebtoken");

const { getRefreshCookieOptions } = require("../config/cookies");
const env = require("../config/env");
const User = require("../models/User");
const AppError = require("../utils/AppError");
const { sendSuccess } = require("../utils/apiResponse");
const asyncHandler = require("../utils/asyncHandler");
const {
  generateAccessToken,
  generateRefreshToken,
} = require("../utils/generateToken");
const hashToken = require("../utils/hashToken");
const { getRequestMeta } = require("../utils/requestMeta");
const serializeUser = require("../utils/serializeUser");

const getRefreshTokenFromCookies = (req) => req.cookies?.[env.refreshTokenCookieName];

const clearRefreshTokenCookie = (res) => {
  const cookieOptions = getRefreshCookieOptions();
  res.clearCookie(env.refreshTokenCookieName, {
    httpOnly: cookieOptions.httpOnly,
    path: cookieOptions.path,
    sameSite: cookieOptions.sameSite,
    secure: cookieOptions.secure,
  });
};

const persistRefreshToken = async (userId, refreshToken) => {
  await User.findByIdAndUpdate(userId, {
    refreshTokenExpiresAt: refreshToken.expiresAt,
    refreshTokenHash: hashToken(refreshToken.token),
  });
};

const clearPersistedRefreshToken = async (userId) => {
  if (!userId) {
    return;
  }

  await User.findByIdAndUpdate(userId, {
    refreshTokenExpiresAt: null,
    refreshTokenHash: null,
  });
};

const recordLoginActivity = async (userId, req) => {
  const { ipAddress, userAgent } = getRequestMeta(req);
  const loggedInAt = new Date();

  return User.findByIdAndUpdate(
    userId,
    {
      $set: {
        lastLoginAt: loggedInAt,
        lastLoginIp: ipAddress,
      },
      $push: {
        loginHistory: {
          $each: [{ ipAddress, loggedInAt, userAgent }],
          $position: 0,
          $slice: 10,
        },
      },
    },
    {
      new: true,
    },
  );
};

const buildAuthPayload = async (user, res) => {
  const accessToken = generateAccessToken(user._id);
  const refreshToken = generateRefreshToken(user._id);

  await persistRefreshToken(user._id, refreshToken);
  res.cookie(env.refreshTokenCookieName, refreshToken.token, getRefreshCookieOptions());

  return {
    token: accessToken.token,
    expiresAt: accessToken.expiresAt,
    user: serializeUser(user),
  };
};

const verifyRefreshToken = (token) => {
  try {
    const decoded = jwt.verify(token, env.refreshTokenSecret);

    if (!decoded?.sub || decoded.type !== "refresh") {
      throw new AppError(401, "Invalid refresh token", {
        code: "REFRESH_TOKEN_INVALID",
      });
    }

    return decoded;
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    throw new AppError(
      401,
      error.name === "TokenExpiredError"
        ? "Refresh token has expired. Please sign in again."
        : "Invalid refresh token",
      {
        code: error.name === "TokenExpiredError" ? "REFRESH_TOKEN_EXPIRED" : "REFRESH_TOKEN_INVALID",
      },
    );
  }
};

const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const normalizedEmail = email.toLowerCase().trim();
  const existingUser = await User.findOne({ email: normalizedEmail }).lean();

  if (existingUser) {
    throw new AppError(409, "An account with this email already exists", {
      code: "EMAIL_ALREADY_EXISTS",
      details: [{ field: "email", message: "Email is already registered" }],
    });
  }

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password,
  });

  const userWithActivity = await recordLoginActivity(user._id, req);
  const authPayload = await buildAuthPayload(userWithActivity || user, res);

  sendSuccess(res, {
    statusCode: 201,
    message: "Registration successful",
    data: authPayload,
  });
});

const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = email.toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail }).select("+password");

  if (!user) {
    throw new AppError(401, "Invalid email or password", {
      code: "INVALID_CREDENTIALS",
    });
  }

  const passwordMatches = await user.comparePassword(password);

  if (!passwordMatches) {
    throw new AppError(401, "Invalid email or password", {
      code: "INVALID_CREDENTIALS",
    });
  }

  const userWithActivity = await recordLoginActivity(user._id, req);
  const authPayload = await buildAuthPayload(userWithActivity || user, res);

  sendSuccess(res, {
    message: "Login successful",
    data: authPayload,
  });
});

const refreshSession = asyncHandler(async (req, res) => {
  const refreshToken = getRefreshTokenFromCookies(req);

  if (!refreshToken) {
    throw new AppError(401, "Refresh token is required", {
      code: "REFRESH_TOKEN_MISSING",
    });
  }

  let decoded;

  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch (error) {
    clearRefreshTokenCookie(res);
    throw error;
  }

  const user = await User.findById(decoded.sub).select(
    "+refreshTokenHash +refreshTokenExpiresAt",
  );

  if (!user?.refreshTokenHash) {
    clearRefreshTokenCookie(res);
    throw new AppError(401, "Refresh token is invalid", {
      code: "REFRESH_TOKEN_INVALID",
    });
  }

  if (
    user.refreshTokenExpiresAt &&
    new Date(user.refreshTokenExpiresAt).getTime() <= Date.now()
  ) {
    await clearPersistedRefreshToken(user._id);
    clearRefreshTokenCookie(res);
    throw new AppError(401, "Refresh token has expired. Please sign in again.", {
      code: "REFRESH_TOKEN_EXPIRED",
    });
  }

  if (hashToken(refreshToken) !== user.refreshTokenHash) {
    await clearPersistedRefreshToken(user._id);
    clearRefreshTokenCookie(res);
    throw new AppError(401, "Refresh token is invalid", {
      code: "REFRESH_TOKEN_INVALID",
    });
  }

  const authPayload = await buildAuthPayload(user, res);

  sendSuccess(res, {
    message: "Session refreshed",
    data: authPayload,
  });
});

const logoutUser = asyncHandler(async (req, res) => {
  const refreshToken = getRefreshTokenFromCookies(req);

  if (refreshToken) {
    try {
      const decoded = verifyRefreshToken(refreshToken);
      await clearPersistedRefreshToken(decoded.sub);
    } catch (_error) {
      // Invalid refresh tokens should still clear the cookie client-side.
    }
  }

  clearRefreshTokenCookie(res);

  sendSuccess(res, {
    message: "Logout successful",
  });
});

module.exports = {
  loginUser,
  logoutUser,
  refreshSession,
  registerUser,
};
