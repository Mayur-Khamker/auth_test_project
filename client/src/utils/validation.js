const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,72}$/;
const passwordHint =
  "Use 8-72 characters with uppercase, lowercase, a number, and a special character.";

const validateEmail = (value) => emailPattern.test(String(value || "").trim().toLowerCase());
const validatePassword = (value) => passwordPattern.test(String(value || ""));

const validateLoginForm = ({ email, password }) => {
  const errors = {};

  if (!email.trim()) {
    errors.email = "Email is required.";
  } else if (!validateEmail(email)) {
    errors.email = "Enter a valid email address.";
  }

  if (!password) {
    errors.password = "Password is required.";
  }

  return errors;
};

const validateRegisterForm = ({ name, email, password }) => {
  const errors = validateLoginForm({ email, password });

  if (!name.trim()) {
    errors.name = "Name is required.";
  } else if (name.trim().length < 2) {
    errors.name = "Name must be at least 2 characters.";
  }

  if (password && !validatePassword(password)) {
    errors.password = passwordHint;
  }

  return errors;
};

export {
  passwordHint,
  validateEmail,
  validateLoginForm,
  validatePassword,
  validateRegisterForm,
};

