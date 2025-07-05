const { expect } = require("chai");
const request = require("supertest");
const mongoose = require("mongoose");

const app = require("./app.test");

// Mongoose models
const Task = require("../../src/models/Task");
const Feature = require("../../src/models/Feature");
const Sprint = require("../../src/models/Sprint");
const { Project } = require("../../src/models/Project");

describe("Tasks API router", function () {
  let sprint, feature, project;

  // fresh DB state for every test
  beforeEach(async () => {
    await mongoose.connection.db.dropDatabase();

    sprint = await Sprint.create({
      title: "Sprint 1",
      startDate: new Date(),
      endDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      description: "seed sprint",
    });
    feature = await Feature.create({
      title: "Auth feature",
      sprintId: sprint._id,
      taskIds: [],
    });
    project = await Project.create({
      name: "Demo project",
      sprintIds: [sprint._id],
      featureIds: [feature._id],
      taskIds: [],
    });
  });

  describe("POST /api/tasks", () => {
    it("creates a task and links it to feature & project", async () => {
      const res = await request(app).post("/api/tasks").send({
        title: "Implement login",
        featureId: feature._id.toString(),
        sprintId: sprint._id.toString(),
      });

      expect(res.status).to.equal(201);
      expect(res.body).to.include({ title: "Implement login", status: "todo" });

      const updatedFeature = await Feature.findById(feature._id);
      const updatedProject = await Project.findById(project._id);

      expect(updatedFeature.taskIds.map(String)).to.include(res.body._id);
      expect(updatedProject.taskIds.map(String)).to.include(res.body._id);
    });
  });

  describe("PUT /api/tasks/:id", () => {
    it("moves a task to another feature (same sprint)", async () => {
      const task = await Task.create({
        title: "Refactor session handler",
        featureId: feature._id,
        sprintId: sprint._id,
      });
      await Feature.findByIdAndUpdate(feature._id, {
        $addToSet: { taskIds: task._id },
      });

      const newFeature = await Feature.create({
        title: "Billing",
        sprintId: sprint._id,
        taskIds: [],
      });

      const res = await request(app).put(`/api/tasks/${task._id}`).send({
        featureId: newFeature._id.toString(),
        sprintId: sprint._id.toString(),
      });

      expect(res.status).to.equal(200);
      expect(res.body.featureId).to.equal(newFeature._id.toString());

      const [oldF, newF] = await Promise.all([
        Feature.findById(feature._id),
        Feature.findById(newFeature._id),
      ]);

      expect(oldF.taskIds.map(String)).to.not.include(task._id.toString());
      expect(newF.taskIds.map(String)).to.include(task._id.toString());
    });
  });

  describe("PATCH /api/tasks/:id/status", () => {
    it("changes only the status field", async () => {
      const task = await Task.create({
        title: "Write docs",
        featureId: feature._id,
        sprintId: sprint._id,
      });

      const res = await request(app)
        .patch(`/api/tasks/${task._id}/status`)
        .send({ status: "done" });

      expect(res.status).to.equal(200);
      expect(res.body.status).to.equal("done");
    });
  });

  describe("DELETE /api/tasks/:id", () => {
    it("removes a task and cleans up refs", async () => {
      const task = await Task.create({
        title: "Obsolete task",
        featureId: feature._id,
        sprintId: sprint._id,
      });
      await Feature.findByIdAndUpdate(feature._id, {
        $addToSet: { taskIds: task._id },
      });
      await Project.findByIdAndUpdate(project._id, {
        $addToSet: { taskIds: task._id },
      });

      const res = await request(app).delete(`/api/tasks/${task._id}`);
      expect(res.status).to.equal(200);

      const [fAfter, pAfter] = await Promise.all([
        Feature.findById(feature._id),
        Project.findById(project._id),
      ]);

      expect(fAfter.taskIds.map(String)).to.not.include(task._id.toString());
      expect(pAfter.taskIds.map(String)).to.not.include(task._id.toString());
      expect(await Task.countDocuments()).to.equal(0);
    });
  });
});
