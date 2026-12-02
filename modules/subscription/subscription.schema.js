const Joi = require("../../config/joi");

// Constants
const { CURRENCY, SUBSCRIPTION, TYPES } = require("../../common/constants");

exports.getSubscriptionById = Joi.objectId().required();

exports.baseSchema = Joi.object({
  title: Joi.string().trim().lowercase().min(2).max(255),
  description: Joi.string().trim().lowercase().max(1000),
  pricing: Joi.array()
    .items(
      Joi.object({
        amount: Joi.number().min(0).required(),
        currency: Joi.string().valid(...Object.values(CURRENCY)),
        interval: Joi.string().valid(...Object.values(SUBSCRIPTION.INTERVALS)),
      }),
    )
    .min(1),
  discount: Joi.object({
    type: Joi.string().valid(...Object.values(TYPES.SUBSCRIPTION_DISCOUNT)),
    value: Joi.number().min(0),
    startDate: Joi.date(),
    endDate: Joi.date().min(Joi.ref("startDate")),
  }),
  limits: Joi.object({
    vehicle: Joi.number().min(0),
    maintenance: Joi.number().min(0),
    insurance: Joi.number().min(0),
    taxation: Joi.number().min(0),
    depreciation: Joi.number().min(0),
  }),
  isActive: Joi.boolean(),
  isPopular: Joi.boolean(),
  metadata: Joi.object(),
  createdBy: Joi.objectId(),
});

exports.createSubscription = exports.baseSchema
  .fork(["title", "createdBy"], (schema) => schema.required())
  .fork("isActive", (schema) => schema.default(true))
  .fork("isPopular", (schema) => schema.default(false))
  .fork("metadata", (schema) => schema.default({}));

exports.updateSubscription = exports.baseSchema
  .append({
    id: Joi.objectId().required(),
  })
  .fork(["createdBy"], (schema) => schema.strip());
