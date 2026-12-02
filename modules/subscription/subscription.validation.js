const Boom = require("@hapi/boom");

// Repositories
const subscriptionRepository = require("./subscription.repository");

// Common
const { MESSAGE } = require("../../common/constants");

exports.throwErrorIfSubscriptionDoesNotExist = async (subscriptionId) => {
  const subscription = await subscriptionRepository.getSubscriptionById(subscriptionId);

  if (!subscription) {
    throw Boom.badRequest(MESSAGE.error.subscription.notFound);
  }

  return subscription;
};

exports.throwErrorIfSubscriptionTitleExists = async (title) => {
  const subscription = await subscriptionRepository.getSubscriptionByTitle(title);

  if (subscription) {
    throw Boom.badRequest(MESSAGE.error.subscription.titleExists);
  }
};
