const normalizeDateKey = (value) => {
  const date = new Date(value);
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(
    date.getUTCDate(),
  ).padStart(2, "0")}`;
};

const serializeHabit = (habit) => {
  const todayKey = normalizeDateKey(new Date());
  const completedDates = Array.isArray(habit.completedDates) ? habit.completedDates : [];

  return {
    id: String(habit._id || habit.id),
    habitName: habit.habitName,
    frequency: habit.frequency,
    streak: habit.streak || 0,
    completedDates,
    completedToday: completedDates.some((date) => normalizeDateKey(date) === todayKey),
    createdAt: habit.createdAt,
    updatedAt: habit.updatedAt,
  };
};

module.exports = serializeHabit;
