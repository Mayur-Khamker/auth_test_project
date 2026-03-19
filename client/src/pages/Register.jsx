import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import Alert from "../components/Alert";
import AuthLayout from "../components/AuthLayout";
import FormField from "../components/FormField";
import useAuth from "../hooks/useAuth";
import { passwordHint, validateRegisterForm } from "../utils/validation";

const mapFieldErrors = (details = []) =>
  details.reduce((errors, item) => {
    if (item.field) {
      errors[item.field] = item.message;
    }

    return errors;
  }, {});

function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => ({ ...current, [name]: "" }));
    setError("");
  };

  const handleBlur = (event) => {
    const nextValues = {
      ...formData,
      [event.target.name]: event.target.value,
    };
    const validationErrors = validateRegisterForm(nextValues);

    setFieldErrors((current) => ({
      ...current,
      [event.target.name]: validationErrors[event.target.name] || "",
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validateRegisterForm(formData);

    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }

    setError("");
    setIsSubmitting(true);

    try {
      await register(formData);
      navigate("/dashboard", { replace: true });
    } catch (apiError) {
      setFieldErrors(mapFieldErrors(apiError.details));
      setError(apiError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      badge="Start with a secure foundation"
      description="New users are registered with the standard user role, while admin access stays protected on the server."
      title="Create your account."
    >
      <div>
          <span className="card-tag">Register</span>
          <h2>Get started</h2>
          <p className="muted">Set up your account and jump into the dashboard.</p>

          <form className="form" onSubmit={handleSubmit}>
            <FormField
              autoComplete="name"
              error={fieldErrors.name}
              label="Name"
              name="name"
              onBlur={handleBlur}
              onChange={handleChange}
              placeholder="Jane Doe"
              value={formData.name}
            />

            <FormField
              autoComplete="email"
              error={fieldErrors.email}
              label="Email"
              name="email"
              onBlur={handleBlur}
              onChange={handleChange}
              placeholder="you@example.com"
              type="email"
              value={formData.email}
            />

            <FormField
              autoComplete="new-password"
              error={fieldErrors.password}
              hint={passwordHint}
              label="Password"
              name="password"
              onBlur={handleBlur}
              onChange={handleChange}
              placeholder="Choose a strong password"
              type="password"
              value={formData.password}
            />

            {error ? <Alert message={error} title="Unable to register" variant="error" /> : null}

            <button className="button button-full" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p className="inline-note">
            Already registered? <Link to="/login">Sign in instead</Link>
          </p>
      </div>
    </AuthLayout>
  );
}

export default Register;
