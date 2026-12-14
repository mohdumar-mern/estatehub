
import { Router } from "express";

import { login, register, refresh, logout } from "./auth.controller.js";
import { loginSchema, registerSchema } from "./auth.validation.js";
import validateRequest from "./middleware/validateRequest.js";
import verifyOrigin from "./middleware/verifyOrigin.js";

const router = Router();

router.post(
  "/register",
  validateRequest(registerSchema),
  register
);

router.post("/login", validateRequest(loginSchema), login);
router.post("/refresh", verifyOrigin, refresh);
router.post("/logout", verifyOrigin, logout);

export default router;
