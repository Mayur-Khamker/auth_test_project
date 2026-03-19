const env = require("./env");
const { parseDurationToMs } = require("../utils/generateToken");

const getRefreshCookieOptions = () => ({
  httpOnly: true,
  maxAge: parseDurationToMs(env.refreshTokenExpiresIn),
  path: "/api/auth",
  sameSite: "strict",
  secure: env.isProduction,
});

module.exports = {
  getRefreshCookieOptions,
};

