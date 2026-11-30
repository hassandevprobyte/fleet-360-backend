const mongoose = require("mongoose");

// Common
const { MODELS, TYPES } = require("../../common/constants");

const addressSchema = {
  _id: false,
  addressLine1: {
    type: String,
    trim: true,
    required: [true, "address line 1 is required"],
  },
  addressLine2: {
    type: String,
    trim: true,
  },
  city: {
    type: String,
    trim: true,
    required: [true, "city is required"],
  },
  state: {
    type: String,
    trim: true,
    required: [true, "state is required"],
  },
  zipCode: {
    type: String,
    trim: true,
    required: [true, "zip code is required"],
  },
  type: {
    type: String,
    enum: Object.values(TYPES.CUSTOMER_ADDRESS),
    required: [true, "label is required"],
  },
};

const schema = new mongoose.Schema(
  {
    workspace: {
      type: mongoose.Schema.Types.ObjectId,
      ref: MODELS.WORKSPACE,
      required: [true, "workspace is required"],
    },
    title: {
      type: String,
      trim: true,
      lowercae: true,
      required: [true, "title is required"],
    },
    email: {
      type: String,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    avatar: {
      type: mongoose.Schema.Types.ObjectId,
      ref: MODELS.ATTACHMENT,
    },
    address: {
      type: [addressSchema],
      default: [],
      validate: {
        validator: (addresses) => addresses.length <= 3,
        message: "Maximum 3 addresses are allowed",
      },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: MODELS.USER,
      required: [true, "created by is required"],
    },
  },
  { timesamps: true, versionKey: false },
);

module.exports = mongoose.model(MODELS.CUSTOMER, schema);
