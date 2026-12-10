const Boom = require("@hapi/boom");
const mongoose = require("mongoose");

// Repositories
const picklistRepository = require("./picklist.repository");

const { MODELS, PICKLIST } = require("../../common/constants");

exports.resolveContext = ({ scope, resource, field, parentPicklist = null }) => {
  const base = { scope, field, parentPicklist };

  if (scope === PICKLIST.SCOPE.RESOURCE) {
    base.resource = resource;
  }

  return base;
};

exports.resolveDefaultPicklistInContext = async (workspace, resource, field, parentPicklist, requestedDefault) => {
  if (requestedDefault) {
    await picklistRepository.clearDefaultsInContext(workspace, resource, field, parentPicklist);

    return true;
  }

  return false;
};

exports.getModelsUsingPicklist = () => {
  const results = [];

  const inspectSchema = (schema, modelName, parentPath = "") => {
    schema.eachPath((path, schemaType) => {
      const field = parentPath ? `${parentPath}.${path}` : path;

      const refs = [schemaType.options?.ref, schemaType.caster?.options?.ref, schemaType.$embeddedSchemaType?.options?.ref];

      if (refs.includes(MODELS.PICKLIST)) {
        results.push({
          key: `${modelName}.${field}`,
          resource: modelName,
          field,
        });
      }

      if (schemaType.schema) {
        inspectSchema(schemaType.schema, modelName, field);
      }
    });
  };

  mongoose
    .modelNames()
    .filter((modelName) => modelName !== MODELS.PICKLIST)
    .forEach((modelName) => {
      inspectSchema(mongoose.model(modelName).schema, modelName);
    });

  return results;
};
