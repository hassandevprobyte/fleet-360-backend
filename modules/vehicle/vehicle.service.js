const lodash = require("lodash");

// Services
const attachmentService = require("../attachment/attachment.service");

// Repositories
const vehicleRepository = require("./vehicle.repository");
const depreciationRepository = require("../depreciation/depreciation.repository");
const maintenanceRepository = require("../maintenance/maintenance.repository");

// Validations
const joi = require("../../config/joi");
const joiSchema = require("./vehicle.schema");
const vehicleValidation = require("./vehicle.validation");
const picklistValidation = require("../picklist/picklist.validation");
const customerValidation = require("../customer/customer.validation");
const workspaceValidation = require("../workspace/workspace.validation");

// Jobs
const queueJobs = require("../../jobs/queues");

// Helpers
const attachmentHelpers = require("../attachment/attachment.helper");
const vehicleHelpers = require("./vehicle.helper");

// Utilities
const excel = require("../../common/utils/excel");
const formatters = require("../../common/formatters");
const validators = require("../../common/validators");
const removeUploadedFiles = require("../../common/utils/removeUploadedFiles");

// Constants
const { CURRENCY, MODELS, QUEUES, WORKERS, LOCALES, STATUSES } = require("../../common/constants");

exports.getAllVehicles = async (filters) => {
  return vehicleRepository.getAllVehicles(filters);
};

exports.getVehiclesWithPagination = async (payload) => {
  const { filters, page, pageSize, sort } = payload;
  const offset = (page - 1) * pageSize;

  const [vehicles, totalCount] = await Promise.all([vehicleRepository.getVehiclesWithPagination(filters, offset, pageSize, sort), vehicleRepository.getVehiclesCount(filters)]);

  const meta = { totalCount, totalPages: Math.ceil(totalCount / pageSize), page, pageSize };

  return { data: vehicles, meta };
};

exports.getVehicleById = async (payload) => {
  const validatedPayload = joi.validate(payload, joiSchema.getVehicleById);

  return vehicleValidation.throwErrorIfVehicleDoesNotExistInContextOfWorkspace(validatedPayload.id, validatedPayload.workspace);
};

exports.createVehicle = async (payload, attachmentPayload) => {
  try {
    const validatedPayload = joi.validate(payload, joiSchema.createVehicle);
    validatedPayload.currentOdometer = validatedPayload.initialOdometer;

    await Promise.all([
      workspaceValidation.throwErrorIfWorkspaceDoesNotExist(validatedPayload.workspace),
      vehicleValidation.throwErrorIfVehicleLicensePlateExistsInContextOfWorkspace(validatedPayload.licensePlate, validatedPayload.workspace),
      picklistValidation.throwErrorIfPicklistDoesNotExistInContextOfWorkspace(validatedPayload.make, validatedPayload.workspace),
      picklistValidation.throwErrorIfPicklistDoesNotExistInContextOfWorkspace(validatedPayload.model, validatedPayload.workspace),
      picklistValidation.throwErrorIfPicklistDoesNotExistInContextOfWorkspace(validatedPayload.type, validatedPayload.workspace),
      picklistValidation.throwErrorIfPicklistDoesNotExistInContextOfWorkspace(validatedPayload.fuelType, validatedPayload.workspace),
      picklistValidation.throwErrorIfPicklistDoesNotExistInContextOfWorkspace(validatedPayload.transmission, validatedPayload.workspace),
      picklistValidation.throwErrorIfPicklistDoesNotExistInParentPicklistInContextOfWorkspace(validatedPayload.model, validatedPayload.make, validatedPayload.workspace),
    ]);

    if (validatedPayload.customer) {
      await customerValidation.throwErrorIfCustomerDoesNotExistInContextOfWorkspace(validatedPayload.customer, validatedPayload.workspace);
    }

    if (validatedPayload.condition) {
      await picklistValidation.throwErrorIfPicklistDoesNotExistInContextOfWorkspace(validatedPayload.condition, validatedPayload.workspace);
    } else {
      const condition = await picklistValidation.throwErrorIfDefaultPicklistDoesNotExistInContext(validatedPayload.workspace, MODELS.VEHICLE, "condition");

      validatedPayload.condition = condition._id;
    }

    // TODO: Make it perfect or better
    vehicleHelpers.validateVehicleStatus({ status: validatedPayload.status, user: validatedPayload.user });

    const vehicle = await vehicleRepository.createVehicle(validatedPayload);

    // if (validatedPayload.isDepreciable) {
    //   await queueJobs.enqueue(QUEUES.DEPRECIATION, WORKERS.DEPRECIATION, { depreciationId: depreciation._id });
    // }

    const updatePayload = {};
    const attachmentTypes = ["documents", "images"];

    for (const attachmentType of attachmentTypes) {
      if (attachmentPayload?.[attachmentType]?.length) {
        await attachmentHelpers.buildAttachmentUpdate({
          update: updatePayload,
          field: attachmentType,
          resource: MODELS.VEHICLE,
          resourceId: vehicle._id,
          files: attachmentPayload[attachmentType],
          uploadedBy: attachmentPayload.uploadedBy,
        });
      }
    }

    if (!Object.keys(updatePayload).length) return vehicle;

    return vehicleRepository.updateVehicleById(vehicle._id, updatePayload);
  } catch (error) {
    await removeUploadedFiles({ files: attachmentPayload });
    throw error;
  }
};

exports.updateVehicle = async (payload, attachmentPayload) => {
  try {
    const validatedPayload = joi.validate(payload, joiSchema.updateVehicle);

    const existingVehicle = await vehicleValidation.throwErrorIfVehicleDoesNotExistInContextOfWorkspace(validatedPayload.id, validatedPayload.workspace);
    const updatePayload = {};

    if (validatedPayload.make && validatedPayload.make !== String(existingVehicle?.make._id)) {
      await picklistValidation.throwErrorIfPicklistDoesNotExistInContextOfWorkspace(validatedPayload.make, String(existingVehicle?.workspace?._id));
      updatePayload.make = validatedPayload.make;
    }

    if (validatedPayload.model && validatedPayload.model !== String(existingVehicle?.model._id)) {
      await picklistValidation.throwErrorIfPicklistDoesNotExistInContextOfWorkspace(validatedPayload.model, String(existingVehicle?.workspace?._id));
      updatePayload.model = validatedPayload.model;
    }

    if (updatePayload.make || updatePayload.model) {
      const updatedModel = validatedPayload.model || String(existingVehicle?.model._id);
      const updatedMake = validatedPayload.make || String(existingVehicle?.make._id);

      await picklistValidation.throwErrorIfPicklistDoesNotExistInParentPicklistInContextOfWorkspace(updatedModel, updatedMake, String(existingVehicle?.workspace?._id));
    }

    if (validatedPayload.year && validatedPayload.year !== existingVehicle.year) {
      updatePayload.year = validatedPayload.year;
    }

    if (validatedPayload.type && validatedPayload.type !== String(existingVehicle?.type._id)) {
      await picklistValidation.throwErrorIfPicklistDoesNotExistInContextOfWorkspace(validatedPayload.type, String(existingVehicle?.workspace?._id));
      updatePayload.type = validatedPayload.type;
    }

    if (validatedPayload.fuelType && validatedPayload.fuelType !== String(existingVehicle?.fuelType._id)) {
      await picklistValidation.throwErrorIfPicklistDoesNotExistInContextOfWorkspace(validatedPayload.fuelType, String(existingVehicle?.workspace?._id));
      updatePayload.fuelType = validatedPayload.fuelType;
    }

    if (validatedPayload.transmission && validatedPayload.transmission !== String(existingVehicle?.transmission._id)) {
      await picklistValidation.throwErrorIfPicklistDoesNotExistInContextOfWorkspace(validatedPayload.transmission, String(existingVehicle?.workspace?._id));
      updatePayload.transmission = validatedPayload.transmission;
    }

    if (validatedPayload.customer && validatedPayload.customer !== String(existingVehicle?.customer._id)) {
      await customerValidation.throwErrorIfCustomerDoesNotExistInContextOfWorkspace(validatedPayload.customer, String(existingVehicle?.workspace?._id));
      updatePayload.customer = validatedPayload.customer;
    }

    if (validatedPayload.user && !lodash.isEqual(validatedPayload.user, existingVehicle?.user)) {
      updatePayload.user = validatedPayload.user;
    }

    if (validatedPayload.color && validatedPayload.color !== existingVehicle.color) {
      updatePayload.color = validatedPayload.color;
    }

    if (validatedPayload.licensePlate && validatedPayload.licensePlate !== existingVehicle.licensePlate) {
      await vehicleValidation.throwErrorIfVehicleLicensePlateExistsInContextOfWorkspace(validatedPayload.licensePlate, String(existingVehicle?.workspace?._id));
      updatePayload.licensePlate = validatedPayload.licensePlate;
    }

    if (validatedPayload.purchaseAmount && validatedPayload.purchaseAmount !== existingVehicle.purchaseAmount) {
      updatePayload.purchaseAmount = validatedPayload.purchaseAmount;
    }

    if (validatedPayload.purchaseDate && !validators.isSameDay(validatedPayload.purchaseDate, existingVehicle.purchaseDate)) {
      updatePayload.purchaseDate = validatedPayload.purchaseDate;
    }

    if (validatedPayload.rent && validatedPayload.rent !== existingVehicle.rent) {
      updatePayload.rent = validatedPayload.rent;
    }

    if (validatedPayload.initialOdometer && validatedPayload.initialOdometer !== existingVehicle.initialOdometer) {
      updatePayload.initialOdometer = validatedPayload.initialOdometer;
      if (existingVehicle.initialOdometer === existingVehicle.currentOdometer) {
        updatePayload.currentOdometer = validatedPayload.initialOdometer;
      }
    }

    if (validatedPayload.currentOdometer && validatedPayload.currentOdometer !== existingVehicle.currentOdometer) {
      updatePayload.currentOdometer = validatedPayload.currentOdometer;
    }

    if (validatedPayload.status && validatedPayload.status !== existingVehicle?.status) {
      vehicleHelpers.validateVehicleStatus({ status: validatedPayload.status, user: validatedPayload.user });

      updatePayload.status = validatedPayload.status;

      if (updatePayload.status === STATUSES.VEHICLE.IN_HOUSE) {
        updatePayload.$unset = { user: "" };
      }
    }

    if (validatedPayload.condition && validatedPayload.condition !== String(existingVehicle?.condition._id)) {
      await picklistValidation.throwErrorIfPicklistDoesNotExistInContextOfWorkspace(validatedPayload.condition, String(existingVehicle?.workspace?._id));
      updatePayload.condition = validatedPayload.condition;
    }

    if (validatedPayload.usefulLife && validatedPayload.usefulLife !== existingVehicle.usefulLife) {
      updatePayload.usefulLife = validatedPayload.usefulLife;
    }

    if (validatedPayload.inspector && validatedPayload.inspector !== String(existingVehicle?.inspector)) {
      updatePayload.inspector = validatedPayload.inspector;
    }

    if (validatedPayload.assignedOn && !validators.isSameDay(validatedPayload.assignedOn, existingVehicle?.assignedOn)) {
      updatePayload.assignedOn = validatedPayload.assignedOn;
    }

    const updatedAttachments = [
      {
        field: "documents",
        removeLabel: "removedDocuments",
      },
      {
        field: "images",
        removeLabel: "removedImages",
      },
    ];

    for (const attachment of updatedAttachments) {
      const updatedFiles = attachmentPayload[attachment.field] || [];
      const existingFiles = existingVehicle[attachment.field] || [];

      await attachmentHelpers.buildAttachmentUpdate({
        update: updatePayload,
        field: attachment.field,
        resource: MODELS.VEHICLE,
        resourceId: existingVehicle?._id,
        removedIds: validatedPayload[attachment.removeLabel],
        files: updatedFiles,
        uploadedBy: attachmentPayload?.uploadedBy,
        existingIds: existingFiles.map((attachment) => String(attachment._id)),
      });
    }

    if (!Object.keys(updatePayload).length) return existingVehicle;

    return vehicleRepository.updateVehicleById(validatedPayload.id, updatePayload);
  } catch (error) {
    await removeUploadedFiles({ files: attachmentPayload });
    throw error;
  }
};

exports.deleteVehicle = async (payload) => {
  const validatedPayload = joi.validate(payload, joiSchema.getVehicleById);

  await vehicleValidation.throwErrorIfVehicleDoesNotExistInContextOfWorkspace(validatedPayload.id, validatedPayload.workspace);

  await Promise.all([
    attachmentService.deleteAttachmentsByResource(MODELS.VEHICLE, validatedPayload.id),
    depreciationRepository.deleteDepreciationByVehicleId(validatedPayload.id),
    maintenanceRepository.deleteMaintenanceByVehicleId(validatedPayload.id),
  ]);

  await vehicleRepository.deleteVehicleById(validatedPayload.id);

  return { deletedId: validatedPayload.id };
};

exports.exportVehicle = async (filters, stream) => {
  const assets = await vehicleRepository.getAllVehicles(filters);

  const columns = [
    { header: "Purchase Date", key: "purchaseDate" },
    { header: "Workspace", key: "workspace" },
    { header: "Make", key: "make" },
    { header: "Model", key: "model" },
    { header: "Year", key: "year" },
    { header: "Type", key: "type" },
    { header: "Fuel Type", key: "fuelType" },
    { header: "Transmission", key: "transmission" },
    { header: "Customer", key: "customer" },
    { header: "Employee ID", key: "employeeId" },
    { header: "User", key: "user" },
    { header: "License Number", key: "licenseNumber" },
    { header: "License Expiry", key: "licenseExpiry" },
    { header: "Color", key: "color" },
    { header: "Purchase Amount", key: "purchaseAmount" },
    { header: "License Plate", key: "licensePlate" },
    { header: "Status", key: "status" },
    { header: "Rent", key: "rent" },
    { header: "Initial Odometer", key: "initialOdometer" },
    { header: "Current Odometer", key: "currentOdometer" },
    { header: "Condition", key: "condition" },
  ];

  const rows = assets.map((vehicle) => ({
    purchaseDate: formatters.formatDate(vehicle.purchaseDate),
    workspace: lodash.startCase(vehicle.workspace?.title ?? ""),
    make: lodash.startCase(vehicle.make?.title ?? ""),
    model: lodash.startCase(vehicle.model?.title ?? ""),
    year: lodash.startCase(vehicle.year ?? ""),
    type: lodash.startCase(vehicle.type?.title ?? ""),
    fuelType: lodash.startCase(vehicle.fuelType?.title ?? ""),
    transmission: lodash.startCase(vehicle.transmission?.title ?? ""),
    customer: lodash.startCase(vehicle?.customer?.title ?? ""),
    employeeId: vehicle?.user?.employeeId ?? "",
    username: lodash.startCase(vehicle?.user?.title ?? ""),
    licenseNumber: lodash.startCase(vehicle?.user?.licenseNumber ?? ""),
    licenseExpiry: lodash.startCase(vehicle?.user?.licenseExpiry ?? ""),
    color: lodash.startCase(vehicle.color ?? ""),
    purchaseAmount: vehicle.purchaseAmount
      ? formatters.formatAmount(vehicle.purchaseAmount, vehicle?.workspace?.settings?.locale || LOCALES.EN_US, { currency: vehicle?.workspace?.settings?.currency || CURRENCY.USD })
      : null,
    licensePlate: lodash.startCase(vehicle.licensePlate ?? ""),
    status: lodash.startCase(vehicle.status ?? ""),
    rent: vehicle.rent
      ? formatters.formatAmount(vehicle.rent, vehicle?.workspace?.settings?.locale || LOCALES.EN_US, { currency: vehicle?.workspace?.settings?.currency || CURRENCY.USD })
      : null,
    initialOdometer: vehicle.initialOdometer ?? "-",
    currentOdometer: vehicle.currentOdometer ?? "-",
    condition: lodash.startCase(vehicle.condition?.title ?? ""),
  }));

  await excel.export({ stream, sheetName: "Vehicles", columns, rows });
};
