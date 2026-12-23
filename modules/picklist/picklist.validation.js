const Boom = require("@hapi/boom");
const mongoose = require("mongoose");

// Repositories
const picklistRepository = require("./picklist.repository");

// Constants
const { MESSAGE: message } = require("../../common/constants");

exports.throwErrorIfPicklistDoesNotExistInContextOfWorkspace = async (picklistId, workspaceId) => {
  const picklist = await picklistRepository.getPicklistByIdAndWorkspaceId(picklistId, workspaceId);

  if (!picklist) {
    throw Boom.notFound(message.error.picklist.notFound);
  }

  return picklist;
};

exports.throwErrorIfPicklistDoesNotExistInParentPicklistInContextOfWorkspace = async (picklistId, parentPicklistId, workspaceId) => {
  const picklist = await picklistRepository.getPicklistByIdAndParentPicklistId(picklistId, parentPicklistId, workspaceId);

  if (!picklist) {
    throw Boom.notFound(message.error.picklist.notFound);
  }

  return picklist;
};

exports.throwErrorIfPicklistDoesNotExistInContext = async (picklistId, workspaceId, resource, field, parentPicklist) => {
  const picklist = await picklistRepository.getPicklistByIdAndContext(picklistId, workspaceId, resource, field, parentPicklist);

  if (!picklist) {
    throw Boom.notFound(message.error.picklist.invalidContext);
  }

  return picklist;
};

exports.throwErrorIfAnyPicklistDoesNotExistInContextOfWorkspace = async (picklistIds = [], workspaceId) => {
  if (!Array.isArray(picklistIds) || picklistIds.length === 0) return [];

  const picklists = await picklistRepository.getPicklistsByIds(picklistIds, workspaceId);

  if (picklists.length !== picklistIds.length) {
    throw Boom.notFound(message.error.picklist.notFound);
  }

  return picklists;
};

exports.throwErrorIfPicklistValueExistsInContext = async (value, workspaceId, resource, field, parentPicklist, excludeId) => {
  const exists = await picklistRepository.getPicklistByValueInContext(value, workspaceId, resource, field, parentPicklist, excludeId);

  if (exists) {
    throw Boom.conflict(message.error.picklist.titleExists);
  }
};

exports.throwErrorIfPicklistAcronymExistsInContext = async (acronym, workspaceId, resource, field, parentPicklist, excludeId) => {
  const exists = await picklistRepository.getPicklistByAcronymInContext(acronym, workspaceId, resource, field, parentPicklist, excludeId);

  if (exists) {
    throw Boom.conflict(message.error.picklist.acronymExists);
  }
};

exports.throwErrorIfDefaultPicklistDoesNotExistInContext = async (workspaceId, resource, field, parentPicklist) => {
  const picklist = await picklistRepository.getDefaultPicklistInContext(workspaceId, resource, field, parentPicklist);

  if (!picklist) {
    throw Boom.notFound(message.error.picklist.defaultNotExists);
  }

  return picklist;
};

exports.throwErrorIfResourceOrFieldIsInvalid = (resource, field) => {
  const Model = mongoose.models[resource];

  if (!Model) {
    throw Boom.conflict(message.error.picklist.invalidResource(resource));
  }

  if (!Model.schema.path(field)) {
    throw Boom.conflict(message.error.picklist.invalidField(field));
  }
};

exports.throwErrorIfPicklistIsAssignedOnResourceInContextOfWorkspace = async (picklistId, workspaceId) => {
  const picklist = await picklistRepository.getPicklistByIdAndWorkspaceId(picklistId, workspaceId);

  const Model = mongoose.models[picklist.resource];

  if (!Model) {
    throw Boom.conflict(message.error.picklist.invalidResource(resource));
  }

  const schemaPath = Model.schema.path(picklist.field);

  if (!schemaPath) return;

  const isAssigned = await Model.exists({ [picklist.field]: picklist._id });

  if (isAssigned) {
    throw Boom.conflict(message.error.picklist.assignedOnResource(picklist.resource));
  }
};

exports.throwErrorIfDefaultPicklistIsBeingDeletedInContextOfWorkspace = async (picklistId, workspaceId) => {
  const picklist = await picklistRepository.getPicklistByIdAndWorkspaceId(picklistId, workspaceId);

  if (picklist.isDefault) {
    throw Boom.conflict(message.error.picklist.defaultCannotBeDeleted);
  }
};

exports.throwErrorIfParentPicklistIsBeingDeletedInContextOfWorkspace = async (picklistId, workspaceId) => {
  const isAssigned = await picklistRepository.getPicklistByParentPicklistIdAndWorkspaceId(picklistId, workspaceId);

  if (isAssigned) {
    throw Boom.conflict(message.error.picklist.assignedOnResource("picklist"));
  }
};
