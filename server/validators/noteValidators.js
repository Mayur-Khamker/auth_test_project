const { isValidObjectId } = require("../utils/validation");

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

const validateNotePayload = (req, { requireAnyField = false, requireTitle = true } = {}) => {
  const errors = [];
  const title = typeof req.body?.title === "string" ? req.body.title.trim() : "";
  const content = typeof req.body?.content === "string" ? req.body.content.trim() : "";
  const tags = normalizeTags(req.body?.tags);

  if (
    requireAnyField &&
    Object.keys(req.body || {}).length === 0 &&
    !(Array.isArray(req.files) && req.files.length > 0)
  ) {
    errors.push(createFieldError("body", "At least one note field must be provided"));
    return errors;
  }

  if (requireTitle || Object.prototype.hasOwnProperty.call(req.body || {}, "title")) {
    if (!title) {
      errors.push(createFieldError("title", "Note title is required"));
    } else if (title.length < 2) {
      errors.push(createFieldError("title", "Note title must be at least 2 characters long"));
    } else if (title.length > 120) {
      errors.push(createFieldError("title", "Note title cannot exceed 120 characters"));
    }
  }

  if (content.length > 5000) {
    errors.push(createFieldError("content", "Note content cannot exceed 5000 characters"));
  }

  if (tags.length > 8) {
    errors.push(createFieldError("tags", "You can add up to 8 tags"));
  }

  tags.forEach((tag, index) => {
    if (tag.length > 24) {
      errors.push(createFieldError(`tags.${index}`, "Tags cannot exceed 24 characters"));
    }
  });

  return errors;
};

const validateGetNotesRequest = (req) => {
  const errors = [];
  const limit = req.query?.limit;
  const search = String(req.query?.search || "").trim();
  const tag = String(req.query?.tag || "").trim();

  if (search.length > 120) {
    errors.push(createFieldError("search", "Search query cannot exceed 120 characters"));
  }

  if (tag.length > 24) {
    errors.push(createFieldError("tag", "Tag filter cannot exceed 24 characters"));
  }

  if (limit) {
    const normalizedLimit = Number(limit);

    if (!Number.isInteger(normalizedLimit) || normalizedLimit < 1 || normalizedLimit > 100) {
      errors.push(createFieldError("limit", "Limit must be an integer between 1 and 100"));
    }
  }

  return errors;
};

const validateNoteIdParam = (req) => {
  const errors = [];
  const noteId = typeof req.params?.id === "string" ? req.params.id.trim() : "";

  if (!noteId) {
    errors.push(createFieldError("id", "Note ID is required"));
  } else if (!isValidObjectId(noteId)) {
    errors.push(createFieldError("id", "Note ID must be a valid identifier"));
  }

  return errors;
};

module.exports = {
  validateCreateNoteRequest: (req) => validateNotePayload(req, { requireTitle: true }),
  validateGetNotesRequest,
  validateNoteIdParam,
  validateUpdateNoteRequest: (req) =>
    validateNotePayload(req, { requireAnyField: true, requireTitle: false }),
};
