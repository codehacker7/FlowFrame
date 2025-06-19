// src/routes/epics.js
const express = require('express');
const mongoose = require('mongoose');
const Sprint = require('../models/Sprint');
const Feature = require('../models/Feature');
const Task = require('../models/Task');

const router = express.Router();

/**
 * GET /api/epics/dummy
 * Returns a dummy epic (sprint ➜ feature ➜ 3 tasks) without persisting anything.
 */
router.get('/dummy', (req, res) => {
  // Create dummy sprint
  const sprint = new Sprint({
    _id: new mongoose.Types.ObjectId(),
    title: 'Dummy Sprint',
    description: 'This is a generated dummy sprint.',
    featureIds: [],
  });

  // Create dummy feature linked to sprint
  const feature = new Feature({
    _id: new mongoose.Types.ObjectId(),
    title: 'Dummy Feature',
    description: 'Generated dummy feature.',
    priority: 'medium',
    sprintId: sprint._id,
    taskIds: [],
  });

  // Generate three dummy tasks linked to the feature & sprint
  const tasks = Array.from({ length: 3 }).map((_, i) => {
    return new Task({
      _id: new mongoose.Types.ObjectId(),
      title: `Dummy Task ${i + 1}`,
      description: 'This is a generated dummy task.',
      estimatedHours: i + 1, // 1, 2, 3 hours
      assignee: null,
      priority: 'low',
      featureId: feature._id,
      sprintId: sprint._id,
    });
  });

  // Wire up ID references
  feature.taskIds = tasks.map(t => t._id);
  sprint.featureIds.push(feature._id);

  // Return everything to the caller
  res.json({ sprint, feature, tasks });
});

module.exports = router;
