const lodash = require("lodash");

// Services
const attachmentService = require("../attachment/attachment.service");

// Repositories
const customerRepository = require("./customer.repository");

// Validations
const joi = require("../../config/joi");
const joiSchema = require("./customer.schema");
const customerValidation = require("./customer.validation");
const workspaceValidation = require("../workspace/workspace.validation");

// Helpers
const attachmentHelpers = require("../attachment/attachment.helper");

// Common
const { MODELS } = require("../../common/constants");

// Utils
const removeUploadedFiles = require("../../common/utils/removeUploadedFiles");

exports.getAllCustomer = async (filters) => {
  return customerRepository.getAllCustomer(filters);
};

exports.getCustomerWithPagination = async (payload) => {
  const { filters, page, pageSize, sort } = payload;
  const offset = (page - 1) * pageSize;

  const [customer, totalCount] = await Promise.all([customerRepository.getCustomerWithPagination(filters, offset, pageSize, sort), customerRepository.getCustomerCount(filters)]);

  const meta = { totalCount, totalPages: Math.ceil(totalCount / pageSize), page, pageSize };
  return { data: customer, meta };
};

exports.getCustomerById = async (payload) => {
  const validatedPayload = joi.validate(payload, joiSchema.getCustomerById);

  return customerValidation.throwErrorIfCustomerDoesNotExistInContextOfWorkspace(validatedPayload.id, validatedPayload.workspace);
};

exports.createCustomer = async (payload, attachmentPayload) => {
  try {
    const validatedPayload = joi.validate(payload, joiSchema.createCustomer);

    await workspaceValidation.throwErrorIfWorkspaceDoesNotExist(validatedPayload.workspace);

    const customer = await customerRepository.createCustomer(validatedPayload);

    const updatePayload = {};

    if (attachmentPayload?.avatar?.length) {
      await attachmentHelpers.buildAttachmentUpdate({
        update: updatePayload,
        field: "avatar",
        resource: MODELS.CUSTOMER,
        resourceId: customer._id,
        files: attachmentPayload?.avatar,
        uploadedBy: attachmentPayload?.uploadedBy,
      });
    }

    if (!Object.keys(updatePayload).length) return customer;

    return customerRepository.updateCustomerById(customer._id, updatePayload);
  } catch (error) {
    await removeUploadedFiles({ files: attachmentPayload });
    throw error;
  }
};

exports.updateCustomer = async (payload, attachmentPayload) => {
  try {
    const validatedPayload = joi.validate(payload, joiSchema.updateCustomer);

    const existingCustomer = await customerValidation.throwErrorIfCustomerDoesNotExistInContextOfWorkspace(validatedPayload.id, validatedPayload.workspace);
    const updatePayload = {};

    if (validatedPayload.title && validatedPayload.title !== existingCustomer?.title) {
      updatePayload.title = validatedPayload.title;
    }

    if (validatedPayload.email && validatedPayload.email !== existingCustomer?.email) {
      updatePayload.email = validatedPayload.email;
    }

    if (validatedPayload.phone && validatedPayload.phone !== existingCustomer?.phone) {
      updatePayload.phone = validatedPayload.phone;
    }

    if (validatedPayload.address !== undefined && !lodash.isEqual(validatedPayload.address, existingCustomer?.address)) {
      updatePayload.address = validatedPayload.address;
    }

    if (validatedPayload.isActive !== undefined && validatedPayload.isActive !== existingCustomer?.isActive) {
      updatePayload.isActive = validatedPayload.isActive;
    }

    if (attachmentPayload?.avatar?.length) {
      await attachmentHelpers.buildAttachmentUpdate({
        update: updatePayload,
        field: "avatar",
        resource: MODELS.CUSTOMER,
        resourceId: existingCustomer?._id,
        removedIds: [existingCustomer.avatar?._id],
        files: attachmentPayload?.avatar,
        uploadedBy: attachmentPayload?.uploadedBy,
      });
    }

    if (!Object.keys(updatePayload).length) return existingCustomer;

    return customerRepository.updateCustomerById(validatedPayload.id, updatePayload);
  } catch (error) {
    await removeUploadedFiles({ files: attachmentPayload });
    throw error;
  }
};

exports.deleteCustomer = async (payload) => {
  const validatedPayload = joi.validate(payload, joiSchema.getCustomerById);

  await customerValidation.throwErrorIfCustomerDoesNotExistInContextOfWorkspace(validatedPayload.id, validatedPayload.workspace);
  await attachmentService.deleteAttachmentsByResource(MODELS.CUSTOMER, validatedPayload.id);
  await customerRepository.deleteCustomerById(validatedPayload.id);

  return { deletedId: validatedPayload.id };
};
