import { env } from "../../../config/env.js";

export const refreshCookieOptions = {
  httpOnly: true,
  secure: env.nodeEnv === "production",
  sameSite: env.nodeEnv === "production" ? "none" : "lax",
  path: "/api/v1/auth",
};

export const refreshCookieMaxAge = 7 * 24 * 60 * 60 * 1000;