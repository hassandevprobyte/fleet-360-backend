const Boom = require("@hapi/boom");

// Validations
const notificationValidation = require("./notification.validation");

// Constants
const { MESSAGE, PLATFORM_ROLES } = require("../../common/constants");

exports.scope = (authUser, workspaceId = null) => {
  if (!authUser) {
    throw Boom.forbidden(MESSAGE.error.auth.forbidden);
  }

  switch (authUser?.platformRole) {
    case PLATFORM_ROLES.SUPER_ADMIN:
      return {};

    case PLATFORM_ROLES.USER:
      return { user: authUser._id, workspace: workspaceId };

    default:
      throw Boom.forbidden(MESSAGE.error.auth.forbidden);
  }
};

exports.authorizeByScope = async (authUser, notificationId) => {
  if (!authUser) {
    throw Boom.forbidden(MESSAGE.error.auth.forbidden);
  }

  const notification = await notificationValidation.throwErrorIfNotificationDoesNotExist(notificationId);

  switch (authUser.platformRole) {
    case PLATFORM_ROLES.SUPER_ADMIN:
      return true;

    case PLATFORM_ROLES.USER:
      if (String(authUser._id) === String(notification?.user?._id)) {
        return true;
      }

    default:
      throw Boom.forbidden(MESSAGE.error.auth.forbidden);
  }
};
