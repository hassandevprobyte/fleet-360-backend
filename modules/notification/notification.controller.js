const asyncHandler = require("express-async-handler");

// Services
const notificationService = require("./notification.service");

// @desc    Get all notification
// @route   GET /api/v1/notification/all
// @access  Private
exports.getAllNotification = asyncHandler(async (req, res) => {
  const data = await notificationService.getAllNotification(req.filters);

  res.status(200).json(data);
});

// @desc    Get notification with pagination
// @route   GET /api/v1/notification
// @access  Private
exports.getNotificationWithPagination = asyncHandler(async (req, res) => {
  const payload = {
    filters: req.filters,
    page: req.pagination.page,
    pageSize: req.pagination.pageSize,
    sort: req.pagination.sort,
  };

  const data = await notificationService.getNotificationWithPagination(payload);

  res.status(200).json(data);
});

// @desc    Get notification by id
// @route   GET /api/v1/notification/:id
// @access  Private
exports.getNotificationById = asyncHandler(async (req, res) => {
  const data = await notificationService.getNotificationById(req.params.id);

  res.status(200).json(data);
});

// @desc    Create a new notification
// @route   POST /api/v1/notification
// @access  Private
exports.createNotification = asyncHandler(async (req, res) => {
  const payload = {
    workspace: req.context?.workspace?._id,
    vehicle: req.body.vehicle,
    type: req.body.type,
    status: req.body.status,
    priority: req.body.priority,
    vendor: req.body.vendor,
    status: req.body.status,
    startDate: req.body.startDate,
    endDate: req.body.endDate,
    odometer: req.body.odometer,
    cost: req.body.cost,
    checklist: req.body.checklist,
    notes: req.body.notes,
    createdBy: req.context?.user._id,
  };

  const attachmentPayload = {
    beforeImages: req.files?.beforeImages,
    afterImages: req.files?.afterImages,
    uploadedBy: req.context?.user._id,
  };

  const data = await notificationService.createNotification(payload, attachmentPayload);

  res.status(201).json(data);
});

// @desc    Update notification
// @route   PATCH /api/v1/notification/:id
// @access  Private
exports.updateNotification = asyncHandler(async (req, res) => {
  const payload = {
    workspace: req.context?.workspace?._id,
    id: req.params.id,
    vehicle: req.body.vehicle,
    type: req.body.type,
    status: req.body.status,
    priority: req.body.priority,
    vendor: req.body.vendor,
    status: req.body.status,
    startDate: req.body.startDate,
    endDate: req.body.endDate,
    odometer: req.body.odometer,
    cost: req.body.cost,
    checklist: req.body.checklist,
    notes: req.body.notes,
    removedBeforeImages: req.body.removedBeforeImages,
    removedAfterImages: req.body.removedAfterImages,
  };

  const attachmentPayload = {
    beforeImages: req.files?.beforeImages,
    afterImages: req.files?.afterImages,
    uploadedBy: req.context?.user._id,
  };

  const data = await notificationService.updateNotification(payload, attachmentPayload);

  res.status(200).json(data);
});

// @desc    Delete notification
// @route   DELETE /api/v1/notification/:id
// @access  Private
exports.deleteNotification = asyncHandler(async (req, res) => {
  const data = await notificationService.deleteNotification(req.params.id);

  res.status(200).json(data);
});
