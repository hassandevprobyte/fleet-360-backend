const Joi = require("../../config/joi");

// Constants
const { STATUSES } = require("../../common/constants");

exports.getVehicleById = Joi.object({
  workspace: Joi.objectId().required(),
  id: Joi.objectId().required(),
});

const userSchema = Joi.object({
  employeeId: Joi.string().trim().uppercase().min(2).max(255).required(),
  title: Joi.string().trim().lowercase().min(2).max(255).required(),
  licenseNumber: Joi.string().trim().max(255),
  licenseExpiry: Joi.date(),
});

exports.baseSchema = Joi.object({
  workspace: Joi.objectId(),
  make: Joi.objectId(),
  model: Joi.objectId(),
  year: Joi.number().min(1900).max(2100),
  type: Joi.objectId(),
  fuelType: Joi.objectId(),
  transmission: Joi.objectId(),
  customer: Joi.objectId(),
  user: Joi.when("status", {
    switch: [
      {
        is: STATUSES.VEHICLE.IN_HOUSE,
        then: Joi.forbidden(),
      },
      {
        is: STATUSES.VEHICLE.ASSIGNED,
        then: userSchema.required(),
      },
      {
        is: STATUSES.VEHICLE.IN_MAINTENANCE,
        then: userSchema.optional(),
      },
    ],
  }),
  color: Joi.string().lowercase().trim().min(3).max(255),
  licensePlate: Joi.string().trim().min(1).max(10), // TODO: Validate license plate format
  purchaseAmount: Joi.number().min(0),
  purchaseDate: Joi.date(),
  rent: Joi.number().min(0),
  initialOdometer: Joi.number().min(0),
  currentOdometer: Joi.number().min(0),
  status: Joi.string().valid(...Object.values(STATUSES.VEHICLE)),
  condition: Joi.objectId(),
  usefulLife: Joi.number().min(0).max(100),
  assignedOn: Joi.date(),
  inspector: Joi.objectId(),
  isDepreciable: Joi.boolean(),
  createdBy: Joi.objectId(),
});

exports.createVehicle = exports.baseSchema
  .fork(
    [
      "workspace",
      "make",
      "model",
      "year",
      "type",
      "fuelType",
      "transmission",
      "color",
      "licensePlate",
      "purchaseAmount",
      "purchaseDate",
      "rent",
      "initialOdometer",
      "status",
      "condition",
      "usefulLife",
      "createdBy",
    ],
    (schema) => schema.required(),
  )
  .fork("status", (schema) => schema.default(STATUSES.VEHICLE.IN_HOUSE))
  .fork("isDepreciable", (schema) => schema.default(false));

exports.updateVehicle = exports.baseSchema
  .append({ id: Joi.objectId().required(), removedImages: Joi.array().items(Joi.objectId()).unique(), removedDocuments: Joi.array().items(Joi.objectId()).unique() })
  .fork("createdBy", (schema) => schema.strip());
