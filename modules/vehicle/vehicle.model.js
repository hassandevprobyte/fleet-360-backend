const mongoose = require("mongoose");

// Constants
const { MODELS, STATUSES } = require("../../common/constants");

const userSchema = {
  _id: false,
  employeeId: {
    type: String,
    trim: true,
    uppercase: true,
  },
  title: {
    type: String,
    trim: true,
    lowercase: true,
  },
  licenseNumber: {
    type: String,
    trim: true,
    lowercase: true,
  },
  licenseExpiry: {
    type: Date,
  },
};

const schema = new mongoose.Schema(
  {
    workspace: {
      type: mongoose.Schema.Types.ObjectId,
      ref: MODELS.WORKSPACE,
      required: [true, "workspace is required"],
    },
    make: {
      type: mongoose.Schema.Types.ObjectId,
      ref: MODELS.PICKLIST,
      required: [true, "make is required"],
    },
    model: {
      type: mongoose.Schema.Types.ObjectId,
      ref: MODELS.PICKLIST,
      required: [true, "model is required"],
    },
    year: {
      type: Number,
      required: [true, "year is required"],
    },
    type: {
      type: mongoose.Schema.Types.ObjectId,
      ref: MODELS.PICKLIST,
      required: [true, "type is required"],
    },
    fuelType: {
      type: mongoose.Schema.Types.ObjectId,
      ref: MODELS.PICKLIST,
      required: [true, "fuel type is required"],
    },
    transmission: {
      type: mongoose.Schema.Types.ObjectId,
      ref: MODELS.PICKLIST,
      required: [true, "transmission is required"],
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: MODELS.CUSTOMER,
    },
    user: {
      type: userSchema,
    },
    color: {
      type: String,
      lowercase: true,
      trim: true,
      required: [true, "color is required"],
    },
    licensePlate: {
      type: String,
      uppercase: true,
      trim: true,
      unique: true,
      required: [true, "license plate is required"],
    },
    purchaseAmount: {
      type: Number,
      required: [true, "purchase amount is required"],
    },
    purchaseDate: {
      type: Date,
      required: [true, "purchase date is required"],
    },
    rent: {
      type: Number,
      default: 0,
    },
    initialOdometer: {
      type: Number,
      default: 0,
    },
    currentOdometer: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: Object.values(STATUSES.VEHICLE),
      default: STATUSES.VEHICLE.IN_HOUSE,
    },
    condition: {
      type: mongoose.Schema.Types.ObjectId,
      ref: MODELS.PICKLIST,
      required: [true, "condition is required"],
    },
    usefulLife: {
      type: Number,
    },
    inspector: {
      type: mongoose.Schema.Types.ObjectId,
      ref: MODELS.USER,
    },
    assignedOn: {
      type: Date,
    },
    isDepreciable: {
      type: Boolean,
      default: false,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: MODELS.USER,
      required: [true, "created by is required"],
    },
    images: [
      {
        _id: false,
        type: mongoose.Schema.Types.ObjectId,
        ref: MODELS.ATTACHMENT,
      },
    ],
    documents: [
      {
        _id: false,
        type: mongoose.Schema.Types.ObjectId,
        ref: MODELS.ATTACHMENT,
      },
    ],
  },
  { timestamps: true, minimize: false },
);

module.exports = mongoose.model(MODELS.VEHICLE, schema);
