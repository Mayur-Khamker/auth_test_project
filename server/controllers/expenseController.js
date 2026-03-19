const Expense = require("../models/Expense");
const AppError = require("../utils/AppError");
const { sendSuccess } = require("../utils/apiResponse");
const asyncHandler = require("../utils/asyncHandler");
const serializeExpense = require("../utils/serializeExpense");

const escapeRegex = (value) => String(value || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const formatExpensePayload = (payload, { allowPartial = false } = {}) => {
  const nextExpense = {};

  if (!allowPartial || Object.prototype.hasOwnProperty.call(payload, "amount")) {
    nextExpense.amount = Number(payload.amount);
  }

  if (!allowPartial || Object.prototype.hasOwnProperty.call(payload, "category")) {
    nextExpense.category = String(payload.category || "").trim();
  }

  if (!allowPartial || Object.prototype.hasOwnProperty.call(payload, "description")) {
    nextExpense.description = String(payload.description || "").trim();
  }

  if (!allowPartial || Object.prototype.hasOwnProperty.call(payload, "date")) {
    nextExpense.date = new Date(payload.date);
  }

  return nextExpense;
};

const getExpenseOrThrow = async (expenseId, userId) => {
  const expense = await Expense.findOne({ _id: expenseId, userId });

  if (!expense) {
    throw new AppError(404, "Expense not found", {
      code: "EXPENSE_NOT_FOUND",
    });
  }

  return expense;
};

const getMonthRange = (monthKey) => {
  const [year, month] = monthKey.split("-").map(Number);
  const start = new Date(Date.UTC(year, month - 1, 1));
  const end = new Date(Date.UTC(year, month, 1));

  return { end, start };
};

const buildExpenseSummary = (expenses) => {
  const categoryTotals = expenses.reduce((accumulator, expense) => {
    const category = expense.category || "Other";
    accumulator[category] = (accumulator[category] || 0) + Number(expense.amount || 0);
    return accumulator;
  }, {});

  const totalSpent = expenses.reduce(
    (accumulator, expense) => accumulator + Number(expense.amount || 0),
    0,
  );
  const topCategory = Object.entries(categoryTotals).sort((left, right) => right[1] - left[1])[0];

  return {
    averageSpend: expenses.length ? Number((totalSpent / expenses.length).toFixed(2)) : 0,
    topCategory: topCategory ? topCategory[0] : "No category yet",
    totalSpent: Number(totalSpent.toFixed(2)),
    transactionCount: expenses.length,
  };
};

const createExpense = asyncHandler(async (req, res) => {
  const expense = await Expense.create({
    ...formatExpensePayload(req.body),
    userId: req.user._id,
  });

  sendSuccess(res, {
    statusCode: 201,
    message: "Expense recorded successfully",
    data: {
      expense: serializeExpense(expense),
    },
  });
});

const getExpenses = asyncHandler(async (req, res) => {
  const { category, limit, month, search } = req.query;
  const filters = {
    userId: req.user._id,
  };

  if (category) {
    filters.category = String(category).trim();
  }

  if (search) {
    const searchPattern = new RegExp(escapeRegex(search), "i");
    filters.$or = [{ category: searchPattern }, { description: searchPattern }];
  }

  if (month) {
    const { end, start } = getMonthRange(String(month).trim());
    filters.date = {
      $gte: start,
      $lt: end,
    };
  }

  const now = new Date();
  const currentMonthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const nextMonthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));

  const [filteredExpenses, currentMonthExpenses] = await Promise.all([
    Expense.find(filters).sort({ date: -1, createdAt: -1 }).lean(),
    Expense.find({
      userId: req.user._id,
      date: {
        $gte: currentMonthStart,
        $lt: nextMonthStart,
      },
    }).lean(),
  ]);

  const limitedExpenses = limit ? filteredExpenses.slice(0, Number(limit)) : filteredExpenses;
  const summary = buildExpenseSummary(filteredExpenses);
  const currentMonthSpend = currentMonthExpenses.reduce(
    (accumulator, expense) => accumulator + Number(expense.amount || 0),
    0,
  );

  sendSuccess(res, {
    message: "Expenses fetched successfully",
    data: {
      expenses: limitedExpenses.map((expense) => serializeExpense(expense)),
      summary: {
        ...summary,
        currentMonthSpend: Number(currentMonthSpend.toFixed(2)),
      },
    },
    meta: {
      count: limitedExpenses.length,
      filters: {
        category: category || "",
        month: month || "",
        search: search || "",
      },
    },
  });
});

const updateExpense = asyncHandler(async (req, res) => {
  const expense = await getExpenseOrThrow(req.params.id, req.user._id);
  const updates = formatExpensePayload(req.body, { allowPartial: true });

  Object.entries(updates).forEach(([key, value]) => {
    expense[key] = value;
  });

  await expense.save();

  sendSuccess(res, {
    message: "Expense updated successfully",
    data: {
      expense: serializeExpense(expense),
    },
  });
});

const deleteExpense = asyncHandler(async (req, res) => {
  const expense = await getExpenseOrThrow(req.params.id, req.user._id);

  await expense.deleteOne();

  sendSuccess(res, {
    message: "Expense deleted successfully",
  });
});

module.exports = {
  createExpense,
  deleteExpense,
  getExpenses,
  updateExpense,
};
