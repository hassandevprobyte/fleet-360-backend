// Repositories
const depreciationRepository = require("./depreciation.repository");

// Validations
const joi = require("../../config/joi");
const joiSchema = require("./depreciation.schema");
const vehicleValidation = require("../vehicle/vehicle.validation");
const depreciationValidation = require("./depreciation.validation");
const workspaceValidation = require("../workspace/workspace.validation");

// Jobs
const queueJobs = require("../../jobs/queues");

// Constants
const { QUEUES, WORKERS } = require("../../common/constants");

exports.getAllDepreciations = async (filters) => {
  return depreciationRepository.getAllDepreciations(filters);
};

exports.getDepreciationsWithPagination = async (payload) => {
  const { filters, page, pageSize, sort } = payload;
  const offset = (page - 1) * pageSize;

  const [depreciations, totalCount] = await Promise.all([
    depreciationRepository.getDepreciationsWithPagination(filters, offset, pageSize, sort),
    depreciationRepository.getDepreciationsCount(filters),
  ]);

  const meta = {
    totalCount,
    totalPages: Math.ceil(totalCount / pageSize),
    page,
    pageSize,
  };

  return { data: depreciations, meta };
};

exports.getDepreciationById = async (depreciationId) => {
  joi.validate(depreciationId, joiSchema.getDepreciationById);

  return depreciationValidation.throwErrorIfDepreciationDoesNotExist(depreciationId);
};

exports.createDepreciation = async (payload) => {
  const validatedPayload = joi.validate(payload, joiSchema.createDepreciation);

  const workspace = await workspaceValidation.throwErrorIfWorkspaceDoesNotExist(validatedPayload.workspace);

  const vehicle = await vehicleValidation.throwErrorIfVehicleDoesNotExistsInWorkspace(validatedPayload.vehicle, validatedPayload.workspace);

  const depreciation = await depreciationRepository.createDepreciation({
    ...validatedPayload,
    method: workspace?.settings?.decpreciation?.method,
    purchaseValue: vehicle.purchaseAmount,
    bookValue: vehicle.purchaseAmount,
    accumulatedDepreciation: 0,
    remainingUsefulLife: vehicle.usefulLife,
  });

  await queueJobs.enqueue(QUEUES.DEPRECIATION, WORKERS.DEPRECIATION, { depreciationId: depreciation._id });

  return depreciation;
};

exports.updateDepreciation = async (payload) => {
  const validatedPayload = joi.validate(payload, joiSchema.updateDepreciation);

  const existingDepreciation = await depreciationValidation.throwErrorIfDepreciationDoesNotExist(validatedPayload.id);

  const updatePayload = {};

  if (validatedPayload.vehicle && String(validatedPayload.vehicle) !== String(existingDepreciation.vehicle._id)) {
    await vehicleValidation.throwErrorIfVehicleDoesNotExistInContextOfWorkspace(validatedPayload.vehicle, String(existingDepreciation?.workspace?._id));
    updatePayload.vehicle = validatedPayload.vehicle;
  }

  if (validatedPayload.method && validatedPayload.method !== existingDepreciation.method) {
    updatePayload.method = validatedPayload.method;
  }

  if (validatedPayload.year && validatedPayload.year !== existingDepreciation.year) {
    updatePayload.year = validatedPayload.year;
  }

  if (validatedPayload.salvageValue && validatedPayload.salvageValue !== existingDepreciation.salvageValue) {
    updatePayload.salvageValue = validatedPayload.salvageValue;
  }

  if (validatedPayload.purchaseValue && validatedPayload.purchaseValue !== existingDepreciation.purchaseValue) {
    updatePayload.purchaseValue = validatedPayload.purchaseValue;
  }

  if (validatedPayload.bookValue && validatedPayload.bookValue !== existingDepreciation.bookValue) {
    updatePayload.bookValue = validatedPayload.bookValue;
  }

  if (validatedPayload.depreciationExpense && validatedPayload.depreciationExpense !== existingDepreciation.depreciationExpense) {
    updatePayload.depreciationExpense = validatedPayload.depreciationExpense;
  }

  if (validatedPayload.accumulatedDepreciation && validatedPayload.accumulatedDepreciation !== existingDepreciation.accumulatedDepreciation) {
    updatePayload.accumulatedDepreciation = validatedPayload.accumulatedDepreciation;
  }

  if (validatedPayload.remainingUsefulLife && validatedPayload.remainingUsefulLife !== existingDepreciation.remainingUsefulLife) {
    updatePayload.remainingUsefulLife = validatedPayload.remainingUsefulLife;
  }
  if (!Object.keys(updatePayload).length) existingDepreciation;

  return depreciationRepository.updateDepreciationById(validatedPayload.id, updatePayload);
};

exports.deleteDepreciation = async (depreciationId) => {
  joi.validate(depreciationId, joiSchema.getDepreciationById);

  await depreciationValidation.throwErrorIfDepreciationDoesNotExist(depreciationId);

  await depreciationRepository.deleteDepreciationById(depreciationId);

  return { deletedId: depreciationId };
};

exports.deleteDepreciationByVehicleId = async (vehicleId) => {
  joi.validate(vehicleId, joiSchema.getDepreciationById);

  await vehicleValidation.throwErrorIfVehicleDoesNotExistInContextOfWorkspace(vehicleId);

  await depreciationRepository.deleteDepreciationByVehicleId(vehicleId);

  return { deletedId: vehicleId };
};
