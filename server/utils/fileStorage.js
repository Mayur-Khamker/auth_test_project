const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const multer = require("multer");

const AppError = require("./AppError");

const serverRoot = path.resolve(__dirname, "..");
const uploadsRoot = path.resolve(serverRoot, "uploads");
const maxAttachmentCount = 5;
const maxAttachmentSizeBytes = 5 * 1024 * 1024;
const allowedAttachmentMimeTypes = new Set([
  "application/pdf",
  "image/gif",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const normalizeUploadedFiles = (input) => {
  if (!input) {
    return [];
  }

  if (Array.isArray(input)) {
    return input;
  }

  if (typeof input === "object") {
    return Object.values(input).flat();
  }

  return [];
};

const sanitizeFileBaseName = (value) =>
  String(value || "attachment")
    .replace(/\.[^/.]+$/, "")
    .replace(/[^a-zA-Z0-9-_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60) || "attachment";

const createStoredFileName = (originalName) => {
  const extension = path.extname(String(originalName || "")).toLowerCase();
  const baseName = sanitizeFileBaseName(originalName);
  const suffix = crypto.randomBytes(6).toString("hex");

  return `${baseName}-${Date.now()}-${suffix}${extension}`;
};

const resolveStoredFilePath = (relativePath) => {
  const resolvedPath = path.resolve(serverRoot, String(relativePath || ""));

  if (!resolvedPath.startsWith(uploadsRoot)) {
    throw new AppError(400, "Invalid attachment path", {
      code: "INVALID_ATTACHMENT_PATH",
    });
  }

  return resolvedPath;
};

const cleanupUploadedFiles = async (files) => {
  const uploadedFiles = normalizeUploadedFiles(files);

  await Promise.allSettled(
    uploadedFiles
      .filter((file) => file?.path)
      .map((file) => fs.promises.unlink(file.path).catch(() => null)),
  );
};

const deleteStoredAttachments = async (attachments = []) => {
  await Promise.allSettled(
    attachments
      .filter((attachment) => attachment?.relativePath)
      .map((attachment) =>
        fs.promises.unlink(resolveStoredFilePath(attachment.relativePath)).catch(() => null),
      ),
  );
};

const buildAttachmentMetadata = (files) =>
  normalizeUploadedFiles(files).map((file) => ({
    mimeType: file.mimetype,
    originalName: String(file.originalname || "attachment").trim().slice(0, 260) || "attachment",
    relativePath: path.relative(serverRoot, file.path).split(path.sep).join("/"),
    size: file.size,
    storedName: file.filename,
    uploadedAt: new Date(),
  }));

const storage = multer.diskStorage({
  destination: (req, _file, callback) => {
    const userId = String(req.user?._id || "anonymous");
    const targetDirectory = path.join(uploadsRoot, userId);

    fs.mkdir(targetDirectory, { recursive: true }, (error) => {
      callback(error, targetDirectory);
    });
  },
  filename: (_req, file, callback) => {
    callback(null, createStoredFileName(file.originalname));
  },
});

const fileFilter = (_req, file, callback) => {
  if (allowedAttachmentMimeTypes.has(file.mimetype)) {
    callback(null, true);
    return;
  }

  callback(
    new AppError(400, "Only image and PDF attachments are allowed", {
      code: "UPLOAD_FILE_TYPE_INVALID",
      details: [
        {
          field: "attachments",
          message: "Only image and PDF attachments are allowed",
        },
      ],
    }),
  );
};

const attachmentUpload = multer({
  fileFilter,
  limits: {
    fileSize: maxAttachmentSizeBytes,
    files: maxAttachmentCount,
  },
  storage,
});

const createAttachmentUploader = (fieldName = "attachments") =>
  attachmentUpload.array(fieldName, maxAttachmentCount);

module.exports = {
  buildAttachmentMetadata,
  cleanupUploadedFiles,
  createAttachmentUploader,
  deleteStoredAttachments,
  maxAttachmentCount,
  maxAttachmentSizeBytes,
  normalizeUploadedFiles,
  resolveStoredFilePath,
};
