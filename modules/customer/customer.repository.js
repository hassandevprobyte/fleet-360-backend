const Customer = require("./customer.model");

const POPULATION_PIPELINE = [{ path: "workspace" }, { path: "avatar" }, { path: "createdBy" }];

exports.getAllCustomer = async (filters) => {
  return Customer.find(filters).sort({ createdAt: -1 }).populate(POPULATION_PIPELINE).lean();
};

exports.getCustomerWithPagination = async (filters, offset, pageSize, sort) => {
  return Customer.find(filters).skip(offset).limit(pageSize).sort(sort).populate(POPULATION_PIPELINE).lean();
};

exports.getCustomerCount = async (filters) => {
  return Customer.countDocuments(filters);
};

exports.getCustomerById = async (customerId) => {
  return Customer.findById(customerId).populate(POPULATION_PIPELINE).lean();
};

exports.getCustomerByIdAndWorkspace = async (customerId, workspaceId) => {
  return Customer.findOne({ _id: customerId, workspace: workspaceId }).populate(POPULATION_PIPELINE).lean();
};

exports.getCustomerByVehicleId = async (vehicleId) => {
  return Customer.findOne({ vehicle: vehicleId }).populate(POPULATION_PIPELINE).lean();
};

exports.createCustomer = async (payload) => {
  return Customer.create(payload);
};

exports.updateCustomerById = async (customerId, payload) => {
  return Customer.findByIdAndUpdate(customerId, payload, { returnDocument: "after" });
};

exports.deleteCustomerById = async (customerId) => {
  return Customer.findByIdAndDelete(customerId);
};

exports.deleteBulkCustomerByWorkspaceId = async (workspaceId) => {
  return Customer.deleteMany({ workspace: workspaceId });
};
