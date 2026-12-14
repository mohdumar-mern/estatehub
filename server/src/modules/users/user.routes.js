
import { Router } from "express";




import authenticate from "../auth/middleware/authenticate.js";
import validateRequest from "../auth/middleware/validateRequest.js";
import { getProfile, updateProfile } from "./user.controller.js";
import { updateProfileSchema } from "./user.validation.js";

const router = Router();

router.use(authenticate);

router.get("/me", getProfile);

router.patch(
  "/me",
  validateRequest(updateProfileSchema),
  updateProfile
);

export default router;
