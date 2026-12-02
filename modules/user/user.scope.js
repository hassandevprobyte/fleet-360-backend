const Boom = require("@hapi/boom");

// Validations
const userValidation = require("./user.validation");

// Constants
const { MESSAGE, PLATFORM_ROLES } = require("../../common/constants");

exports.authorizeByScope = async (authUser, userId) => {
  if (!authUser) {
    throw Boom.forbidden(MESSAGE.error.auth.forbidden);
  }

  const user = await userValidation.throwErrorIfUserDoesNotExist(userId);

  switch (authUser.platformRole) {
    case PLATFORM_ROLES.SUPER_ADMIN:
      return true;

    case PLATFORM_ROLES.USER:
      if (String(authUser._id) === String(user._id)) {
        return true;
      }

    default:
      throw Boom.forbidden(MESSAGE.error.auth.forbidden);
  }
};
