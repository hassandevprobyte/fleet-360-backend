const express = require("express");
const router = express.Router();

// Controllers
const subscriptionController = require("./subscription.controller");

router.route("/").get(subscriptionController.getSubscriptionWithPagination).post(subscriptionController.createSubscription);
router.route("/all").get(subscriptionController.getAllSubscription);
router.route("/:id").get(subscriptionController.getSubscriptionById).patch(subscriptionController.updateSubscription).delete(subscriptionController.deleteSubscription);

module.exports = router;
