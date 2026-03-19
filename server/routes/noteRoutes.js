const express = require("express");

const {
  createNote,
  deleteNote,
  getNotes,
  updateNote,
} = require("../controllers/noteController");
const authMiddleware = require("../middleware/authMiddleware");
const { uploadNoteAttachments } = require("../middleware/uploadMiddleware");
const validateRequest = require("../middleware/validateRequest");
const {
  validateCreateNoteRequest,
  validateGetNotesRequest,
  validateNoteIdParam,
  validateUpdateNoteRequest,
} = require("../validators/noteValidators");

const router = express.Router();

router.use(authMiddleware);

router.get("/", validateRequest(validateGetNotesRequest), getNotes);
router.post("/", uploadNoteAttachments, validateRequest(validateCreateNoteRequest), createNote);
router.put(
  "/:id",
  validateRequest(validateNoteIdParam),
  uploadNoteAttachments,
  validateRequest(validateUpdateNoteRequest),
  updateNote,
);
router.delete("/:id", validateRequest(validateNoteIdParam), deleteNote);

module.exports = router;
