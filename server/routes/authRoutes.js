const express = require("express");

const {
  loginUser,
  logoutUser,
  refreshSession,
  registerUser,
} = require("../controllers/authController");
const { authLimiter } = require("../middleware/rateLimiter");
const validateRequest = require("../middleware/validateRequest");
const { validateLoginRequest, validateRegisterRequest } = require("../validators/authValidators");

const router = express.Router();

router.post("/register", authLimiter, validateRequest(validateRegisterRequest), registerUser);
router.post("/login", authLimiter, validateRequest(validateLoginRequest), loginUser);
router.post("/refresh", authLimiter, refreshSession);
router.post("/logout", logoutUser);

module.exports = router;
