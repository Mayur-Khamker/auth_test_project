const serializeGoal = (goal) => {
  const targetValue = Number(goal.targetValue || 0);
  const currentProgress = Number(goal.currentProgress || 0);
  const progressPercentage = targetValue
    ? Math.min(100, Math.round((currentProgress / targetValue) * 100))
    : 0;

  return {
    id: String(goal._id || goal.id),
    title: goal.title,
    description: goal.description || "",
    targetValue,
    currentProgress,
    progressPercentage,
    deadline: goal.deadline,
    isCompleted: currentProgress >= targetValue,
    createdAt: goal.createdAt,
    updatedAt: goal.updatedAt,
  };
};

module.exports = serializeGoal;
