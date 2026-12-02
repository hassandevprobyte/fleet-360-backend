const Boom = require("@hapi/boom");

// Validations
const workspaceValidation = require("./workspace.validation");

// Constants
const { MESSAGE, PLATFORM_ROLES, WORKSPACE_ROLES } = require("../../common/constants");

exports.scope = (authUser) => {
  if (!authUser) {
    throw Boom.forbidden(MESSAGE.error.auth.forbidden);
  }

  switch (authUser?.platformRole) {
    case PLATFORM_ROLES.SUPER_ADMIN:
      return {};

    case PLATFORM_ROLES.USER:
      return { members: { $elemMatch: { user: authUser._id } } };

    default:
      throw Boom.forbidden(MESSAGE.error.auth.forbidden);
  }
};

exports.authorizeByScope = async (authUser, workspaceId) => {
  if (!authUser) {
    throw Boom.forbidden(MESSAGE.error.auth.forbidden);
  }

  const workspace = await workspaceValidation.throwErrorIfWorkspaceDoesNotExist(workspaceId);

  switch (authUser.platformRole) {
    case PLATFORM_ROLES.SUPER_ADMIN:
      return true;

    case PLATFORM_ROLES.USER:
      const member = workspace.members?.find((member) => String(member.user?._id) === String(authUser._id));
      if (member && Object.values(WORKSPACE_ROLES).includes(member.role)) {
        return true;
      }

    default:
      throw Boom.forbidden(MESSAGE.error.auth.forbidden);
  }
};
