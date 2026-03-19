const express = require("express");

const {
  downloadNoteAttachment,
  downloadTaskAttachment,
} = require("../controllers/fileController");
const authMiddleware = require("../middleware/authMiddleware");
const validateRequest = require("../middleware/validateRequest");
const { validateAttachmentDownloadParams } = require("../validators/fileValidators");

const router = express.Router();

router.use(authMiddleware);

router.get(
  "/tasks/:resourceId/:attachmentId",
  validateRequest(validateAttachmentDownloadParams),
  downloadTaskAttachment,
);
router.get(
  "/notes/:resourceId/:attachmentId",
  validateRequest(validateAttachmentDownloadParams),
  downloadNoteAttachment,
);

module.exports = router;
