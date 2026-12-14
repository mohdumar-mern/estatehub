
import jwt from "jsonwebtoken";

import { env } from "../../../config/env.js";
import authRepository from "../repositories/auth.repository.js";
import AppError from "../../../utils/AppError.js";

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new AppError("Authentication required", 401);
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      throw new AppError("Authentication required", 401);
    }

    let decoded;

    try {
      decoded = jwt.verify(token, env.jwtAccessSecret);
    } catch {
      throw new AppError("Invalid or expired access token", 401);
    }

    const user = await authRepository.findById(decoded.sub);

    if (!user) {
      throw new AppError("User account not found", 401);
    }

    if (user.status !== "active") {
      throw new AppError("Your account is suspended", 403);
    }

    req.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    };

    next();
  } catch (error) {
    next(error);
  }
};

export default authenticate;
