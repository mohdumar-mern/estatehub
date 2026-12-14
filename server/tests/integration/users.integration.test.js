
import {
    beforeAll,
    afterAll,
    beforeEach,
    describe,
    expect,
    it,
  } from "vitest";
  
  import request from "supertest";
  import mongoose from "mongoose";
  import { MongoMemoryServer } from "mongodb-memory-server";
  
  let mongoServer;
  let app;
  let User;
  let RefreshToken;
  
  const testUser = {
    name: "EstateHub Test User",
    email: "profiletest@example.com",
    password: "TestPassword123!",
    role: "buyer",
  };
  
  const createAuthenticatedUser = async () => {
    const agent = request.agent(app);
  
    // Register user.
    const registerResponse = await agent
      .post("/api/v1/auth/register")
      .send(testUser);
  
    expect(registerResponse.status).toBe(201);
  
    // Login user.
    const loginResponse = await agent
      .post("/api/v1/auth/login")
      .send({
        email: testUser.email,
        password: testUser.password,
      });
  
    expect(loginResponse.status).toBe(200);
  
    return {
      agent,
      accessToken: loginResponse.body.data.accessToken,
    };
  };
  
  describe("User Profile API Integration Tests", () => {
    beforeAll(async () => {
      mongoServer = await MongoMemoryServer.create();
  
      // Use the same environment variable names as your env.js.
      process.env.MONGODB_URI = mongoServer.getUri();
      process.env.PORT = "5001";
      process.env.CLIENT_URL = "http://localhost:5173";
      process.env.JWT_ACCESS_SECRET =
        "test_access_secret_that_is_long_and_random_123456";
      process.env.JWT_ACCESS_EXPIRES_IN = "15m";
  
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
  
    it("should get the authenticated user's profile", async () => {
      const { agent, accessToken } = await createAuthenticatedUser();
  
      const response = await agent
        .get("/api/v1/users/me")
        .set("Authorization", `Bearer ${accessToken}`);
  
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
  
      expect(response.body.data.user).toMatchObject({
        name: testUser.name,
        email: testUser.email,
        role: "buyer",
      });
    });
  
    it("should reject profile access without an access token", async () => {
      const response = await request(app)
        .get("/api/v1/users/me");
  
      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
  
    it("should update the authenticated user's name and phone", async () => {
      const { agent, accessToken } = await createAuthenticatedUser();
  
      const response = await agent
        .patch("/api/v1/users/me")
        .set("Authorization", `Bearer ${accessToken}`)
        .send({
          name: "Updated EstateHub User",
          phone: "9876543210",
        });
  
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
  
      expect(response.body.data.user).toMatchObject({
        name: "Updated EstateHub User",
        phone: "9876543210",
        email: testUser.email,
      });
  
      const updatedUser = await User.findOne({
        email: testUser.email,
      });
  
      expect(updatedUser.name).toBe("Updated EstateHub User");
      expect(updatedUser.phone).toBe("9876543210");
    });
  
    it("should reject attempts to change protected fields", async () => {
      const { agent, accessToken } = await createAuthenticatedUser();
  
      const response = await agent
        .patch("/api/v1/users/me")
        .set("Authorization", `Bearer ${accessToken}`)
        .send({
          role: "admin",
        });
  
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
  
      const user = await User.findOne({
        email: testUser.email,
      });
  
      expect(user.role).toBe("buyer");
    });
  
    it("should reject attempts to change email", async () => {
      const { agent, accessToken } = await createAuthenticatedUser();
  
      const response = await agent
        .patch("/api/v1/users/me")
        .set("Authorization", `Bearer ${accessToken}`)
        .send({
          email: "newemail@example.com",
        });
  
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  
    it("should reject an empty profile update", async () => {
      const { agent, accessToken } = await createAuthenticatedUser();
  
      const response = await agent
        .patch("/api/v1/users/me")
        .set("Authorization", `Bearer ${accessToken}`)
        .send({});
  
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  
    it("should reject an invalid name", async () => {
      const { agent, accessToken } = await createAuthenticatedUser();
  
      const response = await agent
        .patch("/api/v1/users/me")
        .set("Authorization", `Bearer ${accessToken}`)
        .send({
          name: "A",
        });
  
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  
    it("should not expose the user's password in the profile response", async () => {
      const { agent, accessToken } = await createAuthenticatedUser();
  
      const response = await agent
        .get("/api/v1/users/me")
        .set("Authorization", `Bearer ${accessToken}`);
  
      expect(response.status).toBe(200);
      expect(response.body.data.user).not.toHaveProperty("password");
      expect(response.body.data.user).not.toHaveProperty(
        "passwordResetTokenHash"
      );
    });
  
    it("should block a user whose account has been suspended", async () => {
      const { agent, accessToken } = await createAuthenticatedUser();
  
      await User.findOneAndUpdate(
        { email: testUser.email },
        { $set: { status: "suspended" } },
        { returnDocument: "after" }
      );
  
      const response = await agent
        .get("/api/v1/users/me")
        .set("Authorization", `Bearer ${accessToken}`);
  
      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
    });
  });
  