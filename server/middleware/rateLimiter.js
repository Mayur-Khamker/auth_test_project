const rateLimit = require("express-rate-limit");

const env = require("../config/env");

const buildLimiter = (options) =>
  rateLimit({
    handler: (_req, res, _next, rateLimitOptions) => {
      res.status(rateLimitOptions.statusCode).json({
        success: false,
        message: options.message,
        code: "RATE_LIMIT_EXCEEDED",
      });
    },
    legacyHeaders: false,
    standardHeaders: true,
    windowMs: env.rateLimitWindowMs,
    ...options,
  });

const apiLimiter = buildLimiter({
  max: env.rateLimitMaxRequests,
  message: "Too many requests from this IP. Please try again later.",
});

const authLimiter = buildLimiter({
  max: env.authRateLimitMaxRequests,
  message: "Too many authentication attempts. Please try again later.",
});

module.exports = {
  apiLimiter,
  authLimiter,
};

