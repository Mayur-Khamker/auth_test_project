import { useEffect, useState } from "react";

import Alert from "../components/Alert";
import ConfirmDialog from "../components/ConfirmDialog";
import DashboardCard from "../components/DashboardCard";
import EmptyState from "../components/EmptyState";
import ProgressBar from "../components/ProgressBar";
import useAuth from "../hooks/useAuth";
import {
  createGoal,
  deleteGoal,
  getGoals,
  updateGoal,
} from "../services/goalService";
import { mapApiFieldErrors } from "../utils/forms";
import { formatDate } from "../utils/formatters";
import {
  buildGoalPayload,
  getGoalState,
  goalFormData,
  mapGoalToFormData,
  validateGoalForm,
} from "../utils/productivityUtils";

function Goals() {
  const { setNotice } = useAuth();
  const [goals, setGoals] = useState([]);
  const [summary, setSummary] = useState({
    averageProgress: 0,
    completedGoals: 0,
    dueSoonGoals: 0,
    totalGoals: 0,
  });
  const [filters, setFilters] = useState({
    search: "",
    status: "",
  });
  const [formData, setFormData] = useState(goalFormData);
  const [editingGoal, setEditingGoal] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isMutating, setIsMutating] = useState(false);
  const [pendingDeleteGoal, setPendingDeleteGoal] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const loadGoals = async () => {
      try {
        setIsLoading(true);
        setError("");
        const response = await getGoals(filters);

        if (!isMounted) {
          return;
        }

        setGoals(response.data.goals || []);
        setSummary(
          response.data.summary || {
            averageProgress: 0,
            completedGoals: 0,
            dueSoonGoals: 0,
            totalGoals: 0,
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

    loadGoals();

    return () => {
      isMounted = false;
    };
  }, [filters]);

  const refreshGoals = () => {
    setFilters((current) => ({ ...current }));
  };

  const resetEditor = () => {
    setEditingGoal(null);
    setFormData(goalFormData());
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
    const validationErrors = validateGoalForm(formData);

    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }

    setIsMutating(true);

    try {
      if (editingGoal) {
        await updateGoal(editingGoal.id, buildGoalPayload(formData));
        setNotice({ type: "success", message: "Goal updated successfully." });
      } else {
        await createGoal(buildGoalPayload(formData));
        setNotice({ type: "success", message: "Goal created successfully." });
      }

      resetEditor();
      refreshGoals();
    } catch (apiError) {
      setFieldErrors(mapApiFieldErrors(apiError.details));
      setFormError(apiError.message);
    } finally {
      setIsMutating(false);
    }
  };

  const handleDeleteGoal = async () => {
    if (!pendingDeleteGoal) {
      return;
    }

    setIsMutating(true);

    try {
      await deleteGoal(pendingDeleteGoal.id);
      setNotice({ type: "success", message: "Goal deleted successfully." });
      setPendingDeleteGoal(null);
      refreshGoals();

      if (editingGoal?.id === pendingDeleteGoal.id) {
        resetEditor();
      }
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
          <span className="eyebrow">Goals</span>
          <h2>Keep your long-term work visible every day.</h2>
          <p>
            Set meaningful targets, monitor progress against deadlines, and bring your
            larger ambitions into the same space as your daily execution.
          </p>
        </div>
      </section>

      <section className="task-summary-grid">
        <article className="card summary-card">
          <span className="card-tag">Total goals</span>
          <strong>{summary.totalGoals}</strong>
        </article>
        <article className="card summary-card">
          <span className="card-tag">Completed</span>
          <strong>{summary.completedGoals}</strong>
        </article>
        <article className="card summary-card">
          <span className="card-tag">Due soon</span>
          <strong>{summary.dueSoonGoals}</strong>
        </article>
        <article className="card summary-card">
          <span className="card-tag">Average progress</span>
          <strong>{summary.averageProgress}%</strong>
        </article>
      </section>

      {error ? <Alert message={error} title="Unable to load goals" variant="error" /> : null}

      <section className="task-workspace">
        <DashboardCard
          eyebrow={editingGoal ? "Editing" : "Target"}
          title={editingGoal ? "Update goal" : "Create a goal"}
        >
          <form className="form" onSubmit={handleSubmit}>
            <label className={`field ${fieldErrors.title ? "has-error" : ""}`}>
              <span>Title</span>
              <input
                name="title"
                onChange={handleFormChange}
                placeholder="Read 24 books this year"
                value={formData.title}
              />
              {fieldErrors.title ? <small className="field-error">{fieldErrors.title}</small> : null}
            </label>

            <label className={`field ${fieldErrors.description ? "has-error" : ""}`}>
              <span>Description</span>
              <textarea
                name="description"
                onChange={handleFormChange}
                placeholder="Define what success looks like and how you'll measure it."
                rows={5}
                value={formData.description}
              />
              {fieldErrors.description ? (
                <small className="field-error">{fieldErrors.description}</small>
              ) : null}
            </label>

            <div className="task-form-grid">
              <label className={`field ${fieldErrors.targetValue ? "has-error" : ""}`}>
                <span>Target value</span>
                <input
                  min="1"
                  name="targetValue"
                  onChange={handleFormChange}
                  type="number"
                  value={formData.targetValue}
                />
                {fieldErrors.targetValue ? (
                  <small className="field-error">{fieldErrors.targetValue}</small>
                ) : null}
              </label>

              <label className={`field ${fieldErrors.currentProgress ? "has-error" : ""}`}>
                <span>Current progress</span>
                <input
                  min="0"
                  name="currentProgress"
                  onChange={handleFormChange}
                  type="number"
                  value={formData.currentProgress}
                />
                {fieldErrors.currentProgress ? (
                  <small className="field-error">{fieldErrors.currentProgress}</small>
                ) : null}
              </label>
            </div>

            <label className={`field ${fieldErrors.deadline ? "has-error" : ""}`}>
              <span>Deadline</span>
              <input
                name="deadline"
                onChange={handleFormChange}
                type="date"
                value={formData.deadline}
              />
              {fieldErrors.deadline ? (
                <small className="field-error">{fieldErrors.deadline}</small>
              ) : null}
            </label>

            {formError ? <Alert message={formError} title="Unable to save goal" variant="error" /> : null}

            <div className="inline-actions">
              <button className="button" type="submit" disabled={isMutating}>
                {isMutating ? "Saving..." : editingGoal ? "Update goal" : "Create goal"}
              </button>
              {editingGoal ? (
                <button className="button ghost" type="button" onClick={resetEditor} disabled={isMutating}>
                  Cancel editing
                </button>
              ) : null}
            </div>
          </form>
        </DashboardCard>

        <DashboardCard eyebrow="Roadmap" title="Track active and completed goals">
          <form className="task-filter-form" onSubmit={(event) => event.preventDefault()}>
            <div className="task-filter-grid">
              <label className="field task-search-field">
                <span>Search</span>
                <input
                  name="search"
                  onChange={handleFilterChange}
                  placeholder="Search titles or descriptions"
                  value={filters.search}
                />
              </label>
              <label className="field">
                <span>Status</span>
                <select
                  className="select-field"
                  name="status"
                  onChange={handleFilterChange}
                  value={filters.status}
                >
                  <option value="">All goals</option>
                  <option value="active">Active</option>
                  <option value="completed">Completed</option>
                  <option value="overdue">Overdue</option>
                </select>
              </label>
            </div>
          </form>

          {isLoading ? <p className="message info">Loading goals...</p> : null}

          {goals.length ? (
            <div className="goal-list">
              {goals.map((goal) => (
                <article className={`card goal-card goal-${getGoalState(goal)}`} key={goal.id}>
                  <div className="goal-head">
                    <div>
                      <h3>{goal.title}</h3>
                      <div className="task-meta">
                        <span className={`task-chip goal-state-chip state-${getGoalState(goal)}`}>
                          {getGoalState(goal).replace("-", " ")}
                        </span>
                        <span className="task-chip">
                          {goal.currentProgress} / {goal.targetValue}
                        </span>
                      </div>
                    </div>
                    <span className="task-due">{formatDate(goal.deadline)}</span>
                  </div>

                  <p className="muted">{goal.description || "No extra description provided."}</p>
                  <ProgressBar label="Progress" value={goal.progressPercentage} />

                  <div className="task-actions">
                    <button
                      className="button ghost"
                      type="button"
                      onClick={() => {
                        setEditingGoal(goal);
                        setFormData(mapGoalToFormData(goal));
                        setFieldErrors({});
                        setFormError("");
                      }}
                    >
                      Edit
                    </button>
                    <button
                      className="button ghost danger-outline"
                      type="button"
                      onClick={() => setPendingDeleteGoal(goal)}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState
              description="Create your first goal to start tracking long-term progress."
              title="No goals found"
            />
          )}
        </DashboardCard>
      </section>

      {pendingDeleteGoal ? (
        <ConfirmDialog
          confirmLabel="Delete goal"
          description={`Delete "${pendingDeleteGoal.title}" and its progress tracking?`}
          isLoading={isMutating}
          onCancel={() => setPendingDeleteGoal(null)}
          onConfirm={handleDeleteGoal}
          title="Delete goal"
          variant="danger"
        />
      ) : null}
    </div>
  );
}

export default Goals;
