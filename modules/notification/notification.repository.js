const Notification = require("./notification.model");

const POPULATION_PIPELINE = [{ path: "workspace" }, { path: "recipients.user" }, { path: "attachments" }, { path: "resource.id" }, { path: "createdBy" }];

exports.getAllNotification = async (filters) => {
  return Notification.find(filters).sort({ createdAt: -1 }).populate(POPULATION_PIPELINE).lean();
};

exports.getNotificationWithPagination = async (filters, offset, pageSize, sort) => {
  return Notification.find(filters).skip(offset).limit(pageSize).sort(sort).populate(POPULATION_PIPELINE).lean();
};

exports.getNotificationCount = async (filters) => {
  return Notification.countDocuments(filters);
};

exports.getNotificationById = async (notificationId) => {
  return Notification.findById(notificationId).populate(POPULATION_PIPELINE).lean();
};

exports.getNotificationByIdAndRecipientId = async (notificationId, recipientId) => {
  return Notification.findOne({ _id: notificationId, "recipients.user": recipientId }).populate(POPULATION_PIPELINE).lean();
};

exports.createNotification = async (payload) => {
  return Notification.create(payload);
};

exports.updateNotificationById = async (notificationId, payload) => {
  return Notification.findByIdAndUpdate(notificationId, payload, { returnDocument: "after" });
};

exports.markNotificationAsRead = async (notificationId, recipientId) => {
  return Notification.updateOne({ _id: notificationId, "recipients.user": recipientId }, { $set: { "recipients.$.isRead": true, "recipients.$.readAt": new Date() } });
};

exports.deleteNotificationById = async (notificationId) => {
  return Notification.findByIdAndDelete(notificationId);
};
