const Boom = require("@hapi/boom");

// Repositories
const taxationRepository = require("./taxation.repository");

// Constants
const { MESSAGE: message } = require("../../common/constants");

exports.throwErrorIfTaxationDoesNotExistInContextOfWorkspace = async (taxationId, workspaceId) => {
  const taxation = await taxationRepository.getTaxationByIdAndWorkspaceId(taxationId, workspaceId);

  if (!taxation) {
    throw Boom.notFound(message.error.taxation.notFound);
  }

  return taxation;
};
