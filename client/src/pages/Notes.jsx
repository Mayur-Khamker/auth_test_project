import { useEffect, useState } from "react";

import Alert from "../components/Alert";
import AttachmentField from "../components/AttachmentField";
import AttachmentList from "../components/AttachmentList";
import ConfirmDialog from "../components/ConfirmDialog";
import DashboardCard from "../components/DashboardCard";
import EmptyState from "../components/EmptyState";
import useAuth from "../hooks/useAuth";
import { downloadAttachment } from "../services/attachmentService";
import {
  createNote,
  deleteNote,
  getNotes,
  updateNote,
} from "../services/noteService";
import { normalizeSelectedFiles, validateAttachmentFiles } from "../utils/attachments";
import { mapApiFieldErrors } from "../utils/forms";
import { formatDateTime } from "../utils/formatters";
import {
  buildNotePayload,
  mapNoteToFormData,
  noteFormData,
  validateNoteForm,
} from "../utils/productivityUtils";

function Notes() {
  const { setNotice } = useAuth();
  const [notes, setNotes] = useState([]);
  const [stats, setStats] = useState({
    recentNotes: 0,
    taggedNotes: 0,
    totalNotes: 0,
  });
  const [filters, setFilters] = useState({
    search: "",
    tag: "",
  });
  const [formData, setFormData] = useState(noteFormData);
  const [editingNote, setEditingNote] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isMutating, setIsMutating] = useState(false);
  const [pendingDeleteNote, setPendingDeleteNote] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const loadNotes = async () => {
      try {
        setIsLoading(true);
        setError("");
        const response = await getNotes(filters);

        if (!isMounted) {
          return;
        }

        setNotes(response.data.notes || []);
        setStats(response.data.stats || { recentNotes: 0, taggedNotes: 0, totalNotes: 0 });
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

    loadNotes();

    return () => {
      isMounted = false;
    };
  }, [filters]);

  const resetEditor = () => {
    setEditingNote(null);
    setFormData(noteFormData());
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

  const handleDownloadAttachment = async (attachment) => {
    try {
      await downloadAttachment(attachment);
    } catch (apiError) {
      setNotice({ type: "error", message: apiError.message });
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validateNoteForm(formData);

    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }

    setIsMutating(true);

    try {
      if (editingNote) {
        await updateNote(editingNote.id, buildNotePayload(formData));
        setNotice({ type: "success", message: "Note updated successfully." });
      } else {
        await createNote(buildNotePayload(formData));
        setNotice({ type: "success", message: "Note created successfully." });
      }

      resetEditor();
      setFilters((current) => ({ ...current }));
    } catch (apiError) {
      setFieldErrors(mapApiFieldErrors(apiError.details));
      setFormError(apiError.message);
    } finally {
      setIsMutating(false);
    }
  };

  const handleEditNote = (note) => {
    setEditingNote(note);
    setFormData(mapNoteToFormData(note));
    setFieldErrors({});
    setFormError("");
  };

  const handleDeleteNote = async () => {
    if (!pendingDeleteNote) {
      return;
    }

    setIsMutating(true);

    try {
      await deleteNote(pendingDeleteNote.id);
      setNotice({ type: "success", message: "Note deleted successfully." });
      setPendingDeleteNote(null);
      setFilters((current) => ({ ...current }));

      if (editingNote?.id === pendingDeleteNote.id) {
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
          <span className="eyebrow">Notes</span>
          <h2>Capture ideas before they disappear.</h2>
          <p>
            Keep quick thoughts, meeting takeaways, and personal reference notes in one
            searchable space inside your productivity dashboard.
          </p>
        </div>
      </section>

      <section className="task-summary-grid">
        <article className="card summary-card">
          <span className="card-tag">Total notes</span>
          <strong>{stats.totalNotes}</strong>
        </article>
        <article className="card summary-card">
          <span className="card-tag">Tagged</span>
          <strong>{stats.taggedNotes}</strong>
        </article>
        <article className="card summary-card">
          <span className="card-tag">Updated this week</span>
          <strong>{stats.recentNotes}</strong>
        </article>
      </section>

      {error ? <Alert message={error} title="Unable to load notes" variant="error" /> : null}

      <section className="task-workspace">
        <DashboardCard
          eyebrow={editingNote ? "Editing" : "Capture"}
          title={editingNote ? "Update note" : "Create note"}
        >
          <form className="form" onSubmit={handleSubmit}>
            <label className={`field ${fieldErrors.title ? "has-error" : ""}`}>
              <span>Title</span>
              <input
                name="title"
                onChange={handleFormChange}
                placeholder="Weekly planning notes"
                value={formData.title}
              />
              {fieldErrors.title ? <small className="field-error">{fieldErrors.title}</small> : null}
            </label>

            <label className={`field ${fieldErrors.content ? "has-error" : ""}`}>
              <span>Content</span>
              <textarea
                name="content"
                onChange={handleFormChange}
                placeholder="Write your note here..."
                rows={8}
                value={formData.content}
              />
              {fieldErrors.content ? (
                <small className="field-error">{fieldErrors.content}</small>
              ) : null}
            </label>

            <label className={`field ${fieldErrors.tags ? "has-error" : ""}`}>
              <span>Tags</span>
              <input
                name="tags"
                onChange={handleFormChange}
                placeholder="planning, meeting, ideas"
                value={formData.tags}
              />
              {fieldErrors.tags ? <small className="field-error">{fieldErrors.tags}</small> : null}
            </label>

            <AttachmentField
              error={fieldErrors.attachments}
              existingAttachments={formData.existingAttachments}
              files={formData.attachments}
              onChangeFiles={handleFilesChange}
              onClearFiles={() => handleFilesChange([])}
              onDownloadAttachment={handleDownloadAttachment}
            />

            {formError ? <Alert message={formError} title="Unable to save note" variant="error" /> : null}

            <div className="inline-actions">
              <button className="button" type="submit" disabled={isMutating}>
                {isMutating ? "Saving..." : editingNote ? "Update note" : "Create note"}
              </button>
              {editingNote ? (
                <button className="button ghost" type="button" onClick={resetEditor} disabled={isMutating}>
                  Cancel editing
                </button>
              ) : null}
            </div>
          </form>
        </DashboardCard>

        <DashboardCard eyebrow="Library" title="Search and review notes">
          <form className="task-filter-form" onSubmit={(event) => event.preventDefault()}>
            <div className="task-filter-grid">
              <label className="field task-search-field">
                <span>Search</span>
                <input
                  name="search"
                  onChange={handleFilterChange}
                  placeholder="Search titles, content, or tags"
                  value={filters.search}
                />
              </label>
              <label className="field">
                <span>Tag</span>
                <input
                  name="tag"
                  onChange={handleFilterChange}
                  placeholder="planning"
                  value={filters.tag}
                />
              </label>
            </div>
          </form>

          {isLoading ? <p className="message info">Loading notes...</p> : null}

          {notes.length ? (
            <div className="notes-grid">
              {notes.map((note) => (
                <article className="card note-card" key={note.id}>
                  <div className="card-head">
                    <div>
                      <h3>{note.title}</h3>
                      <p className="muted note-meta">Updated {formatDateTime(note.updatedAt)}</p>
                    </div>
                  </div>
                  <p className="note-content-preview">{note.content || "No content yet."}</p>
                  {note.tags?.length ? (
                    <div className="task-tags">
                      {note.tags.map((tag) => (
                        <span className="task-tag" key={tag}>
                          {tag}
                        </span>
                      ))}
                    </div>
                  ) : null}
                  {note.attachments?.length ? (
                    <AttachmentList
                      attachments={note.attachments}
                      onDownload={handleDownloadAttachment}
                    />
                  ) : null}
                  <div className="task-actions">
                    <button className="button ghost" type="button" onClick={() => handleEditNote(note)}>
                      Edit
                    </button>
                    <button
                      className="button ghost danger-outline"
                      type="button"
                      onClick={() => setPendingDeleteNote(note)}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState
              description="Create your first note or broaden your search to see more."
              title="No notes found"
            />
          )}
        </DashboardCard>
      </section>

      {pendingDeleteNote ? (
        <ConfirmDialog
          confirmLabel="Delete note"
          description={`Delete "${pendingDeleteNote.title}" permanently?`}
          isLoading={isMutating}
          onCancel={() => setPendingDeleteNote(null)}
          onConfirm={handleDeleteNote}
          title="Delete note"
          variant="danger"
        />
      ) : null}
    </div>
  );
}

export default Notes;
