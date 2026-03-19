import { formatFileSize, getAttachmentKindLabel } from "../utils/attachments";

function AttachmentList({ attachments = [], compact = false, onDownload }) {
  if (!attachments.length) {
    return null;
  }

  if (compact) {
    return (
      <div className="attachment-summary">
        <span className="task-chip attachment-chip">
          {attachments.length} attachment{attachments.length === 1 ? "" : "s"}
        </span>
      </div>
    );
  }

  return (
    <div className="attachment-list">
      {attachments.map((attachment) => (
        <button
          key={attachment.id}
          className="attachment-item"
          type="button"
          onClick={() => onDownload?.(attachment)}
        >
          <div className="attachment-copy">
            <strong>{attachment.name}</strong>
            <span>{getAttachmentKindLabel(attachment.mimeType)}</span>
          </div>
          <span className="attachment-size">{formatFileSize(attachment.size)}</span>
        </button>
      ))}
    </div>
  );
}

export default AttachmentList;
