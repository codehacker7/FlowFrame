const mongoose = require('mongoose');
const { Schema, model, Types } = mongoose;

const taskSchema = new Schema(
    {
        title: { type: String, required: true, trim: true },
        description: { type: String, default: '' },
        estimatedHours: { type: Number, min: 0 },
        assignee: { type: String, default: null },

        priority: {
            type: String,
            enum: ['low', 'medium', 'high'],
            default: 'medium',
        },
        status: {
            type: String,
            enum: ['todo', 'in progress', 'done'],
            default: 'todo',
        },
        featureId: {
            type: Types.ObjectId,
            ref: 'Feature',
            index: true,
            required: true,
        },
        sprintId: {
            type: Types.ObjectId,
            ref: 'Sprint',
            index: true,
            required: true,
        },
    },
    { timestamps: true }
);

module.exports = model('Task', taskSchema);

