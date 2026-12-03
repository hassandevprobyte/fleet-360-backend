const express = require("express");
const router = express.Router();

// Controllers
const notificationController = require("./notification.controller");

// Middlewares
const uploadMiddleware = require("../../middleware/uploadMiddleware");

const upload = uploadMiddleware({
  destination: "public/uploads/notification",
  uploadType: "fields",
  field: [{ name: "attachments", maxCount: 10 }],
});

router.route("/").get(notificationController.getNotificationWithPagination).post(upload, notificationController.createNotification);
router.route("/all").get(notificationController.getAllNotification);
router.route("/:id").get(notificationController.getNotificationById).patch(upload, notificationController.updateNotification).delete(notificationController.deleteNotification);

module.exports = router;
