
import crypto from "node:crypto";
import jwt from "jsonwebtoken";

import authRepository from "../repositories/auth.repository.js";
import refreshTokenRepository from "../repositories/refresh-token.repository.js";
import { env } from "../../../config/env.js";

const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

const generateAccessToken = (user) =>
  jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
    },
    env.jwtAccessSecret,
    {
      expiresIn: env.jwtAccessExpiresIn,
    }
  );

const createRawRefreshToken = () =>
  crypto.randomBytes(64).toString("hex");

const createRefreshSession = async (userId) => {
  const rawToken = createRawRefreshToken();
  const expiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_MS);

  await refreshTokenRepository.create({
    user: userId,
    tokenHash: hashToken(rawToken),
    expiresAt,
  });

  return {
    refreshToken: rawToken,
    refreshTokenExpiresAt: expiresAt,
  };
};

class SessionService {
  async createSession(user) {
    const accessToken = generateAccessToken(user);
    const refreshSession = await createRefreshSession(user._id);

    return {
      accessToken,
      refreshToken: refreshSession.refreshToken,
      refreshTokenExpiresAt: refreshSession.refreshTokenExpiresAt,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
      },
    };
  }

  async refreshSession(rawToken) {
    if (!rawToken) {
      const error = new Error("Refresh token is required");
      error.statusCode = 401;
      throw error;
    }

    const tokenHash = hashToken(rawToken);

    // Atomically consume the previous refresh token.
    const storedToken =
      await refreshTokenRepository.consumeActiveByHash(tokenHash);

    if (!storedToken) {
      const error = new Error("Invalid or expired refresh token");
      error.statusCode = 401;
      throw error;
    }

    const user = await authRepository.findById(storedToken.user);

    if (!user || user.status !== "active") {
      const error = new Error("Account is not active");
      error.statusCode = 403;
      throw error;
    }

    // Issue a new access token and a new refresh token.
    return this.createSession(user);
  }

  async revokeSession(rawToken) {
    if (!rawToken) return;

    const tokenHash = hashToken(rawToken);

    await refreshTokenRepository.consumeActiveByHash(tokenHash);
  }
}

export default new SessionService();
