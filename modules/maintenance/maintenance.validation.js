const Boom = require("@hapi/boom");

// Repositories
const maintenanceRepository = require("./maintenance.repository");

// Constants
const { MESSAGE: message } = require("../../common/constants");

exports.throwErrorIfMaintenanceDoesNotExistInContextOfWorkspace = async (maintenanceId, workspaceId) => {
  const maintenance = await maintenanceRepository.getMaintenanceByIdAndWorkspaceId(maintenanceId, workspaceId);

  if (!maintenance) {
    throw Boom.notFound(message.error.maintenance.notFound);
  }

  return maintenance;
};
