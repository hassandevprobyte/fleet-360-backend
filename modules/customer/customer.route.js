const express = require("express");
const router = express.Router();

// Config
const env = require("../../config/env");

// Common
const { MIME_TYPES } = require("../../common/constants");

// Controllers
const customerController = require("./customer.controller");

// Middlewares
const uploadMiddleware = require("../../middleware/uploadMiddleware");

const upload = uploadMiddleware({
  destination: `${env.UPLOAD.DIRECTORY}/customer`,
  uploadType: "fields",
  field: [{ name: "avatar", maxCount: 1 }],
  allowedMimeTypes: [...MIME_TYPES.IMAGES],
});

router.route("/").get(customerController.getCustomerWithPagination).post(upload, customerController.createCustomer);
router.route("/all").get(customerController.getAllCustomer);
router.route("/:id").get(customerController.getCustomerById).patch(upload, customerController.updateCustomer).delete(customerController.deleteCustomer);

module.exports = router;
