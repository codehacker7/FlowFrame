// tests/auth.test.js
const express = require("express");
const sinon = require("sinon");
const { expect } = require("chai");
const request = require("supertest");
const mongoose = require("mongoose");
const proxyquire = require("proxyquire").noCallThru();

// ---------------------------------------------------------------------------
// stubs wired into the router via proxyquire
// ---------------------------------------------------------------------------
const sendEmailStub = sinon.stub().resolves(true);
const signStub = sinon.stub().returns("fake-token");

// lightweight auth middleware for protected routes
const requireAuthStub = (req, _res, next) => {
  const hdr = req.headers["x-test-user-email"];
  if (hdr) {
    // use the same model the router uses
    const User = require("../src/models/User");
    User.findOne({ email: hdr }).then((u) => {
      req.user = u;
      next();
    });
  } else {
    // simulate unauthenticated request
    return _res.status(401).json({ error: "Unauthorized" });
  }
};

// router with injected stubs
const authRouter = proxyquire("../src/routes/auth", {
  "../utils/email": { sendEmailVerification: sendEmailStub },
  "../utils/auth": { sign: signStub, requireAuth: requireAuthStub },
});

// express test app
const app = express();
app.use(express.json());
app.use("/api/auth", authRouter);

// mongoose model
const User = require("../src/models/User");

// ---------------------------------------------------------------------------
describe("Auth API router", function () {
  beforeEach(async () => {
    await mongoose.connection.db.dropDatabase();
    sendEmailStub.resetHistory();
    signStub.resetHistory();
  });

  describe("POST /api/auth/signup", () => {
    it("creates a user and sends verification email", async () => {
      const res = await request(app).post("/api/auth/signup").send({
        email: "john@example.com",
        password: "secret123",
        firstName: "John",
        lastName: "Doe",
      });

      expect(res.status).to.equal(201);
      expect(res.body.user.email).to.equal("john@example.com");
      expect(sendEmailStub.calledOnce).to.be.true;

      const user = await User.findOne({ email: "john@example.com" });
      expect(user.isEmailVerified).to.be.false;
    });

    it("rejects duplicate email", async () => {
      await request(app).post("/api/auth/signup").send({
        email: "dup@example.com",
        password: "secret123",
        firstName: "A",
        lastName: "B",
      });

      const res = await request(app).post("/api/auth/signup").send({
        email: "dup@example.com",
        password: "secret123",
        firstName: "A",
        lastName: "B",
      });

      expect(res.status).to.equal(409);
    });
  });

  describe("POST /api/auth/login", () => {
    it("fails when email not verified, then succeeds after verification", async () => {
      await request(app).post("/api/auth/signup").send({
        email: "verify@example.com",
        password: "secret123",
        firstName: "Jane",
        lastName: "Doe",
      });

      const unverified = await request(app).post("/api/auth/login").send({
        email: "verify@example.com",
        password: "secret123",
      });
      expect(unverified.status).to.equal(403); // unauthorized because email not verified

      const user = await User.findOne({ email: "verify@example.com" });
      await request(app).post("/api/auth/verify-email").send({
        token: user.emailVerificationToken,
      });

      const verified = await request(app).post("/api/auth/login").send({
        email: "verify@example.com",
        password: "secret123",
      });

      expect(verified.status).to.equal(200);
      expect(verified.body.token).to.equal("fake-token");
      expect(signStub.calledOnce).to.be.true;
    });
  });

  describe("PATCH /api/auth/skills", () => {
    it("updates skills for verified developer", async () => {
      await request(app).post("/api/auth/signup").send({
        email: "dev@example.com",
        password: "secret123",
        firstName: "Dev",
        lastName: "User",
      });

      const user = await User.findOne({ email: "dev@example.com" });
      user.isEmailVerified = true;
      user.roles = ["developer"];
      await user.save();

      const res = await request(app)
        .patch("/api/auth/skills")
        .set("x-test-user-email", "dev@example.com")
        .send({ skills: ["node", "react"] });

      expect(res.status).to.equal(200);

      const updated = await User.findById(user._id);
      expect(updated.skills).to.deep.equal(["node", "react"]);
    });
  });

  describe("POST /api/auth/update-password", () => {
    it("changes password for logged-in user", async () => {
      await request(app).post("/api/auth/signup").send({
        email: "pwd@example.com",
        password: "oldpass",
        firstName: "Pass",
        lastName: "Changer",
      });

      const user = await User.findOne({ email: "pwd@example.com" });
      user.isEmailVerified = true;
      await user.save();

      const res = await request(app)
        .post("/api/auth/update-password")
        .set("x-test-user-email", "pwd@example.com")
        .send({ currentPassword: "oldpass", newPassword: "newpass123" });

      expect(res.status).to.equal(200);

      const fresh = await User.findOne({ email: "pwd@example.com" });
      expect(await fresh.matches("newpass123")).to.be.true;
    });
  });
});
