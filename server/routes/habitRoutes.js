const express = require("express");

const {
  createHabit,
  deleteHabit,
  getHabits,
  toggleHabitCompletion,
  updateHabit,
} = require("../controllers/habitController");
const authMiddleware = require("../middleware/authMiddleware");
const validateRequest = require("../middleware/validateRequest");
const {
  validateCreateHabitRequest,
  validateGetHabitsRequest,
  validateHabitIdParam,
  validateToggleHabitRequest,
  validateUpdateHabitRequest,
} = require("../validators/habitValidators");

const router = express.Router();

router.use(authMiddleware);

router.get("/", validateRequest(validateGetHabitsRequest), getHabits);
router.post("/", validateRequest(validateCreateHabitRequest), createHabit);
router.put(
  "/:id",
  validateRequest(validateHabitIdParam),
  validateRequest(validateUpdateHabitRequest),
  updateHabit,
);
router.delete("/:id", validateRequest(validateHabitIdParam), deleteHabit);
router.patch(
  "/:id/toggle",
  validateRequest(validateHabitIdParam),
  validateRequest(validateToggleHabitRequest),
  toggleHabitCompletion,
);

module.exports = router;
