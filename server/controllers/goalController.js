const Goal = require("../models/Goal");
const AppError = require("../utils/AppError");
const { sendSuccess } = require("../utils/apiResponse");
const asyncHandler = require("../utils/asyncHandler");
const serializeGoal = require("../utils/serializeGoal");

const escapeRegex = (value) => String(value || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const formatGoalPayload = (payload, { allowPartial = false } = {}) => {
  const nextGoal = {};

  if (!allowPartial || Object.prototype.hasOwnProperty.call(payload, "title")) {
    nextGoal.title = String(payload.title || "").trim();
  }

  if (!allowPartial || Object.prototype.hasOwnProperty.call(payload, "description")) {
    nextGoal.description = String(payload.description || "").trim();
  }

  if (!allowPartial || Object.prototype.hasOwnProperty.call(payload, "targetValue")) {
    nextGoal.targetValue = Number(payload.targetValue);
  }

  if (!allowPartial || Object.prototype.hasOwnProperty.call(payload, "currentProgress")) {
    nextGoal.currentProgress = Number(payload.currentProgress || 0);
  }

  if (!allowPartial || Object.prototype.hasOwnProperty.call(payload, "deadline")) {
    nextGoal.deadline = new Date(payload.deadline);
  }

  return nextGoal;
};

const getGoalOrThrow = async (goalId, userId) => {
  const goal = await Goal.findOne({ _id: goalId, userId });

  if (!goal) {
    throw new AppError(404, "Goal not found", {
      code: "GOAL_NOT_FOUND",
    });
  }

  return goal;
};

const createGoal = asyncHandler(async (req, res) => {
  const goal = await Goal.create({
    ...formatGoalPayload(req.body),
    userId: req.user._id,
  });

  sendSuccess(res, {
    statusCode: 201,
    message: "Goal created successfully",
    data: {
      goal: serializeGoal(goal),
    },
  });
});

const getGoals = asyncHandler(async (req, res) => {
  const { search, status } = req.query;
  const filters = {
    userId: req.user._id,
  };

  if (search) {
    const searchPattern = new RegExp(escapeRegex(search), "i");
    filters.$or = [{ title: searchPattern }, { description: searchPattern }];
  }

  const goals = await Goal.find(filters).sort({ deadline: 1, createdAt: -1 }).lean();
  const serializedGoals = goals.map((goal) => serializeGoal(goal));
  const now = Date.now();
  const dueSoonThreshold = now + 7 * 24 * 60 * 60 * 1000;
  const filteredGoals = status
    ? serializedGoals.filter((goal) => {
        if (status === "completed") {
          return goal.isCompleted;
        }

        if (status === "overdue") {
          return !goal.isCompleted && new Date(goal.deadline).getTime() < now;
        }

        return !goal.isCompleted && new Date(goal.deadline).getTime() >= now;
      })
    : serializedGoals;

  sendSuccess(res, {
    message: "Goals fetched successfully",
    data: {
      goals: filteredGoals,
      summary: {
        averageProgress: serializedGoals.length
          ? Math.round(
              serializedGoals.reduce(
                (accumulator, goal) => accumulator + (goal.progressPercentage || 0),
                0,
              ) / serializedGoals.length,
            )
          : 0,
        completedGoals: serializedGoals.filter((goal) => goal.isCompleted).length,
        dueSoonGoals: serializedGoals.filter((goal) => {
          const deadlineTime = new Date(goal.deadline).getTime();
          return !goal.isCompleted && deadlineTime >= now && deadlineTime <= dueSoonThreshold;
        }).length,
        totalGoals: serializedGoals.length,
      },
    },
    meta: {
      count: filteredGoals.length,
      filters: {
        search: search || "",
        status: status || "",
      },
    },
  });
});

const updateGoal = asyncHandler(async (req, res) => {
  const goal = await getGoalOrThrow(req.params.id, req.user._id);
  const updates = formatGoalPayload(req.body, { allowPartial: true });

  Object.entries(updates).forEach(([key, value]) => {
    goal[key] = value;
  });

  await goal.save();

  sendSuccess(res, {
    message: "Goal updated successfully",
    data: {
      goal: serializeGoal(goal),
    },
  });
});

const deleteGoal = asyncHandler(async (req, res) => {
  const goal = await getGoalOrThrow(req.params.id, req.user._id);

  await goal.deleteOne();

  sendSuccess(res, {
    message: "Goal deleted successfully",
  });
});

module.exports = {
  createGoal,
  deleteGoal,
  getGoals,
  updateGoal,
};
