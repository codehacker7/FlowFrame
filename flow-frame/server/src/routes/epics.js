// src/routes/epics.js
const express = require('express');
const asyncHandler = require('express-async-handler');
const Sprint = require('../models/Sprint');
const Feature = require('../models/Feature');
const Task = require('../models/Task');

const router = express.Router();

/**
 * POST /api/epics/dummy
 * Generates a dummy epic: sprint, one feature, three tasks.
 */
router.post(
  '/dummy',
  asyncHandler(async (req, res) => {
    // 1️⃣ Create the sprint
    const sprint = await Sprint.create({
      title: 'Dummy Sprint',
      description: 'This is a generated dummy sprint.',
      featureIds: [], // will fill shortly
    });

    const feature = await Feature.create({
      title: 'Dummy Feature',
      description: 'Generated dummy feature.',
      priority: 'medium',
      sprintId: sprint._id,
      taskIds: [], // will fill next
    });

    sprint.featureIds.push(feature._id);
    await sprint.save();

    const tasks = [];
    for (let i = 1; i <= 3; i++) {
      const task = await Task.create({
        title: `Dummy Task ${i}`,
        description: 'This is a generated dummy task.',
        estimatedHours: i, // e.g. 1, 2, 3 hours
        assignee: null,
        priority: 'low',
        featureId: feature._id,
        sprintId: sprint._id,
      });
      tasks.push(task);
    }

    feature.taskIds = tasks.map(t => t._id);
    await feature.save();

    res.status(201).json({ sprint, feature, tasks });
  })
);

module.exports = router;
