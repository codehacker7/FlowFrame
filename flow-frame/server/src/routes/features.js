const express = require('express');
const asyncHandler = require('express-async-handler');
const Feature = require('../models/Feature');
const Sprint = require('../models/Sprint');

const router = express.Router();

/**
 * POST /features
 * Request Body:
 * {
 *   title: "string",         // required
 *   description: "string",   // optional
 *   priority: "low" | "medium" | "high",  // optional
 *   sprintId: "<MongoID>"    // required
 * }
 */
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const { title, description = '', priority = 'medium', sprintId } = req.body;

    if (!title?.trim()) {
      return res.status(400).json({ message: 'Title is required' });
    }

    if (!sprintId) {
      return res.status(400).json({ message: 'sprintId is required' });
    }

    /*   // Make sure the sprint exists
    const sprint = await Sprint.findById(sprintId);
    if (!sprint) {
      return res.status(404).json({ message: 'Sprint not found' });
    }
*/
    // Create the feature
    const feature = await Feature.create({
      title: title.trim(),
      description,
      priority,
      sprintId,
      taskIds: [],
    });

    res.status(201).json(feature);
  })
);

module.exports = router;
