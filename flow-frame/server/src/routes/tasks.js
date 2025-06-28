const express = require("express");
const asyncHandler = require("express-async-handler");
const mongoose = require("mongoose");
const Task = require("../models/Task");
const Feature = require("../models/Feature");
const Sprint = require("../models/Sprint");
const { Project } = require("../models/Project");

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
 *   status: "todo" | "in-progress" | "done", // optional, defaults to "todo"
 *   featureId: "<MongoID>",    // required
 *   sprintId: "<MongoID>"      // required
 * }
 */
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

/**
 * PUT /tasks/:taskId
 * Body may contain any subset of:
 *   title, description, estimatedHours, assignee, priority, status, featureId, sprintId
 *
 * — Validates new IDs if supplied
 * — Ensures featureId ↔ sprintId consistency
 * — Moves the taskId between Feature.taskIds arrays when feature changes
 */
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

/**
 * PATCH /tasks/:taskId/status
 * Update only the status of a task (for the original Task model)
 * Body JSON:
 * {
 *   status: "todo" | "in-progress" | "done"  // required
 * }
 */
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

module.exports = router;
