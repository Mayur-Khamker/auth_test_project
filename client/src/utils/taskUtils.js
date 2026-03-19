import { validateAttachmentFiles } from "./attachments";

const taskStatuses = [
  { label: "Pending", value: "pending" },
  { label: "In Progress", value: "in-progress" },
  { label: "Completed", value: "completed" },
];

const taskPriorities = [
  { label: "Low", value: "low" },
  { label: "Medium", value: "medium" },
  { label: "High", value: "high" },
];

const taskCategories = ["Work", "Personal", "Study", "Health", "Planning", "Errands"];

const taskSortOptions = [
  { label: "Due date", value: "dueDate" },
  { label: "Priority", value: "priority" },
  { label: "Recently updated", value: "updatedAt" },
  { label: "Recently created", value: "createdAt" },
  { label: "Title", value: "title" },
  { label: "Status", value: "status" },
];

const defaultTaskFilters = {
  category: "",
  dueSoon: false,
  priority: "",
  search: "",
  sortBy: "dueDate",
  sortOrder: "asc",
  status: "",
  tags: "",
};

const emptyTaskStats = {
  completedTasks: 0,
  completionPercentage: 0,
  inProgressTasks: 0,
  pendingTasks: 0,
  totalTasks: 0,
  upcomingTasks: 0,
};

const createTaskFormData = () => ({
  attachments: [],
  category: "Work",
  description: "",
  dueDate: "",
  existingAttachments: [],
  priority: "medium",
  status: "pending",
  tags: "",
  title: "",
});

const normalizeTaskFilters = (filters = {}) => ({
  ...defaultTaskFilters,
  ...filters,
  category: String(filters.category || "").trim(),
  dueSoon: Boolean(filters.dueSoon),
  priority: String(filters.priority || "").trim(),
  search: String(filters.search || "").trimStart(),
  sortBy: String(filters.sortBy || defaultTaskFilters.sortBy).trim(),
  sortOrder: String(filters.sortOrder || defaultTaskFilters.sortOrder).trim(),
  status: String(filters.status || "").trim(),
  tags: String(filters.tags || "").trim(),
});

const parseTaskTags = (value) =>
  [...new Set(
    String(value || "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
  )];

const buildTaskPayload = (formData) => ({
  attachments: Array.isArray(formData.attachments) ? formData.attachments : [],
  category: formData.category,
  description: formData.description.trim(),
  dueDate: formData.dueDate || null,
  priority: formData.priority,
  status: formData.status,
  tags: parseTaskTags(formData.tags),
  title: formData.title.trim(),
});

const mapTaskToFormData = (task) => ({
  attachments: [],
  category: task.category || "Work",
  description: task.description || "",
  dueDate: task.dueDate ? toDateTimeLocalValue(task.dueDate) : "",
  existingAttachments: Array.isArray(task.attachments) ? task.attachments : [],
  priority: task.priority || "medium",
  status: task.status || "pending",
  tags: Array.isArray(task.tags) ? task.tags.join(", ") : "",
  title: task.title || "",
});

const validateTaskForm = (formData) => {
  const errors = {};

  if (!formData.title.trim()) {
    errors.title = "Task title is required.";
  } else if (formData.title.trim().length < 2) {
    errors.title = "Task title must be at least 2 characters.";
  } else if (formData.title.trim().length > 120) {
    errors.title = "Task title cannot exceed 120 characters.";
  }

  if (formData.description.trim().length > 2000) {
    errors.description = "Description cannot exceed 2000 characters.";
  }

  if (!formData.category.trim()) {
    errors.category = "Choose a category.";
  } else if (formData.category.trim().length > 40) {
    errors.category = "Category cannot exceed 40 characters.";
  }

  if (formData.tags && parseTaskTags(formData.tags).length > 8) {
    errors.tags = "Use up to 8 tags.";
  }

  if (formData.dueDate && Number.isNaN(new Date(formData.dueDate).getTime())) {
    errors.dueDate = "Choose a valid due date.";
  }

  const attachmentError = validateAttachmentFiles(
    formData.attachments,
    formData.existingAttachments?.length || 0,
  );

  if (attachmentError) {
    errors.attachments = attachmentError;
  }

  return errors;
};

const groupTasksByStatus = (tasks = []) =>
  taskStatuses.reduce(
    (groups, statusOption) => ({
      ...groups,
      [statusOption.value]: tasks.filter((task) => task.status === statusOption.value),
    }),
    {},
  );

const getTaskStatusLabel = (status) =>
  taskStatuses.find((item) => item.value === status)?.label || "Unknown";

const getTaskPriorityLabel = (priority) =>
  taskPriorities.find((item) => item.value === priority)?.label || "Normal";

const isTaskCompleted = (task) => task.status === "completed";

const isTaskOverdue = (task) =>
  Boolean(task?.dueDate) &&
  !isTaskCompleted(task) &&
  new Date(task.dueDate).getTime() < Date.now();

const isTaskDueSoon = (task) =>
  Boolean(task?.dueDate) &&
  !isTaskCompleted(task) &&
  new Date(task.dueDate).getTime() >= Date.now() &&
  new Date(task.dueDate).getTime() <= Date.now() + 3 * 24 * 60 * 60 * 1000;

const getNextTaskStatus = (status) => {
  if (status === "pending") {
    return "in-progress";
  }

  if (status === "in-progress") {
    return "completed";
  }

  return "completed";
};

const getStatusActionLabel = (status) => {
  if (status === "pending") {
    return "Start task";
  }

  if (status === "in-progress") {
    return "Mark complete";
  }

  return "Completed";
};

const toDateTimeLocalValue = (value) => {
  if (!value) {
    return "";
  }

  const date = new Date(value);
  const offset = date.getTimezoneOffset() * 60 * 1000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
};

export {
  buildTaskPayload,
  createTaskFormData,
  defaultTaskFilters,
  emptyTaskStats,
  getNextTaskStatus,
  getStatusActionLabel,
  getTaskPriorityLabel,
  getTaskStatusLabel,
  groupTasksByStatus,
  isTaskDueSoon,
  isTaskOverdue,
  mapTaskToFormData,
  normalizeTaskFilters,
  parseTaskTags,
  taskCategories,
  taskPriorities,
  taskSortOptions,
  taskStatuses,
  toDateTimeLocalValue,
  validateTaskForm,
};
