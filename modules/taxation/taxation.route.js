const express = require("express");
const router = express.Router();

// Config
const env = require("../../config/env");

// Common
const { MIME_TYPES } = require("../../common/constants");

// Controllers
const taxationController = require("./taxation.controller");

// Middlewares
const uploadMiddleware = require("../../middleware/uploadMiddleware");

const upload = uploadMiddleware({
  destination: `${env.UPLOAD.DIRECTORY}/taxation`,
  uploadType: "fields",
  field: [{ name: "documents", maxCount: 10 }],
  allowedMimeTypes: [...MIME_TYPES.IMAGES, ...MIME_TYPES.DOCUMENTS],
});

router.route("/").get(taxationController.getTaxationWithPagination).post(upload, taxationController.createTaxation);
router.route("/all").get(taxationController.getAllTaxation);
router.route("/:id").get(taxationController.getTaxationById).patch(upload, taxationController.updateTaxation).delete(taxationController.deleteTaxation);

module.exports = router;
