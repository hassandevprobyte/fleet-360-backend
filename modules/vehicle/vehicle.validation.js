const Boom = require("@hapi/boom");

// Repositories
const vehicleRepository = require("./vehicle.repository");

// Constants
const { MESSAGE: message } = require("../../common/constants");

exports.throwErrorIfVehicleDoesNotExistInContextOfWorkspace = async (vehicleId, workspaceId) => {
  const vehicle = await vehicleRepository.getVehicleByIdAndWorkspaceId(vehicleId, workspaceId);

  if (!vehicle) {
    throw Boom.notFound(message.error.vehicle.notFound);
  }

  return vehicle;
};

exports.throwErrorIfVehicleLicensePlateExistsInContextOfWorkspace = async (licensePlate, workspaceId) => {
  const licensePlateExists = await vehicleRepository.getVehicleByLicensePlateAndWorkspaceId(licensePlate, workspaceId);

  if (licensePlateExists) {
    throw Boom.conflict(message.error.vehicle.licensePlateExists);
  }
};

exports.throwErrorIfVehicleDoesNotExistsInWorkspace = async (vehicleId, workspaceId) => {
  const vehicle = await vehicleRepository.getVehicleByIdAndWorkspaceId(vehicleId, workspaceId);

  if (!vehicle) {
    throw Boom.notFound(message.error.vehicle.notFound);
  }

  return vehicle;
};

exports.throwErrorIfCurrentOdometerIsLessThanInitialOdometer = (currentOdometer, initialOdometer) => {
  if (initialOdometer > currentOdometer) {
    throw Boom.conflict(message.error.vehicle.invalidOdometer);
  }
};
