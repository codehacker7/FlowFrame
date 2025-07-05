const express = require("express");
const sinon = require("sinon");
const { expect } = require("chai");
const request = require("supertest");
const proxyquire = require("proxyquire").noCallThru();

const successStub = sinon.stub().resolves({ sprint: "mock-sprint", tasks: [] });
const errorStub = sinon.stub().rejects(new Error("LLM failed"));

const routerSuccess = proxyquire("../../src/routes/llm", {
  "../services/llmtaskGenerator": { generateSprintStructure: successStub },
});
const routerError = proxyquire("../../src/routes/llm", {
  "../services/llmtaskGenerator": { generateSprintStructure: errorStub },
});

const appSuccess = express();
appSuccess.use(express.json());
appSuccess.use("/", routerSuccess);

const appError = express();
appError.use(express.json());
appError.use("/", routerError);

describe("LLM Sprint Generator API router", function () {
  beforeEach(() => {
    successStub.resetHistory();
    errorStub.resetHistory();
  });

  it("returns 400 when prompt missing", async () => {
    const res = await request(appSuccess).post("/generate-sprint").send({});
    expect(res.status).to.equal(400);
  });

  it("returns sprint data when generation succeeds", async () => {
    const res = await request(appSuccess)
      .post("/generate-sprint")
      .send({ prompt: "Build auth module" });
    expect(res.status).to.equal(200);
    expect(res.body.sprint).to.equal("mock-sprint");
    expect(successStub.calledOnce).to.be.true;
  });

  it("returns 500 when generation fails", async () => {
    const res = await request(appError)
      .post("/generate-sprint")
      .send({ prompt: "This will fail" });
    expect(res.status).to.equal(500);
    expect(errorStub.calledOnce).to.be.true;
  });
});
