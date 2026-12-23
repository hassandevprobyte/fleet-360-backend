// Services
const attachmentService = require("../attachment/attachment.service");

// Repositories
const taxationRepository = require("./taxation.repository");

// Validations
const joi = require("../../config/joi");
const joiSchema = require("./taxation.schema");
const vehicleValidation = require("../vehicle/vehicle.validation");
const picklistValidation = require("../picklist/picklist.validation");
const taxationValidation = require("./taxation.validation");
const workspaceValidation = require("../workspace/workspace.validation");

// Helpers
const attachmentHelpers = require("../attachment/attachment.helper");

// Constants
const { MODELS } = require("../../common/constants");

// Utilities
const validators = require("../../common/validators");
const removeUploadedFiles = require("../../common/utils/removeUploadedFiles");

const startOfMonth = (date) => {
  const value = new Date(date);

  return new Date(Date.UTC(value.getUTCFullYear(), value.getUTCMonth(), 1));
};

const endOfMonth = (date) => {
  const value = new Date(date);

  return new Date(Date.UTC(value.getUTCFullYear(), value.getUTCMonth() + 1, 0));
};

exports.getAllTaxation = async (filters) => {
  return taxationRepository.getAllTaxation(filters);
};

exports.getTaxationWithPagination = async (payload) => {
  const { filters, page, pageSize, sort } = payload;
  const offset = (page - 1) * pageSize;

  const [taxation, totalCount] = await Promise.all([taxationRepository.getTaxationWithPagination(filters, offset, pageSize, sort), taxationRepository.getTaxationCount(filters)]);

  const meta = { totalCount, totalPages: Math.ceil(totalCount / pageSize), page, pageSize };
  return { data: taxation, meta };
};

exports.getTaxationById = async (payload) => {
  const validatedPayload = joi.validate(payload, joiSchema.getTaxationById);

  return taxationValidation.throwErrorIfTaxationDoesNotExistInContextOfWorkspace(validatedPayload.id, validatedPayload.workspace);
};

exports.createTaxation = async (payload, attachmentPayload) => {
  try {
    const validatedPayload = joi.validate(payload, joiSchema.createTaxation);
    validators.isValidDateRange(validatedPayload.startDate, validatedPayload.endDate);

    await workspaceValidation.throwErrorIfWorkspaceDoesNotExist(validatedPayload.workspace);
    await vehicleValidation.throwErrorIfVehicleDoesNotExistsInWorkspace(validatedPayload.vehicle, validatedPayload.workspace);

    if (validatedPayload.jurisdiction) {
      await picklistValidation.throwErrorIfPicklistDoesNotExistInContextOfWorkspace(validatedPayload.jurisdiction, validatedPayload.workspace);
    }

    validatedPayload.startDate = startOfMonth(validatedPayload.startDate);
    validatedPayload.endDate = endOfMonth(validatedPayload.endDate);

    if (validatedPayload.filingDate) {
      validators.isValidDateRange(validatedPayload.filingDate);
    }

    const taxation = await taxationRepository.createTaxation(validatedPayload);

    const updatePayload = {};
    if (attachmentPayload?.documents?.length) {
      await attachmentHelpers.buildAttachmentUpdate({
        update: updatePayload,
        field: "documents",
        resource: MODELS.TAXATION,
        resourceId: taxation._id,
        files: attachmentPayload?.documents,
        uploadedBy: attachmentPayload?.uploadedBy,
      });
    }

    if (!Object.keys(updatePayload).length) return taxation;

    return taxationRepository.updateTaxationById(taxation._id, updatePayload);
  } catch (error) {
    await removeUploadedFiles({ files: attachmentPayload });
    throw error;
  }
};

exports.updateTaxation = async (payload, attachmentPayload) => {
  try {
    const validatedPayload = joi.validate(payload, joiSchema.updateTaxation);

    const existingTaxation = await taxationValidation.throwErrorIfTaxationDoesNotExistInContextOfWorkspace(validatedPayload.id, validatedPayload.workspace);
    const updatePayload = {};

    if (validatedPayload.vehicle && validatedPayload.vehicle !== String(existingTaxation?.vehicle._id)) {
      await vehicleValidation.throwErrorIfVehicleDoesNotExistsInWorkspace(validatedPayload.vehicle, String(existingTaxation?.workspace?._id));

      updatePayload.vehicle = validatedPayload.vehicle;
    }

    if (validatedPayload.challanNumber && validatedPayload.challanNumber !== existingTaxation?.challanNumber) {
      updatePayload.challanNumber = validatedPayload.challanNumber;
    }

    if (validatedPayload.jurisdiction && validatedPayload.jurisdiction !== String(existingTaxation?.jurisdiction._id)) {
      await picklistValidation.throwErrorIfPicklistDoesNotExistInContextOfWorkspace(validatedPayload.jurisdiction, String(existingTaxation?.workspace?._id));

      updatePayload.jurisdiction = validatedPayload.jurisdiction;
    }

    const updatedStartDate = validatedPayload.startDate ? startOfMonth(validatedPayload.startDate) : existingTaxation?.startDate;
    const updatedEndDate = validatedPayload.endDate ? endOfMonth(validatedPayload.endDate) : existingTaxation?.endDate;

    validators.isValidDateRange(updatedStartDate, updatedEndDate);

    if (validatedPayload.startDate && !validators.isSameDay(validatedPayload.startDate, existingTaxation?.startDate)) {
      updatePayload.startDate = startOfMonth(validatedPayload.startDate);
    }

    if (validatedPayload.endDate && !validators.isSameDay(validatedPayload.endDate, existingTaxation?.endDate)) {
      updatePayload.endDate = endOfMonth(validatedPayload.endDate);
    }

    if (validatedPayload.filingDate && !validators.isSameDay(validatedPayload.filingDate, existingTaxation?.filingDate)) {
      updatePayload.filingDate = validatedPayload.filingDate;
    }

    if (validatedPayload.amount && validatedPayload.amount !== existingTaxation?.amount) {
      updatePayload.amount = validatedPayload.amount;
    }

    if (validatedPayload.notes && validatedPayload.notes !== existingTaxation?.notes) {
      updatePayload.notes = validatedPayload.notes;
    }

    await attachmentHelpers.buildAttachmentUpdate({
      update: updatePayload,
      field: "documents",
      resource: MODELS.TAXATION,
      resourceId: existingTaxation?._id,
      removedIds: validatedPayload.removedDocuments,
      files: attachmentPayload?.documents,
      uploadedBy: attachmentPayload?.uploadedBy,
      existingIds: (existingTaxation?.documents || []).map((attachment) => String(attachment._id)),
    });

    if (!Object.keys(updatePayload).length) return existingTaxation;

    return taxationRepository.updateTaxationById(validatedPayload.id, updatePayload);
  } catch (error) {
    await removeUploadedFiles({ files: attachmentPayload });
    throw error;
  }
};

exports.deleteTaxation = async (payload) => {
  const validatedPayload = joi.validate(payload, joiSchema.getTaxationById);

  await taxationValidation.throwErrorIfTaxationDoesNotExistInContextOfWorkspace(validatedPayload.id, validatedPayload.workspace);
  await attachmentService.deleteAttachmentsByResource(MODELS.TAXATION, validatedPayload.id);
  await taxationRepository.deleteTaxationById(validatedPayload.id);

  return { deletedId: validatedPayload.id };
};
