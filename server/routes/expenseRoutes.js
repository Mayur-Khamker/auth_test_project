const express = require("express");

const {
  createExpense,
  deleteExpense,
  getExpenses,
  updateExpense,
} = require("../controllers/expenseController");
const authMiddleware = require("../middleware/authMiddleware");
const validateRequest = require("../middleware/validateRequest");
const {
  validateCreateExpenseRequest,
  validateExpenseIdParam,
  validateGetExpensesRequest,
  validateUpdateExpenseRequest,
} = require("../validators/expenseValidators");

const router = express.Router();

router.use(authMiddleware);

router.get("/", validateRequest(validateGetExpensesRequest), getExpenses);
router.post("/", validateRequest(validateCreateExpenseRequest), createExpense);
router.put(
  "/:id",
  validateRequest(validateExpenseIdParam),
  validateRequest(validateUpdateExpenseRequest),
  updateExpense,
);
router.delete("/:id", validateRequest(validateExpenseIdParam), deleteExpense);

module.exports = router;
