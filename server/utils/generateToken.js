const jwt = require("jsonwebtoken");

const env = require("../config/env");

const parseDurationToMs = (duration) => {
  if (typeof duration === "number") {
    return duration * 1000;
  }

  const value = String(duration || "").trim();
  const match = value.match(/^(\d+)(ms|s|m|h|d)?$/i);

  if (!match) {
    return 0;
  }

  const amount = Number(match[1]);
  const unit = (match[2] || "s").toLowerCase();

  switch (unit) {
    case "ms":
      return amount;
    case "s":
      return amount * 1000;
    case "m":
      return amount * 60 * 1000;
    case "h":
      return amount * 60 * 60 * 1000;
    case "d":
      return amount * 24 * 60 * 60 * 1000;
    default:
      return 0;
  }
};

const getTokenExpiry = (token) => {
  const decoded = jwt.decode(token);
  return decoded?.exp ? new Date(decoded.exp * 1000).toISOString() : null;
};

const generateAccessToken = (userId) => {
  const token = jwt.sign({ sub: String(userId), type: "access" }, env.accessTokenSecret, {
    expiresIn: env.accessTokenExpiresIn,
  });

  return {
    token,
    expiresAt: getTokenExpiry(token),
  };
};

const generateRefreshToken = (userId) => {
  const token = jwt.sign({ sub: String(userId), type: "refresh" }, env.refreshTokenSecret, {
    expiresIn: env.refreshTokenExpiresIn,
  });

  return {
    token,
    expiresAt: getTokenExpiry(token),
    maxAge: parseDurationToMs(env.refreshTokenExpiresIn),
  };
};

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  getTokenExpiry,
  parseDurationToMs,
};
