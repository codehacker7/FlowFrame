// const mongoose = require('mongoose');
// const { Schema, model, Types } = mongoose;

// const projectSchema = new Schema(
//   {
//     name: {
//       type: String,
//       required: true,
//       trim: true,
//     },
//     sprintIds: [{ type: Types.ObjectId, ref: 'Sprint' }],
//     featureIds: [{ type: Types.ObjectId, ref: 'Feature' }],
//     taskIds: [{ type: Types.ObjectId, ref: 'Task' }],
//   },
//   { timestamps: true }
// );

// module.exports = model('Project', projectSchema);


const mongoose = require('mongoose');
const { Schema, model } = mongoose;

const taskSubSchema = new Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    estimatedHours: { type: Number, min: 0 },
    assignee: { type: String, default: null },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },
    featureId: { type: String, required: true },
    sprintId: { type: String, required: true },
    status: { type: String, required: true },
  },
  { _id: false }
);

const featureSubSchema = new Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },
    sprintId: { type: String, required: true }, 
    taskIds: [String],
  },
  { _id: false }
);

const sprintSubSchema = new Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    featureIds: [String],
  },
  { _id: false }
);

const projectSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },

    sprints: {
      type: Map,
      of: sprintSubSchema,
      default: {},
    },

    features: {
      type: Map,
      of: featureSubSchema,
      default: {},
    },

    tasks: {
      type: Map,
      of: taskSubSchema,
      default: {},
    },
  },
  { timestamps: true }
);

module.exports = {
  Project: model('Project', projectSchema),
  projectSchema,
  sprintSubSchema,
  featureSubSchema,
  taskSubSchema,
};

