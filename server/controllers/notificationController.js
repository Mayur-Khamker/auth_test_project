const Notification = require("../models/Notification");
const { sendSuccess } = require("../utils/apiResponse");
const asyncHandler = require("../utils/asyncHandler");
const { syncNotificationsForUser } = require("../utils/notificationSync");
const serializeNotification = require("../utils/serializeNotification");

const getNotifications = asyncHandler(async (req, res) => {
  const notifications = await syncNotificationsForUser(req.user._id);
  const unreadCount = notifications.filter((notification) => !notification.isRead).length;

  sendSuccess(res, {
    message: "Notifications fetched successfully",
    data: {
      notifications: notifications.map((notification) => serializeNotification(notification)),
      unreadCount,
    },
  });
});

const markNotificationsRead = asyncHandler(async (req, res) => {
  const notificationIds = Array.isArray(req.body?.notificationIds) ? req.body.notificationIds : [];
  const filter = {
    isRead: false,
    userId: req.user._id,
  };

  if (notificationIds.length > 0) {
    filter._id = {
      $in: notificationIds,
    };
  }

  await Notification.updateMany(filter, {
    $set: {
      isRead: true,
      readAt: new Date(),
    },
  });

  const unreadCount = await Notification.countDocuments({
    isRead: false,
    userId: req.user._id,
  });

  sendSuccess(res, {
    message:
      notificationIds.length > 0
        ? "Selected notifications marked as read"
        : "All notifications marked as read",
    data: {
      unreadCount,
    },
  });
});

module.exports = {
  getNotifications,
  markNotificationsRead,
};
