import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import Alert from "../components/Alert";
import AuthLayout from "../components/AuthLayout";
import FormField from "../components/FormField";
import useAuth from "../hooks/useAuth";
import { validateLoginForm } from "../utils/validation";

const mapFieldErrors = (details = []) =>
  details.reduce((errors, item) => {
    if (item.field) {
      errors[item.field] = item.message;
    }

    return errors;
  }, {});

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectPath = location.state?.from?.pathname || "/dashboard";

  const [formData, setFormData] = useState({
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
    const validationErrors = validateLoginForm(nextValues);

    setFieldErrors((current) => ({
      ...current,
      [event.target.name]: validationErrors[event.target.name] || "",
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validateLoginForm(formData);

    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }

    setError("");
    setIsSubmitting(true);

    try {
      const response = await login(formData);
      const userRole = response.data?.user?.role || "user";
      const nextPath = redirectPath === "/admin" && userRole !== "admin" ? "/dashboard" : redirectPath;
      navigate(nextPath, { replace: true });
    } catch (apiError) {
      setFieldErrors(mapFieldErrors(apiError.details));
      setError(apiError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      badge="Secure access, built cleanly"
      title="Sign in to your workspace."
    >
      <div>
          <span className="card-tag">Login</span>
          <h2>Welcome back</h2>
          <p className="muted">Use your email and password to continue.</p>

          <form className="form" onSubmit={handleSubmit}>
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
              autoComplete="current-password"
              error={fieldErrors.password}
              label="Password"
              name="password"
              onBlur={handleBlur}
              onChange={handleChange}
              placeholder="Enter your password"
              type="password"
              value={formData.password}
            />

            {error ? <Alert message={error} title="Unable to sign in" variant="error" /> : null}

            <button className="button button-full" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <p className="inline-note">
            Need an account? <Link to="/register">Create one</Link>
          </p>
      </div>
    </AuthLayout>
  );
}

export default Login;
