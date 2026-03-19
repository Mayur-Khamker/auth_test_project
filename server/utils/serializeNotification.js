const destinationByType = {
  "goal-deadline": "/goals",
  "habit-missed": "/habits",
  "task-deadline": "/tasks",
};

const serializeNotification = (notification) => ({
  id: String(notification._id || notification.id),
  type: notification.type,
  title: notification.title,
  message: notification.message,
  destination: destinationByType[notification.type] || "/dashboard",
  eventDate: notification.eventDate || null,
  isRead: Boolean(notification.isRead),
  readAt: notification.readAt || null,
  resourceType: notification.resourceType,
  resourceId: String(notification.resourceId),
  createdAt: notification.createdAt,
  updatedAt: notification.updatedAt,
});

module.exports = serializeNotification;
