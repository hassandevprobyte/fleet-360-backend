const asyncHandler = require("express-async-handler");

// Services
const taxationService = require("./taxation.service");

// @desc    Get all taxation
// @route   GET /api/v1/taxation/all
// @access  Private
exports.getAllTaxation = asyncHandler(async (req, res) => {
  const filters = { ...req.filters, workspace: req.context?.workspace?._id };

  const data = await taxationService.getAllTaxation(filters);

  res.status(200).json(data);
});

// @desc    Get taxation with pagination
// @route   GET /api/v1/taxation
// @access  Private
exports.getTaxationWithPagination = asyncHandler(async (req, res) => {
  const payload = {
    filters: { ...req.filters, workspace: req.context?.workspace?._id },
    page: req.pagination.page,
    pageSize: req.pagination.pageSize,
    sort: req.pagination.sort,
  };

  const data = await taxationService.getTaxationWithPagination(payload);

  res.status(200).json(data);
});

// @desc    Get taxation by id
// @route   GET /api/v1/taxation/:id
// @access  Private
exports.getTaxationById = asyncHandler(async (req, res) => {
  const payload = {
    workspace: req.context?.workspace?._id,
    id: req.params.id,
  };

  const data = await taxationService.getTaxationById(payload);

  res.status(200).json(data);
});

// @desc    Create a new taxation
// @route   POST /api/v1/taxation
// @access  Private
exports.createTaxation = asyncHandler(async (req, res) => {
  const taxationPayload = {
    workspace: req.context?.workspace?._id,
    vehicle: req.body.vehicle,
    challanNumber: req.body.challanNumber,
    jurisdiction: req.body.jurisdiction,
    startDate: req.body.startDate,
    endDate: req.body.endDate,
    filingDate: req.body.filingDate,
    amount: req.body.amount,
    notes: req.body.notes,
    createdBy: req.context?.user?._id,
  };

  const attachmentPayload = {
    documents: req.files?.documents,
    uploadedBy: req.context?.user?._id,
  };

  const data = await taxationService.createTaxation(taxationPayload, attachmentPayload);

  res.status(201).json(data);
});

// @desc    Update taxation
// @route   PATCH /api/v1/taxation/:id
// @access  Private
exports.updateTaxation = asyncHandler(async (req, res) => {
  const payload = {
    workspace: req.context?.workspace?._id,
    id: req.params.id,
    vehicle: req.body.vehicle,
    challanNumber: req.body.challanNumber,
    jurisdiction: req.body.jurisdiction,
    startDate: req.body.startDate,
    endDate: req.body.endDate,
    filingDate: req.body.filingDate,
    amount: req.body.amount,
    notes: req.body.notes,
    removedDocuments: req.body.removedDocuments,
  };

  const attachmentPayload = {
    documents: req.files?.documents,
    uploadedBy: req.context?.user?._id,
  };

  const data = await taxationService.updateTaxation(payload, attachmentPayload);

  res.status(200).json(data);
});

// @desc    Delete taxation
// @route   DELETE /api/v1/taxation/:id
// @access  Private
exports.deleteTaxation = asyncHandler(async (req, res) => {
  const payload = {
    workspace: req.context?.workspace?._id,
    id: req.params.id,
  };

  const data = await taxationService.deleteTaxation(payload);

  res.status(200).json(data);
});
