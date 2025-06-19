// src/routes/epics.js
const express = require('express');
const mongoose = require('mongoose');
const Sprint = require('../models/Sprint');
const Feature = require('../models/Feature');
const Task = require('../models/Task');

const router = express.Router();

/**
 * GET /api/epics/dummy
 * Returns dummy sprints, features and tasks.
 */
router.get('/dummy', (req, res) => {
  const sprints = Array.from(
    { length: 3 },
    (_, si) =>
      new Sprint({
        _id: new mongoose.Types.ObjectId(),
        title: `Dummy Sprint ${si + 1}`,
        description: 'Generated dummy sprint.',
        featureIds: [],
      })
  );

  const features = sprints.flatMap((sprint, si) => {
    return Array.from({ length: 2 }, (_, fi) => {
      const feature = new Feature({
        _id: new mongoose.Types.ObjectId(),
        title: `Dummy Feature ${si * 2 + fi + 1}`,
        description: 'Generated dummy feature.',
        priority: 'medium',
        sprintId: sprint._id,
        taskIds: [],
      });
      sprint.featureIds.push(feature._id);
      return feature;
    });
  });

  const tasks = Array.from({ length: 5 }, (_, ti) => {
    const feature = features[ti % features.length];
    const sprint = sprints.find(
      s => String(s._id) === String(feature.sprintId)
    );

    const task = new Task({
      _id: new mongoose.Types.ObjectId(),
      title: `Dummy Task ${ti + 1}`,
      description: 'Generated dummy task.',
      estimatedHours: (ti % 3) + 1, // 1 – 3 hrs
      assignee: null,
      priority: 'low',
      featureId: feature._id,
      sprintId: sprint._id,
    });

    feature.taskIds.push(task._id);
    return task;
  });

  res.json({ sprints, features, tasks });
});

module.exports = router;
