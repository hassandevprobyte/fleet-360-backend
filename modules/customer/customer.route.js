const express = require("express");
const router = express.Router();

// Controllers
const customerController = require("./customer.controller");

// Multer
const uploadMiddleware = require("../../middleware/uploadMiddleware");
const upload = uploadMiddleware({
  destination: "public/uploads/customer",
  uploadType: "fields",
  field: [{ name: "avatar", maxCount: 1 }],
});

router.route("/").get(customerController.getCustomerWithPagination).post(upload, customerController.createCustomer);
router.route("/all").get(customerController.getAllCustomer);
router.route("/:id").get(customerController.getCustomerById).patch(upload, customerController.updateCustomer).delete(customerController.deleteCustomer);

module.exports = router;
