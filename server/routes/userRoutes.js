const express = require("express");

const {
  changePassword,
  getUserActivity,
  getUserProfile,
  getUserSettings,
  updateUserProfile,
  updateUserSettings,
} = require("../controllers/userController");
const authMiddleware = require("../middleware/authMiddleware");
const validateRequest = require("../middleware/validateRequest");
const {
  validateChangePasswordRequest,
  validateUpdateProfileRequest,
  validateUpdateSettingsRequest,
} = require("../validators/userValidators");

const router = express.Router();

router.use(authMiddleware);

router.get("/profile", getUserProfile);
router.get("/activity", getUserActivity);
router.get("/settings", getUserSettings);
router.put("/update-profile", validateRequest(validateUpdateProfileRequest), updateUserProfile);
router.put("/change-password", validateRequest(validateChangePasswordRequest), changePassword);
router.put("/settings", validateRequest(validateUpdateSettingsRequest), updateUserSettings);

module.exports = router;
