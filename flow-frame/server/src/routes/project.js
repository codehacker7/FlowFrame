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

/**
 * PATCH /api/project/:projectId
 */
router.patch(
  '/:projectId',
  asyncHandler(async (req, res) => {
    const { projectId } = req.params;
    const { name, sprints } = req.body;

    if (!mongoose.Types.ObjectId.isValid(projectId))
      return res.status(400).json({ message: 'Invalid projectId' });

    if (sprints && !Array.isArray(sprints))
      return res.status(400).json({ message: 'sprints must be an array' });

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const project = await Project.findById(projectId).session(session);
      if (!project) throw { status: 404, message: 'Project not found' };

      if (typeof name === 'string' && name.trim()) project.name = name.trim();


      const upsertSprint = async sprintData => {
        // CREATE
        if (!sprintData._id) {
          const [created] = await Sprint.create(
            [
              {
                title: sprintData.title.trim(),
                description: sprintData.description ?? '',
                featureIds: [],
              },
            ],
            { session }
          );
          return created;
        }

        // DELETE
        if (sprintData.delete) {
          await Feature.deleteMany({ sprintId: sprintData._id }, { session });
          await Task.deleteMany({ sprintId: sprintData._id }, { session });
          await Sprint.findByIdAndDelete(sprintData._id, { session });
          return null;
        }

        // UPDATE
        return await Sprint.findByIdAndUpdate(
          sprintData._id,
          {
            $set: {
              title: sprintData.title?.trim(),
              description: sprintData.description ?? '',
            },
          },
          { new: true, session }
        );
      };

      const upsertFeature = async (featureData, sprint) => {
        if (!featureData._id) {
          const [created] = await Feature.create(
            [
              {
                title: featureData.title.trim(),
                description: featureData.description ?? '',
                priority: featureData.priority ?? 'medium',
                sprintId: sprint._id,
                taskIds: [],
              },
            ],
            { session }
          );
          return created;
        }

        if (featureData.delete) {
          await Task.deleteMany({ featureId: featureData._id }, { session });
          await Feature.findByIdAndDelete(featureData._id, { session });
          return null;
        }

        return await Feature.findByIdAndUpdate(
          featureData._id,
          {
            $set: {
              title: featureData.title?.trim(),
              description: featureData.description ?? '',
              priority: featureData.priority ?? 'medium',
            },
          },
          { new: true, session }
        );
      };

      const upsertTask = async (taskData, feature, sprint) => {
        if (!taskData._id) {
          const [created] = await Task.create(
            [
              {
                title: taskData.title.trim(),
                description: taskData.description ?? '',
                estimatedHours: taskData.estimatedHours ?? 0,
                assignee: taskData.assignee ?? null,
                priority: taskData.priority ?? 'medium',
                featureId: feature._id,
                sprintId: sprint._id,
              },
            ],
            { session }
          );
          return created;
        }

        if (taskData.delete) {
          await Task.findByIdAndDelete(taskData._id, { session });
          return null;
        }

        return await Task.findByIdAndUpdate(
          taskData._id,
          {
            $set: {
              title: taskData.title?.trim(),
              description: taskData.description ?? '',
              estimatedHours: taskData.estimatedHours ?? 0,
              assignee: taskData.assignee ?? null,
              priority: taskData.priority ?? 'medium',
            },
          },
          { new: true, session }
        );
      };

      let newSprintIds = project.sprintIds.slice();
      let newFeatureIds = project.featureIds.slice();
      let newTaskIds = project.taskIds.slice();

      if (sprints) {
        newSprintIds = [];
        newFeatureIds = [];
        newTaskIds = [];

        for (const s of sprints) {
          if (!s.title?.trim() && !s._id)
            throw { status: 400, message: 'Each sprint needs a title' };

          const sprint = await upsertSprint(s);
          if (!sprint) continue;

          const featureIdsForSprint = [];
          for (const f of s.features || []) {
            if (!f.title?.trim() && !f._id)
              throw { status: 400, message: 'Each feature needs a title' };

            const feature = await upsertFeature(f, sprint);
            if (!feature) continue;

            const taskIdsForFeature = [];
            for (const t of f.tasks || []) {
              if (!t.title?.trim() && !t._id)
                throw { status: 400, message: 'Each task needs a title' };

              const task = await upsertTask(t, feature, sprint);
              if (!task) continue;

              taskIdsForFeature.push(task._id);
              newTaskIds.push(task._id);
            }

            await Feature.findByIdAndUpdate(
              feature._id,
              { $set: { taskIds: taskIdsForFeature } },
              { session }
            );

            featureIdsForSprint.push(feature._id);
            newFeatureIds.push(feature._id);
          }

          await Sprint.findByIdAndUpdate(
            sprint._id,
            { $set: { featureIds: featureIdsForSprint } },
            { session }
          );

          newSprintIds.push(sprint._id);
        }
      }

      project.sprintIds = newSprintIds;
      project.featureIds = newFeatureIds;
      project.taskIds = newTaskIds;
      await project.save({ session });

      await session.commitTransaction();
      session.endSession();

      const populated = await Project.findById(projectId)
        .populate('sprintIds')
        .populate('featureIds')
        .populate('taskIds');

      res.json(populated);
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

module.exports = router;
