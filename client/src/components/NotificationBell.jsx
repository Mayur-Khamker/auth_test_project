import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import { getNotifications, markNotificationsRead } from "../services/notificationService";
import { formatDateTime } from "../utils/formatters";

const notificationLabels = {
  "goal-deadline": "Goal deadline",
  "habit-missed": "Habit reminder",
  "task-deadline": "Task deadline",
};

const pollIntervalMs = 60 * 1000;

function NotificationBell() {
  const navigate = useNavigate();
  const containerRef = useRef(null);
  const isMountedRef = useRef(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const applyNotificationsPayload = (payload) => {
    const nextNotifications = Array.isArray(payload?.data?.notifications)
      ? payload.data.notifications
      : [];

    setNotifications(nextNotifications);
    setUnreadCount(Number(payload?.data?.unreadCount || 0));
    setErrorMessage("");
  };

  const loadNotifications = async ({ silent = false } = {}) => {
    if (!silent) {
      setIsLoading(true);
    }

    try {
      const response = await getNotifications();

      if (!isMountedRef.current) {
        return;
      }

      applyNotificationsPayload(response);
    } catch (error) {
      if (!isMountedRef.current) {
        return;
      }

      if (!silent) {
        setErrorMessage(error.message || "Could not load notifications right now.");
      }
    } finally {
      if (isMountedRef.current && !silent) {
        setIsLoading(false);
      }
    }
  };

  useEffect(() => {
    isMountedRef.current = true;
    loadNotifications();

    const intervalId = window.setInterval(() => {
      loadNotifications({ silent: true });
    }, pollIntervalMs);

    return () => {
      isMountedRef.current = false;
      window.clearInterval(intervalId);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const handlePointerDown = (event) => {
      if (!containerRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const handleToggle = () => {
    const nextOpen = !isOpen;
    setIsOpen(nextOpen);

    if (nextOpen) {
      loadNotifications({ silent: notifications.length > 0 });
    }
  };

  const handleReadAction = async (notificationIds = []) => {
    setIsUpdating(true);

    try {
      const response = await markNotificationsRead(notificationIds);

      if (!isMountedRef.current) {
        return true;
      }

      const readAt = new Date().toISOString();
      const targetIds = new Set(notificationIds);

      setNotifications((currentNotifications) =>
        currentNotifications.map((notification) => {
          if (notificationIds.length === 0 || targetIds.has(notification.id)) {
            return {
              ...notification,
              isRead: true,
              readAt,
            };
          }

          return notification;
        }),
      );
      setUnreadCount(Number(response?.data?.unreadCount || 0));
      setErrorMessage("");
      return true;
    } catch (error) {
      if (!isMountedRef.current) {
        return false;
      }

      setErrorMessage(error.message || "Could not update notifications right now.");
      return false;
    } finally {
      if (isMountedRef.current) {
        setIsUpdating(false);
      }
    }
  };

  const handleNotificationClick = async (notification) => {
    if (!notification.isRead) {
      await handleReadAction([notification.id]);
    }

    setIsOpen(false);
    navigate(notification.destination || "/dashboard");
  };

  return (
    <div className="notification-shell" ref={containerRef}>
      <button
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-label="Open notifications"
        className={`icon-button notification-button ${isOpen ? "is-open" : ""}`}
        type="button"
        onClick={handleToggle}
      >
        <svg
          aria-hidden="true"
          className="notification-icon"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.8"
          viewBox="0 0 24 24"
        >
          <path d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2a2 2 0 0 1-.6 1.4L4 17h5" />
          <path d="M10 17a2 2 0 0 0 4 0" />
        </svg>
        <span className="notification-button-label">Notifications</span>
        {unreadCount > 0 ? (
          <span className="notification-badge" aria-label={`${unreadCount} unread notifications`}>
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        ) : null}
      </button>

      {isOpen ? (
        <div
          aria-label="Notifications"
          className="notification-panel"
          role="dialog"
        >
          <div className="notification-panel-head">
            <div>
              <strong>Notifications</strong>
              <span>
                {unreadCount > 0
                  ? `${unreadCount} unread`
                  : "All caught up"}
              </span>
            </div>

            {unreadCount > 0 ? (
              <button
                className="button ghost notification-mark-button"
                disabled={isUpdating}
                type="button"
                onClick={() => handleReadAction()}
              >
                {isUpdating ? "Saving..." : "Mark all read"}
              </button>
            ) : null}
          </div>

          {isLoading ? (
            <div className="notification-state">
              <span>Checking reminders...</span>
            </div>
          ) : errorMessage ? (
            <div className="notification-state error">
              <span>{errorMessage}</span>
            </div>
          ) : notifications.length > 0 ? (
            <div className="notification-list">
              {notifications.map((notification) => (
                <button
                  key={notification.id}
                  className={`notification-item ${notification.isRead ? "" : "is-unread"}`}
                  type="button"
                  onClick={() => handleNotificationClick(notification)}
                >
                  <div className="notification-item-head">
                    <strong>{notification.title}</strong>
                    {!notification.isRead ? <span className="notification-dot" /> : null}
                  </div>

                  <p>{notification.message}</p>

                  <div className="notification-meta">
                    <span className="notification-type">
                      {notificationLabels[notification.type] || "Notification"}
                    </span>
                    <time dateTime={notification.eventDate || notification.createdAt}>
                      {formatDateTime(notification.eventDate || notification.createdAt)}
                    </time>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="notification-state">
              <span>No notifications right now. Upcoming deadlines and reminders will appear here.</span>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}

export default NotificationBell;
