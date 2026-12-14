
import { Router } from "express";

import { register } from "./auth.controller.js";
import { registerSchema } from "./auth.validation.js";
import validateRequest from "./middleware/validateRequest.js";

const router = Router();

router.post(
  "/register",
  validateRequest(registerSchema),
  register
);

export default router;
