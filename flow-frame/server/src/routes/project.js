// const express = require('express');
// const asyncHandler = require('express-async-handler');
// const mongoose = require('mongoose');
// const Project = require('../models/Project');
// const Sprint = require('../models/Sprint');
// const Feature = require('../models/Feature');
// const Task = require('../models/Task');

// const router = express.Router();

// router.post(
//   '/',
//   asyncHandler(async (req, res) => {
//     const { name, sprints = [] } = req.body;
//     if (!name?.trim())
//       return res.status(400).json({ message: 'Project name is required' });
//     if (!Array.isArray(sprints))
//       return res.status(400).json({ message: 'sprints must be an array' });

//     const session = await mongoose.startSession();
//     session.startTransaction();

//     try {
//       let project = await Project.findOne({}).session(session);

//       if (!project) {
//         [project] = await Project.create(
//           [{ name: name.trim(), sprintIds: [], featureIds: [], taskIds: [] }],
//           { session }
//         );
//       } else if (project.name !== name.trim()) {
//         project.name = name.trim();
//       }

//       const sprintIdsAdd = [];
//       const featureIdsAdd = [];
//       const taskIdsAdd = [];

//       for (const sprintData of sprints) {
//         const {
//           title: sprintTitle,
//           description: sprintDesc = '',
//           features = [],
//         } = sprintData;
//         if (!sprintTitle?.trim())
//           throw { status: 400, message: 'Each sprint needs a title' };

//         const [sprint] = await Sprint.create(
//           [
//             {
//               title: sprintTitle.trim(),
//               description: sprintDesc,
//               featureIds: [],
//             },
//           ],
//           { session }
//         );
//         sprintIdsAdd.push(sprint._id);

//         for (const featureData of features) {
//           const {
//             title: featureTitle,
//             description: featureDesc = '',
//             priority: featurePrio = 'medium',
//             tasks = [],
//           } = featureData;
//           if (!featureTitle?.trim())
//             throw { status: 400, message: 'Each feature needs a title' };

//           const [feature] = await Feature.create(
//             [
//               {
//                 title: featureTitle.trim(),
//                 description: featureDesc,
//                 priority: featurePrio,
//                 sprintId: sprint._id,
//                 taskIds: [],
//               },
//             ],
//             { session }
//           );
//           featureIdsAdd.push(feature._id);

//           for (const taskData of tasks) {
//             const {
//               title: taskTitle,
//               description: taskDesc = '',
//               estimatedHours = 0,
//               assignee = null,
//               priority: taskPrio = 'medium',
//             } = taskData;
//             if (!taskTitle?.trim())
//               throw { status: 400, message: 'Each task needs a title' };

//             const [task] = await Task.create(
//               [
//                 {
//                   title: taskTitle.trim(),
//                   description: taskDesc,
//                   estimatedHours,
//                   assignee,
//                   priority: taskPrio,
//                   featureId: feature._id,
//                   sprintId: sprint._id,
//                 },
//               ],
//               { session }
//             );
//             taskIdsAdd.push(task._id);
//             feature.taskIds.push(task._id);
//           }

//           await Feature.findByIdAndUpdate(
//             feature._id,
//             { $set: { taskIds: feature.taskIds } },
//             { session }
//           );
//           sprint.featureIds.push(feature._id);
//         }

//         await Sprint.findByIdAndUpdate(
//           sprint._id,
//           { $set: { featureIds: sprint.featureIds } },
//           { session }
//         );
//       }

//       project.sprintIds.push(...sprintIdsAdd);
//       project.featureIds.push(...featureIdsAdd);
//       project.taskIds.push(...taskIdsAdd);
//       await project.save({ session });

//       await session.commitTransaction();
//       session.endSession();

//       const fullProject = await Project.findById(project._id)
//         .populate('sprintIds')
//         .populate('featureIds')
//         .populate('taskIds');

//       res.status(201).json(fullProject);
//     } catch (err) {
//       await session.abortTransaction();
//       session.endSession();
//       if (err.status)
//         return res.status(err.status).json({ message: err.message });
//       console.error(err);
//       res.status(500).json({ message: 'Unexpected error' });
//     }
//   })
// );

// /**
//  * GET /api/project
//  * Returns the singleton project, if it exists.
//  */
// router.get(
//   '/',
//   asyncHandler(async (_req, res) => {
//     const project = await Project.findOne({})
//       .populate('sprintIds')
//       .populate('featureIds')
//       .populate('taskIds');

//     if (!project) {
//       return res.status(404).json({ message: 'Project not found' });
//     }
//     if (!project) {
//       return res.status(404).json({ message: 'Project not found' });
//     }

//     res.status(200).json(project);
//   })
// );

// module.exports = router;


const express = require('express');
const asyncHandler = require('express-async-handler');
const { Project } = require('../models/Project');

const router = express.Router();

router.post(
    '/',
    asyncHandler(async (req, res) => {
        const { name, sprints = {}, features = {}, tasks = {} } = req.body;

        // Basic validation
        if (!name?.trim()) {
            return res.status(400).json({ message: 'Project name is required' });
        }

        if (typeof sprints !== 'object' || Array.isArray(sprints)) {
            return res.status(400).json({ message: 'sprints must be an object/map' });
        }
        if (typeof features !== 'object' || Array.isArray(features)) {
            return res.status(400).json({ message: 'features must be an object/map' });
        }
        if (typeof tasks !== 'object' || Array.isArray(tasks)) {
            return res.status(400).json({ message: 'tasks must be an object/map' });
        }

        try {
            let project = await Project.findOne({});

            const newProjectData = {
                name: name.trim(),
                sprints: {},
                features: {},
                tasks: {},
            };

            // Validate and build sprints
            for (const [sprintId, sprint] of Object.entries(sprints)) {
                if (!sprint.title?.trim()) {
                    return res.status(400).json({ message: `Sprint ${sprintId} is missing a title` });
                }
                newProjectData.sprints[sprintId] = {
                    id: sprintId,
                    title: sprint.title.trim(),
                    description: sprint.description || '',
                    featureIds: sprint.featureIds || [],
                };
            }

            // Validate and build features
            for (const [featureId, feature] of Object.entries(features)) {
                if (!feature.title?.trim()) {
                    return res.status(400).json({ message: `Feature ${featureId} is missing a title` });
                }
                newProjectData.features[featureId] = {
                    id: featureId,
                    title: feature.title.trim(),
                    description: feature.description || '',
                    priority: feature.priority || 'medium',
                    sprintId: feature.sprintId, //
                    taskIds: feature.taskIds || [],
                };
            }

            // Validate and build tasks
            for (const [taskId, task] of Object.entries(tasks)) {
                if (!task.title?.trim()) {
                    return res.status(400).json({ message: `Task ${taskId} is missing a title` });
                }
                newProjectData.tasks[taskId] = {
                    id: taskId,
                    title: task.title.trim(),
                    description: task.description || '',
                    estimatedHours: task.estimatedHours ?? 0,
                    assignee: task.assignee ?? null,
                    priority: task.priority || 'medium',
                    featureId: task.featureId,
                    sprintId: task.sprintId,
                    status: task.status,
                };
            }

            // Create or update project
            if (!project) {
                project = new Project(newProjectData);
            } else {
                project.overwrite(newProjectData); // Wipe and replace
            }

            await project.save();

            res.status(201).json(project);
        } catch (err) {
            console.error(err);
            res.status(500).json({ message: 'Unexpected error' });
        }
    })
);

router.get(
    '/',
    asyncHandler(async (_req, res) => {
        const project = await Project.findOne({});
        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }
        res.status(200).json(project);
    })
);

module.exports = router;