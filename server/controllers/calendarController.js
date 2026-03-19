const CalendarEvent = require("../models/CalendarEvent");
const Goal = require("../models/Goal");
const Habit = require("../models/Habit");
const Task = require("../models/Task");
const AppError = require("../utils/AppError");
const { sendSuccess } = require("../utils/apiResponse");
const asyncHandler = require("../utils/asyncHandler");
const serializeCalendarEvent = require("../utils/serializeCalendarEvent");

const formatCalendarEventPayload = (payload, { allowPartial = false } = {}) => {
  const nextEvent = {};

  if (!allowPartial || Object.prototype.hasOwnProperty.call(payload, "title")) {
    nextEvent.title = String(payload.title || "").trim();
  }

  if (!allowPartial || Object.prototype.hasOwnProperty.call(payload, "description")) {
    nextEvent.description = String(payload.description || "").trim();
  }

  if (!allowPartial || Object.prototype.hasOwnProperty.call(payload, "date")) {
    nextEvent.date = new Date(payload.date);
  }

  if (!allowPartial || Object.prototype.hasOwnProperty.call(payload, "endDate")) {
    nextEvent.endDate = payload.endDate ? new Date(payload.endDate) : null;
  }

  return nextEvent;
};

const getCalendarEventOrThrow = async (eventId, userId) => {
  const event = await CalendarEvent.findOne({ _id: eventId, userId });

  if (!event) {
    throw new AppError(404, "Calendar event not found", {
      code: "CALENDAR_EVENT_NOT_FOUND",
    });
  }

  return event;
};

const getMonthRange = (monthKey) => {
  if (!monthKey) {
    const today = new Date();
    const start = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1));
    const end = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + 1, 1));
    return { end, monthKey: start.toISOString().slice(0, 7), start };
  }

  const [year, month] = monthKey.split("-").map(Number);
  const start = new Date(Date.UTC(year, month - 1, 1));
  const end = new Date(Date.UTC(year, month, 1));

  return { end, monthKey, start };
};

const normalizeDateKey = (value) => new Date(value).toISOString().slice(0, 10);

const addEntryToMap = (map, dateKey, entry) => {
  if (!map[dateKey]) {
    map[dateKey] = [];
  }

  map[dateKey].push(entry);
};

const getCalendarData = asyncHandler(async (req, res) => {
  const { end, monthKey, start } = getMonthRange(String(req.query?.month || "").trim());
  const [tasks, habits, events, goals] = await Promise.all([
    Task.find({
      userId: req.user._id,
      dueDate: {
        $gte: start,
        $lt: end,
      },
    })
      .sort({ dueDate: 1 })
      .lean(),
    Habit.find({
      userId: req.user._id,
      completedDates: {
        $elemMatch: {
          $gte: start,
          $lt: end,
        },
      },
    }).lean(),
    CalendarEvent.find({
      userId: req.user._id,
      $or: [
        {
          date: {
            $gte: start,
            $lt: end,
          },
        },
        {
          date: {
            $lt: end,
          },
          endDate: {
            $gte: start,
          },
        },
      ],
    })
      .sort({ date: 1 })
      .lean(),
    Goal.find({
      userId: req.user._id,
      deadline: {
        $gte: start,
        $lt: end,
      },
    })
      .sort({ deadline: 1 })
      .lean(),
  ]);

  const entriesByDate = {};
  const days = [];

  for (let cursor = new Date(start); cursor < end; cursor.setUTCDate(cursor.getUTCDate() + 1)) {
    days.push(new Date(cursor).toISOString().slice(0, 10));
  }

  tasks.forEach((task) => {
    addEntryToMap(entriesByDate, normalizeDateKey(task.dueDate), {
      id: String(task._id),
      priority: task.priority,
      status: task.status,
      title: task.title,
      type: "task",
    });
  });

  habits.forEach((habit) => {
    (habit.completedDates || []).forEach((completedDate) => {
      if (completedDate >= start && completedDate < end) {
        addEntryToMap(entriesByDate, normalizeDateKey(completedDate), {
          frequency: habit.frequency,
          id: `${habit._id}-${normalizeDateKey(completedDate)}`,
          streak: habit.streak || 0,
          title: habit.habitName,
          type: "habit",
        });
      }
    });
  });

  events.forEach((event) => {
    const currentDate = new Date(
      Date.UTC(
        event.date.getUTCFullYear(),
        event.date.getUTCMonth(),
        event.date.getUTCDate(),
      ),
    );
    const rangeEnd = event.endDate
      ? new Date(
          Date.UTC(
            event.endDate.getUTCFullYear(),
            event.endDate.getUTCMonth(),
            event.endDate.getUTCDate(),
          ),
        )
      : new Date(currentDate);

    for (
      let cursor = new Date(currentDate);
      cursor <= rangeEnd;
      cursor.setUTCDate(cursor.getUTCDate() + 1)
    ) {
      if (cursor >= start && cursor < end) {
        addEntryToMap(entriesByDate, normalizeDateKey(cursor), {
          hasRange: Boolean(event.endDate),
          id: String(event._id),
          title: event.title,
          type: "event",
        });
      }
    }
  });

  goals.forEach((goal) => {
    addEntryToMap(entriesByDate, normalizeDateKey(goal.deadline), {
      id: String(goal._id),
      progressPercentage: goal.targetValue
        ? Math.min(100, Math.round((goal.currentProgress / goal.targetValue) * 100))
        : 0,
      title: goal.title,
      type: "goal",
    });
  });

  sendSuccess(res, {
    message: "Calendar data fetched successfully",
    data: {
      calendar: {
        days: days.map((date) => ({
          date,
          items: (entriesByDate[date] || []).sort((left, right) =>
            left.title.localeCompare(right.title),
          ),
        })),
        endDate: end.toISOString(),
        month: monthKey,
        startDate: start.toISOString(),
      },
      events: events.map((event) => serializeCalendarEvent(event)),
      summary: {
        eventCount: events.length,
        goalDeadlineCount: goals.length,
        habitCheckIns: habits.reduce(
          (accumulator, habit) =>
            accumulator +
            (habit.completedDates || []).filter((date) => date >= start && date < end).length,
          0,
        ),
        taskCount: tasks.length,
      },
    },
  });
});

const createCalendarEvent = asyncHandler(async (req, res) => {
  const event = await CalendarEvent.create({
    ...formatCalendarEventPayload(req.body),
    userId: req.user._id,
  });

  sendSuccess(res, {
    statusCode: 201,
    message: "Calendar event created successfully",
    data: {
      event: serializeCalendarEvent(event),
    },
  });
});

const updateCalendarEvent = asyncHandler(async (req, res) => {
  const event = await getCalendarEventOrThrow(req.params.id, req.user._id);
  const updates = formatCalendarEventPayload(req.body, { allowPartial: true });

  Object.entries(updates).forEach(([key, value]) => {
    event[key] = value;
  });

  await event.save();

  sendSuccess(res, {
    message: "Calendar event updated successfully",
    data: {
      event: serializeCalendarEvent(event),
    },
  });
});

const deleteCalendarEvent = asyncHandler(async (req, res) => {
  const event = await getCalendarEventOrThrow(req.params.id, req.user._id);

  await event.deleteOne();

  sendSuccess(res, {
    message: "Calendar event deleted successfully",
  });
});

module.exports = {
  createCalendarEvent,
  deleteCalendarEvent,
  getCalendarData,
  updateCalendarEvent,
};
