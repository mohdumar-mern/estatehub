import AppError from "../../../utils/AppError.js";
import usersRepository from "../repository/users.repository.js";


const formatUserProfile = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  avatar: user.avatar,
  emailVerified: user.emailVerified,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

class UsersService {
  async getProfile(userId) {
    const user = await usersRepository.findById(userId);

    if (!user) {
      throw new AppError("User not found", 404);
    }

    return formatUserProfile(user);
  }

  async updateProfile(userId, updates) {
    const user = await usersRepository.updateProfile(
      userId,
      updates
    );

    if (!user) {
      throw new AppError("User not found", 404);
    }

    return formatUserProfile(user);
  }
}

export default new UsersService();
