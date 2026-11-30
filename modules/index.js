const Boom = require("@hapi/boom");
const express = require("express");
const router = express.Router();

// Middlewares
const { authLimiter } = require("../middleware/rateLimiter");
const checkPermissions = require("../middleware/checkPermissions");
const protect = require("../middleware/authMiddleware");
const queryFilters = require("../middleware/queryFilters");
const requireSuperAdminAccess = require("../middleware/requireSuperAdminAccess");
const requireWorkspaceContext = require("../middleware/requireWorkspaceContext");
const requireWorkspaceAccess = require("../middleware/requireWorkspaceAccess");

// Constants
const { MODELS } = require("../common/constants");

// Admin routes
const adminRoutes = [
  { path: "/users", resource: MODELS.USER, route: require("./user/user.route") },
  { path: "/workspaces", resource: MODELS.WORKSPACE, route: require("./workspace/workspace.admin.route") },
];

// Workspace routes
const workspaceRoutes = [
  { path: "/attachments", resource: MODELS.ATTACHMENT, route: require("./attachment/attachment.route") },
  { path: "/customers", resource: MODELS.CUSTOMER, route: require("./customer/customer.route") },
  { path: "/depreciations", resource: MODELS.DEPRECIATION, route: require("./depreciation/depreciation.route") },
  { path: "/vehicles", resource: MODELS.VEHICLE, route: require("./vehicle/vehicle.route") },
  { path: "/insurance", resource: MODELS.INSURANCE, route: require("./insurance/insurance.route") },
  { path: "/maintenance", resource: MODELS.MAINTENANCE, route: require("./maintenance/maintenance.route") },
  { path: "/picklists", resource: MODELS.PICKLIST, route: require("./picklist/picklist.route") },
  { path: "/taxation", resource: MODELS.TAXATION, route: require("./taxation/taxation.route") },
  { path: "/roles", resource: MODELS.ROLE, route: require("./role/role.route") },
  { path: "/users", resource: MODELS.USER, route: require("./user/user.route") },
  { path: "/", resource: MODELS.WORKSPACE, route: require("./workspace/workspace.route") },
];

// Route registration helper
const registerRoutes = (routes, { permissions = false } = {}) => {
  const childRouter = express.Router({ mergeParams: true });

  routes.forEach(({ path, resource, route }) => {
    if (!path || !resource || !route) {
      throw Boom.conflict("Invalid route");
    }

    const middlewares = [];

    if (permissions) {
      middlewares.push(checkPermissions(resource));
    }

    middlewares.push(queryFilters(resource));

    childRouter.use(path, ...middlewares, route);
  });

  return childRouter;
};

// Auth Routes
router.use("/auth", authLimiter, require("./auth/auth.route"));

// Admin Routes
router.use("/admin", protect, requireSuperAdminAccess, registerRoutes(adminRoutes));
router.use("/admin/:slug", protect, requireSuperAdminAccess, requireWorkspaceContext, requireWorkspaceAccess, registerRoutes(workspaceRoutes, { permissions: true }));

// User Routes
router.use("/:slug", protect, requireWorkspaceContext, requireWorkspaceAccess, registerRoutes(workspaceRoutes, { permissions: true }));

module.exports = router;
