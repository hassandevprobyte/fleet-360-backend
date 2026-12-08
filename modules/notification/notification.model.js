const mongoose = require("mongoose");

// Common
const { MODELS, TYPES } = require("../../common/constants");

const schema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: MODELS.USER,
      required: [true, "user is required"],
    },
    workspace: {
      type: mongoose.Schema.Types.ObjectId,
      ref: MODELS.WORKSPACE,
    },
    type: {
      type: String,
      enum: Object.values(TYPES.NOTIFICATION),
      required: [true, "type is required"],
    },
    title: {
      type: String,
      trim: true,
      lowercase: true,
      required: [true, "title is required"],
    },
    content: {
      type: String,
      trim: true,
      lowercase: true,
    },
    attachments: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: MODELS.ATTACHMENT,
      },
    ],
    actionLinks: [
      {
        _id: false,
        label: {
          type: String,
          trim: true,
          lowercase: true,
        },
        url: {
          type: String,
          trim: true,
        },
      },
    ],
    readAt: {
      type: Date,
    },
    expiresAt: {
      type: Date,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: MODELS.USER,
      required: [true, "user is required"],
    },
  },
  { timestamps: true, minimize: false },
);

schema.index({ user: 1, readAt: 1, createdAt: -1 });
schema.index({ user: 1, workspace: 1, createdAt: -1 });
schema.index({ workspace: 1, createdAt: -1 });

module.exports = mongoose.model(MODELS.NOTIFICATION, schema);
