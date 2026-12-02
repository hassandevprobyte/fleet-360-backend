const mongoose = require("mongoose");

// Common
const { CURRENCY, MODELS, SUBSCRIPTION, TYPES } = require("../../common/constants");

const pricingSchema = {
  _id: false,
  amount: {
    type: Number,
    min: 0,
    required: [true, "amount is required"],
  },
  currency: {
    type: String,
    enum: Object.values(CURRENCY),
    default: CURRENCY.USD,
  },
  interval: {
    type: String,
    enum: Object.values(SUBSCRIPTION.INTERVALS),
    required: [true, "interval is required"],
  },
};

const limitsSchema = {
  _id: false,
  vehicle: {
    type: Number,
    min: 0,
    default: 5,
  },
  maintenance: {
    type: Number,
    min: 0,
    default: 25,
  },
  insurance: {
    type: Number,
    min: 0,
    default: 5,
  },
  taxation: {
    type: Number,
    min: 0,
    default: 5,
  },
  depreciation: {
    type: Number,
    min: 0,
    default: 5,
  },
};

const schema = new mongoose.Schema(
  {
    title: {
      type: String,
      trim: true,
      lowercase: true,
      required: [true, "title is required"],
    },
    description: {
      type: String,
      trim: true,
      lowercase: true,
    },
    pricing: {
      type: [pricingSchema],
      required: [true, "pricing is required"],
      validate: {
        validator: (value) => value.length > 0,
        message: "At least one pricing option is required",
      },
    },
    discount: {
      type: {
        type: String,
        enum: Object.values(TYPES.SUBSCRIPTION_DISCOUNT),
        required: [true, "discount type is required"],
      },
      value: {
        type: Number,
        min: 0,
        required: [true, "discount value is required"],
      },
      startDate: {
        type: Date,
      },
      endDate: {
        type: Date,
      },
    },
    limits: {
      type: limitsSchema,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isPopular: {
      type: Boolean,
      default: false,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: MODELS.USER,
      required: [true, "created by is required"],
    },
  },
  {
    timestamps: true,
  },
);

schema.index({ isActive: 1 });
schema.index({ title: 1 }, { unique: true });

module.exports = mongoose.model(MODELS.SUBSCRIPTION, schema);
