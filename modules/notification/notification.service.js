const lodash = require("lodash");

// Repositories
const notificationRepository = require("./notification.repository");

// Validations
const joi = require("../../config/joi");
const joiSchema = require("./notification.schema");
const notificationValidation = require("./notification.validation");
const userValidation = require("../user/user.validation");
const workspaceValidation = require("../workspace/workspace.validation");

// Helpers
const attachmentHelpers = require("../attachment/attachment.helper");

// Common
const { MODELS, NOTIFICATION } = require("../../common/constants");
const validators = require("../../common/validators");
const removeUploadedFiles = require("../../common/utils/removeUploadedFiles");

exports.getAllNotifications = async (filters) => {
  return notificationRepository.getAllNotifications(filters);
};

exports.getNotificationWithPagination = async (payload) => {
  const { filters, page, pageSize, sort } = payload;
  const offset = (page - 1) * pageSize;

  const [notification, totalCount] = await Promise.all([
    notificationRepository.getNotificationWithPagination(filters, offset, pageSize, sort),
    notificationRepository.getNotificationCount(filters),
  ]);

  const meta = { totalCount, totalPages: Math.ceil(totalCount / pageSize), page, pageSize };
  return { data: notification, meta };
};

exports.getNotificationById = async (notificationId) => {
  joi.validate(notificationId, joiSchema.getNotificationById);

  return notificationValidation.throwErrorIfNotificationDoesNotExist(notificationId);
};

exports.createNotification = async (payload, attachmentPayload) => {
  try {
    const validatedPayload = joi.validate(payload, joiSchema.createNotification);

    await userValidation.throwErrorIfUserDoesNotExist(validatedPayload.createdBy);

    if (validatedPayload.workspace) {
      await workspaceValidation.throwErrorIfWorkspaceDoesNotExist(validatedPayload.workspace);
    }

    if (validatedPayload.recipients.length) {
      const recipients = validatedPayload.recipients.map((recipient) => recipient.user);
      await userValidation.throwErrorIfAnyUserDoesNotExist(recipients);
    }

    const notification = await notificationRepository.createNotification(validatedPayload);

    const updatePayload = {};
    if (attachmentPayload?.attachments?.length) {
      await attachmentHelpers.buildAttachmentUpdate({
        update: updatePayload,
        field: "attachments",
        resource: MODELS.NOTIFICATION,
        resourceId: notification._id,
        files: attachmentPayload?.attachments,
        uploadedBy: attachmentPayload?.uploadedBy,
      });
    }

    if (!Object.keys(updatePayload).length) return notification;

    return notificationRepository.updateNotificationById(notification._id, updatePayload);
  } catch (error) {
    await removeUploadedFiles({ files: attachmentPayload });
    throw error;
  }
};

exports.updateNotification = async (payload, attachmentPayload) => {
  try {
    const validatedPayload = joi.validate(payload, joiSchema.updateNotification);

    const existingNotification = await notificationValidation.throwErrorIfNotificationDoesNotExist(validatedPayload.id);
    const updatePayload = {};

    if (validatedPayload.scope && validatedPayload.scope !== existingNotification?.scope) {
      updatePayload.scope = validatedPayload.scope;
    }

    if (validatedPayload.recipients && !lodash.isEqual(validatedPayload.recipients, existingNotification?.recipients)) {
      updatePayload.recipients = validatedPayload.recipients;
    }

    if (validatedPayload.type && validatedPayload.type !== existingNotification?.type) {
      updatePayload.type = validatedPayload.type;
    }

    if (validatedPayload.title && validatedPayload.title !== existingNotification?.title) {
      updatePayload.title = validatedPayload.title;
    }

    if (validatedPayload.content && validatedPayload.content !== existingNotification?.content) {
      updatePayload.content = validatedPayload.content;
    }

    if (validatedPayload.actionLink && validatedPayload.actionLink !== existingNotification?.actionLink) {
      updatePayload.actionLink = validatedPayload.actionLink;
    }

    if (validatedPayload.expiresAt && !validators.isSameDay(validatedPayload.expiresAt, existingNotification?.expiresAt)) {
      updatePayload.expiresAt = validatedPayload.expiresAt;
    }

    if (validatedPayload.metadata && !lodash.isEqual(validatedPayload.metadata, existingNotification?.metadata)) {
      updatePayload.metadata = validatedPayload.metadata;
    }

    await attachmentHelpers.buildAttachmentUpdate({
      update: updatePayload,
      field: "attachments",
      resource: MODELS.NOTIFICATION,
      resourceId: existingNotification?._id,
      removedIds: validatedPayload.removedAttachments,
      files: attachmentPayload?.attachments,
      uploadedBy: attachmentPayload?.uploadedBy,
      existingIds: (existingNotification?.attachments || []).map((attachment) => String(attachment._id)),
    });

    if (!Object.keys(updatePayload).length) return existingNotification;

    return notificationRepository.updateNotificationById(validatedPayload.id, updatePayload);
  } catch (error) {
    await removeUploadedFiles({ files: attachmentPayload });
    throw error;
  }
};

exports.deleteNotification = async (notificationId) => {
  joi.validate(notificationId, joiSchema.getNotificationById);

  await notificationValidation.throwErrorIfNotificationDoesNotExist(notificationId);

  await notificationRepository.deleteNotificationById(notificationId);

  return { deletedId: notificationId };
};

exports.markNotificationAsRead = async (payload) => {
  const validatedPayload = joi.validate(payload, joiSchema.markNotificationAsRead);

  const notification = await notificationValidation.throwErrorIfNotificationDoesNotExist(validatedPayload.id);
  await notificationValidation.throwErrorIfNotificationRecepientDoesNotExist(validatedPayload.id, validatedPayload.user);
  await notificationValidation.throwErrorIfNotificationIsMarkedAsRead(validatedPayload.id, validatedPayload.user);

  if (notification.scope === NOTIFICATION.SCOPE.WORKSPACE) {
    await workspaceValidation.throwErrorIfWorkspaceUserDoesNotExist(notification?.workspace?._id, validatedPayload.user);
  }

  return notificationRepository.markNotificationAsRead(validatedPayload.id, validatedPayload.user);
};
