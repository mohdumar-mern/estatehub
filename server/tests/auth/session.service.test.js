
import { beforeEach, describe, expect, it, vi } from "vitest";
import crypto from "node:crypto";
import jwt from "jsonwebtoken";

vi.mock("../../src/modules/auth/repositories/auth.repository.js", () => ({
  default: {
    findById: vi.fn(),
  },
}));

vi.mock("../../src/modules/auth/repositories/refresh-token.repository.js", () => ({
  default: {
    create: vi.fn(),
    consumeActiveByHash: vi.fn(),
  },
}));

import authRepository from "../../src/modules/auth/repositories/auth.repository.js";
import refreshTokenRepository from "../../src/modules/auth/repositories/refresh-token.repository.js";
import sessionService from "../../src/modules/auth/services/session.service.js";
import { env } from "../../src/config/env.js";

describe("Session Service", () => {
  const user = {
    _id: "507f1f77bcf86cd799439011",
    name: "Rahul Sharma",
    email: "rahul@example.com",
    role: "buyer",
    status: "active",
    avatar: null,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should create an access token and store only refresh token hash", async () => {
    refreshTokenRepository.create.mockResolvedValue({});

    const result = await sessionService.createSession(user);

    expect(result.accessToken).toBeTypeOf("string");
    expect(result.refreshToken).toBeTypeOf("string");

    const decoded = jwt.verify(
      result.accessToken,
      env.jwtAccessSecret
    );

    expect(decoded.sub).toBe(user._id);
    expect(decoded.role).toBe(user.role);

    const storedData = refreshTokenRepository.create.mock.calls[0][0];

    expect(storedData.user).toBe(user._id);
    expect(storedData.tokenHash).toBe(
      crypto.createHash("sha256")
        .update(result.refreshToken)
        .digest("hex")
    );

    expect(storedData.tokenHash).not.toBe(result.refreshToken);
  });

  it("should reject refresh when token is missing", async () => {
    await expect(
      sessionService.refreshSession()
    ).rejects.toMatchObject({
      statusCode: 401,
    });
  });

  it("should reject invalid refresh token", async () => {
    refreshTokenRepository.consumeActiveByHash.mockResolvedValue(null);

    await expect(
      sessionService.refreshSession("invalid-token")
    ).rejects.toMatchObject({
      statusCode: 401,
    });
  });

  it("should rotate a valid refresh token", async () => {
    const oldToken = "old-refresh-token";

    refreshTokenRepository.consumeActiveByHash.mockResolvedValue({
      user: user._id,
    });

    authRepository.findById.mockResolvedValue(user);
    refreshTokenRepository.create.mockResolvedValue({});

    const result = await sessionService.refreshSession(oldToken);

    expect(result.accessToken).toBeTypeOf("string");
    expect(result.refreshToken).toBeTypeOf("string");
    expect(result.refreshToken).not.toBe(oldToken);

    expect(authRepository.findById).toHaveBeenCalledWith(user._id);
    expect(refreshTokenRepository.create).toHaveBeenCalledOnce();
  });

  it("should reject refresh for suspended users", async () => {
    refreshTokenRepository.consumeActiveByHash.mockResolvedValue({
      user: user._id,
    });

    authRepository.findById.mockResolvedValue({
      ...user,
      status: "suspended",
    });

    await expect(
      sessionService.refreshSession("old-refresh-token")
    ).rejects.toMatchObject({
      statusCode: 403,
    });

    expect(refreshTokenRepository.create).not.toHaveBeenCalled();
  });

  it("should revoke an active refresh token", async () => {
    refreshTokenRepository.consumeActiveByHash.mockResolvedValue({});

    await expect(
      sessionService.revokeSession("refresh-token")
    ).resolves.toBeUndefined();

    expect(refreshTokenRepository.consumeActiveByHash).toHaveBeenCalledOnce();
  });
});
