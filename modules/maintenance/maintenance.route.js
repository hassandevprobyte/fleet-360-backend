const express = require("express");
const router = express.Router();

// Config
const env = require("../../config/env");

// Common
const { MIME_TYPES } = require("../../common/constants");

// Controllers
const maintenanceController = require("./maintenance.controller");

// Middlewares
const uploadMiddleware = require("../../middleware/uploadMiddleware");

const upload = uploadMiddleware({
  destination: `${env.UPLOAD.DIRECTORY}/maintenance`,
  uploadType: "fields",
  field: [
    { name: "beforeImages", maxCount: 10 },
    { name: "afterImages", maxCount: 10 },
  ],
  allowedMimeTypes: [...MIME_TYPES.IMAGES, ...MIME_TYPES.VIDEOS, ...MIME_TYPES.DOCUMENTS],
});

router.route("/").get(maintenanceController.getMaintenanceWithPagination).post(upload, maintenanceController.createMaintenance);
router.route("/all").get(maintenanceController.getAllMaintenance);
router.route("/:id").get(maintenanceController.getMaintenanceById).patch(upload, maintenanceController.updateMaintenance).delete(maintenanceController.deleteMaintenance);

module.exports = router;
