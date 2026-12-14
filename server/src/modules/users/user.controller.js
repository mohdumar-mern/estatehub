import { sendSuccess } from "../../utils/response.js";
import usersService from "./services/users.service.js";


export const getProfile = async (req, res, next) => {
  try {
    const user = await usersService.getProfile(req.user.id);

    return sendSuccess(res, {
      message: "Profile retrieved successfully",
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const user = await usersService.updateProfile(
      req.user.id,
      req.validatedBody
    );

    return sendSuccess(res, {
      message: "Profile updated successfully",
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};
