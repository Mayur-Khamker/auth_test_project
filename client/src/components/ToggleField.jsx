function ToggleField({ checked, description, disabled = false, label, name, onChange }) {
  return (
    <label className="toggle-field">
      <div>
        <strong>{label}</strong>
        {description ? <span>{description}</span> : null}
      </div>
      <button
        aria-pressed={checked}
        className={`toggle-button ${checked ? "is-active" : ""}`}
        disabled={disabled}
        name={name}
        onClick={(event) => {
          event.preventDefault();
          onChange({ target: { name, value: !checked, type: "checkbox", checked: !checked } });
        }}
        type="button"
      >
        <span />
      </button>
    </label>
  );
}

export default ToggleField;
