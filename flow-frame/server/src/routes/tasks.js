const express = require('express');
const asyncHandler = require('express-async-handler');
const mongoose = require('mongoose');
const { Project } = require('../models/Project');
const User = require('../models/User');
const mlService = require('../services/mlService');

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
 *   sprintId: "<MongoID>",      // required
 *   status: "todo" | "in-progress" | "done"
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
            status = 'todo',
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
            status,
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
 * PATCH /tasks/:taskId/status
 * Update only the status of a task
 * Body JSON:
 * {
 *   status: "todo" | "in-progress" | "done" // required
 * }
 */
router.patch(
    '/:taskId/status',
    asyncHandler(async (req, res) => {
        const { taskId } = req.params;
        const { status } = req.body;

        // Validate status
        const validStatuses = ['todo', 'in-progress', 'done'];
        if (!status || !validStatuses.includes(status)) {
            return res.status(400).json({ 
                message: 'Valid status is required', 
                validStatuses 
            });
        }

        const project = await Project.findOne({});
        if (!project) return res.status(404).json({ message: 'Project not found' });

        const task = project.tasks.get(taskId);
        if (!task) return res.status(404).json({ message: 'Task not found' });

        // Update only the status
        task.status = status;
        project.tasks.set(taskId, task);
        await project.save();

        res.json(task);
    })
);

/**
 * DELETE /tasks/:taskId
 * Removes the task and cleans up the feature's taskIds array.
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

/**
 * POST /api/tasks/:taskId/assign
 * Body JSON:
 * {
 *   auto: true,           // Use ML assignment
 *   userId?: string       // Optional manual override
 * }
 */
router.post(
  '/:taskId/assign',
  asyncHandler(async (req, res) => {
    const { taskId } = req.params;
    const { auto = true, userId = null } = req.body;

    console.log(`🎯 Assignment request for task ${taskId}, auto: ${auto}, userId: ${userId}`);

    // Find the task
    const project = await Project.findOne({});
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const task = project.tasks.get(taskId);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Manual assignment override
    if (!auto && userId) {
      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      // Update task assignment
      task.assignee = user.email;
      project.tasks.set(taskId, task);

      // Update user workload
      user.current_workload = (user.current_workload || 0) + (task.estimatedHours || 0);
      await Promise.all([project.save(), user.save()]);

      return res.json({
        success: true,
        message: 'Task assigned manually',
        assignment: {
          userId: user._id.toString(),
          userName: user.name,
          userEmail: user.email,
          confidence: 1.0,
          reasoning: { method: 'manual', reason: 'Manually assigned by user' },
        },
        task: task,
      });
    }

    // ML-based assignment
    try {
      // Get all team members
      const teamMembers = await User.find({}).select(
        'name email skills roles current_workload max_capacity availability experience_level past_issues_solved'
      );

      if (teamMembers.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'No team members available for assignment',
        });
      }

      // Call ML service
      const mlResult = await mlService.assignTask(task, teamMembers);

      if (!mlResult.success) {
        return res.status(400).json(mlResult);
      }

      // Update task assignment
      const assignedUser = await User.findById(mlResult.assignment.userId);
      if (!assignedUser) {
        return res.status(404).json({
          success: false,
          message: 'Assigned user not found in database',
        });
      }

      task.assignee = assignedUser.email;
      project.tasks.set(taskId, task);

      // Update user workload in both systems
      const workloadIncrease = task.estimatedHours || 0;
      assignedUser.current_workload = (assignedUser.current_workload || 0) + workloadIncrease;

      // Save changes and update ML service workload
      await Promise.all([
        project.save(),
        assignedUser.save(),
        mlService.updateUserWorkload(mlResult.assignment.userId, workloadIncrease),
      ]);

      console.log(`✅ Task ${taskId} assigned to ${assignedUser.name} (confidence: ${mlResult.assignment.confidence})`);

      return res.json({
        success: true,
        message: mlResult.message,
        assignment: mlResult.assignment,
        alternatives: mlResult.alternatives,
        task: task,
      });

    } catch (error) {
      console.error('❌ Assignment error:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error during assignment',
        error: error.message,
      });
    }
  })
);

/**
 * GET /api/tasks/ml/health
 * Check ML service health status
 */
router.get(
  '/ml/health',
  asyncHandler(async (req, res) => {
    try {
      const healthStatus = await mlService.healthCheck();
      
      return res.json({
        success: true,
        ml_service: healthStatus,
        timestamp: new Date().toISOString(),
      });
      
    } catch (error) {
      return res.status(500).json({
        success: false,
        ml_service: {
          available: false,
          error: error.message,
        },
        timestamp: new Date().toISOString(),
      });
    }
    })
);

module.exports = router;
