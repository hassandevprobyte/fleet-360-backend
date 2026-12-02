const asyncHandler = require("express-async-handler");

// Services
const subscriptionService = require("./subscription.service");

// @desc    Get all subscription
// @route   GET /api/v1/subscription/all
// @access  Private
exports.getAllSubscription = asyncHandler(async (req, res) => {
  const data = await subscriptionService.getAllSubscription(req.filters);

  res.status(200).json(data);
});

// @desc    Get subscription with pagination
// @route   GET /api/v1/subscription
// @access  Private
exports.getSubscriptionWithPagination = asyncHandler(async (req, res) => {
  const payload = {
    filters: req.filters,
    page: req.pagination.page,
    pageSize: req.pagination.pageSize,
    sort: req.pagination.sort,
  };

  const data = await subscriptionService.getSubscriptionWithPagination(payload);

  res.status(200).json(data);
});

// @desc    Get subscription by id
// @route   GET /api/v1/subscription/:id
// @access  Private
exports.getSubscriptionById = asyncHandler(async (req, res) => {
  const data = await subscriptionService.getSubscriptionById(req.params.id);

  res.status(200).json(data);
});

// @desc    Create a new subscription
// @route   POST /api/v1/subscription
// @access  Private
exports.createSubscription = asyncHandler(async (req, res) => {
  const payload = {
    title: req.body.title,
    description: req.body.description,
    pricing: req.body.pricing,
    discount: req.body.discount,
    limits: req.body.limits,
    isActive: req.body.isActive,
    isPopular: req.body.isPopular,
    metadata: req.body.metadata,
    createdBy: req.context?.user._id,
  };

  const data = await subscriptionService.createSubscription(payload);

  res.status(201).json(data);
});

// @desc    Update subscription
// @route   PATCH /api/v1/subscription/:id
// @access  Private
exports.updateSubscription = asyncHandler(async (req, res) => {
  const payload = {
    id: req.params.id,
    title: req.body.title,
    description: req.body.description,
    pricing: req.body.pricing,
    discount: req.body.discount,
    limits: req.body.limits,
    isActive: req.body.isActive,
    isPopular: req.body.isPopular,
    metadata: req.body.metadata,
  };

  const data = await subscriptionService.updateSubscription(payload);

  res.status(200).json(data);
});

// @desc    Delete subscription
// @route   DELETE /api/v1/subscription/:id
// @access  Private
exports.deleteSubscription = asyncHandler(async (req, res) => {
  const data = await subscriptionService.deleteSubscription(req.params.id);

  res.status(200).json(data);
});
