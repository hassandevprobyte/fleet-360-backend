const Subscription = require("./subscription.model");

const POPULATION_PIPELINE = [{ path: "createdBy" }];

exports.getAllSubscription = async (filters) => {
  return Subscription.find(filters).sort({ createdAt: -1 }).populate(POPULATION_PIPELINE).lean();
};

exports.getSubscriptionWithPagination = async (filters, offset, pageSize, sort) => {
  return Subscription.find(filters).skip(offset).limit(pageSize).sort(sort).populate(POPULATION_PIPELINE).lean();
};

exports.getSubscriptionCount = async (filters) => {
  return Subscription.countDocuments(filters);
};

exports.getSubscriptionById = async (subscriptionId) => {
  return Subscription.findById(subscriptionId).populate(POPULATION_PIPELINE).lean();
};

exports.getSubscriptionByTitle = async (title) => {
  return Subscription.findOne({ title }).populate(POPULATION_PIPELINE).lean();
};

exports.createSubscription = async (payload) => {
  return Subscription.create(payload);
};

exports.updateSubscriptionById = async (subscriptionId, payload) => {
  return Subscription.findByIdAndUpdate(subscriptionId, payload, { returnDocument: "after" });
};

exports.deleteSubscriptionById = async (subscriptionId) => {
  return Subscription.findByIdAndDelete(subscriptionId);
};
