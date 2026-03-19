function Alert({ action, message, onClose, title, variant = "info" }) {
  return (
    <div className={`alert alert-${variant}`} role="status">
      <div className="alert-copy">
        {title ? <strong>{title}</strong> : null}
        <span>{message}</span>
      </div>
      <div className="alert-actions">
        {action || null}
        {onClose ? (
          <button className="icon-button" type="button" onClick={onClose} aria-label="Dismiss">
            x
          </button>
        ) : null}
      </div>
    </div>
  );
}

export default Alert;

