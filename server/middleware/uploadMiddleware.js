const { createAttachmentUploader } = require("../utils/fileStorage");

const uploadNoteAttachments = createAttachmentUploader("attachments");
const uploadTaskAttachments = createAttachmentUploader("attachments");

module.exports = {
  uploadNoteAttachments,
  uploadTaskAttachments,
};
