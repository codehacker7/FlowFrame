// routes/project.js
const express = require('express');
const asyncHandler = require('express-async-handler');
const mongoose = require('mongoose');
const Project = require('../models/Project');
const Sprint = require('../models/Sprint');
const Feature = require('../models/Feature');
const Task = require('../models/Task');

const router = express.Router();

/**
 * POST /api/project
 * Body JSON:
 * {
 *   name: "string",        // required
 *   sprints: [             // optional array of sprint objects
 *     {
 *       title: "string",         // required
 *       description?: "string",
 *       features?: [
 *         {
 *           title: "string",         // required
 *           description?: "string",
 *           priority?: "low|medium|high",
 *           tasks?: [
 *             {
 *               title: "string",        // required
 *               description?: "string",
 *               estimatedHours?: number,
 *               assignee?: string|null,
 *               priority?: "low|medium|high"
 *             },
 *             …
 *           ]
 *         },
 *         …
 *       ]
 *     },
 *     …
 *   ]
 * }
 */
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const { name, sprints = [] } = req.body;
    if (!name?.trim()) {
      return res.status(400).json({ message: 'Project name is required' });
    }
    if (!Array.isArray(sprints)) {
      return res.status(400).json({ message: 'sprints must be an array' });
    }

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const [project] = await Project.create(
        [{ name: name.trim(), sprintIds: [], featureIds: [], taskIds: [] }],
        { session }
      );

      const sprintIds = [];
      const featureIds = [];
      const taskIds = [];

      for (const sprintData of sprints) {
        const {
          title: sprintTitle,
          description: sprintDesc = '',
          features = [],
        } = sprintData;
        if (!sprintTitle?.trim())
          throw { status: 400, message: 'Each sprint needs a title' };

        // create sprint
        const [sprint] = await Sprint.create(
          [
            {
              title: sprintTitle.trim(),
              description: sprintDesc,
              featureIds: [],
            },
          ],
          { session }
        );
        sprintIds.push(sprint._id);

        for (const featureData of features) {
          const {
            title: featureTitle,
            description: featureDesc = '',
            priority: featurePrio = 'medium',
            tasks = [],
          } = featureData;
          if (!featureTitle?.trim())
            throw { status: 400, message: 'Each feature needs a title' };

          // create feature
          const [feature] = await Feature.create(
            [
              {
                title: featureTitle.trim(),
                description: featureDesc,
                priority: featurePrio,
                sprintId: sprint._id,
                taskIds: [],
              },
            ],
            { session }
          );
          featureIds.push(feature._id);

          for (const taskData of tasks) {
            const {
              title: taskTitle,
              description: taskDesc = '',
              estimatedHours = 0,
              assignee = null,
              priority: taskPrio = 'medium',
            } = taskData;
            if (!taskTitle?.trim())
              throw { status: 400, message: 'Each task needs a title' };

            // create task
            const [task] = await Task.create(
              [
                {
                  title: taskTitle.trim(),
                  description: taskDesc,
                  estimatedHours,
                  assignee,
                  priority: taskPrio,
                  featureId: feature._id,
                  sprintId: sprint._id,
                },
              ],
              { session }
            );
            taskIds.push(task._id);

            // keep feature.taskIds in sync
            feature.taskIds.push(task._id);
          }

          // save updated feature.taskIds
          await Feature.findByIdAndUpdate(
            feature._id,
            { $set: { taskIds: feature.taskIds } },
            { session }
          );

          // keep sprint.featureIds in sync
          sprint.featureIds.push(feature._id);
        }

        await Sprint.findByIdAndUpdate(
          sprint._id,
          { $set: { featureIds: sprint.featureIds } },
          { session }
        );
      }

      await Project.findByIdAndUpdate(
        project._id,
        { $set: { sprintIds, featureIds, taskIds } },
        { session }
      );

      await session.commitTransaction();
      session.endSession();

      // return the fully populated project
      const fullProject = await Project.findById(project._id)
        .populate('sprintIds')
        .populate('featureIds')
        .populate('taskIds');

      res.status(201).json(fullProject);
    } catch (err) {
      await session.abortTransaction();
      session.endSession();
      if (err.status)
        return res.status(err.status).json({ message: err.message });
      console.error(err);
      res.status(500).json({ message: 'Unexpected error' });
    }
  })
);

router.get(
    '/:projectId',
    asyncHandler(async (req, res) => {
        const { projectId } = req.params;
        const project = await Project.findById(projectId)
            .populate('sprintIds')
            .populate('featureIds')
            .populate('taskIds');

        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        res.status(200).json(project);
    })
);

module.exports = router;
