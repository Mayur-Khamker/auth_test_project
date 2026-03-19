function ConfirmDialog({
  confirmLabel = "Confirm",
  description,
  isLoading = false,
  onCancel,
  onConfirm,
  title,
  variant = "default",
}) {
  return (
    <div className="dialog-backdrop" role="presentation">
      <div className="dialog-card" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
        <h3 id="dialog-title">{title}</h3>
        <p>{description}</p>
        <div className="dialog-actions">
          <button className="button ghost" type="button" onClick={onCancel} disabled={isLoading}>
            Cancel
          </button>
          <button
            className={`button ${variant === "danger" ? "danger-button" : ""}`}
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
          >
            {isLoading ? "Working..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmDialog;

