const serializeAttachment = (attachment, resourceType, resourceId) => ({
  downloadPath: `files/${resourceType}/${String(resourceId)}/${String(attachment._id || attachment.id)}`,
  id: String(attachment._id || attachment.id),
  mimeType: attachment.mimeType,
  name: attachment.originalName,
  size: Number(attachment.size || 0),
  uploadedAt: attachment.uploadedAt,
});

module.exports = serializeAttachment;
