const express = require("express");

const {
  createCalendarEvent,
  deleteCalendarEvent,
  getCalendarData,
  updateCalendarEvent,
} = require("../controllers/calendarController");
const authMiddleware = require("../middleware/authMiddleware");
const validateRequest = require("../middleware/validateRequest");
const {
  validateCalendarEventIdParam,
  validateCalendarQuery,
  validateCreateCalendarEventRequest,
  validateUpdateCalendarEventRequest,
} = require("../validators/calendarValidators");

const router = express.Router();

router.use(authMiddleware);

router.get("/", validateRequest(validateCalendarQuery), getCalendarData);
router.post("/events", validateRequest(validateCreateCalendarEventRequest), createCalendarEvent);
router.put(
  "/events/:id",
  validateRequest(validateCalendarEventIdParam),
  validateRequest(validateUpdateCalendarEventRequest),
  updateCalendarEvent,
);
router.delete("/events/:id", validateRequest(validateCalendarEventIdParam), deleteCalendarEvent);

module.exports = router;
