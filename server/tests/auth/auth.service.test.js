
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../../src/modules/auth/repositories/auth.repository.js", () => ({
  default: {
    findByEmailForLogin: vi.fn(),
  },
}));

vi.mock("../../src/modules/auth/services/session.service.js", () => ({
  default: {
    createSession: vi.fn(),
  },
}));

import authRepository from "../../src/modules/auth/repositories/auth.repository.js";
import sessionService from "../../src/modules/auth/services/session.service.js";
import authService from "../../src/modules/auth/services/auth.service.js";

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

  const mockSession = {
    accessToken: "mock-access-token",
    refreshToken: "mock-refresh-token",
    user: {
      id: mockUser._id,
      name: mockUser.name,
      email: mockUser.email,
      role: mockUser.role,
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();

    mockUser.comparePassword.mockReset();

    authRepository.findByEmailForLogin.mockResolvedValue(mockUser);
    mockUser.comparePassword.mockResolvedValue(true);

    sessionService.createSession.mockResolvedValue(mockSession);
  });

  it("should login successfully with valid credentials", async () => {
    const result = await authService.login(credentials);

    expect(result).toEqual(mockSession);
    expect(result.user.email).toBe(credentials.email);
    expect(result.user.role).toBe("buyer");
    expect(result.accessToken).toBeTypeOf("string");

    expect(authRepository.findByEmailForLogin)
      .toHaveBeenCalledWith(credentials.email);

    expect(mockUser.comparePassword)
      .toHaveBeenCalledWith(credentials.password);

    expect(sessionService.createSession)
      .toHaveBeenCalledWith(mockUser);
  });

  it("should create a session after successful authentication", async () => {
    await authService.login(credentials);

    expect(sessionService.createSession).toHaveBeenCalledTimes(1);
    expect(sessionService.createSession).toHaveBeenCalledWith(mockUser);
  });

  it("should reject login when user does not exist", async () => {
    authRepository.findByEmailForLogin.mockResolvedValue(null);

    await expect(authService.login(credentials)).rejects.toMatchObject({
      statusCode: 401,
      message: "Invalid email or password",
    });

    expect(sessionService.createSession).not.toHaveBeenCalled();
  });

  it("should reject login with incorrect password", async () => {
    mockUser.comparePassword.mockResolvedValue(false);

    await expect(authService.login(credentials)).rejects.toMatchObject({
      statusCode: 401,
      message: "Invalid email or password",
    });

    expect(sessionService.createSession).not.toHaveBeenCalled();
  });

  it("should reject suspended users", async () => {
    const suspendedUser = {
      ...mockUser,
      status: "suspended",
      comparePassword: vi.fn().mockResolvedValue(true),
    };

    authRepository.findByEmailForLogin.mockResolvedValue(suspendedUser);

    await expect(authService.login(credentials)).rejects.toMatchObject({
      statusCode: 403,
      message: "Your account is suspended",
    });

    expect(sessionService.createSession).not.toHaveBeenCalled();
  });
});
