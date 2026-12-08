const Boom = require("@hapi/boom");
const express = require("express");
const router = express.Router();

// Middlewares
const { authLimiter } = require("../middleware/rateLimiter");
const checkPermissions = require("../middleware/checkPermissions");
const protect = require("../middleware/authMiddleware");
const queryFilters = require("../middleware/queryFilters");
const requireWorkspaceContext = require("../middleware/requireWorkspaceContext");
const requireWorkspaceAccess = require("../middleware/requireWorkspaceAccess");
const requirePlatformAccess = require("../middleware/requirePlatformAccess");

// Constants
const { MODELS } = require("../common/constants");

// Admin routes
const platformRoutes = [
  { path: "/notifications", resource: MODELS.NOTIFICATION, route: require("./notification/notification.route") },
  { path: "/subscriptions", resource: MODELS.SUBSCRIPTION, route: require("./subscription/subscription.route") },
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
  { path: "/notifications", resource: MODELS.NOTIFICATION, route: require("./notification/notification.route") },
  { path: "/picklists", resource: MODELS.PICKLIST, route: require("./picklist/picklist.route") },
  { path: "/taxation", resource: MODELS.TAXATION, route: require("./taxation/taxation.route") },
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
router.use("/", protect, requirePlatformAccess, registerRoutes(platformRoutes, { permissions: true }));
router.use("/:slug", protect, requireWorkspaceContext, requireWorkspaceAccess, registerRoutes(workspaceRoutes, { permissions: true }));

module.exports = router;
