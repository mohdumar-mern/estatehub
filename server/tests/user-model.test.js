import { describe, it, expect } from "vitest";
import User from "../src/models/User.js";

describe("User Model", () => {
  it("should create a buyer by default", () => {
    const user = new User({
      name: "Rahul Sharma",
      email: "rahul@example.com",
      password: "StrongPass123",
    });

    expect(user.role).toBe("buyer");
    expect(user.status).toBe("active");
    expect(user.emailVerified).toBe(false);
  });

  it("should normalize email", () => {
    const user = new User({
      name: "Rahul Sharma",
      email: "RAHUL@EXAMPLE.COM",
      password: "StrongPass123",
    });

    expect(user.email).toBe("rahul@example.com");
  });

  it("should reject an invalid role", async () => {
    const user = new User({
      name: "Rahul Sharma",
      email: "rahul@example.com",
      password: "StrongPass123",
      role: "superadmin",
    });

    await expect(user.validate()).rejects.toThrow();
  });
});