const Habit = require("../models/Habit");
const AppError = require("../utils/AppError");
const { sendSuccess } = require("../utils/apiResponse");
const asyncHandler = require("../utils/asyncHandler");
const serializeHabit = require("../utils/serializeHabit");

const escapeRegex = (value) => String(value || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const normalizeDate = (value = new Date()) => {
  const date = new Date(value);
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
};

const getWeekStart = (value) => {
  const date = normalizeDate(value);
  const day = date.getUTCDay();
  const mondayOffset = day === 0 ? -6 : 1 - day;
  date.setUTCDate(date.getUTCDate() + mondayOffset);
  return date;
};

const toTime = (value) => new Date(value).getTime();

const uniqueSortedDates = (dates) =>
  [...new Set((dates || []).map((date) => normalizeDate(date).toISOString()))]
    .map((value) => new Date(value))
    .sort((left, right) => toTime(right) - toTime(left));

const calculateDailyStreak = (dates) => {
  const normalizedDates = uniqueSortedDates(dates);

  if (!normalizedDates.length) {
    return 0;
  }

  const today = normalizeDate();
  const yesterday = new Date(today);
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);

  if (toTime(normalizedDates[0]) < toTime(yesterday)) {
    return 0;
  }

  let streak = 1;

  for (let index = 1; index < normalizedDates.length; index += 1) {
    const previousDate = normalizedDates[index - 1];
    const currentDate = normalizedDates[index];
    const expectedDate = new Date(previousDate);
    expectedDate.setUTCDate(expectedDate.getUTCDate() - 1);

    if (toTime(currentDate) === toTime(expectedDate)) {
      streak += 1;
    } else {
      break;
    }
  }

  return streak;
};

const calculateWeeklyStreak = (dates) => {
  const normalizedWeeks = [...new Set((dates || []).map((date) => getWeekStart(date).toISOString()))]
    .map((value) => new Date(value))
    .sort((left, right) => toTime(right) - toTime(left));

  if (!normalizedWeeks.length) {
    return 0;
  }

  const currentWeekStart = getWeekStart(new Date());
  const previousWeekStart = new Date(currentWeekStart);
  previousWeekStart.setUTCDate(previousWeekStart.getUTCDate() - 7);

  if (toTime(normalizedWeeks[0]) < toTime(previousWeekStart)) {
    return 0;
  }

  let streak = 1;

  for (let index = 1; index < normalizedWeeks.length; index += 1) {
    const previousWeek = normalizedWeeks[index - 1];
    const currentWeek = normalizedWeeks[index];
    const expectedWeek = new Date(previousWeek);
    expectedWeek.setUTCDate(expectedWeek.getUTCDate() - 7);

    if (toTime(currentWeek) === toTime(expectedWeek)) {
      streak += 1;
    } else {
      break;
    }
  }

  return streak;
};

const calculateStreak = (completedDates, frequency) =>
  frequency === "weekly"
    ? calculateWeeklyStreak(completedDates)
    : calculateDailyStreak(completedDates);

const formatHabitPayload = (payload, { allowPartial = false } = {}) => {
  const nextHabit = {};

  if (!allowPartial || Object.prototype.hasOwnProperty.call(payload, "habitName")) {
    nextHabit.habitName = String(payload.habitName || "").trim();
  }

  if (!allowPartial || Object.prototype.hasOwnProperty.call(payload, "frequency")) {
    nextHabit.frequency = String(payload.frequency || "daily").trim() || "daily";
  }

  return nextHabit;
};

const getHabitOrThrow = async (habitId, userId) => {
  const habit = await Habit.findOne({ _id: habitId, userId });

  if (!habit) {
    throw new AppError(404, "Habit not found", {
      code: "HABIT_NOT_FOUND",
    });
  }

  return habit;
};

const createHabit = asyncHandler(async (req, res) => {
  const habit = await Habit.create({
    ...formatHabitPayload(req.body),
    userId: req.user._id,
  });

  sendSuccess(res, {
    statusCode: 201,
    message: "Habit created successfully",
    data: {
      habit: serializeHabit(habit),
    },
  });
});

const getHabits = asyncHandler(async (req, res) => {
  const { frequency, search } = req.query;
  const filters = {
    userId: req.user._id,
  };

  if (frequency) {
    filters.frequency = String(frequency).trim();
  }

  if (search) {
    filters.habitName = new RegExp(escapeRegex(search), "i");
  }

  const habits = await Habit.find(filters).sort({ streak: -1, createdAt: -1 }).lean();
  const todayTime = toTime(normalizeDate());

  sendSuccess(res, {
    message: "Habits fetched successfully",
    data: {
      habits: habits.map((habit) => serializeHabit(habit)),
      summary: {
        activeStreaks: habits.filter((habit) => (habit.streak || 0) > 0).length,
        bestStreak: habits.reduce(
          (accumulator, habit) => Math.max(accumulator, habit.streak || 0),
          0,
        ),
        completedToday: habits.filter((habit) =>
          (habit.completedDates || []).some((date) => toTime(normalizeDate(date)) === todayTime),
        ).length,
        totalCheckIns: habits.reduce(
          (accumulator, habit) => accumulator + (habit.completedDates?.length || 0),
          0,
        ),
        totalHabits: habits.length,
      },
    },
  });
});

const updateHabit = asyncHandler(async (req, res) => {
  const habit = await getHabitOrThrow(req.params.id, req.user._id);
  const updates = formatHabitPayload(req.body, { allowPartial: true });

  Object.entries(updates).forEach(([key, value]) => {
    habit[key] = value;
  });

  habit.streak = calculateStreak(habit.completedDates, habit.frequency);
  await habit.save();

  sendSuccess(res, {
    message: "Habit updated successfully",
    data: {
      habit: serializeHabit(habit),
    },
  });
});

const deleteHabit = asyncHandler(async (req, res) => {
  const habit = await getHabitOrThrow(req.params.id, req.user._id);

  await habit.deleteOne();

  sendSuccess(res, {
    message: "Habit deleted successfully",
  });
});

const toggleHabitCompletion = asyncHandler(async (req, res) => {
  const habit = await getHabitOrThrow(req.params.id, req.user._id);
  const completionDate = normalizeDate(req.body?.date || new Date());
  const completionTime = toTime(completionDate);
  const existingDates = uniqueSortedDates(habit.completedDates);
  const hasCompletion = existingDates.some((date) => toTime(date) === completionTime);

  habit.completedDates = hasCompletion
    ? existingDates.filter((date) => toTime(date) !== completionTime)
    : uniqueSortedDates([...existingDates, completionDate]);
  habit.streak = calculateStreak(habit.completedDates, habit.frequency);

  await habit.save();

  sendSuccess(res, {
    message: hasCompletion
      ? "Habit completion removed for the selected day"
      : "Habit marked successfully",
    data: {
      habit: serializeHabit(habit),
    },
  });
});

module.exports = {
  createHabit,
  deleteHabit,
  getHabits,
  toggleHabitCompletion,
  updateHabit,
};
