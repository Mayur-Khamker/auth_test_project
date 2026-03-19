const serializeAttachment = require("./serializeAttachment");

const serializeNote = (note) => ({
  attachments: Array.isArray(note.attachments)
    ? note.attachments.map((attachment) =>
        serializeAttachment(attachment, "notes", note._id || note.id),
      )
    : [],
  id: String(note._id || note.id),
  title: note.title,
  content: note.content || "",
  tags: Array.isArray(note.tags) ? note.tags : [],
  createdAt: note.createdAt,
  updatedAt: note.updatedAt,
});

module.exports = serializeNote;
