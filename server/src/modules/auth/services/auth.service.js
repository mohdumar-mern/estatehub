
import authRepository from "../repositories/auth.repository.js";
import sessionService from "./session.service.js";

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
  
    // Same generic error for unknown email and incorrect password.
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
  
    // Block suspended accounts.
    if (user.status !== "active") {
      const error = new Error("Your account is suspended");
      error.statusCode = 403;
      throw error;
    }
  
    // Generate access token and refresh-token session.
    return await sessionService.createSession(user);
  }
  
}

export default new AuthService();
