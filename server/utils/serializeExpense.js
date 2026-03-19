const serializeExpense = (expense) => ({
  id: String(expense._id || expense.id),
  amount: expense.amount,
  category: expense.category,
  description: expense.description || "",
  date: expense.date,
  createdAt: expense.createdAt,
  updatedAt: expense.updatedAt,
});

module.exports = serializeExpense;
