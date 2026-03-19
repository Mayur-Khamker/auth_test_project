function FormField({
  autoComplete,
  error,
  hint,
  label,
  name,
  onBlur,
  onChange,
  placeholder,
  type = "text",
  value,
}) {
  return (
    <label className={`field ${error ? "has-error" : ""}`}>
      <span>{label}</span>
      <input
        autoComplete={autoComplete}
        aria-invalid={Boolean(error)}
        name={name}
        onBlur={onBlur}
        onChange={onChange}
        placeholder={placeholder}
        type={type}
        value={value}
      />
      {hint ? <small className="field-hint">{hint}</small> : null}
      {error ? <small className="field-error">{error}</small> : null}
    </label>
  );
}

export default FormField;

