import { toDateInputValue, toDateTimeLocalValue } from "./formatters";
import { validateAttachmentFiles } from "./attachments";

const expenseCategories = [
  "Food",
  "Transport",
  "Health",
  "Education",
  "Bills",
  "Shopping",
  "Leisure",
  "Work",
  "Other",
];

const habitFrequencies = [
  { label: "Daily", value: "daily" },
  { label: "Weekly", value: "weekly" },
];

const noteFormData = () => ({
  attachments: [],
  content: "",
  existingAttachments: [],
  tags: "",
  title: "",
});

const expenseFormData = () => ({
  amount: "",
  category: "Food",
  date: toDateInputValue(new Date()),
  description: "",
});

const habitFormData = () => ({
  frequency: "daily",
  habitName: "",
});

const goalFormData = () => ({
  currentProgress: "0",
  deadline: "",
  description: "",
  targetValue: "100",
  title: "",
});

const calendarEventFormData = () => ({
  date: "",
  description: "",
  endDate: "",
  title: "",
});

const parseTags = (value) =>
  [...new Set(
    String(value || "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
  )];

const buildNotePayload = (formData) => ({
  attachments: Array.isArray(formData.attachments) ? formData.attachments : [],
  content: formData.content.trim(),
  tags: parseTags(formData.tags),
  title: formData.title.trim(),
});

const buildExpensePayload = (formData) => ({
  amount: Number(formData.amount),
  category: formData.category.trim(),
  date: formData.date,
  description: formData.description.trim(),
});

const buildHabitPayload = (formData) => ({
  frequency: formData.frequency,
  habitName: formData.habitName.trim(),
});

const buildGoalPayload = (formData) => ({
  currentProgress: Number(formData.currentProgress),
  deadline: formData.deadline,
  description: formData.description.trim(),
  targetValue: Number(formData.targetValue),
  title: formData.title.trim(),
});

const buildCalendarEventPayload = (formData) => ({
  date: formData.date,
  description: formData.description.trim(),
  endDate: formData.endDate || null,
  title: formData.title.trim(),
});

const mapNoteToFormData = (note) => ({
  attachments: [],
  content: note.content || "",
  existingAttachments: Array.isArray(note.attachments) ? note.attachments : [],
  tags: Array.isArray(note.tags) ? note.tags.join(", ") : "",
  title: note.title || "",
});

const mapExpenseToFormData = (expense) => ({
  amount: expense.amount ? String(expense.amount) : "",
  category: expense.category || "Food",
  date: expense.date ? toDateInputValue(expense.date) : "",
  description: expense.description || "",
});

const mapHabitToFormData = (habit) => ({
  frequency: habit.frequency || "daily",
  habitName: habit.habitName || "",
});

const mapGoalToFormData = (goal) => ({
  currentProgress: goal.currentProgress !== undefined ? String(goal.currentProgress) : "0",
  deadline: goal.deadline ? toDateInputValue(goal.deadline) : "",
  description: goal.description || "",
  targetValue: goal.targetValue !== undefined ? String(goal.targetValue) : "100",
  title: goal.title || "",
});

const mapCalendarEventToFormData = (event) => ({
  date: event.date ? toDateTimeLocalValue(event.date) : "",
  description: event.description || "",
  endDate: event.endDate ? toDateTimeLocalValue(event.endDate) : "",
  title: event.title || "",
});

const validateNoteForm = (formData) => {
  const errors = {};

  if (!formData.title.trim()) {
    errors.title = "Note title is required.";
  } else if (formData.title.trim().length < 2) {
    errors.title = "Note title must be at least 2 characters.";
  }

  if (formData.content.trim().length > 5000) {
    errors.content = "Note content cannot exceed 5000 characters.";
  }

  if (parseTags(formData.tags).length > 8) {
    errors.tags = "Use up to 8 tags.";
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

const validateExpenseForm = (formData) => {
  const errors = {};
  const amount = Number(formData.amount);

  if (!formData.amount) {
    errors.amount = "Amount is required.";
  } else if (Number.isNaN(amount) || amount <= 0) {
    errors.amount = "Amount must be greater than zero.";
  }

  if (!formData.category.trim()) {
    errors.category = "Category is required.";
  }

  if (!formData.date) {
    errors.date = "Date is required.";
  }

  if (formData.description.trim().length > 240) {
    errors.description = "Description cannot exceed 240 characters.";
  }

  return errors;
};

const validateHabitForm = (formData) => {
  const errors = {};

  if (!formData.habitName.trim()) {
    errors.habitName = "Habit name is required.";
  } else if (formData.habitName.trim().length < 2) {
    errors.habitName = "Habit name must be at least 2 characters.";
  }

  if (!["daily", "weekly"].includes(formData.frequency)) {
    errors.frequency = "Choose a valid frequency.";
  }

  return errors;
};

const validateGoalForm = (formData) => {
  const errors = {};
  const currentProgress = Number(formData.currentProgress);
  const targetValue = Number(formData.targetValue);

  if (!formData.title.trim()) {
    errors.title = "Goal title is required.";
  } else if (formData.title.trim().length < 2) {
    errors.title = "Goal title must be at least 2 characters.";
  }

  if (Number.isNaN(targetValue) || targetValue <= 0) {
    errors.targetValue = "Target value must be greater than zero.";
  }

  if (Number.isNaN(currentProgress) || currentProgress < 0) {
    errors.currentProgress = "Current progress must be zero or more.";
  }

  if (!formData.deadline) {
    errors.deadline = "Deadline is required.";
  }

  return errors;
};

const validateCalendarEventForm = (formData) => {
  const errors = {};

  if (!formData.title.trim()) {
    errors.title = "Event title is required.";
  } else if (formData.title.trim().length < 2) {
    errors.title = "Event title must be at least 2 characters.";
  }

  if (!formData.date) {
    errors.date = "Event date is required.";
  }

  if (
    formData.endDate &&
    formData.date &&
    new Date(formData.endDate).getTime() < new Date(formData.date).getTime()
  ) {
    errors.endDate = "End date cannot be before the start date.";
  }

  return errors;
};

const getGoalState = (goal) => {
  if (goal.isCompleted || goal.progressPercentage >= 100) {
    return "completed";
  }

  if (goal.deadline && new Date(goal.deadline).getTime() < Date.now()) {
    return "overdue";
  }

  if (goal.deadline && new Date(goal.deadline).getTime() <= Date.now() + 7 * 24 * 60 * 60 * 1000) {
    return "due-soon";
  }

  return "active";
};

const getMonthKey = (value = new Date()) => {
  const date = new Date(value);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
};

const shiftMonthKey = (monthKey, offset) => {
  const [year, month] = monthKey.split("-").map(Number);
  const date = new Date(year, month - 1 + offset, 1);
  return getMonthKey(date);
};

const buildCalendarGrid = (days, monthKey) => {
  const [year, month] = monthKey.split("-").map(Number);
  const firstDay = new Date(Date.UTC(year, month - 1, 1));
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const leadingCells = firstDay.getUTCDay();
  const dayMap = Object.fromEntries((days || []).map((day) => [day.date, day]));
  const grid = [];

  for (let index = 0; index < leadingCells; index += 1) {
    grid.push(null);
  }

  for (let dayNumber = 1; dayNumber <= daysInMonth; dayNumber += 1) {
    const dateKey = `${monthKey}-${String(dayNumber).padStart(2, "0")}`;
    grid.push(dayMap[dateKey] || { date: dateKey, items: [] });
  }

  while (grid.length % 7 !== 0) {
    grid.push(null);
  }

  return grid;
};

export {
  buildCalendarEventPayload,
  buildCalendarGrid,
  buildExpensePayload,
  buildGoalPayload,
  buildHabitPayload,
  buildNotePayload,
  calendarEventFormData,
  expenseCategories,
  expenseFormData,
  getGoalState,
  getMonthKey,
  goalFormData,
  habitFrequencies,
  habitFormData,
  mapCalendarEventToFormData,
  mapExpenseToFormData,
  mapGoalToFormData,
  mapHabitToFormData,
  mapNoteToFormData,
  noteFormData,
  parseTags,
  shiftMonthKey,
  validateCalendarEventForm,
  validateExpenseForm,
  validateGoalForm,
  validateHabitForm,
  validateNoteForm,
};
