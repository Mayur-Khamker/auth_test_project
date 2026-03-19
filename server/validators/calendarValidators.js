const { isValidMonthKey, isValidObjectId } = require("../utils/validation");

const createFieldError = (field, message) => ({
  field,
  message,
});

const validateCalendarQuery = (req) => {
  const errors = [];
  const month = String(req.query?.month || "").trim();

  if (month && !isValidMonthKey(month)) {
    errors.push(createFieldError("month", "Month must be in YYYY-MM format"));
  }

  return errors;
};

const validateCalendarEventPayload = (
  req,
  { requireAnyField = false, requireTitle = true } = {},
) => {
  const errors = [];
  const date = req.body?.date;
  const description =
    typeof req.body?.description === "string" ? req.body.description.trim() : "";
  const endDate = req.body?.endDate;
  const title = typeof req.body?.title === "string" ? req.body.title.trim() : "";

  if (requireAnyField && Object.keys(req.body || {}).length === 0) {
    errors.push(createFieldError("body", "At least one event field must be provided"));
    return errors;
  }

  if (requireTitle || Object.prototype.hasOwnProperty.call(req.body || {}, "title")) {
    if (!title) {
      errors.push(createFieldError("title", "Event title is required"));
    } else if (title.length < 2) {
      errors.push(createFieldError("title", "Event title must be at least 2 characters"));
    } else if (title.length > 120) {
      errors.push(createFieldError("title", "Event title cannot exceed 120 characters"));
    }
  }

  if (description.length > 1200) {
    errors.push(
      createFieldError("description", "Event description cannot exceed 1200 characters"),
    );
  }

  if (
    Object.prototype.hasOwnProperty.call(req.body || {}, "date") ||
    requireTitle
  ) {
    if (!date) {
      errors.push(createFieldError("date", "Event date is required"));
    } else if (Number.isNaN(new Date(date).getTime())) {
      errors.push(createFieldError("date", "Event date must be valid"));
    }
  }

  if (endDate) {
    if (Number.isNaN(new Date(endDate).getTime())) {
      errors.push(createFieldError("endDate", "Event end date must be valid"));
    } else if (date && new Date(endDate).getTime() < new Date(date).getTime()) {
      errors.push(createFieldError("endDate", "Event end date cannot be before the start date"));
    }
  }

  return errors;
};

const validateCalendarEventIdParam = (req) => {
  const errors = [];
  const eventId = typeof req.params?.id === "string" ? req.params.id.trim() : "";

  if (!eventId) {
    errors.push(createFieldError("id", "Event ID is required"));
  } else if (!isValidObjectId(eventId)) {
    errors.push(createFieldError("id", "Event ID must be a valid identifier"));
  }

  return errors;
};

module.exports = {
  validateCalendarEventIdParam,
  validateCalendarQuery,
  validateCreateCalendarEventRequest: (req) =>
    validateCalendarEventPayload(req, { requireTitle: true }),
  validateUpdateCalendarEventRequest: (req) =>
    validateCalendarEventPayload(req, { requireAnyField: true, requireTitle: false }),
};
