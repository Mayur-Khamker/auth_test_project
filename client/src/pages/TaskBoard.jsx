import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import Alert from "../components/Alert";
import ConfirmDialog from "../components/ConfirmDialog";
import DashboardCard from "../components/DashboardCard";
import TaskColumn from "../components/TaskColumn";
import TaskFilters from "../components/TaskFilters";
import TaskForm from "../components/TaskForm";
import useAuth from "../hooks/useAuth";
import useTasksWorkspace from "../hooks/useTasksWorkspace";
import { downloadAttachment } from "../services/attachmentService";
import { normalizeSelectedFiles, validateAttachmentFiles } from "../utils/attachments";
import {
  buildTaskPayload,
  createTaskFormData,
  defaultTaskFilters,
  getNextTaskStatus,
  groupTasksByStatus,
  mapTaskToFormData,
  taskStatuses,
  validateTaskForm,
} from "../utils/taskUtils";

const mapFieldErrors = (details = []) =>
  details.reduce((errors, item) => {
    if (item.field) {
      errors[item.field] = item.message;
    }

    return errors;
  }, {});

function TaskBoard() {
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
  const [activeDropStatus, setActiveDropStatus] = useState("");

  useEffect(() => {
    setFilterForm(filters);
  }, [filters]);

  const groupedTasks = useMemo(() => groupTasksByStatus(tasks), [tasks]);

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
          message: "Board task updated successfully.",
        });
      } else {
        await createTask(buildTaskPayload(formData));
        setNotice({
          type: "success",
          message: "Task added to the board.",
        });
      }

      resetTaskEditor();
    } catch (apiError) {
      setFieldErrors(mapFieldErrors(apiError.details));
      setFormError(apiError.message);
    }
  };

  const handleDropTask = async (taskId, nextStatus) => {
    const activeTask = tasks.find((task) => task.id === taskId);

    setActiveDropStatus("");

    if (!activeTask || activeTask.status === nextStatus) {
      return;
    }

    try {
      await updateTaskStatus(taskId, nextStatus);
      setNotice({
        type: "success",
        message: `"${activeTask.title}" moved to ${nextStatus.replace("-", " ")}.`,
      });
    } catch (apiError) {
      setNotice({
        type: "error",
        message: apiError.message,
      });
    }
  };

  const handleQuickStatusChange = async (task) => {
    try {
      await updateTaskStatus(task.id, getNextTaskStatus(task.status));
      setNotice({
        type: "success",
        message: `Task moved forward in your workflow.`,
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
          <span className="eyebrow">Task Board</span>
          <h2>See the flow of work across your week.</h2>
          <p>
            Drag tasks between stages, keep priorities visible, and use the editor to
            adjust details without breaking your focus.
          </p>
        </div>
        <div className="inline-actions">
          <Link className="button ghost" to="/tasks">
            Open task list
          </Link>
          <button className="button" type="button" onClick={resetTaskEditor}>
            Quick add
          </button>
        </div>
      </section>

      <section className="task-summary-grid">
        <article className="card summary-card">
          <span className="card-tag">Total</span>
          <strong>{stats.totalTasks}</strong>
        </article>
        <article className="card summary-card">
          <span className="card-tag">In Progress</span>
          <strong>{stats.inProgressTasks}</strong>
        </article>
        <article className="card summary-card">
          <span className="card-tag">Due Soon</span>
          <strong>{stats.upcomingTasks}</strong>
        </article>
        <article className="card summary-card">
          <span className="card-tag">Completion</span>
          <strong>{stats.completionPercentage}%</strong>
        </article>
      </section>

      {error ? <Alert message={error} title="Unable to load the board" variant="error" /> : null}

      <TaskFilters
        filters={filterForm}
        isLoading={isLoading}
        onChange={handleFilterChange}
        onReset={handleResetFilters}
        onSubmit={handleFilterSubmit}
      />

      <section className="board-layout">
        <div className="task-board">
          {isLoading ? <p className="message info">Loading your board...</p> : null}
          <div className="task-board-grid">
            {taskStatuses.map((statusOption) => (
              <TaskColumn
                activeStatus={activeDropStatus}
                key={statusOption.value}
                onActivateStatus={setActiveDropStatus}
                onClearActiveStatus={() => setActiveDropStatus("")}
                onDownloadAttachment={handleDownloadAttachment}
                onDeleteTask={setPendingDeleteTask}
                onDropTask={handleDropTask}
                onEditTask={handleEditTask}
                onQuickStatusChange={handleQuickStatusChange}
                onTaskDragStart={() => {
                  setActiveDropStatus("");
                }}
                status={statusOption.value}
                tasks={groupedTasks[statusOption.value] || []}
              />
            ))}
          </div>
        </div>

        <DashboardCard
          eyebrow={editingTask ? "Editor" : "Quick capture"}
          title={editingTask ? "Edit board task" : "Create task from the board"}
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

export default TaskBoard;
