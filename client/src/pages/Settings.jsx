import { useEffect, useState } from "react";

import Alert from "../components/Alert";
import DashboardCard from "../components/DashboardCard";
import ToggleField from "../components/ToggleField";
import useAuth from "../hooks/useAuth";
import { getUserSettings, updateUserSettings } from "../services/userService";

const defaultSettings = {
  account: {
    dashboardDensity: "comfortable",
    language: "en",
    timezone: "UTC",
  },
  notifications: {
    emailUpdates: true,
    securityAlerts: true,
    weeklySummary: false,
  },
};

function Settings() {
  const { setNotice } = useAuth();
  const [settings, setSettings] = useState(defaultSettings);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const isDisabled = isLoading || isSaving;

  useEffect(() => {
    let isMounted = true;

    const loadSettings = async () => {
      try {
        const response = await getUserSettings();

        if (!isMounted) {
          return;
        }

        setSettings(response.data.settings);
      } catch (apiError) {
        if (isMounted) {
          setError(apiError.message);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadSettings();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleToggleChange = (event) => {
    const { checked, name } = event.target;
    const [section, key] = name.split(".");

    setSettings((current) => ({
      ...current,
      [section]: {
        ...current[section],
        [key]: checked,
      },
    }));
  };

  const handleSelectChange = (event) => {
    const { name, value } = event.target;
    const [section, key] = name.split(".");

    setSettings((current) => ({
      ...current,
      [section]: {
        ...current[section],
        [key]: value,
      },
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSaving(true);
    setError("");

    try {
      const response = await updateUserSettings(settings);
      setSettings(response.data.settings);
      setNotice({
        type: "success",
        message: response.message || "Settings updated successfully.",
      });
    } catch (apiError) {
      setError(apiError.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form className="dashboard-page dashboard-grid" onSubmit={handleSubmit}>
      <DashboardCard eyebrow="Settings" title="Notification preferences">
        {isLoading ? <p className="message info">Loading your settings...</p> : null}
        <div className="form">
          <ToggleField
            checked={settings.notifications.emailUpdates}
            description="Receive product updates and platform improvements."
            disabled={isDisabled}
            label="Email updates"
            name="notifications.emailUpdates"
            onChange={handleToggleChange}
          />
          <ToggleField
            checked={settings.notifications.securityAlerts}
            description="Get notified when important security events happen."
            disabled={isDisabled}
            label="Security alerts"
            name="notifications.securityAlerts"
            onChange={handleToggleChange}
          />
          <ToggleField
            checked={settings.notifications.weeklySummary}
            description="Send a weekly summary of your account activity."
            disabled={isDisabled}
            label="Weekly summary"
            name="notifications.weeklySummary"
            onChange={handleToggleChange}
          />
        </div>
      </DashboardCard>

      <DashboardCard eyebrow="Workspace" title="Account preferences">
        <div className="form">
          <label className="field">
            <span>Dashboard density</span>
            <select
              className="select-field"
              disabled={isDisabled}
              name="account.dashboardDensity"
              onChange={handleSelectChange}
              value={settings.account.dashboardDensity}
            >
              <option value="comfortable">Comfortable</option>
              <option value="compact">Compact</option>
            </select>
          </label>
          <label className="field">
            <span>Language</span>
            <select
              className="select-field"
              disabled={isDisabled}
              name="account.language"
              onChange={handleSelectChange}
              value={settings.account.language}
            >
              <option value="en">English</option>
              <option value="hi">Hindi</option>
            </select>
          </label>
          <label className="field">
            <span>Timezone</span>
            <select
              className="select-field"
              disabled={isDisabled}
              name="account.timezone"
              onChange={handleSelectChange}
              value={settings.account.timezone}
            >
              <option value="UTC">UTC</option>
              <option value="Asia/Kolkata">Asia/Kolkata</option>
              <option value="America/New_York">America/New_York</option>
            </select>
          </label>
          {error ? <Alert message={error} title="Unable to save settings" variant="error" /> : null}
          <button className="button" type="submit" disabled={isDisabled}>
            {isSaving ? "Saving..." : "Save settings"}
          </button>
        </div>
      </DashboardCard>
    </form>
  );
}

export default Settings;
