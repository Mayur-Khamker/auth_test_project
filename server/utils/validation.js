const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const monthKeyPattern = /^\d{4}-(0[1-9]|1[0-2])$/;
const objectIdPattern = /^[a-f\d]{24}$/i;
const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,72}$/;
const passwordValidationMessage =
  "Password must be 8-72 characters and include uppercase, lowercase, number, and special character";

const isValidEmail = (value) => emailPattern.test(String(value || "").trim().toLowerCase());
const isValidMonthKey = (value) => monthKeyPattern.test(String(value || "").trim());
const isValidObjectId = (value) => objectIdPattern.test(String(value || "").trim());
const isStrongPassword = (value) => passwordPattern.test(String(value || ""));

module.exports = {
  emailPattern,
  isValidMonthKey,
  isValidObjectId,
  isStrongPassword,
  isValidEmail,
  monthKeyPattern,
  objectIdPattern,
  passwordPattern,
  passwordValidationMessage,
};
