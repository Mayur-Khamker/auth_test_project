const { isValidObjectId } = require("../utils/validation");

const allowedPriorities = ["low", "medium", "high"];
const allowedSortBy = ["createdAt", "updatedAt", "dueDate", "priority", "status", "title"];
const allowedSortOrder = ["asc", "desc"];
const allowedStatuses = ["pending", "in-progress", "completed"];

const createFieldError = (field, message) => ({
  field,
  message,
});

const normalizeTags = (value) => {
  if (Array.isArray(value)) {
    return value;
  }

  if (typeof value === "string") {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
};

const validateTitle = (value, errors) => {
  if (!value) {
    errors.push(createFieldError("title", "Task title is required"));
  } else if (value.length < 2) {
    errors.push(createFieldError("title", "Task title must be at least 2 characters long"));
  } else if (value.length > 120) {
    errors.push(createFieldError("title", "Task title cannot exceed 120 characters"));
  }
};

const validateDescription = (value, errors) => {
  if (value && value.length > 2000) {
    errors.push(
      createFieldError("description", "Task description cannot exceed 2000 characters"),
    );
  }
};

const validateStatus = (value, errors, field = "status") => {
  if (value && !allowedStatuses.includes(value)) {
    errors.push(
      createFieldError(field, "Task status must be pending, in-progress, or completed"),
    );
  }
};

const validatePriority = (value, errors) => {
  if (value && !allowedPriorities.includes(value)) {
    errors.push(createFieldError("priority", "Priority must be low, medium, or high"));
  }
};

const validateCategory = (value, errors) => {
  if (value && value.length > 40) {
    errors.push(createFieldError("category", "Category cannot exceed 40 characters"));
  }
};

const validateTags = (value, errors) => {
  const tags = normalizeTags(value);

  if (tags.length > 8) {
    errors.push(createFieldError("tags", "You can add up to 8 tags"));
  }

  tags.forEach((tag, index) => {
    if (typeof tag !== "string" || !tag.trim()) {
      errors.push(createFieldError(`tags.${index}`, "Each tag must be a non-empty string"));
    } else if (tag.trim().length > 24) {
      errors.push(createFieldError(`tags.${index}`, "Tags cannot exceed 24 characters"));
    }
  });
};

const validateDueDate = (value, errors) => {
  if (!value) {
    return;
  }

  if (Number.isNaN(new Date(value).getTime())) {
    errors.push(createFieldError("dueDate", "Due date must be a valid date"));
  }
};

const validateTaskPayload = (req, { requireTitle = true, requireAnyField = false } = {}) => {
  const errors = [];
  const title = typeof req.body?.title === "string" ? req.body.title.trim() : "";
  const description =
    typeof req.body?.description === "string" ? req.body.description.trim() : "";
  const status = typeof req.body?.status === "string" ? req.body.status.trim() : "";
  const priority = typeof req.body?.priority === "string" ? req.body.priority.trim() : "";
  const category = typeof req.body?.category === "string" ? req.body.category.trim() : "";

  if (
    requireAnyField &&
    Object.keys(req.body || {}).length === 0 &&
    !(Array.isArray(req.files) && req.files.length > 0)
  ) {
    errors.push(createFieldError("body", "At least one task field must be provided"));
    return errors;
  }

  if (requireTitle || Object.prototype.hasOwnProperty.call(req.body || {}, "title")) {
    validateTitle(title, errors);
  }

  if (Object.prototype.hasOwnProperty.call(req.body || {}, "description")) {
    validateDescription(description, errors);
  }

  if (Object.prototype.hasOwnProperty.call(req.body || {}, "status")) {
    validateStatus(status, errors);
  }

  if (Object.prototype.hasOwnProperty.call(req.body || {}, "priority")) {
    validatePriority(priority, errors);
  }

  if (Object.prototype.hasOwnProperty.call(req.body || {}, "category")) {
    validateCategory(category, errors);
  }

  if (Object.prototype.hasOwnProperty.call(req.body || {}, "tags")) {
    validateTags(req.body.tags, errors);
  }

  if (Object.prototype.hasOwnProperty.call(req.body || {}, "dueDate")) {
    validateDueDate(req.body.dueDate, errors);
  }

  return errors;
};

const validateTaskListRequest = (req) => {
  const errors = [];
  const {
    category,
    dueSoon,
    limit,
    priority,
    search,
    sortBy,
    sortOrder,
    status,
  } = req.query || {};

  if (search && String(search).trim().length > 120) {
    errors.push(createFieldError("search", "Search query cannot exceed 120 characters"));
  }

  if (status && !allowedStatuses.includes(String(status).trim())) {
    errors.push(createFieldError("status", "Status filter is invalid"));
  }

  if (priority && !allowedPriorities.includes(String(priority).trim())) {
    errors.push(createFieldError("priority", "Priority filter is invalid"));
  }

  if (category && String(category).trim().length > 40) {
    errors.push(createFieldError("category", "Category filter is too long"));
  }

  if (sortBy && !allowedSortBy.includes(String(sortBy).trim())) {
    errors.push(createFieldError("sortBy", "Sort field is invalid"));
  }

  if (sortOrder && !allowedSortOrder.includes(String(sortOrder).trim())) {
    errors.push(createFieldError("sortOrder", "Sort order must be asc or desc"));
  }

  if (limit) {
    const normalizedLimit = Number(limit);

    if (!Number.isInteger(normalizedLimit) || normalizedLimit < 1 || normalizedLimit > 100) {
      errors.push(createFieldError("limit", "Limit must be an integer between 1 and 100"));
    }
  }

  if (
    dueSoon &&
    !["true", "false"].includes(String(dueSoon).trim().toLowerCase())
  ) {
    errors.push(createFieldError("dueSoon", "Due soon filter must be true or false"));
  }

  return errors;
};

const validateCreateTaskRequest = (req) => validateTaskPayload(req, { requireTitle: true });

const validateUpdateTaskRequest = (req) =>
  validateTaskPayload(req, { requireAnyField: true, requireTitle: false });

const validateUpdateTaskStatusRequest = (req) => {
  const errors = [];
  const status = typeof req.body?.status === "string" ? req.body.status.trim() : "";

  if (!status) {
    errors.push(createFieldError("status", "Task status is required"));
  } else {
    validateStatus(status, errors);
  }

  return errors;
};

const validateTaskIdParam = (req) => {
  const errors = [];
  const taskId = typeof req.params?.id === "string" ? req.params.id.trim() : "";

  if (!taskId) {
    errors.push(createFieldError("id", "Task ID is required"));
  } else if (!isValidObjectId(taskId)) {
    errors.push(createFieldError("id", "Task ID must be a valid identifier"));
  }

  return errors;
};

module.exports = {
  allowedPriorities,
  allowedStatuses,
  validateCreateTaskRequest,
  validateTaskIdParam,
  validateTaskListRequest,
  validateUpdateTaskRequest,
  validateUpdateTaskStatusRequest,
};
