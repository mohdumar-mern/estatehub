
import { sendSuccess } from "../../utils/response.js";
import authService from "./services/auth.service.js";
import sessionService from "./services/session.service.js";

import {
  refreshCookieMaxAge,
  refreshCookieOptions,
} from "./utils/cookieOptions.js";


export const register = async (req, res, next) => {
  try {
    const user = await authService.register(req.validatedBody);

    return sendSuccess(res, {
      statusCode: 201,
      message: "Account created successfully",
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          emailVerified: user.emailVerified,
          createdAt: user.createdAt,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const result = await authService.login(req.validatedBody);

    res.cookie("refreshToken", result.refreshToken, {
      ...refreshCookieOptions,
      maxAge: refreshCookieMaxAge,
    });

    return sendSuccess(res, {
      message: "Login successful",
      data: {
        accessToken: result.accessToken,
        user: result.user,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const refresh = async (req, res, next) => {
  try {
    const result = await sessionService.refreshSession(
      req.cookies?.refreshToken
    );

    res.cookie("refreshToken", result.refreshToken, {
      ...refreshCookieOptions,
      maxAge: refreshCookieMaxAge,
    });

    return sendSuccess(res, {
      message: "Token refreshed successfully",
      data: {
        accessToken: result.accessToken,
        user: result.user,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    await sessionService.revokeSession(req.cookies?.refreshToken);

    res.clearCookie("refreshToken", refreshCookieOptions);

    return sendSuccess(res, {
      message: "Logout successful",
    });
  } catch (error) {
    next(error);
  }
};
