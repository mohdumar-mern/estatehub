
import { describe, expect, it } from "vitest";
import { loginSchema } from "../../src/modules/auth/auth.validation.js";

describe("Auth Validation - Login", () => {
  it("should accept valid login data", () => {
    const result = loginSchema.safeParse({
      email: "rahul@example.com",
      password: "StrongPass123",
    });

    expect(result.success).toBe(true);
  });

  it("should normalize email to lowercase", () => {
    const result = loginSchema.safeParse({
      email: "RAHUL@EXAMPLE.COM",
      password: "StrongPass123",
    });

    expect(result.success).toBe(true);
    expect(result.data.email).toBe("rahul@example.com");
  });

  it("should reject invalid email", () => {
    const result = loginSchema.safeParse({
      email: "invalid-email",
      password: "StrongPass123",
    });

    expect(result.success).toBe(false);
  });

  it("should reject missing password", () => {
    const result = loginSchema.safeParse({
      email: "rahul@example.com",
    });

    expect(result.success).toBe(false);
  });

  it("should reject missing email", () => {
    const result = loginSchema.safeParse({
      password: "StrongPass123",
    });

    expect(result.success).toBe(false);
  });

  it("should reject empty password", () => {
    const result = loginSchema.safeParse({
      email: "rahul@example.com",
      password: "",
    });

    expect(result.success).toBe(false);
  });
});
