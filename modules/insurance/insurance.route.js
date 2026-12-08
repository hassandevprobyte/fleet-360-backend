const express = require("express");
const router = express.Router();

// Config
const env = require("../../config/env");

// Common
const { MIME_TYPES } = require("../../common/constants");

// Controllers
const insuranceController = require("./insurance.contoller");

// Multer
const uploadMiddleware = require("../../middleware/uploadMiddleware");
const upload = uploadMiddleware({
  destination: `${env.UPLOAD.DIRECTORY}/insurance`,
  uploadType: "fields",
  field: [{ name: "documents", maxCount: 10 }],
  allowedMimeTypes: [...MIME_TYPES.IMAGES, ...MIME_TYPES.DOCUMENTS],
});

router.route("/").get(insuranceController.getInsuranceWithPagination).post(upload, insuranceController.createInsurance);
router.route("/all").get(insuranceController.getAllInsurance);
router.route("/:id").get(insuranceController.getInsuranceById).patch(upload, insuranceController.updateInsurance).delete(insuranceController.deleteInsurance);

module.exports = router;
