import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";

import { rateLimit } from "express-rate-limit";

import { env } from "./config/env.js";
import healthRoutes from "./health.routes.js";
import authRoutes from "./modules/auth/auth.routes.js";
import authTestRoutes from './modules/auth/auth-test.routes.js'
import usersRoutes from './modules/users/user.routes.js'
import {
  notFoundHandler,
  errorHandler,
} from "./middleware/errorHandler.js";

const app = express();

app.use(cookieParser());

app.use(helmet());
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true }));

app.use(
  cors({
    origin: env.clientUrl,
    credentials: true,
  })
);

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/auth-test", authTestRoutes);
app.use("/api/v1/users", usersRoutes);
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true }));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: "draft-8",
  legacyHeaders: false,
});

app.use("/api", apiLimiter);

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to EstateHub API",
  });
});

app.use("/api/v1/health", healthRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;