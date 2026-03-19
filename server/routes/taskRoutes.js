const express = require("express");

const {
  createTask,
  deleteTask,
  getTasks,
  updateTask,
  updateTaskStatus,
} = require("../controllers/taskController");
const authMiddleware = require("../middleware/authMiddleware");
const { uploadTaskAttachments } = require("../middleware/uploadMiddleware");
const validateRequest = require("../middleware/validateRequest");
const {
  validateCreateTaskRequest,
  validateTaskIdParam,
  validateTaskListRequest,
  validateUpdateTaskRequest,
  validateUpdateTaskStatusRequest,
} = require("../validators/taskValidators");

const router = express.Router();

router.use(authMiddleware);

router.get("/", validateRequest(validateTaskListRequest), getTasks);
router.post("/", uploadTaskAttachments, validateRequest(validateCreateTaskRequest), createTask);
router.put(
  "/:id",
  validateRequest(validateTaskIdParam),
  uploadTaskAttachments,
  validateRequest(validateUpdateTaskRequest),
  updateTask,
);
router.delete("/:id", validateRequest(validateTaskIdParam), deleteTask);
router.patch(
  "/:id/status",
  validateRequest(validateTaskIdParam),
  validateRequest(validateUpdateTaskStatusRequest),
  updateTaskStatus,
);

module.exports = router;
