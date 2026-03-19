const Goal = require("../models/Goal");
const Habit = require("../models/Habit");
const Notification = require("../models/Notification");
const Task = require("../models/Task");

const notificationTypes = ["task-deadline", "habit-missed", "goal-deadline"];
const taskDeadlineWindowMs = 3 * 24 * 60 * 60 * 1000;
const goalDeadlineWindowMs = 7 * 24 * 60 * 60 * 1000;

const normalizeDay = (value = new Date()) => {
  const date = new Date(value);
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
};

const getWeekStart = (value = new Date()) => {
  const date = normalizeDay(value);
  const day = date.getUTCDay();
  const mondayOffset = day === 0 ? -6 : 1 - day;
  date.setUTCDate(date.getUTCDate() + mondayOffset);
  return date;
};

const toDateKey = (value) => normalizeDay(value).toISOString().slice(0, 10);
const toWeekKey = (value) => getWeekStart(value).toISOString().slice(0, 10);
const toTime = (value) => new Date(value).getTime();

const hasCompletionOnDate = (completedDates = [], targetDate) =>
  completedDates.some((date) => toTime(normalizeDay(date)) === toTime(normalizeDay(targetDate)));

const hasCompletionInWeek = (completedDates = [], weekStart) => {
  const weekStartTime = toTime(weekStart);
  const weekEnd = new Date(weekStart);
  weekEnd.setUTCDate(weekEnd.getUTCDate() + 7);
  const weekEndTime = toTime(weekEnd);

  return completedDates.some((date) => {
    const completionTime = toTime(normalizeDay(date));
    return completionTime >= weekStartTime && completionTime < weekEndTime;
  });
};

const buildTaskNotifications = (tasks, now) =>
  tasks
    .filter(
      (task) =>
        task.dueDate &&
        task.status !== "completed" &&
        new Date(task.dueDate).getTime() >= now.getTime() &&
        new Date(task.dueDate).getTime() <= now.getTime() + taskDeadlineWindowMs,
    )
    .map((task) => ({
      type: "task-deadline",
      title: "Upcoming task deadline",
      message: `"${task.title}" is due soon. Review it before the deadline slips.`,
      resourceType: "task",
      resourceId: task._id,
      notificationKey: `task-deadline:${task._id}:${toDateKey(task.dueDate)}`,
      eventDate: task.dueDate,
    }));

const buildHabitNotifications = (habits, now) => {
  const today = normalizeDay(now);
  const currentWeekStart = getWeekStart(now);

  return habits
    .filter((habit) => {
      if (habit.frequency === "weekly") {
        return (
          new Date(habit.createdAt).getTime() < toTime(currentWeekStart) &&
          !hasCompletionInWeek(habit.completedDates, currentWeekStart)
        );
      }

      return (
        new Date(habit.createdAt).getTime() < toTime(today) &&
        !hasCompletionOnDate(habit.completedDates, today)
      );
    })
    .map((habit) => {
      const periodKey = habit.frequency === "weekly" ? toWeekKey(now) : toDateKey(now);

      return {
        type: "habit-missed",
        title: habit.frequency === "weekly" ? "Weekly habit missing" : "Daily habit missing",
        message:
          habit.frequency === "weekly"
            ? `You have not checked in "${habit.habitName}" this week.`
            : `You have not checked in "${habit.habitName}" today.`,
        resourceType: "habit",
        resourceId: habit._id,
        notificationKey: `habit-missed:${habit._id}:${periodKey}`,
        eventDate: habit.frequency === "weekly" ? currentWeekStart : today,
      };
    });
};

const buildGoalNotifications = (goals, now) =>
  goals
    .filter(
      (goal) =>
        goal.deadline &&
        Number(goal.currentProgress || 0) < Number(goal.targetValue || 0) &&
        new Date(goal.deadline).getTime() >= now.getTime() &&
        new Date(goal.deadline).getTime() <= now.getTime() + goalDeadlineWindowMs,
    )
    .map((goal) => ({
      type: "goal-deadline",
      title: "Goal deadline approaching",
      message: `"${goal.title}" is approaching its deadline. Check your progress soon.`,
      resourceType: "goal",
      resourceId: goal._id,
      notificationKey: `goal-deadline:${goal._id}:${toDateKey(goal.deadline)}`,
      eventDate: goal.deadline,
    }));

const syncNotificationsForUser = async (userId) => {
  const now = new Date();

  const [tasks, habits, goals, existingNotifications] = await Promise.all([
    Task.find({
      userId,
      dueDate: {
        $gte: now,
        $lte: new Date(now.getTime() + taskDeadlineWindowMs),
      },
      status: {
        $ne: "completed",
      },
    }).lean(),
    Habit.find({ userId }).lean(),
    Goal.find({
      userId,
      deadline: {
        $gte: now,
        $lte: new Date(now.getTime() + goalDeadlineWindowMs),
      },
    }).lean(),
    Notification.find({
      userId,
      type: {
        $in: notificationTypes,
      },
    }).lean(),
  ]);

  const nextNotifications = [
    ...buildTaskNotifications(tasks, now),
    ...buildHabitNotifications(habits, now),
    ...buildGoalNotifications(goals, now),
  ];

  const existingByKey = new Map(
    existingNotifications.map((notification) => [notification.notificationKey, notification]),
  );
  const nextKeys = new Set(nextNotifications.map((notification) => notification.notificationKey));
  const operations = [];

  nextNotifications.forEach((notification) => {
    const existingNotification = existingByKey.get(notification.notificationKey);

    if (!existingNotification) {
      operations.push({
        insertOne: {
          document: {
            ...notification,
            userId,
          },
        },
      });
      return;
    }

    if (
      existingNotification.title !== notification.title ||
      existingNotification.message !== notification.message ||
      existingNotification.eventDate?.toISOString?.() !== notification.eventDate?.toISOString?.()
    ) {
      operations.push({
        updateOne: {
          filter: { _id: existingNotification._id },
          update: {
            $set: {
              eventDate: notification.eventDate,
              message: notification.message,
              title: notification.title,
            },
          },
        },
      });
    }
  });

  const staleNotificationIds = existingNotifications
    .filter((notification) => !nextKeys.has(notification.notificationKey))
    .map((notification) => notification._id);

  if (staleNotificationIds.length > 0) {
    operations.push({
      deleteMany: {
        filter: {
          _id: { $in: staleNotificationIds },
        },
      },
    });
  }

  if (operations.length > 0) {
    await Notification.bulkWrite(operations);
  }

  return Notification.find({ userId }).sort({ isRead: 1, eventDate: 1, createdAt: -1 }).lean();
};

module.exports = {
  syncNotificationsForUser,
};
