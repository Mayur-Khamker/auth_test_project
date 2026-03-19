function ProgressBar({ label, value = 0 }) {
  const normalizedValue = Math.max(0, Math.min(100, Number(value || 0)));

  return (
    <div className="progress-block">
      {label ? (
        <div className="progress-copy">
          <span>{label}</span>
          <strong>{normalizedValue}%</strong>
        </div>
      ) : null}
      <div className="progress-track" aria-hidden="true">
        <span className="progress-fill" style={{ width: `${normalizedValue}%` }} />
      </div>
    </div>
  );
}

export default ProgressBar;
