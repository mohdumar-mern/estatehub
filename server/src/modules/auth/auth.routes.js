
import { Router } from "express";

import { login, register } from "./auth.controller.js";
import { loginSchema, registerSchema } from "./auth.validation.js";
import validateRequest from "./middleware/validateRequest.js";

const router = Router();

router.post(
  "/register",
  validateRequest(registerSchema),
  register
);

router.post("/login", validateRequest(loginSchema), login);

export default router;
