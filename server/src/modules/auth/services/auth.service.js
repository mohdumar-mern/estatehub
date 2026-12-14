
import { env } from "../../../config/env.js";
import authRepository from "../repositories/auth.repository.js";
import jwt from "jsonwebtoken";

class AuthService {
  async register(userData) {
    const { email } = userData;

    // Check whether the email already exists
    const existingUser = await authRepository.findByEmail(email);

    if (existingUser) {
      const error = new Error(
        "An account with this email already exists"
      );

      error.statusCode = 409;
      throw error;
    }

    try {
      // Create user through repository
      const user = await authRepository.createUser(userData);

      return user;
    } catch (error) {
      // Handle duplicate email race condition
      if (error.code === 11000) {
        const duplicateError = new Error(
          "An account with this email already exists"
        );

        duplicateError.statusCode = 409;
        throw duplicateError;
      }

      throw error;
    }
  }

  async login({ email, password }) {
    const user = await authRepository.findByEmailForLogin(email);
  
    if (!user) {
      const error = new Error("Invalid email or password");
      error.statusCode = 401;
      throw error;
    }
  
    const isPasswordValid = await user.comparePassword(password);
  
    if (!isPasswordValid) {
      const error = new Error("Invalid email or password");
      error.statusCode = 401;
      throw error;
    }
  
    if (user.status !== "active") {
      const error = new Error("Your account is suspended");
      error.statusCode = 403;
      throw error;
    }
  
    const accessToken = jwt.sign(
      {
        sub: user._id.toString(),
        role: user.role,
      },
      env.jwtAccessSecret,
      {
        expiresIn: env.jwtAccessExpiresIn,
      }
    );
  
    return {
      accessToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
      },
    };
  }
}

export default new AuthService();
