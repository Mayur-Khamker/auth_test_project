import { useState } from "react";

import Alert from "../components/Alert";
import DashboardCard from "../components/DashboardCard";
import FormField from "../components/FormField";
import useAuth from "../hooks/useAuth";
import { changeUserPassword } from "../services/userService";
import { passwordHint, validatePassword } from "../utils/validation";

function Security() {
  const { logout } = useAuth();
  const [formData, setFormData] = useState({
    confirmPassword: "",
    currentPassword: "",
    newPassword: "",
  });
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => ({ ...current, [name]: "" }));
    setError("");
  };

  const validateSecurityForm = () => {
    const errors = {};

    if (!formData.currentPassword) {
      errors.currentPassword = "Current password is required.";
    }

    if (!formData.newPassword) {
      errors.newPassword = "New password is required.";
    } else if (!validatePassword(formData.newPassword)) {
      errors.newPassword = passwordHint;
    }

    if (formData.confirmPassword !== formData.newPassword) {
      errors.confirmPassword = "Confirm password must match the new password.";
    }

    return errors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const errors = validateSecurityForm();

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSaving(true);
    setError("");

    try {
      await changeUserPassword({
        currentPassword: formData.currentPassword,
        newPassword: formData.newPassword,
      });
      await logout({
        message: "Password changed successfully. Please sign in again.",
        redirectTo: "/login",
        type: "success",
      });
    } catch (apiError) {
      setError(apiError.message);
      const nextFieldErrors = (apiError.details || []).reduce((accumulator, item) => {
        if (item.field) {
          accumulator[item.field] = item.message;
        }
        return accumulator;
      }, {});
      setFieldErrors(nextFieldErrors);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="dashboard-page dashboard-grid">
      <DashboardCard eyebrow="Security" title="Change password">
        <form className="form" onSubmit={handleSubmit}>
          <FormField
            autoComplete="current-password"
            error={fieldErrors.currentPassword}
            label="Current password"
            name="currentPassword"
            onChange={handleChange}
            type="password"
            value={formData.currentPassword}
          />
          <FormField
            autoComplete="new-password"
            error={fieldErrors.newPassword}
            hint={passwordHint}
            label="New password"
            name="newPassword"
            onChange={handleChange}
            type="password"
            value={formData.newPassword}
          />
          <FormField
            autoComplete="new-password"
            error={fieldErrors.confirmPassword}
            label="Confirm new password"
            name="confirmPassword"
            onChange={handleChange}
            type="password"
            value={formData.confirmPassword}
          />
          {error ? <Alert message={error} title="Unable to change password" variant="error" /> : null}
          <button className="button" type="submit" disabled={isSaving}>
            {isSaving ? "Updating..." : "Update password"}
          </button>
        </form>
      </DashboardCard>

      <DashboardCard eyebrow="Advice" title="Security tips">
        <ul className="simple-list">
          <li>Use a unique password for this application.</li>
          <li>Review your recent login history for unexpected activity.</li>
          <li>Keep security alerts enabled in your notification settings.</li>
        </ul>
      </DashboardCard>
    </div>
  );
}

export default Security;
