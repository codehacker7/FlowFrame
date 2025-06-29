const express = require("express");
const asyncHandler = require("express-async-handler");
const mongoose = require("mongoose");
const Task = require("../models/Task");
const Feature = require("../models/Feature");
const Sprint = require("../models/Sprint");
const { Project } = require("../models/Project");
const User = require("../models/User");
const mlService = require("../services/mlService");

const router = express.Router();

// POST /api/tasks
router.post(
  "/",
  asyncHandler(async (req, res) => {
    const {
      title,
      description = "",
      estimatedHours = 0,
      assignee = null,
      priority = "medium",
      status = "todo",
      featureId,
      sprintId,
    } = req.body;

    if (!featureId || !sprintId)
      return res
        .status(400)
        .json({ message: "featureId and sprintId are required" });
    if (!title?.trim())
      return res.status(400).json({ message: "title is required" });

    const [feature, sprint] = await Promise.all([
      Feature.findById(featureId),
      Sprint.findById(sprintId),
    ]);

    if (!feature) return res.status(404).json({ message: "Feature not found" });
    /*
     * if (!sprint) return res.status(404).json({ message: 'Sprint not found' });

    if (!feature.sprintId.equals(sprint._id)) {
      return res.status(400).json({
        message: 'featureId does not belong to the supplied sprintId',
      });
    }
*/
    const task = await Task.create({
      title: title.trim(),
      description,
      estimatedHours,
      assignee,
      priority,
      status,
      featureId,
      sprintId,
    });

    // Update feature's taskIds
    await Feature.findByIdAndUpdate(featureId, {
      $addToSet: { taskIds: task._id },
    });

    // Update project's taskIds

    await Project.findOneAndUpdate({}, { $addToSet: { taskIds: task._id } });

    res.status(201).json(task);
  })
);

// PUT /tasks/:taskId
router.put(
  "/:taskId",
  asyncHandler(async (req, res) => {
    const { taskId } = req.params;

    const task = await Task.findById(taskId);
    if (!task) return res.status(404).json({ message: "Task not found" });

    const {
      title = task.title,
      description = task.description,
      estimatedHours = task.estimatedHours,
      assignee = task.assignee,
      priority = task.priority,
      status = task.status,
      featureId = task.featureId.toString(),
      sprintId = task.sprintId.toString(),
    } = req.body;

    // Validate new feature & sprint
    let newFeature = null;
    let newSprint = null;

    if (
      featureId !== task.featureId.toString() ||
      sprintId !== task.sprintId.toString()
    ) {
      [newFeature, newSprint] = await Promise.all([
        Feature.findById(featureId),
        Sprint.findById(sprintId),
      ]);
      if (!newFeature)
        return res.status(404).json({ message: "Feature not found" });
      if (!newSprint)
        return res.status(404).json({ message: "Sprint not found" });
      if (!newFeature.sprintId.equals(newSprint._id)) {
        return res.status(400).json({
          message: "featureId does not belong to the supplied sprintId",
        });
      }
    }

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      // 4a. Update the task itself
      const updatedTask = await Task.findByIdAndUpdate(
        taskId,
        {
          title: title.trim(),
          description,
          estimatedHours,
          assignee,
          priority,
          status,
          featureId,
          sprintId,
        },
        { new: true, session }
      );

      // 4b. If the task moved to another feature, fix the taskId arrays
      if (featureId !== task.featureId.toString()) {
        await Feature.findByIdAndUpdate(
          task.featureId,
          { $pull: { taskIds: task._id } },
          { session }
        );
        await Feature.findByIdAndUpdate(
          featureId,
          { $addToSet: { taskIds: task._id } },
          { session }
        );
      }

      await session.commitTransaction();
      session.endSession();

      res.json(updatedTask);
    } catch (err) {
      await session.abortTransaction();
      session.endSession();
      res.status(500).json({ message: err.message });
    }
  })
);

/**
 * DELETE /tasks/:taskId
 * Removes the task and cleans up the feature’s taskIds array.
 */
router.delete(
  "/:taskId",
  asyncHandler(async (req, res) => {
    const { taskId } = req.params;

    const task = await Task.findById(taskId);
    if (!task) return res.status(404).json({ message: "Task not found" });

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      // Remove from feature
      await Feature.findByIdAndUpdate(
        task.featureId,
        { $pull: { taskIds: task._id } },
        { session }
      );

      // Remove from project
      const { Project } = require("../models/Project");
      await Project.findOneAndUpdate(
        {},
        { $pull: { taskIds: task._id } },
        { session }
      );

      await Task.deleteOne({ _id: task._id }, { session });

      await session.commitTransaction();
      session.endSession();

      res.json({ message: "Task deleted" });
    } catch (err) {
      // Roll back on any error
      await session.abortTransaction();
      session.endSession();
      res.status(500).json({ message: err.message });
    }
  })
);

// PATCH /tasks/:taskId/status
router.patch(
  "/:taskId/status",
  asyncHandler(async (req, res) => {
    const { taskId } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ message: "Status is required" });
    }

    if (!["todo", "in-progress", "done"].includes(status)) {
      return res.status(400).json({
        message: "Status must be one of: todo, in-progress, done",
      });
    }

    const task = await Task.findById(taskId);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const updatedTask = await Task.findByIdAndUpdate(
      taskId,
      { status },
      { new: true }
    );

    res.json(updatedTask);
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
