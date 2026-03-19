import { useEffect, useState } from "react";

import Alert from "../components/Alert";
import DashboardCard from "../components/DashboardCard";
import EmptyState from "../components/EmptyState";
import { getUserActivity } from "../services/userService";
import { formatDate, formatDateTime } from "../utils/formatters";

function Activity() {
  const [activity, setActivity] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const loadActivity = async () => {
      try {
        const response = await getUserActivity();

        if (!isMounted) {
          return;
        }

        setActivity(response.data.activity);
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

    loadActivity();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="dashboard-page">
      <section className="dashboard-stats">
        <DashboardCard eyebrow="Activity" title="Login history">
          {isLoading ? <p className="message info">Loading account activity...</p> : null}
          {error ? <Alert message={error} title="Unable to load activity" variant="error" /> : null}
          {activity ? (
            <div className="stat-grid">
              <div className="stat-item">
                <strong>Last login</strong>
                <span>{formatDateTime(activity.lastLoginAt)}</span>
              </div>
              <div className="stat-item">
                <strong>Last IP</strong>
                <span>{activity.lastLoginIp}</span>
              </div>
              <div className="stat-item">
                <strong>Member since</strong>
                <span>{formatDate(activity.accountCreatedAt)}</span>
              </div>
            </div>
          ) : null}
        </DashboardCard>
      </section>

      <DashboardCard eyebrow="Sessions" title="Recent sign-ins">
        {activity?.loginHistory?.length ? (
          <div className="activity-list">
            {activity.loginHistory.map((entry) => (
              <article className="activity-item" key={entry.id}>
                <div>
                  <strong>{formatDateTime(entry.loggedInAt)}</strong>
                  <span>{entry.userAgent}</span>
                </div>
                <span>{entry.ipAddress}</span>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState
            description="Your recent sign-ins will appear here once activity is recorded."
            title="No activity yet"
          />
        )}
      </DashboardCard>
    </div>
  );
}

export default Activity;

