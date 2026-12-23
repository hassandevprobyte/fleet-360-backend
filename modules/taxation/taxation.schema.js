const Joi = require("../../config/joi");

exports.getTaxationById = Joi.object({
  workspace: Joi.objectId().required(),
  id: Joi.objectId().required(),
});

exports.baseSchema = Joi.object({
  workspace: Joi.objectId(),
  vehicle: Joi.objectId(),
  challanNumber: Joi.string().trim(),
  jurisdiction: Joi.objectId(),
  startDate: Joi.date(),
  endDate: Joi.date(),
  filingDate: Joi.date(),
  amount: Joi.number().min(0),
  notes: Joi.string().trim().empty(""),
  createdBy: Joi.objectId(),
});

exports.createTaxation = exports.baseSchema.fork(["workspace", "vehicle", "challanNumber", "startDate", "endDate", "amount", "createdBy"], (schema) => schema.required());

exports.updateTaxation = exports.baseSchema
  .append({
    id: Joi.objectId().required(),
    removedDocuments: Joi.array().items(Joi.objectId()).unique(),
  })
  .fork(["createdBy"], (schema) => schema.strip());
