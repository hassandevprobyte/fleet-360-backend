const Joi = require("../../config/joi");

// Constants
const { NOTIFICATION, TYPES } = require("../../common/constants");

exports.getNotificationById = Joi.objectId().required();

exports.baseSchema = Joi.object({
  scope: Joi.string().valid(...Object.values(NOTIFICATION.SCOPE)),
  workspace: Joi.objectId(),
  recipients: Joi.array().items(
    Joi.object({
      user: Joi.objectId().required(),
      isRead: Joi.boolean().default(false),
      readAt: Joi.date(),
      isDeleted: Joi.boolean().default(false),
      deletedAt: Joi.date(),
    }),
  ),
  type: Joi.string().valid(...Object.values(TYPES.NOTIFICATION)),
  title: Joi.string().trim().lowercase().min(2).max(255),
  content: Joi.string().trim().lowercase().max(1000),
  actionLink: Joi.string().uri(),
  expiresAt: Joi.date(),
  createdBy: Joi.objectId(),
  metadata: Joi.object(),
});

exports.createNotification = exports.baseSchema
  .fork(["scope", "type", "title", "content", "createdBy"], (schema) => schema.required())
  .fork("metadata", (schema) => schema.default({}));

exports.updateNotification = exports.baseSchema
  .append({
    id: Joi.objectId().required(),
    removedAttachments: Joi.array().items(Joi.objectId()).unique(),
  })
  .fork(["createdBy"], (schema) => schema.strip());

exports.markNotificationAsRead = Joi.object({
  workspace: Joi.objectId().required(),
  user: Joi.objectId().required(),
  id: Joi.objectId().required(),
});
