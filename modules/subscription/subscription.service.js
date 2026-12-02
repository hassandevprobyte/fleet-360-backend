const lodash = require("lodash");

// Repositories
const subscriptionRepository = require("./subscription.repository");

// Validations
const joi = require("../../config/joi");
const joiSchema = require("./subscription.schema");
const subscriptionValidation = require("./subscription.validation");
const userValidation = require("../user/user.validation");

// Utilities
const validators = require("../../common/validators");

exports.getAllSubscription = async (filters) => {
  return subscriptionRepository.getAllSubscription(filters);
};

exports.getSubscriptionWithPagination = async (payload) => {
  const { filters, page, pageSize, sort } = payload;
  const offset = (page - 1) * pageSize;

  const [subscription, totalCount] = await Promise.all([
    subscriptionRepository.getSubscriptionWithPagination(filters, offset, pageSize, sort),
    subscriptionRepository.getSubscriptionCount(filters),
  ]);

  const meta = { totalCount, totalPages: Math.ceil(totalCount / pageSize), page, pageSize };
  return { data: subscription, meta };
};

exports.getSubscriptionById = async (subscriptionId) => {
  joi.validate(subscriptionId, joiSchema.getSubscriptionById);

  return subscriptionValidation.throwErrorIfSubscriptionDoesNotExist(subscriptionId);
};

exports.createSubscription = async (payload) => {
  const validatedPayload = joi.validate(payload, joiSchema.createSubscription);

  await Promise.all([subscriptionValidation.throwErrorIfSubscriptionTitleExists(validatedPayload.title), userValidation.throwErrorIfUserDoesNotExist(validatedPayload.createdBy)]);

  return subscriptionRepository.createSubscription(validatedPayload);
};

exports.updateSubscription = async (payload) => {
  const validatedPayload = joi.validate(payload, joiSchema.updateSubscription);

  const existingSubscription = await subscriptionValidation.throwErrorIfSubscriptionDoesNotExist(validatedPayload.id);
  const updatePayload = {};

  if (validatedPayload.title && validatedPayload.title !== existingSubscription?.title) {
    await subscriptionValidation.throwErrorIfSubscriptionTitleExists(validatedPayload.title);
    updatePayload.title = validatedPayload.title;
  }

  if (validatedPayload.description && validatedPayload.description !== existingSubscription?.description) {
    updatePayload.description = validatedPayload.description;
  }

  if (validatedPayload.pricing && !lodash.isEqual(validatedPayload.pricing, existingSubscription?.pricing)) {
    updatePayload.pricing = validatedPayload.pricing;
  }

  if (validatedPayload.discount && !lodash.isEqual(validatedPayload.discount, existingSubscription?.discount)) {
    const updatedStartDate = validatedPayload.discount.startDate || existingSubscription?.discount?.startDate;
    const updatedEndDate = validatedPayload.discount.endDate || existingSubscription?.discount?.endDate;

    validators.isValidDateRange(updatedStartDate, updatedEndDate);

    if (validatedPayload.discount.startDate && !validators.isSameDay(validatedPayload.discount.startDate, existingSubscription?.discount?.startDate)) {
      updatePayload.discount.startDate = validatedPayload.discount.startDate;
    }

    if (validatedPayload.discount.endDate && !validators.isSameDay(validatedPayload.discount.endDate, existingSubscription?.discount?.endDate)) {
      updatePayload.discount.endDate = validatedPayload.discount.endDate;
    }

    updatePayload.discount = validatedPayload.discount;
  }

  if (validatedPayload.limits && !lodash.isEqual(validatedPayload.limits, existingSubscription?.limits)) {
    updatePayload.limits = validatedPayload.limits;
  }

  if (validatedPayload.isActive !== undefined && validatedPayload.isActive !== existingSubscription?.isActive) {
    updatePayload.isActive = validatedPayload.isActive;
  }

  if (validatedPayload.isPopular !== undefined && validatedPayload.isPopular !== existingSubscription?.isPopular) {
    updatePayload.isPopular = validatedPayload.isPopular;
  }

  if (validatedPayload.metadata && !lodash.isEqual(validatedPayload.metadata, existingSubscription?.metadata)) {
    updatePayload.metadata = validatedPayload.metadata;
  }

  if (!Object.keys(updatePayload).length) return existingSubscription;

  return subscriptionRepository.updateSubscriptionById(validatedPayload.id, updatePayload);
};

exports.deleteSubscription = async (subscriptionId) => {
  joi.validate(subscriptionId, joiSchema.getSubscriptionById);

  await subscriptionValidation.throwErrorIfSubscriptionDoesNotExist(subscriptionId);

  await subscriptionRepository.deleteSubscriptionById(subscriptionId);

  return { deletedId: subscriptionId };
};
