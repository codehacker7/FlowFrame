const express = require("express");
const asyncHandler = require("express-async-handler");
const mongoose = require("mongoose");
const multer = require("multer");
const Task = require("../models/Task");
const Feature = require("../models/Feature");
const Sprint = require("../models/Sprint");
const { Project } = require("../models/Project");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'image/jpeg', 'image/png', 'image/gif', 'image/webp',
      'application/pdf',
      'text/plain', 'text/csv', 'text/html',
      'application/json', 'application/xml',
      'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
    ];
    
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('File type not allowed'), false);
    }
  }
});

const router = express.Router();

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

    await Feature.findByIdAndUpdate(featureId, {
      $addToSet: { taskIds: task._id },
    });

    await Project.findOneAndUpdate({}, { $addToSet: { taskIds: task._id } });

    res.status(201).json(task);
  })
);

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

router.delete(
  "/:taskId",
  asyncHandler(async (req, res) => {
    const { taskId } = req.params;

    const task = await Task.findById(taskId);
    if (!task) return res.status(404).json({ message: "Task not found" });

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      await Feature.findByIdAndUpdate(
        task.featureId,
        { $pull: { taskIds: task._id } },
        { session }
      );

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
      await session.abortTransaction();
      session.endSession();
      res.status(500).json({ message: err.message });
    }
  })
);

router.patch(
  "/:taskId/status",
  asyncHandler(async (req, res) => {
    const { taskId } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(taskId)) {
      return res.status(400).json({ message: "Invalid task ID format" });
    }

    if (!status) {
      return res.status(400).json({ message: "Status is required" });
    }

    const validStatuses = ["todo", "in-progress", "done"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        message: `Status must be one of: ${validStatuses.join(", ")}`,
      });
    }

    const task = await Task.findById(taskId);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    if (task.status === status) {
      return res.json(task);
    }

    const updatedTask = await Task.findByIdAndUpdate(
      taskId,
      { status },
      { new: true }
    );

    res.json(updatedTask);
  })
);

router.post(
  "/:taskId/attachments",
  upload.array('files', 10),
  asyncHandler(async (req, res) => {
    const { taskId } = req.params;
    const files = req.files;

    if (!files || files.length === 0) {
      return res.status(400).json({ message: "No files uploaded" });
    }

    const task = await Task.findById(taskId);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const attachments = files.map(file => ({
      name: file.originalname,
      originalName: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
      data: file.buffer,
      uploadedBy: req.user?._id || null,
    }));

    task.attachments.push(...attachments);
    await task.save();

    const attachmentInfo = task.attachments.slice(-attachments.length).map(att => ({
      _id: att._id,
      name: att.name,
      originalName: att.originalName,
      mimeType: att.mimeType,
      size: att.size,
      uploadedBy: att.uploadedBy,
      createdAt: att.createdAt,
      updatedAt: att.updatedAt,
    }));

    res.status(201).json(attachmentInfo);
  })
);

router.get(
  "/:taskId/attachments",
  asyncHandler(async (req, res) => {
    const { taskId } = req.params;

    const task = await Task.findById(taskId);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const attachments = task.attachments.map(att => ({
      _id: att._id,
      name: att.name,
      originalName: att.originalName,
      mimeType: att.mimeType,
      size: att.size,
      uploadedBy: att.uploadedBy,
      createdAt: att.createdAt,
      updatedAt: att.updatedAt,
    }));

    res.json(attachments);
  })
);

router.get(
  "/:taskId/attachments/:attachmentId",
  asyncHandler(async (req, res) => {
    const { taskId, attachmentId } = req.params;

    const task = await Task.findById(taskId);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const attachment = task.attachments.id(attachmentId);
    if (!attachment) {
      return res.status(404).json({ message: "Attachment not found" });
    }

    res.set({
      'Content-Type': attachment.mimeType,
      'Content-Disposition': `attachment; filename="${attachment.originalName}"`,
      'Content-Length': attachment.size,
    });

    res.send(attachment.data);
  })
);

router.delete(
  "/:taskId/attachments/:attachmentId",
  asyncHandler(async (req, res) => {
    const { taskId, attachmentId } = req.params;

    const task = await Task.findById(taskId);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const attachment = task.attachments.id(attachmentId);
    if (!attachment) {
      return res.status(404).json({ message: "Attachment not found" });
    }

    task.attachments.pull(attachmentId);
    await task.save();

    res.json({ message: "Attachment deleted" });
  })
);

module.exports = router;
