const express = require("express");

const {
  deleteUser,
  getAdminDashboard,
  getAllUsers,
  updateUserRole,
} = require("../controllers/adminController");
const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const validateRequest = require("../middleware/validateRequest");
const {
  validateDeleteUserRequest,
  validateUpdateRoleRequest,
} = require("../validators/adminValidators");

const router = express.Router();

router.use(authMiddleware, authorizeRoles("admin"));

router.get("/dashboard", getAdminDashboard);
router.get("/users", getAllUsers);
router.put("/update-role", validateRequest(validateUpdateRoleRequest), updateUserRole);
router.delete("/delete-user/:userId?", validateRequest(validateDeleteUserRequest), deleteUser);

module.exports = router;
