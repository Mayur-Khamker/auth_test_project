import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import Alert from "../components/Alert";
import ConfirmDialog from "../components/ConfirmDialog";
import DashboardCard from "../components/DashboardCard";
import EmptyState from "../components/EmptyState";
import TaskCard from "../components/TaskCard";
import TaskFilters from "../components/TaskFilters";
import TaskForm from "../components/TaskForm";
import useAuth from "../hooks/useAuth";
import useTasksWorkspace from "../hooks/useTasksWorkspace";
import { downloadAttachment } from "../services/attachmentService";
import { normalizeSelectedFiles, validateAttachmentFiles } from "../utils/attachments";
import {
  createTaskFormData,
  defaultTaskFilters,
  getNextTaskStatus,
  getStatusActionLabel,
  groupTasksByStatus,
  mapTaskToFormData,
  validateTaskForm,
  taskStatuses,
  buildTaskPayload,
} from "../utils/taskUtils";

const mapFieldErrors = (details = []) =>
  details.reduce((errors, item) => {
    if (item.field) {
      errors[item.field] = item.message;
    }

    return errors;
  }, {});

function Tasks() {
  const { setNotice } = useAuth();
  const {
    createTask,
    deleteTask,
    error,
    filters,
    isLoading,
    isMutating,
    stats,
    tasks,
    updateFilters,
    updateTask,
    updateTaskStatus,
  } = useTasksWorkspace();

  const [filterForm, setFilterForm] = useState(filters);
  const [formData, setFormData] = useState(createTaskFormData);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [editingTask, setEditingTask] = useState(null);
  const [pendingDeleteTask, setPendingDeleteTask] = useState(null);

  useEffect(() => {
    setFilterForm(filters);
  }, [filters]);

  const groupedTasks = useMemo(() => groupTasksByStatus(tasks), [tasks]);

  const summaryItems = [
    { label: "Total tasks", value: stats.totalTasks },
    { label: "Completed", value: stats.completedTasks },
    { label: "Pending", value: stats.pendingTasks },
    { label: "Completion", value: `${stats.completionPercentage}%` },
  ];

  const resetTaskEditor = () => {
    setEditingTask(null);
    setFormData(createTaskFormData());
    setFieldErrors({});
    setFormError("");
  };

  const handleFilterChange = (event) => {
    const { name, value } = event.target;
    setFilterForm((current) => ({
      ...current,
      [name]: name === "dueSoon" ? value === "true" : value,
    }));
  };

  const handleFilterSubmit = (event) => {
    event.preventDefault();
    updateFilters(filterForm);
  };

  const handleResetFilters = () => {
    const resetValue = { ...defaultTaskFilters };
    setFilterForm(resetValue);
    updateFilters(resetValue);
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => ({ ...current, [name]: "" }));
    setFormError("");
  };

  const handleFilesChange = (selectedFiles) => {
    const nextFiles = normalizeSelectedFiles(selectedFiles);
    const attachmentError = validateAttachmentFiles(
      nextFiles,
      formData.existingAttachments?.length || 0,
    );

    setFormData((current) => ({
      ...current,
      attachments: attachmentError ? [] : nextFiles,
    }));
    setFieldErrors((current) => ({
      ...current,
      attachments: attachmentError,
    }));
    setFormError("");
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setFormData(mapTaskToFormData(task));
    setFieldErrors({});
    setFormError("");
  };

  const handleDownloadAttachment = async (attachment) => {
    try {
      await downloadAttachment(attachment);
    } catch (apiError) {
      setNotice({
        type: "error",
        message: apiError.message,
      });
    }
  };

  const handleTaskSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validateTaskForm(formData);

    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }

    try {
      if (editingTask) {
        await updateTask(editingTask.id, buildTaskPayload(formData));
        setNotice({
          type: "success",
          message: "Task updated successfully.",
        });
      } else {
        await createTask(buildTaskPayload(formData));
        setNotice({
          type: "success",
          message: "Task created successfully.",
        });
      }

      resetTaskEditor();
    } catch (apiError) {
      setFieldErrors(mapFieldErrors(apiError.details));
      setFormError(apiError.message);
    }
  };

  const handleQuickStatusChange = async (task) => {
    const nextStatus = getNextTaskStatus(task.status);

    try {
      await updateTaskStatus(task.id, nextStatus);
      setNotice({
        type: "success",
        message: `Task moved to ${nextStatus.replace("-", " ")}.`,
      });
    } catch (apiError) {
      setNotice({
        type: "error",
        message: apiError.message,
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDeleteTask) {
      return;
    }

    try {
      await deleteTask(pendingDeleteTask.id);
      setNotice({
        type: "success",
        message: "Task deleted successfully.",
      });
      setPendingDeleteTask(null);

      if (editingTask?.id === pendingDeleteTask.id) {
        resetTaskEditor();
      }
    } catch (apiError) {
      setNotice({
        type: "error",
        message: apiError.message,
      });
    }
  };

  return (
    <div className="dashboard-page">
      <section className="hero-banner task-hero">
        <div className="hero-banner-copy">
          <span className="eyebrow">Productivity</span>
          <h2>Plan work with clarity, not clutter.</h2>
          <p>
            Capture what matters, shape it into actionable tasks, and move work across
            your day with better focus. Upcoming deadlines are surfaced so nothing
            important slips through.
          </p>
        </div>
        <div className="inline-actions">
          <Link className="button" to="/task-board">
            Open Kanban board
          </Link>
          <button className="button ghost" type="button" onClick={resetTaskEditor}>
            New task
          </button>
        </div>
      </section>

      <section className="task-summary-grid">
        {summaryItems.map((item) => (
          <article className="card summary-card" key={item.label}>
            <span className="card-tag">{item.label}</span>
            <strong>{item.value}</strong>
          </article>
        ))}
      </section>

      {error ? <Alert message={error} title="Unable to load tasks" variant="error" /> : null}

      <TaskFilters
        filters={filterForm}
        isLoading={isLoading}
        onChange={handleFilterChange}
        onReset={handleResetFilters}
        onSubmit={handleFilterSubmit}
      />

      <section className="task-workspace">
        <DashboardCard
          eyebrow={editingTask ? "Editing" : "Capture"}
          title={editingTask ? "Update your task" : "Create a new task"}
        >
          <TaskForm
            fieldErrors={fieldErrors}
            formData={formData}
            formError={formError}
            isSaving={isMutating}
            mode={editingTask ? "edit" : "create"}
            onAttachmentDownload={handleDownloadAttachment}
            onCancel={resetTaskEditor}
            onChange={handleFormChange}
            onFilesChange={handleFilesChange}
            onSubmit={handleTaskSubmit}
          />
        </DashboardCard>

        <div className="task-groups">
          {taskStatuses.map((statusOption) => (
            <DashboardCard
              key={statusOption.value}
              eyebrow={statusOption.label}
              title={`${groupedTasks[statusOption.value]?.length || 0} tasks`}
            >
              {isLoading ? <p className="message info">Loading tasks...</p> : null}
              {groupedTasks[statusOption.value]?.length ? (
                <div className="task-list">
                  {groupedTasks[statusOption.value].map((task) => (
                    <TaskCard
                      key={task.id}
                      actions={
                        <>
                          <button
                            className="button ghost"
                            type="button"
                            onClick={() => handleEditTask(task)}
                          >
                            Edit
                          </button>
                          {task.status !== "completed" ? (
                            <button
                              className="button ghost"
                              type="button"
                              onClick={() => handleQuickStatusChange(task)}
                            >
                              {getStatusActionLabel(task.status)}
                            </button>
                          ) : null}
                          <button
                            className="button ghost danger-outline"
                            type="button"
                            onClick={() => setPendingDeleteTask(task)}
                          >
                            Delete
                          </button>
                        </>
                      }
                      onDownloadAttachment={handleDownloadAttachment}
                      task={task}
                    />
                  ))}
                </div>
              ) : (
                <EmptyState
                  description="Tasks matching your current filters will show up here."
                  title={`No ${statusOption.label.toLowerCase()} tasks`}
                />
              )}
            </DashboardCard>
          ))}
        </div>
      </section>

      {pendingDeleteTask ? (
        <ConfirmDialog
          confirmLabel="Delete task"
          description={`Delete "${pendingDeleteTask.title}" permanently?`}
          isLoading={isMutating}
          onCancel={() => setPendingDeleteTask(null)}
          onConfirm={handleConfirmDelete}
          title="Delete task"
          variant="danger"
        />
      ) : null}
    </div>
  );
}

export default Tasks;
