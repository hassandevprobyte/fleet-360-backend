const Boom = require("@hapi/boom");

// Repositories
const notificationRepository = require("./notification.repository");

// Common
const { MESSAGE } = require("../../common/constants");

exports.throwErrorIfNotificationDoesNotExist = async (notificationId) => {
  const notification = await notificationRepository.getNotificationById(notificationId);

  if (!notification) {
    throw Boom.notFound(MESSAGE.error.notification.notFound);
  }

  return notification;
};

exports.throwErrorIfAnyNotificationDoesNotExist = async (notificationIds) => {
  const notifications = await notificationRepository.getNotificationByIds(notificationIds);

  if (notifications.length !== notificationIds.length) {
    throw Boom.notFound(MESSAGE.error.notification.notFound);
  }

  return notifications;
};

exports.throwErrorIfNotificationUserDoesNotExist = async (notificationId, userId) => {
  const notification = await notificationRepository.getNotificationByIdAnduserId(notificationId, userId);

  if (!notification) {
    throw Boom.notFound(MESSAGE.error.notification.notFound);
  }

  return notification;
};

exports.throwErrorIfAnyNotificationUserDoesNotExist = async (notificationIds, userId) => {
  const notifications = await notificationRepository.getNotificationsByIdsAndUserId(notificationIds, userId);

  if (notifications.length !== notificationIds.length) {
    throw Boom.notFound(MESSAGE.error.notification.notFound);
  }

  return notifications;
};

exports.throwErrorIfNotificationIsMarkedAsRead = async (notificationId) => {
  const notification = await notificationRepository.getNotificationById(notificationId);

  if (notification.readAt) {
    throw Boom.badRequest(MESSAGE.error.notification.alreadyRead);
  }

  return notification;
};

exports.throwErrorIfAnyNotificationIsMarkedAsRead = async (notificationIds) => {
  const notifications = await notificationRepository.getNotificationByIds(notificationIds);

  if (notifications.length !== notificationIds.length) {
    throw Boom.badRequest(MESSAGE.error.notification.notFound);
  }

  if (notifications.some(({ readAt }) => readAt)) {
    throw Boom.badRequest(MESSAGE.error.notification.alreadyRead);
  }

  return notifications;
};

exports.throwErrorIfAnyNotificationWorkspaceDoesNotExist = async (notificationIds, workspaceId) => {
  const notifications = await notificationRepository.getNotificationsByIdsAndWorkspaceId(notificationIds, workspaceId);

  if (notifications.length !== notificationIds.length) {
    throw Boom.notFound(MESSAGE.error.notification.notFound);
  }

  return notifications;
};

exports.throwErrorIfNotificationDoesNotExistInContext = async (notificationId, userId, workspaceId) => {
  const notification = await notificationRepository.getNotificationInContext(notificationId, userId, workspaceId);

  if (!notification) {
    throw Boom.notFound(MESSAGE.error.notification.notFound);
  }

  return notification;
};

exports.throwErrorIfAnyNotificationDoesNotExistInContext = async (notificationIds, userId, workspaceId) => {
  const notifications = await notificationRepository.getNotificationsInContext(notificationIds, userId, workspaceId);
  console.log(notifications);

  if (notifications.length !== notificationIds.length) {
    throw Boom.notFound(MESSAGE.error.notification.notFound);
  }

  return true;
};
