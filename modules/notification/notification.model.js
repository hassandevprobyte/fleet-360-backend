const mongoose = require("mongoose");

// Common
const { MODELS, NOTIFICATION, TYPES } = require("../../common/constants");

const recipientSchema = {
  _id: false,
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: MODELS.USER,
    required: [true, "recipients user is required"],
  },
  isRead: {
    type: Boolean,
    default: false,
  },
  readAt: {
    type: Date,
    default: null,
  },
  isDeleted: {
    type: Boolean,
    default: false,
  },
  deletedAt: {
    type: Date,
    default: null,
  },
};

const schema = new mongoose.Schema(
  {
    scope: {
      type: String,
      enum: Object.values(NOTIFICATION.SCOPE),
      required: [true, "notification scope is required"],
    },
    workspace: {
      type: mongoose.Schema.Types.ObjectId,
      ref: MODELS.WORKSPACE,
    },
    recipients: {
      type: [recipientSchema],
      default: [],
    },
    type: {
      type: String,
      enum: Object.values(TYPES.NOTIFICATION),
      required: [true, "notification type is required"],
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
      required: [true, "content is required"],
    },
    actionLink: {
      type: String,
    },
    attachments: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: MODELS.ATTACHMENT,
      },
    ],
    expiresAt: {
      type: Date,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: MODELS.USER,
      required: [true, "created by is required"],
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  },
);

// Indexes
schema.index({ workspace: 1, createdAt: -1 });
schema.index({ "recipients.user": 1, createdAt: -1 });
schema.index({ "recipients.user": 1, "recipients.isRead": 1 });
schema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model(MODELS.NOTIFICATION, schema);
