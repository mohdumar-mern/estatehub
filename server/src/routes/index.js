
import { Router } from "express";

import authRoutes from "../modules/auth/auth.routes.js";
import authTestRoutes from "../modules/auth/auth-test.routes.js";
import usersRoutes from "../modules/users/user.routes.js";
import propertiesRoutes from "../modules/properties/properties.routes.js";
import healthRoutes from "../health.routes.js";

const router = Router();

// Health
router.use("/health", healthRoutes);

// Authentication
router.use("/auth", authRoutes);

// Temporary authentication testing
if (process.env.NODE_ENV === "development") {
  router.use("/auth-test", authTestRoutes);
}

// Users
router.use("/users", usersRoutes);

// Properties
router.use("/properties", propertiesRoutes);

export default router;
