const Note = require("../models/Note");
const AppError = require("../utils/AppError");
const { sendSuccess } = require("../utils/apiResponse");
const asyncHandler = require("../utils/asyncHandler");
const {
  buildAttachmentMetadata,
  cleanupUploadedFiles,
  deleteStoredAttachments,
  maxAttachmentCount,
} = require("../utils/fileStorage");
const serializeNote = require("../utils/serializeNote");

const escapeRegex = (value) => String(value || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const normalizeTags = (value) => {
  const rawTags = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.split(",")
      : [];

  return [...new Set(rawTags.map((tag) => String(tag || "").trim()).filter(Boolean))];
};

const formatNotePayload = (payload, { allowPartial = false } = {}) => {
  const nextNote = {};

  if (!allowPartial || Object.prototype.hasOwnProperty.call(payload, "title")) {
    nextNote.title = String(payload.title || "").trim();
  }

  if (!allowPartial || Object.prototype.hasOwnProperty.call(payload, "content")) {
    nextNote.content = String(payload.content || "").trim();
  }

  if (!allowPartial || Object.prototype.hasOwnProperty.call(payload, "tags")) {
    nextNote.tags = normalizeTags(payload.tags);
  }

  return nextNote;
};

const getNoteOrThrow = async (noteId, userId) => {
  const note = await Note.findOne({ _id: noteId, userId });

  if (!note) {
    throw new AppError(404, "Note not found", {
      code: "NOTE_NOT_FOUND",
    });
  }

  return note;
};

const validateAttachmentCapacity = async (note, uploadedFiles) => {
  const nextAttachmentCount =
    Number(note.attachments?.length || 0) + Number(uploadedFiles.length || 0);

  if (nextAttachmentCount > maxAttachmentCount) {
    await cleanupUploadedFiles(uploadedFiles);
    throw new AppError(400, `You can attach up to ${maxAttachmentCount} files per note`, {
      code: "ATTACHMENT_LIMIT_EXCEEDED",
      details: [
        {
          field: "attachments",
          message: `You can attach up to ${maxAttachmentCount} files per note`,
        },
      ],
    });
  }
};

const createNote = asyncHandler(async (req, res) => {
  const attachmentMetadata = buildAttachmentMetadata(req.files);

  try {
    const note = await Note.create({
      ...formatNotePayload(req.body),
      attachments: attachmentMetadata,
      userId: req.user._id,
    });

    sendSuccess(res, {
      statusCode: 201,
      message: "Note created successfully",
      data: {
        note: serializeNote(note),
      },
    });
  } catch (error) {
    await cleanupUploadedFiles(req.files);
    throw error;
  }
});

const getNotes = asyncHandler(async (req, res) => {
  const { limit, search, tag } = req.query;
  const filters = {
    userId: req.user._id,
  };

  if (tag) {
    filters.tags = String(tag).trim();
  }

  if (search) {
    const searchPattern = new RegExp(escapeRegex(search), "i");
    filters.$or = [{ title: searchPattern }, { content: searchPattern }, { tags: searchPattern }];
  }

  const [filteredNotes, allNotes] = await Promise.all([
    Note.find(filters).sort({ updatedAt: -1 }).lean(),
    Note.find({ userId: req.user._id }).lean(),
  ]);

  const limitedNotes = limit ? filteredNotes.slice(0, Number(limit)) : filteredNotes;
  const recentThreshold = Date.now() - 7 * 24 * 60 * 60 * 1000;

  sendSuccess(res, {
    message: "Notes fetched successfully",
    data: {
      notes: limitedNotes.map((note) => serializeNote(note)),
      stats: {
        recentNotes: allNotes.filter(
          (note) => new Date(note.updatedAt || note.createdAt).getTime() >= recentThreshold,
        ).length,
        taggedNotes: allNotes.filter((note) => note.tags?.length).length,
        totalNotes: allNotes.length,
      },
    },
    meta: {
      count: limitedNotes.length,
      filters: {
        search: search || "",
        tag: tag || "",
      },
    },
  });
});

const updateNote = asyncHandler(async (req, res) => {
  const note = await getNoteOrThrow(req.params.id, req.user._id);
  const updates = formatNotePayload(req.body, { allowPartial: true });
  const uploadedFiles = Array.isArray(req.files) ? req.files : [];

  await validateAttachmentCapacity(note, uploadedFiles);
  const attachmentMetadata = buildAttachmentMetadata(uploadedFiles);

  Object.entries(updates).forEach(([key, value]) => {
    note[key] = value;
  });

  if (attachmentMetadata.length > 0) {
    note.attachments = [...(note.attachments || []), ...attachmentMetadata];
  }

  try {
    await note.save();
  } catch (error) {
    await cleanupUploadedFiles(req.files);
    throw error;
  }

  sendSuccess(res, {
    message: "Note updated successfully",
    data: {
      note: serializeNote(note),
    },
  });
});

const deleteNote = asyncHandler(async (req, res) => {
  const note = await getNoteOrThrow(req.params.id, req.user._id);
  const attachments = Array.isArray(note.attachments) ? [...note.attachments] : [];

  await note.deleteOne();
  await deleteStoredAttachments(attachments);

  sendSuccess(res, {
    message: "Note deleted successfully",
  });
});

module.exports = {
  createNote,
  deleteNote,
  getNotes,
  updateNote,
};
