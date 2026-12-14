
import authRepository from "../repositories/auth.repository.js";
import sessionService from "./session.service.js";
import AppError from "../../../utils/AppError.js";

class AuthService {
  async register(userData) {
    const { email } = userData;

    // Check whether the email already exists.
    const existingUser = await authRepository.findByEmail(email);

    if (existingUser) {
      throw new AppError(
        "An account with this email already exists",
        409
      );
    }

    try {
      // Create user through repository.
      const user = await authRepository.createUser(userData);

      return user;
    } catch (error) {
      // Handle duplicate email race condition.
      if (error.code === 11000) {
        throw new AppError(
          "An account with this email already exists",
          409
        );
      }

      throw error;
    }
  }

  async login({ email, password }) {
    const user = await authRepository.findByEmailForLogin(email);

    // Same generic error for unknown email and incorrect password.
    if (!user) {
      throw new AppError("Invalid email or password", 401);
    }

    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      throw new AppError("Invalid email or password", 401);
    }

    // Block suspended accounts.
    if (user.status !== "active") {
      throw new AppError("Your account is suspended", 403);
    }

    // Generate access token and refresh-token session.
    return sessionService.createSession(user);
  }
}

export default new AuthService();
