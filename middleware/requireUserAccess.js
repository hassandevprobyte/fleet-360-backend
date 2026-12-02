const Boom = require("@hapi/boom");
const asyncHandler = require("express-async-handler");

// Validations
const userValidation = require("../modules/user/user.validation");

// Constants
const { MESSAGE, PLATFORM_ROLES } = require("../common/constants");

const requireUserAccess = asyncHandler(async (req, res, next) => {
  if (!req.context?.user?._id) {
    throw Boom.forbidden(MESSAGE.error.auth.forbidden);
  }

  const user = await userValidation.throwErrorIfUserDoesNotExist(req.context?.user?._id);

  if (user.platformRole !== PLATFORM_ROLES.USER) {
    throw Boom.unauthorized(MESSAGE.error.auth.unauthorized);
  }

  next();
});

module.exports = requireUserAccess;
