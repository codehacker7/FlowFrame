const { expect } = require("chai");
const request = require("supertest");
const mongoose = require("mongoose");

const app = require("./app.test");

const { Project } = require("../../src/models/Project");
const Sprint = require("../../src/models/Sprint");
const Feature = require("../../src/models/Feature");
const Task = require("../../src/models/Task");

describe("Project API router", function () {
  beforeEach(async () => {
    await mongoose.connection.db.dropDatabase();
  });

  describe("POST /api/project", () => {
    it("creates a project with sprints, features and tasks", async () => {
      const payload = {
        name: "FlowFrame",
        sprints: [
          { title: "Sprint 1", description: "First", featureIds: ["F1"] },
          { title: "Sprint 2", description: "Second", featureIds: ["F2"] },
        ],
        features: {
          F1: { title: "Auth feature", priority: "high" },
          F2: { title: "Billing feature", priority: "medium" },
        },
        tasks: {
          T1: { title: "Login page", featureId: "F1" },
          T2: { title: "Payment gateway", featureId: "F2" },
        },
      };

      const res = await request(app).post("/api/project").send(payload);
      expect(res.status).to.equal(201);
      expect(res.body.name).to.equal("FlowFrame");
      expect(res.body.sprintIds.length).to.equal(2);
      expect(res.body.featureIds.length).to.equal(2);
      expect(res.body.taskIds.length).to.equal(2);

      const sprintCount = await Sprint.countDocuments();
      const featureCount = await Feature.countDocuments();
      const taskCount = await Task.countDocuments();
      const projectCount = await Project.countDocuments();

      expect(sprintCount).to.equal(2);
      expect(featureCount).to.equal(2);
      expect(taskCount).to.equal(2);
      expect(projectCount).to.equal(1);
    });

    it("rejects when name is missing", async () => {
      const res = await request(app).post("/api/project").send({ name: "   " });
      expect(res.status).to.equal(400);
    });
  });

  describe("GET /api/project", () => {
    it("returns the project", async () => {
      const payload = { name: "Sample", sprints: [], features: {}, tasks: {} };
      await request(app).post("/api/project").send(payload);

      const res = await request(app).get("/api/project");
      expect(res.status).to.equal(200);
      expect(res.body.name).to.equal("Sample");
    });

    it("returns 404 when project not found", async () => {
      const res = await request(app).get("/api/project");
      expect(res.status).to.equal(404);
    });
  });
});
