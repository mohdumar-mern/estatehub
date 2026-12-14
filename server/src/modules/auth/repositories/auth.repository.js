
import User from "../../../models/User.js";

class AuthRepository {
  async findByEmail(email) {
    return User.findOne({ email });
  }

  async createUser(userData) {
    return User.create(userData);
  }

  async findByEmailForLogin(email) {
    return User.findOne({ email }).select("+password");
  }

  async findById(userId) {
    return User.findById(userId);
  }
}

export default new AuthRepository();
