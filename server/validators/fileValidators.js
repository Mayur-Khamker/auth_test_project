const { isValidObjectId } = require("../utils/validation");

const createFieldError = (field, message) => ({
  field,
  message,
});

const validateAttachmentDownloadParams = (req) => {
  const errors = [];
  const resourceId = String(req.params?.resourceId || "").trim();
  const attachmentId = String(req.params?.attachmentId || "").trim();

  if (!resourceId) {
    errors.push(createFieldError("resourceId", "Resource ID is required"));
  } else if (!isValidObjectId(resourceId)) {
    errors.push(createFieldError("resourceId", "Resource ID must be valid"));
  }

  if (!attachmentId) {
    errors.push(createFieldError("attachmentId", "Attachment ID is required"));
  } else if (!isValidObjectId(attachmentId)) {
    errors.push(createFieldError("attachmentId", "Attachment ID must be valid"));
  }

  return errors;
};

module.exports = {
  validateAttachmentDownloadParams,
};
