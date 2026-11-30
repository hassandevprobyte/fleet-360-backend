const Joi = require("../../config/joi");

// Constants
const { DEPRECIATION } = require("../../common/constants");

exports.getDepreciationById = Joi.objectId().required();

exports.baseSchema = Joi.object({
  workspace: Joi.objectId(),
  vehicle: Joi.objectId(),
  method: Joi.string().valid(...Object.values(DEPRECIATION.METHODS).map((method) => method.VALUE)),
  year: Joi.number().min(1000).max(9999),
  salvageValue: Joi.number().min(0),
  purchaseValue: Joi.number().min(0),
  bookValue: Joi.number().min(0),
  depreciationExpense: Joi.number().min(0),
  accumulatedDepreciation: Joi.number().min(0),
  remainingUsefulLife: Joi.number().min(0),
});

exports.createDepreciation = exports.baseSchema.fork(["workspace", "vehicle", "method"], (schema) => schema.required());

exports.updateDepreciation = exports.baseSchema.append({ id: Joi.objectId().required() });
