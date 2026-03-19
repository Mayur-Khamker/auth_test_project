const {
  isStrongPassword,
  isValidEmail,
  passwordValidationMessage,
} = require("../utils/validation");

const createFieldError = (field, message) => ({
  field,
  message,
});

const validateRegisterRequest = (req) => {
  const errors = [];
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body?.password === "string" ? req.body.password : "";

  if (!name) {
    errors.push(createFieldError("name", "Name is required"));
  } else if (name.length < 2) {
    errors.push(createFieldError("name", "Name must be at least 2 characters long"));
  } else if (name.length > 80) {
    errors.push(createFieldError("name", "Name cannot exceed 80 characters"));
  }

  if (!email) {
    errors.push(createFieldError("email", "Email is required"));
  } else if (!isValidEmail(email)) {
    errors.push(createFieldError("email", "Please provide a valid email address"));
  }

  if (!password) {
    errors.push(createFieldError("password", "Password is required"));
  } else if (!isStrongPassword(password)) {
    errors.push(createFieldError("password", passwordValidationMessage));
  }

  return errors;
};

const validateLoginRequest = (req) => {
  const errors = [];
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body?.password === "string" ? req.body.password : "";

  if (!email) {
    errors.push(createFieldError("email", "Email is required"));
  } else if (!isValidEmail(email)) {
    errors.push(createFieldError("email", "Please provide a valid email address"));
  }

  if (!password) {
    errors.push(createFieldError("password", "Password is required"));
  }

  return errors;
};

module.exports = {
  validateLoginRequest,
  validateRegisterRequest,
};
