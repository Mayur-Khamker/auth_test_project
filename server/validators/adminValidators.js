const { isValidObjectId } = require("../utils/validation");

const createFieldError = (field, message) => ({
  field,
  message,
});

const extractUserId = (req) => {
  if (typeof req.params?.userId === "string" && req.params.userId.trim()) {
    return req.params.userId.trim();
  }

  if (typeof req.body?.userId === "string") {
    return req.body.userId.trim();
  }

  return "";
};

const validateUpdateRoleRequest = (req) => {
  const errors = [];
  const userId = extractUserId(req);
  const role = typeof req.body?.role === "string" ? req.body.role.trim() : "";

  if (!userId) {
    errors.push(createFieldError("userId", "User ID is required"));
  } else if (!isValidObjectId(userId)) {
    errors.push(createFieldError("userId", "User ID must be a valid identifier"));
  }

  if (!role) {
    errors.push(createFieldError("role", "Role is required"));
  } else if (!["admin", "user"].includes(role)) {
    errors.push(createFieldError("role", "Role must be admin or user"));
  }

  return errors;
};

const validateDeleteUserRequest = (req) => {
  const errors = [];
  const userId = extractUserId(req);

  if (!userId) {
    errors.push(createFieldError("userId", "User ID is required"));
  } else if (!isValidObjectId(userId)) {
    errors.push(createFieldError("userId", "User ID must be a valid identifier"));
  }

  return errors;
};

module.exports = {
  validateDeleteUserRequest,
  validateUpdateRoleRequest,
};
