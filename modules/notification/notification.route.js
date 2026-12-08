const express = require("express");
const router = express.Router();

// Config
const env = require("../../config/env");

// Common
const { MIME_TYPES } = require("../../common/constants");

// Controllers
const notificationController = require("./notification.controller");

// Middlewares
const uploadMiddleware = require("../../middleware/uploadMiddleware");

const upload = uploadMiddleware({
  destination: `${env.UPLOAD.DIRECTORY}/notification`,
  uploadType: "fields",
  field: [{ name: "attachments", maxCount: 10 }],
  allowedMimeTypes: [...MIME_TYPES.IMAGES],
});

router.route("/").get(notificationController.getNotificationWithPagination).post(upload, notificationController.createNotification);
router.route("/read").patch(notificationController.markNotificationsAsRead);
router.route("/count-unread").get(notificationController.getUnreadNotificationsCount);
router.route("/all").get(notificationController.getAllNotifications);
router.route("/:id").get(notificationController.getNotificationById).patch(upload, notificationController.updateNotification).delete(notificationController.deleteNotification);

module.exports = router;
