import { useEffect, useState } from "react";

import Alert from "../components/Alert";
import DashboardCard from "../components/DashboardCard";
import FormField from "../components/FormField";
import useAuth from "../hooks/useAuth";
import { updateUserProfile } from "../services/userService";
import { formatDateTime } from "../utils/formatters";
import { validateEmail } from "../utils/validation";

function Profile() {
  const { setNotice, syncUser, user } = useAuth();
  const [formData, setFormData] = useState({
    email: user?.email || "",
    name: user?.name || "",
  });
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setFormData({
      email: user?.email || "",
      name: user?.name || "",
    });
  }, [user]);

  const validateProfile = () => {
    const errors = {};

    if (!formData.name.trim()) {
      errors.name = "Name is required.";
    } else if (formData.name.trim().length < 2) {
      errors.name = "Name must be at least 2 characters.";
    }

    if (!formData.email.trim()) {
      errors.email = "Email is required.";
    } else if (!validateEmail(formData.email)) {
      errors.email = "Enter a valid email address.";
    }

    return errors;
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => ({ ...current, [name]: "" }));
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const errors = validateProfile();

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSaving(true);
    setError("");

    try {
      const response = await updateUserProfile(formData);
      syncUser(response.data.user);
      setNotice({
        type: "success",
        message: response.message || "Profile updated successfully.",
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
      <DashboardCard eyebrow="Profile" title="Account details">
        <form className="form" onSubmit={handleSubmit}>
          <FormField
            autoComplete="name"
            error={fieldErrors.name}
            label="Full name"
            name="name"
            onChange={handleChange}
            placeholder="Jane Doe"
            value={formData.name}
          />
          <FormField
            autoComplete="email"
            error={fieldErrors.email}
            label="Email address"
            name="email"
            onChange={handleChange}
            placeholder="you@example.com"
            type="email"
            value={formData.email}
          />
          {error ? <Alert message={error} title="Unable to save profile" variant="error" /> : null}
          <button className="button" type="submit" disabled={isSaving}>
            {isSaving ? "Saving..." : "Save changes"}
          </button>
        </form>
      </DashboardCard>

      <DashboardCard eyebrow="Snapshot" title="Account summary">
        <div className="details-grid">
          <div>
            <dt>Role</dt>
            <dd>{user?.role}</dd>
          </div>
          <div>
            <dt>Member since</dt>
            <dd>{formatDateTime(user?.createdAt)}</dd>
          </div>
          <div>
            <dt>Last login</dt>
            <dd>{formatDateTime(user?.lastLoginAt)}</dd>
          </div>
          <div>
            <dt>Profile updated</dt>
            <dd>{formatDateTime(user?.updatedAt)}</dd>
          </div>
        </div>
      </DashboardCard>
    </div>
  );
}

export default Profile;

