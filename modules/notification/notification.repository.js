const Notification = require("./notification.model");

const POPULATION_PIPELINE = [{ path: "workspace" }, { path: "user" }, { path: "attachments" }, { path: "createdBy" }];

exports.getAllNotifications = async (filters) => {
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

exports.getNotificationByIds = async (notificationIds) => {
  return Notification.find({ _id: { $in: notificationIds } });
};

exports.getNotificationByIdAnduserId = async (notificationId, userId) => {
  return Notification.findOne({ _id: notificationId, user: userId }).populate(POPULATION_PIPELINE).lean();
};

exports.getNotificationsByIdsAndUserId = async (notificationIds, userId) => {
  return Notification.findOne({ _id: { $in: notificationIds }, user: userId })
    .populate(POPULATION_PIPELINE)
    .lean();
};

exports.getNotificationsByIdsAndWorkspaceId = async (notificationIds, workspaceId) => {
  return Notification.findOne({ _id: { $in: notificationIds }, workspace: workspaceId })
    .populate(POPULATION_PIPELINE)
    .lean();
};

exports.getNotificationInContext = async (notificationId, userId, workspaceId) => {
  return Notification.findOne({ _id: notificationId, user: userId, workspace: workspaceId }).populate(POPULATION_PIPELINE).lean();
};

exports.getNotificationsInContext = async (notificationIds, userId, workspaceId) => {
  return Notification.find({ _id: { $in: notificationIds }, user: userId, workspace: workspaceId })
    .populate(POPULATION_PIPELINE)
    .lean();
};

exports.createNotification = async (payload) => {
  return Notification.create(payload);
};

exports.updateNotificationById = async (notificationId, payload) => {
  return Notification.findByIdAndUpdate(notificationId, payload, { returnDocument: "after" });
};

exports.updateBulkNotifications = async (filters, payload) => {
  return Notification.updateMany(filters, payload);
};

exports.deleteNotificationById = async (notificationId) => {
  return Notification.findByIdAndDelete(notificationId);
};
