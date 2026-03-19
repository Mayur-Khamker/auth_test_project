const { isValidObjectId } = require("../utils/validation");

const allowedFrequencies = ["daily", "weekly"];

const createFieldError = (field, message) => ({
  field,
  message,
});

const validateHabitPayload = (req, { requireAnyField = false, requireName = true } = {}) => {
  const errors = [];
  const frequency = typeof req.body?.frequency === "string" ? req.body.frequency.trim() : "";
  const habitName =
    typeof req.body?.habitName === "string" ? req.body.habitName.trim() : "";

  if (requireAnyField && Object.keys(req.body || {}).length === 0) {
    errors.push(createFieldError("body", "At least one habit field must be provided"));
    return errors;
  }

  if (requireName || Object.prototype.hasOwnProperty.call(req.body || {}, "habitName")) {
    if (!habitName) {
      errors.push(createFieldError("habitName", "Habit name is required"));
    } else if (habitName.length < 2) {
      errors.push(createFieldError("habitName", "Habit name must be at least 2 characters"));
    } else if (habitName.length > 80) {
      errors.push(createFieldError("habitName", "Habit name cannot exceed 80 characters"));
    }
  }

  if (Object.prototype.hasOwnProperty.call(req.body || {}, "frequency") || requireName) {
    if (!frequency) {
      errors.push(createFieldError("frequency", "Habit frequency is required"));
    } else if (!allowedFrequencies.includes(frequency)) {
      errors.push(createFieldError("frequency", "Frequency must be daily or weekly"));
    }
  }

  return errors;
};

const validateGetHabitsRequest = (req) => {
  const errors = [];
  const frequency = String(req.query?.frequency || "").trim();
  const search = String(req.query?.search || "").trim();

  if (search.length > 120) {
    errors.push(createFieldError("search", "Search query cannot exceed 120 characters"));
  }

  if (frequency && !allowedFrequencies.includes(frequency)) {
    errors.push(createFieldError("frequency", "Frequency filter is invalid"));
  }

  return errors;
};

const validateHabitIdParam = (req) => {
  const errors = [];
  const habitId = typeof req.params?.id === "string" ? req.params.id.trim() : "";

  if (!habitId) {
    errors.push(createFieldError("id", "Habit ID is required"));
  } else if (!isValidObjectId(habitId)) {
    errors.push(createFieldError("id", "Habit ID must be a valid identifier"));
  }

  return errors;
};

const validateToggleHabitRequest = (req) => {
  const errors = [];
  const date = req.body?.date;

  if (date && Number.isNaN(new Date(date).getTime())) {
    errors.push(createFieldError("date", "Completion date must be valid"));
  }

  return errors;
};

module.exports = {
  validateCreateHabitRequest: (req) => validateHabitPayload(req, { requireName: true }),
  validateGetHabitsRequest,
  validateHabitIdParam,
  validateToggleHabitRequest,
  validateUpdateHabitRequest: (req) =>
    validateHabitPayload(req, { requireAnyField: true, requireName: false }),
};
