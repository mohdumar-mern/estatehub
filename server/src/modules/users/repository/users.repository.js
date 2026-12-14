
import User from "../../../models/User.js";

class UsersRepository {
  async findById(userId) {
    return User.findById(userId);
  }

  async updateProfile(userId, updates) {
    return User.findByIdAndUpdate(
      userId,
      { $set: updates },
      {
        returnDocument: "after",
        runValidators: true,
      }
    );
  }
}

export default new UsersRepository();
