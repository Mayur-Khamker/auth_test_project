const acceptedAttachmentTypes = [
  "application/pdf",
  "image/gif",
  "image/jpeg",
  "image/png",
  "image/webp",
];

const attachmentAccept = acceptedAttachmentTypes.join(",");
const maxAttachmentCount = 5;
const maxAttachmentSizeBytes = 5 * 1024 * 1024;

const formatFileSize = (value) => {
  const size = Number(value || 0);

  if (size >= 1024 * 1024) {
    return `${(size / (1024 * 1024)).toFixed(1)} MB`;
  }

  if (size >= 1024) {
    return `${Math.round(size / 1024)} KB`;
  }

  return `${size} B`;
};

const getAttachmentKindLabel = (mimeType = "") =>
  String(mimeType).startsWith("image/") ? "Image" : "PDF";

const normalizeSelectedFiles = (files) => Array.from(files || []);

const validateAttachmentFiles = (files = [], existingCount = 0) => {
  if (existingCount + files.length > maxAttachmentCount) {
    return `You can attach up to ${maxAttachmentCount} files total.`;
  }

  const invalidType = files.find((file) => !acceptedAttachmentTypes.includes(file.type));

  if (invalidType) {
    return "Only image and PDF files are allowed.";
  }

  const oversizedFile = files.find((file) => Number(file.size || 0) > maxAttachmentSizeBytes);

  if (oversizedFile) {
    return "Each file must be 5 MB or smaller.";
  }

  return "";
};

export {
  attachmentAccept,
  formatFileSize,
  getAttachmentKindLabel,
  maxAttachmentCount,
  maxAttachmentSizeBytes,
  normalizeSelectedFiles,
  validateAttachmentFiles,
};
