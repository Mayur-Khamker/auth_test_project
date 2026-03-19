import { useEffect, useState } from "react";
import Alert from "../components/Alert";
import ConfirmDialog from "../components/ConfirmDialog";
import DashboardCard from "../components/DashboardCard";
import EmptyState from "../components/EmptyState";
import useAuth from "../hooks/useAuth";
import {
  createHabit,
  deleteHabit,
  getHabits,
  toggleHabit,
  updateHabit,
} from "../services/habitService";
import { mapApiFieldErrors } from "../utils/forms";
import { formatDate } from "../utils/formatters";
import {
  buildHabitPayload,
  habitFrequencies,
  habitFormData,
  mapHabitToFormData,
  validateHabitForm,
} from "../utils/productivityUtils";

function Habits() {
  const { setNotice } = useAuth();
  const [habits, setHabits] = useState([]);
  console.log(habits);
  const [summary, setSummary] = useState({
    activeStreaks: 0,
    bestStreak: 0,
    completedToday: 0,
    totalCheckIns: 0,
    totalHabits: 0,
  });
  const [filters, setFilters] = useState({
    frequency: "",
    search: "",
  });
  const [formData, setFormData] = useState(habitFormData);
  const [editingHabit, setEditingHabit] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isMutating, setIsMutating] = useState(false);
  const [pendingDeleteHabit, setPendingDeleteHabit] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const loadHabits = async () => {
      try {
        setIsLoading(true);
        setError("");
        const response = await getHabits(filters);

        if (!isMounted) {
          return;
        }

        setHabits(response.data.habits || []);
        setSummary(
          response.data.summary || {
            activeStreaks: 0,
            bestStreak: 0,
            completedToday: 0,
            totalCheckIns: 0,
            totalHabits: 0,
          },
        );
      } catch (apiError) {
        if (isMounted) {
          setError(apiError.message);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadHabits();

    return () => {
      isMounted = false;
    };
  }, [filters]);

  const refreshHabits = () => {
    setFilters((current) => ({ ...current }));
  };

  const resetEditor = () => {
    setEditingHabit(null);
    setFormData(habitFormData());
    setFieldErrors({});
    setFormError("");
  };

  const handleFilterChange = (event) => {
    const { name, value } = event.target;
    setFilters((current) => ({ ...current, [name]: value }));
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => ({ ...current, [name]: "" }));
    setFormError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validateHabitForm(formData);

    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }

    setIsMutating(true);

    try {
      if (editingHabit) {
        await updateHabit(editingHabit.id, buildHabitPayload(formData));
        setNotice({ type: "success", message: "Habit updated successfully." });
      } else {
        await createHabit(buildHabitPayload(formData));
        setNotice({ type: "success", message: "Habit created successfully." });
      }

      resetEditor();
      refreshHabits();
    } catch (apiError) {
      setFieldErrors(mapApiFieldErrors(apiError.details));
      setFormError(apiError.message);
    } finally {
      setIsMutating(false);
    }
  };

  const handleDeleteHabit = async () => {
    if (!pendingDeleteHabit) {
      return;
    }

    setIsMutating(true);

    try {
      await deleteHabit(pendingDeleteHabit.id);
      setNotice({ type: "success", message: "Habit deleted successfully." });
      setPendingDeleteHabit(null);
      refreshHabits();

      if (editingHabit?.id === pendingDeleteHabit.id) {
        resetEditor();
      }
    } catch (apiError) {
      setNotice({ type: "error", message: apiError.message });
    } finally {
      setIsMutating(false);
    }
  };

  const handleToggleHabit = async (habit) => {
    setIsMutating(true);

    try {
      await toggleHabit(habit.id);
      setNotice({
        type: "success",
        message: habit.completedToday
          ? "Habit completion removed for today."
          : "Habit marked for today.",
      });
      refreshHabits();
    } catch (apiError) {
      setNotice({ type: "error", message: apiError.message });
    } finally {
      setIsMutating(false);
    }
  };

  return (
    <div className="dashboard-page">
      <section className="hero-banner task-hero">
        <div className="hero-banner-copy">
          <span className="eyebrow">Habits</span>
          <h2>Build consistent behavior one check-in at a time.</h2>
          <p>
            Track routines, protect your streaks, and keep momentum visible so habits
            stay connected to your everyday workflow.
          </p>
        </div>
      </section>

      <section className="task-summary-grid">
        <article className="card summary-card">
          <span className="card-tag">Total habits</span>
          <strong>{summary.totalHabits}</strong>
        </article>
        <article className="card summary-card">
          <span className="card-tag">Completed today</span>
          <strong>{summary.completedToday}</strong>
        </article>
        <article className="card summary-card">
          <span className="card-tag">Best streak</span>
          <strong>{summary.bestStreak}</strong>
        </article>
        <article className="card summary-card">
          <span className="card-tag">Check-ins</span>
          <strong>{summary.totalCheckIns}</strong>
        </article>
      </section>

      {error ? <Alert message={error} title="Unable to load habits" variant="error" /> : null}

      <section className="task-workspace">
        <DashboardCard
          eyebrow={editingHabit ? "Editing" : "Routine"}
          title={editingHabit ? "Update habit" : "Create a habit"}
        >
          <form className="form" onSubmit={handleSubmit}>
            <label className={`field ${fieldErrors.habitName ? "has-error" : ""}`}>
              <span>Habit name</span>
              <input
                name="habitName"
                onChange={handleFormChange}
                placeholder="Morning walk"
                value={formData.habitName}
              />
              {fieldErrors.habitName ? (
                <small className="field-error">{fieldErrors.habitName}</small>
              ) : null}
            </label>

            <label className={`field ${fieldErrors.frequency ? "has-error" : ""}`}>
              <span>Frequency</span>
              <select
                className="select-field"
                name="frequency"
                onChange={handleFormChange}
                value={formData.frequency}
              >
                {habitFrequencies.map((frequency) => (
                  <option key={frequency.value} value={frequency.value}>
                    {frequency.label}
                  </option>
                ))}
              </select>
              {fieldErrors.frequency ? (
                <small className="field-error">{fieldErrors.frequency}</small>
              ) : null}
            </label>

            {formError ? <Alert message={formError} title="Unable to save habit" variant="error" /> : null}

            <div className="inline-actions">
              <button className="button" type="submit" disabled={isMutating}>
                {isMutating ? "Saving..." : editingHabit ? "Update habit" : "Create habit"}
              </button>
              {editingHabit ? (
                <button className="button ghost" type="button" onClick={resetEditor} disabled={isMutating}>
                  Cancel editing
                </button>
              ) : null}
            </div>
          </form>
        </DashboardCard>

        <DashboardCard eyebrow="Tracker" title="Mark and review your habits">
          <form className="task-filter-form" onSubmit={(event) => event.preventDefault()}>
            <div className="task-filter-grid">
              <label className="field task-search-field">
                <span>Search</span>
                <input
                  name="search"
                  onChange={handleFilterChange}
                  placeholder="Search habit names"
                  value={filters.search}
                />
              </label>
              <label className="field">
                <span>Frequency</span>
                <select
                  className="select-field"
                  name="frequency"
                  onChange={handleFilterChange}
                  value={filters.frequency}
                >
                  <option value="">All frequencies</option>
                  {habitFrequencies.map((frequency) => (
                    <option key={frequency.value} value={frequency.value}>
                      {frequency.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </form>

          {isLoading ? <p className="message info">Loading habits...</p> : null}

          {habits.length ? (
            <div className="habit-list">
              {habits.map((habit) => (
                <article className="card habit-card" key={habit.id}>
                  <div className="habit-head">
                    <div>
                      <h3>{habit.habitName}</h3>
                      <div className="task-meta">
                        <span className="task-chip">{habit.frequency}</span>
                        <span className="task-chip habit-streak-chip">
                          {habit.streak} {habit.frequency === "weekly" ? "week" : "day"} streak
                        </span>
                      </div>
                    </div>
                    <button
                      className={`button ${habit.completedToday ? "ghost" : ""}`}
                      type="button"
                      onClick={() => handleToggleHabit(habit)}
                      disabled={isMutating}
                    >
                      {habit.completedToday ? "Completed today" : "Mark today"}
                    </button>
                  </div>
                  {habit.completedDates?.length ? (
                    <p className="muted">
                      Recent check-ins:{" "}
                      {habit.completedDates
                        .slice(-3)
                        .map((date) => formatDate(date))
                        .join(", ")}
                    </p>
                  ) : (
                    <p className="muted">No completions yet. Start your streak today.</p>
                  )}
                  <div className="task-actions">
                    <button
                      className="button ghost"
                      type="button"
                      onClick={() => {
                        setEditingHabit(habit);
                        setFormData(mapHabitToFormData(habit));
                        setFieldErrors({});
                        setFormError("");
                      }}
                    >
                      Edit
                    </button>
                    <button
                      className="button ghost danger-outline"
                      type="button"
                      onClick={() => setPendingDeleteHabit(habit)}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState
              description="Create a habit and start tracking check-ins right from the dashboard."
              title="No habits found"
            />
          )}
        </DashboardCard>
      </section>

      {pendingDeleteHabit ? (
        <ConfirmDialog
          confirmLabel="Delete habit"
          description={`Delete "${pendingDeleteHabit.habitName}" and its streak history?`}
          isLoading={isMutating}
          onCancel={() => setPendingDeleteHabit(null)}
          onConfirm={handleDeleteHabit}
          title="Delete habit"
          variant="danger"
        />
      ) : null}
    </div>
  );
}

export default Habits;
