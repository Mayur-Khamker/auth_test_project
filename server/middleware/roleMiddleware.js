const AppError = require("../utils/AppError");

const authorizeRoles = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    throw new AppError(401, "Authentication is required", {
      code: "AUTH_REQUIRED",
    });
  }

  if (!allowedRoles.includes(req.user.role)) {
    throw new AppError(403, "You do not have permission to access this resource", {
      code: "INSUFFICIENT_ROLE",
    });
  }

  next();
};

module.exports = authorizeRoles;
