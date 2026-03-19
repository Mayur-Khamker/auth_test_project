import Alert from "./Alert";
import AttachmentField from "./AttachmentField";
import FormField from "./FormField";
import {
  taskCategories,
  taskPriorities,
  taskStatuses,
} from "../utils/taskUtils";

function TaskForm({
  fieldErrors = {},
  formData,
  formError = "",
  isSaving = false,
  mode = "create",
  onAttachmentDownload,
  onCancel,
  onChange,
  onFilesChange,
  onSubmit,
}) {
  const isEditing = mode === "edit";

  return (
    <form className="form task-form" onSubmit={onSubmit}>
      <FormField
        error={fieldErrors.title}
        label="Task title"
        name="title"
        onChange={onChange}
        placeholder="Draft project proposal"
        value={formData.title}
      />

      <label className={`field ${fieldErrors.description ? "has-error" : ""}`}>
        <span>Description</span>
        <textarea
          name="description"
          onChange={onChange}
          placeholder="Add enough context so the next step is obvious."
          rows={5}
          value={formData.description}
        />
        {fieldErrors.description ? (
          <small className="field-error">{fieldErrors.description}</small>
        ) : null}
      </label>

      <div className="task-form-grid">
        <label className={`field ${fieldErrors.status ? "has-error" : ""}`}>
          <span>Status</span>
          <select className="select-field" name="status" onChange={onChange} value={formData.status}>
            {taskStatuses.map((statusOption) => (
              <option key={statusOption.value} value={statusOption.value}>
                {statusOption.label}
              </option>
            ))}
          </select>
          {fieldErrors.status ? <small className="field-error">{fieldErrors.status}</small> : null}
        </label>

        <label className={`field ${fieldErrors.priority ? "has-error" : ""}`}>
          <span>Priority</span>
          <select
            className="select-field"
            name="priority"
            onChange={onChange}
            value={formData.priority}
          >
            {taskPriorities.map((priorityOption) => (
              <option key={priorityOption.value} value={priorityOption.value}>
                {priorityOption.label}
              </option>
            ))}
          </select>
          {fieldErrors.priority ? (
            <small className="field-error">{fieldErrors.priority}</small>
          ) : null}
        </label>
      </div>

      <div className="task-form-grid">
        <label className={`field ${fieldErrors.category ? "has-error" : ""}`}>
          <span>Category</span>
          <input
            list="task-category-options"
            name="category"
            onChange={onChange}
            placeholder="Work"
            value={formData.category}
          />
          <datalist id="task-category-options">
            {taskCategories.map((category) => (
              <option key={category} value={category} />
            ))}
          </datalist>
          {fieldErrors.category ? (
            <small className="field-error">{fieldErrors.category}</small>
          ) : null}
        </label>

        <FormField
          error={fieldErrors.dueDate}
          label="Due date"
          name="dueDate"
          onChange={onChange}
          type="datetime-local"
          value={formData.dueDate}
        />
      </div>

      <label className={`field ${fieldErrors.tags ? "has-error" : ""}`}>
        <span>Tags</span>
        <input
          name="tags"
          onChange={onChange}
          placeholder="design, deep work, launch"
          value={formData.tags}
        />
        <small className="field-hint">Separate tags with commas to build quick filters.</small>
        {fieldErrors.tags ? <small className="field-error">{fieldErrors.tags}</small> : null}
      </label>

      <AttachmentField
        error={fieldErrors.attachments}
        existingAttachments={formData.existingAttachments}
        files={formData.attachments}
        onChangeFiles={onFilesChange}
        onClearFiles={() => onFilesChange?.([])}
        onDownloadAttachment={onAttachmentDownload}
      />

      {formError ? <Alert message={formError} title="Unable to save task" variant="error" /> : null}

      <div className="inline-actions">
        <button className="button" type="submit" disabled={isSaving}>
          {isSaving ? "Saving..." : isEditing ? "Update task" : "Create task"}
        </button>
        {isEditing ? (
          <button className="button ghost" type="button" onClick={onCancel} disabled={isSaving}>
            Cancel editing
          </button>
        ) : null}
      </div>
    </form>
  );
}

export default TaskForm;
