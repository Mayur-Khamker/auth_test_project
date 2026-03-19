import AttachmentList from "./AttachmentList";
import { formatDateTime } from "../utils/formatters";
import {
  getTaskPriorityLabel,
  getTaskStatusLabel,
  isTaskDueSoon,
  isTaskOverdue,
} from "../utils/taskUtils";

function TaskCard({
  actions,
  compact = false,
  draggable = false,
  onDownloadAttachment,
  onDragStart,
  task,
}) {
  const isDueSoon = isTaskDueSoon(task);
  const isOverdue = isTaskOverdue(task);
  const dueToneClass = isOverdue ? "is-overdue" : isDueSoon ? "is-upcoming" : "";

  return (
    <article
      className={`task-card task-card-${task.priority} ${compact ? "is-compact" : ""}`}
      draggable={draggable}
      onDragStart={(event) => onDragStart?.(event, task)}
    >
      <div className="task-card-head">
        <div>
          <h3>{task.title}</h3>
          <div className="task-meta">
            <span className={`task-chip status-${task.status}`}>{getTaskStatusLabel(task.status)}</span>
            <span className={`task-chip priority-${task.priority}`}>
              {getTaskPriorityLabel(task.priority)}
            </span>
            <span className="task-chip task-category-chip">{task.category}</span>
          </div>
        </div>
        {task.dueDate ? (
          <span className={`task-due ${dueToneClass}`}>
            {isOverdue ? "Overdue" : isDueSoon ? "Due soon" : "Scheduled"}:{" "}
            {formatDateTime(task.dueDate)}
          </span>
        ) : null}
      </div>

      {task.description ? <p className="task-description">{task.description}</p> : null}

      {task.tags?.length ? (
        <div className="task-tags">
          {task.tags.map((tag) => (
            <span className="task-tag" key={tag}>
              {tag}
            </span>
          ))}
        </div>
      ) : null}

      {task.attachments?.length ? (
        <AttachmentList
          attachments={task.attachments}
          compact={compact}
          onDownload={onDownloadAttachment}
        />
      ) : null}

      {actions ? <div className="task-actions">{actions}</div> : null}
    </article>
  );
}

export default TaskCard;
