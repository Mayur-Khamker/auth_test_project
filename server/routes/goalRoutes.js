const express = require("express");

const {
  createGoal,
  deleteGoal,
  getGoals,
  updateGoal,
} = require("../controllers/goalController");
const authMiddleware = require("../middleware/authMiddleware");
const validateRequest = require("../middleware/validateRequest");
const {
  validateCreateGoalRequest,
  validateGetGoalsRequest,
  validateGoalIdParam,
  validateUpdateGoalRequest,
} = require("../validators/goalValidators");

const router = express.Router();

router.use(authMiddleware);

router.get("/", validateRequest(validateGetGoalsRequest), getGoals);
router.post("/", validateRequest(validateCreateGoalRequest), createGoal);
router.put(
  "/:id",
  validateRequest(validateGoalIdParam),
  validateRequest(validateUpdateGoalRequest),
  updateGoal,
);
router.delete("/:id", validateRequest(validateGoalIdParam), deleteGoal);

module.exports = router;
