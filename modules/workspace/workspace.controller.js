const asyncHandler = require("express-async-handler");

// Services
const workspaceService = require("./workspace.service");

// Scope
const workspaceScope = require("./workspace.scope");

// @desc    Get all workspace
// @route   GET /api/v1/workspaces/all
// @access  Private
exports.getAllWorkspaces = asyncHandler(async (req, res) => {
  const scopeQuery = workspaceScope.scope(req.context?.user);
  delete req.filters.workspace;

  const data = await workspaceService.getAllWorkspaces({ ...req.filters, ...scopeQuery });

  res.status(200).json(data);
});

// @desc    Get workspace with pagination
// @route   GET /api/v1/workspaces
// @access  Private
exports.getWorkspacesWithPagination = asyncHandler(async (req, res) => {
  const scopeQuery = workspaceScope.scope(req.context?.user);
  delete req.filters.workspace;

  const payload = {
    filters: { ...req.filters, ...scopeQuery },
    page: req.pagination.page,
    pageSize: req.pagination.pageSize,
    sort: req.pagination.sort,
  };

  const data = await workspaceService.getWorkspacesWithPagination(payload);

  res.status(200).json(data);
});

// @desc    Get workspace by id
// @route   GET /api/v1/workspaces/:id
// @access  Private
exports.getWorkspaceById = asyncHandler(async (req, res) => {
  await workspaceScope.authorizeByScope(req.context?.user, req.context?.workspace?._id || req.params.id);

  const data = await workspaceService.getWorkspaceById(req.context?.workspace?._id || req.params.id);

  res.status(200).json(data);
});

// @desc    Create a new workspace
// @route   POST /api/v1/workspace
// @access  Private
exports.createWorkspace = asyncHandler(async (req, res) => {
  const payload = {
    title: req.body.title,
    description: req.body.description,
    color: req.body.color,
    status: req.body.status,
    members: req.body.members,
    settings: req.body.settings,
  };

  const data = await workspaceService.createWorkspace(payload);

  res.status(201).json(data);
});

// @desc    Update workspace
// @route   PATCH /api/v1/workspaces/:id
// @access  Private
exports.updateWorkspace = asyncHandler(async (req, res) => {
  await workspaceScope.authorizeByScope(req.context?.user, req.context?.workspace?._id || req.params.id);

  const payload = {
    id: req.context?.workspace?._id || req.params.id,
    title: req.body.title,
    description: req.body.description,
    color: req.body.color,
    status: req.body.status,
    members: req.body.members,
    settings: req.body.settings,
  };

  const data = await workspaceService.updateWorkspace(payload);

  res.status(200).json(data);
});

// @desc    Delete workspace
// @route   DELETE /api/v1/workspaces/:id
// @access  Private
exports.deleteWorkspace = asyncHandler(async (req, res) => {
  await workspaceScope.authorizeByScope(req.context?.user, req.context?.workspace?._id || req.params.id);

  const data = await workspaceService.deleteWorkspace(req.context?.workspace?._id || req.params.id);

  res.status(200).json(data);
});
