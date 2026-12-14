
import { beforeEach, describe, expect, it, vi } from "vitest";
import jwt from "jsonwebtoken";


vi.mock("../../src/modules/auth/repositories/auth.repository.js", () => ({
  default: {
    findByEmailForLogin: vi.fn(),
  },
}));

import authRepository from "../../src/modules/auth/repositories/auth.repository.js";
import authService from "../../src/modules/auth/services/auth.service.js";
import { env } from "../../src/config/env.js";

describe("Auth Service - Login", () => {
  const credentials = {
    email: "rahul@example.com",
    password: "StrongPass123",
  };

  const mockUser = {
    _id: "507f1f77bcf86cd799439011",
    name: "Rahul Sharma",
    email: "rahul@example.com",
    role: "buyer",
    status: "active",
    avatar: null,
    comparePassword: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should login successfully with valid credentials", async () => {
    authRepository.findByEmailForLogin.mockResolvedValue(mockUser);
    mockUser.comparePassword.mockResolvedValue(true);

    const result = await authService.login(credentials);

    expect(result.user.email).toBe(credentials.email);
    expect(result.user.role).toBe("buyer");
    expect(result.accessToken).toBeTypeOf("string");

    expect(authRepository.findByEmailForLogin)
      .toHaveBeenCalledWith(credentials.email);

    expect(mockUser.comparePassword)
      .toHaveBeenCalledWith(credentials.password);
  });

  it("should generate a valid JWT access token", async () => {
    authRepository.findByEmailForLogin.mockResolvedValue(mockUser);
    mockUser.comparePassword.mockResolvedValue(true);

    const result = await authService.login(credentials);

    const decoded = jwt.verify(
      result.accessToken,
      env.jwtAccessSecret
    );

    expect(decoded.sub).toBe(mockUser._id);
    expect(decoded.role).toBe(mockUser.role);
  });

  it("should reject login when user does not exist", async () => {
    authRepository.findByEmailForLogin.mockResolvedValue(null);

    await expect(authService.login(credentials)).rejects.toMatchObject({
      statusCode: 401,
      message: "Invalid email or password",
    });
  });

  it("should reject login with incorrect password", async () => {
    authRepository.findByEmailForLogin.mockResolvedValue(mockUser);
    mockUser.comparePassword.mockResolvedValue(false);

    await expect(authService.login(credentials)).rejects.toMatchObject({
      statusCode: 401,
      message: "Invalid email or password",
    });
  });

  it("should reject suspended users", async () => {
    authRepository.findByEmailForLogin.mockResolvedValue({
      ...mockUser,
      status: "suspended",
      comparePassword: vi.fn().mockResolvedValue(true),
    });

    await expect(authService.login(credentials)).rejects.toMatchObject({
      statusCode: 403,
      message: "Your account is suspended",
    });
  });
});
