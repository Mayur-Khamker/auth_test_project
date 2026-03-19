const express = require("express");

const {
  getNotifications,
  markNotificationsRead,
} = require("../controllers/notificationController");
const authMiddleware = require("../middleware/authMiddleware");
const validateRequest = require("../middleware/validateRequest");
const { validateMarkNotificationsReadRequest } = require("../validators/notificationValidators");

const router = express.Router();

router.use(authMiddleware);

router.get("/", getNotifications);
router.post("/read", validateRequest(validateMarkNotificationsReadRequest), markNotificationsRead);

module.exports = router;
