const bcrypt = require("bcrypt");
const Boom = require("@hapi/boom");

// Repositories
const userRepository = require("../user/user.repository");
const workspaceRepository = require("../workspace/workspace.repository");

// Constants
const { MESSAGE: message } = require("../../common/constants");

exports.throwErrorIfUserEmailDoesNotExist = async (userEmail) => {
  const user = await userRepository.getUserByEmail(userEmail);

  if (!user) {
    throw Boom.notFound(message.error.auth.emailNotExists);
  }

  return user;
};

exports.throwErrorIfUserIsInactive = (user) => {
  if (!user.isActive) {
    throw Boom.forbidden(message.error.auth.accessDenied);
  }
};

exports.throwErrorIfPasswordIncorrect = async (plainPassword, hashedPassword) => {
  const match = await bcrypt.compare(plainPassword, hashedPassword);

  if (!match) {
    throw Boom.badRequest(message.error.auth.invalidCredentials);
  }
};

exports.throwErrorIfUserEmailIsVerified = async (userId) => {
  const user = await userRepository.getUserById(userId);

  if (user.isEmailVerified) {
    throw Boom.badRequest(message.error.auth.emailVerified);
  }
};

exports.throwErrorIfAnyUserWorkspaceDoesNotExist = async (userId) => {
  const workspaces = await workspaceRepository.getWorkspacesByUserId(userId);

  if (!workspaces.length > 0) {
    throw Boom.notFound(message.error.workspace.notFound);
  }

  return workspaces;
};
