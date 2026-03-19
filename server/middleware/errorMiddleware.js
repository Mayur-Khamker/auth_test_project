const multer = require("multer");

const AppError = require("../utils/AppError");

const notFound = (req, _res, next) => {
  next(
    new AppError(404, `Route not found: ${req.originalUrl}`, {
      code: "ROUTE_NOT_FOUND",
    }),
  );
};

const errorHandler = (err, _req, res, _next) => {
  let statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  let message = err.message || "Internal server error";
  let code = err.code || "INTERNAL_SERVER_ERROR";
  let details = err.details;

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
    code = err.code || code;
    details = err.details;
  }

  if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Your session has expired. Please sign in again.";
    code = "AUTH_TOKEN_EXPIRED";
  }

  if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid authentication token";
    code = "AUTH_TOKEN_INVALID";
  }

  if (err.type === "entity.parse.failed" || err instanceof SyntaxError) {
    statusCode = 400;
    message = "Invalid JSON payload";
    code = "INVALID_JSON";
  }

  if (err.code === 11000) {
    statusCode = 409;
    const duplicateField = Object.keys(err.keyValue || {})[0] || "field";
    message = `${duplicateField.charAt(0).toUpperCase() + duplicateField.slice(1)} already exists`;
    code = "DUPLICATE_RESOURCE";
  }

  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((item) => item.message)
      .join(", ");
    code = "VALIDATION_ERROR";
    details = Object.values(err.errors).map((item) => ({
      field: item.path,
      message: item.message,
    }));
  }

  if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid ${err.path}`;
    code = "INVALID_RESOURCE_ID";
  }

  if (err instanceof multer.MulterError) {
    statusCode = 400;
    code = "UPLOAD_ERROR";

    if (err.code === "LIMIT_FILE_SIZE") {
      message = "Each attachment must be 5 MB or smaller";
      details = [
        {
          field: "attachments",
          message,
        },
      ];
    } else if (err.code === "LIMIT_FILE_COUNT" || err.code === "LIMIT_UNEXPECTED_FILE") {
      message = "You can upload up to 5 attachments at a time";
      details = [
        {
          field: "attachments",
          message,
        },
      ];
    } else {
      message = "The uploaded files could not be processed";
    }
  }

  res.status(statusCode).json({
    success: false,
    message,
    code,
    errors: details,
    stack: process.env.NODE_ENV === "production" ? undefined : err.stack,
  });
};

module.exports = {
  errorHandler,
  notFound,
};
