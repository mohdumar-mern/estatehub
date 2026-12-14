
import authService from "./services/auth.service.js";

export const register = async (req, res, next) => {
  try {
    const user = await authService.register(
      req.validatedBody
    );

    return res.status(201).json({
      success: true,
      message: "Account created successfully",
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          emailVerified: user.emailVerified,
          createdAt: user.createdAt,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};
