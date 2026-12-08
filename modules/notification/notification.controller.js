const asyncHandler = require("express-async-handler");

// Services
const notificationService = require("./notification.service");

// Scope
const notificationScope = require("./notification.scope");

// @desc    Get all notification
// @route   GET /api/v1/notification/all
// @access  Private
exports.getAllNotifications = asyncHandler(async (req, res) => {
  const scopeQuery = notificationScope.scope(req.context?.user, req.context?.workspace?._id);

  const filters = { ...req.query, ...scopeQuery };

  const data = await notificationService.getAllNotifications(filters);

  res.status(200).json(data);
});

// @desc    Get notification with pagination
// @route   GET /api/v1/notification
// @access  Private
exports.getNotificationWithPagination = asyncHandler(async (req, res) => {
  const scopeQuery = notificationScope.scope(req.context?.user, req.context?.workspace?._id);

  const payload = {
    filters: { ...req.filters, ...scopeQuery },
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
  await notificationScope.authorizeByScope(req.context?.user, req.params.id);

  const data = await notificationService.getNotificationById(req.params.id);

  res.status(200).json(data);
});

// @desc    Count unread notification
// @route   DELETE /api/v1/notification/count-unread
// @access  Private
exports.getUnreadNotificationsCount = asyncHandler(async (req, res) => {
  const scopeQuery = notificationScope.scope(req.context?.user, req.context?.workspace?._id);

  const filters = { ...req.filters, ...scopeQuery };

  const data = await notificationService.getUnreadNotificationsCount(filters);

  res.status(200).json(data);
});

// @desc    Create a new notification
// @route   POST /api/v1/notification
// @access  Private
exports.createNotification = asyncHandler(async (req, res) => {
  const payload = {
    user: req.body.user,
    workspace: req.body.workspace,
    type: req.body.type,
    title: req.body.title,
    content: req.body.content,
    actionLinks: req.body.actionLinks,
    readAt: req.body.readAt,
    expiresAt: req.body.expiresAt,
    metadata: req.body.metadata,
    createdBy: req.context?.user._id,
  };

  const attachmentPayload = {
    attachments: req.files?.attachments,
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
    id: req.params.id,
    type: req.body.type,
    title: req.body.title,
    content: req.body.content,
    actionLinks: req.body.actionLinks,
    readAt: req.body.readAt,
    expiresAt: req.body.expiresAt,
    metadata: req.body.metadata,
    removedAttachments: req.body.removedAttachments,
  };

  const attachmentPayload = {
    attachments: req.files?.attachments,
    uploadedBy: req.context?.user._id,
  };

  const data = await notificationService.updateNotification(payload, attachmentPayload);

  res.status(200).json(data);
});

// @desc    Delete notification
// @route   DELETE /api/v1/notification/read
// @access  Private
exports.markNotificationsAsRead = asyncHandler(async (req, res) => {
  const payload = {
    user: req.context?.user?._id,
    workspace: req.context?.workspace?._id,
    ids: req.body.ids,
  };

  const data = await notificationService.markNotificationsAsRead(payload);

  res.status(200).json(data);
});

// @desc    Delete notification
// @route   DELETE /api/v1/notification/:id
// @access  Private
exports.deleteNotification = asyncHandler(async (req, res) => {
  await notificationScope.authorizeByScope(req.context?.user, req.params.id);

  const data = await notificationService.deleteNotification(req.params.id);

  res.status(200).json(data);
});
