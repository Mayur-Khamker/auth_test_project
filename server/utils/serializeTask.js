const serializeAttachment = require("./serializeAttachment");

const serializeTask = (task) => ({
  attachments: Array.isArray(task.attachments)
    ? task.attachments.map((attachment) =>
        serializeAttachment(attachment, "tasks", task._id || task.id),
      )
    : [],
  id: String(task._id || task.id),
  title: task.title,
  description: task.description || "",
  status: task.status,
  priority: task.priority,
  category: task.category,
  tags: Array.isArray(task.tags) ? task.tags : [],
  dueDate: task.dueDate || null,
  createdAt: task.createdAt,
  updatedAt: task.updatedAt,
});

module.exports = serializeTask;
