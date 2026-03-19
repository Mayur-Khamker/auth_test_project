import { useEffect, useId, useRef } from "react";

import AttachmentList from "./AttachmentList";
import {
  attachmentAccept,
  formatFileSize,
  getAttachmentKindLabel,
  maxAttachmentCount,
} from "../utils/attachments";

function AttachmentField({
  error,
  existingAttachments = [],
  files = [],
  label = "Attachments",
  onChangeFiles,
  onClearFiles,
  onDownloadAttachment,
}) {
  const inputId = useId();
  const inputRef = useRef(null);

  useEffect(() => {
    if (files.length === 0 && inputRef.current) {
      inputRef.current.value = "";
    }
  }, [files.length]);

  return (
    <div className={`field ${error ? "has-error" : ""}`}>
      <label htmlFor={inputId}>
        <span>{label}</span>
      </label>
      <div className="attachment-field-group">
        <input
          id={inputId}
          ref={inputRef}
          accept={attachmentAccept}
          className="file-input"
          multiple
          type="file"
          onChange={(event) => onChangeFiles?.(event.target.files)}
        />
        <small className="field-hint">
          Upload up to {maxAttachmentCount} images or PDFs. Each file can be up to 5 MB.
        </small>

        {existingAttachments.length ? (
          <div className="attachment-section">
            <div className="attachment-section-head">
              <strong>Current files</strong>
            </div>
            <AttachmentList attachments={existingAttachments} onDownload={onDownloadAttachment} />
          </div>
        ) : null}

        {files.length ? (
          <div className="attachment-section">
            <div className="attachment-section-head">
              <strong>Selected files</strong>
              <button className="button ghost" type="button" onClick={onClearFiles}>
                Clear selection
              </button>
            </div>

            <div className="attachment-upload-list">
              {files.map((file) => (
                <div className="attachment-upload-item" key={`${file.name}-${file.size}`}>
                  <div className="attachment-copy">
                    <strong>{file.name}</strong>
                    <span>{getAttachmentKindLabel(file.type)}</span>
                  </div>
                  <span className="attachment-size">{formatFileSize(file.size)}</span>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
      {error ? <small className="field-error">{error}</small> : null}
    </div>
  );
}

export default AttachmentField;
