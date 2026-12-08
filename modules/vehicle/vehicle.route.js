const express = require("express");
const router = express.Router();

// Config
const env = require("../../config/env");

// Common
const { MIME_TYPES } = require("../../common/constants");

// Controllers
const vehicleController = require("./vehicle.controller");

// Middlewares
const uploadMiddleware = require("../../middleware/uploadMiddleware");

const upload = uploadMiddleware({
  destination: `${env.UPLOAD.DIRECTORY}/vehicle`,
  uploadType: "fields",
  field: [
    { name: "images", maxCount: 10 },
    { name: "documents", maxCount: 10 },
  ],
  allowedMimeTypes: [...MIME_TYPES.IMAGES, ...MIME_TYPES.VIDEOS, ...MIME_TYPES.DOCUMENTS],
});

router.route("/").get(vehicleController.getVehiclesWithPagination).post(upload, vehicleController.createVehicle);
router.route("/all").get(vehicleController.getAllVehicles);
router.route("/export").get(vehicleController.exportVehicle);
router.route("/:id").get(vehicleController.getVehicleById).patch(upload, vehicleController.updateVehicle).delete(vehicleController.deleteVehicle);

module.exports = router;
