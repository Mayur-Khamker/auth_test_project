const Task = require("../models/Task");
const AppError = require("../utils/AppError");
const { sendSuccess } = require("../utils/apiResponse");
const asyncHandler = require("../utils/asyncHandler");
const {
  buildAttachmentMetadata,
  cleanupUploadedFiles,
  deleteStoredAttachments,
  maxAttachmentCount,
} = require("../utils/fileStorage");
const serializeTask = require("../utils/serializeTask");

const priorityRank = {
  high: 1,
  low: 3,
  medium: 2,
};

const statusRank = {
  completed: 3,
  "in-progress": 2,
  pending: 1,
};

const escapeRegex = (value) => String(value || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const normalizeTags = (value) => {
  const rawTags = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.split(",")
      : [];

  return [...new Set(rawTags.map((tag) => String(tag || "").trim()).filter(Boolean))];
};

const formatTaskPayload = (payload, { allowPartial = false } = {}) => {
  const nextTask = {};

  if (!allowPartial || Object.prototype.hasOwnProperty.call(payload, "title")) {
    nextTask.title = String(payload.title || "").trim();
  }

  if (!allowPartial || Object.prototype.hasOwnProperty.call(payload, "description")) {
    nextTask.description = String(payload.description || "").trim();
  }

  if (!allowPartial || Object.prototype.hasOwnProperty.call(payload, "status")) {
    nextTask.status = String(payload.status || "pending").trim() || "pending";
  }

  if (!allowPartial || Object.prototype.hasOwnProperty.call(payload, "priority")) {
    nextTask.priority = String(payload.priority || "medium").trim() || "medium";
  }

  if (!allowPartial || Object.prototype.hasOwnProperty.call(payload, "category")) {
    nextTask.category = String(payload.category || "Work").trim() || "Work";
  }

  if (!allowPartial || Object.prototype.hasOwnProperty.call(payload, "tags")) {
    nextTask.tags = normalizeTags(payload.tags);
  }

  if (!allowPartial || Object.prototype.hasOwnProperty.call(payload, "dueDate")) {
    nextTask.dueDate = payload.dueDate ? new Date(payload.dueDate) : null;
  }

  return nextTask;
};

const buildStats = (tasks) => {
  const stats = tasks.reduce(
    (accumulator, task) => {
      accumulator.totalTasks += 1;

      if (task.status === "completed") {
        accumulator.completedTasks += 1;
      }

      if (task.status === "pending") {
        accumulator.pendingTasks += 1;
      }

      if (task.status === "in-progress") {
        accumulator.inProgressTasks += 1;
      }

      if (
        task.dueDate &&
        task.status !== "completed" &&
        new Date(task.dueDate).getTime() <= Date.now() + 3 * 24 * 60 * 60 * 1000
      ) {
        accumulator.upcomingTasks += 1;
      }

      return accumulator;
    },
    {
      completedTasks: 0,
      inProgressTasks: 0,
      pendingTasks: 0,
      totalTasks: 0,
      upcomingTasks: 0,
    },
  );

  return {
    ...stats,
    completionPercentage: stats.totalTasks
      ? Math.round((stats.completedTasks / stats.totalTasks) * 100)
      : 0,
  };
};

const sortTasks = (tasks, sortBy = "dueDate", sortOrder = "asc") => {
  const direction = sortOrder === "desc" ? -1 : 1;

  return [...tasks].sort((left, right) => {
    if (sortBy === "priority") {
      return (priorityRank[left.priority] - priorityRank[right.priority]) * direction;
    }

    if (sortBy === "status") {
      return (statusRank[left.status] - statusRank[right.status]) * direction;
    }

    if (sortBy === "title") {
      return left.title.localeCompare(right.title) * direction;
    }

    const leftHasValue = Boolean(left[sortBy]);
    const rightHasValue = Boolean(right[sortBy]);

    if (!leftHasValue && !rightHasValue) {
      return 0;
    }

    if (!leftHasValue) {
      return 1;
    }

    if (!rightHasValue) {
      return -1;
    }

    const leftValue = new Date(left[sortBy]).getTime();
    const rightValue = new Date(right[sortBy]).getTime();

    return (leftValue - rightValue) * direction;
  });
};

const getTaskOrThrow = async (taskId, userId) => {
  const task = await Task.findOne({ _id: taskId, userId });

  if (!task) {
    throw new AppError(404, "Task not found", {
      code: "TASK_NOT_FOUND",
    });
  }

  return task;
};

const validateAttachmentCapacity = async (task, uploadedFiles) => {
  const nextAttachmentCount =
    Number(task.attachments?.length || 0) + Number(uploadedFiles.length || 0);

  if (nextAttachmentCount > maxAttachmentCount) {
    await cleanupUploadedFiles(uploadedFiles);
    throw new AppError(400, `You can attach up to ${maxAttachmentCount} files per task`, {
      code: "ATTACHMENT_LIMIT_EXCEEDED",
      details: [
        {
          field: "attachments",
          message: `You can attach up to ${maxAttachmentCount} files per task`,
        },
      ],
    });
  }
};

const createTask = asyncHandler(async (req, res) => {
  const attachmentMetadata = buildAttachmentMetadata(req.files);

  try {
    const task = await Task.create({
      ...formatTaskPayload(req.body),
      attachments: attachmentMetadata,
      userId: req.user._id,
    });

    sendSuccess(res, {
      statusCode: 201,
      message: "Task created successfully",
      data: {
        task: serializeTask(task),
      },
    });
  } catch (error) {
    await cleanupUploadedFiles(req.files);
    throw error;
  }
});

const getTasks = asyncHandler(async (req, res) => {
  const {
    category,
    dueSoon,
    limit,
    priority,
    search,
    sortBy = "dueDate",
    sortOrder = "asc",
    status,
    tags,
  } = req.query;

  const filters = {
    userId: req.user._id,
  };

  if (status) {
    filters.status = String(status).trim();
  }

  if (priority) {
    filters.priority = String(priority).trim();
  }

  if (category) {
    filters.category = String(category).trim();
  }

  if (tags) {
    const normalizedTags = normalizeTags(tags);

    if (normalizedTags.length > 0) {
      filters.tags = {
        $in: normalizedTags,
      };
    }
  }

  if (search) {
    const searchPattern = new RegExp(escapeRegex(search), "i");
    filters.$or = [
      { title: searchPattern },
      { description: searchPattern },
      { category: searchPattern },
      { tags: searchPattern },
    ];
  }

  if (String(dueSoon).trim().toLowerCase() === "true") {
    filters.dueDate = {
      $gte: new Date(),
      $lte: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    };
    filters.status = filters.status || { $ne: "completed" };
  }

  const [filteredTasks, allTasks] = await Promise.all([
    Task.find(filters).lean(),
    Task.find({ userId: req.user._id }).lean(),
  ]);

  const sortedTasks = sortTasks(filteredTasks, String(sortBy).trim(), String(sortOrder).trim());
  const limitedTasks = limit ? sortedTasks.slice(0, Number(limit)) : sortedTasks;

  sendSuccess(res, {
    message: "Tasks fetched successfully",
    data: {
      tasks: limitedTasks.map((task) => serializeTask(task)),
      stats: buildStats(allTasks),
    },
    meta: {
      count: limitedTasks.length,
      filters: {
        category: category || "",
        dueSoon: String(dueSoon).trim().toLowerCase() === "true",
        priority: priority || "",
        search: search || "",
        sortBy,
        sortOrder,
        status: status || "",
        tags: normalizeTags(tags),
      },
    },
  });
});

const updateTask = asyncHandler(async (req, res) => {
  const task = await getTaskOrThrow(req.params.id, req.user._id);
  const updates = formatTaskPayload(req.body, { allowPartial: true });
  const uploadedFiles = Array.isArray(req.files) ? req.files : [];

  await validateAttachmentCapacity(task, uploadedFiles);
  const attachmentMetadata = buildAttachmentMetadata(uploadedFiles);

  Object.entries(updates).forEach(([key, value]) => {
    task[key] = value;
  });

  if (attachmentMetadata.length > 0) {
    task.attachments = [...(task.attachments || []), ...attachmentMetadata];
  }

  try {
    await task.save();
  } catch (error) {
    await cleanupUploadedFiles(req.files);
    throw error;
  }

  sendSuccess(res, {
    message: "Task updated successfully",
    data: {
      task: serializeTask(task),
    },
  });
});

const deleteTask = asyncHandler(async (req, res) => {
  const task = await getTaskOrThrow(req.params.id, req.user._id);
  const attachments = Array.isArray(task.attachments) ? [...task.attachments] : [];

  await task.deleteOne();
  await deleteStoredAttachments(attachments);

  sendSuccess(res, {
    message: "Task deleted successfully",
  });
});

const updateTaskStatus = asyncHandler(async (req, res) => {
  const task = await getTaskOrThrow(req.params.id, req.user._id);

  task.status = req.body.status;
  await task.save();

  sendSuccess(res, {
    message: "Task status updated successfully",
    data: {
      task: serializeTask(task),
    },
  });
});

module.exports = {
  createTask,
  deleteTask,
  getTasks,
  updateTask,
  updateTaskStatus,
};
