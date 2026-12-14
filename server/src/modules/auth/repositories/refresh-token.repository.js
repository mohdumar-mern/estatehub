
import RefreshToken from "../../../models/RefreshToken.js";

class RefreshTokenRepository {
  async create(data) {
    return RefreshToken.create(data);
  }

  async findActiveByHash(tokenHash) {
    return RefreshToken.findOne({
      tokenHash,
      revokedAt: null,
      expiresAt: { $gt: new Date() },
    }).select("+tokenHash");
  }

  async revokeById(id) {
    return RefreshToken.findByIdAndUpdate(
      id,
      { revokedAt: new Date() },
      { new: true }
    );
  }

  async revokeAllForUser(userId) {
    return RefreshToken.updateMany(
      {
        user: userId,
        revokedAt: null,
      },
      {
        revokedAt: new Date(),
      }
    );
  }
}

export default new RefreshTokenRepository();
