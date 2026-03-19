const { isValidObjectId } = require("../utils/validation");

const createFieldError = (field, message) => ({
  field,
  message,
});

const validateMarkNotificationsReadRequest = (req) => {
  const errors = [];
  const notificationIds = req.body?.notificationIds;

  if (notificationIds === undefined) {
    return errors;
  }

  if (!Array.isArray(notificationIds)) {
    errors.push(createFieldError("notificationIds", "notificationIds must be an array"));
    return errors;
  }

  notificationIds.forEach((notificationId, index) => {
    if (!isValidObjectId(notificationId)) {
      errors.push(
        createFieldError(`notificationIds.${index}`, "Each notification ID must be valid"),
      );
    }
  });

  return errors;
};

module.exports = {
  validateMarkNotificationsReadRequest,
};
