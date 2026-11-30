const Boom = require("@hapi/boom");

// Constants
const { DEPRECIATION, ENUMS } = require("../../common/constants");

const getDepreciationMethod = (method) => {
  return Object.values(ENUMS.DEPRECIATION.METHODS).find((item) => item.VALUE === method);
};

exports.validateDepreciationMethod = (payload) => {
  const method = getDepreciationMethod(payload.method);

  if (!method) {
    throw Boom.badRequest("Invalid depreciation method");
  }

  switch (method.VALUE) {
    case ENUMS.DEPRECIATION.METHODS.STRAIGHT_LINE.VALUE:
      if (!payload.acquisitionCost) {
        throw Boom.badRequest("Acquisition cost is required");
      }

      if (!payload.usefulLifeMonths) {
        throw Boom.badRequest("Useful life is required");
      }
      break;

    case ENUMS.DEPRECIATION.METHODS.DECLINING_BALANCE.VALUE:
      if (!payload.acquisitionCost) {
        throw Boom.badRequest("Acquisition cost is required");
      }

      if (payload.depreciationRate === undefined || payload.depreciationRate === null) {
        throw Boom.badRequest("Depreciation rate is required");
      }
      break;

    case ENUMS.DEPRECIATION.METHODS.DOUBLE_DECLINING_BALANCE.VALUE:
      if (!payload.acquisitionCost) {
        throw Boom.badRequest("Acquisition cost is required");
      }

      if (!payload.usefulLifeMonths) {
        throw Boom.badRequest("Useful life is required");
      }
      break;

    case ENUMS.DEPRECIATION.METHODS.UNITS_OF_PRODUCTION.VALUE:
      if (!payload.acquisitionCost) {
        throw Boom.badRequest("Acquisition cost is required");
      }

      if (!payload.totalExpectedUnits) {
        throw Boom.badRequest("Total expected units are required");
      }

      if (payload.totalAcquiredUnits === undefined || payload.totalAcquiredUnits === null) {
        throw Boom.badRequest("Total acquired units are required");
      }
      break;
  }
};

exports.calculateDepreciation = ({ method, cost, salvageValue = 0, bookValue, usefulLife, depreciationRate, totalExpectedUnits, unitsProduced }) => {
  const formula = Object.values(DEPRECIATION.METHODS).find((item) => item.VALUE === method)?.FORMULA;

  if (!formula) {
    throw Boom.badRequest(`Unsupported depreciation method: ${method}`);
  }

  let depreciationExpense = 0;

  switch (method) {
    case DEPRECIATION.METHODS.STRAIGHT_LINE.VALUE:
      depreciationExpense = formula({
        cost,
        salvageValue,
        usefulLife,
      });
      break;

    case DEPRECIATION.METHODS.DECLINING_BALANCE.VALUE:
      depreciationExpense = formula({
        bookValue,
        depreciationRate,
      });
      break;

    case DEPRECIATION.METHODS.DOUBLE_DECLINING_BALANCE.VALUE:
      depreciationExpense = formula({
        bookValue,
        usefulLife,
      });
      break;

    case DEPRECIATION.METHODS.UNITS_OF_PRODUCTION.VALUE:
      depreciationExpense = formula({
        cost,
        salvageValue,
        totalExpectedUnits,
        unitsProduced,
      });
      break;
  }

  return Math.max(0, Math.min(depreciationExpense, bookValue - salvageValue));
};
