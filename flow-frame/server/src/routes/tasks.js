// const express = require('express');
// const asyncHandler = require('express-async-handler');
// const mongoose = require('mongoose');
// const Task = require('../models/Task');
// const Feature = require('../models/Feature');
// const Sprint = require('../models/Sprint');

// const router = express.Router();

// /**
//  * POST /api/tasks
//  * Body JSON:
//  * {
//  *   title: "string",           // required
//  *   description: "string",
//  *   estimatedHours: 3,         // number >= 0
//  *   assignee: "alice@example.com" | null,
//  *   priority: "low" | "medium" | "high",
//  *   featureId: "<MongoID>",    // required
//  *   sprintId: "<MongoID>"      // required
//  * }
//  */
// router.post(
//   '/',
//   asyncHandler(async (req, res) => {
//     const {
//       title,
//       description = '',
//       estimatedHours = 0,
//       assignee = null,
//       priority = 'medium',
//       featureId,
//       sprintId,
//     } = req.body;

//     if (!featureId || !sprintId)
//       return res
//         .status(400)
//         .json({ message: 'featureId and sprintId are required' });
//     if (!title?.trim())
//       return res.status(400).json({ message: 'title is required' });

//     const [feature, sprint] = await Promise.all([
//       Feature.findById(featureId),
//       Sprint.findById(sprintId),
//     ]);

//     if (!feature) return res.status(404).json({ message: 'Feature not found' });
//     /*
//      * if (!sprint) return res.status(404).json({ message: 'Sprint not found' });

//     if (!feature.sprintId.equals(sprint._id)) {
//       return res.status(400).json({
//         message: 'featureId does not belong to the supplied sprintId',
//       });
//     }
// */
//     const task = await Task.create({
//       title: title.trim(),
//       description,
//       estimatedHours,
//       assignee,
//       priority,
//       featureId,
//       sprintId,
//     });

//     await Feature.findByIdAndUpdate(featureId, {
//       $addToSet: { taskIds: task._id },
//     });

//     res.status(201).json(task);
//   })
// );

// /**
//  * PUT /tasks/:taskId
//  * Body may contain any subset of:
//  *   title, description, estimatedHours, assignee, priority, featureId, sprintId
//  *
//  * — Validates new IDs if supplied
//  * — Ensures featureId ↔ sprintId consistency
//  * — Moves the taskId between Feature.taskIds arrays when feature changes
//  */
// router.put(
//   '/:taskId',
//   asyncHandler(async (req, res) => {
//     const { taskId } = req.params;

//     const task = await Task.findById(taskId);
//     if (!task) return res.status(404).json({ message: 'Task not found' });

//     const {
//       title = task.title,
//       description = task.description,
//       estimatedHours = task.estimatedHours,
//       assignee = task.assignee,
//       priority = task.priority,
//       featureId = task.featureId.toString(),
//       sprintId = task.sprintId.toString(),
//     } = req.body;

//     // Validate new feature & sprint
//     let newFeature = null;
//     let newSprint = null;

//     if (
//       featureId !== task.featureId.toString() ||
//       sprintId !== task.sprintId.toString()
//     ) {
//       [newFeature, newSprint] = await Promise.all([
//         Feature.findById(featureId),
//         Sprint.findById(sprintId),
//       ]);
//       if (!newFeature)
//         return res.status(404).json({ message: 'Feature not found' });
//       if (!newSprint)
//         return res.status(404).json({ message: 'Sprint not found' });
//       if (!newFeature.sprintId.equals(newSprint._id)) {
//         return res.status(400).json({
//           message: 'featureId does not belong to the supplied sprintId',
//         });
//       }
//     }

//     const session = await mongoose.startSession();
//     session.startTransaction();

//     try {
//       // 4a. Update the task itself
//       const updatedTask = await Task.findByIdAndUpdate(
//         taskId,
//         {
//           title: title.trim(),
//           description,
//           estimatedHours,
//           assignee,
//           priority,
//           featureId,
//           sprintId,
//         },
//         { new: true, session }
//       );

//       // 4b. If the task moved to another feature, fix the taskId arrays
//       if (featureId !== task.featureId.toString()) {
//         await Feature.findByIdAndUpdate(
//           task.featureId,
//           { $pull: { taskIds: task._id } },
//           { session }
//         );
//         await Feature.findByIdAndUpdate(
//           featureId,
//           { $addToSet: { taskIds: task._id } },
//           { session }
//         );
//       }

//       await session.commitTransaction();
//       session.endSession();

//       res.json(updatedTask);
//     } catch (err) {
//       await session.abortTransaction();
//       session.endSession();
//       res.status(500).json({ message: err.message });
//     }
//   })
// );

// /**
//  * DELETE /tasks/:taskId
//  * Removes the task and cleans up the feature’s taskIds array.
//  */
// router.delete(
//   '/:taskId',
//   asyncHandler(async (req, res) => {
//     const { taskId } = req.params;

//     const task = await Task.findById(taskId);
//     if (!task) return res.status(404).json({ message: 'Task not found' });

//     const session = await mongoose.startSession();
//     session.startTransaction();

//     try {
//       await Feature.findByIdAndUpdate(
//         task.featureId,
//         { $pull: { taskIds: task._id } },
//         { session }
//       );

//       await Task.deleteOne({ _id: task._id }, { session });

//       await session.commitTransaction();
//       session.endSession();

//       res.json({ message: 'Task deleted' });
//     } catch (err) {
//       // Roll back on any error
//       await session.abortTransaction();
//       session.endSession();
//       res.status(500).json({ message: err.message });
//     }
//   })
// );

// module.exports = router;

const express = require('express');
const asyncHandler = require('express-async-handler');
const mongoose = require('mongoose');
const { Project } = require('../models/Project');

const router = express.Router();

/**
 * POST /api/tasks
 * Body JSON:
 * {
 *   title: "string",           // required
 *   description: "string",
 *   estimatedHours: 3,         // number >= 0
 *   assignee: "alice@example.com" | null,
 *   priority: "low" | "medium" | "high",
 *   featureId: "<MongoID>",    // required
 *   sprintId: "<MongoID>"      // required
 * }
 */
router.post(
    '/',
    asyncHandler(async (req, res) => {
        console.log('POST /api/tasks');
        const {
            title,
            description = '',
            estimatedHours = 0,
            assignee = null,
            priority = 'medium',
            featureId,
            sprintId,
        } = req.body;

        if (!featureId || !sprintId) {
            return res
                .status(400)
                .json({ message: 'featureId and sprintId are required' });
        }

        if (!title?.trim()) {
            return res.status(400).json({ message: 'title is required' });
        }

        const project = await Project.findOne({});
        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        const feature = project.features.get(featureId);
        const sprint = project.sprints.get(sprintId);

        if (!feature) {
            return res.status(404).json({ message: 'Feature not found in project' });
        }

        if (!sprint) {
            return res.status(404).json({ message: 'Sprint not found in project' });
        }

        // Validate feature ↔ sprint link
        if (!feature.sprintId && !sprint.featureIds.includes(featureId)) {
            return res.status(400).json({
                message: 'featureId does not belong to the supplied sprintId',
            });
        }

        const taskId = new mongoose.Types.ObjectId().toString();

        const task = {
            id: taskId,
            title: title.trim(),
            description,
            estimatedHours,
            assignee,
            priority,
            featureId,
            sprintId,
        };

        project.tasks.set(taskId, task);
        //project.tasks.set(taskId, projectSchema.path('tasks').schema.cast(task)); //
        feature.taskIds.push(taskId);

        await project.save();

        res.status(201).json(task);
    })
);

/**
 * PUT /tasks/:taskId
 * Body may contain any subset of:
 *   title, description, estimatedHours, assignee, priority, featureId, sprintId
 */
router.put(
    '/:taskId',
    asyncHandler(async (req, res) => {
        const { taskId } = req.params;
        const project = await Project.findOne({});

        if (!project) return res.status(404).json({ message: 'Project not found' });

        const task = project.tasks.get(taskId);
        if (!task) return res.status(404).json({ message: 'Task not found' });

        const {
            title = task.title,
            description = task.description,
            estimatedHours = task.estimatedHours,
            assignee = task.assignee,
            priority = task.priority,
            featureId = task.featureId,
            sprintId = task.sprintId,
        } = req.body;

        // Validate new feature and sprint if changed
        if (
            featureId !== task.featureId ||
            sprintId !== task.sprintId
        ) {
            const newFeature = project.features.get(featureId);
            const newSprint = project.sprints.get(sprintId);

            if (!newFeature)
                return res.status(404).json({ message: 'New feature not found' });

            if (!newSprint)
                return res.status(404).json({ message: 'New sprint not found' });

            if (!newSprint.featureIds.includes(featureId)) {
                return res.status(400).json({
                    message: 'featureId does not belong to the supplied sprintId',
                });
            }

            // Remove taskId from old feature
            const oldFeature = project.features.get(task.featureId);
            oldFeature.taskIds = oldFeature.taskIds.filter(id => id !== taskId);

            // Add taskId to new feature
            newFeature.taskIds.push(taskId);

            task.featureId = featureId;
            task.sprintId = sprintId;
        }

        task.title = title.trim();
        task.description = description;
        task.estimatedHours = estimatedHours;
        task.assignee = assignee;
        task.priority = priority;

        project.tasks.set(taskId, task);
        await project.save();

        res.json(task);
    })
);

/**
 * DELETE /tasks/:taskId
 * Removes the task and cleans up the feature’s taskIds array.
 */
router.delete(
    '/:taskId',
    asyncHandler(async (req, res) => {
        const { taskId } = req.params;
        const project = await Project.findOne({});

        if (!project) return res.status(404).json({ message: 'Project not found' });

        const task = project.tasks.get(taskId);
        if (!task) return res.status(404).json({ message: 'Task not found' });

        // Remove task from feature
        const feature = project.features.get(task.featureId);
        if (feature) {
            feature.taskIds = feature.taskIds.filter(id => id !== taskId);
        }

        // Remove task from project
        project.tasks.delete(taskId);
        await project.save();

        res.json({ message: 'Task deleted' });
    })
);

module.exports = router;
