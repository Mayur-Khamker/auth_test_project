import EmptyState from "./EmptyState";
import TaskCard from "./TaskCard";
import { getStatusActionLabel, getTaskStatusLabel } from "../utils/taskUtils";

function TaskColumn({
  activeStatus = "",
  onActivateStatus,
  onClearActiveStatus,
  onDownloadAttachment,
  onDeleteTask,
  onDropTask,
  onEditTask,
  onQuickStatusChange,
  onTaskDragStart,
  status,
  tasks,
}) {
  const handleDragOver = (event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    onActivateStatus?.(status);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    const taskId = event.dataTransfer.getData("text/task-id");

    if (taskId) {
      onDropTask(taskId, status);
    }

    onClearActiveStatus?.();
  };

  return (
    <section
      className={`task-column ${activeStatus === status ? "is-active" : ""}`}
      onDragLeave={() => onClearActiveStatus?.()}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <header className="task-column-head">
        <div>
          <span className="eyebrow">{getTaskStatusLabel(status)}</span>
          <h3>{tasks.length} tasks</h3>
        </div>
      </header>

      <div className="task-column-body">
        {tasks.length ? (
          tasks.map((task) => (
            <TaskCard
              key={task.id}
              actions={
                <>
                  <button className="button ghost" type="button" onClick={() => onEditTask(task)}>
                    Edit
                  </button>
                  {task.status !== "completed" ? (
                    <button
                      className="button ghost"
                      type="button"
                      onClick={() => onQuickStatusChange(task)}
                    >
                      {getStatusActionLabel(task.status)}
                    </button>
                  ) : null}
                  <button
                    className="button ghost danger-outline"
                    type="button"
                    onClick={() => onDeleteTask(task)}
                  >
                    Delete
                  </button>
                </>
              }
              compact
              draggable
              onDownloadAttachment={onDownloadAttachment}
              onDragStart={(event, activeTask) => {
                event.dataTransfer.setData("text/task-id", activeTask.id);
                onTaskDragStart(activeTask);
              }}
              task={task}
            />
          ))
        ) : (
          <EmptyState
            description="Drag work into this lane or create something new from the editor."
            title={`No ${getTaskStatusLabel(status).toLowerCase()} tasks`}
          />
        )}
      </div>
    </section>
  );
}

export default TaskColumn;
