
import { beforeAll, afterAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

let mongoServer;
let app;
let User;
let RefreshToken;

const testUser = {
  name: "EstateHub Test User",
  email: "testuser@example.com",
  password: "TestPassword123!",
  role: "buyer",
};

describe("Auth API Integration Tests", () => {
  beforeAll(async () => {
    // Start isolated in-memory MongoDB.
    mongoServer = await MongoMemoryServer.create();
    process.env.MONGODB_URI = mongoServer.getUri();
    process.env.PORT = "5001";
    process.env.CLIENT_URL = "http://localhost:5173";
    process.env.JWT_ACCESS_SECRET =
      "test_access_secret_that_is_long_and_random_123456";
    process.env.JWT_ACCESS_EXPIRES_IN = "15m";

    // Import after setting environment variables.
    const appModule = await import("../../src/app.js");
    app = appModule.default;

    const userModule = await import("../../src/models/User.js");
    User = userModule.default;

    const refreshModule = await import(
      "../../src/models/RefreshToken.js"
    );
    RefreshToken = refreshModule.default;

    await mongoose.connect(mongoServer.getUri());
  });

  beforeEach(async () => {
    await User.deleteMany({});
    await RefreshToken.deleteMany({});
  });

  afterAll(async () => {
    await mongoose.disconnect();

    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  it("should register a new user", async () => {
    const response = await request(app)
      .post("/api/v1/auth/register")
      .send(testUser);

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.user.email).toBe(testUser.email);

    const user = await User.findOne({ email: testUser.email })
      .select("+password");

    expect(user).not.toBeNull();
    expect(user.password).not.toBe(testUser.password);
    expect(await user.comparePassword(testUser.password)).toBe(true);
  });

  it("should reject duplicate email registration", async () => {
    await request(app)
      .post("/api/v1/auth/register")
      .send(testUser);

    const response = await request(app)
      .post("/api/v1/auth/register")
      .send(testUser);

    expect(response.status).toBe(409);
    expect(response.body.success).toBe(false);
  });

  it("should reject invalid registration data", async () => {
    const response = await request(app)
      .post("/api/v1/auth/register")
      .send({
        name: "A",
        email: "invalid-email",
        password: "123",
      });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

  it("should login and set an HTTP-only refresh cookie", async () => {
    await request(app)
      .post("/api/v1/auth/register")
      .send(testUser);

    const response = await request(app)
      .post("/api/v1/auth/login")
      .send({
        email: testUser.email,
        password: testUser.password,
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.accessToken).toBeTruthy();
    expect(response.body.data.user.email).toBe(testUser.email);

    const cookies = response.headers["set-cookie"] || [];
    const refreshCookie = cookies.find((cookie) =>
      cookie.startsWith("refreshToken=")
    );

    expect(refreshCookie).toBeTruthy();
    expect(refreshCookie).toContain("HttpOnly");
  });

  it("should reject incorrect login credentials", async () => {
    await request(app)
      .post("/api/v1/auth/register")
      .send(testUser);

    const response = await request(app)
      .post("/api/v1/auth/login")
      .send({
        email: testUser.email,
        password: "WrongPassword123!",
      });

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });

  it("should refresh the session using the refresh cookie", async () => {
    const agent = request.agent(app);

    await agent
      .post("/api/v1/auth/register")
      .send(testUser);

    const loginResponse = await agent
      .post("/api/v1/auth/login")
      .send({
        email: testUser.email,
        password: testUser.password,
      });

    expect(loginResponse.status).toBe(200);

    const oldTokenCount = await RefreshToken.countDocuments({
      revokedAt: null,
    });

    expect(oldTokenCount).toBe(1);

    const refreshResponse = await agent
      .post("/api/v1/auth/refresh");

    expect(refreshResponse.status).toBe(200);
    expect(refreshResponse.body.success).toBe(true);
    expect(refreshResponse.body.data.accessToken).toBeTruthy();

    const activeTokenCount = await RefreshToken.countDocuments({
      revokedAt: null,
    });

    expect(activeTokenCount).toBe(1);

    const revokedTokenCount = await RefreshToken.countDocuments({
      revokedAt: { $ne: null },
    });

    expect(revokedTokenCount).toBe(1);
  });

  it("should logout and revoke the refresh token", async () => {
    const agent = request.agent(app);

    await agent
      .post("/api/v1/auth/register")
      .send(testUser);

    await agent
      .post("/api/v1/auth/login")
      .send({
        email: testUser.email,
        password: testUser.password,
      });

    const logoutResponse = await agent
      .post("/api/v1/auth/logout");

    expect(logoutResponse.status).toBe(200);
    expect(logoutResponse.body.success).toBe(true);

    const activeTokenCount = await RefreshToken.countDocuments({
      revokedAt: null,
    });

    expect(activeTokenCount).toBe(0);
  });
});
