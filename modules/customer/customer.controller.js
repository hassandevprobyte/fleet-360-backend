const asyncHandler = require("express-async-handler");

// Services
const customerService = require("./customer.service");

// @desc    Get all customer
// @route   GET /api/v1/customer/all
// @access  Private
exports.getAllCustomer = asyncHandler(async (req, res) => {
  const filters = { ...req.filters, workspace: req.context?.workspace?._id };

  const data = await customerService.getAllCustomer(filters);

  res.status(200).json(data);
});

// @desc    Get customer with pagination
// @route   GET /api/v1/customer
// @access  Private
exports.getCustomerWithPagination = asyncHandler(async (req, res) => {
  const payload = {
    filters: { ...req.filters, workspace: req.context?.workspace?._id },
    page: req.pagination.page,
    pageSize: req.pagination.pageSize,
    sort: req.pagination.sort,
  };

  const data = await customerService.getCustomerWithPagination(payload);

  res.status(200).json(data);
});

// @desc    Get customer by id
// @route   GET /api/v1/customer/:id
// @access  Private
exports.getCustomerById = asyncHandler(async (req, res) => {
  const payload = {
    workspace: req.context?.workspace?._id,
    id: req.params.id,
  };

  const data = await customerService.getCustomerById(payload);

  res.status(200).json(data);
});

// @desc    Create a new customer
// @route   POST /api/v1/customer
// @access  Private
exports.createCustomer = asyncHandler(async (req, res) => {
  const customerPayload = {
    workspace: req.context?.workspace?._id,
    title: req.body.title,
    email: req.body.email,
    phone: req.body.phone,
    address: req.body.address,
    isActive: req.body.isActive,
    createdBy: req.context?.user?._id,
  };

  const attachmentPayload = {
    avatar: req.files?.avatar,
    uploadedBy: req.context?.user?._id,
  };

  const data = await customerService.createCustomer(customerPayload, attachmentPayload);

  res.status(201).json(data);
});

// @desc    Update customer
// @route   PATCH /api/v1/customer/:id
// @access  Private
exports.updateCustomer = asyncHandler(async (req, res) => {
  const payload = {
    workspace: req.context?.workspace?._id,
    id: req.params.id,
    title: req.body.title,
    email: req.body.email,
    phone: req.body.phone,
    address: req.body.address,
    isActive: req.body.isActive,
    removedAvatar: req.body.removedAvatar,
  };

  const attachmentPayload = {
    avatar: req.files?.avatar,
    uploadedBy: req.context?.user?._id,
  };

  const data = await customerService.updateCustomer(payload, attachmentPayload);

  res.status(200).json(data);
});

// @desc    Delete customer
// @route   DELETE /api/v1/customer/:id
// @access  Private
exports.deleteCustomer = asyncHandler(async (req, res) => {
  const payload = {
    workspace: req.context?.workspace?._id,
    id: req.params.id,
  };

  const data = await customerService.deleteCustomer(payload);

  res.status(200).json(data);
});
