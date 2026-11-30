const lodash = require("lodash");

// Services
const attachmentService = require("../attachment/attachment.service");

// Repositories
const insuranceRepository = require("./insurance.repository");

// Validations
const joi = require("../../config/joi");
const joiSchema = require("./insurance.schema");
const vehicleValidation = require("../vehicle/vehicle.validation");
const insuranceValidation = require("./insurance.validation");
const picklistValidation = require("../picklist/picklist.validation");
const workspaceValidation = require("../workspace/workspace.validation");

// Helpers
const attachmentHelpers = require("../attachment/attachment.helper");

// Constants
const { MODELS } = require("../../common/constants");

// Utilities
const validators = require("../../common/validators");
const removeUploadedFiles = require("../../common/utils/removeUploadedFiles");

exports.getAllInsurance = async (filters) => {
  return insuranceRepository.getAllInsurance(filters);
};

exports.getInsuranceWithPagination = async (payload) => {
  const { filters, page, pageSize, sort } = payload;
  const offset = (page - 1) * pageSize;

  const [insurance, totalCount] = await Promise.all([
    insuranceRepository.getInsuranceWithPagination(filters, offset, pageSize, sort),
    insuranceRepository.getInsuranceCount(filters),
  ]);

  const meta = { totalCount, totalPages: Math.ceil(totalCount / pageSize), page, pageSize };
  return { data: insurance, meta };
};

exports.getInsuranceById = async (payload) => {
  const validatedPayload = joi.validate(payload, joiSchema.getInsuranceById);

  return insuranceValidation.throwErrorIfInsuranceDoesNotExistInContextOfWorkspace(validatedPayload.id, validatedPayload.workspace);
};

exports.createInsurance = async (payload, attachmentPayload) => {
  try {
    const validatedPayload = joi.validate(payload, joiSchema.createInsurance);
    validators.isValidDateRange(validatedPayload.startDate, validatedPayload.endDate);

    await workspaceValidation.throwErrorIfWorkspaceDoesNotExist(validatedPayload.workspace);
    await vehicleValidation.throwErrorIfVehicleDoesNotExistsInWorkspace(validatedPayload.vehicle, validatedPayload.workspace);
    await picklistValidation.throwErrorIfPicklistDoesNotExistInContextOfWorkspace(validatedPayload.provider, validatedPayload.workspace);

    const insurance = await insuranceRepository.createInsurance(validatedPayload);

    const updatePayload = {};
    if (attachmentPayload?.documents?.length) {
      await attachmentHelpers.buildAttachmentUpdate({
        update: updatePayload,
        field: "documents",
        resource: MODELS.INSURANCE,
        resourceId: insurance._id,
        files: attachmentPayload?.documents,
        uploadedBy: attachmentPayload?.uploadedBy,
      });
    }

    if (!Object.keys(updatePayload).length) return insurance;

    return insuranceRepository.updateInsuranceById(insurance._id, updatePayload);
  } catch (error) {
    await removeUploadedFiles({ files: attachmentPayload });
    throw error;
  }
};

exports.updateInsurance = async (payload, attachmentPayload) => {
  try {
    const validatedPayload = joi.validate(payload, joiSchema.updateInsurance);

    const existingInsurance = await insuranceValidation.throwErrorIfInsuranceDoesNotExistInContextOfWorkspace(validatedPayload.id, validatedPayload.workspace);
    const updatePayload = {};

    if (validatedPayload.vehicle && validatedPayload.vehicle !== String(existingInsurance?.vehicle?._id)) {
      await vehicleValidation.throwErrorIfVehicleDoesNotExistsInWorkspace(validatedPayload.vehicle, existingInsurance?.workspace?._id);
      updatePayload.vehicle = validatedPayload.vehicle;
    }

    if (validatedPayload.policyNumber && validatedPayload.policyNumber !== existingInsurance?.policyNumber) {
      updatePayload.policyNumber = validatedPayload.policyNumber;
    }

    if (validatedPayload.provider && validatedPayload.provider !== String(existingInsurance?.provider?._id)) {
      await picklistValidation.throwErrorIfPicklistDoesNotExistInContextOfWorkspace(validatedPayload.provider, String(existingInsurance?.workspace?._id));
      updatePayload.provider = validatedPayload.provider;
    }

    if (validatedPayload.status && validatedPayload.status !== existingMaintenance?.status) {
      updatePayload.status = validatedPayload.status;
    }

    const updatedStartDate = validatedPayload.startDate || existingInsurance?.startDate;
    const updatedEndDate = validatedPayload.endDate || existingInsurance?.endDate;
    validators.isValidDateRange(updatedStartDate, updatedEndDate);

    if (validatedPayload.startDate && !validators.isSameDay(validatedPayload.startDate, existingInsurance?.startDate)) {
      updatePayload.startDate = validatedPayload.startDate;
    }

    if (validatedPayload.endDate && !validators.isSameDay(validatedPayload.endDate, existingInsurance?.endDate)) {
      updatePayload.endDate = validatedPayload.endDate;
    }

    if (validatedPayload.cancellationDate && !validators.isSameDay(validatedPayload.cancellationDate, existingInsurance?.cancellationDate)) {
      updatePayload.cancellationDate = validatedPayload.cancellationDate;
    }

    if (validatedPayload.cancellationReason && validatedPayload.cancellationReason !== existingInsurance?.cancellationReason) {
      updatePayload.cancellationReason = validatedPayload.cancellationReason;
    }

    if (validatedPayload.premium && validatedPayload.premium !== existingInsurance?.premium) {
      updatePayload.premium = validatedPayload.premium;
    }

    if (validatedPayload.coverage && validatedPayload.coverage !== existingInsurance?.coverage) {
      updatePayload.coverage = validatedPayload.coverage;
    }

    if (validatedPayload.notes && validatedPayload.notes !== existingInsurance?.notes) {
      updatePayload.notes = validatedPayload.notes;
    }

    await attachmentHelpers.buildAttachmentUpdate({
      update: updatePayload,
      field: "documents",
      resource: MODELS.INSURANCE,
      resourceId: existingInsurance?._id,
      removedIds: validatedPayload.removedDocuments,
      files: attachmentPayload?.documents,
      uploadedBy: attachmentPayload?.uploadedBy,
      existingIds: (existingInsurance?.documents || []).map((attachment) => String(attachment._id)),
    });

    if (!Object.keys(updatePayload).length) return existingInsurance;

    return insuranceRepository.updateInsuranceById(validatedPayload.id, updatePayload);
  } catch (error) {
    await removeUploadedFiles({ files: attachmentPayload });
    throw error;
  }
};

exports.deleteInsurance = async (payload) => {
  const validatedPayload = joi.validate(payload, joiSchema.getInsuranceById);

  await insuranceValidation.throwErrorIfInsuranceDoesNotExistInContextOfWorkspace(validatedPayload.id, validatedPayload.workspace);
  await attachmentService.deleteAttachmentsByResource(MODELS.INSURANCE, validatedPayload.id);
  await insuranceRepository.deleteInsuranceById(validatedPayload.id);

  return { deletedId: validatedPayload.id };
};
