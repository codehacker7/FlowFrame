// const express = require('express');
// const mongoose = require('mongoose');
// const { Project } = require('../models/Project');

// const router = express.Router();

// router.get('/dummy', async (req, res) => {
//   console.log('Generating dummy data into Project...');

//   const sprints = {};
//   const features = {};
//   const tasks = {};

//   for (let si = 0; si < 3; si++) {
//     const sprintId = new mongoose.Types.ObjectId().toString();
//     sprints[sprintId] = {
//       id: sprintId,
//       title: `Dummy Sprint ${si + 1}`,
//       description: 'Generated dummy sprint.',
//       featureIds: [],
//     };

//     for (let fi = 0; fi < 2; fi++) {
//       const featureId = new mongoose.Types.ObjectId().toString();
//       sprints[sprintId].featureIds.push(featureId);

//       features[featureId] = {
//         id: featureId,
//         title: `Dummy Feature ${si * 2 + fi + 1}`,
//         description: 'Generated dummy feature.',
//         priority: 'medium',
//         taskIds: [],
//       };

//       for (let ti = 0; ti < 1 + (fi % 2); ti++) {
//         const taskId = new mongoose.Types.ObjectId().toString();
//         features[featureId].taskIds.push(taskId);

//         tasks[taskId] = {
//           id: taskId,
//           title: `Dummy Task ${si}${fi}${ti}`,
//           description: 'Generated dummy task.',
//           estimatedHours: (ti % 3) + 1,
//           assignee: null,
//           priority: 'low',
//           featureId,
//           sprintId,
//         };
//       }
//     }
//   }

//   const newProjectData = {
//     name: 'Dummy Project',
//     sprints,
//     features,
//     tasks,
//   };

//   let project = await Project.findOne({});
//   if (!project) {
//     project = new Project(newProjectData);
//   } else {
//     Object.assign(project, newProjectData);
//   }

//   await project.save();

//   res.status(201).json({
//     message: 'Dummy project created/updated successfully!',
//     project,
//   });
// });

// module.exports = router;
