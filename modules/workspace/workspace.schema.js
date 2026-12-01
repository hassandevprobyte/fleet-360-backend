const Joi = require("../../config/joi");

// Constants
const { CURRENCY, DEPRECIATION, LOCALES, STATUSES, TIMEZONE, WORKSPACE_ROLES } = require("../../common/constants");

exports.getWorkspaceById = Joi.objectId().required();

const memberSchema = Joi.object({
  user: Joi.objectId(),
  role: Joi.string().valid(...Object.values(WORKSPACE_ROLES)),
  assignedAt: Joi.date().default(new Date()),
});

exports.baseSchema = Joi.object({
  title: Joi.string().trim().lowercase().min(2).max(255),
  description: Joi.string().trim().lowercase().max(1000),
  color: Joi.string().trim().lowercase().min(2).max(255),
  status: Joi.string().valid(...Object.values(STATUSES.WORKSPACE)),
  members: Joi.array().items(memberSchema).unique("user"),
  settings: Joi.object({
    timezone: Joi.string().valid(...Object.values(TIMEZONE)),
    currency: Joi.string().valid(...Object.values(CURRENCY)),
    locale: Joi.string().valid(...Object.values(LOCALES)),
    depreciation: Joi.object({
      method: Joi.string().valid(...Object.values(DEPRECIATION.METHODS).map((method) => method.VALUE)),
      rate: Joi.number().min(0).max(100),
      units: Joi.number().min(0),
    }),
  }),
});

exports.createWorkspace = exports.baseSchema
  .fork(["members"], (field) => field.required())
  .append({
    members: Joi.array()
      .items(memberSchema.fork(["user", "role"], (field) => field.required()))
      .min(1)
      .unique("user")
      .required(),
  })
  .fork("title", (schema) => schema.default("untitled"))
  .fork("status", (schema) => schema.default(STATUSES.WORKSPACE.ACTIVE))
  .fork("settings.timezone", (schema) => schema.default(TIMEZONE.UTC))
  .fork("settings.currency", (schema) => schema.default(CURRENCY.USD))
  .fork("settings.locale", (schema) => schema.default(LOCALES.EN_US));

exports.updateWorkspace = exports.baseSchema.append({ id: Joi.objectId().required() });
