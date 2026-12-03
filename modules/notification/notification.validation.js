const Boom = require("@hapi/boom");

// Repositories
const notificationRepository = require("./notification.repository");

// Common
const { MESSAGE } = require("../../common/constants");

exports.throwErrorIfNotificationDoesNotExist = async (notificationId) => {
  const notification = await notificationRepository.getNotificationById(notificationId);

  if (!notification) {
    throw Boom.badRequest(MESSAGE.error.notification.notFound);
  }

  return notification;
};

exports.throwErrorIfNotificationRecepientDoesNotExist = async (notificationId, recipientId) => {
  const notification = await notificationRepository.getNotificationByIdAndRecipientId(notificationId, recipientId);

  if (!notification) {
    throw Boom.badRequest(MESSAGE.error.notification.notFound);
  }

  return notification;
};

exports.throwErrorIfNotificationIsMarkedAsRead = async (notificationId, recipientId) => {
  const notification = await notificationRepository.getNotificationByIdAndRecipientId(notificationId, recipientId);

  const recipient = notification?.recipients.find((recipient) => String(recipient?.user?._id) === String(recipientId));

  if (!recipient) {
    throw Boom.badRequest(MESSAGE.error.notification.notFound);
  }

  if (recipient.isRead) {
    throw Boom.badRequest(MESSAGE.error.notification.alreadyRead);
  }

  return notification;
};
