const { isValidMonthKey, isValidObjectId } = require("../utils/validation");

const createFieldError = (field, message) => ({
  field,
  message,
});

const validateExpensePayload = (req, { requireAmount = true, requireAnyField = false } = {}) => {
  const errors = [];
  const amount =
    req.body?.amount === undefined || req.body?.amount === null ? "" : Number(req.body.amount);
  const category = typeof req.body?.category === "string" ? req.body.category.trim() : "";
  const description =
    typeof req.body?.description === "string" ? req.body.description.trim() : "";
  const date = req.body?.date;

  if (requireAnyField && Object.keys(req.body || {}).length === 0) {
    errors.push(createFieldError("body", "At least one expense field must be provided"));
    return errors;
  }

  if (requireAmount || Object.prototype.hasOwnProperty.call(req.body || {}, "amount")) {
    if (amount === "" || Number.isNaN(amount)) {
      errors.push(createFieldError("amount", "Expense amount is required"));
    } else if (amount <= 0) {
      errors.push(createFieldError("amount", "Expense amount must be greater than zero"));
    }
  }

  if (
    Object.prototype.hasOwnProperty.call(req.body || {}, "category") ||
    requireAmount
  ) {
    if (!category) {
      errors.push(createFieldError("category", "Expense category is required"));
    } else if (category.length > 40) {
      errors.push(createFieldError("category", "Expense category cannot exceed 40 characters"));
    }
  }

  if (description.length > 240) {
    errors.push(createFieldError("description", "Description cannot exceed 240 characters"));
  }

  if (
    Object.prototype.hasOwnProperty.call(req.body || {}, "date") ||
    requireAmount
  ) {
    if (!date) {
      errors.push(createFieldError("date", "Expense date is required"));
    } else if (Number.isNaN(new Date(date).getTime())) {
      errors.push(createFieldError("date", "Expense date must be valid"));
    }
  }

  return errors;
};

const validateGetExpensesRequest = (req) => {
  const errors = [];
  const category = String(req.query?.category || "").trim();
  const limit = req.query?.limit;
  const month = String(req.query?.month || "").trim();
  const search = String(req.query?.search || "").trim();

  if (category.length > 40) {
    errors.push(createFieldError("category", "Category filter cannot exceed 40 characters"));
  }

  if (search.length > 120) {
    errors.push(createFieldError("search", "Search query cannot exceed 120 characters"));
  }

  if (month && !isValidMonthKey(month)) {
    errors.push(createFieldError("month", "Month must be in YYYY-MM format"));
  }

  if (limit) {
    const normalizedLimit = Number(limit);

    if (!Number.isInteger(normalizedLimit) || normalizedLimit < 1 || normalizedLimit > 100) {
      errors.push(createFieldError("limit", "Limit must be an integer between 1 and 100"));
    }
  }

  return errors;
};

const validateExpenseIdParam = (req) => {
  const errors = [];
  const expenseId = typeof req.params?.id === "string" ? req.params.id.trim() : "";

  if (!expenseId) {
    errors.push(createFieldError("id", "Expense ID is required"));
  } else if (!isValidObjectId(expenseId)) {
    errors.push(createFieldError("id", "Expense ID must be a valid identifier"));
  }

  return errors;
};

module.exports = {
  validateCreateExpenseRequest: (req) => validateExpensePayload(req, { requireAmount: true }),
  validateExpenseIdParam,
  validateGetExpensesRequest,
  validateUpdateExpenseRequest: (req) =>
    validateExpensePayload(req, { requireAnyField: true, requireAmount: false }),
};
