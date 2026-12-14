
import User from "../../../models/User.js";

class AuthRepository {
  async findByEmail(email) {
    return User.findOne({ email });
  }

  async createUser(userData) {
    return User.create(userData);
  }
}

export default new AuthRepository();
