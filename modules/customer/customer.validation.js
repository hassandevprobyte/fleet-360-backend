const Boom = require("@hapi/boom");

// Repositories
const customerRepository = require("./customer.repository");

// Constants
const { MESSAGE } = require("../../common/constants");

exports.throwErrorIfCustomerDoesNotExistInContextOfWorkspace = async (customerId, workspaceId) => {
  const customer = await customerRepository.getCustomerByIdAndWorkspace(customerId, workspaceId);

  if (!customer) {
    throw Boom.notFound(MESSAGE.error.customer.notFound);
  }

  return customer;
};
