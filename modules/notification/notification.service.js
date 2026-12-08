const lodash = require("lodash");

// Service
const attachmentService = require("../attachment/attachment.service");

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
const { MODELS } = require("../../common/constants");
const validators = require("../../common/validators");
const normalizeToArray = require("../../common/utils/normalizeToArray");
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

exports.getUnreadNotificationsCount = async (filters) => {
  return notificationRepository.getNotificationCount({
    ...filters,
    readAt: null,
  });
};

exports.createNotification = async (payload, attachmentPayload) => {
  try {
    const validatedPayload = joi.validate(payload, joiSchema.createNotification);

    await Promise.all([userValidation.throwErrorIfUserDoesNotExist(validatedPayload.createdBy), userValidation.throwErrorIfUserDoesNotExist(validatedPayload.user)]);

    if (validatedPayload.workspace) {
      await Promise.all([
        workspaceValidation.throwErrorIfWorkspaceDoesNotExist(validatedPayload.workspace),
        workspaceValidation.throwErrorIfWorkspaceUserDoesNotExist(validatedPayload.workspace, validatedPayload.user),
      ]);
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

    if (validatedPayload.type && validatedPayload.type !== existingNotification?.type) {
      updatePayload.type = validatedPayload.type;
    }

    if (validatedPayload.title && validatedPayload.title !== existingNotification?.title) {
      updatePayload.title = validatedPayload.title;
    }

    if (validatedPayload.content && validatedPayload.content !== existingNotification?.content) {
      updatePayload.content = validatedPayload.content;
    }

    if (validatedPayload.actionLinks && !lodash.isEqual(validatedPayload.actionLinks, existingNotification?.actionLinks)) {
      updatePayload.actionLinks = validatedPayload.actionLinks;
    }

    if (validatedPayload.readAt && !validators.isSameDay(validatedPayload.readAt, existingNotification?.readAt)) {
      updatePayload.readAt = validatedPayload.readAt;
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

exports.markNotificationsAsRead = async (payload) => {
  const validatedPayload = joi.validate(payload, joiSchema.markNotificationsAsRead);

  const notificationIds = normalizeToArray(validatedPayload.ids);
  const workspaceId = validatedPayload.workspace || null;

  await userValidation.throwErrorIfUserDoesNotExist(validatedPayload.user);

  if (workspaceId) {
    await workspaceValidation.throwErrorIfWorkspaceUserDoesNotExist(workspaceId, validatedPayload.user);
  }

  await notificationValidation.throwErrorIfAnyNotificationDoesNotExistInContext(notificationIds, validatedPayload.user, workspaceId);
  await notificationValidation.throwErrorIfAnyNotificationIsMarkedAsRead(notificationIds);

  const updateFilters = {
    _id: { $in: notificationIds },
    user: validatedPayload.user,
    workspace: workspaceId,
    readAt: null,
  };

  return notificationRepository.updateBulkNotifications(updateFilters, {
    $set: { readAt: new Date() },
  });
};

exports.deleteNotification = async (notificationId) => {
  joi.validate(notificationId, joiSchema.getNotificationById);

  await notificationValidation.throwErrorIfNotificationDoesNotExist(notificationId);
  await attachmentService.deleteAttachmentsByResource(MODELS.NOTIFICATION, notificationId);
  await notificationRepository.deleteNotificationById(notificationId);

  return { deletedId: notificationId };
};
