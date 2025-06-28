const express = require("express");
const asyncHandler = require("express-async-handler");
const mongoose = require("mongoose");
const { Project } = require("../models/Project");
const Sprint = require("../models/Sprint");
const Feature = require("../models/Feature");
const Task = require("../models/Task");

const router = express.Router();

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const { name, sprints = [], features = {}, tasks = {} } = req.body;

    if (!name?.trim()) {
      return res.status(400).json({ message: "Project name is required" });
    }

    if (!Array.isArray(sprints)) {
      return res.status(400).json({ message: "sprints must be an array" });
    }
    if (typeof features !== "object" || Array.isArray(features)) {
      return res
        .status(400)
        .json({ message: "features must be an object/map" });
    }
    if (typeof tasks !== "object" || Array.isArray(tasks)) {
      return res.status(400).json({ message: "tasks must be an object/map" });
    }

    try {
      let project = await Project.findOne({});

      // First, create sprints to get their ObjectIds
      const createdSprints = {};
      for (let i = 0; i < sprints.length; i++) {
        const sprint = sprints[i];
        const sprintId = `sprint-${i + 1}`;

        if (!sprint.title?.trim()) {
          throw new Error(`Sprint at index ${i} is missing a title`);
        }

        const newSprint = new Sprint({
          title: sprint.title.trim(),
          description: sprint.description || "",
          featureIds: [], // Will be populated later
        });

        const savedSprint = await newSprint.save();
        createdSprints[sprintId] = savedSprint._id;
      }

      // Create features with sprint references
      const createdFeatures = {};
      for (const [featureId, feature] of Object.entries(features)) {
        if (!feature.title?.trim()) {
          throw new Error(`Feature ${featureId} is missing a title`);
        }

        // Find which sprint this feature belongs to
        let featureSprintId = null;
        for (let i = 0; i < sprints.length; i++) {
          const sprint = sprints[i];
          if (sprint.featureIds && sprint.featureIds.includes(featureId)) {
            featureSprintId = createdSprints[`sprint-${i + 1}`];
            break;
          }
        }

        if (!featureSprintId) {
          throw new Error(`Feature ${featureId} is not assigned to any sprint`);
        }

        const newFeature = new Feature({
          title: feature.title.trim(),
          description: feature.description || "",
          priority: feature.priority || "medium",
          sprintId: featureSprintId,
          taskIds: [], // Will be populated when tasks are created
        });

        const savedFeature = await newFeature.save();
        createdFeatures[featureId] = savedFeature._id;
      }

      // Create tasks and update feature references
      const createdTasks = {};
      for (const [taskId, task] of Object.entries(tasks)) {
        if (!task.title?.trim()) {
          throw new Error(`Task ${taskId} is missing a title`);
        }

        // Find the sprint for this task based on its feature
        let taskSprintId = null;
        if (task.featureId && createdFeatures[task.featureId]) {
          // Find which sprint contains this feature
          for (let i = 0; i < sprints.length; i++) {
            const sprint = sprints[i];
            if (sprint.featureIds && sprint.featureIds.includes(task.featureId)) {
              taskSprintId = createdSprints[`sprint-${i + 1}`];
              break;
            }
          }
        }

        if (!taskSprintId) {
          throw new Error(`Task ${taskId} cannot be assigned to a sprint. Make sure its feature is assigned to a sprint.`);
        }

        const newTask = new Task({
          title: task.title.trim(),
          description: task.description || "",
          estimatedHours: task.estimatedHours ?? 0,
          assignee: task.assignee ?? null,
          priority: task.priority || "medium",
          featureId: createdFeatures[task.featureId],
          sprintId: taskSprintId,
          status: task.status || "todo",
        });

        const savedTask = await newTask.save();
        createdTasks[taskId] = savedTask._id;

        // Update feature's taskIds with actual ObjectId
        if (createdFeatures[task.featureId]) {
          await Feature.findByIdAndUpdate(
            createdFeatures[task.featureId],
            { $push: { taskIds: savedTask._id } }
          );
        }
      }

      // Update sprints with feature references
      for (let i = 0; i < sprints.length; i++) {
        const sprint = sprints[i];
        const sprintId = `sprint-${i + 1}`;

        // Map feature IDs to actual ObjectIds for this sprint
        const featureObjectIds = (sprint.featureIds || [])
          .map((featureId) => createdFeatures[featureId])
          .filter((id) => id); // Remove any undefined values

        // Update sprint with feature references
        await Sprint.findByIdAndUpdate(
          createdSprints[sprintId],
          { featureIds: featureObjectIds }
        );
      }

      // Create or update project
      const projectData = {
        name: name.trim(),
        sprintIds: Object.values(createdSprints),
        featureIds: Object.values(createdFeatures),
        taskIds: Object.values(createdTasks),
      };

      if (!project) {
        project = new Project(projectData);
      } else {
        // Update existing project
        project.name = projectData.name;
        project.sprintIds = projectData.sprintIds;
        project.featureIds = projectData.featureIds;
        project.taskIds = projectData.taskIds;
      }

      await project.save();

      // Populate and return the full project
      const populatedProject = await Project.findById(project._id)
        .populate("sprintIds")
        .populate("featureIds")
        .populate("taskIds");

      res.status(201).json(populatedProject);
    } catch (err) {
      console.error(err);
      if (err.message) {
        return res.status(400).json({ message: err.message });
      }
      res.status(500).json({ message: "Unexpected error" });
    }
  })
);

router.get(
  "/",
  asyncHandler(async (_req, res) => {
    const project = await Project.findOne({})
      .populate("sprintIds")
      .populate("featureIds")
      .populate("taskIds");

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }
    res.status(200).json(project);
  })
);

module.exports = router;
