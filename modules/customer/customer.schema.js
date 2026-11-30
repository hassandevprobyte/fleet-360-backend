const Joi = require("../../config/joi");

// Common
const { TYPES } = require("../../common/constants");

exports.getCustomerById = Joi.object({
  workspace: Joi.objectId().required(),
  id: Joi.objectId().required(),
});

exports.baseSchema = Joi.object({
  workspace: Joi.objectId(),
  title: Joi.string().trim().lowercase(),
  email: Joi.string().email(),
  phone: Joi.string(),
  address: Joi.array().items(
    Joi.object({
      addressLine1: Joi.string().trim().lowercase().required(),
      addressLine2: Joi.string().trim().lowercase(),
      city: Joi.string().trim().lowercase().required(),
      state: Joi.string().trim().lowercase().required(),
      zipCode: Joi.string().trim().required(),
      type: Joi.string()
        .valid(...Object.values(TYPES.CUSTOMER_ADDRESS))
        .required(),
    }),
  ),
  isActive: Joi.boolean(),
  createdBy: Joi.objectId(),
});

exports.createCustomer = exports.baseSchema.fork(["workspace", "title", "createdBy"], (schema) => schema.required()).fork("isActive", (schema) => schema.default(true));

exports.updateCustomer = exports.baseSchema
  .append({
    id: Joi.objectId().required(),
    removedAvatar: Joi.objectId(),
  })
  .fork(["workspace", "createdBy"], (schema) => schema.strip());
