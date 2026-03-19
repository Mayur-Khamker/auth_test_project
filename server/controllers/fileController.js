const fs = require("fs");

const Note = require("../models/Note");
const Task = require("../models/Task");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const { resolveStoredFilePath } = require("../utils/fileStorage");

const ownerModels = {
  notes: {
    Model: Note,
    notFoundCode: "NOTE_NOT_FOUND",
    notFoundMessage: "Note not found",
  },
  tasks: {
    Model: Task,
    notFoundCode: "TASK_NOT_FOUND",
    notFoundMessage: "Task not found",
  },
};

const buildDownloadHandler = (resourceType) =>
  asyncHandler(async (req, res) => {
    const ownerModel = ownerModels[resourceType];
    const resource = await ownerModel.Model.findOne({
      _id: req.params.resourceId,
      userId: req.user._id,
    }).lean();

    if (!resource) {
      throw new AppError(404, ownerModel.notFoundMessage, {
        code: ownerModel.notFoundCode,
      });
    }

    const attachment = (resource.attachments || []).find(
      (item) => String(item._id) === String(req.params.attachmentId),
    );

    if (!attachment) {
      throw new AppError(404, "Attachment not found", {
        code: "ATTACHMENT_NOT_FOUND",
      });
    }

    const absolutePath = resolveStoredFilePath(attachment.relativePath);

    try {
      await fs.promises.access(absolutePath, fs.constants.F_OK);
    } catch (_error) {
      throw new AppError(404, "Attachment file could not be found", {
        code: "ATTACHMENT_FILE_MISSING",
      });
    }

    res.download(absolutePath, attachment.originalName);
  });

module.exports = {
  downloadNoteAttachment: buildDownloadHandler("notes"),
  downloadTaskAttachment: buildDownloadHandler("tasks"),
};
