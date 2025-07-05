const mongoose = require("mongoose");
const { Schema, Types } = mongoose;

const attachmentSchema = new Schema({
  name: { type: String, required: true },
  originalName: { type: String, required: true },
  mimeType: { type: String, required: true },
  size: { type: Number, required: true },
  data: { type: Buffer, required: true },
  uploadedBy: {
    type: Types.ObjectId,
    ref: "User",
    required: true,
  },
}, { timestamps: true });

const commentSchema = new Schema({
  text: { type: String, required: true },
  author: {
    type: Types.ObjectId,
    ref: "User",
    required: true,
  },
}, { timestamps: true });

const taskSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    estimatedHours: { type: Number, min: 0 },
    assignee: {
      type: Types.ObjectId,
      ref: "User",
      default: null,
    },
    status: {
      type: String,
      enum: ["todo", "in-progress", "done"],
      default: "todo",
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
    },
    featureId: {
      type: Types.ObjectId,
      ref: "Feature",
      index: true,
      required: true,
    },
    sprintId: {
      type: Types.ObjectId,
      ref: "Sprint",
      index: true,
      required: true,
    },
    attachments: [attachmentSchema],
    comments: [commentSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Task", taskSchema);
