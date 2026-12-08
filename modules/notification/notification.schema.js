const Joi = require("../../config/joi");

// Constants
const { TYPES } = require("../../common/constants");

exports.getNotificationById = Joi.objectId().required();

exports.baseSchema = Joi.object({
  workspace: Joi.objectId(),
  user: Joi.objectId(),
  type: Joi.string().valid(...Object.values(TYPES.NOTIFICATION)),
  title: Joi.string().trim().lowercase().min(2).max(255),
  content: Joi.string().trim().lowercase().max(1000),
  actionLinks: Joi.array()
    .items(
      Joi.object({
        label: Joi.string().trim().lowercase().min(2).max(255),
        url: Joi.string().uri(),
      }),
    )
    .max(3),
  readAt: Joi.date(),
  expiresAt: Joi.date(),
  metadata: Joi.object(),
  createdBy: Joi.objectId(),
});

exports.createNotification = exports.baseSchema.fork(["user", "type", "title", "createdBy"], (schema) => schema.required()).fork("metadata", (schema) => schema.default({}));

exports.updateNotification = exports.baseSchema
  .append({
    id: Joi.objectId().required(),
    removedAttachments: Joi.array().items(Joi.objectId()).unique(),
  })
  .fork(["createdBy"], (schema) => schema.strip());

exports.markNotificationsAsRead = Joi.object({
  user: Joi.objectId().required(),
  ids: Joi.array().items(Joi.objectId().required()).max(100),
  workspace: Joi.objectId().optional(),
});
