const express = require("express");
const router = express.Router();

// Controllers
const userController = require("./user.controller");

router.route("/").get(userController.getUsersWithPagination);
router.route("/all").get(userController.getAllUsers);
router.route("/:id").get(userController.getUserById).patch(userController.updateUser);

module.exports = router;
