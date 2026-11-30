const Boom = require("@hapi/boom");

// Repositories
const insuranceRepository = require("./insurance.repository");

// Constants
const { MESSAGE: message } = require("../../common/constants");

exports.throwErrorIfInsuranceDoesNotExistInContextOfWorkspace = async (insuranceId, workspaceId) => {
  const insurance = await insuranceRepository.getInsuranceByIdAndWorkspaceId(insuranceId, workspaceId);

  if (!insurance) {
    throw Boom.notFound(message.error.insurance.notFound);
  }

  return insurance;
};
