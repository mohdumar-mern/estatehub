
import authRepository from "../repositories/auth.repository.js";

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
}

export default new AuthService();
