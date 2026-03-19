const AppError = require("../utils/AppError");
const { cleanupUploadedFiles } = require("../utils/fileStorage");

const validateRequest = (validator) => async (req, _res, next) => {
  const errors = validator(req);

  if (errors.length > 0) {
    await cleanupUploadedFiles(req.file || req.files);
    return next(
      new AppError(400, "Validation failed", {
        code: "VALIDATION_ERROR",
        details: errors,
      }),
    );
  }

  return next();
};

module.exports = validateRequest;
