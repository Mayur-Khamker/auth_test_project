const { isValidObjectId } = require("../utils/validation");

const createFieldError = (field, message) => ({
  field,
  message,
});

const validateGoalPayload = (req, { requireAnyField = false, requireTitle = true } = {}) => {
  const errors = [];
  const currentProgress =
    req.body?.currentProgress === undefined || req.body?.currentProgress === null
      ? ""
      : Number(req.body.currentProgress);
  const deadline = req.body?.deadline;
  const description =
    typeof req.body?.description === "string" ? req.body.description.trim() : "";
  const targetValue =
    req.body?.targetValue === undefined || req.body?.targetValue === null
      ? ""
      : Number(req.body.targetValue);
  const title = typeof req.body?.title === "string" ? req.body.title.trim() : "";

  if (requireAnyField && Object.keys(req.body || {}).length === 0) {
    errors.push(createFieldError("body", "At least one goal field must be provided"));
    return errors;
  }

  if (requireTitle || Object.prototype.hasOwnProperty.call(req.body || {}, "title")) {
    if (!title) {
      errors.push(createFieldError("title", "Goal title is required"));
    } else if (title.length < 2) {
      errors.push(createFieldError("title", "Goal title must be at least 2 characters"));
    } else if (title.length > 120) {
      errors.push(createFieldError("title", "Goal title cannot exceed 120 characters"));
    }
  }

  if (description.length > 1200) {
    errors.push(createFieldError("description", "Goal description cannot exceed 1200 characters"));
  }

  if (
    Object.prototype.hasOwnProperty.call(req.body || {}, "targetValue") ||
    requireTitle
  ) {
    if (targetValue === "" || Number.isNaN(targetValue)) {
      errors.push(createFieldError("targetValue", "Target value is required"));
    } else if (targetValue <= 0) {
      errors.push(createFieldError("targetValue", "Target value must be greater than zero"));
    }
  }

  if (Object.prototype.hasOwnProperty.call(req.body || {}, "currentProgress")) {
    if (currentProgress === "" || Number.isNaN(currentProgress)) {
      errors.push(createFieldError("currentProgress", "Current progress must be a number"));
    } else if (currentProgress < 0) {
      errors.push(createFieldError("currentProgress", "Current progress cannot be negative"));
    }
  }

  if (
    Object.prototype.hasOwnProperty.call(req.body || {}, "deadline") ||
    requireTitle
  ) {
    if (!deadline) {
      errors.push(createFieldError("deadline", "Goal deadline is required"));
    } else if (Number.isNaN(new Date(deadline).getTime())) {
      errors.push(createFieldError("deadline", "Goal deadline must be valid"));
    }
  }

  if (
    targetValue !== "" &&
    !Number.isNaN(targetValue) &&
    currentProgress !== "" &&
    !Number.isNaN(currentProgress) &&
    currentProgress > targetValue * 10
  ) {
    errors.push(createFieldError("currentProgress", "Current progress looks unreasonably high"));
  }

  return errors;
};

const validateGetGoalsRequest = (req) => {
  const errors = [];
  const search = String(req.query?.search || "").trim();
  const status = String(req.query?.status || "").trim();

  if (search.length > 120) {
    errors.push(createFieldError("search", "Search query cannot exceed 120 characters"));
  }

  if (status && !["active", "completed", "overdue"].includes(status)) {
    errors.push(createFieldError("status", "Goal status filter is invalid"));
  }

  return errors;
};

const validateGoalIdParam = (req) => {
  const errors = [];
  const goalId = typeof req.params?.id === "string" ? req.params.id.trim() : "";

  if (!goalId) {
    errors.push(createFieldError("id", "Goal ID is required"));
  } else if (!isValidObjectId(goalId)) {
    errors.push(createFieldError("id", "Goal ID must be a valid identifier"));
  }

  return errors;
};

module.exports = {
  validateCreateGoalRequest: (req) => validateGoalPayload(req, { requireTitle: true }),
  validateGetGoalsRequest,
  validateGoalIdParam,
  validateUpdateGoalRequest: (req) =>
    validateGoalPayload(req, { requireAnyField: true, requireTitle: false }),
};
