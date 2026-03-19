const {
  isStrongPassword,
  isValidEmail,
  passwordValidationMessage,
} = require("../utils/validation");

const allowedDashboardDensities = ["comfortable", "compact"];
const allowedLanguages = ["en", "hi"];
const allowedTimezones = ["UTC", "Asia/Kolkata", "America/New_York"];

const createFieldError = (field, message) => ({
  field,
  message,
});

const validateUpdateProfileRequest = (req) => {
  const errors = [];
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";

  if (!name) {
    errors.push(createFieldError("name", "Name is required"));
  } else if (name.length < 2) {
    errors.push(createFieldError("name", "Name must be at least 2 characters long"));
  } else if (name.length > 80) {
    errors.push(createFieldError("name", "Name cannot exceed 80 characters"));
  }

  if (!email) {
    errors.push(createFieldError("email", "Email is required"));
  } else if (!isValidEmail(email)) {
    errors.push(createFieldError("email", "Please provide a valid email address"));
  }

  return errors;
};

const validateChangePasswordRequest = (req) => {
  const errors = [];
  const currentPassword =
    typeof req.body?.currentPassword === "string" ? req.body.currentPassword : "";
  const newPassword = typeof req.body?.newPassword === "string" ? req.body.newPassword : "";

  if (!currentPassword) {
    errors.push(createFieldError("currentPassword", "Current password is required"));
  }

  if (!newPassword) {
    errors.push(createFieldError("newPassword", "New password is required"));
  } else if (!isStrongPassword(newPassword)) {
    errors.push(createFieldError("newPassword", passwordValidationMessage));
  }

  return errors;
};

const validateUpdateSettingsRequest = (req) => {
  const errors = [];
  const notifications = req.body?.notifications;
  const account = req.body?.account;

  if (!notifications || typeof notifications !== "object") {
    errors.push(createFieldError("notifications", "Notification preferences are required"));
  }

  if (!account || typeof account !== "object") {
    errors.push(createFieldError("account", "Account preferences are required"));
  }

  ["emailUpdates", "securityAlerts", "weeklySummary"].forEach((field) => {
    if (notifications && typeof notifications[field] !== "boolean") {
      errors.push(
        createFieldError(
          `notifications.${field}`,
          "Notification preferences must be true or false",
        ),
      );
    }
  });

  if (account?.dashboardDensity && !allowedDashboardDensities.includes(account.dashboardDensity)) {
    errors.push(
      createFieldError(
        "account.dashboardDensity",
        "Dashboard density must be comfortable or compact",
      ),
    );
  }

  if (account?.language && !allowedLanguages.includes(String(account.language).trim())) {
    errors.push(createFieldError("account.language", "Language selection is invalid"));
  }

  if (account?.timezone && !allowedTimezones.includes(String(account.timezone).trim())) {
    errors.push(createFieldError("account.timezone", "Timezone selection is invalid"));
  }

  return errors;
};

module.exports = {
  validateChangePasswordRequest,
  validateUpdateProfileRequest,
  validateUpdateSettingsRequest,
};
